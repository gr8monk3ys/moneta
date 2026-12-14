---
name: Moneta (mobile)
description: The owner's field notebook, carried into a finance-learning app. Warm paper, one forest-green pen, catalogued in monospace.
colors:
  forest-ink: "#184e35"
  forest-ink-dark: "#42a979"
  moss: "#397f5e"
  paper: "#f9f8f5"
  paper-card: "#fbfaf9"
  paper-tinted: "#eeece7"
  paper-warm: "#f5ebe0"
  ink: "#1a1f23"
  ink-muted: "#606976"
  hairline: "#e2dbd5"
  night: "#111317"
  night-card: "#16181d"
  night-tinted: "#25272d"
  night-ink: "#fafafa"
  night-ink-muted: "#abb0ba"
  night-hairline: "#292c32"
  signal-error: "#a71b1b"
  signal-error-dark: "#e87d7d"
  signal-success: "#107535"
  signal-success-dark: "#21c45d"
typography:
  display:
    fontFamily: "Fraunces_600SemiBold"
    fontSize: "26px"
    lineHeight: "31px"
    letterSpacing: "-0.5px"
  title:
    fontFamily: "Fraunces_600SemiBold"
    fontSize: "20px"
    lineHeight: "25px"
    letterSpacing: "-0.3px"
  card-title:
    fontFamily: "Fraunces_600SemiBold"
    fontSize: "17px"
  body:
    fontFamily: "InstrumentSans_400Regular"
    fontSize: "15px"
    lineHeight: "22px"
  control:
    fontFamily: "InstrumentSans_600SemiBold"
    fontSize: "15px"
  label:
    fontFamily: "IBMPlexMono_500Medium"
    fontSize: "11px"
    lineHeight: "15px"
    letterSpacing: "1.6px"
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  card: "12px"
  xl: "14px"
  xxl: "18px"
  pill: "999px"
spacing:
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  6: "24px"
  8: "32px"
components:
  button-primary:
    backgroundColor: "{colors.forest-ink}"
    textColor: "#ffffff"
    typography: "{typography.control}"
    rounded: "{rounded.xl}"
    padding: "12px 16px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.paper-card}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.xl}"
    padding: "12px 16px"
    height: "44px"
  card:
    backgroundColor: "{colors.paper-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "16px"
  card-feature:
    backgroundColor: "{colors.paper-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xxl}"
    padding: "18px"
  input-field:
    backgroundColor: "{colors.paper-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "13px"
  pill:
    backgroundColor: "{colors.paper-tinted}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  wall-label:
    backgroundColor: "transparent"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
---

# Design System: Moneta (mobile)

## Overview

**Creative North Star: "The Field Notebook", in your pocket.**

Moneta adopts the visual world of the owner's site (lscaturchio.xyz, whose DESIGN.md is the parent of this file) so every app the owner ships reads as one family. The screen is warm paper; structure comes from 1px sand hairlines and paper tints, not shadows; headings are Fraunces, reading and controls are Instrument Sans, and metadata is catalogued in small uppercase IBM Plex Mono. One green ink marks the action that matters.

This is an Operate surface: the learner came to finish a lesson or clear reviews. The world contributes type, palette, density and one signature move (the wall label). Navigation, controls and layout stay the standard mobile ones: a bottom tab bar, a stack for lessons, plain buttons and inputs.

Dark mode is the night page of the same notebook (cool hue-220 greys, the green lifted for contrast), chosen by the device appearance.

## Colors

Tokens live in `src/lib/theme.ts` (`palette.light`, `palette.dark`), converted from the site's HSL values; screens read semantic names (`theme.bg`, `theme.accent`, `theme.textMuted`...) through `makeStyles` / `useTheme`. Hex literals outside `theme.ts` fail lint.

### Primary
- **Forest Ink** (#184e35 light / #42a979 dark): the one pen. The single primary button per screen, the active tab, selected answers, the current lesson, links that act, the text caret and selection.

### Neutral
- **Paper** (#f9f8f5) / **Night** (#111317): the screen.
- **Paper Card** (#fbfaf9) / **Night Card** (#16181d): cards, inputs and secondary buttons, sitting on the paper rather than above it.
- **Paper Tinted** (#eeece7) / **Night Tinted** (#25272d): recessed fills such as answer choices and neutral pills.
- **Ink** (#1a1f23) / **Night Ink** (#fafafa): text. **Ink Muted** (#606976 / #abb0ba): captions, labels, placeholders.
- **Hairline** (#e2dbd5 / #292c32): every border, 1px.

### Signal
- **Error** (#a71b1b / #e87d7d) and **Success** (#107535 / #21c45d) for status text and their 12% tints only, never decoration.

### Named Rules
**The One Pen Rule.** Forest Ink marks action or emphasis, never area. One filled primary button per screen; everything else is a secondary (Paper Card + hairline).

**One Green Everywhere.** The app icon, adaptive icon and light splash use Forest Ink #184e35 with a Paper Warm #f5ebe0 rule, the same green as the in-app UI; the dark splash uses the night Forest Ink #42a979.

## Typography

**Display:** Fraunces SemiBold (`font.display`). **Body/UI:** Instrument Sans Regular / Medium / SemiBold (`font.ui`, `font.uiMedium`, `font.uiBold`). **Label:** IBM Plex Mono Medium (`font.mono`). Loaded with `useFonts` from `@expo-google-fonts/*` in `App.tsx`; the splash stays up until they settle.

Weights come from the family, never from `fontWeight` (which fakes bold on custom faces); lint rejects `fontWeight` and literal `fontFamily` in app code.

### Hierarchy
- **Display** (26/31, -0.5): screen titles such as the login headline and "Learning Path".
- **Title** (20/25) and **Card Title** (17): section and card headings.
- **Body** (15/22): reading text. **Control** (Instrument Sans SemiBold): button and field labels.
- **Label** (`type.label`, Plex Mono 11/15, +1.6 tracking, uppercase, tabular numerals, Ink Muted): lesson meta ("5 MIN • CORE PATH"), levels, stat names, member id, lesson position.

### Named Rules
**The Wall Label Rule.** Metadata is a Label. It sits beside or under what it describes, never as a kicker above a heading.

**The Serif Speaks Rule.** Fraunces only for headings and the wordmark; never for controls or body.

## Layout

Single column, 16px screen gutters (24px on the auth screens), 12–14px between cards. Primary action first in an action stack. All content inside the safe area; touch targets at least 44pt.

## Elevation & Depth

Flat paper. No shadows on any surface. Separation comes from hairlines and paper tints; the modal uses a scrim (`theme.overlay`: ink at 25% light / 55% dark), not a shadow.

## Shapes

Controls 14px (`radius.xl`), list cards 12px (`radius.card`), feature cards (hero, paywall, modal) 18px (`radius.xxl`), inputs 8px (`radius.md`), pills fully round. Nothing below 6px on a control or above 18px on a container.

## Components

### Buttons
- **Primary:** Forest Ink fill, white (light) / Night (dark) text, 14px radius, min 44pt tall. One per screen.
- **Secondary:** Paper Card fill, 1px hairline, Ink text. Destructive is the secondary shape with Error border and text.
- **Disabled:** 55% opacity.

### Pills
Fully round, Paper Tinted fill, Ink Muted text; the current state uses Forest Ink at 12% with Forest Ink text, completed uses Success at 12%.

### Cards / Containers
Paper Card on Paper, 1px hairline, no shadow. The current lesson row warms its border to Forest Ink and tints to 12%.

### Inputs / Fields
Paper Card, hairline, 8px radius, Instrument Sans; placeholder Ink Muted, caret and selection Forest Ink.

### Navigation
Bottom tab bar on Paper Card with a top hairline: a small dot plus label per tab, Forest Ink when active.

### Brand mark (signature)
`BrandMark`: a Fraunces "M" over a short rule on a Forest Ink tile, the in-app twin of the app icon.

## Do's and Don'ts

### Do:
- Read colors and type only from `src/lib/theme.ts` (`makeStyles`, `useTheme`, `font`, `radius`).
- Check both appearances for every change.
- Set new metadata as `type.label`.

### Don't:
- Don't add shadows, gradients or glass.
- Don't put a label or kicker above a heading.
- Don't use more than one filled primary button on a screen.
- Don't use `fontWeight`, hex/rgba literals or literal font names outside `theme.ts` (lint enforces this).
