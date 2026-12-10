import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { addDays } from '@/domain/calculations';
import {
  type AppStateSnapshot,
  type CareCategory,
  type PantryCategory,
  type PetSpecies,
  type UserPreferences,
} from '@/domain/types';
import { createInitialSeed } from './seed';
import { localPawPlanRepository } from './storage';

export interface ToastState {
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}

interface PawPlanContextValue {
  state: AppStateSnapshot;
  isHydrated: boolean;
  now: Date;
  toast: ToastState | null;
  dismissToast: () => void;
  addPet: (input: { name: string; species: PetSpecies; weightKg: number }) => void;
  addCareRecord: (input: {
    petId: string;
    category: CareCategory;
    title: string;
    cycleDays: number;
    estimatedCostBRL: number;
    coveredByHealthPlan?: boolean;
  }) => void;
  markCareDone: (careId: string) => void;
  addPantryItem: (input: {
    title: string;
    category: PantryCategory;
    cycleDays: number;
    estimatedCostBRL: number;
    sharedWithPetIds: string[];
  }) => void;
  markPantryPurchased: (itemId: string) => void;
  updatePreferences: (prefs: UserPreferences) => void;
}

const PawPlanContext = createContext<PawPlanContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function PawPlanProvider({ children }: { children: React.ReactNode }) {
  const [now] = useState<Date>(() => new Date());
  const [state, setState] = useState<AppStateSnapshot>(() => createInitialSeed(now));
  const [isHydrated, setIsHydrated] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    localPawPlanRepository.load().then((loaded) => {
      if (active) {
        setState(loaded);
        setIsHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback((next: AppStateSnapshot) => {
    setState(next);
    void localPawPlanRepository.save(next);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (nextToast: ToastState) => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      setToast(nextToast);
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 5000);
    },
    []
  );

  const addPet = useCallback(
    (input: { name: string; species: PetSpecies; weightKg: number }) => {
      const next: AppStateSnapshot = {
        ...state,
        pets: [
          ...state.pets,
          {
            id: makeId('pet'),
            name: input.name.trim(),
            species: input.species,
            weightKg: input.weightKg,
          },
        ],
      };
      persist(next);
      showToast({ message: `${input.name.trim()} adicionado à família.` });
    },
    [state, persist, showToast]
  );

  const addCareRecord = useCallback(
    (input: {
      petId: string;
      category: CareCategory;
      title: string;
      cycleDays: number;
      estimatedCostBRL: number;
      coveredByHealthPlan?: boolean;
    }) => {
      const current = new Date();
      const next: AppStateSnapshot = {
        ...state,
        careRecords: [
          ...state.careRecords,
          {
            id: makeId('care'),
            petId: input.petId,
            category: input.category,
            title: input.title.trim(),
            lastDoneAt: current.toISOString(),
            nextDueAt: addDays(current, input.cycleDays).toISOString(),
            cycleDays: input.cycleDays,
            clinicName: state.preferences.clinicName || undefined,
            estimatedCostBRL: input.estimatedCostBRL,
            coveredByHealthPlan: Boolean(input.coveredByHealthPlan),
          },
        ],
      };
      persist(next);
      showToast({ message: `Registro "${input.title.trim()}" salvo.` });
    },
    [state, persist, showToast]
  );

  const markCareDone = useCallback(
    (careId: string) => {
      const previousSnapshot = state;
      const target = state.careRecords.find((r) => r.id === careId);
      if (!target) {
        return;
      }
      const current = new Date();
      const next: AppStateSnapshot = {
        ...state,
        careRecords: state.careRecords.map((r) =>
          r.id === careId
            ? {
                ...r,
                lastDoneAt: current.toISOString(),
                nextDueAt: addDays(current, r.cycleDays).toISOString(),
              }
            : r
        ),
      };
      persist(next);
      showToast({
        message: `${target.title} marcada como feita.`,
        undoLabel: 'Desfazer',
        onUndo: () => {
          persist(previousSnapshot);
          dismissToast();
        },
      });
    },
    [state, persist, showToast, dismissToast]
  );

  const addPantryItem = useCallback(
    (input: {
      title: string;
      category: PantryCategory;
      cycleDays: number;
      estimatedCostBRL: number;
      sharedWithPetIds: string[];
    }) => {
      const current = new Date();
      const petIds =
        input.sharedWithPetIds.length > 0
          ? input.sharedWithPetIds
          : state.pets.map((p) => p.id);
      const next: AppStateSnapshot = {
        ...state,
        pantryItems: [
          ...state.pantryItems,
          {
            id: makeId('pantry'),
            title: input.title.trim(),
            category: input.category,
            sharedWithPetIds: petIds.length > 0 ? petIds : ['default'],
            lastPurchasedAt: current.toISOString(),
            cycleDays: input.cycleDays,
            shippingLeadDays: 2,
            estimatedCostBRL: input.estimatedCostBRL,
            featured: state.pantryItems.length === 0,
          },
        ],
      };
      persist(next);
      showToast({ message: `${input.title.trim()} adicionado à despensa.` });
    },
    [state, persist, showToast]
  );

  const markPantryPurchased = useCallback(
    (itemId: string) => {
      const previousSnapshot = state;
      const target = state.pantryItems.find((i) => i.id === itemId);
      if (!target) {
        return;
      }
      const current = new Date();
      const next: AppStateSnapshot = {
        ...state,
        pantryItems: state.pantryItems.map((item) =>
          item.id === itemId
            ? { ...item, lastPurchasedAt: current.toISOString() }
            : item
        ),
      };
      persist(next);
      showToast({
        message: `Ciclo de ${target.cycleDays} dias reiniciado.`,
        undoLabel: 'Desfazer',
        onUndo: () => {
          persist(previousSnapshot);
          dismissToast();
        },
      });
    },
    [state, persist, showToast, dismissToast]
  );

  const updatePreferences = useCallback(
    (prefs: UserPreferences) => {
      const next: AppStateSnapshot = {
        ...state,
        preferences: prefs,
      };
      persist(next);
      showToast({ message: 'Preferências salvas.' });
    },
    [state, persist, showToast]
  );

  const value = useMemo<PawPlanContextValue>(
    () => ({
      state,
      isHydrated,
      now,
      toast,
      dismissToast,
      addPet,
      addCareRecord,
      markCareDone,
      addPantryItem,
      markPantryPurchased,
      updatePreferences,
    }),
    [
      state,
      isHydrated,
      now,
      toast,
      dismissToast,
      addPet,
      addCareRecord,
      markCareDone,
      addPantryItem,
      markPantryPurchased,
      updatePreferences,
    ]
  );

  return <PawPlanContext.Provider value={value}>{children}</PawPlanContext.Provider>;
}

export function usePawPlan(): PawPlanContextValue {
  const ctx = useContext(PawPlanContext);
  if (!ctx) {
    throw new Error('usePawPlan must be used within a PawPlanProvider');
  }
  return ctx;
}
