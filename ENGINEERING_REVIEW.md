# Engineering Review

Date: 2026-12-26

## Changes made in this branch

- Increased the minimum configured JWT secret length from 6 to 32 characters.
- Removed the hard-coded database password fallback.
- Aligned the PostgreSQL port and database-name defaults with the repository's `.env.example`.

## Remaining security work

1. **Separate token secrets:** access and refresh JWTs currently use the same signing secret. Introduce a distinct `JWT_REFRESH_SECRET`, rotate existing sessions, and validate token type at every boundary.
2. **Refresh-token lifecycle:** add rotation and server-side revocation so a stolen refresh token cannot be reused indefinitely.
3. **PIN protection:** rate-limit dashboard PIN verification and add lockout/backoff with audit logging.
4. **Cookie parsing:** replace the hand-written cookie parser in `backend/server/server.js` with the maintained `cookie-parser` middleware and configure cookie attributes consistently.
5. **Database credentials:** configure `PGPASSWORD` in the local `.env` and secret manager; do not rely on implicit local trust in deployed environments.

## Performance and architecture

- Keep database access in repositories/services rather than expanding route handlers.
- Add pagination and bounded limits to dashboard and POS list endpoints.
- Check the existing indexes against actual POS reporting queries using `EXPLAIN (ANALYZE, BUFFERS)`.
- Cache only derived, low-risk dashboard aggregates after measuring query cost and defining invalidation.
- Preserve the current middleware/role separation; introduce domain services where repeated business rules appear.

## Validation status

No automated tests, builds, database integration tests, or dependency audit were run in this source-only review. CI and staging verification are required before merge.
