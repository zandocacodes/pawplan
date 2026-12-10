import { z } from 'zod';

export const PetSpeciesSchema = z.enum(['cat', 'dog', 'other']);
export type PetSpecies = z.infer<typeof PetSpeciesSchema>;

export const StoreIdSchema = z.enum(['petlove', 'cobasi', 'petz', 'mercadolivre']);
export type StoreId = z.infer<typeof StoreIdSchema>;

export const CareCategorySchema = z.enum(['vaccine', 'checkup', 'grooming']);
export type CareCategory = z.infer<typeof CareCategorySchema>;

export const PantryCategorySchema = z.enum(['food', 'pouch', 'litter', 'other']);
export type PantryCategory = z.infer<typeof PantryCategorySchema>;

export const PetSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(40),
  species: PetSpeciesSchema,
  weightKg: z.number().positive().max(150),
});
export type Pet = z.infer<typeof PetSchema>;

export const CareRecordSchema = z.object({
  id: z.string().min(1),
  petId: z.string().min(1),
  category: CareCategorySchema,
  title: z.string().trim().min(1).max(80),
  lastDoneAt: z.string().datetime(),
  nextDueAt: z.string().datetime(),
  cycleDays: z.number().int().positive().max(730),
  clinicName: z.string().trim().max(80).optional(),
  estimatedCostBRL: z.number().nonnegative().max(10000),
  coveredByHealthPlan: z.boolean().default(false),
  notes: z.string().trim().max(160).optional(),
});
export type CareRecord = z.infer<typeof CareRecordSchema>;

export const PantryItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(80),
  subtitle: z.string().trim().max(60).optional(),
  category: PantryCategorySchema,
  sharedWithPetIds: z.array(z.string().min(1)).min(1),
  lastPurchasedAt: z.string().datetime(),
  cycleDays: z.number().int().positive().max(365),
  shippingLeadDays: z.number().int().nonnegative().max(30).default(2),
  estimatedCostBRL: z.number().nonnegative().max(10000),
  featured: z.boolean().default(false),
});
export type PantryItem = z.infer<typeof PantryItemSchema>;

export const UserPreferencesSchema = z.object({
  defaultStore: StoreIdSchema,
  clinicName: z.string().trim().max(80),
  clinicWhatsApp: z.string().trim().max(24),
  clinicRating: z.number().min(0).max(5).optional(),
  pantryAlertDays: z.number().int().min(1).max(30),
  careAlertDays: z.number().int().min(1).max(60),
});
export type UserPreferences = z.infer<typeof UserPreferencesSchema>;

export const AppStateSnapshotSchema = z.object({
  version: z.literal(1),
  pets: z.array(PetSchema),
  careRecords: z.array(CareRecordSchema),
  pantryItems: z.array(PantryItemSchema),
  preferences: UserPreferencesSchema,
});
export type AppStateSnapshot = z.infer<typeof AppStateSnapshotSchema>;

export interface PantryCycleStatus {
  daysElapsed: number;
  daysRemaining: number;
  progressRatio: number;
  isUrgent: boolean;
  estimatedRunOutDate: Date;
  orderByDate: Date;
}

export interface CareDueStatus {
  daysUntilDue: number;
  status: 'overdue' | 'due_soon' | 'ok';
}

export interface UpcomingItem {
  id: string;
  kind: 'pantry' | 'care';
  title: string;
  subtitle: string;
  daysRemaining: number;
  urgency: 'urgent' | 'warn' | 'ok';
  estimatedCostBRL: number;
  petIds: string[];
  sourceId: string;
  careCategory?: CareCategory;
}

export interface MonthlySpendSummary {
  totalBRL: number;
  foodBRL: number;
  healthBRL: number;
  foodRatio: number;
  healthRatio: number;
  scopeLabel: string;
}

export const STORE_LABELS: Record<StoreId, string> = {
  petlove: 'Petlove',
  cobasi: 'Cobasi',
  petz: 'Petz',
  mercadolivre: 'M. Livre',
};

export const STORE_FULL_NAMES: Record<StoreId, string> = {
  petlove: 'Petlove',
  cobasi: 'Cobasi',
  petz: 'Petz',
  mercadolivre: 'Mercado Livre',
};

export const SPECIES_LABELS: Record<PetSpecies, string> = {
  cat: 'Gato',
  dog: 'Cão',
  other: 'Pet',
};
