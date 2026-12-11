import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { radii, spacing, typography, useAppTheme } from '../../../theme';
import { REGION_FILTERS, RegionFilter } from '../../../types/country';

interface RegionFilterChipsProps {
  selectedRegion: RegionFilter;
  onSelectRegion: (region: RegionFilter) => void;
}

export function RegionFilterChips({
  selectedRegion,
  onSelectRegion,
}: RegionFilterChipsProps) {
  const { colors } = useAppTheme();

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
              isSelected
                ? {
                    backgroundColor: colors.primary,
                    borderColor: colors.primary,
                  }
                : {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.chipText,
                { color: isSelected ? colors.white : colors.ink },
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
  pressed: {
    opacity: 0.85,
  },
  chipText: {
    ...typography.label,
    fontSize: 13,
  },
});
