import 'react-native-gesture-handler';

import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { InstrumentSans_400Regular } from '@expo-google-fonts/instrument-sans/400Regular';
import { InstrumentSans_500Medium } from '@expo-google-fonts/instrument-sans/500Medium';
import { InstrumentSans_600SemiBold } from '@expo-google-fonts/instrument-sans/600SemiBold';
import { IBMPlexMono_500Medium } from '@expo-google-fonts/ibm-plex-mono/500Medium';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { AuthNavigator } from './src/navigation/AuthNavigator';
import { AppNavigator } from './src/navigation/AppNavigator';
import { queryClient } from './src/lib/queryClient';
import { AuthProvider, useAuth } from './src/providers/AuthProvider';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { ConfigErrorScreen } from './src/screens/ConfigErrorScreen';
import { getMissingRequiredSettings } from './src/lib/env';
import { makeStyles, useTheme } from './src/lib/theme';

void SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const auth = useAuth();
  const styles = useStyles();
  const { scheme, theme } = useTheme();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: { ...base.colors, primary: theme.accent, background: theme.bg, card: theme.card, text: theme.textPrimary, border: theme.line }
  };

  if (auth.bootstrapping) {
    return (
      <View style={styles.bootstrappingContainer}>
        <ActivityIndicator testID="loading-indicator" color={theme.accent} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {auth.auth ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

export default function App() {
  // Checked here rather than at module scope: a throw during module evaluation
  // happens before React mounts, so it cannot reach the error boundary and the
  // app renders as a blank screen with the reason only in the console.
  const missingSettings = getMissingRequiredSettings();
  const styles = useStyles();
  const [fontsLoaded, fontError] = useFonts({
    Fraunces_600SemiBold,
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
    IBMPlexMono_500Medium
  });
  const fontsSettled = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (fontsSettled) {
      void SplashScreen.hideAsync();
    }
  }, [fontsSettled]);

  // A failed font load falls back to system faces rather than blocking the app.
  if (!fontsSettled) {
    return null;
  }

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <SafeAreaView style={styles.root}>
          <StatusBar style="auto" />
          {missingSettings.length > 0 ? (
            <ConfigErrorScreen missing={missingSettings} />
          ) : (
            <QueryClientProvider client={queryClient}>
              <AuthProvider>
                <RootNavigator />
              </AuthProvider>
            </QueryClientProvider>
          )}
        </SafeAreaView>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

const useStyles = makeStyles(({ theme }) => ({
  root: { flex: 1, backgroundColor: theme.bg },
  bootstrappingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' }
}));
