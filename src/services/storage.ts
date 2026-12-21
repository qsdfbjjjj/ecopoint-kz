import AsyncStorage from '@react-native-async-storage/async-storage';
import { PersistedEcoData } from '../types';

const KEYS = {
  eco: '@ecopoint/eco-data',
  theme: '@ecopoint/theme',
} as const;

export type ThemeMode = 'light' | 'dark';

const EMPTY: PersistedEcoData = { registeredEventIds: [], history: [] };

export const storage = {
  async loadEcoData(): Promise<PersistedEcoData> {
    try {
      const raw = await AsyncStorage.getItem(KEYS.eco);
      if (!raw) return EMPTY;
      const parsed = JSON.parse(raw) as Partial<PersistedEcoData>;
      return {
        registeredEventIds: parsed.registeredEventIds ?? [],
        history: parsed.history ?? [],
      };
    } catch {
      return EMPTY;
    }
  },

  async saveEcoData(data: PersistedEcoData): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.eco, JSON.stringify(data));
    } catch {
      // Ошибка записи не должна ронять приложение
    }
  },

  async loadTheme(): Promise<ThemeMode | null> {
    const value = await AsyncStorage.getItem(KEYS.theme);
    return value === 'light' || value === 'dark' ? value : null;
  },

  async saveTheme(mode: ThemeMode): Promise<void> {
    await AsyncStorage.setItem(KEYS.theme, mode);
  },
};
