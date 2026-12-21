import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing } from '../theme/colors';
import { formatDistance, PointWithDistance } from '../utils/geo';
import { WASTE_COLORS, WASTE_LABELS } from '../utils/waste';

interface Props {
  point: PointWithDistance;
  index: number;
  isNearest?: boolean;
  onPress: (point: PointWithDistance) => void;
}

/**
 * Карточка пункта приёма.
 * Анимации (Animated API): каскадное появление (fade + slide)
 * и пружинное сжатие при нажатии.
 */
function PointCardComponent({ point, index, isNearest = false, onPress }: Props) {
  const { colors } = useTheme();
  const appear = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(appear, {
      toValue: 1,
      duration: 350,
      delay: Math.min(index, 8) * 60,
      useNativeDriver: true,
    }).start();
  }, [appear, index]);

  const pressTo = (value: number) =>
    Animated.spring(scale, { toValue: value, useNativeDriver: true, friction: 5 }).start();

  const translateY = appear.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });

  return (
    <Animated.View style={{ opacity: appear, transform: [{ translateY }, { scale }] }}>
      <Pressable
        onPress={() => onPress(point)}
        onPressIn={() => pressTo(0.97)}
        onPressOut={() => pressTo(1)}
        accessibilityRole="button"
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: isNearest ? colors.primary : colors.border,
            borderWidth: isNearest ? 2 : 1,
          },
        ]}
      >
        <View style={styles.header}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {point.name}
          </Text>
          <Text style={[styles.rating, { color: colors.text }]}>★ {point.rating.toFixed(1)}</Text>
        </View>
        <Text style={[styles.address, { color: colors.textMuted }]} numberOfLines={1}>
          📍 {point.city}, {point.address}
        </Text>
        <View style={styles.tags}>
          {point.wasteTypes.map((t) => (
            <View key={t} style={[styles.tag, { backgroundColor: WASTE_COLORS[t] }]}>
              <Text style={styles.tagText}>{WASTE_LABELS[t]}</Text>
            </View>
          ))}
        </View>
        <View style={styles.footer}>
          <Text style={[styles.hours, { color: colors.textMuted }]}>🕒 {point.workingHours}</Text>
          {point.distanceKm !== undefined ? (
            <Text style={[styles.distance, { color: colors.primary }]}>
              {isNearest ? 'Ближайший · ' : ''}
              {formatDistance(point.distanceKm)}
            </Text>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}

export const PointCard = React.memo(PointCardComponent);

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '700', flex: 1, marginRight: spacing.sm },
  rating: { fontSize: 14, fontWeight: '600' },
  address: { fontSize: 13, marginTop: spacing.xs },
  tags: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.sm },
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
    marginRight: spacing.xs,
    marginTop: spacing.xs,
  },
  tagText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  hours: { fontSize: 12, flex: 1 },
  distance: { fontSize: 13, fontWeight: '700' },
});
