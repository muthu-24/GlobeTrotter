import React, { useEffect } from 'react';
import { Feather } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HomeScreen } from '../features/countries/screens/HomeScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { typography, useAppTheme } from '../theme';
import { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 10);

  useEffect(() => {
    console.log('[Nav] MainTabNavigator mounted');
    return () => {
      console.log('[Nav] MainTabNavigator unmounted');
    };
  }, []);

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarItemStyle: {
          justifyContent: 'center',
          alignItems: 'center',
        },
        tabBarIconStyle: {
          marginBottom: 2,
        },
        tabBarLabelStyle: {
          ...typography.label,
          fontSize: 12,
          lineHeight: 16,
        },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 58 + bottomInset,
          paddingTop: 8,
          paddingBottom: bottomInset,
        },
        tabBarIcon: ({ color }) => {
          const iconName: keyof typeof Feather.glyphMap =
            route.name === 'Home'
              ? 'compass'
              : route.name === 'Favourites'
                ? 'heart'
                : 'user';
          return <Feather color={color} name={iconName} size={20} />;
        },
      })}
    >
      <Tab.Screen
        component={HomeScreen}
        name="Home"
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        component={FavouritesScreen}
        name="Favourites"
        options={{ tabBarLabel: 'Favourites' }}
      />
      <Tab.Screen
        component={ProfileScreen}
        name="Profile"
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
}
