import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAppDispatch, useAppSelector } from '../app/hooks';
import { restoreSession } from '../features/auth/authSlice';
import { CountryDetailsScreen } from '../features/countries/screens/CountryDetailsScreen';
import { restoreFavourites } from '../features/favourites/favouritesSlice';
import { useAppTheme } from '../theme';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import { RootStackParamList } from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();

function SessionRestoreScreen() {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.splash, { backgroundColor: colors.background }]}>
      <ActivityIndicator color={colors.primary} size="large" />
    </View>
  );
}

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isLoading, isRestoringSession } = useAppSelector(
    (state) => state.auth
  );

  useEffect(() => {
    void dispatch(restoreSession());
    void dispatch(restoreFavourites());
  }, [dispatch]);

  const selectedBranch = isRestoringSession
    ? 'SessionRestore'
    : isAuthenticated
      ? 'MainTabs'
      : 'Auth';

  console.log('[Nav] RootNavigator render', {
    isAuthenticated,
    isLoading,
    isRestoringSession,
    selectedBranch,
  });

  return (
    <RootStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'none',
      }}
    >
      {isRestoringSession ? (
        <RootStack.Screen
          component={SessionRestoreScreen}
          name="SessionRestore"
        />
      ) : isAuthenticated ? (
        <>
          <RootStack.Screen component={MainTabNavigator} name="MainTabs" />
          <RootStack.Screen
            component={CountryDetailsScreen}
            name="CountryDetails"
            options={{
              animation: 'slide_from_right',
            }}
          />
        </>
      ) : (
        <RootStack.Screen component={AuthNavigator} name="Auth" />
      )}
    </RootStack.Navigator>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
