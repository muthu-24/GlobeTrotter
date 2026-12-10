import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAppDispatch, useAppSelector } from '../app/hooks';
import { restoreSession } from '../features/auth/authSlice';
import { AuthSuccessPlaceholderScreen } from '../features/auth/screens/AuthSuccessPlaceholderScreen';
import { colors } from '../theme';
import { AuthNavigator } from './AuthNavigator';
import { AppStackParamList } from './types';

const AppStack = createNativeStackNavigator<AppStackParamList>();

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isRestoringSession } = useAppSelector(
    (state) => state.auth
  );

  useEffect(() => {
    void dispatch(restoreSession());
  }, [dispatch]);

  if (isRestoringSession) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <AuthNavigator />;
  }

  return (
    <AppStack.Navigator screenOptions={{ headerShown: false }}>
      <AppStack.Screen
        component={AuthSuccessPlaceholderScreen}
        name="SessionPlaceholder"
      />
    </AppStack.Navigator>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
