import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { colors, radii, spacing, typography } from '../../../theme';
import { REGION_FILTERS, RegionFilter } from '../../../types/country';

interface RegionFilterChipsProps {
  selectedRegion: RegionFilter;
  onSelectRegion: (region: RegionFilter) => void;
}

export function RegionFilterChips({
  selectedRegion,
  onSelectRegion,
}: RegionFilterChipsProps) {
  return (
    <ScrollView
      contentContainerStyle={styles.content}
      horizontal
      showsHorizontalScrollIndicator={false}
    >
      {REGION_FILTERS.map((region) => {
        const isSelected = region === selectedRegion;
        return (
          <Pressable
            key={region}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelectRegion(region)}
            style={({ pressed }) => [
              styles.chip,
              isSelected ? styles.chipActive : styles.chipInactive,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.chipText,
                isSelected ? styles.chipTextActive : styles.chipTextInactive,
              ]}
            >
              {region}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: 2,
  },
  chip: {
    minHeight: 38,
    paddingHorizontal: spacing.base,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipInactive: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.85,
  },
  chipText: {
    ...typography.label,
    fontSize: 13,
  },
  chipTextActive: {
    color: colors.white,
  },
  chipTextInactive: {
    color: colors.ink,
  },
});
