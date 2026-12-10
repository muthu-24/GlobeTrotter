import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '../theme';

interface BrandHeaderProps {
  onBackPress?: () => void;
}

export function BrandHeader({ onBackPress }: BrandHeaderProps) {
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
            pressed && styles.pressed,
          ]}
        >
          <Feather color={colors.ink} name="arrow-left" size={20} />
        </Pressable>
      ) : null}

      <View style={styles.brandGroup}>
        <View style={styles.logoTile}>
          <Feather color={colors.white} name="compass" size={20} />
        </View>
        <Text style={styles.brandText}>GlobeTrotter</Text>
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
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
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
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    ...typography.brandTitle,
    color: colors.ink,
  },
});
