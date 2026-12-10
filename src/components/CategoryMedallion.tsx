import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Box,
  MessageCircle,
  Package,
  Scissors,
  ShieldCheck,
  Stethoscope,
  Store,
  Syringe,
  Utensils,
} from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';

export type MedallionKind =
  | 'food'
  | 'vaccine'
  | 'shield'
  | 'checkup'
  | 'grooming'
  | 'pouch'
  | 'litter'
  | 'clinic'
  | 'whatsapp';

interface CategoryMedallionProps {
  kind: MedallionKind;
  size?: number;
}

export function CategoryMedallion({ kind, size = 40 }: CategoryMedallionProps) {
  const { colors } = useTheme();

  const toneMap: Record<MedallionKind, { bg: string; fg: string }> = {
    food: { bg: colors.commerceSoft, fg: colors.commerceAccent },
    vaccine: { bg: colors.statusWarnBg, fg: colors.statusWarnFg },
    shield: { bg: colors.brandSoft, fg: colors.brandPrimary },
    checkup: { bg: colors.brandSoft, fg: colors.brandPrimary },
    grooming: { bg: colors.brandSoft, fg: colors.brandPrimary },
    pouch: { bg: colors.statusWarnBg, fg: colors.statusWarnFg },
    litter: { bg: colors.brandSoft, fg: colors.brandPrimary },
    clinic: { bg: colors.brandSoft, fg: colors.brandPrimary },
    whatsapp: { bg: colors.brandSoft, fg: colors.brandPrimary },
  };

  const { bg, fg } = toneMap[kind];
  const iconSize = Math.round(size * 0.46);

  const renderIcon = () => {
    switch (kind) {
      case 'food':
        return <Utensils size={iconSize} color={fg} strokeWidth={1.8} />;
      case 'vaccine':
        return <Syringe size={iconSize} color={fg} strokeWidth={1.8} />;
      case 'shield':
        return <ShieldCheck size={iconSize} color={fg} strokeWidth={1.8} />;
      case 'checkup':
        return <Stethoscope size={iconSize} color={fg} strokeWidth={1.8} />;
      case 'grooming':
        return <Scissors size={iconSize} color={fg} strokeWidth={1.8} />;
      case 'pouch':
        return <Package size={iconSize} color={fg} strokeWidth={1.8} />;
      case 'litter':
        return <Box size={iconSize} color={fg} strokeWidth={1.8} />;
      case 'clinic':
        return <Store size={iconSize} color={fg} strokeWidth={1.8} />;
      case 'whatsapp':
        return <MessageCircle size={iconSize} color={fg} strokeWidth={1.8} />;
    }
  };

  return (
    <View style={[styles.box, { width: size, height: size, backgroundColor: bg }]}>
      {renderIcon()}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
