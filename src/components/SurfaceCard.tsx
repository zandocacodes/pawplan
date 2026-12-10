import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

interface SurfaceCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function SurfaceCard({ children, style }: SurfaceCardProps) {
  const { colors, isDark } = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.bgSurface,
          borderColor: colors.borderSubtle,
        },
        !isDark && styles.lightShadow,
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function HairlineDivider() {
  const { colors } = useTheme();
  return <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 15,
    gap: 12,
  },
  lightShadow: {
    shadowColor: '#1C1B19',
    shadowOpacity: 0.04,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  divider: {
    height: StyleSheet.hairlineWidth > 0 ? Math.max(1, StyleSheet.hairlineWidth) : 1,
    width: '100%',
  },
});
