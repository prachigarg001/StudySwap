# StudySwap

StudySwap is a peer study-session booking app. Students can browse sessions, see confirmed fictional aliases, reserve a seat, and cancel a reservation. The backend uses SQLite as its persistent source of truth; no accounts or real personal information are collected.

## Technology

- React 19, Vite, and Tailwind CSS
- Node.js and Express
- SQLite through `better-sqlite3`
- Lucide React icons
- Node's built-in test runner

## Requirements

- Node.js 20.19+ or 22.12+ (Node.js 24 is also supported)
- npm

## Install, seed, and run

From the project directory:

```powershell
npm install
npm run db:seed
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://127.0.0.1:5173`). The API is available at `http://127.0.0.1:3001`.

The database file is `database/studyswap.sqlite`. The seed command creates the schema and inserts the three starter sessions with `INSERT OR IGNORE`, so it is safe to rerun and does not erase bookings. The server initializes the schema on startup; seed once before using a new database.

To run the automated API/database tests and create a production build:

```powershell
npm test
npm run build
```

To run only the API in production after building:

```powershell
$env:NODE_ENV = 'production'
npm start
```

The backend serves the built frontend and API on port `3001` in production. Set `PORT` to change the port. Set `DATABASE_PATH` to use a different SQLite file; the parent directory is created as needed.

## Sessions

| ID | Title | Schedule | Capacity |
| --- | --- | --- | ---: |
| S1 | Algebra | Monday, 16:00 | 3 |
| S2 | Resume Review | Tuesday, 17:00 | 2 |
| S3 | Python | Wednesday, 16:00 | 4 |

## API

All endpoints return JSON. Booking responses use `sessionId` in camel case. For request/response examples and status codes, see [API_CONTRACT.md](./API_CONTRACT.md).

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Check API availability |
| GET | `/sessions` | List sessions and current seat counts |
| GET | `/sessions/:id` | Session details and confirmed fictional aliases |
| POST | `/bookings` | Reserve an available seat |
| GET | `/bookings` | List confirmed and cancelled bookings |
| DELETE | `/bookings/:id` | Cancel a booking and release its seat |

### Duplicate booking policy

An alias can have at most one **confirmed** booking per session. ASCII letters are compared case-insensitively after trimming surrounding whitespace (`StudyFox` and `studyfox` are treated as the same alias); SQLite's built-in `lower()` does not case-fold non-ASCII letters. After cancellation, the same alias may book that session again. Aliases must be fictional and 1–40 characters long.

### Capacity enforcement

The booking API wraps validation and insertion in a SQLite `BEGIN IMMEDIATE` transaction. SQLite obtains the write reservation before checking the count, serializing competing writers rather than allowing a check-then-insert race. In addition, `database/schema.sql` installs a `BEFORE INSERT` trigger that rejects a confirmed booking once the session's confirmed count reaches its capacity. Capacity is therefore enforced by the database even for writes that bypass Express. A partial unique index independently guarantees the duplicate-booking policy. Cancellation is also an immediate transaction; changing a booking to `cancelled` releases its seat without deleting the booking record.

Foreign-key enforcement is enabled on each SQLite connection. Bookings persist in the database file across server restarts. The database diagram and constraint notes are in [ENTITY_DIAGRAM.md](./ENTITY_DIAGRAM.md).

## Tests and evidence

Run `npm test` to exercise normal booking, invalid sessions, duplicates, full-session conflicts and the unchanged confirmed count, cancellation/rebooking, persistence across API/database restart, concurrent final-seat requests, and direct-write trigger enforcement. Test results are saved in [evidence/test-results.txt](./evidence/test-results.txt); recorded API scenarios are in [evidence/final-api-audit.json](./evidence/final-api-audit.json).

Submission screenshots are stored in `evidence/`: [home](./evidence/studyswap-home.png), [session details](./evidence/session-details.png), [booking management](./evidence/booking-management.png), and [API 409 evidence](./evidence/api-409-response.png).
