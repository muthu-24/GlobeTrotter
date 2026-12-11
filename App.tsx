import React, { useEffect, useMemo } from 'react';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { useAppDispatch, useAppSelector } from './src/app/hooks';
import { store } from './src/app/store';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useAppTheme } from './src/theme';
import { restoreTheme } from './src/theme/themeSlice';

function ThemedAppShell() {
  const dispatch = useAppDispatch();
  const hasRestoredTheme = useAppSelector((state) => state.theme.hasRestored);
  const { colors, isDark } = useAppTheme();

  useEffect(() => {
    void dispatch(restoreTheme());
  }, [dispatch]);

  const navigationTheme = useMemo(() => {
    const baseTheme = isDark ? DarkTheme : DefaultTheme;
    return {
      ...baseTheme,
      dark: isDark,
      colors: {
        ...baseTheme.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.ink,
        border: colors.border,
        notification: colors.secondary,
      },
    };
  }, [colors, isDark]);

  if (!hasRestoredTheme) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navigationTheme}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <RootNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <ThemedAppShell />
    </Provider>
  );
}
