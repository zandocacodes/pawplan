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
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowUpRight, CheckCircle2, Plus } from 'lucide-react-native';
import { CategoryMedallion } from '@/components/CategoryMedallion';
import { ProgressRing } from '@/components/ProgressRing';
import { SegmentedControl } from '@/components/SegmentedControl';
import { SheetModal } from '@/components/SheetModal';
import { StatusPill } from '@/components/StatusPill';
import { HairlineDivider, SurfaceCard } from '@/components/SurfaceCard';
import { usePawPlan } from '@/data/PawPlanContext';
import {
  formatBRL,
  formatShortWeekdayDate,
  getPantryCycleStatus,
} from '@/domain/calculations';
import { buildStoreSearchUrl, isSafeExternalUrl } from '@/domain/links';
import { STORE_FULL_NAMES, type PantryCategory } from '@/domain/types';
import { useTheme } from '@/theme/ThemeProvider';
import { hitSlopCompact } from '@/theme/tokens';

export default function PantryScreen() {
  const { colors } = useTheme();
  const { state, now, addPantryItem, markPantryPurchased } = usePawPlan();

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PantryCategory>('food');
  const [cycleDays, setCycleDays] = useState('30');
  const [cost, setCost] = useState('80');
  const [formError, setFormError] = useState<string | null>(null);

  const featuredItem = useMemo(
    () => state.pantryItems.find((i) => i.featured) ?? state.pantryItems[0] ?? null,
    [state.pantryItems]
  );

  const secondaryItems = useMemo(
    () => state.pantryItems.filter((i) => i.id !== featuredItem?.id),
    [state.pantryItems, featuredItem]
  );

  const storeName = STORE_FULL_NAMES[state.preferences.defaultStore];

  const handleBuy = async (productTitle: string) => {
    const url = buildStoreSearchUrl(state.preferences.defaultStore, productTitle);
    if (isSafeExternalUrl(url)) {
      await Linking.openURL(url);
    }
  };

  const handleSaveItem = () => {
    const trimmed = title.trim();
    const parsedCycle = Number(cycleDays);
    const parsedCost = Number(cost.replace(',', '.'));
    if (!trimmed) {
      setFormError('Informe o nome do item.');
      return;
    }
    if (!Number.isInteger(parsedCycle) || parsedCycle <= 0) {
      setFormError('Informe a duração média em dias.');
      return;
    }
    if (!Number.isFinite(parsedCost) || parsedCost < 0) {
      setFormError('Informe um valor estimado válido.');
      return;
    }
    addPantryItem({
      title: trimmed,
      category,
      cycleDays: parsedCycle,
      estimatedCostBRL: parsedCost,
      sharedWithPetIds: state.pets.map((p) => p.id),
    });
    setTitle('');
    setFormError(null);
    setModalOpen(false);
  };

  const featuredStatus = featuredItem
    ? getPantryCycleStatus(featuredItem, now, state.preferences.pantryAlertDays)
    : null;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgCanvas }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.textSecondary }]}>
              Ciclo automático por dias
            </Text>
            <Text style={[styles.h1, { color: colors.textPrimary }]}>Despensa</Text>
          </View>
          <Pressable
            onPress={() => setModalOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Adicionar item à despensa"
            style={[styles.iconBtn, { backgroundColor: colors.brandSoft }]}
          >
            <Plus size={18} color={colors.brandPrimary} strokeWidth={2.1} />
          </Pressable>
        </View>

        {/* Featured Ration Card */}
        {featuredItem && featuredStatus ? (
          <SurfaceCard>
            <View style={styles.featuredTop}>
              <ProgressRing
                size={68}
                strokeWidth={8}
                progress={featuredStatus.progressRatio}
                color={featuredStatus.isUrgent ? colors.commerceAccent : colors.brandPrimary}
                valueLabel={String(featuredStatus.daysRemaining)}
                subLabel="dias"
              />
              <View style={styles.featuredInfo}>
                <Text style={[styles.featuredTitle, { color: colors.textPrimary }]}>
                  {featuredItem.title}
                  {featuredItem.subtitle ? ` ${featuredItem.subtitle}` : ''}
                </Text>
                <Text style={[styles.featuredSub, { color: colors.textSecondary }]}>
                  Comprada há {featuredStatus.daysElapsed} dias · dura ~{featuredItem.cycleDays} dias
                </Text>
                <View style={styles.pillAlign}>
                  <StatusPill
                    label={
                      featuredStatus.isUrgent
                        ? `Peça até ${formatShortWeekdayDate(featuredStatus.orderByDate)} · frete ${featuredItem.shippingLeadDays} d`
                        : `Dura até ${formatShortWeekdayDate(featuredStatus.estimatedRunOutDate)}`
                    }
                    tone={featuredStatus.isUrgent ? 'urgent' : 'ok'}
                    icon={featuredStatus.isUrgent ? 'clock' : 'check'}
                  />
                </View>
              </View>
            </View>

            <HairlineDivider />

            <View style={styles.storeRow}>
              <Text style={[styles.storeLabel, { color: colors.textSecondary }]}>
                Loja padrão · {storeName}
              </Text>
              <Text style={[styles.storePrice, { color: colors.textPrimary }]}>
                Est. {formatBRL(featuredItem.estimatedCostBRL)}
              </Text>
            </View>

            <Pressable
              onPress={() => void handleBuy(featuredItem.title)}
              accessibilityRole="link"
              style={({ pressed }) => [
                styles.primaryCta,
                { backgroundColor: colors.brandPrimary, opacity: pressed ? 0.9 : 1 },
              ]}
            >
              <Text style={[styles.primaryCtaText, { color: colors.textOnBrand }]}>
                Comprar na {storeName} · est. {formatBRL(featuredItem.estimatedCostBRL)}
              </Text>
              <ArrowUpRight size={15} color={colors.textOnBrand} strokeWidth={2.1} />
            </Pressable>

            <Pressable
              onPress={() => markPantryPurchased(featuredItem.id)}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.softCta,
                { backgroundColor: colors.brandSoft, opacity: pressed ? 0.88 : 1 },
              ]}
            >
              <CheckCircle2 size={15} color={colors.brandPrimary} strokeWidth={1.9} />
              <Text style={[styles.softCtaText, { color: colors.brandPrimary }]}>
                Já comprei · reiniciar ciclo ({featuredItem.cycleDays} dias)
              </Text>
            </Pressable>
          </SurfaceCard>
        ) : null}

        {/* Section: Em casa */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Em casa</Text>
          <Text style={[styles.sectionMeta, { color: colors.textSecondary }]}>
            {secondaryItems.length} itens acompanhados
          </Text>
        </View>

        <SurfaceCard>
          {secondaryItems.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Toque no botão + para acompanhar sachês, areia ou petiscos.
            </Text>
          ) : (
            secondaryItems.map((item, idx) => {
              const st = getPantryCycleStatus(item, now, state.preferences.pantryAlertDays);
              const barColor = st.isUrgent ? colors.statusWarnFg : colors.brandPrimary;

              return (
                <React.Fragment key={item.id}>
                  {idx > 0 ? <HairlineDivider /> : null}
                  <View style={styles.itemRow}>
                    <CategoryMedallion
                      kind={
                        item.category === 'pouch'
                          ? 'pouch'
                          : item.category === 'litter'
                            ? 'litter'
                            : 'food'
                      }
                    />
                    <View style={styles.itemInfo}>
                      <View style={styles.itemTop}>
                        <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>
                          {item.title}
                        </Text>
                        <StatusPill
                          label={`${st.daysRemaining} dias`}
                          tone={st.isUrgent ? 'warn' : 'brand'}
                        />
                      </View>
                      <Text style={[styles.itemMeta, { color: colors.textSecondary }]}>
                        Comprado há {st.daysElapsed} dias · dura ~{item.cycleDays} dias
                      </Text>
                      <View style={styles.progRow}>
                        <View style={[styles.track, { backgroundColor: colors.bgSubtle }]}>
                          <View
                            style={[
                              styles.fill,
                              {
                                backgroundColor: barColor,
                                width: `${Math.round(Math.max(8, st.progressRatio * 100))}%`,
                              },
                            ]}
                          />
                        </View>
                        <Pressable
                          onPress={() => markPantryPurchased(item.id)}
                          hitSlop={hitSlopCompact}
                          accessibilityRole="button"
                          style={styles.reporBtn}
                        >
                          <Text style={[styles.reporText, { color: colors.brandPrimary }]}>
                            Repor
                          </Text>
                          <ArrowUpRight size={13} color={colors.brandPrimary} strokeWidth={2} />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </React.Fragment>
              );
            })
          )}
        </SurfaceCard>
      </ScrollView>

      {/* Add Pantry Item Modal */}
      <SheetModal
        visible={modalOpen}
        title="Novo item na despensa"
        onClose={() => {
          setModalOpen(false);
          setFormError(null);
        }}
        onSave={handleSaveItem}
      >
        <SurfaceCard>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Categoria</Text>
          <SegmentedControl
            options={[
              { value: 'food', label: 'Ração' },
              { value: 'pouch', label: 'Sachê' },
              { value: 'litter', label: 'Areia' },
            ]}
            selected={category}
            onChange={setCategory}
          />

          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Produto</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Ex.: Areia Viva Verde (4 kg)"
            placeholderTextColor={colors.textTertiary}
            style={[styles.input, { backgroundColor: colors.bgSubtle, color: colors.textPrimary }]}
          />

          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
            Duração média (dias)
          </Text>
          <TextInput
            value={cycleDays}
            onChangeText={setCycleDays}
            keyboardType="number-pad"
            style={[styles.input, { backgroundColor: colors.bgSubtle, color: colors.textPrimary }]}
          />

          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
            Valor estimado (R$)
          </Text>
          <TextInput
            value={cost}
            onChangeText={setCost}
            keyboardType="decimal-pad"
            style={[styles.input, { backgroundColor: colors.bgSubtle, color: colors.textPrimary }]}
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
  safe: { flex: 1 },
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
  eyebrow: {
    fontSize: 13,
    marginBottom: 1,
  },
  h1: {
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.6,
    lineHeight: 34,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  featuredInfo: {
    flex: 1,
    gap: 5,
  },
  featuredTitle: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  featuredSub: {
    fontSize: 12.5,
  },
  pillAlign: {
    alignSelf: 'flex-start',
    marginTop: 1,
  },
  storeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  storeLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  storePrice: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  primaryCta: {
    height: 44,
    borderRadius: 14,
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
  softCta: {
    height: 40,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 14,
  },
  softCtaText: {
    fontSize: 13,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  sectionMeta: {
    fontSize: 13,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  itemInfo: {
    flex: 1,
    gap: 5,
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  itemMeta: {
    fontSize: 12.5,
  },
  progRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
  },
  track: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: 6,
    borderRadius: 999,
  },
  reporBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  reporText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  emptyText: {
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
