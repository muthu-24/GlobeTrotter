import React, { useCallback, useEffect, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, BrandHeader } from '../../../components';
import { RootStackParamList } from '../../../navigation/types';
import { colors, radii, spacing, typography } from '../../../theme';
import { CountryDetails } from '../../../types/country';
import { fetchCountryByCode } from '../services/countriesService';

type CountryDetailsScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'CountryDetails'
>;

function formatNumber(value: number): string {
  if (!Number.isFinite(value) || value <= 0) {
    return 'N/A';
  }
  return value.toLocaleString();
}

function formatArea(value: number): string {
  if (!Number.isFinite(value) || value <= 0) {
    return 'N/A';
  }
  return `${value.toLocaleString()} km²`;
}

export function CountryDetailsScreen({
  navigation,
  route,
}: CountryDetailsScreenProps) {
  const { countryCode } = route.params;
  const [country, setCountry] = useState<CountryDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flagLoadFailed, setFlagLoadFailed] = useState(false);

  const loadDetails = useCallback(async (code: string, isCancelled?: () => boolean) => {
    setIsLoading(true);
    setError(null);
    setFlagLoadFailed(false);

    try {
      const details = await fetchCountryByCode(code);
      if (isCancelled?.()) {
        return;
      }
      setCountry(details);
    } catch (err) {
      if (isCancelled?.()) {
        return;
      }
      setCountry(null);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load country details right now.'
      );
    } finally {
      if (!isCancelled?.()) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void loadDetails(countryCode, () => cancelled);
    return () => {
      cancelled = true;
    };
  }, [countryCode, loadDetails]);

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.headerBar}>
        <BrandHeader onBackPress={() => navigation.goBack()} />
      </View>

      {isLoading ? (
        <View style={styles.centeredState}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={styles.stateTitle}>Loading country details...</Text>
          <Text style={styles.stateSubtitle}>
            Fetching information for {countryCode.toUpperCase()}.
          </Text>
        </View>
      ) : error || !country ? (
        <View style={styles.centeredState}>
          <View style={styles.stateCard}>
            <View style={[styles.stateIconBadge, styles.errorBadge]}>
              <Feather color={colors.error} name="alert-circle" size={24} />
            </View>
            <Text style={styles.stateTitle}>Couldn&apos;t load details</Text>
            <Text style={styles.stateSubtitle}>
              {error ?? 'Country details are unavailable right now.'}
            </Text>
            <AppButton
              style={styles.retryButton}
              title="Try again"
              onPress={() => {
                void loadDetails(countryCode);
              }}
            />
          </View>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heroCard}>
            <View style={styles.flagFrame}>
              {country.flagUrl && !flagLoadFailed ? (
                <Image
                  accessibilityLabel={
                    country.flagAlt || `Flag of ${country.name}`
                  }
                  resizeMode="cover"
                  source={{ uri: country.flagUrl }}
                  style={styles.flagImage}
                  onError={() => setFlagLoadFailed(true)}
                />
              ) : (
                <View style={styles.flagFallback}>
                  <Text style={styles.flagEmoji}>
                    {country.flagEmoji || '🌍'}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.heroTextBlock}>
              <View style={styles.badgeRow}>
                <View style={styles.primaryBadge}>
                  <Text style={styles.primaryBadgeText}>{country.region}</Text>
                </View>
                {country.subregion ? (
                  <View style={styles.secondaryBadge}>
                    <Text style={styles.secondaryBadgeText}>
                      {country.subregion}
                    </Text>
                  </View>
                ) : null}
                <View style={styles.codeBadge}>
                  <Text style={styles.codeBadgeText}>
                    {country.cca2}
                    {country.cca3 ? ` · ${country.cca3}` : ''}
                  </Text>
                </View>
              </View>

              <Text style={styles.countryName}>{country.name}</Text>
              {country.officialName &&
              country.officialName !== country.name ? (
                <Text style={styles.officialName}>
                  {country.officialName}
                </Text>
              ) : null}
            </View>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Feather color={colors.primary} name="map-pin" size={18} />
              <Text style={styles.statLabel}>Capital</Text>
              <Text style={styles.statValue}>{country.capital}</Text>
            </View>

            <View style={styles.statCard}>
              <Feather color={colors.secondary} name="users" size={18} />
              <Text style={styles.statLabel}>Population</Text>
              <Text style={styles.statValue}>
                {formatNumber(country.population)}
              </Text>
            </View>

            <View style={styles.statCard}>
              <Feather color={colors.primary} name="maximize-2" size={18} />
              <Text style={styles.statLabel}>Area</Text>
              <Text style={styles.statValue}>{formatArea(country.area)}</Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.sectionTitle}>Key Facts</Text>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Currencies</Text>
              <Text style={styles.detailValue}>
                {country.currencies.length > 0
                  ? country.currencies
                      .map((c) => {
                        const codePart = c.code ? ` (${c.code}` : '';
                        const symbolPart = c.symbol
                          ? `${codePart ? ` · ${c.symbol}` : ` (${c.symbol}`}`
                          : '';
                        const suffix = codePart || symbolPart ? ')' : '';
                        return `${c.name}${codePart}${symbolPart}${suffix}`;
                      })
                      .join(', ')
                  : 'N/A'}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Languages</Text>
              <Text style={styles.detailValue}>
                {country.languages.length > 0
                  ? country.languages.join(', ')
                  : 'N/A'}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Timezones</Text>
              <Text style={styles.detailValue}>
                {country.timezones.length > 0
                  ? country.timezones.join(', ')
                  : 'N/A'}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Calling codes</Text>
              <Text style={styles.detailValue}>
                {country.callingCodes.length > 0
                  ? country.callingCodes
                      .map((code) => (code.startsWith('+') ? code : `+${code}`))
                      .join(', ')
                  : 'N/A'}
              </Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.sectionTitle}>Bordering Countries</Text>
            {country.borders.length > 0 ? (
              <View style={styles.chipsWrap}>
                {country.borders.map((borderCode) => (
                  <View key={borderCode} style={styles.borderChip}>
                    <Text style={styles.borderChipText}>{borderCode}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyNote}>
                No land borders (island or territory).
              </Text>
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerBar: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  centeredState: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  stateCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  stateIconBadge: {
    width: 52,
    height: 52,
    borderRadius: radii.full,
    backgroundColor: colors.mist,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  errorBadge: {
    backgroundColor: colors.rose,
  },
  stateTitle: {
    ...typography.heroHeadline,
    fontSize: 19,
    color: colors.ink,
    textAlign: 'center',
  },
  stateSubtitle: {
    ...typography.subtitle,
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: spacing.sm,
    alignSelf: 'stretch',
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.base,
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  flagFrame: {
    width: '100%',
    height: 190,
    backgroundColor: colors.mist,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  flagImage: {
    width: '100%',
    height: '100%',
  },
  flagFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flagEmoji: {
    fontSize: 56,
  },
  heroTextBlock: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  primaryBadge: {
    backgroundColor: colors.mist,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  primaryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  secondaryBadge: {
    backgroundColor: colors.mint,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  secondaryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.secondary,
  },
  codeBadge: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  codeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
  },
  countryName: {
    ...typography.heading,
    color: colors.ink,
  },
  officialName: {
    ...typography.subtitle,
    color: colors.muted,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statCard: {
    flexGrow: 1,
    flexBasis: '30%',
    minWidth: 100,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 4,
  },
  statLabel: {
    ...typography.helper,
    color: colors.muted,
    marginTop: 2,
  },
  statValue: {
    ...typography.label,
    color: colors.ink,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.heroHeadline,
    fontSize: 18,
    color: colors.ink,
  },
  detailRow: {
    gap: 4,
  },
  detailLabel: {
    ...typography.label,
    fontSize: 13,
    color: colors.muted,
  },
  detailValue: {
    ...typography.body,
    color: colors.ink,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  borderChip: {
    backgroundColor: colors.mist,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  borderChipText: {
    ...typography.label,
    fontSize: 13,
    color: colors.primary,
  },
  emptyNote: {
    ...typography.body,
    color: colors.muted,
  },
});
