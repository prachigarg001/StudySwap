# StudySwap API Contract

Base URL in development: `http://127.0.0.1:3001`. All responses use JSON. Session IDs are strings (`S1`, `S2`, `S3`); booking IDs are positive integers.

## `GET /health`

Checks that the API process is responding.

**Success — `200 OK`**

```json
{ "status": "ok" }
```

## `GET /sessions`

Returns all sessions in seed order. `bookingCount` and `availableSeats` count confirmed bookings only.

**Success — `200 OK`**

```json
[
  {
    "id": "S1",
    "title": "Algebra",
    "start": "Monday, 16:00",
    "capacity": 3,
    "bookingCount": 0,
    "availableSeats": 3,
    "full": false
  }
]
```

## `GET /sessions/:id`

Returns one session and its confirmed fictional aliases.

**Success — `200 OK`**

```json
{
  "id": "S1",
  "title": "Algebra",
  "start": "Monday, 16:00",
  "capacity": 3,
  "bookingCount": 0,
  "availableSeats": 3,
  "full": false,
  "bookedAliases": []
}
```

**Errors**

- `404 Not Found`: `{"error":"session_not_found","message":"Session not found."}`

## `POST /bookings`

Creates a confirmed booking. Send JSON with a fictional alias of 1–40 characters and an existing string `sessionId`.

**Request**

```json
{ "sessionId": "S1", "alias": "CuriousOwl" }
```

**Success — `201 Created`**

```json
{
  "id": 1,
  "sessionId": "S1",
  "alias": "CuriousOwl",
  "status": "confirmed",
  "createdAt": "2026-11-26 18:30:00"
}
```

**Errors**

- `400 Bad Request`: missing or wrongly typed `sessionId`/`alias`, blank alias, or alias longer than 40 characters; malformed JSON returns `invalid_json`.
- `404 Not Found`: `{"error":"session_not_found","message":"Session not found."}`
- `409 Conflict` (session full): `{"error":"session_full","message":"This session has no places left."}`
- `409 Conflict` (duplicate alias): `{"error":"duplicate_booking","message":"This alias already has a confirmed booking for this session."}`
- `413 Payload Too Large`: `{"error":"payload_too_large","message":"Request body is too large."}`

## `GET /bookings`

Returns every booking, including cancelled records, newest first. Each row also includes `sessionTitle` and `sessionStart`.

**Success — `200 OK`**

```json
[
  {
    "id": 1,
    "sessionId": "S1",
    "alias": "CuriousOwl",
    "status": "confirmed",
    "createdAt": "2026-11-26 18:30:00",
    "sessionTitle": "Algebra",
    "sessionStart": "Monday, 16:00"
  }
]
```

## `DELETE /bookings/:id`

Cancels an existing confirmed booking. The record remains persisted with `status: "cancelled"` and no longer occupies a seat.

**Success — `200 OK`**

```json
{ "id": 1, "sessionId": "S1", "alias": "CuriousOwl", "status": "cancelled" }
```

**Errors**

- `400 Bad Request`: booking ID is not a positive integer.
- `404 Not Found`: `{"error":"booking_not_found","message":"Booking not found."}`
- `409 Conflict`: `{"error":"booking_cancelled","message":"This booking is already cancelled."}`

## Common errors

Unexpected errors return `500 Internal Server Error` with:

```json
{ "error": "internal_error", "message": "An unexpected server error occurred." }
```

Oversized JSON bodies return `413 Payload Too Large` with a readable JSON error.

Unmatched API routes return `404` with `error: "not_found"`. In production, browser navigations that accept `text/html` fall back to the React app so client-side routes can load. All API error responses contain readable `error` and `message` fields.
