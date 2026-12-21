import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { Text } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import CatalogScreen from '../screens/CatalogScreen';
import MyActionsScreen from '../screens/MyActionsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { TabParamList } from '../types';

const Tab = createBottomTabNavigator<TabParamList>();

const ICONS: Record<keyof TabParamList, string> = {
  Catalog: '🗺️',
  MyActions: '♻️',
  Profile: '🌿',
};

export default function TabNavigator() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text,
        tabBarIcon: ({ focused }) => (
          <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{ICONS[route.name]}</Text>
        ),
      })}
    >
      <Tab.Screen name="Catalog" component={CatalogScreen} options={{ title: 'Эко-пункты' }} />
      <Tab.Screen name="MyActions" component={MyActionsScreen} options={{ title: 'Мои эко-акции' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Эко-профиль' }} />
    </Tab.Navigator>
  );
}
