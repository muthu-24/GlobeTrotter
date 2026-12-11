import React, { memo } from 'react';
import { Feather, Ionicons } from '@expo/vector-icons';
import {
  GestureResponderEvent,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { radii, spacing, typography, useAppTheme } from '../../../theme';
import { Country } from '../../../types/country';

interface CountryCardProps {
  country: Country;
  onPress?: (country: Country) => void;
  isFavourite?: boolean;
  onToggleFavourite?: (country: Country) => void;
}

function CountryCardComponent({
  country,
  onPress,
  isFavourite = false,
  onToggleFavourite,
}: CountryCardProps) {
  const { colors } = useAppTheme();

  const handleHeartPress = (event: GestureResponderEvent) => {
    event.stopPropagation();
    onToggleFavourite?.(country);
  };

  return (
    <Pressable
      accessibilityLabel={`${country.name}, ${country.region}, capital ${country.capital}`}
      accessibilityRole="button"
      onPress={() => onPress?.(country)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          shadowColor: colors.ink,
        },
        pressed && { opacity: 0.9, backgroundColor: colors.mist },
      ]}
    >
      {country.flagUrl ? (
        <Image
          accessibilityLabel={country.flagAlt || `Flag of ${country.name}`}
          resizeMode="cover"
          source={{ uri: country.flagUrl }}
          style={[
            styles.flag,
            { backgroundColor: colors.mist, borderColor: colors.border },
          ]}
          onError={(event) => {
            console.log('[Countries] Flag image failed to load', {
              cca2: country.cca2,
              flagUrl: country.flagUrl,
              error: event.nativeEvent.error,
            });
          }}
        />
      ) : (
        <View
          style={[
            styles.flag,
            { backgroundColor: colors.mist, borderColor: colors.border },
          ]}
        />
      )}

      <View style={styles.content}>
        <Text numberOfLines={1} style={[styles.name, { color: colors.ink }]}>
          {country.name}
        </Text>

        <View style={styles.metaRow}>
          <View style={[styles.regionBadge, { backgroundColor: colors.mist }]}>
            <Text style={[styles.regionText, { color: colors.primary }]}>
              {country.region}
            </Text>
          </View>

          <View style={styles.capitalRow}>
            <Feather color={colors.muted} name="map-pin" size={12} />
            <Text
              numberOfLines={1}
              style={[styles.capitalText, { color: colors.muted }]}
            >
              {country.capital}
            </Text>
          </View>
        </View>
      </View>

      {onToggleFavourite ? (
        <Pressable
          accessibilityLabel={
            isFavourite
              ? `Remove ${country.name} from favourites`
              : `Add ${country.name} to favourites`
          }
          accessibilityRole="button"
          accessibilityState={{ selected: isFavourite }}
          hitSlop={8}
          onPress={handleHeartPress}
          style={({ pressed }) => [
            styles.heartButton,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
            },
            isFavourite && {
              backgroundColor: colors.rose,
              borderColor: colors.errorBorder,
            },
            pressed && styles.heartPressed,
          ]}
        >
          {isFavourite ? (
            <Ionicons color={colors.error} name="heart" size={18} />
          ) : (
            <Feather color={colors.muted} name="heart" size={18} />
          )}
        </Pressable>
      ) : null}

      <Feather color={colors.muted} name="chevron-right" size={18} />
    </Pressable>
  );
}

export const CountryCard = memo(CountryCardComponent);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  flag: {
    width: 68,
    height: 46,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  content: {
    flex: 1,
    gap: 6,
  },
  name: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  regionBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.full,
  },
  regionText: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
  },
  capitalRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  capitalText: {
    ...typography.helper,
    flexShrink: 1,
  },
  heartButton: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  heartPressed: {
    opacity: 0.75,
  },
});
