import React from 'react';
import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '../theme';

type BannerVariant = 'error' | 'success' | 'info';

interface FeedbackBannerProps {
  variant: BannerVariant;
  title: string;
  message?: string;
}

const VARIANT_CONFIG: Record<
  BannerVariant,
  {
    backgroundColor: string;
    borderColor: string;
    accentColor: string;
    icon: keyof typeof Feather.glyphMap;
  }
> = {
  error: {
    backgroundColor: colors.rose,
    borderColor: '#F5C2C7',
    accentColor: colors.error,
    icon: 'alert-circle',
  },
  success: {
    backgroundColor: colors.mint,
    borderColor: '#BCE7D4',
    accentColor: colors.success,
    icon: 'check-circle',
  },
  info: {
    backgroundColor: colors.mist,
    borderColor: '#CFE3EC',
    accentColor: colors.primary,
    icon: 'info',
  },
};

export function FeedbackBanner({
  variant,
  title,
  message,
}: FeedbackBannerProps) {
  const config = VARIANT_CONFIG[variant];

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.container,
        {
          backgroundColor: config.backgroundColor,
          borderColor: config.borderColor,
        },
      ]}
    >
      <Feather
        color={config.accentColor}
        name={config.icon}
        size={18}
        style={styles.icon}
      />
      <View style={styles.textGroup}>
        <Text style={[styles.title, { color: config.accentColor }]}>
          {title}
        </Text>
        {message ? <Text style={styles.message}>{message}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
  },
  icon: {
    marginTop: 2,
  },
  textGroup: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...typography.label,
  },
  message: {
    ...typography.helper,
    color: colors.ink,
  },
});
