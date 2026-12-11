import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { radii, spacing, typography, useAppTheme } from '../theme';

interface BrandHeaderProps {
  onBackPress?: () => void;
}

export function BrandHeader({ onBackPress }: BrandHeaderProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      {onBackPress ? (
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={8}
          onPress={onBackPress}
          style={({ pressed }) => [
            styles.backButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
            pressed && styles.pressed,
          ]}
        >
          <Feather color={colors.ink} name="arrow-left" size={20} />
        </Pressable>
      ) : null}

      <View style={styles.brandGroup}>
        <View style={[styles.logoTile, { backgroundColor: colors.primary }]}>
          <Feather color={colors.white} name="compass" size={20} />
        </View>
        <Text style={[styles.brandText, { color: colors.ink }]}>
          GlobeTrotter
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoTile: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    ...typography.brandTitle,
  },
});
