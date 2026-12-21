import { EcoPoint } from '../src/types';
import { distanceKm, findNearest, formatDistance, sortByDistance } from '../src/utils/geo';

const base: Omit<EcoPoint, 'id' | 'name' | 'latitude' | 'longitude'> = {
  city: 'Алматы',
  address: 'ул. Тестовая',
  wasteTypes: ['plastic'],
  workingHours: '09:00–18:00',
  phone: '+7 700 000 00 00',
  rating: 4,
};

const points: EcoPoint[] = [
  { ...base, id: 'far', name: 'Дальний', latitude: 43.33, longitude: 76.96 },
  { ...base, id: 'near', name: 'Ближний', latitude: 43.239, longitude: 76.889 },
  { ...base, id: 'mid', name: 'Средний', latitude: 43.22, longitude: 76.93 },
];

const user = { latitude: 43.238, longitude: 76.889 };

describe('geo — расчёт расстояний (GPS)', () => {
  it('расстояние от точки до самой себя равно нулю', () => {
    expect(distanceKm(user, user)).toBe(0);
  });

  it('корректно считает расстояние Алматы — Астана (~970 км)', () => {
    const almaty = { latitude: 43.2389, longitude: 76.8897 };
    const astana = { latitude: 51.1694, longitude: 71.4491 };
    const d = distanceKm(almaty, astana);
    expect(d).toBeGreaterThan(950);
    expect(d).toBeLessThan(990);
  });

  it('сортирует пункты по удалённости и находит ближайший', () => {
    expect(sortByDistance(points, user).map((p) => p.id)).toEqual(['near', 'mid', 'far']);
    expect(findNearest(points, user)?.id).toBe('near');
  });

  it('без координат пользователя порядок не меняется', () => {
    expect(sortByDistance(points, null).map((p) => p.id)).toEqual(['far', 'near', 'mid']);
  });

  it('форматирует расстояние в метрах и километрах', () => {
    expect(formatDistance(0.35)).toBe('350 м');
    expect(formatDistance(2.345)).toBe('2.3 км');
  });
});
