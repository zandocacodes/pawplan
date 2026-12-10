import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppStateSnapshotSchema, type AppStateSnapshot } from '@/domain/types';
import { createInitialSeed } from './seed';

const STORAGE_KEY = 'pawplan:snapshot:v1';

export interface PawPlanRepository {
  load(): Promise<AppStateSnapshot>;
  save(snapshot: AppStateSnapshot): Promise<void>;
  reset(): Promise<AppStateSnapshot>;
}

export const localPawPlanRepository: PawPlanRepository = {
  async load(): Promise<AppStateSnapshot> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createInitialSeed();
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      const parsed: unknown = JSON.parse(raw);
      const validated = AppStateSnapshotSchema.safeParse(parsed);
      if (!validated.success) {
        const seed = createInitialSeed();
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      return validated.data;
    } catch {
      return createInitialSeed();
    }
  },

  async save(snapshot: AppStateSnapshot): Promise<void> {
    const validated = AppStateSnapshotSchema.safeParse(snapshot);
    if (!validated.success) {
      return;
    }
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(validated.data));
    } catch {
      // Persistence errors should not crash the UI session
    }
  },

  async reset(): Promise<AppStateSnapshot> {
    const seed = createInitialSeed();
    await this.save(seed);
    return seed;
  },
};
