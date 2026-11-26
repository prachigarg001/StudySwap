# StudySwap — Final Project Audit

Audit date: 2026-11-27

## Completed requirements

- Inspected the complete project tree. The repository began empty: no Starter Kit, CSVs, templates, or existing application files were present.
- Confirmed the React/Vite frontend is wired to the Express API through the Vite proxy. The session list, detail, booking, and booking-management flows use the real API rather than mock records.
- SQLite schema, seed data, foreign-key enforcement, booking status constraints, active-alias uniqueness, capacity triggers, immediate booking/cancellation transactions, and persistent database startup are present.
- The REST routes cover health, session listing/details, booking creation/listing, and cancellation. The API contract and entity diagram were checked against the implementation. Documentation wording was clarified for validation errors, oversized request bodies, production SPA fallback, and SQLite's ASCII-only `lower()` behavior.
- Verified the documented install and seed commands: `npm install` completed with 0 reported vulnerabilities; `npm run db:seed` completed successfully. `npm run dev` was previously started successfully; the health API, seeded sessions, and Vite page returned successful responses.
- Re-ran `npm test`: **6 passed, 0 failed**. The output is in [evidence/test-results.txt](./evidence/test-results.txt).
- Re-ran `npm run build`: Vite transformed 1,596 modules and produced the production bundle successfully.
- Executed real HTTP API scenarios on disposable SQLite databases. Results are saved in [evidence/final-api-audit.json](./evidence/final-api-audit.json):
  - Booking returned `201`; cancellation returned `200` and restored all three Algebra seats.
  - The fourth confirmed Algebra booking returned `409` with `session_full`; the database remained at exactly three confirmed bookings.
  - After closing and reopening the API/database, the saved booking rows remained available.
  - Four concurrent requests for one remaining seat yielded one `201`, three `409`, and exactly two confirmed bookings in the capacity-two session.
  - Health, sessions, session details, booking list, booking creation, and cancellation endpoints returned their expected success codes.
- The local SQLite database and its backup both passed `PRAGMA integrity_check` (`ok`). The backup is at `C:\Users\Prachi Garg\.copilot\session-state\e5746e30-dd25-4412-98eb-27d7b9dc55cb\files\studyswap-before-final-audit.sqlite`. The backup contains the same rows as the source database.
- Updated `.gitignore` to exclude `.env.*` as well as `.env` and SQLite files. No environment files were found in the project tree; the local SQLite database is ignored by Git.
- GitHub preparation created the requested initial commit, `93dedf8` (`Initial commit: StudySwap full-stack booking application`), with 28 appropriate project files. The worktree is clean; no push has been made.

## Local database inspection

The local `database/studyswap.sqlite` contains four S1 (Algebra) booking rows:

| Booking ID | Alias | Status | Created (SQLite UTC) |
| ---: | --- | --- | --- |
| 1 | patrik | cancelled | 2026-11-26 18:54:02 |
| 2 | patrik | confirmed | 2026-11-26 18:55:39 |
| 3 | ken | confirmed | 2026-11-26 18:55:46 |
| 4 | chase | confirmed | 2026-11-26 18:55:52 |

There are exactly three confirmed bookings for capacity three. These rows were inspected and backed up; **none were deleted or changed**. Automated final-audit scenarios used temporary databases and did not add rows to this local database. The local file is gitignored, but it means the current local demo opens with Algebra full.

## Remaining issues

- **GitHub publication:** the local initial commit is ready, but the branch has no configured upstream (`origin/main [gone]`). Publishing remains pending user confirmation; no push was made.
- **Local demo state:** decide whether to retain the inspected local bookings or prepare a clean demo database. A verified backup exists; the current database has intentionally been left untouched.
- **Optional visual evidence:** no screenshot file is stored in `evidence/`. The frontend was rendered and inspected, but a screenshot should be saved if the submission rubric expects image evidence.
- **Alias case-folding scope:** duplicate comparison uses SQLite's built-in `lower()`, which case-folds ASCII letters only. This behavior is now documented. If aliases must be case-insensitive for non-ASCII alphabets too, Unicode-aware normalization and a corresponding database constraint/test are still needed.

## Missing deliverables

- No required code, schema, seed, README, API contract, entity diagram, or automated booking tests are missing.
- No Starter Kit files or CSVs were present to incorporate.
- A saved UI screenshot is not present; see the optional visual-evidence item above.

## Test results

| Check | Result |
| --- | --- |
| `npm install` | Passed; dependencies up to date, 0 reported vulnerabilities |
| `npm run db:seed` | Passed; schema ready and starter sessions seeded idempotently |
| `npm test` | Passed; 6 tests, 0 failures |
| `npm run build` | Passed; Vite production build completed |
| Normal booking | `201 Created` |
| Cancellation and seat release | `200 OK`; available seats returned to 3 |
| Fourth booking | `409 Conflict`, `session_full`; confirmed count remained 3 |
| Restart persistence | Passed; rows were available after database/API reopen |
| Concurrent last-seat requests | 1 success, 3 conflicts; confirmed count remained at capacity |
| Local/backup SQLite integrity | Both `ok`; row contents matched |
| Git hygiene | SQLite and `.env`/`.env.*` ignored; no environment files found; source remains untracked |

## Final submission checklist

- [x] Stage and commit/include the project files in the requested initial commit.
- [ ] Push to GitHub only after explicit confirmation.
- [ ] Decide whether the local full Algebra demo data should be retained or replaced with a clean database; preserve the verified backup if changing it.
- [ ] Save a UI screenshot to `evidence/` if the evaluator requires screenshot evidence.
- [ ] If non-ASCII aliases must compare case-insensitively, implement Unicode normalization and add a focused test; otherwise the documented ASCII behavior is explicit.
- [x] Database schema, seed SQL, API documentation, entity diagram, automated tests, test evidence, and final API scenario evidence are present.
