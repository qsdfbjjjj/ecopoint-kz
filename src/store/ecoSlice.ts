import { createAsyncThunk, createSelector, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ApiError, ecoApi } from '../services/api';
import {
  EcoEvent,
  EcoPoint,
  LoadStatus,
  Participation,
  PersistedEcoData,
  WasteFilter,
} from '../types';

export interface EcoState {
  points: EcoPoint[];
  events: EcoEvent[];
  status: LoadStatus;
  error: string | null;
  filter: WasteFilter;
  search: string;
  registeredEventIds: string[];
  history: Participation[];
}

export const initialState: EcoState = {
  points: [],
  events: [],
  status: 'idle',
  error: null,
  filter: 'all',
  search: '',
  registeredEventIds: [],
  history: [],
};

/** Загрузка пунктов приёма и мероприятий из REST API */
export const fetchEcoData = createAsyncThunk<
  { points: EcoPoint[]; events: EcoEvent[] },
  void,
  { rejectValue: string }
>('eco/fetchEcoData', async (_, { rejectWithValue }) => {
  try {
    const [points, events] = await Promise.all([ecoApi.getPoints(), ecoApi.getEvents()]);
    return { points, events };
  } catch (e: unknown) {
    const message = e instanceof ApiError ? e.message : 'Не удалось загрузить данные';
    return rejectWithValue(message);
  }
});

const ecoSlice = createSlice({
  name: 'eco',
  initialState,
  reducers: {
    setFilter(state, action: PayloadAction<WasteFilter>) {
      state.filter = action.payload;
    },
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    /** Запись на эко-акцию / отмена записи */
    toggleEventRegistration(state, action: PayloadAction<string>) {
      const id = action.payload;
      state.registeredEventIds = state.registeredEventIds.includes(id)
        ? state.registeredEventIds.filter((x) => x !== id)
        : [...state.registeredEventIds, id];
    },
    addParticipation(state, action: PayloadAction<Participation>) {
      state.history.unshift(action.payload);
    },
    removeParticipation(state, action: PayloadAction<string>) {
      state.history = state.history.filter((h) => h.id !== action.payload);
    },
    clearHistory(state) {
      state.history = [];
    },
    /** Восстановление данных из AsyncStorage при запуске */
    hydrate(state, action: PayloadAction<PersistedEcoData>) {
      state.registeredEventIds = action.payload.registeredEventIds;
      state.history = action.payload.history;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEcoData.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchEcoData.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.points = action.payload.points;
        state.events = action.payload.events;
      })
      .addCase(fetchEcoData.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Неизвестная ошибка';
      });
  },
});

export const {
  setFilter,
  setSearch,
  toggleEventRegistration,
  addParticipation,
  removeParticipation,
  clearHistory,
  hydrate,
} = ecoSlice.actions;

export default ecoSlice.reducer;

// ---------- Селекторы ----------

type WithEco = { eco: EcoState };

export const selectEco = (s: WithEco): EcoState => s.eco;
const selectPoints = (s: WithEco): EcoPoint[] => s.eco.points;
const selectFilter = (s: WithEco): WasteFilter => s.eco.filter;
const selectSearch = (s: WithEco): string => s.eco.search;

/** Пункты, отфильтрованные по типу отходов и строке поиска */
export const selectFilteredPoints = createSelector(
  [selectPoints, selectFilter, selectSearch],
  (points, filter, search) => {
    const q = search.trim().toLowerCase();
    return points.filter(
      (p) =>
        (filter === 'all' || p.wasteTypes.includes(filter)) &&
        (q === '' || p.name.toLowerCase().includes(q) || p.address.toLowerCase().includes(q)),
    );
  },
);

export const selectPointById = (s: WithEco, id: string): EcoPoint | undefined =>
  s.eco.points.find((p) => p.id === id);

export const selectEventsByPoint = (s: WithEco, pointId: string): EcoEvent[] =>
  s.eco.events.filter((e) => e.pointId === pointId);
