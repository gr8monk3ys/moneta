# Product

> Inferred from the repository (README, `docs/brand/identity.md`, the app's screens) and the owner's redesign brief; not yet confirmed in an interview. Correct anything that is wrong.

## Platform

ios

## Stack

Expo SDK 54, React Native 0.81, TypeScript (strict), React Navigation (native stack + bottom tabs), TanStack Query, expo-iap for subscriptions. Android ships from the same code; web is a dev preview only.

## Users

Adults who want to get better with everyday money decisions and have a few minutes a day: budgeting, emergency funds, interest, investing basics.

## Product Purpose

Finance learning in 5-minute lessons with spaced daily review: a guided path of lessons, a review queue, progress and streaks, and a Pro subscription that unlocks advanced tracks and unlimited reviews.

## Positioning

"Duolingo for learning finance" without the hype: build money confidence without being talked down to. Educational only, not financial advice.

## Operating Context

Short sessions on a phone, often one-handed, in any light; dark mode matters as much as light.

## Capabilities and Constraints

- Email/password auth with password reset; account export and deletion.
- In-app subscription via App Store / Google Play (sandbox mode in non-production builds).
- Lessons support multiple-choice, numeric and scenario answers.
- Legal links (privacy, terms, subscription terms, disclaimer, account deletion) are required in release builds.

## Brand Commitments

- Voice: clear, grounded, encouraging, credible. Avoid "get rich", "hacks", "secrets", "beat the market".
- Visual world: the owner's personal site (lscaturchio.xyz), adopted so all of the owner's apps share one style. See DESIGN.md.

## Evidence on Hand

No user research in the repo.

## Product Principles

- Calm, credible progress over gamified pressure.
- One clear next action per screen.

## Accessibility & Inclusion

Body and placeholder text at 4.5:1 or better in both appearances; 44pt touch targets; both light and dark appearances supported.
