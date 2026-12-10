import React, { useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowUpRight,
  ChevronRight,
  PawPrint,
  Plus,
  SlidersHorizontal,
} from 'lucide-react-native';
import { CategoryMedallion, type MedallionKind } from '@/components/CategoryMedallion';
import { PetCard } from '@/components/PetCard';
import { SegmentedControl } from '@/components/SegmentedControl';
import { SheetModal } from '@/components/SheetModal';
import { StatusPill } from '@/components/StatusPill';
import { HairlineDivider, SurfaceCard } from '@/components/SurfaceCard';
import { usePawPlan } from '@/data/PawPlanContext';
import {
  buildUpcomingList,
  calculateMonthlySpend,
  formatBRL,
  formatFullDateHeader,
  formatMonthNameCapitalized,
  getPetHealthBadge,
} from '@/domain/calculations';
import {
  buildStoreSearchUrl,
  buildWhatsAppBookingUrl,
  isSafeExternalUrl,
} from '@/domain/links';
import {
  STORE_FULL_NAMES,
  type PetSpecies,
  type UpcomingItem,
} from '@/domain/types';
import { useTheme } from '@/theme/ThemeProvider';
import { hitSlopCompact } from '@/theme/tokens';

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { state, now, addPet } = usePawPlan();
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);

  // Add Pet modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newPetName, setNewPetName] = useState('');
  const [newPetSpecies, setNewPetSpecies] = useState<PetSpecies>('cat');
  const [newPetWeight, setNewPetWeight] = useState('4.5');
  const [formError, setFormError] = useState<string | null>(null);

  const selectedPet = useMemo(
    () => state.pets.find((p) => p.id === selectedPetId) ?? null,
    [state.pets, selectedPetId]
  );

  const upcomingItems = useMemo(
    () =>
      buildUpcomingList({
        pets: state.pets,
        careRecords: state.careRecords,
        pantryItems: state.pantryItems,
        preferences: state.preferences,
        selectedPetId,
        now,
      }),
    [state.pets, state.careRecords, state.pantryItems, state.preferences, selectedPetId, now]
  );

  const spend = useMemo(
    () =>
      calculateMonthlySpend({
        pets: state.pets,
        careRecords: state.careRecords,
        pantryItems: state.pantryItems,
        selectedPetId,
      }),
    [state.pets, state.careRecords, state.pantryItems, selectedPetId]
  );

  const storeName = STORE_FULL_NAMES[state.preferences.defaultStore];

  const handleOpenStore = async (productTitle: string) => {
    const url = buildStoreSearchUrl(state.preferences.defaultStore, productTitle);
    if (isSafeExternalUrl(url)) {
      await Linking.openURL(url);
    }
  };

  const handleOpenWhatsApp = async (item: UpcomingItem) => {
    const pet = state.pets.find((p) => item.petIds.includes(p.id)) ?? state.pets[0];
    if (!pet) {
      return;
    }
    const url = buildWhatsAppBookingUrl({
      clinicWhatsApp: state.preferences.clinicWhatsApp,
      pet,
      careTitle: item.title.split(' · ')[0] ?? item.title,
    });
    if (!url) {
      router.push('/preferences');
      return;
    }
    if (isSafeExternalUrl(url)) {
      await Linking.openURL(url);
    }
  };

  const handleSavePet = () => {
    const trimmed = newPetName.trim();
    const parsedWeight = Number(newPetWeight.replace(',', '.'));
    if (!trimmed) {
      setFormError('Informe o nome do pet.');
      return;
    }
    if (!Number.isFinite(parsedWeight) || parsedWeight <= 0 || parsedWeight > 150) {
      setFormError('Informe um peso válido em kg.');
      return;
    }
    addPet({ name: trimmed, species: newPetSpecies, weightKg: parsedWeight });
    setNewPetName('');
    setNewPetWeight('4.5');
    setFormError(null);
    setAddModalOpen(false);
  };

  const getMedallionKind = (item: UpcomingItem): MedallionKind => {
    if (item.kind === 'pantry') return 'food';
    if (item.careCategory === 'vaccine') return 'vaccine';
    if (item.careCategory === 'grooming') return 'grooming';
    return 'checkup';
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgCanvas }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>
              {formatFullDateHeader(now)}
            </Text>
            <Text style={[styles.h1, { color: colors.textPrimary }]}>Meus pets</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => router.push('/preferences')}
              accessibilityRole="button"
              accessibilityLabel="Preferências"
              style={[
                styles.iconBtn,
                { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle, borderWidth: 1 },
              ]}
            >
              <SlidersHorizontal size={17} color={colors.textSecondary} strokeWidth={1.8} />
            </Pressable>
            <Pressable
              onPress={() => setAddModalOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Adicionar pet"
              style={[styles.iconBtn, { backgroundColor: colors.brandSoft }]}
            >
              <Plus size={18} color={colors.brandPrimary} strokeWidth={2.1} />
            </Pressable>
          </View>
        </View>

        {/* Registered Pets Grid (or Empty State) */}
        {state.pets.length === 0 ? (
          <SurfaceCard style={styles.emptyCard}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.brandSoft }]}>
              <PawPrint size={24} color={colors.brandPrimary} strokeWidth={1.8} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              Cadastre seu primeiro pet
            </Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
              Acompanhe vacinas, tosa, ração e gastos mensais em um só lugar.
            </Text>
            <Pressable
              onPress={() => setAddModalOpen(true)}
              style={[styles.primaryCta, { backgroundColor: colors.brandPrimary }]}
            >
              <Text style={[styles.primaryCtaText, { color: colors.textOnBrand }]}>
                Adicionar pet
              </Text>
            </Pressable>
          </SurfaceCard>
        ) : (
          <View style={styles.petsGrid}>
            {state.pets.map((pet) => {
              const badge = getPetHealthBadge(
                pet.id,
                state.careRecords,
                now,
                state.preferences.careAlertDays
              );
              const isFiltered = selectedPetId === pet.id;
              return (
                <PetCard
                  key={pet.id}
                  pet={pet}
                  badgeLabel={badge.label}
                  badgeTone={badge.tone}
                  isFiltered={isFiltered}
                  onPress={() =>
                    setSelectedPetId((prev) => (prev === pet.id ? null : pet.id))
                  }
                />
              );
            })}
          </View>
        )}

        {/* Section: Próximos cuidados */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Próximos cuidados
          </Text>
          <Text style={[styles.sectionMeta, { color: colors.textSecondary }]}>
            {selectedPet ? selectedPet.name : 'Todos'} · {upcomingItems.length} pendentes
          </Text>
        </View>

        <SurfaceCard>
          {upcomingItems.length === 0 ? (
            <Text style={[styles.emptyRow, { color: colors.textSecondary }]}>
              Nenhum cuidado urgente nos próximos 30 dias.
            </Text>
          ) : (
            upcomingItems.map((item, idx) => {
              const isFirstPantry = idx === 0 && item.kind === 'pantry';
              const pillTone =
                item.urgency === 'urgent'
                  ? 'urgent'
                  : item.urgency === 'warn'
                    ? 'warn'
                    : 'brand';

              return (
                <React.Fragment key={item.id}>
                  {idx > 0 ? <HairlineDivider /> : null}
                  <View style={styles.careItemWrap}>
                    <Pressable
                      onPress={() =>
                        router.push(item.kind === 'pantry' ? '/(tabs)/pantry' : '/(tabs)/health')
                      }
                      style={styles.careRow}
                    >
                      <CategoryMedallion kind={getMedallionKind(item)} />
                      <View style={styles.careInfo}>
                        <Text style={[styles.careTitle, { color: colors.textPrimary }]}>
                          {item.title}
                        </Text>
                        <Text style={[styles.careSub, { color: colors.textSecondary }]}>
                          {item.subtitle}
                        </Text>
                        {item.kind === 'care' && item.careCategory === 'vaccine' ? (
                          <Pressable
                            onPress={() => void handleOpenWhatsApp(item)}
                            hitSlop={hitSlopCompact}
                            accessibilityRole="link"
                            style={styles.inlineLink}
                          >
                            <Text style={[styles.inlineLinkText, { color: colors.brandPrimary }]}>
                              Agendar no WhatsApp
                            </Text>
                            <ArrowUpRight size={13} color={colors.brandPrimary} strokeWidth={2} />
                          </Pressable>
                        ) : null}
                      </View>
                      <View style={styles.careRight}>
                        <StatusPill label={`${item.daysRemaining} dias`} tone={pillTone} />
                        {!isFirstPantry ? (
                          <ChevronRight size={15} color={colors.textTertiary} strokeWidth={1.8} />
                        ) : null}
                      </View>
                    </Pressable>

                    {isFirstPantry ? (
                      <Pressable
                        onPress={() => void handleOpenStore(item.title)}
                        accessibilityRole="link"
                        style={({ pressed }) => [
                          styles.primaryCta,
                          {
                            backgroundColor: colors.brandPrimary,
                            opacity: pressed ? 0.9 : 1,
                          },
                        ]}
                      >
                        <Text style={[styles.primaryCtaText, { color: colors.textOnBrand }]}>
                          Comprar na {storeName} · est. {formatBRL(item.estimatedCostBRL)}
                        </Text>
                        <ArrowUpRight size={15} color={colors.textOnBrand} strokeWidth={2.1} />
                      </Pressable>
                    ) : null}
                  </View>
                </React.Fragment>
              );
            })
          )}
        </SurfaceCard>

        {/* Bottom Card: Household / Single-Pet Monthly Spend */}
        <SurfaceCard>
          <View style={styles.spendHeader}>
            <Text style={[styles.spendScope, { color: colors.textSecondary }]}>
              {spend.scopeLabel}
            </Text>
            <Text style={[styles.spendMonth, { color: colors.textTertiary }]}>
              {formatMonthNameCapitalized(now)}
            </Text>
          </View>

          <View style={styles.spendAmountRow}>
            <Text style={[styles.spendTotal, { color: colors.textPrimary }]}>
              {formatBRL(spend.totalBRL)}
            </Text>
            <Text style={[styles.spendStore, { color: colors.textSecondary }]}>
              valores estimados
            </Text>
          </View>

          <View style={styles.splitBar}>
            <View
              style={[
                styles.splitSeg,
                {
                  flex: Math.max(0.1, spend.foodRatio),
                  backgroundColor: colors.brandPrimary,
                },
              ]}
            />
            <View
              style={[
                styles.splitSeg,
                {
                  flex: Math.max(0.1, spend.healthRatio),
                  backgroundColor: colors.commerceAccent,
                },
              ]}
            />
          </View>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.brandPrimary }]} />
              <Text style={[styles.legendText, { color: colors.textPrimary }]}>
                Ração {formatBRL(spend.foodBRL, false)}
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.commerceAccent }]} />
              <Text style={[styles.legendText, { color: colors.textPrimary }]}>
                Saúde {formatBRL(spend.healthBRL, false)}
              </Text>
            </View>
          </View>
        </SurfaceCard>
      </ScrollView>

      {/* Quick Add Pet Modal */}
      <SheetModal
        visible={addModalOpen}
        title="Novo pet"
        onClose={() => {
          setAddModalOpen(false);
          setFormError(null);
        }}
        onSave={handleSavePet}
      >
        <SurfaceCard>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Nome</Text>
          <TextInput
            value={newPetName}
            onChangeText={setNewPetName}
            placeholder="Ex.: Bento, Luna, Renoi"
            placeholderTextColor={colors.textTertiary}
            style={[
              styles.input,
              {
                backgroundColor: colors.bgSubtle,
                color: colors.textPrimary,
              },
            ]}
          />

          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Espécie</Text>
          <SegmentedControl
            options={[
              { value: 'cat', label: 'Gato' },
              { value: 'dog', label: 'Cão' },
              { value: 'other', label: 'Outro' },
            ]}
            selected={newPetSpecies}
            onChange={setNewPetSpecies}
          />

          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Peso (kg)</Text>
          <TextInput
            value={newPetWeight}
            onChangeText={setNewPetWeight}
            keyboardType="decimal-pad"
            placeholder="4,5"
            placeholderTextColor={colors.textTertiary}
            style={[
              styles.input,
              {
                backgroundColor: colors.bgSubtle,
                color: colors.textPrimary,
              },
            ]}
          />

          {formError ? (
            <Text style={[styles.errorText, { color: colors.statusDangerFg }]}>{formError}</Text>
          ) : null}
        </SurfaceCard>
      </SheetModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 28,
    gap: 13,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  dateLabel: {
    fontSize: 13,
    marginBottom: 1,
  },
  h1: {
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.6,
    lineHeight: 34,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  petsGrid: {
    flexDirection: 'row',
    gap: 11,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  sectionMeta: {
    fontSize: 12.5,
  },
  careItemWrap: {
    gap: 10,
  },
  careRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  careInfo: {
    flex: 1,
    gap: 2,
  },
  careTitle: {
    fontSize: 14.5,
    fontWeight: '600',
    lineHeight: 19,
  },
  careSub: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  careRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  inlineLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
    alignSelf: 'flex-start',
  },
  inlineLinkText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  primaryCta: {
    height: 44,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 14,
  },
  primaryCtaText: {
    fontSize: 14,
    fontWeight: '600',
  },
  spendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  spendScope: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  spendMonth: {
    fontSize: 12,
  },
  spendAmountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  spendTotal: {
    fontSize: 27,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  spendStore: {
    fontSize: 12.5,
    marginBottom: 4,
  },
  splitBar: {
    flexDirection: 'row',
    gap: 4,
    height: 9,
  },
  splitSeg: {
    borderRadius: 999,
    height: 9,
  },
  legendRow: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  legendText: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 22,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  emptyRow: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 8,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  input: {
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14.5,
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: '500',
  },
});
