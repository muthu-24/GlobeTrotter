import React, { useCallback, useEffect, useMemo } from 'react';
import { Feather } from '@expo/vector-icons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppButton, BrandHeader, FeedbackBanner } from '../../../components';
import { logoutUser } from '../../auth/authSlice';
import { toggleFavourite } from '../../favourites/favouritesSlice';
import {
  MainTabParamList,
  RootStackParamList,
} from '../../../navigation/types';
import { colors, radii, spacing, typography } from '../../../theme';
import { Country, RegionFilter } from '../../../types/country';
import {
  clearFilters,
  fetchCountries,
  loadMoreCountries,
  refreshCountries,
  setSearchQuery,
  setSelectedRegion,
} from '../countriesSlice';
import {
  CountryCard,
  RegionFilterChips,
  SearchBar,
} from '../components';

function CountryItemSeparator() {
  return <View style={styles.separator} />;
}

type HomeScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function HomeScreen({ navigation }: HomeScreenProps) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favouriteIds = useAppSelector((state) => state.favourites.ids);
  const favouriteIdSet = useMemo(() => new Set(favouriteIds), [favouriteIds]);
  const {
    allCountries,
    displayedCountries,
    totalFilteredCount,
    hasMore,
    searchQuery,
    selectedRegion,
    isLoading,
    isRefreshing,
    isLoadingMore,
    error,
  } = useAppSelector((state) => state.countries);

  useEffect(() => {
    console.log('[Nav] HomeScreen mounted');
    return () => {
      console.log('[Nav] HomeScreen unmounted');
    };
  }, []);

  useEffect(() => {
    if (allCountries.length === 0) {
      console.log('[Countries] HomeScreen dispatching fetchCountries');
      void dispatch(fetchCountries());
    }
  }, [allCountries.length, dispatch]);

  const handleRefresh = useCallback(() => {
    void dispatch(refreshCountries());
  }, [dispatch]);

  const handleLoadMore = useCallback(() => {
    if (
      displayedCountries.length === 0 ||
      isLoading ||
      isRefreshing ||
      isLoadingMore ||
      !hasMore
    ) {
      return;
    }
    void dispatch(loadMoreCountries());
  }, [
    displayedCountries.length,
    dispatch,
    hasMore,
    isLoading,
    isLoadingMore,
    isRefreshing,
  ]);

  const handleSearchChange = useCallback(
    (text: string) => {
      dispatch(setSearchQuery(text));
    },
    [dispatch]
  );

  const handleSelectRegion = useCallback(
    (region: RegionFilter) => {
      dispatch(setSelectedRegion(region));
    },
    [dispatch]
  );

  const handleCountryPress = useCallback(
    (country: Country) => {
      navigation.navigate('CountryDetails', { countryCode: country.cca2 });
    },
    [navigation]
  );

  const handleToggleFavourite = useCallback(
    (country: Country) => {
      dispatch(toggleFavourite(country));
    },
    [dispatch]
  );

  const renderCountryItem: ListRenderItem<Country> = useCallback(
    ({ item }) => (
      <CountryCard
        country={item}
        isFavourite={favouriteIdSet.has(item.cca2)}
        onPress={handleCountryPress}
        onToggleFavourite={handleToggleFavourite}
      />
    ),
    [favouriteIdSet, handleCountryPress, handleToggleFavourite]
  );

  const renderFooter = useCallback(() => {
    if (displayedCountries.length === 0) {
      return null;
    }

    if (isLoadingMore) {
      return (
        <View style={styles.footerContainer}>
          <ActivityIndicator color={colors.primary} size="small" />
          <Text style={styles.footerText}>Loading more countries...</Text>
        </View>
      );
    }

    if (!hasMore) {
      return (
        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>
            Showing all {totalFilteredCount}{' '}
            {totalFilteredCount === 1 ? 'country' : 'countries'}
          </Text>
        </View>
      );
    }

    return null;
  }, [
    displayedCountries.length,
    hasMore,
    isLoadingMore,
    totalFilteredCount,
  ]);

  const renderEmpty = useCallback(() => {
    if (isLoading) {
      return (
        <View style={styles.stateContainer}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={styles.stateTitle}>Loading countries...</Text>
          <Text style={styles.stateSubtitle}>
            Fetching destinations around the world.
          </Text>
        </View>
      );
    }

    if (error && allCountries.length === 0) {
      return (
        <View style={styles.stateCard}>
          <View style={[styles.stateIconBadge, styles.errorBadge]}>
            <Feather color={colors.error} name="wifi-off" size={24} />
          </View>
          <Text style={styles.stateTitle}>Couldn&apos;t load countries</Text>
          <Text style={styles.stateSubtitle}>{error}</Text>
          <AppButton
            style={styles.stateButton}
            title="Try again"
            onPress={() => {
              void dispatch(fetchCountries());
            }}
          />
        </View>
      );
    }

    const hasActiveFilters =
      searchQuery.trim().length > 0 || selectedRegion !== 'All';

    return (
      <View style={styles.stateCard}>
        <View style={styles.stateIconBadge}>
          <Feather color={colors.primary} name="globe" size={24} />
        </View>
        <Text style={styles.stateTitle}>No countries found</Text>
        <Text style={styles.stateSubtitle}>
          {hasActiveFilters
            ? 'No destinations match your current search or region filter.'
            : 'Pull down to refresh and load countries.'}
        </Text>
        {hasActiveFilters ? (
          <AppButton
            style={styles.stateButton}
            title="Clear filters"
            variant="outline"
            onPress={() => dispatch(clearFilters())}
          />
        ) : null}
      </View>
    );
  }, [
    allCountries.length,
    dispatch,
    error,
    isLoading,
    searchQuery,
    selectedRegion,
  ]);

  const greetingName = user?.firstName || user?.username || 'Traveler';

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.headerSection}>
        <View style={styles.topRow}>
          <BrandHeader />
          <Pressable
            accessibilityLabel="Sign out"
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => {
              void dispatch(logoutUser());
            }}
            style={({ pressed }) => [
              styles.signOutButton,
              pressed && styles.pressed,
            ]}
          >
            <Feather color={colors.ink} name="log-out" size={18} />
          </Pressable>
        </View>

        <View style={styles.titleBlock}>
          <Text style={styles.greeting}>Welcome back, {greetingName}</Text>
          <Text style={styles.heading}>Discover Countries</Text>
          <Text style={styles.subtitle}>
            {allCountries.length > 0
              ? `Showing ${displayedCountries.length} of ${totalFilteredCount} countries`
              : 'Explore destinations around the world.'}
          </Text>
        </View>

        <SearchBar value={searchQuery} onChangeText={handleSearchChange} />

        <RegionFilterChips
          selectedRegion={selectedRegion}
          onSelectRegion={handleSelectRegion}
        />

        {error && allCountries.length > 0 ? (
          <FeedbackBanner
            message={error}
            title="Couldn't refresh countries"
            variant="error"
          />
        ) : null}
      </View>

      <FlatList
        contentContainerStyle={[
          styles.listContent,
          displayedCountries.length === 0 && styles.emptyListContent,
        ]}
        data={displayedCountries}
        ItemSeparatorComponent={CountryItemSeparator}
        keyExtractor={(item) => item.cca2}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            refreshing={isRefreshing}
            tintColor={colors.primary}
            onRefresh={handleRefresh}
          />
        }
        renderItem={renderCountryItem}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  signOutButton: {
    width: 40,
    height: 40,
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
  titleBlock: {
    gap: 2,
  },
  greeting: {
    ...typography.label,
    fontSize: 13,
    color: colors.secondary,
  },
  heading: {
    ...typography.heading,
    color: colors.ink,
  },
  subtitle: {
    ...typography.helper,
    color: colors.muted,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xl,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  separator: {
    height: spacing.md,
  },
  footerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
  footerText: {
    ...typography.helper,
    color: colors.muted,
  },
  stateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
  },
  stateCard: {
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
  stateButton: {
    marginTop: spacing.sm,
    alignSelf: 'stretch',
  },
});
