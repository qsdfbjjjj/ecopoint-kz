import { WasteFilter, WasteType } from '../types';

export const WASTE_TYPES: WasteType[] = ['plastic', 'glass', 'paper', 'metal', 'batteries'];

export const WASTE_FILTERS: WasteFilter[] = ['all', ...WASTE_TYPES];

export const WASTE_LABELS: Record<WasteFilter, string> = {
  all: 'Все',
  plastic: 'Пластик',
  glass: 'Стекло',
  paper: 'Бумага',
  metal: 'Металл',
  batteries: 'Батарейки',
};

export const WASTE_ICONS: Record<WasteFilter, string> = {
  all: '♻️',
  plastic: '🧴',
  glass: '🍾',
  paper: '📦',
  metal: '🥫',
  batteries: '🔋',
};

export const WASTE_COLORS: Record<WasteType, string> = {
  plastic: '#2D9CDB',
  glass: '#27AE60',
  paper: '#C08A3E',
  metal: '#7F8C8D',
  batteries: '#E67E22',
};

/** Эко-баллы за 1 кг вторсырья по типу отходов */
export const POINTS_PER_KG: Record<WasteType, number> = {
  plastic: 10,
  glass: 5,
  paper: 4,
  metal: 8,
  batteries: 25,
};
