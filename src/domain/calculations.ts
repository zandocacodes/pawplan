import {
  type CareDueStatus,
  type CareRecord,
  type MonthlySpendSummary,
  type PantryCycleStatus,
  type PantryItem,
  type Pet,
  type UpcomingItem,
  type UserPreferences,
} from './types';

const MS_PER_DAY = 86_400_000;

const SHORT_WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'] as const;
const SHORT_MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'] as const;
const FULL_MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
] as const;

export function addDays(base: Date, days: number): Date {
  return new Date(base.getTime() + days * MS_PER_DAY);
}

export function diffCalendarDays(from: Date, to: Date): number {
  const fromUtc = Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate());
  const toUtc = Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate());
  return Math.round((toUtc - fromUtc) / MS_PER_DAY);
}

export function formatBRL(value: number, showDecimals = true): string {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  const fixed = showDecimals ? safe.toFixed(2) : Math.round(safe).toString();
  const [intPart = '0', decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return showDecimals ? `R$ ${formattedInt},${decPart}` : `R$ ${formattedInt}`;
}

export function formatCareCostLabel(record: Pick<CareRecord, 'coveredByHealthPlan' | 'estimatedCostBRL'>): string {
  if (record.coveredByHealthPlan) {
    return record.estimatedCostBRL > 0
      ? `Plano · copart. ${formatBRL(record.estimatedCostBRL, false)}`
      : 'Plano · incluso';
  }
  return `est. ${formatBRL(record.estimatedCostBRL, false)}`;
}

export function formatWeightKg(weightKg: number): string {
  return `${weightKg.toFixed(1).replace('.', ',')} kg`;
}

export function formatShortWeekdayDate(date: Date): string {
  const wd = SHORT_WEEKDAYS[date.getUTCDay()] ?? 'seg';
  const day = date.getUTCDate();
  const mon = SHORT_MONTHS[date.getUTCMonth()] ?? 'jan';
  return `${wd}, ${day} ${mon}`;
}

export function formatMonthYearShort(date: Date): string {
  const mon = SHORT_MONTHS[date.getUTCMonth()] ?? 'jan';
  const yr = String(date.getUTCFullYear()).slice(-2);
  return `${mon}/${yr}`;
}

export function formatFullDateHeader(date: Date): string {
  const weekdays = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'] as const;
  const wd = weekdays[date.getUTCDay()] ?? 'Sexta';
  const day = date.getUTCDate();
  const mon = FULL_MONTHS[date.getUTCMonth()] ?? 'dezembro';
  return `${wd}, ${day} de ${mon}`;
}

export function formatMonthNameCapitalized(date: Date): string {
  const mon = FULL_MONTHS[date.getUTCMonth()] ?? 'dezembro';
  return mon.charAt(0).toUpperCase() + mon.slice(1);
}

export function getPantryCycleStatus(
  item: PantryItem,
  now: Date,
  alertDays: number
): PantryCycleStatus {
  const purchasedAt = new Date(item.lastPurchasedAt);
  const daysElapsed = Math.max(0, diffCalendarDays(purchasedAt, now));
  const daysRemaining = Math.max(0, item.cycleDays - daysElapsed);
  const progressRatio = Math.min(1, Math.max(0, daysRemaining / item.cycleDays));
  const estimatedRunOutDate = addDays(purchasedAt, item.cycleDays);
  const orderByDate = addDays(estimatedRunOutDate, -item.shippingLeadDays);
  const isUrgent = daysRemaining <= alertDays;

  return {
    daysElapsed,
    daysRemaining,
    progressRatio,
    isUrgent,
    estimatedRunOutDate,
    orderByDate,
  };
}

export function getCareDueStatus(
  record: CareRecord,
  now: Date,
  alertDays: number
): CareDueStatus {
  const due = new Date(record.nextDueAt);
  const daysUntilDue = diffCalendarDays(now, due);
  if (daysUntilDue < 0) {
    return { daysUntilDue, status: 'overdue' };
  }
  if (daysUntilDue <= alertDays) {
    return { daysUntilDue, status: 'due_soon' };
  }
  return { daysUntilDue, status: 'ok' };
}

export function getPetHealthBadge(
  petId: string,
  careRecords: CareRecord[],
  now: Date,
  alertDays: number
): { label: string; tone: 'warn' | 'ok' } {
  const petCare = careRecords
    .filter((r) => r.petId === petId)
    .map((r) => ({ record: r, due: getCareDueStatus(r, now, alertDays) }))
    .filter((x) => x.due.status !== 'ok')
    .sort((a, b) => a.due.daysUntilDue - b.due.daysUntilDue);

  const urgent = petCare[0];
  if (!urgent) {
    return { label: 'Tudo em dia', tone: 'ok' };
  }
  const shortTitle = urgent.record.title.includes('V5')
    ? 'V5'
    : urgent.record.title.split(' ')[0] ?? 'Cuidado';
  if (urgent.due.daysUntilDue <= 0) {
    return { label: `${shortTitle} vencida`, tone: 'warn' };
  }
  return { label: `${shortTitle} em ${urgent.due.daysUntilDue} dias`, tone: 'warn' };
}

export function buildUpcomingList(params: {
  pets: Pet[];
  careRecords: CareRecord[];
  pantryItems: PantryItem[];
  preferences: UserPreferences;
  selectedPetId: string | null;
  now: Date;
}): UpcomingItem[] {
  const { pets, careRecords, pantryItems, preferences, selectedPetId, now } = params;
  const petById = new Map(pets.map((p) => [p.id, p]));
  const items: UpcomingItem[] = [];

  for (const pantry of pantryItems) {
    if (selectedPetId && !pantry.sharedWithPetIds.includes(selectedPetId)) {
      continue;
    }
    const status = getPantryCycleStatus(pantry, now, preferences.pantryAlertDays);
    if (!status.isUrgent && !pantry.featured) {
      continue;
    }
    const petNames = pantry.sharedWithPetIds
      .map((id) => petById.get(id)?.name)
      .filter((name): name is string => Boolean(name));
    const ownerPrefix =
      petNames.length > 1 ? petNames.join(' e ') : (petNames[0] ?? 'Todos');

    items.push({
      id: `pantry:${pantry.id}`,
      kind: 'pantry',
      title: pantry.title,
      subtitle: `${ownerPrefix} · acaba ${formatShortWeekdayDate(status.estimatedRunOutDate)}`,
      daysRemaining: status.daysRemaining,
      urgency: status.daysRemaining <= preferences.pantryAlertDays ? 'urgent' : 'ok',
      estimatedCostBRL: pantry.estimatedCostBRL,
      petIds: pantry.sharedWithPetIds,
      sourceId: pantry.id,
    });
  }

  for (const care of careRecords) {
    if (selectedPetId && care.petId !== selectedPetId) {
      continue;
    }
    const due = getCareDueStatus(care, now, preferences.careAlertDays);
    if (due.daysUntilDue > 30) {
      continue;
    }
    const petName = petById.get(care.petId)?.name ?? 'Pet';
    const dueDate = new Date(care.nextDueAt);
    const subtitle =
      care.category === 'grooming'
        ? `Ciclo de ${care.cycleDays} dias · ${formatCareCostLabel(care)}`
        : `Vence ${formatShortWeekdayDate(dueDate)}${care.clinicName ? ` · ${care.clinicName}` : ''}`;

    items.push({
      id: `care:${care.id}`,
      kind: 'care',
      title: `${care.title} · ${petName}`,
      subtitle,
      daysRemaining: Math.max(0, due.daysUntilDue),
      urgency: due.status === 'ok' ? 'ok' : 'warn',
      estimatedCostBRL: care.estimatedCostBRL,
      petIds: [care.petId],
      sourceId: care.id,
      careCategory: care.category,
    });
  }

  return items.sort((a, b) => a.daysRemaining - b.daysRemaining).slice(0, 5);
}

export function calculateMonthlySpend(params: {
  pets: Pet[];
  careRecords: CareRecord[];
  pantryItems: PantryItem[];
  selectedPetId: string | null;
}): MonthlySpendSummary {
  const { pets, careRecords, pantryItems, selectedPetId } = params;
  const selectedPet = selectedPetId ? pets.find((p) => p.id === selectedPetId) : undefined;

  let foodBRL = 0;
  for (const item of pantryItems) {
    if (selectedPetId && !item.sharedWithPetIds.includes(selectedPetId)) {
      continue;
    }
    const monthlyNormalized = (item.estimatedCostBRL / item.cycleDays) * 30;
    const shareDivisor = selectedPetId ? Math.max(1, item.sharedWithPetIds.length) : 1;
    foodBRL += monthlyNormalized / shareDivisor;
  }

  let healthBRL = 0;
  for (const record of careRecords) {
    if (selectedPetId && record.petId !== selectedPetId) {
      continue;
    }
    healthBRL += (record.estimatedCostBRL / record.cycleDays) * 30;
  }

  const roundedFood = Math.round(foodBRL);
  const roundedHealth = Math.round(healthBRL);
  const totalBRL = roundedFood + roundedHealth;

  const foodRatio = totalBRL > 0 ? roundedFood / totalBRL : 0.5;
  const healthRatio = totalBRL > 0 ? roundedHealth / totalBRL : 0.5;

  return {
    totalBRL,
    foodBRL: roundedFood,
    healthBRL: roundedHealth,
    foodRatio,
    healthRatio,
    scopeLabel: selectedPet
      ? `Estimativa do mês · ${selectedPet.name}`
      : 'Estimativa do mês · todos os pets',
  };
}
