import { Participation } from '../src/types';
import { calcStats, getLevel } from '../src/utils/stats';

const item = (wasteType: Participation['wasteType'], weightKg: number): Participation => ({
  id: `${wasteType}-${weightKg}`,
  pointId: '1',
  pointName: 'Тест',
  wasteType,
  weightKg,
  photoUri: null,
  createdAt: '2026-12-01T10:00:00.000Z',
});

describe('stats — эко-профиль', () => {
  it('для пустой истории возвращает нули и уровень «Новичок»', () => {
    const s = calcStats([]);
    expect(s.totalKg).toBe(0);
    expect(s.ecoScore).toBe(0);
    expect(s.level).toContain('Новичок');
  });

  it('считает килограммы и эко-баллы по типам отходов', () => {
    // пластик 10 б/кг, стекло 5 б/кг, батарейки 25 б/кг
    const s = calcStats([item('plastic', 2), item('glass', 4), item('batteries', 1)]);
    expect(s.totalKg).toBe(7);
    expect(s.ecoScore).toBe(20 + 20 + 25);
    expect(s.byType.glass).toBe(4);
    expect(s.totalReports).toBe(3);
  });

  it('определяет уровень по количеству баллов', () => {
    expect(getLevel(49)).toContain('Новичок');
    expect(getLevel(50)).toContain('волонтёр');
    expect(getLevel(200)).toContain('активист');
    expect(getLevel(500)).toContain('герой');
  });
});
