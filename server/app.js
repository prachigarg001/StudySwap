import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function sessionSummary(db, row) {
  const bookingCount = db.prepare(
    "SELECT COUNT(*) AS count FROM bookings WHERE session_id = ? AND status = 'confirmed'"
  ).get(row.id).count;
  return {
    id: row.id,
    title: row.title,
    start: row.start,
    capacity: row.capacity,
    bookingCount,
    availableSeats: row.capacity - bookingCount,
    full: bookingCount >= row.capacity
  };
}

function mapSqliteError(error) {
  if (error.message.includes('session_full')) {
    return {
      status: 409,
      body: { error: 'session_full', message: 'This session has no places left.' }
    };
  }
  if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    return {
      status: 409,
      body: {
        error: 'duplicate_booking',
        message: 'This alias already has a confirmed booking for this session.'
      }
    };
  }
  if (error.code && error.code.startsWith('SQLITE_CONSTRAINT')) {
    return {
      status: 400,
      body: { error: 'invalid_booking', message: 'The booking could not be saved.' }
    };
  }
  return null;
}

export function createApp(db, { serveFrontend = false } = {}) {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.get('/sessions', (_req, res) => {
    const sessions = db.prepare('SELECT id, title, start, capacity FROM sessions ORDER BY rowid').all();
    res.json(sessions.map((row) => sessionSummary(db, row)));
  });

  app.get('/sessions/:id', (req, res) => {
    const row = db.prepare('SELECT id, title, start, capacity FROM sessions WHERE id = ?').get(req.params.id);
    if (!row) {
      return res.status(404).json({ error: 'session_not_found', message: 'Session not found.' });
    }

    const session = sessionSummary(db, row);
    const bookedAliases = db.prepare(
      "SELECT alias FROM bookings WHERE session_id = ? AND status = 'confirmed' ORDER BY id"
    ).all(row.id).map((booking) => booking.alias);
    return res.json({ ...session, bookedAliases });
  });

  app.post('/bookings', (req, res) => {
    const { sessionId, alias } = req.body || {};
    if (typeof sessionId !== 'string' || typeof alias !== 'string' || !alias.trim() || alias.trim().length > 40) {
      return res.status(400).json({
        error: 'invalid_input',
        message: 'Provide a sessionId and an alias between 1 and 40 characters.'
      });
    }

    const normalizedAlias = alias.trim();
    const createBooking = db.transaction(() => {
      if (!db.prepare('SELECT 1 FROM sessions WHERE id = ?').get(sessionId)) {
        return { kind: 'session_not_found' };
      }
      if (db.prepare(
        "SELECT 1 FROM bookings WHERE session_id = ? AND lower(trim(alias)) = lower(?) AND status = 'confirmed'"
      ).get(sessionId, normalizedAlias)) {
        return { kind: 'duplicate_booking' };
      }

      const result = db.prepare(
        'INSERT INTO bookings (session_id, alias, status) VALUES (?, ?, ?)'
      ).run(sessionId, normalizedAlias, 'confirmed');
      return {
        kind: 'created',
        booking: db.prepare(
          'SELECT id, session_id AS sessionId, alias, status, created_at AS createdAt FROM bookings WHERE id = ?'
        ).get(result.lastInsertRowid)
      };
    }).immediate;

    try {
      const result = createBooking();
      if (result.kind === 'session_not_found') {
        return res.status(404).json({ error: 'session_not_found', message: 'Session not found.' });
      }
      if (result.kind === 'duplicate_booking') {
        return res.status(409).json({
          error: 'duplicate_booking',
          message: 'This alias already has a confirmed booking for this session.'
        });
      }
      return res.status(201).json(result.booking);
    } catch (error) {
      const mapped = mapSqliteError(error);
      if (mapped) {
        return res.status(mapped.status).json(mapped.body);
      }
      throw error;
    }
  });

  app.get('/bookings', (_req, res) => {
    const bookings = db.prepare(`
      SELECT b.id, b.session_id AS sessionId, b.alias, b.status,
        b.created_at AS createdAt, s.title AS sessionTitle, s.start AS sessionStart
      FROM bookings b
      JOIN sessions s ON s.id = b.session_id
      ORDER BY b.id DESC
    `).all();
    res.json(bookings);
  });

  app.delete('/bookings/:id', (req, res) => {
    const bookingId = Number(req.params.id);
    if (!Number.isSafeInteger(bookingId) || bookingId < 1) {
      return res.status(400).json({ error: 'invalid_input', message: 'Booking ID must be a positive integer.' });
    }

    const cancelBooking = db.transaction(() => {
      const booking = db.prepare(
        'SELECT id, session_id AS sessionId, alias, status FROM bookings WHERE id = ?'
      ).get(bookingId);
      if (!booking) return { kind: 'booking_not_found' };
      if (booking.status === 'cancelled') return { kind: 'already_cancelled' };

      db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
      return { kind: 'cancelled', booking: { ...booking, status: 'cancelled' } };
    }).immediate;

    const result = cancelBooking();
    if (result.kind === 'booking_not_found') {
      return res.status(404).json({ error: 'booking_not_found', message: 'Booking not found.' });
    }
    if (result.kind === 'already_cancelled') {
      return res.status(409).json({ error: 'booking_cancelled', message: 'This booking is already cancelled.' });
    }
    return res.status(200).json(result.booking);
  });

  if (serveFrontend) {
    app.use(express.static(path.join(projectDirectory, 'dist')));
    app.get(/.*/, (req, res, next) => {
      if (!req.headers.accept?.includes('text/html')) return next();
      return res.sendFile(path.join(projectDirectory, 'dist', 'index.html'));
    });
  }

  app.use((req, res) => {
    res.status(404).json({ error: 'not_found', message: 'Endpoint not found.' });
  });

  app.use((error, _req, res, _next) => {
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'invalid_json', message: 'Request body must be valid JSON.' });
    }
    if (error.type === 'entity.too.large') {
      return res.status(413).json({ error: 'payload_too_large', message: 'Request body is too large.' });
    }
    console.error(error);
    return res.status(500).json({ error: 'internal_error', message: 'An unexpected server error occurred.' });
  });

  return app;
}
