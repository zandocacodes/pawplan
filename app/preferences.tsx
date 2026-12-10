import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Moon, Sun } from 'lucide-react-native';
import { CategoryMedallion } from '@/components/CategoryMedallion';
import { SegmentedControl } from '@/components/SegmentedControl';
import { StatusPill } from '@/components/StatusPill';
import { HairlineDivider, SurfaceCard } from '@/components/SurfaceCard';
import { usePawPlan } from '@/data/PawPlanContext';
import { buildWhatsAppBookingMessage } from '@/domain/links';
import { STORE_LABELS, type StoreId } from '@/domain/types';
import { useTheme } from '@/theme/ThemeProvider';
import { hitSlopCompact } from '@/theme/tokens';

const STORE_OPTIONS: { value: StoreId; label: string }[] = [
  { value: 'petlove', label: STORE_LABELS.petlove },
  { value: 'cobasi', label: STORE_LABELS.cobasi },
  { value: 'petz', label: STORE_LABELS.petz },
  { value: 'mercadolivre', label: STORE_LABELS.mercadolivre },
];

export default function PreferencesModal() {
  const router = useRouter();
  const { colors, isDark, toggleTheme } = useTheme();
  const { state, updatePreferences } = usePawPlan();

  const [defaultStore, setDefaultStore] = useState<StoreId>(state.preferences.defaultStore);
  const [clinicName, setClinicName] = useState(state.preferences.clinicName);
  const [clinicWhatsApp, setClinicWhatsApp] = useState(state.preferences.clinicWhatsApp);
  const [pantryAlertDays, setPantryAlertDays] = useState(state.preferences.pantryAlertDays);
  const [careAlertDays, setCareAlertDays] = useState(state.preferences.careAlertDays);
  const [editingClinic, setEditingClinic] = useState(false);

  const samplePet = state.pets[0] ?? {
    id: 'sample',
    name: 'Renoi',
    species: 'cat' as const,
    weightKg: 4.8,
  };
  const previewMessage = buildWhatsAppBookingMessage(samplePet, 'Vacina Quíntupla (V5)');

  const handleSave = () => {
    updatePreferences({
      ...state.preferences,
      defaultStore,
      clinicName: clinicName.trim() || 'Clínica favorita',
      clinicWhatsApp: clinicWhatsApp.trim(),
      pantryAlertDays,
      careAlertDays,
    });
    router.back();
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgCanvas }]} edges={['top', 'bottom']}>
      <View style={[styles.grabber, { backgroundColor: colors.borderStrong }]} />

      {/* Native iOS Sheet Nav Bar */}
      <View style={styles.navBar}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={hitSlopCompact}
          accessibilityRole="button"
        >
          <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancelar</Text>
        </Pressable>
        <Text style={[styles.navTitle, { color: colors.textPrimary }]}>Preferências</Text>
        <Pressable onPress={handleSave} hitSlop={hitSlopCompact} accessibilityRole="button">
          <Text style={[styles.saveText, { color: colors.brandPrimary }]}>Salvar</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.intro, { color: colors.textSecondary }]}>
          Configure uma vez para agilizar compras e agendamentos no WhatsApp.
        </Text>

        {/* Card 1: Default Online Store */}
        <SurfaceCard>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
            Loja padrão para recompra
          </Text>
          <SegmentedControl
            options={STORE_OPTIONS}
            selected={defaultStore}
            onChange={setDefaultStore}
            height={36}
          />
          <Text style={[styles.helper, { color: colors.textSecondary }]}>
            Usada no botão de 1 toque da Despensa e do Início.
          </Text>
        </SurfaceCard>

        {/* Card 2: Favorite Clinic & WhatsApp */}
        <SurfaceCard>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
            Clínica / petshop favorito
          </Text>

          <View style={styles.clinicTop}>
            <CategoryMedallion kind="clinic" />
            <View style={styles.clinicMeta}>
              <Text style={[styles.clinicName, { color: colors.textPrimary }]}>
                {clinicName || 'Nenhuma clínica definida'}
              </Text>
              <Text style={[styles.clinicSub, { color: colors.textSecondary }]}>
                {clinicWhatsApp ? `WhatsApp · ${clinicWhatsApp}` : 'Adicione o WhatsApp para agendar'}
              </Text>
            </View>
            {state.preferences.clinicRating ? (
              <StatusPill
                label={state.preferences.clinicRating.toFixed(1).replace('.', ',')}
                tone="warn"
                icon="star"
              />
            ) : null}
          </View>

          {editingClinic ? (
            <View style={styles.editFields}>
              <TextInput
                value={clinicName}
                onChangeText={setClinicName}
                placeholder="Nome da clínica ou petshop"
                placeholderTextColor={colors.textTertiary}
                style={[styles.input, { backgroundColor: colors.bgSubtle, color: colors.textPrimary }]}
              />
              <TextInput
                value={clinicWhatsApp}
                onChangeText={setClinicWhatsApp}
                placeholder="WhatsApp com DDD (ex.: 11 99812-4410)"
                placeholderTextColor={colors.textTertiary}
                keyboardType="phone-pad"
                style={[styles.input, { backgroundColor: colors.bgSubtle, color: colors.textPrimary }]}
              />
            </View>
          ) : null}

          <HairlineDivider />

          <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>
            Prévia da mensagem enviada no WhatsApp
          </Text>
          <View style={[styles.previewBox, { backgroundColor: colors.bgSubtle }]}>
            <Text style={[styles.previewText, { color: colors.textPrimary }]}>
              "{previewMessage}"
            </Text>
          </View>

          <Pressable
            onPress={() => setEditingClinic((prev) => !prev)}
            accessibilityRole="button"
            style={[styles.softBtn, { backgroundColor: colors.brandSoft }]}
          >
            <Text style={[styles.softBtnText, { color: colors.brandPrimary }]}>
              {editingClinic ? 'Concluir edição da clínica' : 'Alterar clínica ou WhatsApp'}
            </Text>
          </Pressable>
        </SurfaceCard>

        {/* Card 3: Reminders & Appearance */}
        <SurfaceCard>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
            Lembretes automáticos
          </Text>

          <Pressable
            onPress={() => setPantryAlertDays((d) => (d === 5 ? 7 : d === 7 ? 3 : 5))}
            style={styles.prefRow}
          >
            <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
              Avisar antes da ração acabar
            </Text>
            <StatusPill label={`${pantryAlertDays} dias antes`} tone="brand" />
          </Pressable>

          <HairlineDivider />

          <Pressable
            onPress={() => setCareAlertDays((d) => (d === 7 ? 14 : d === 14 ? 5 : 7))}
            style={styles.prefRow}
          >
            <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
              Lembrar vacinas e tosa
            </Text>
            <StatusPill label={`${careAlertDays} dias antes`} tone="brand" />
          </Pressable>

          <HairlineDivider />

          <Pressable
            onPress={toggleTheme}
            accessibilityRole="switch"
            accessibilityState={{ checked: isDark }}
            style={styles.prefRow}
          >
            <View style={styles.themeRowLeft}>
              {isDark ? (
                <Moon size={16} color={colors.brandPrimary} strokeWidth={1.9} />
              ) : (
                <Sun size={16} color={colors.brandPrimary} strokeWidth={1.9} />
              )}
              <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
                Aparência do aplicativo
              </Text>
            </View>
            <StatusPill label={isDark ? 'Modo Escuro' : 'Modo Claro'} tone="brand" />
          </Pressable>
        </SurfaceCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  grabber: {
    width: 40,
    height: 4.5,
    borderRadius: 999,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 10,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 10,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '400',
  },
  navTitle: {
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  saveText: {
    fontSize: 15,
    fontWeight: '600',
  },
  scroll: {
    paddingHorizontal: 18,
    paddingBottom: 28,
    gap: 13,
  },
  intro: {
    fontSize: 13,
    lineHeight: 18,
  },
  cardTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  helper: {
    fontSize: 12,
  },
  clinicTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  clinicMeta: {
    flex: 1,
    gap: 2,
  },
  clinicName: {
    fontSize: 15,
    fontWeight: '700',
  },
  clinicSub: {
    fontSize: 12.5,
  },
  editFields: {
    gap: 8,
  },
  input: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  previewLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  previewBox: {
    borderRadius: 13,
    padding: 12,
  },
  previewText: {
    fontSize: 12.5,
    lineHeight: 17.5,
  },
  softBtn: {
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  softBtnText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  prefLabel: {
    fontSize: 13.5,
  },
  themeRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
