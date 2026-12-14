import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchProgress, repairStreak, type AuthContext } from '../lib/api';
import { getLevelMeta } from '../lib/learningMetadata';
import { queryKeys } from '../lib/queryKeys';
import { font, makeStyles, useTheme } from '../lib/theme';

interface ProgressScreenProps {
  userId: string;
  auth: AuthContext;
}

interface ProgressViewModel {
  level: string;
  skills: string;
  mastery: string;
  streak: string;
  plan: string;
}

function formatError(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown error';
}

function getTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function ProgressScreen(props: ProgressScreenProps) {
  const styles = useStyles();
  const { theme } = useTheme();
  const queryClient = useQueryClient();
  const [repairing, setRepairing] = useState(false);
  const [repairStatus, setRepairStatus] = useState<string | null>(null);
  const progressQuery = useQuery({
    queryKey: queryKeys.progress(props.userId),
    queryFn: () => fetchProgress(props.userId, props.auth, getTimeZone())
  });

  async function handleRepairStreak() {
    setRepairing(true);
    setRepairStatus(null);

    try {
      const result = await repairStreak(props.userId, props.auth, getTimeZone());
      setRepairStatus(`Streak repaired: ${result.streakDays} days. Finish a session today to keep it going.`);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.progress(props.userId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.today(props.userId) })
      ]);
    } catch (error) {
      setRepairStatus(formatError(error));
    } finally {
      setRepairing(false);
    }
  }

  if (progressQuery.isPending) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={theme.accent} />
      </View>
    );
  }

  if (!progressQuery.data) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{progressQuery.error ? formatError(progressQuery.error) : 'Unable to load progress'}</Text>
      </View>
    );
  }

  const progress = progressQuery.data;
  const levelMeta = getLevelMeta(progress.currentLevel);
  const masteryValue = progress.totalSkills === 0 ? 0 : Math.round((progress.masteredSkills / progress.totalSkills) * 100);
  const hasStarted = progress.totalSkills > 0;
  const viewModel: ProgressViewModel = {
    level: levelMeta.title,
    skills: hasStarted ? `${progress.masteredSkills}/${progress.totalSkills}` : 'Ready',
    mastery: hasStarted ? `${masteryValue}%` : 'Start',
    streak: `${progress.streakDays}`,
    plan: progress.plan === 'pro' && progress.premiumActive ? 'Pro' : 'Free'
  };

  return (
    <View style={styles.container}>
      <View style={styles.ringCard}>
        <Text style={styles.level}>{viewModel.level}</Text>
        <Text style={styles.plan}>Plan: {viewModel.plan}</Text>
        <Text style={styles.subtitle}>
          {hasStarted ? levelMeta.description : 'Complete your first lesson to unlock progress stats.'}
        </Text>
      </View>
      <View style={styles.statsRow}>
        <View style={styles.stat}><Text style={styles.statValue}>{viewModel.skills}</Text><Text style={styles.statLabel}>{hasStarted ? 'Concepts' : 'First Lesson'}</Text></View>
        <View style={styles.stat}><Text style={styles.statValue}>{viewModel.mastery}</Text><Text style={styles.statLabel}>Mastery</Text></View>
        <View style={styles.stat}><Text style={styles.statValue}>{viewModel.streak}</Text><Text style={styles.statLabel}>Streak</Text></View>
      </View>
      {progress.streakRepairAvailable ? (
        <View style={styles.repairCard}>
          <Text style={styles.repairText}>You missed a day. As a Pro member, you can repair a streak broken by a single missed day.</Text>
          <Pressable
            style={styles.button}
            onPress={handleRepairStreak}
            disabled={repairing}
            accessibilityRole="button"
            accessibilityState={{ disabled: repairing }}
          >
            <Text style={styles.buttonText}>{repairing ? 'Repairing...' : 'Repair Streak'}</Text>
          </Pressable>
        </View>
      ) : null}
      {repairStatus ? <Text style={styles.status}>{repairStatus}</Text> : null}
    </View>
  );
}

const useStyles = makeStyles(({ theme, surface, type }) => ({
  container: { flex: 1, backgroundColor: theme.bg, padding: 16, gap: 14 },
  loadingContainer: { flex: 1, backgroundColor: theme.bg, alignItems: 'center', justifyContent: 'center' },
  error: { fontFamily: font.ui, color: theme.danger, textAlign: 'center' },
  ringCard: { ...surface.cardElevated, padding: 24, alignItems: 'center' },
  level: { fontFamily: font.display, color: theme.accent, fontSize: 38, lineHeight: 46, textAlign: 'center' },
  plan: { fontFamily: font.uiBold, color: theme.textPrimary, marginTop: 4 },
  subtitle: { fontFamily: font.ui, color: theme.textSecondary, marginTop: 6, textAlign: 'center', lineHeight: 20 },
  statsRow: { flexDirection: 'row', gap: 10 },
  stat: { ...surface.card, flex: 1, padding: 14, alignItems: 'center' },
  statValue: { fontFamily: font.display, fontVariant: ['tabular-nums'], color: theme.textPrimary, fontSize: 20 },
  statLabel: { ...type.label, marginTop: 4 },
  repairCard: { ...surface.card, padding: 16, gap: 10 },
  repairText: { fontFamily: font.ui, color: theme.textSecondary, lineHeight: 20, textAlign: 'center' },
  button: surface.buttonPrimary,
  buttonText: { fontFamily: font.uiBold, textAlign: 'center', color: theme.onAccent },
  status: { fontFamily: font.ui, color: theme.textMuted, textAlign: 'center' }
}));
