# StudySwap Entity Diagram

```mermaid
erDiagram
    SESSIONS ||--o{ BOOKINGS : has
    SESSIONS {
        TEXT id PK
        TEXT title
        TEXT start
        INTEGER capacity
    }
    BOOKINGS {
        INTEGER id PK
        TEXT session_id FK
        TEXT alias
        TEXT status
        TEXT created_at
    }
```

Each booking references one session through `bookings.session_id`, with a foreign key to `sessions.id`. A session may have any number of historical booking rows, but no more than `capacity` rows may be `confirmed`.

SQLite foreign-key enforcement is enabled when each connection opens. The schema also defines:

- A positive-capacity check and a booking-status check.
- A partial unique index on `(session_id, lower(trim(alias)))` for confirmed bookings. This makes aliases unique per session without ASCII case or surrounding-whitespace differences; SQLite's built-in `lower()` does not case-fold non-ASCII letters. Cancelled records do not block a later booking.
- A `BEFORE INSERT` trigger that rejects confirmed inserts when the confirmed booking count already equals capacity.
- A `BEFORE UPDATE` trigger that applies the same capacity rule if a cancelled booking is ever restored to confirmed status or moved to another session.

The API begins a `BEGIN IMMEDIATE` SQLite transaction before checking the session, duplicate alias, and inserting a booking. This serializes competing writers before the capacity check; the trigger remains a second database-level guard. The transaction commits the booking as one operation or rolls back on failure. Cancellation uses its own immediate transaction to change status, preserving the historical row while releasing the seat.
