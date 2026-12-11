import React from 'react';
import { Feather } from '@expo/vector-icons';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppButton, BrandHeader, FeedbackBanner } from '../../../components';
import { logoutUser } from '../../auth/authSlice';
import { radii, spacing, typography, useAppTheme } from '../../../theme';
import { toggleThemeMode } from '../../../theme/themeSlice';

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const { colors, isDark } = useAppTheme();
  const { user, isLoading: isLoggingOut, error: authError } = useAppSelector(
    (state) => state.auth
  );
  const themeError = useAppSelector((state) => state.theme.error);
  const favouritesCount = useAppSelector((state) => state.favourites.ids.length);

  const fullName = [user?.firstName, user?.lastName]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(' ');
  const displayName = fullName || user?.username?.trim() || 'Traveler';
  const usernameText = user?.username?.trim()
    ? `@${user.username.trim()}`
    : 'Username unavailable';
  const emailText = user?.email?.trim() || 'No email provided';

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <BrandHeader />

        <View style={styles.headerBlock}>
          <Text style={[styles.heading, { color: colors.ink }]}>
            Profile &amp; Settings
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Manage your account and app preferences.
          </Text>
        </View>

        {authError ? (
          <FeedbackBanner
            message={authError}
            title="Couldn't sign out"
            variant="error"
          />
        ) : null}

        {themeError ? (
          <FeedbackBanner
            message={themeError}
            title="Theme storage notice"
            variant="error"
          />
        ) : null}

        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.profileTopRow}>
            <View
              style={[styles.avatarBadge, { backgroundColor: colors.mist }]}
            >
              <Feather color={colors.primary} name="user" size={26} />
            </View>
            <View style={styles.profileIdentity}>
              <Text style={[styles.displayName, { color: colors.ink }]}>
                {displayName}
              </Text>
              <Text style={[styles.username, { color: colors.secondary }]}>
                {usernameText}
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.infoRow}>
            <View style={styles.infoLabelGroup}>
              <Feather color={colors.muted} name="mail" size={16} />
              <Text style={[styles.infoLabel, { color: colors.muted }]}>
                Email
              </Text>
            </View>
            <Text style={[styles.infoValue, { color: colors.ink }]}>
              {emailText}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.infoRow}>
            <View style={styles.infoLabelGroup}>
              <Feather color={colors.muted} name="heart" size={16} />
              <Text style={[styles.infoLabel, { color: colors.muted }]}>
                Saved countries
              </Text>
            </View>
            <Text style={[styles.infoValue, { color: colors.ink }]}>
              {favouritesCount}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.ink }]}>
            Appearance
          </Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <View
                style={[styles.settingIcon, { backgroundColor: colors.mist }]}
              >
                <Feather
                  color={colors.primary}
                  name={isDark ? 'moon' : 'sun'}
                  size={18}
                />
              </View>
              <View style={styles.settingTextGroup}>
                <Text style={[styles.settingTitle, { color: colors.ink }]}>
                  Dark mode
                </Text>
                <Text style={[styles.settingHelper, { color: colors.muted }]}>
                  {isDark ? 'Dark theme enabled' : 'Light theme enabled'}
                </Text>
              </View>
            </View>

            <Switch
              accessibilityLabel="Toggle dark mode"
              ios_backgroundColor={colors.border}
              thumbColor={colors.white}
              trackColor={{ false: colors.border, true: colors.primary }}
              value={isDark}
              onValueChange={() => {
                dispatch(toggleThemeMode());
              }}
            />
          </View>
        </View>

        <AppButton
          loading={isLoggingOut}
          style={[
            styles.logoutButton,
            { backgroundColor: colors.error },
          ]}
          title="Log out"
          onPress={() => {
            void dispatch(logoutUser());
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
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
  card: {
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatarBadge: {
    width: 56,
    height: 56,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileIdentity: {
    flex: 1,
    gap: 2,
  },
  displayName: {
    ...typography.heroHeadline,
    fontSize: 20,
  },
  username: {
    ...typography.label,
    fontSize: 14,
  },
  divider: {
    height: 1,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  infoLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  infoLabel: {
    ...typography.label,
    fontSize: 13,
  },
  infoValue: {
    ...typography.body,
    fontSize: 14,
    flexShrink: 1,
    textAlign: 'right',
  },
  sectionTitle: {
    ...typography.heroHeadline,
    fontSize: 18,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  settingInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingTextGroup: {
    flex: 1,
    gap: 2,
  },
  settingTitle: {
    ...typography.label,
    fontSize: 15,
  },
  settingHelper: {
    ...typography.helper,
  },
  logoutButton: {
    marginTop: spacing.xs,
  },
});
