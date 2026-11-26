PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  start TEXT NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0)
);

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  alias TEXT NOT NULL CHECK (length(trim(alias)) BETWEEN 1 AND 40),
  status TEXT NOT NULL DEFAULT 'confirmed'
    CHECK (status IN ('confirmed', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS one_confirmed_booking_per_alias
  ON bookings(session_id, lower(trim(alias)))
  WHERE status = 'confirmed';

CREATE INDEX IF NOT EXISTS bookings_by_session_status
  ON bookings(session_id, status);

CREATE TRIGGER IF NOT EXISTS enforce_booking_capacity_on_insert
BEFORE INSERT ON bookings
WHEN NEW.status = 'confirmed'
BEGIN
  SELECT RAISE(ABORT, 'session_full')
  WHERE (
    SELECT COUNT(*) FROM bookings
    WHERE session_id = NEW.session_id AND status = 'confirmed'
  ) >= (
    SELECT capacity FROM sessions WHERE id = NEW.session_id
  );
END;

CREATE TRIGGER IF NOT EXISTS enforce_booking_capacity_on_update
BEFORE UPDATE OF status, session_id ON bookings
WHEN NEW.status = 'confirmed'
  AND (OLD.status != 'confirmed' OR OLD.session_id != NEW.session_id)
BEGIN
  SELECT RAISE(ABORT, 'session_full')
  WHERE (
    SELECT COUNT(*) FROM bookings
    WHERE session_id = NEW.session_id
      AND status = 'confirmed'
      AND id != OLD.id
  ) >= (
    SELECT capacity FROM sessions WHERE id = NEW.session_id
  );
END;
