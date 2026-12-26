# Moneta Go-Live Checklist

What is left between this repo and a public launch, in order. Setting names only: values live in Vercel, Expo and the
stores, never in this repo.

Moneta has two parts: the API with its landing page (Vercel, one function, Postgres) and the phone app (Expo EAS builds,
App Store and Google Play). The API can go live first.

## 1. Choose how much to launch with

The server runs without these two; say so on purpose, or it refuses to start:

- `EMAIL_DELIVERY=disabled`: no mail provider yet. Password reset says it is not available; everything else works.
- `SUBSCRIPTIONS=disabled`: no store billing yet. The app sells nothing and Pro lessons stay locked.

## 2. API and landing page (Vercel)

- [ ] Vercel project connected to this repo. Pushes to `main` deploy to production; `vercel.json` holds the rest.
- [ ] Postgres database. Migrations run by themselves on the first request.
- [ ] Domain added in Vercel, if not using the `vercel.app` one.
- [ ] Production settings in Vercel:

| Setting | Needed | Notes |
| --- | --- | --- |
| `NODE_ENV` | yes | `production` (Vercel sets it) |
| `DATABASE_URL` | yes | Pooled connection |
| `DATABASE_URL_UNPOOLED` | with a pooled `DATABASE_URL` | Direct connection, used for migrations only |
| `JWT_SECRET`, `JWT_REFRESH_SECRET` | yes | At least 32 characters each, different from each other |
| `METRICS_TOKEN` | yes | At least 24 characters; opens `/metrics` |
| `CRON_SECRET` | yes | Vercel sends it with the daily clean-up in `vercel.json`; without it the clean-up is refused |
| `BILLING_WEBHOOK_SECRET` | yes | At least 24 characters, also with subscriptions off |
| `CORS_ORIGINS` | only for a web app on another address | Exact addresses, comma-separated, no `*`. The preflight in step 3 asks for one |
| `EMAIL_DELIVERY` | instead of SMTP | See step 1 |
| `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | for password reset | Also `SMTP_PORT`, `SMTP_SECURE` when not 587 with STARTTLS |
| `SUBSCRIPTIONS` | instead of store billing | See step 1 |
| `APPLE_SHARED_SECRET` | iOS subscriptions | |
| `GOOGLE_PLAY_PACKAGE_NAME`, `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` | Android subscriptions | Both or neither |
| `RATE_LIMIT_REDIS_URL` | recommended | Without it each function instance counts on its own |
| `SENTRY_DSN` | optional | Error reports stay off without it |
| `MARKETING_IOS_URL`, `MARKETING_ANDROID_URL`, `MARKETING_WAITLIST_URL` | optional | Landing-page buttons; without them they scroll down the page |

Leave `BILLING_ALLOW_SANDBOX_PURCHASES` and `TRUST_PROXY` unset; production defaults are right on Vercel.

## 3. Check the API

- [ ] `./scripts/production-readiness-check.sh` passes with the production settings loaded.
- [ ] `/health` and `/ready` answer 200. A 503 "temporarily unavailable" means a setting is missing: the function log
      names it.
- [ ] `SYNTHETIC_BASE_URL=<address> SYNTHETIC_METRICS_TOKEN=<token> npm run check:synthetic-uptime` passes.
- [ ] Create an account, take the placement check, finish a lesson, export the data, delete the account.
- [ ] Database backups are on, and one restore has been tried.

## 4. Phone app (Expo EAS)

- [ ] Apple Developer and Google Play accounts, and an Expo project linked from `mobile/`.
- [ ] Settings in the Expo `production` environment (a build without them stops and names the missing one):
  - `EXPO_PUBLIC_API_BASE_URL`: the API address, `https://`
  - `EXPO_PUBLIC_PRIVACY_POLICY_URL`: `<API address>/legal/privacy-policy`
  - `EXPO_PUBLIC_TERMS_OF_SERVICE_URL`: `<API address>/legal/terms-of-service`
  - `EXPO_PUBLIC_SUBSCRIPTION_TERMS_URL`: `<API address>/legal/subscription-terms`
  - `EXPO_PUBLIC_FINANCIAL_DISCLAIMER_URL`: `<API address>/legal/financial-education-disclaimer`
  - `EXPO_PUBLIC_ACCOUNT_DELETION_POLICY_URL`: `<API address>/legal/account-data-deletion-policy`
  - `EXPO_PUBLIC_IOS_SUBSCRIPTION_PRODUCT_IDS`, `EXPO_PUBLIC_ANDROID_SUBSCRIPTION_PRODUCT_IDS`: needed even with
    subscriptions off; use the product IDs planned for the stores
- [ ] `npx eas-cli build --profile production` for each platform.
- [ ] [Manual QA](qa/mobile-manual-qa-checklist.md) on a real iPhone and a real Android phone.

## 5. Stores and policies

- [ ] Someone qualified has read the five policies in `docs/compliance/` and the tax, insurance and retirement lessons.
- [ ] Listings and screenshots, from [App Store](store-submission/app-store-connect-metadata-template.md),
      [Google Play](store-submission/google-play-listing-template.md) and
      [assets](store-submission/store-assets-checklist.md).
- [ ] A review account for the stores. Type its password into the store form only.
- [ ] With subscriptions on: products made in both stores, `./scripts/billing-release-readiness-check.sh` passes, and the
      [billing QA matrix](store-billing-qa-matrix-template.md) is filled in from test purchases.

## If something goes wrong

- API: promote the previous deployment in Vercel. The migrations so far only add columns and tables, so older code still runs.
- Incidents: `docs/runbooks/`. Monitoring: [observability setup](observability-production-setup.md).

Staging on your own server is optional: [staging setup](staging-environment-setup.md). Without its secrets the Deploy
Staging workflow skips.
