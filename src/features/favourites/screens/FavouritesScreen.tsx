import React from 'react';
import { Feather } from '@expo/vector-icons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton, BrandHeader, ScreenContainer } from '../../../components';
import { MainTabParamList } from '../../../navigation/types';
import { colors, radii, spacing, typography } from '../../../theme';

type FavouritesScreenProps = BottomTabScreenProps<
  MainTabParamList,
  'Favourites'
>;

export function FavouritesScreen({ navigation }: FavouritesScreenProps) {
  return (
    <ScreenContainer contentContainerStyle={styles.container}>
      <BrandHeader />

      <View style={styles.headerBlock}>
        <Text style={styles.heading}>Favourites</Text>
        <Text style={styles.subtitle}>
          Your saved countries and travel wishlist.
        </Text>
      </View>

      <View style={styles.placeholderCard}>
        <View style={styles.iconBadge}>
          <Feather color={colors.primary} name="heart" size={26} />
        </View>
        <Text style={styles.cardTitle}>No saved countries yet</Text>
        <Text style={styles.cardSubtitle}>
          Bookmarking and managing favourite countries will be added in the next
          stage. Browse destinations on Home in the meantime.
        </Text>
        <AppButton
          style={styles.discoverButton}
          title="Discover countries"
          variant="outline"
          onPress={() => navigation.navigate('Home')}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  headerBlock: {
    gap: 4,
  },
  heading: {
    ...typography.heading,
    color: colors.ink,
  },
  subtitle: {
    ...typography.subtitle,
    color: colors.muted,
  },
  placeholderCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: radii.full,
    backgroundColor: colors.mist,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    ...typography.heroHeadline,
    fontSize: 19,
    color: colors.ink,
    textAlign: 'center',
  },
  cardSubtitle: {
    ...typography.body,
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
  },
  discoverButton: {
    alignSelf: 'stretch',
    marginTop: spacing.xs,
  },
});
