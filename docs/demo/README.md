# Moneta demo

`public/videos/moneta-demo-v2.mp4` (73 s, captions in `moneta-demo-v2.vtt`) replaces the old 37 s clip on the marketing page.

## What it shows, all working

1. Sign up with email and password, land on Today.
2. A full lesson (Cash Flow Basics): multiple choice and typed numbers, one answer missed on purpose.
3. Server grading: 5/6, and the missed item shows the learner's answer, the right answer and why.
4. Streak goes to 1 day; reviews are scheduled; practice starts from Today.
5. A practice review set: each card says which lesson it came from, misses show the right answer.
6. The learning path: six levels, 84 lessons, Pro lessons locked for a free account.
7. Progress: concepts mastered, lessons finished, streak.
8. Me: data export runs; sign-out-everywhere and delete are shown, not pressed.

## Left out on purpose

Buying Pro goes through the App Store or Google Play, which a web build cannot reach, so the narration says so and no purchase is shown.

## How it was recorded

Production web export (`npx expo export --platform web`) so no dev-only buttons or prefilled logins appear, 420x800 phone viewport, Playwright screencast, narration from `narration.md`.
