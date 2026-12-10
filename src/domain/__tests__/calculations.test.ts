import {
  buildUpcomingList,
  calculateMonthlySpend,
  formatBRL,
  formatCareCostLabel,
  getCareDueStatus,
  getPantryCycleStatus,
  getPetHealthBadge,
} from '../calculations';
import { type CareRecord, type PantryItem, type Pet, type UserPreferences } from '../types';

const NOW = new Date('2026-12-04T12:00:00.000Z');

const PETS: Pet[] = [
  { id: 'renoi', name: 'Renoi', species: 'cat', weightKg: 4.8 },
  { id: 'gilou', name: 'Gilou', species: 'cat', weightKg: 4.1 },
];

const PREFS: UserPreferences = {
  defaultStore: 'petlove',
  clinicName: 'Clínica VetFelina',
  clinicWhatsApp: '(11) 99812-4410',
  clinicRating: 4.9,
  pantryAlertDays: 5,
  careAlertDays: 7,
};

const PANTRY: PantryItem[] = [
  {
    id: 'nd-food',
    title: 'Ração N&D Gatos Castrados',
    subtitle: '7,5 kg',
    category: 'food',
    sharedWithPetIds: ['renoi', 'gilou'],
    lastPurchasedAt: '2026-10-24T12:00:00.000Z', // 41 days elapsed -> 4 days left
    cycleDays: 45,
    shippingLeadDays: 2,
    estimatedCostBRL: 248.9,
    featured: true,
  },
];

const CARE: CareRecord[] = [
  {
    id: 'v5-renoi',
    petId: 'renoi',
    category: 'vaccine',
    title: 'Vacina V5',
    lastDoneAt: '2025-12-10T12:00:00.000Z',
    nextDueAt: '2026-12-10T12:00:00.000Z', // 6 days left
    cycleDays: 365,
    clinicName: 'VetFelina',
    estimatedCostBRL: 145,
    coveredByHealthPlan: false,
  },
  {
    id: 'groom-gilou',
    petId: 'gilou',
    category: 'grooming',
    title: 'Tosa higiênica',
    lastDoneAt: '2026-11-01T12:00:00.000Z',
    nextDueAt: '2026-12-16T12:00:00.000Z', // 12 days left
    cycleDays: 45,
    estimatedCostBRL: 85,
    coveredByHealthPlan: false,
  },
];

describe('domain/calculations', () => {
  test('computes pantry cycle elapsed, remaining and urgency accurately', () => {
    const food = PANTRY[0];
    expect(food).toBeDefined();
    const status = getPantryCycleStatus(food!, NOW, PREFS.pantryAlertDays);
    expect(status.daysElapsed).toBe(41);
    expect(status.daysRemaining).toBe(4);
    expect(status.isUrgent).toBe(true);
    expect(status.progressRatio).toBeCloseTo(4 / 45, 3);
  });

  test('computes care due status across due_soon and ok windows', () => {
    const v5 = CARE[0]!;
    const groom = CARE[1]!;
    expect(getCareDueStatus(v5, NOW, 7)).toEqual({ daysUntilDue: 6, status: 'due_soon' });
    expect(getCareDueStatus(groom, NOW, 7)).toEqual({ daysUntilDue: 12, status: 'ok' });
  });

  test('returns accurate health badge per pet', () => {
    expect(getPetHealthBadge('renoi', CARE, NOW, 7)).toEqual({
      label: 'V5 em 6 dias',
      tone: 'warn',
    });
    expect(getPetHealthBadge('gilou', CARE, NOW, 7)).toEqual({
      label: 'Tudo em dia',
      tone: 'ok',
    });
  });

  test('builds upcoming care list sorted by urgency and supports single-pet filtering', () => {
    const allItems = buildUpcomingList({
      pets: PETS,
      careRecords: CARE,
      pantryItems: PANTRY,
      preferences: PREFS,
      selectedPetId: null,
      now: NOW,
    });
    expect(allItems.map((i) => i.daysRemaining)).toEqual([4, 6, 12]);
    expect(allItems[0]?.subtitle).toContain('Renoi e Gilou');

    const gilouOnly = buildUpcomingList({
      pets: PETS,
      careRecords: CARE,
      pantryItems: PANTRY,
      preferences: PREFS,
      selectedPetId: 'gilou',
      now: NOW,
    });
    expect(gilouOnly).toHaveLength(2); // Shared food + Gilou grooming
    expect(gilouOnly.some((i) => i.title.includes('Renoi'))).toBe(false);
  });

  test('calculates household monthly spend vs proportional single-pet spend', () => {
    const household = calculateMonthlySpend({
      pets: PETS,
      careRecords: CARE,
      pantryItems: PANTRY,
      selectedPetId: null,
    });
    const renoiOnly = calculateMonthlySpend({
      pets: PETS,
      careRecords: CARE,
      pantryItems: PANTRY,
      selectedPetId: 'renoi',
    });

    expect(household.scopeLabel).toBe('Estimativa do mês · todos os pets');
    expect(renoiOnly.scopeLabel).toBe('Estimativa do mês · Renoi');
    expect(household.foodBRL).toBeGreaterThan(renoiOnly.foodBRL);
    expect(household.totalBRL).toBe(household.foodBRL + household.healthBRL);
  });

  test('formats BRL currency safely', () => {
    expect(formatBRL(248.9)).toBe('R$ 248,90');
    expect(formatBRL(1284.5)).toBe('R$ 1.284,50');
    expect(formatBRL(145, false)).toBe('R$ 145');
  });

  test('formats health plan coverage and keeps included procedures at zero cost', () => {
    expect(formatCareCostLabel({ coveredByHealthPlan: true, estimatedCostBRL: 0 })).toBe(
      'Plano · incluso'
    );
    expect(formatCareCostLabel({ coveredByHealthPlan: true, estimatedCostBRL: 30 })).toBe(
      'Plano · copart. R$ 30'
    );
    expect(formatCareCostLabel({ coveredByHealthPlan: false, estimatedCostBRL: 145 })).toBe(
      'est. R$ 145'
    );

    const withIncludedCheckup = calculateMonthlySpend({
      pets: PETS,
      careRecords: [
        ...CARE,
        {
          id: 'checkup-plan',
          petId: 'renoi',
          category: 'checkup',
          title: 'Check-up anual',
          lastDoneAt: '2026-02-14T12:00:00.000Z',
          nextDueAt: '2027-02-14T12:00:00.000Z',
          cycleDays: 365,
          estimatedCostBRL: 0,
          coveredByHealthPlan: true,
        },
      ],
      pantryItems: PANTRY,
      selectedPetId: 'renoi',
    });
    const withoutCheckup = calculateMonthlySpend({
      pets: PETS,
      careRecords: CARE,
      pantryItems: PANTRY,
      selectedPetId: 'renoi',
    });
    expect(withIncludedCheckup.healthBRL).toBe(withoutCheckup.healthBRL);
  });
});
