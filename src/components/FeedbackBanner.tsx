import React from 'react';
import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { ColorPalette, radii, spacing, typography, useAppTheme } from '../theme';

type BannerVariant = 'error' | 'success' | 'info';

interface FeedbackBannerProps {
  variant: BannerVariant;
  title: string;
  message?: string;
}

function getVariantConfig(
  variant: BannerVariant,
  colors: ColorPalette
): {
  backgroundColor: string;
  borderColor: string;
  accentColor: string;
  icon: keyof typeof Feather.glyphMap;
} {
  switch (variant) {
    case 'error':
      return {
        backgroundColor: colors.rose,
        borderColor: colors.errorBorder,
        accentColor: colors.error,
        icon: 'alert-circle',
      };
    case 'success':
      return {
        backgroundColor: colors.mint,
        borderColor: colors.successBorder,
        accentColor: colors.success,
        icon: 'check-circle',
      };
    case 'info':
      return {
        backgroundColor: colors.mist,
        borderColor: colors.infoBorder,
        accentColor: colors.primary,
        icon: 'info',
      };
  }
}

export function FeedbackBanner({
  variant,
  title,
  message,
}: FeedbackBannerProps) {
  const { colors } = useAppTheme();
  const config = getVariantConfig(variant, colors);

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
        {message ? (
          <Text style={[styles.message, { color: colors.ink }]}>{message}</Text>
        ) : null}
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
  },
});
