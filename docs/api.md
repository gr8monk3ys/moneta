# Moneta MVP API

Base URL: `http://localhost:3000`

## Health, readiness, and metrics

### `GET /health`
Basic liveness endpoint.

### `GET /ready`
Readiness endpoint that validates storage availability.

### `GET /metrics`
Prometheus metrics endpoint. In production, requires `Authorization: Bearer <METRICS_TOKEN>`.

## Authentication

### `POST /api/auth/register`
Registers a user with email/password and initializes their finance profile.
- Body:
  - `email`
  - `password`
- Response:
  - `userId`
  - `email`

### `POST /api/auth/login`
Returns an access token and refresh token.

### `POST /api/auth/password/reset/request`
Requests a one-time password reset code for the given email address.
- Body:
  - `email`
- Response:
  - `{ success: true }` (always; does not reveal whether the email exists)

### `POST /api/auth/password/reset/confirm`
Resets the password using a valid reset code.
- Body:
  - `email`
  - `code` (8-digit code)
  - `newPassword` (min 8 chars)
- Response:
  - `{ success: true }`

### `POST /api/auth/refresh`
Rotates refresh token and issues a fresh access/refresh pair.

### `POST /api/auth/logout`
Revokes all refresh tokens for the current session.

### `POST /api/auth/logout-all`
Revokes all refresh tokens for the authenticated user.

### `GET /api/auth/account/export`
Returns an authenticated user data export snapshot:
- profile and entitlement state
- refresh token session history
- processed billing webhook history

### `DELETE /api/auth/account`
Deletes the authenticated account and related lifecycle data.
- Required body:
  - `confirmation`: must be `DELETE_ACCOUNT`

## Protected routes
All routes below require `Authorization: Bearer <access-token>`.

### `GET /api/onboarding/placement`
Returns the placement check: `questions`, two multiple-choice questions per level (`itemId`, `prompt`, `choices`), without answer keys.

### `POST /api/onboarding/placement`
Stores the finance level for the authenticated user. A re-run never lowers it, and `nextLesson` starts at that level.
- Body: `answers` (`[{ itemId, answer }]`, graded on the server; unanswered questions count as wrong), or `correctAnswers` and `totalQuestions`.
- Returns `level`, `correctAnswers` and `totalQuestions`.

### `GET /api/learn/today/:userId`
Returns reviews that are currently due (based on persisted per-skill schedule) and next recommended lesson. `:userId` must match token subject.
- Includes `entitlement` and `features` so clients can render free-vs-pro limits.
- Free users are limited to a capped due-review queue (`features.maxDueReviews`), while active Pro users receive the full queue.
- `nextLesson` returns lesson metadata only (no answer keys).
- `subscriptionsAvailable` is `false` when the server runs with `SUBSCRIPTIONS=disabled`; the app then hides every purchase button.

### `GET /api/learn/path/:userId`
Returns curriculum path metadata for the authenticated user.
- Includes each lesson with `locked` flag based on entitlement (free vs pro).
- Includes `completed` flag for lesson-level progression tracking.

### `GET /api/learn/lessons/:lessonId`
Returns lesson details for the authenticated user.
- Premium lessons return `402` when the user does not have Pro access.
- Lesson items exclude answer keys (`correctAnswer`) in API responses.
- Lesson items include delivery metadata (`format`, `choices`, `explanation`) for richer rendering.

### `POST /api/sessions/complete`
Stores item outcomes, updates streak, and schedules review items.
- Optional body field: `timeZone` (IANA timezone like `America/New_York`) to compute streak day boundaries.
- Optional body field: `lessonId` to evaluate and persist lesson completion against ordered curriculum progression.
- Optional header fallback: `x-user-timezone` if `timeZone` is omitted.
- Response may include `lessonProgress` with completion score/coverage metadata when `lessonId` is provided.

### `GET /api/progress/:userId`
Returns level, streak, and mastery summary. `:userId` must match token subject.
- Includes `plan` and `premiumActive` status.
- Includes lesson progression summary (`completedLessons`, `totalLessons`).
- Includes `streakRepairAvailable`: `true` only when the user has the `streakRepair` feature and `POST /api/progress/:userId/streak/repair` would succeed right now. Day boundaries use the optional `timeZone` query parameter, then the `x-user-timezone` header, then UTC.

### `POST /api/progress/:userId/streak/repair`
Repairs a streak that was broken by exactly one missed day (Pro-only). `:userId` must match token subject.
- Optional body field: `timeZone` (IANA timezone) to compute streak day boundaries; falls back to the `x-user-timezone` header, then UTC.
- Returns `402` when the user does not have the `streakRepair` feature (free plan).
- Returns `409` when there is no streak to repair, the streak is not currently broken, or more than one day was missed (repair only covers a single missed day).
- On success, returns `{ userId, streakDays, lastActiveDate }`; `streakDays` is preserved, not incremented. A repeat call for the same break correctly returns `409` since the streak is no longer broken.

### `GET /api/billing/entitlements/:userId`
Returns current subscription entitlement and feature access for the authenticated user. `:userId` must match token subject.

### `POST /api/billing/entitlements/sync`
Synchronizes entitlement state after server-side store verification.
- Body:
  - `platform`: `ios | android | web`
  - `productId`: store product identifier
  - `purchaseToken`: platform purchase token or receipt reference (validated server-side, never persisted)
- The server verifies receipts against configured provider APIs and computes `isActive`/`currentPeriodEndsAt` from provider responses.

### `POST /api/billing/webhooks/reconcile`
Processes signed billing lifecycle events (renewal, cancellation, expiration) and reconciles user entitlements.
- Required headers:
  - `x-billing-signature`: HMAC signature (`<timestamp>.<hex-digest>`)
  - `x-billing-timestamp`: epoch seconds (used in signature and replay window checks)
- Body:
  - `eventId`: idempotency key from upstream billing event
  - `userId`
  - `platform`: `ios | android | web`
  - `productId`
  - `isActive`
  - `currentPeriodEndsAt` (optional): ISO timestamp
- Duplicate `eventId` values are ignored safely.

## Security and lifecycle controls

- Auth endpoints are rate-limited.
- API routes are rate-limited.
- Rate limit storage can be centralized with Redis via `RATE_LIMIT_REDIS_URL`.
- Helmet headers are enabled.
- CORS allowlist is configured via `CORS_ORIGINS`.
- Access tokens and refresh tokens use separate secrets and TTL settings.
- Refresh tokens are stored hashed and include session IDs.
- Refresh tokens are rotated, revocable by session/user, and pruned by policy.
