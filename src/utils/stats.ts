import { Participation, WasteType } from '../types';
import { POINTS_PER_KG, WASTE_TYPES } from './waste';

export interface EcoStats {
  totalKg: number;
  totalReports: number;
  ecoScore: number;
  byType: Record<WasteType, number>;
  level: string;
}

export const getLevel = (score: number): string => {
  if (score >= 500) return 'Эко-герой 🌍';
  if (score >= 200) return 'Эко-активист 🌳';
  if (score >= 50) return 'Эко-волонтёр 🌿';
  return 'Новичок 🌱';
};

/** Подсчёт статистики профиля по истории сдачи вторсырья */
export const calcStats = (history: Participation[]): EcoStats => {
  const byType = WASTE_TYPES.reduce(
    (acc, t) => ({ ...acc, [t]: 0 }),
    {} as Record<WasteType, number>,
  );
  let totalKg = 0;
  let ecoScore = 0;
  history.forEach((item) => {
    byType[item.wasteType] += item.weightKg;
    totalKg += item.weightKg;
    ecoScore += item.weightKg * POINTS_PER_KG[item.wasteType];
  });
  const roundedScore = Math.round(ecoScore);
  return {
    totalKg: Math.round(totalKg * 10) / 10,
    totalReports: history.length,
    ecoScore: roundedScore,
    byType,
    level: getLevel(roundedScore),
  };
};
