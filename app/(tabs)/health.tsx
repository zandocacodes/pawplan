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
  Cat,
  CheckCircle2,
  Dog,
  Lightbulb,
  MessageCircle,
  PawPrint,
  Plus,
} from 'lucide-react-native';
import { CategoryMedallion } from '@/components/CategoryMedallion';
import { SegmentedControl } from '@/components/SegmentedControl';
import { SheetModal } from '@/components/SheetModal';
import { StatusPill } from '@/components/StatusPill';
import { HairlineDivider, SurfaceCard } from '@/components/SurfaceCard';
import { usePawPlan } from '@/data/PawPlanContext';
import {
  formatCareCostLabel,
  formatMonthYearShort,
  formatWeightKg,
  getCareDueStatus,
} from '@/domain/calculations';
import { buildWhatsAppBookingUrl, isSafeExternalUrl } from '@/domain/links';
import { type CareCategory, type CareRecord, type Pet } from '@/domain/types';
import { useTheme } from '@/theme/ThemeProvider';

function renderPetMiniIcon(pet: Pet, color: string) {
  switch (pet.species) {
    case 'cat':
      return <Cat size={14} color={color} strokeWidth={1.8} />;
    case 'dog':
      return <Dog size={14} color={color} strokeWidth={1.8} />;
    default:
      return <PawPrint size={14} color={color} strokeWidth={1.8} />;
  }
}

export default function HealthScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { state, now, addCareRecord, markCareDone } = usePawPlan();

  const [selectedPetId, setSelectedPetId] = useState<string>(state.pets[0]?.id ?? '');
  const activePet = useMemo(
    () => state.pets.find((p) => p.id === selectedPetId) ?? state.pets[0] ?? null,
    [state.pets, selectedPetId]
  );

  // Add Care modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CareCategory>('vaccine');
  const [cycleDays, setCycleDays] = useState('365');
  const [cost, setCost] = useState('145');
  const [coveredByPlan, setCoveredByPlan] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const petRecords = useMemo(
    () => (activePet ? state.careRecords.filter((r) => r.petId === activePet.id) : []),
    [state.careRecords, activePet]
  );

  const vaccines = useMemo(
    () => petRecords.filter((r) => r.category === 'vaccine'),
    [petRecords]
  );
  const routineCare = useMemo(
    () => petRecords.filter((r) => r.category !== 'vaccine'),
    [petRecords]
  );

  const handleOpenWhatsApp = async (record: CareRecord) => {
    if (!activePet) return;
    const url = buildWhatsAppBookingUrl({
      clinicWhatsApp: state.preferences.clinicWhatsApp,
      pet: activePet,
      careTitle: record.title,
    });
    if (!url) {
      router.push('/preferences');
      return;
    }
    if (isSafeExternalUrl(url)) {
      await Linking.openURL(url);
    }
  };

  const handleSaveRecord = () => {
    if (!activePet) return;
    const trimmed = title.trim();
    const parsedCycle = Number(cycleDays);
    const parsedCost = Number(cost.replace(',', '.'));
    if (!trimmed) {
      setFormError('Informe o nome da vacina ou cuidado.');
      return;
    }
    if (!Number.isInteger(parsedCycle) || parsedCycle <= 0) {
      setFormError('Informe um intervalo válido em dias.');
      return;
    }
    if (!Number.isFinite(parsedCost) || parsedCost < 0) {
      setFormError('Informe um valor estimado válido.');
      return;
    }
    addCareRecord({
      petId: activePet.id,
      category,
      title: trimmed,
      cycleDays: parsedCycle,
      estimatedCostBRL: parsedCost,
      coveredByHealthPlan: coveredByPlan,
    });
    setTitle('');
    setCoveredByPlan(false);
    setCost('145');
    setFormError(null);
    setModalOpen(false);
  };

  const clinicShort = state.preferences.clinicName.replace(/^Clínica\s+/i, '') || 'Clínica';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgCanvas }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.h1, { color: colors.textPrimary }]}>Saúde</Text>
          <Pressable
            onPress={() => setModalOpen(true)}
            accessibilityRole="button"
            style={[styles.newBtn, { backgroundColor: colors.brandSoft }]}
          >
            <Plus size={15} color={colors.brandPrimary} strokeWidth={2.1} />
            <Text style={[styles.newBtnText, { color: colors.brandPrimary }]}>Novo registro</Text>
          </Pressable>
        </View>

        {/* Pet Switcher */}
        {state.pets.length > 0 && activePet ? (
          <SegmentedControl
            options={state.pets.map((p) => ({
              value: p.id,
              label: p.name,
              icon: (c) => renderPetMiniIcon(p, c),
            }))}
            selected={activePet.id}
            onChange={setSelectedPetId}
          />
        ) : null}

        {/* Section: Vacinas */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Vacinas</Text>
          {activePet ? (
            <Text style={[styles.sectionMeta, { color: colors.textSecondary }]}>
              {activePet.name} · {formatWeightKg(activePet.weightKg)}
            </Text>
          ) : null}
        </View>

        <SurfaceCard>
          {vaccines.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Nenhuma vacina registrada para este pet.
            </Text>
          ) : (
            vaccines.map((vax, idx) => {
              const due = getCareDueStatus(vax, now, state.preferences.careAlertDays);
              const isAttention = due.status !== 'ok';
              const nextDate = new Date(vax.nextDueAt);

              return (
                <React.Fragment key={vax.id}>
                  {idx > 0 ? <HairlineDivider /> : null}
                  <View style={styles.vaxBlock}>
                    <View style={styles.row}>
                      <CategoryMedallion kind={isAttention ? 'vaccine' : 'shield'} />
                      <View style={styles.info}>
                        <View style={styles.titleRow}>
                          <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                            {vax.title}
                          </Text>
                          <StatusPill
                            label={
                              isAttention
                                ? due.daysUntilDue <= 0
                                  ? 'Vencida'
                                  : `Em ${due.daysUntilDue} dias`
                                : 'Em dia'
                            }
                            tone={isAttention ? 'warn' : 'ok'}
                            icon={isAttention ? 'clock' : 'check'}
                          />
                        </View>
                        <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                          {isAttention
                            ? `${formatCareCostLabel(vax)}${vax.clinicName ? ` · ${vax.clinicName}` : ''}`
                            : `Válida até ${formatMonthYearShort(nextDate)} · ${formatCareCostLabel(vax)}`}
                        </Text>
                      </View>
                    </View>

                    {isAttention ? (
                      <View style={styles.actionRow}>
                        <Pressable
                          onPress={() => void handleOpenWhatsApp(vax)}
                          accessibilityRole="link"
                          style={({ pressed }) => [
                            styles.waBtn,
                            { backgroundColor: colors.brandSoft, opacity: pressed ? 0.88 : 1 },
                          ]}
                        >
                          <MessageCircle size={14} color={colors.brandPrimary} strokeWidth={2} />
                          <Text
                            style={[styles.waBtnText, { color: colors.brandPrimary }]}
                            numberOfLines={1}
                          >
                            WhatsApp · {clinicShort}
                          </Text>
                          <ArrowUpRight size={13} color={colors.brandPrimary} strokeWidth={2} />
                        </Pressable>

                        <Pressable
                          onPress={() => markCareDone(vax.id)}
                          accessibilityRole="button"
                          style={({ pressed }) => [
                            styles.doneBtn,
                            { backgroundColor: colors.bgSubtle, opacity: pressed ? 0.88 : 1 },
                          ]}
                        >
                          <CheckCircle2 size={14} color={colors.textPrimary} strokeWidth={1.9} />
                          <Text style={[styles.doneBtnText, { color: colors.textPrimary }]}>
                            Marcar feita
                          </Text>
                        </Pressable>
                      </View>
                    ) : null}
                  </View>
                </React.Fragment>
              );
            })
          )}
        </SurfaceCard>

        {/* Section: Check-up e higiene */}
        <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginTop: 2 }]}>
          Check-up e higiene
        </Text>

        <SurfaceCard>
          {routineCare.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Nenhum check-up ou higiene cadastrado.
            </Text>
          ) : (
            routineCare.map((item, idx) => {
              const nextDate = new Date(item.nextDueAt);
              return (
                <React.Fragment key={item.id}>
                  {idx > 0 ? <HairlineDivider /> : null}
                  <Pressable
                    onPress={() => void handleOpenWhatsApp(item)}
                    accessibilityRole="button"
                    style={styles.row}
                  >
                    <CategoryMedallion
                      kind={item.category === 'grooming' ? 'grooming' : 'checkup'}
                    />
                    <View style={styles.info}>
                      <View style={styles.titleRow}>
                        <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                          {item.title}
                        </Text>
                        {item.coveredByHealthPlan ? (
                          <StatusPill label="Plano · incluso" tone="brand" />
                        ) : null}
                      </View>
                      <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                        {item.category === 'grooming'
                          ? `A cada ${item.cycleDays} dias · ${formatCareCostLabel(item)} · agendar via WhatsApp`
                          : `${item.notes ? `${item.notes}. ` : ''}Próximo em ${formatMonthYearShort(nextDate)} · ${formatCareCostLabel(item)}`}
                      </Text>
                    </View>
                  </Pressable>
                </React.Fragment>
              );
            })
          )}
        </SurfaceCard>

        {/* Contextual Tip */}
        <View style={[styles.tipBanner, { backgroundColor: colors.brandSoft }]}>
          <Lightbulb size={18} color={colors.brandPrimary} strokeWidth={1.9} />
          <Text style={[styles.tipText, { color: colors.textPrimary }]}>
            Ao tocar em WhatsApp, enviamos nome, peso e vacina prontos para sua clínica favorita.
          </Text>
        </View>
      </ScrollView>

      {/* Add Care Record Modal */}
      <SheetModal
        visible={modalOpen}
        title="Novo registro"
        onClose={() => {
          setModalOpen(false);
          setFormError(null);
        }}
        onSave={handleSaveRecord}
      >
        <SurfaceCard>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Tipo</Text>
          <SegmentedControl
            options={[
              { value: 'vaccine', label: 'Vacina' },
              { value: 'checkup', label: 'Check-up' },
              { value: 'grooming', label: 'Higiene' },
            ]}
            selected={category}
            onChange={setCategory}
          />

          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Descrição</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Ex.: Vacina V5, Vermífugo, Tosa"
            placeholderTextColor={colors.textTertiary}
            style={[styles.input, { backgroundColor: colors.bgSubtle, color: colors.textPrimary }]}
          />

          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
            Intervalo de repetição (dias)
          </Text>
          <TextInput
            value={cycleDays}
            onChangeText={setCycleDays}
            keyboardType="number-pad"
            style={[styles.input, { backgroundColor: colors.bgSubtle, color: colors.textPrimary }]}
          />

          <Pressable
            onPress={() => {
              const next = !coveredByPlan;
              setCoveredByPlan(next);
              if (next) setCost('0');
            }}
            accessibilityRole="switch"
            accessibilityState={{ checked: coveredByPlan }}
            style={styles.planToggleRow}
          >
            <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>
              Coberto pelo plano de saúde
            </Text>
            <StatusPill
              label={coveredByPlan ? 'Sim · incluso' : 'Não'}
              tone={coveredByPlan ? 'ok' : 'brand'}
            />
          </Pressable>

          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
            {coveredByPlan ? 'Coparticipação (R$, deixe 0 se incluso)' : 'Valor estimado (R$)'}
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
  h1: {
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.6,
    lineHeight: 34,
  },
  newBtn: {
    height: 40,
    borderRadius: 13,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  newBtnText: {
    fontSize: 13.5,
    fontWeight: '600',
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
    fontSize: 13,
  },
  vaxBlock: {
    gap: 11,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowTitle: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  rowSub: {
    fontSize: 12.5,
    lineHeight: 17.5,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  waBtn: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  waBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  doneBtn: {
    height: 40,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 12,
  },
  doneBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  tipBanner: {
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
  },
  tipText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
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
  planToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
});
