import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing } from '../theme/colors';

export function LoadingView({ text = 'Загрузка…' }: { text?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.muted, { color: colors.textMuted }]}>{text}</Text>
    </View>
  );
}

interface ErrorViewProps {
  message: string;
  onRetry: () => void;
}

export function ErrorView({ message, onRetry }: ErrorViewProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.center}>
      <Text style={styles.emoji}>📡</Text>
      <Text style={[styles.title, { color: colors.text }]}>Ошибка сети</Text>
      <Text style={[styles.muted, { color: colors.textMuted }]}>{message}</Text>
      <Pressable
        onPress={onRetry}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
        ]}
        accessibilityRole="button"
      >
        <Text style={[styles.buttonText, { color: colors.onPrimary }]}>Повторить</Text>
      </Pressable>
    </View>
  );
}

interface EmptyViewProps {
  emoji?: string;
  title: string;
  subtitle?: string;
}

export function EmptyView({ emoji = '🌱', title, subtitle }: EmptyViewProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.empty}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.muted, { color: colors.textMuted }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  empty: { alignItems: 'center', paddingVertical: spacing.xl * 2, paddingHorizontal: spacing.xl },
  emoji: { fontSize: 44, marginBottom: spacing.sm },
  title: { fontSize: 18, fontWeight: '700', marginBottom: spacing.xs, textAlign: 'center' },
  muted: { fontSize: 14, textAlign: 'center', marginTop: spacing.xs },
  button: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
  },
  buttonText: { fontWeight: '700', fontSize: 15 },
});
