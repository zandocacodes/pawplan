import React from 'react';
import { Tabs } from 'expo-router';
import { HeartPulse, Home, ShoppingBag } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';

export default function TabsLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brandPrimary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.bgElevated,
          borderTopColor: colors.borderSubtle,
          borderTopWidth: 1,
          height: 66,
          paddingTop: 6,
          paddingBottom: 10,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Início',
          tabBarIcon: ({ color, focused }) => (
            <Home size={21} color={color} strokeWidth={focused ? 2.2 : 1.65} />
          ),
        }}
      />
      <Tabs.Screen
        name="health"
        options={{
          title: 'Saúde',
          tabBarIcon: ({ color, focused }) => (
            <HeartPulse size={21} color={color} strokeWidth={focused ? 2.2 : 1.65} />
          ),
        }}
      />
      <Tabs.Screen
        name="pantry"
        options={{
          title: 'Despensa',
          tabBarIcon: ({ color, focused }) => (
            <ShoppingBag size={21} color={color} strokeWidth={focused ? 2.2 : 1.65} />
          ),
        }}
      />
    </Tabs>
  );
}
