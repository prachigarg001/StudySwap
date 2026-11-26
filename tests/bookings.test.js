import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, test } from 'node:test';
import { createApp } from '../server/app.js';
import { openDatabase, seedDatabase } from '../server/db.js';

const fixtures = new Set();

async function createFixture() {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'studyswap-test-'));
  const databasePath = path.join(directory, 'test.sqlite');
  const db = openDatabase(databasePath);
  seedDatabase(db);
  const server = createApp(db).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  const fixture = {
    databasePath,
    directory,
    db,
    server,
    url: `http://127.0.0.1:${port}`
  };
  fixtures.add(fixture);
  return fixture;
}

async function closeServer(server) {
  if (!server.listening) return;
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}

async function postBooking(url, sessionId, alias) {
  return fetch(`${url}/bookings`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sessionId, alias })
  });
}

afterEach(async () => {
  for (const fixture of fixtures) {
    await closeServer(fixture.server);
    if (fixture.db.open) fixture.db.close();
    fs.rmSync(fixture.directory, { recursive: true, force: true });
    fixtures.delete(fixture);
  }
});

test('creates bookings, validates sessions, and rejects duplicate active aliases', async () => {
  const { url } = await createFixture();

  const health = await fetch(`${url}/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok' });

  const listing = await fetch(`${url}/sessions`);
  assert.equal((await listing.json()).length, 3);

  const created = await postBooking(url, 'S1', 'StudyFox');
  assert.equal(created.status, 201);
  const booking = await created.json();
  assert.equal(booking.sessionId, 'S1');
  assert.equal(booking.alias, 'StudyFox');

  const duplicate = await postBooking(url, 'S1', 'studyfox');
  assert.equal(duplicate.status, 409);
  assert.equal((await duplicate.json()).error, 'duplicate_booking');

  const unknown = await postBooking(url, 'missing-session', 'AnotherFox');
  assert.equal(unknown.status, 404);
  assert.equal((await unknown.json()).error, 'session_not_found');

  const details = await fetch(`${url}/sessions/S1`);
  assert.equal((await details.json()).bookingCount, 1);
});

test('rejects a fourth booking and leaves exactly three confirmed seats occupied', async () => {
  const { db, url } = await createFixture();
  for (const alias of ['AlgebraFox1', 'AlgebraFox2', 'AlgebraFox3']) {
    assert.equal((await postBooking(url, 'S1', alias)).status, 201);
  }

  const fourth = await postBooking(url, 'S1', 'AlgebraFox4');
  assert.equal(fourth.status, 409);
  assert.deepEqual(await fourth.json(), {
    error: 'session_full',
    message: 'This session has no places left.'
  });
  assert.equal(db.prepare(
    "SELECT COUNT(*) AS count FROM bookings WHERE session_id = 'S1' AND status = 'confirmed'"
  ).get().count, 3);
});

test('cancellation frees a seat and permits a later booking', async () => {
  const { url } = await createFixture();
  const created = await postBooking(url, 'S1', 'CancelFox');
  const booking = await created.json();

  const cancelled = await fetch(`${url}/bookings/${booking.id}`, { method: 'DELETE' });
  assert.equal(cancelled.status, 200);
  assert.equal((await cancelled.json()).status, 'cancelled');

  const rebooked = await postBooking(url, 'S1', 'NewFox');
  assert.equal(rebooked.status, 201);
  assert.equal((await postBooking(url, 'S1', 'CancelFox')).status, 201);
  const details = await fetch(`${url}/sessions/S1`);
  assert.equal((await details.json()).availableSeats, 1);

  const repeatCancellation = await fetch(`${url}/bookings/${booking.id}`, { method: 'DELETE' });
  assert.equal(repeatCancellation.status, 409);
});

test('persists bookings when the database connection and API server restart', async () => {
  const fixture = await createFixture();
  const created = await postBooking(fixture.url, 'S2', 'PersistentFox');
  assert.equal(created.status, 201);

  await closeServer(fixture.server);
  fixture.db.close();
  fixture.db = openDatabase(fixture.databasePath);
  fixture.server = createApp(fixture.db).listen(0, '127.0.0.1');
  await new Promise((resolve) => fixture.server.once('listening', resolve));
  const { port } = fixture.server.address();
  fixture.url = `http://127.0.0.1:${port}`;

  const bookings = await fetch(`${fixture.url}/bookings`);
  const rows = await bookings.json();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].alias, 'PersistentFox');
  assert.equal(rows[0].status, 'confirmed');
});

test('only one simultaneous request takes the final available seat', async () => {
  const { db, url } = await createFixture();
  for (const alias of ['FinalSeat1', 'FinalSeat2']) {
    assert.equal((await postBooking(url, 'S1', alias)).status, 201);
  }

  const responses = await Promise.all(
    ['RaceFox1', 'RaceFox2', 'RaceFox3', 'RaceFox4'].map((alias) => postBooking(url, 'S1', alias))
  );
  assert.equal(responses.filter((response) => response.status === 201).length, 1);
  assert.equal(responses.filter((response) => response.status === 409).length, 3);
  assert.equal(db.prepare(
    "SELECT COUNT(*) AS count FROM bookings WHERE session_id = 'S1' AND status = 'confirmed'"
  ).get().count, 3);
});

test('database capacity trigger rejects direct writes outside the API', async () => {
  const { db } = await createFixture();
  const insert = db.prepare("INSERT INTO bookings (session_id, alias) VALUES ('S2', ?)");
  insert.run('DirectFox1');
  insert.run('DirectFox2');
  assert.throws(() => insert.run('DirectFox3'), /session_full/);
  assert.equal(db.prepare(
    "SELECT COUNT(*) AS count FROM bookings WHERE session_id = 'S2' AND status = 'confirmed'"
  ).get().count, 2);
});
