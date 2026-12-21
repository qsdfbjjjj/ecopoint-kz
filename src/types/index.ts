// Модели предметной области EcoPoint KZ

export type WasteType = 'plastic' | 'glass' | 'paper' | 'metal' | 'batteries';

export type WasteFilter = WasteType | 'all';

/** Пункт приёма вторсырья (ответ REST API /points) */
export interface EcoPoint {
  id: string;
  name: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  wasteTypes: WasteType[];
  workingHours: string;
  phone: string;
  rating: number;
}

/** Эко-мероприятие (ответ REST API /events) */
export interface EcoEvent {
  id: string;
  title: string;
  date: string; // ISO 8601
  pointId: string;
  wasteType: WasteType;
  description: string;
}

/** Запись о сдаче вторсырья (фотоотчёт), хранится локально */
export interface Participation {
  id: string;
  pointId: string;
  pointName: string;
  wasteType: WasteType;
  weightKg: number;
  photoUri: string | null;
  createdAt: string; // ISO 8601
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

/** Данные, сохраняемые в AsyncStorage */
export interface PersistedEcoData {
  registeredEventIds: string[];
  history: Participation[];
}

// ---------- Типизация навигации ----------

import type { NavigatorScreenParams } from '@react-navigation/native';

export type TabParamList = {
  Catalog: undefined;
  MyActions: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  PointDetails: { pointId: string; distanceKm?: number };
};
