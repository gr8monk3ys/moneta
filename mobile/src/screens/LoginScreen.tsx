import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { BrandLockup } from '../components/BrandMark';
import { login, register } from '../lib/api';
import { openLegalDoc, type LegalDocKey } from '../lib/legal';
import { font, makeStyles, useTheme } from '../lib/theme';

interface AuthResult {
  accessToken: string;
  refreshToken: string;
  userId: string;
  sessionId: string;
}

export function LoginScreen(props: { onAuthenticated: (auth: AuthResult) => void; onForgotPassword?: (email: string) => void }) {
  const styles = useStyles();
  const { theme } = useTheme();
  const isDev = typeof __DEV__ !== 'undefined' && __DEV__;
  const [email, setEmail] = useState(isDev ? 'demo@example.com' : '');
  const [password, setPassword] = useState(isDev ? 'password123' : '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function signIn() {
    setLoading(true);
    setError(null);

    try {
      const result = await login({ email, password });
      if (!result.userId) {
        throw new Error('Login response did not include a userId');
      }

      props.onAuthenticated({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        userId: result.userId,
        sessionId: result.sessionId
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function createAccount() {
    setLoading(true);
    setError(null);

    try {
      await register({ email, password });
      await signIn();
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  async function handleOpenLegal(doc: LegalDocKey) {
    const result = await openLegalDoc(doc);
    if (!result.opened && result.error) {
      setError(result.error);
    }
  }

  return (
    <View style={styles.container}>
      <BrandLockup tagline="Finance learning for real life" />
      <Text style={styles.title}>Build money confidence in 5-minute lessons</Text>
      <Text style={styles.subtitle}>Start free and learn the habits behind better day-to-day financial decisions.</Text>

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        accessibilityLabel="Email"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        keyboardType="email-address"
        spellCheck={false}
        textContentType="emailAddress"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com…"
        placeholderTextColor={theme.textMuted}
        selectionColor={theme.accent}
      />
      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        accessibilityLabel="Password"
        autoCapitalize="none"
        autoComplete="password"
        autoCorrect={false}
        secureTextEntry
        textContentType="password"
        value={password}
        onChangeText={setPassword}
        placeholder="Enter your password…"
        placeholderTextColor={theme.textMuted}
        selectionColor={theme.accent}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable style={styles.primaryButton} onPress={signIn} disabled={loading}>
        <Text style={styles.primaryText}>{loading ? 'Loading…' : 'Sign In'}</Text>
      </Pressable>

      <Pressable style={styles.secondaryButton} onPress={createAccount} disabled={loading}>
        <Text style={styles.secondaryText}>Create Free Account</Text>
      </Pressable>

      {props.onForgotPassword ? (
        <Pressable onPress={() => props.onForgotPassword?.(email)} disabled={loading}>
          <Text style={styles.forgotLink}>Forgot password?</Text>
        </Pressable>
      ) : null}

      <View style={styles.legalRow}>
        <Pressable onPress={() => handleOpenLegal('privacy')}>
          <Text style={styles.legalLink}>Privacy Policy</Text>
        </Pressable>
        <Text style={styles.legalDivider}>•</Text>
        <Pressable onPress={() => handleOpenLegal('terms')}>
          <Text style={styles.legalLink}>Terms</Text>
        </Pressable>
      </View>
      <Text style={styles.disclaimer}>Educational only. Not financial advice.</Text>
    </View>
  );
}

const useStyles = makeStyles(({ theme, surface }) => ({
  container: { flex: 1, backgroundColor: theme.bg, padding: 24, justifyContent: 'center', gap: 12 },
  title: { fontFamily: font.display, color: theme.textPrimary, fontSize: 26, lineHeight: 31, marginTop: 8 },
  subtitle: { fontFamily: font.ui, color: theme.textSecondary, marginBottom: 12, lineHeight: 20 },
  label: { fontFamily: font.uiBold, color: theme.textPrimary },
  input: surface.input,
  error: { fontFamily: font.ui, color: theme.danger },
  primaryButton: { ...surface.buttonPrimary, marginTop: 8 },
  primaryText: { fontFamily: font.uiBold, textAlign: 'center', color: theme.onAccent },
  secondaryButton: surface.buttonSecondary,
  secondaryText: { fontFamily: font.uiBold, textAlign: 'center', color: theme.textPrimary },
  forgotLink: { fontFamily: font.ui, color: theme.textMuted, textAlign: 'center', textDecorationLine: 'underline' },
  legalRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 6 },
  legalLink: { fontFamily: font.ui, color: theme.textMuted, textDecorationLine: 'underline' },
  legalDivider: { fontFamily: font.ui, color: theme.textMuted },
  disclaimer: { fontFamily: font.ui, color: theme.textMuted, textAlign: 'center', fontSize: 12 }
}));
