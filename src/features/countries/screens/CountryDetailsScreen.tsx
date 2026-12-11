import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { radii, spacing, typography, useAppTheme } from '../../../theme';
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

interface CountryDetailsLoadState {
  countryCode: string;
  country: CountryDetails | null;
  error: string | null;
}

export function CountryDetailsScreen({
  navigation,
  route,
}: CountryDetailsScreenProps) {
  const { colors } = useAppTheme();
  const { countryCode } = route.params;
  const [detailsState, setDetailsState] = useState<CountryDetailsLoadState>({
    countryCode: '',
    country: null,
    error: null,
  });
  const [flagLoadFailed, setFlagLoadFailed] = useState(false);
  const requestIdRef = useRef(0);

  const loadDetails = useCallback(async (code: string, isCancelled?: () => boolean) => {
    const requestId = ++requestIdRef.current;
    const isCurrentRequest = () =>
      !isCancelled?.() && requestIdRef.current === requestId;

    try {
      const details = await fetchCountryByCode(code);
      if (!isCurrentRequest()) {
        return;
      }
      setDetailsState({ countryCode: code, country: details, error: null });
      setFlagLoadFailed(false);
    } catch (err) {
      if (!isCurrentRequest()) {
        return;
      }
      setDetailsState({
        countryCode: code,
        country: null,
        error:
          err instanceof Error
            ? err.message
            : 'Unable to load country details right now.',
      });
    }
  }, []);

  const country =
    detailsState.countryCode === countryCode ? detailsState.country : null;
  const error =
    detailsState.countryCode === countryCode ? detailsState.error : null;
  const isLoading =
    detailsState.countryCode !== countryCode || (!country && !error);

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) {
        void loadDetails(countryCode, () => cancelled);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [countryCode, loadDetails]);

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View style={styles.headerBar}>
        <BrandHeader onBackPress={() => navigation.goBack()} />
      </View>

      {isLoading ? (
        <View style={styles.centeredState}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={[styles.stateTitle, { color: colors.ink }]}>
            Loading country details...
          </Text>
          <Text style={[styles.stateSubtitle, { color: colors.muted }]}>
            Fetching information for {countryCode.toUpperCase()}.
          </Text>
        </View>
      ) : error || !country ? (
        <View style={styles.centeredState}>
          <View
            style={[
              styles.stateCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[styles.stateIconBadge, { backgroundColor: colors.rose }]}
            >
              <Feather color={colors.error} name="alert-circle" size={24} />
            </View>
            <Text style={[styles.stateTitle, { color: colors.ink }]}>
              Couldn&apos;t load details
            </Text>
            <Text style={[styles.stateSubtitle, { color: colors.muted }]}>
              {error ?? 'Country details are unavailable right now.'}
            </Text>
            <AppButton
              style={styles.retryButton}
              title="Try again"
              onPress={() => {
                setDetailsState({
                  countryCode,
                  country: null,
                  error: null,
                });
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
          <View
            style={[
              styles.heroCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.flagFrame,
                {
                  backgroundColor: colors.mist,
                  borderBottomColor: colors.border,
                },
              ]}
            >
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
                <View
                  style={[styles.primaryBadge, { backgroundColor: colors.mist }]}
                >
                  <Text
                    style={[styles.primaryBadgeText, { color: colors.primary }]}
                  >
                    {country.region}
                  </Text>
                </View>
                {country.subregion ? (
                  <View
                    style={[
                      styles.secondaryBadge,
                      { backgroundColor: colors.mint },
                    ]}
                  >
                    <Text
                      style={[
                        styles.secondaryBadgeText,
                        { color: colors.secondary },
                      ]}
                    >
                      {country.subregion}
                    </Text>
                  </View>
                ) : null}
                <View
                  style={[
                    styles.codeBadge,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.codeBadgeText, { color: colors.muted }]}>
                    {country.cca2}
                    {country.cca3 ? ` · ${country.cca3}` : ''}
                  </Text>
                </View>
              </View>

              <Text style={[styles.countryName, { color: colors.ink }]}>
                {country.name}
              </Text>
              {country.officialName &&
              country.officialName !== country.name ? (
                <Text style={[styles.officialName, { color: colors.muted }]}>
                  {country.officialName}
                </Text>
              ) : null}
            </View>
          </View>

          <View style={styles.statsGrid}>
            <View
              style={[
                styles.statCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Feather color={colors.primary} name="map-pin" size={18} />
              <Text style={[styles.statLabel, { color: colors.muted }]}>
                Capital
              </Text>
              <Text style={[styles.statValue, { color: colors.ink }]}>
                {country.capital}
              </Text>
            </View>

            <View
              style={[
                styles.statCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Feather color={colors.secondary} name="users" size={18} />
              <Text style={[styles.statLabel, { color: colors.muted }]}>
                Population
              </Text>
              <Text style={[styles.statValue, { color: colors.ink }]}>
                {formatNumber(country.population)}
              </Text>
            </View>

            <View
              style={[
                styles.statCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Feather color={colors.primary} name="maximize-2" size={18} />
              <Text style={[styles.statLabel, { color: colors.muted }]}>
                Area
              </Text>
              <Text style={[styles.statValue, { color: colors.ink }]}>
                {formatArea(country.area)}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.infoCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.ink }]}>
              Key Facts
            </Text>

            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: colors.muted }]}>
                Currencies
              </Text>
              <Text style={[styles.detailValue, { color: colors.ink }]}>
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

            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />

            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: colors.muted }]}>
                Languages
              </Text>
              <Text style={[styles.detailValue, { color: colors.ink }]}>
                {country.languages.length > 0
                  ? country.languages.join(', ')
                  : 'N/A'}
              </Text>
            </View>

            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />

            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: colors.muted }]}>
                Timezones
              </Text>
              <Text style={[styles.detailValue, { color: colors.ink }]}>
                {country.timezones.length > 0
                  ? country.timezones.join(', ')
                  : 'N/A'}
              </Text>
            </View>

            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />

            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: colors.muted }]}>
                Calling codes
              </Text>
              <Text style={[styles.detailValue, { color: colors.ink }]}>
                {country.callingCodes.length > 0
                  ? country.callingCodes
                      .map((code) => (code.startsWith('+') ? code : `+${code}`))
                      .join(', ')
                  : 'N/A'}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.infoCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.ink }]}>
              Bordering Countries
            </Text>
            {country.borders.length > 0 ? (
              <View style={styles.chipsWrap}>
                {country.borders.map((borderCode) => (
                  <View
                    key={borderCode}
                    style={[
                      styles.borderChip,
                      { backgroundColor: colors.mist },
                    ]}
                  >
                    <Text
                      style={[styles.borderChipText, { color: colors.primary }]}
                    >
                      {borderCode}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={[styles.emptyNote, { color: colors.muted }]}>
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
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  stateIconBadge: {
    width: 52,
    height: 52,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  stateTitle: {
    ...typography.heroHeadline,
    fontSize: 19,
    textAlign: 'center',
  },
  stateSubtitle: {
    ...typography.subtitle,
    fontSize: 14,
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
    borderRadius: radii.xl,
    borderWidth: 1,
    overflow: 'hidden',
  },
  flagFrame: {
    width: '100%',
    height: 190,
    borderBottomWidth: 1,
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
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  primaryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  secondaryBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  secondaryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  codeBadge: {
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  codeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  countryName: {
    ...typography.heading,
  },
  officialName: {
    ...typography.subtitle,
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
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: 4,
  },
  statLabel: {
    ...typography.helper,
    marginTop: 2,
  },
  statValue: {
    ...typography.label,
  },
  infoCard: {
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.heroHeadline,
    fontSize: 18,
  },
  detailRow: {
    gap: 4,
  },
  detailLabel: {
    ...typography.label,
    fontSize: 13,
  },
  detailValue: {
    ...typography.body,
  },
  divider: {
    height: 1,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  borderChip: {
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  borderChipText: {
    ...typography.label,
    fontSize: 13,
  },
  emptyNote: {
    ...typography.body,
  },
});
