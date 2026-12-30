# Moneta

An iOS and Android app that teaches personal finance in short daily lessons, then brings each idea back before you
forget it.

[Website](https://moneta-opal-alpha.vercel.app) · [37-second demo](public/videos/moneta-demo.mp4) ·
[API](docs/api.md) · [All docs](docs/README.md)

![The Moneta website: the headline "Build money confidence in 5-minute lessons" beside the size of the curriculum, 84 lessons and 540 items across six levels](docs/landing-page.webp)

It is not in the App Store or Google Play yet. The website is live, and the app runs from source.

This is what a question looks like, from the fourth level:

> You spend $50,000 a year and a pension pays $2,500 per month. How much must the portfolio provide this year?

Type the number. The server marks it, and the app shows the working: `Pension income = 2500 x 12 = 30000. Portfolio
draw = 50000 - 30000 = 20000.`

## The course

84 lessons, 540 questions, six levels of 14 lessons each. The first lessons take about five minutes and the last ones
up to eleven.

| Level | From | To |
| --- | --- | --- |
| F1 | Cash Flow Basics | Goal-Setting Ladder |
| F2 | Emergency Fund Strategy | Negotiating Bills Playbook |
| F3 | Investing Basics | HSA Playbook |
| F4 | Retirement Income Planning | Long-Term Care Planning |
| F5 | Small Business Cash Systems | Leverage Risk Budget |
| F6 | Advanced Tax Strategy | Charitable Giving Vehicles |

F1 to F3 are free. F4 to F6 are the paid tier, Moneta Pro.

Each lesson is written out in full. An earlier version built most of them from a formula, and that content was retired.
All 84 are still marked provisional: no finance professional has reviewed them yet, and tax, insurance and investing
need it most.

Moneta is educational. It gives no financial advice, no trading signals and no investment recommendations.

## How it works

- **Placement.** A short test picks your starting level. Taking it again never moves you down.
- **Today.** The app opens on the reviews that are due, then your next lesson.
- **Mastery.** Each skill has a score from 0 to 1. A right answer adds 0.10 and a wrong one takes away 0.07. Weak skills
  come back after a day, strong ones after three.
- **Streaks** count days in your own time zone. Pro can repair one missed day.
- **Your data.** You can export or delete the account from the app.

Those numbers are starting guesses, to be revisited when there is real learner data.

## Run it

Node.js 24. The backend keeps everything in memory until you give it a `DATABASE_URL`, so there is no database to set
up.

```bash
npm install
npm run dev          # the API and the website on http://localhost:3000
```

If port 3000 is taken, use `PORT=3100 npm run dev`. Then, in a second terminal:

```bash
cd mobile
npm install
cp .env.example .env
npm run start
```

From there, `npm run ios` opens the iOS simulator, `npm run android` the Android emulator and `npm run web` a browser.
On a real phone, point `EXPO_PUBLIC_API_BASE_URL` at your computer's address on the network: the app warns you if it is
still `localhost`. [mobile/README.md](mobile/README.md) covers store builds and in-app purchases.

## Where things are

- `src/` is the backend API: TypeScript, Express, Postgres. `src/engine.ts` holds the mastery, review and streak rules.
- `src/content/curriculum.seed.ts` and `src/content/curriculum.authored.ts` are the course.
- `mobile/` is the Expo app for iOS, Android and web.
- `public/marketing/` is the website's assets, served from `/`.

`npm run verify` runs every check CI runs. It needs a Postgres `DATABASE_URL`, or `REQUIRE_INTEGRATION_TESTS=false`.

## Reference

<details>
<summary>API routes</summary>

- auth register/login (`POST /api/auth/register`, `POST /api/auth/login`)
- refresh/logout (`POST /api/auth/refresh`, `POST /api/auth/logout`, `POST /api/auth/logout-all`)
- account export/deletion (`GET /api/auth/account/export`, `DELETE /api/auth/account`)
- onboarding placement (`GET` and `POST /api/onboarding/placement`)
- daily learning feed (`GET /api/learn/today/:userId`)
- curriculum path and lesson detail (`GET /api/learn/path/:userId`, `GET /api/learn/lessons/:lessonId`)
- session completion with mastery/streak updates (`POST /api/sessions/complete`)
- progress summary (`GET /api/progress/:userId`)
- streak repair, Pro-only, for a single missed day (`POST /api/progress/:userId/streak/repair`)
- billing entitlement read/sync (`GET /api/billing/entitlements/:userId`, `POST /api/billing/entitlements/sync`)
- health/readiness/metrics (`GET /health`, `GET /ready`, `GET /metrics`)

</details>

<details>
<summary>Configuration, deploy and release scripts</summary>

Backend:

- `PORT` (default: `3000`)
- `NODE_ENV` (`development` or `production`)
- `JWT_SECRET` (required in production, minimum 32 chars, must not be placeholder/default)
- `JWT_REFRESH_SECRET` (required in production, minimum 32 chars, must not be placeholder/default, and must differ from `JWT_SECRET`)
- `JWT_ACCESS_TTL_SECONDS` (default: `3600`)
- `JWT_REFRESH_TTL_SECONDS` (default: `604800`)
- `REFRESH_TOKEN_PRUNE_INTERVAL_SECONDS` (default: `300`)
- `CORS_ORIGINS` (comma-separated allowlist)
- `DATABASE_URL` (required in production; app exits if missing)
- `DATABASE_URL_UNPOOLED` (optional direct connection for migrations when `DATABASE_URL` goes through a pooler)
- `CRON_SECRET` (needed on Vercel, whose cron sends it to `GET /internal/prune-refresh-tokens`)
- `EMAIL_DELIVERY=disabled` (production without SMTP: password reset reports itself unavailable) or `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
- `SUBSCRIPTIONS=disabled` (production without store billing: the app sells nothing)
- `SENTRY_DSN` (optional error reports)
- `METRICS_TOKEN` (required in production, minimum 24 chars, to access `GET /metrics` with `Authorization: Bearer <token>`)
- `RATE_LIMIT_REDIS_URL` (optional Redis store for distributed rate limiting; recommended in production)
- `TRUST_PROXY` (`true`/`false`; defaults to `true` in production)
- `BILLING_WEBHOOK_SECRET` (required in production; HMAC secret for billing reconciliation webhooks)
- `APPLE_SHARED_SECRET` (required if iOS subscriptions are supported)
- `GOOGLE_PLAY_PACKAGE_NAME` and `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` (required together if Android subscriptions are supported)
- `BILLING_ALLOW_SANDBOX_PURCHASES` (`false` in production; defaults to enabled only outside production)
- `BILLING_PROVIDER_TIMEOUT_MS` (optional, defaults to `8000`)

Production readiness helper:

- Run `./scripts/production-readiness-check.sh` in your deployment environment to verify required env vars and secure defaults before promoting traffic.
- Run `./scripts/final-verification-gate.sh` before release sign-off to validate backend/mobile lint, tests, build, integration tests, coverage thresholds, and high/critical security audit gates.
- If you intentionally need to skip integration tests locally, set `REQUIRE_INTEGRATION_TESTS=false` explicitly.
- Run `NODE_ENV=production ./scripts/billing-release-readiness-check.sh` to validate billing provider/mobile SKU configuration before submitting store builds.
- Run `./scripts/generate-redacted-env-report.sh` to create a shareable, non-secret environment evidence snapshot for release review.
- Run `./scripts/collect-release-evidence.sh` in the target environment to bundle check outputs into `artifacts/release-evidence/<timestamp>/`.

Mobile:

- `EXPO_PUBLIC_API_BASE_URL`

Deploy/rollback scripts:

- `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PATH`, `DEPLOY_KNOWN_HOSTS` (required)
- `DEPLOY_SERVICE_NAME` (optional, defaults to `moneta`)
- `RELEASE_ID` (optional, auto-generated by workflow)
- `KEEP_RELEASES` (optional, defaults to `5`)

Branch protection scripts:

- `./scripts/configure-branch-protection.sh [branch]`
- `./scripts/verify-branch-protection.sh [branch]`
- `./scripts/collect-release-evidence.sh`

Links on the website (optional):

- `MARKETING_IOS_URL`
- `MARKETING_ANDROID_URL`
- `MARKETING_WAITLIST_URL`
- `MARKETING_PRIVACY_URL`
- `MARKETING_TERMS_URL`

</details>

<details>
<summary>Checks</summary>

- Backend coverage gate: `npm run test:ci`
- Backend E2E smoke: `npm run build && npm run test:e2e`
- Synthetic uptime checks: `SYNTHETIC_BASE_URL=<url> SYNTHETIC_METRICS_TOKEN=<token> npm run check:synthetic-uptime`
- Mobile coverage gate: `cd mobile && npm run test:ci`

Documentation:

- Run `npm run check:docs` to verify required docs exist, internal markdown links resolve, and no local-only filesystem paths have leaked into repo docs.
- Run `./scripts/launch-doc-readiness-check.sh` only after real legal, support, store, and release values have been supplied.

The final verification gate takes two settings:

- `MOBILE_AUDIT_LEVEL` controls the strictness of mobile audit checks in `./scripts/final-verification-gate.sh`.
  - `high` (default): fail on high/critical vulnerabilities.
  - `moderate`: fail on moderate/high/critical vulnerabilities.
  - `off`: skip mobile audit (non-release troubleshooting only).
- `REQUIRE_HIGH_RELEASE_POLICY` defaults to `true` and blocks the gate unless `MOBILE_AUDIT_LEVEL=high`.
  - Keep this `true` for ship/release candidates.
  - Set to `false` only for temporary non-release diagnostics.

</details>

<details>
<summary>Every document</summary>

- [Documentation Index](docs/README.md)
- [Product Requirements Document](docs/product-requirements-document.md)
- [MVP API Documentation](docs/api.md)
- [Operations Guide](docs/operations.md)
- [Go-Live Checklist](docs/go-live-checklist.md)
- [Launch Inputs Handoff Template](docs/launch-inputs-handoff-template.md)
- [Launch Missing Values Checklist](docs/launch-missing-values-checklist.md)
- [Brand Identity](docs/brand/identity.md)
- [Content Readiness Summary](docs/content-readiness.md)
- [Release Evidence Template](docs/release-evidence-template.md)
- [Release Evidence Summary (2026-02-13)](docs/release-evidence-2026-02-13.md)
- [Content Inventory (2026-02-14)](docs/content-inventory-2026-02-14.md)
- [Content Editorial Review Report (2026-02-14)](docs/content-editorial-review-2026-02-14.md)
- [Observability Production Setup](docs/observability-production-setup.md)
- [Secret Rotation Policy](docs/security-secret-rotation-policy.md)
- [External Go-Live Execution Guide](docs/external-go-live-execution-guide.md)
- [Store Billing QA Matrix Template](docs/store-billing-qa-matrix-template.md)
- [Compliance: Privacy Policy (Draft)](docs/compliance/privacy-policy.md)
- [Compliance: Subscription Terms (Draft)](docs/compliance/subscription-terms.md)
- [Compliance: Account/Data Deletion Policy (Draft)](docs/compliance/account-data-deletion-policy.md)
- [Runbook: Database Outage](docs/runbooks/database-outage.md)
- [Runbook: Redis Rate Limit Outage](docs/runbooks/redis-rate-limit-outage.md)
- [Runbook: Auth Failure Spike](docs/runbooks/auth-failure-spike.md)
- [Release Sign-Off Report (2026-02-13)](docs/release-signoff-2026-02-13-updated.md)
- [Parallel Agent Closeout Plan (2026-02-13)](docs/parallel-agent-closeout-2026-02-13.md)
- [Multi-Agent Execution Plan](docs/multi-agent-execution-plan.md)
- [PR Acceptance Checklist](docs/pr-acceptance-checklist.md)
- [Production Readiness Checklist v2](docs/production-readiness-checklist-v2.md)
- [Release Go/No-Go Matrix](docs/release-go-no-go-matrix.md)

</details>

## Licence

Proprietary. The source is public to read, and all rights are reserved: see [LICENSE](LICENSE).

Made by [Lorenzo Scaturchio](https://lscaturchio.xyz).
