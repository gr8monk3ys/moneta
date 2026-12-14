import { Text, View } from 'react-native';
import { font, makeStyles, radius } from '../lib/theme';

// The Moneta monogram, matching assets/icon.png: a serif "M" over a short rule.
export function BrandMark(props: { size?: number }) {
  const styles = useStyles();
  const size = props.size ?? 56;

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel="Moneta"
      style={[styles.tile, { width: size, height: size, borderRadius: Math.round(size * 0.22) }]}
    >
      <Text style={[styles.letter, { fontSize: size * 0.5, lineHeight: size * 0.56 }]}>M</Text>
      <View style={[styles.rule, { width: size * 0.3, height: Math.max(2, size * 0.02) }]} />
    </View>
  );
}

export function BrandLockup(props: { markSize?: number; tagline?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.lockup}>
      <BrandMark size={props.markSize ?? 56} />
      <View style={styles.lockupText}>
        <Text style={styles.wordmark}>Moneta</Text>
        {props.tagline ? <Text style={styles.tagline}>{props.tagline}</Text> : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ theme, type }) => ({
  tile: { alignItems: 'center', justifyContent: 'center', gap: 2, backgroundColor: theme.accent },
  letter: { fontFamily: font.display, color: theme.onAccent },
  rule: { borderRadius: radius.pill, backgroundColor: theme.onAccent, opacity: 0.55 },
  lockup: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  lockupText: { gap: 2 },
  wordmark: { fontFamily: font.display, color: theme.textPrimary, fontSize: 28, letterSpacing: -0.5 },
  tagline: { ...type.caption, fontSize: 13 }
}));
