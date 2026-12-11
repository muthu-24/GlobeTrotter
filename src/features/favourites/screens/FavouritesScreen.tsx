import React, { useCallback } from 'react';
import { Feather } from '@expo/vector-icons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppButton, BrandHeader, FeedbackBanner } from '../../../components';
import {
  MainTabParamList,
  RootStackParamList,
} from '../../../navigation/types';
import { radii, spacing, typography, useAppTheme } from '../../../theme';
import { Country } from '../../../types/country';
import { CountryCard } from '../../countries/components';
import { removeFavourite } from '../favouritesSlice';

type FavouritesScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Favourites'>,
  NativeStackScreenProps<RootStackParamList>
>;

function FavouriteItemSeparator() {
  return <View style={styles.separator} />;
}

export function FavouritesScreen({ navigation }: FavouritesScreenProps) {
  const dispatch = useAppDispatch();
  const { colors } = useAppTheme();
  const { items, isRestoring, hasRestored, error } = useAppSelector(
    (state) => state.favourites
  );

  const handleCountryPress = useCallback(
    (country: Country) => {
      navigation.navigate('CountryDetails', { countryCode: country.cca2 });
    },
    [navigation]
  );

  const handleRemoveFavourite = useCallback(
    (country: Country) => {
      dispatch(removeFavourite(country.cca2));
    },
    [dispatch]
  );

  const renderFavouriteItem: ListRenderItem<Country> = useCallback(
    ({ item }) => (
      <CountryCard
        isFavourite
        country={item}
        onPress={handleCountryPress}
        onToggleFavourite={handleRemoveFavourite}
      />
    ),
    [handleCountryPress, handleRemoveFavourite]
  );

  const renderEmpty = useCallback(() => {
    if (isRestoring && !hasRestored) {
      return (
        <View style={styles.loadingState}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={[styles.stateTitle, { color: colors.ink }]}>
            Loading saved countries...
          </Text>
        </View>
      );
    }

    return (
      <View
        style={[
          styles.emptyCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={[styles.iconBadge, { backgroundColor: colors.mist }]}>
          <Feather color={colors.primary} name="heart" size={26} />
        </View>
        <Text style={[styles.cardTitle, { color: colors.ink }]}>
          No saved countries yet
        </Text>
        <Text style={[styles.cardSubtitle, { color: colors.muted }]}>
          Tap the heart icon on any country to save it to your travel wishlist.
        </Text>
        <AppButton
          style={styles.discoverButton}
          title="Discover countries"
          variant="outline"
          onPress={() => navigation.navigate('Home')}
        />
      </View>
    );
  }, [
    colors.border,
    colors.ink,
    colors.mist,
    colors.muted,
    colors.primary,
    colors.surface,
    hasRestored,
    isRestoring,
    navigation,
  ]);

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View style={styles.headerSection}>
        <BrandHeader />

        <View style={styles.headerBlock}>
          <Text style={[styles.heading, { color: colors.ink }]}>Favourites</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            {items.length > 0
              ? `${items.length} saved ${items.length === 1 ? 'country' : 'countries'}`
              : 'Your saved countries and travel wishlist.'}
          </Text>
        </View>

        {error ? (
          <FeedbackBanner
            message={error}
            title="Storage notice"
            variant="error"
          />
        ) : null}
      </View>

      <FlatList
        contentContainerStyle={[
          styles.listContent,
          items.length === 0 && styles.emptyListContent,
        ]}
        data={items}
        ItemSeparatorComponent={FavouriteItemSeparator}
        keyExtractor={(item) => item.cca2}
        ListEmptyComponent={renderEmpty}
        renderItem={renderFavouriteItem}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  headerSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  headerBlock: {
    gap: 4,
  },
  heading: {
    ...typography.heading,
  },
  subtitle: {
    ...typography.subtitle,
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
  loadingState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
  },
  stateTitle: {
    ...typography.heroHeadline,
    fontSize: 18,
    textAlign: 'center',
  },
  emptyCard: {
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    ...typography.heroHeadline,
    fontSize: 19,
    textAlign: 'center',
  },
  cardSubtitle: {
    ...typography.body,
    fontSize: 14,
    textAlign: 'center',
  },
  discoverButton: {
    alignSelf: 'stretch',
    marginTop: spacing.xs,
  },
});
