import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchPlacementQuestions, submitPlacement, type AuthContext, type PlacementResponse } from '../lib/api';
import { getLevelMeta } from '../lib/learningMetadata';
import { queryKeys } from '../lib/queryKeys';
import { font, surface, theme } from '../lib/theme';

interface PlacementProps {
  auth: AuthContext;
  onExit: (updated: boolean) => void;
}

function formatError(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown error';
}

export function PlacementScreen(props: PlacementProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [index, setIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PlacementResponse | null>(null);

  const questionsQuery = useQuery({
    queryKey: queryKeys.placement,
    queryFn: () => fetchPlacementQuestions(props.auth)
  });
  const questions = questionsQuery.data?.questions ?? [];
  const question = questions[index];

  async function finish(finalAnswers: Record<string, string>) {
    setSubmitting(true);
    setError(null);

    try {
      setResult(await submitPlacement(props.auth, {
        answers: Object.entries(finalAnswers).map(([itemId, answer]) => ({ itemId, answer }))
      }));
    } catch (reason) {
      setError(formatError(reason));
    } finally {
      setSubmitting(false);
    }
  }

  if (questionsQuery.isFetching && !question) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={theme.accent} />
      </View>
    );
  }

  if (!question) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          {questionsQuery.error ? formatError(questionsQuery.error) : 'The placement check is unavailable right now.'}
        </Text>
        <Pressable style={styles.secondaryButton} onPress={() => { void questionsQuery.refetch(); }}>
          <Text style={styles.secondaryButtonText}>Try Again</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={() => props.onExit(false)}>
          <Text style={styles.secondaryButtonText}>Back</Text>
        </Pressable>
      </View>
    );
  }

  if (result) {
    const level = getLevelMeta(result.level);
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Your level</Text>
          <Text style={styles.heroTitle}>{level.title}</Text>
          <Text style={styles.heroSubtitle}>{level.description}</Text>
          <Text style={styles.heroSubtitle}>{result.correctAnswers} of {result.totalQuestions} correct</Text>
        </View>
        <Text style={styles.note}>
          Your next lesson now starts from here. Every earlier lesson stays open in Learn, and Pro lessons need Moneta Pro.
        </Text>
        <Pressable style={styles.button} onPress={() => props.onExit(true)}>
          <Text style={styles.buttonText}>Start Learning</Text>
        </Pressable>
      </ScrollView>
    );
  }

  const isLast = index === questions.length - 1;
  const answer = answers[question.itemId];
  const nextLabel = isLast
    ? (answer ? 'See My Level' : 'Skip and See My Level')
    : (answer ? 'Next' : 'Skip');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <Pressable style={styles.secondaryButton} onPress={() => props.onExit(false)} disabled={submitting}>
          <Text style={styles.secondaryButtonText}>Back</Text>
        </Pressable>
        <Text style={styles.note}>{index + 1}/{questions.length}</Text>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Placement Check</Text>
        <Text style={styles.heroSubtitle}>Questions get harder as you go. Skip any you don’t know.</Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.card}>
        <Text style={styles.prompt}>{question.prompt}</Text>
        {question.choices.map((choice) => {
          const selected = answer === choice;
          return (
            <Pressable
              key={choice}
              style={[styles.choice, selected && styles.choiceSelected]}
              onPress={() => setAnswers(({ [question.itemId]: previous, ...rest }) => (
                // Tapping the chosen answer again clears it, so the question can still be skipped.
                previous === choice ? rest : { ...rest, [question.itemId]: choice }
              ))}
              disabled={submitting}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected, disabled: submitting }}
            >
              <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{choice}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.navRow}>
        <Pressable
          style={[styles.secondaryButton, index === 0 && styles.disabledButton]}
          onPress={() => setIndex(index - 1)}
          disabled={submitting || index === 0}
        >
          <Text style={styles.secondaryButtonText}>Previous</Text>
        </Pressable>
        <Pressable
          style={[styles.button, styles.navButton, submitting && styles.disabledButton]}
          onPress={() => (isLast ? void finish(answers) : setIndex(index + 1))}
          disabled={submitting}
        >
          <Text style={styles.buttonText}>{submitting ? 'Checking…' : nextLabel}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  content: { padding: 16, gap: 12 },
  center: { flex: 1, backgroundColor: theme.bg, alignItems: 'center', justifyContent: 'center', padding: 16, gap: 10 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  hero: { ...surface.cardElevated, padding: 18, gap: 8 },
  eyebrow: { color: theme.accent, fontSize: 12, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase' },
  heroTitle: { fontFamily: font.display, color: theme.textPrimary, fontSize: 22, lineHeight: 27, fontWeight: '700' },
  heroSubtitle: { color: theme.textSecondary, lineHeight: 20 },
  note: { color: theme.textMuted, lineHeight: 20 },
  card: { ...surface.card, padding: 16, gap: 10 },
  prompt: { color: theme.textPrimary, fontSize: 16, lineHeight: 22, marginBottom: 4 },
  choice: { borderRadius: 12, padding: 12, borderWidth: 1, borderColor: theme.lineStrong, backgroundColor: theme.cardElevated },
  choiceSelected: { borderColor: theme.accent, backgroundColor: theme.accentSoft },
  choiceText: { color: theme.textPrimary, fontWeight: '700' },
  choiceTextSelected: { color: theme.accentBright },
  navRow: { flexDirection: 'row', gap: 10, justifyContent: 'space-between' },
  navButton: { flex: 1 },
  button: surface.buttonPrimary,
  buttonText: { textAlign: 'center', color: theme.onAccent, fontWeight: '700' },
  secondaryButton: surface.buttonSecondary,
  secondaryButtonText: { color: theme.textPrimary, fontWeight: '700', textAlign: 'center' },
  disabledButton: { opacity: 0.55 },
  error: { color: theme.danger, textAlign: 'center' }
});
