import React, { useEffect } from 'react';
import { Feather } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { HomeScreen } from '../features/countries/screens/HomeScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { colors, typography } from '../theme';
import { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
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
        tabBarLabelStyle: {
          ...typography.label,
          fontSize: 12,
        },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingTop: 6,
          minHeight: 62,
        },
        tabBarIcon: ({ color, size }) => {
          const iconName: keyof typeof Feather.glyphMap =
            route.name === 'Home' ? 'compass' : 'heart';
          return <Feather color={color} name={iconName} size={size} />;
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
    </Tab.Navigator>
  );
}
