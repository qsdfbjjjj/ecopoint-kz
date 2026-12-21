import reducer, {
  addParticipation,
  clearHistory,
  fetchEcoData,
  hydrate,
  initialState,
  selectFilteredPoints,
  setFilter,
  setSearch,
  toggleEventRegistration,
  EcoState,
} from '../src/store/ecoSlice';
import { EcoPoint, Participation } from '../src/types';

const point = (id: string, name: string, wasteTypes: EcoPoint['wasteTypes']): EcoPoint => ({
  id,
  name,
  city: 'Алматы',
  address: `ул. Тестовая, ${id}`,
  latitude: 43.2,
  longitude: 76.9,
  wasteTypes,
  workingHours: '09:00–18:00',
  phone: '+7 700 000 00 00',
  rating: 4.5,
});

const points: EcoPoint[] = [
  point('1', 'Пункт Пластик', ['plastic', 'paper']),
  point('2', 'Пункт Стекло', ['glass']),
  point('3', 'Универсальный', ['plastic', 'glass', 'metal']),
];

const withPoints = (patch: Partial<EcoState> = {}): { eco: EcoState } => ({
  eco: { ...initialState, points, ...patch },
});

describe('ecoSlice — редьюсеры', () => {
  it('устанавливает фильтр по типу отходов', () => {
    const state = reducer(initialState, setFilter('glass'));
    expect(state.filter).toBe('glass');
  });

  it('записывает на акцию и отменяет запись повторным вызовом', () => {
    let state = reducer(initialState, toggleEventRegistration('e1'));
    expect(state.registeredEventIds).toEqual(['e1']);
    state = reducer(state, toggleEventRegistration('e1'));
    expect(state.registeredEventIds).toEqual([]);
  });

  it('добавляет фотоотчёт в начало истории и очищает историю', () => {
    const item: Participation = {
      id: 'p1',
      pointId: '1',
      pointName: 'Пункт Пластик',
      wasteType: 'plastic',
      weightKg: 2,
      photoUri: null,
      createdAt: '2026-12-01T10:00:00.000Z',
    };
    let state = reducer(initialState, addParticipation(item));
    state = reducer(state, addParticipation({ ...item, id: 'p2' }));
    expect(state.history.map((h) => h.id)).toEqual(['p2', 'p1']);
    state = reducer(state, clearHistory());
    expect(state.history).toHaveLength(0);
  });

  it('восстанавливает данные из AsyncStorage (hydrate)', () => {
    const state = reducer(initialState, hydrate({ registeredEventIds: ['e5'], history: [] }));
    expect(state.registeredEventIds).toEqual(['e5']);
  });

  it('обрабатывает состояния загрузки и ошибки сети', () => {
    let state = reducer(initialState, { type: fetchEcoData.pending.type });
    expect(state.status).toBe('loading');
    state = reducer(state, { type: fetchEcoData.rejected.type, payload: 'Нет сети' });
    expect(state.status).toBe('failed');
    expect(state.error).toBe('Нет сети');
    state = reducer(state, {
      type: fetchEcoData.fulfilled.type,
      payload: { points, events: [] },
    });
    expect(state.status).toBe('succeeded');
    expect(state.points).toHaveLength(3);
  });
});

describe('ecoSlice — селектор фильтрации', () => {
  it('возвращает все пункты при фильтре «Все»', () => {
    expect(selectFilteredPoints(withPoints())).toHaveLength(3);
  });

  it('фильтрует пункты по типу отходов', () => {
    const result = selectFilteredPoints(withPoints({ filter: 'glass' }));
    expect(result.map((p) => p.id)).toEqual(['2', '3']);
  });

  it('учитывает строку поиска вместе с фильтром', () => {
    const state = withPoints({ filter: 'plastic' });
    const searched = { eco: reducer(state.eco, setSearch('универс')) };
    expect(selectFilteredPoints(searched).map((p) => p.id)).toEqual(['3']);
  });
});
