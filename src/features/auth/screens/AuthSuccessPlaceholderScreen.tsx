import React from 'react';
import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppButton, BrandHeader, ScreenContainer } from '../../../components';
import { logoutUser } from '../authSlice';
import { colors, radii, spacing, typography } from '../../../theme';

/**
 * Temporary authenticated screen so Login, SecureStore session restoration,
 * and Sign out can be verified before Home and Tab screens are built.
 */
export function AuthSuccessPlaceholderScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  return (
    <ScreenContainer contentContainerStyle={styles.container}>
      <BrandHeader />

      <View style={styles.card}>
        <View style={styles.badge}>
          <Feather color={colors.secondary} name="check-circle" size={24} />
        </View>

        <Text style={styles.title}>
          Welcome, {user?.firstName || user?.username || 'Traveler'}
        </Text>
        <Text style={styles.subtitle}>
          Signed in as @{user?.username}. Your session token is stored securely
          in Expo SecureStore.
        </Text>
        <Text style={styles.note}>
          Home, Country Details, Favourites, and Profile screens will be wired
          here in the next stage.
        </Text>
      </View>

      <AppButton
        title="Sign out"
        variant="outline"
        onPress={() => {
          void dispatch(logoutUser());
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'space-between',
    gap: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.md,
  },
  badge: {
    width: 48,
    height: 48,
    borderRadius: radii.full,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...typography.heading,
    color: colors.ink,
  },
  subtitle: {
    ...typography.body,
    color: colors.muted,
  },
  note: {
    ...typography.helper,
    color: colors.primary,
  },
});
