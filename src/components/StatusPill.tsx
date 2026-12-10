import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, Clock, Star } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';

export type PillTone = 'urgent' | 'warn' | 'ok' | 'brand';
export type PillIcon = 'clock' | 'check' | 'star';

interface StatusPillProps {
  label: string;
  tone: PillTone;
  icon?: PillIcon;
  fullWidth?: boolean;
}

export function StatusPill({ label, tone, icon, fullWidth = false }: StatusPillProps) {
  const { colors } = useTheme();

  const palette = {
    urgent: { bg: colors.commerceSoft, fg: colors.commerceAccent },
    warn: { bg: colors.statusWarnBg, fg: colors.statusWarnFg },
    ok: { bg: colors.statusOkBg, fg: colors.statusOkFg },
    brand: { bg: colors.brandSoft, fg: colors.brandPrimary },
  }[tone];

  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: palette.bg },
        fullWidth && styles.fullWidth,
      ]}
    >
      {icon === 'clock' ? <Clock size={12} color={palette.fg} strokeWidth={2} /> : null}
      {icon === 'check' ? <CheckCircle2 size={12} color={palette.fg} strokeWidth={2} /> : null}
      {icon === 'star' ? <Star size={12} color={palette.fg} strokeWidth={2} fill={palette.fg} /> : null}
      <Text style={[styles.label, { color: palette.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  fullWidth: {
    width: '100%',
  },
  label: {
    fontSize: 11.5,
    fontWeight: '600',
  },
});
