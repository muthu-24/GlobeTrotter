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

import { colors, radii, spacing, typography } from '../../../theme';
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
  const handleHeartPress = (event: GestureResponderEvent) => {
    event.stopPropagation();
    onToggleFavourite?.(country);
  };

  return (
    <Pressable
      accessibilityLabel={`${country.name}, ${country.region}, capital ${country.capital}`}
      accessibilityRole="button"
      onPress={() => onPress?.(country)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {country.flagUrl ? (
        <Image
          accessibilityLabel={country.flagAlt || `Flag of ${country.name}`}
          resizeMode="cover"
          source={{ uri: country.flagUrl }}
          style={styles.flag}
          onError={(event) => {
            console.log('[Countries] Flag image failed to load', {
              cca2: country.cca2,
              flagUrl: country.flagUrl,
              error: event.nativeEvent.error,
            });
          }}
        />
      ) : (
        <View style={styles.flag} />
      )}

      <View style={styles.content}>
        <Text numberOfLines={1} style={styles.name}>
          {country.name}
        </Text>

        <View style={styles.metaRow}>
          <View style={styles.regionBadge}>
            <Text style={styles.regionText}>{country.region}</Text>
          </View>

          <View style={styles.capitalRow}>
            <Feather color={colors.muted} name="map-pin" size={12} />
            <Text numberOfLines={1} style={styles.capitalText}>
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
            isFavourite && styles.heartButtonActive,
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
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  pressed: {
    opacity: 0.9,
    backgroundColor: colors.mist,
  },
  flag: {
    width: 68,
    height: 46,
    borderRadius: radii.sm,
    backgroundColor: colors.mist,
    borderWidth: 1,
    borderColor: colors.border,
  },
  content: {
    flex: 1,
    gap: 6,
  },
  name: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    color: colors.ink,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  regionBadge: {
    backgroundColor: colors.mist,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.full,
  },
  regionText: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  capitalRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  capitalText: {
    ...typography.helper,
    color: colors.muted,
    flexShrink: 1,
  },
  heartButton: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heartButtonActive: {
    backgroundColor: colors.rose,
    borderColor: '#F5C2C7',
  },
  heartPressed: {
    opacity: 0.75,
  },
});
