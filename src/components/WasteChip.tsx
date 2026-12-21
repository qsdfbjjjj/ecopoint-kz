import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing } from '../theme/colors';
import { WasteFilter } from '../types';
import { WASTE_ICONS, WASTE_LABELS } from '../utils/waste';

interface Props {
  value: WasteFilter;
  selected: boolean;
  onPress: (value: WasteFilter) => void;
}

function WasteChipComponent({ value, selected, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => onPress(value)}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.card,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}
    >
      <Text style={[styles.text, { color: selected ? colors.onPrimary : colors.text }]}>
        {WASTE_ICONS[value]} {WASTE_LABELS[value]}
      </Text>
    </Pressable>
  );
}

export const WasteChip = React.memo(WasteChipComponent);

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginRight: spacing.sm,
  },
  text: { fontSize: 14, fontWeight: '600' },
});
