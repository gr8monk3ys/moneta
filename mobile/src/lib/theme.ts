import { StyleSheet, useColorScheme, type TextStyle, type ViewStyle } from 'react-native';

// Palette mirrors the owner's site tokens (lscaturchio.xyz globals.css `:root`
// and `.dark`), converted from HSL. Change colors here, never in screens.
export const palette = {
  light: {
    background: '#f9f8f5',
    foreground: '#1a1f23',
    card: '#fbfaf9',
    primary: '#184e35',
    onPrimary: '#ffffff',
    secondary: '#397f5e',
    muted: '#eeece7',
    mutedForeground: '#606976',
    accent: '#f5ebe0',
    border: '#e2dbd5',
    destructive: '#a71b1b',
    success: '#107535'
  },
  dark: {
    background: '#111317',
    foreground: '#fafafa',
    card: '#16181d',
    primary: '#42a979',
    onPrimary: '#111317',
    secondary: '#337154',
    muted: '#25272d',
    mutedForeground: '#abb0ba',
    accent: '#22292f',
    border: '#292c32',
    destructive: '#e87d7d',
    success: '#21c45d'
  }
} as const;

type Palette = { [K in keyof typeof palette.light]: string };

function withAlpha(hex: string, alpha: number): string {
  return `${hex}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`;
}

function semanticColors(p: Palette, scheme: 'light' | 'dark') {
  return {
    bg: p.background,
    card: p.card,
    cardElevated: p.muted,
    // Scrim stays ink in both schemes; dark needs more alpha to separate from the page.
    overlay: withAlpha('#0a0a0a', scheme === 'dark' ? 0.55 : 0.25),

    line: p.border,
    lineStrong: withAlpha(p.foreground, 0.24),

    textPrimary: p.foreground,
    textSecondary: p.foreground,
    textMuted: p.mutedForeground,

    accent: p.primary,
    accentSoft: withAlpha(p.primary, 0.12),
    onAccent: p.onPrimary,

    success: p.success,
    successSoft: withAlpha(p.success, 0.12),
    danger: p.destructive,
    dangerSoft: withAlpha(p.destructive, 0.12)
  };
}

export type ThemeColors = ReturnType<typeof semanticColors>;

// Names match the useFonts() keys loaded in App.tsx.
export const font = {
  display: 'Fraunces_600SemiBold',
  ui: 'InstrumentSans_400Regular',
  uiMedium: 'InstrumentSans_500Medium',
  uiBold: 'InstrumentSans_600SemiBold',
  mono: 'IBMPlexMono_500Medium'
} as const;

// Site steps: controls never below 6, containers never above 18.
export const radius = {
  sm: 6,
  md: 8,
  lg: 10,
  card: 12,
  xl: 14,
  xxl: 18,
  pill: 999
} as const;

export const duration = {
  fast: 150,
  base: 200,
  slow: 300
} as const;

function textStyles(theme: ThemeColors): Record<'display' | 'title' | 'label' | 'body' | 'caption', TextStyle> {
  return {
    display: {
      fontFamily: font.display,
      color: theme.textPrimary,
      fontSize: 26,
      lineHeight: 31,
      letterSpacing: -0.5
    },
    title: {
      fontFamily: font.display,
      color: theme.textPrimary,
      fontSize: 20,
      lineHeight: 25,
      letterSpacing: -0.3
    },
    // The wall label: metadata (counts, levels, ids) is mono, small, tracked, muted.
    label: {
      fontFamily: font.mono,
      color: theme.textMuted,
      fontSize: 11,
      lineHeight: 15,
      letterSpacing: 1.6,
      textTransform: 'uppercase',
      fontVariant: ['tabular-nums']
    },
    body: {
      fontFamily: font.ui,
      color: theme.textSecondary,
      fontSize: 15,
      lineHeight: 22
    },
    caption: {
      fontFamily: font.ui,
      color: theme.textMuted,
      fontSize: 12,
      lineHeight: 17
    }
  };
}

function surfaceStyles(theme: ThemeColors): Record<'card' | 'cardElevated' | 'buttonPrimary' | 'buttonSecondary', ViewStyle> & { input: TextStyle } {
  return {
    card: {
      backgroundColor: theme.card,
      borderRadius: radius.card,
      borderWidth: 1,
      borderColor: theme.line
    },
    cardElevated: {
      backgroundColor: theme.card,
      borderRadius: radius.xxl,
      borderWidth: 1,
      borderColor: theme.line
    },
    buttonPrimary: {
      backgroundColor: theme.accent,
      borderRadius: radius.xl,
      minHeight: 44,
      justifyContent: 'center',
      paddingVertical: 12,
      paddingHorizontal: 16
    },
    buttonSecondary: {
      backgroundColor: theme.card,
      borderRadius: radius.xl,
      minHeight: 44,
      justifyContent: 'center',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: theme.line
    },
    input: {
      backgroundColor: theme.card,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: theme.line,
      color: theme.textPrimary,
      fontFamily: font.ui,
      padding: 13
    }
  };
}

function buildTokens(scheme: 'light' | 'dark') {
  const theme = semanticColors(palette[scheme], scheme);
  return { scheme, theme, type: textStyles(theme), surface: surfaceStyles(theme) };
}

export type Tokens = ReturnType<typeof buildTokens>;

const tokens = { light: buildTokens('light'), dark: buildTokens('dark') } as const;

export function useTheme(): Tokens {
  return tokens[useColorScheme() === 'dark' ? 'dark' : 'light'];
}

// Builds the sheet once per scheme at import time; the returned hook picks the
// one matching the device's current appearance.
export function makeStyles<T extends StyleSheet.NamedStyles<T>>(factory: (t: Tokens) => T): () => T {
  const sheets = {
    light: StyleSheet.create(factory(tokens.light)),
    dark: StyleSheet.create(factory(tokens.dark))
  };
  return function useStyles() {
    return sheets[useTheme().scheme];
  };
}
