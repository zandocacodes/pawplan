import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { UndoToast } from '@/components/UndoToast';
import { PawPlanProvider } from '@/data/PawPlanContext';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';

function RootNavigator() {
  const { colors, isDark } = useTheme();

  return (
    <View style={[styles.outerShell, { backgroundColor: Platform.OS === 'web' ? (isDark ? '#0B0C0B' : '#E9E4DA') : colors.bgCanvas }]}>
      <View
        style={[
          styles.phoneViewport,
          { backgroundColor: colors.bgCanvas },
          Platform.OS === 'web' && {
            borderColor: colors.borderStrong,
            borderWidth: 1,
          },
        ]}
      >
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.bgCanvas },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="preferences"
            options={{
              presentation: 'modal',
              animation: 'slide_from_bottom',
            }}
          />
        </Stack>
        <UndoToast />
      </View>
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <PawPlanProvider>
          <RootNavigator />
        </PawPlanProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outerShell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneViewport: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 412 : undefined,
    maxHeight: Platform.OS === 'web' ? 864 : undefined,
    borderRadius: Platform.OS === 'web' ? 36 : 0,
    overflow: 'hidden',
  },
});
