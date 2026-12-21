import React, { useEffect, useMemo, useRef } from 'react';
import { Alert, Animated, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { useTheme } from '../context/ThemeContext';
import { useAppDispatch, useAppSelector } from '../store';
import { clearHistory } from '../store/ecoSlice';
import { radius, spacing } from '../theme/colors';
import { calcStats } from '../utils/stats';
import { WASTE_COLORS, WASTE_ICONS, WASTE_LABELS, WASTE_TYPES } from '../utils/waste';

const NEXT_LEVELS = [50, 200, 500];

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const { colors, isDark, toggleTheme } = useTheme();
  const history = useAppSelector((s) => s.eco.history);
  const registeredCount = useAppSelector((s) => s.eco.registeredEventIds.length);

  const stats = useMemo(() => calcStats(history), [history]);
  const nextLevel = NEXT_LEVELS.find((l) => l > stats.ecoScore) ?? null;
  const progress = nextLevel ? stats.ecoScore / nextLevel : 1;

  // Анимация заполнения шкалы прогресса уровня
  const bar = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(bar, { toValue: progress, duration: 800, useNativeDriver: false }).start();
  }, [bar, progress]);
  const barWidth = bar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  const maxKg = Math.max(...WASTE_TYPES.map((t) => stats.byType[t]), 1);

  const onClear = () =>
    Alert.alert('Очистить историю?', 'Все записи о сдаче вторсырья будут удалены с устройства.', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Очистить', style: 'destructive', onPress: () => dispatch(clearHistory()) },
    ]);

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <View style={[styles.hero, { backgroundColor: colors.primary }]}>
        <Text style={[styles.level, { color: colors.onPrimary }]}>{stats.level}</Text>
        <Text style={[styles.score, { color: colors.onPrimary }]}>{stats.ecoScore}</Text>
        <Text style={[styles.scoreLabel, { color: colors.onPrimary }]}>эко-баллов</Text>
        <View style={styles.track}>
          <Animated.View style={[styles.fill, { width: barWidth }]} />
        </View>
        <Text style={[styles.next, { color: colors.onPrimary }]}>
          {nextLevel ? `До следующего уровня: ${nextLevel - stats.ecoScore} баллов` : 'Максимальный уровень!'}
        </Text>
      </View>

      <View style={styles.statsRow}>
        {[
          { label: 'кг сдано', value: stats.totalKg },
          { label: 'фотоотчётов', value: stats.totalReports },
          { label: 'акций', value: registeredCount },
        ].map((s) => (
          <View key={s.label} style={[styles.stat, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.text }]}>{s.value}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{s.label}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.section, { color: colors.text }]}>Сдано по типам отходов</Text>
        {WASTE_TYPES.map((t) => (
          <View key={t} style={styles.barRow}>
            <Text style={[styles.barLabel, { color: colors.text }]}>
              {WASTE_ICONS[t]} {WASTE_LABELS[t]}
            </Text>
            <View style={[styles.barTrack, { backgroundColor: colors.border }]}>
              <View
                style={[
                  styles.barFill,
                  { width: `${(stats.byType[t] / maxKg) * 100}%`, backgroundColor: WASTE_COLORS[t] },
                ]}
              />
            </View>
            <Text style={[styles.barValue, { color: colors.textMuted }]}>{stats.byType[t].toFixed(1)}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.card, styles.settingRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.settingText, { color: colors.text }]}>🌙 Тёмная тема</Text>
        <Switch
          value={isDark}
          onValueChange={toggleTheme}
          trackColor={{ true: colors.primary, false: colors.border }}
        />
      </View>

      <PrimaryButton title="Очистить историю" variant="outline" onPress={onClear} disabled={history.length === 0} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  hero: { borderRadius: radius.lg, padding: spacing.xl, alignItems: 'center' },
  level: { fontSize: 16, fontWeight: '700' },
  score: { fontSize: 48, fontWeight: '900', marginTop: spacing.sm },
  scoreLabel: { fontSize: 14, opacity: 0.9 },
  track: {
    width: '100%',
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginTop: spacing.lg,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: '#FFFFFF', borderRadius: radius.pill },
  next: { fontSize: 13, marginTop: spacing.sm },
  statsRow: { flexDirection: 'row', marginVertical: spacing.lg, marginHorizontal: -spacing.xs },
  stat: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    marginHorizontal: spacing.xs,
  },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 12, marginTop: 2 },
  card: { borderWidth: 1, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.md },
  section: { fontSize: 16, fontWeight: '700', marginBottom: spacing.md },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  barLabel: { width: 120, fontSize: 13 },
  barTrack: { flex: 1, height: 8, borderRadius: radius.pill, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: radius.pill },
  barValue: { width: 44, textAlign: 'right', fontSize: 12 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingText: { fontSize: 15, fontWeight: '600' },
});
