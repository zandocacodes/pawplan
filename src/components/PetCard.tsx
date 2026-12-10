import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Cat, Dog, PawPrint } from 'lucide-react-native';
import { formatWeightKg } from '@/domain/calculations';
import { SPECIES_LABELS, type Pet } from '@/domain/types';
import { useTheme } from '@/theme/ThemeProvider';
import { StatusPill } from './StatusPill';

interface PetCardProps {
  pet: Pet;
  badgeLabel: string;
  badgeTone: 'warn' | 'ok';
  isFiltered: boolean;
  onPress: () => void;
}

export function PetCard({
  pet,
  badgeLabel,
  badgeTone,
  isFiltered,
  onPress,
}: PetCardProps) {
  const { colors, isDark } = useTheme();
  const avatarBg = badgeTone === 'warn' ? colors.brandSoft : colors.bgSubtle;
  const avatarFg = badgeTone === 'warn' ? colors.brandPrimary : colors.textPrimary;

  const renderSpeciesIcon = () => {
    switch (pet.species) {
      case 'cat':
        return <Cat size={19} color={avatarFg} strokeWidth={1.75} />;
      case 'dog':
        return <Dog size={19} color={avatarFg} strokeWidth={1.75} />;
      default:
        return <PawPrint size={19} color={avatarFg} strokeWidth={1.75} />;
    }
  };

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: isFiltered }}
      accessibilityLabel={`${pet.name}, ${SPECIES_LABELS[pet.species]}, ${formatWeightKg(pet.weightKg)}. ${badgeLabel}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.bgSurface,
          borderColor: isFiltered ? colors.brandPrimary : colors.borderSubtle,
          borderWidth: isFiltered ? 1.5 : 1,
          opacity: pressed ? 0.92 : 1,
        },
        !isDark && styles.lightShadow,
      ]}
    >
      <View style={styles.top}>
        <View style={[styles.avatar, { backgroundColor: avatarBg }]}>
          {renderSpeciesIcon()}
        </View>
        <View style={styles.meta}>
          <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
            {pet.name}
          </Text>
          <Text style={[styles.sub, { color: colors.textSecondary }]} numberOfLines={1}>
            {SPECIES_LABELS[pet.species]} · {formatWeightKg(pet.weightKg)}
          </Text>
        </View>
      </View>

      <StatusPill
        label={badgeLabel}
        tone={badgeTone}
        icon={badgeTone === 'warn' ? 'clock' : 'check'}
        fullWidth
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 18,
    padding: 12,
    gap: 10,
  },
  lightShadow: {
    shadowColor: '#1C1B19',
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    gap: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
  },
  sub: {
    fontSize: 12,
  },
});
