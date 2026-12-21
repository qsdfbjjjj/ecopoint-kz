export interface Palette {
  background: string;
  card: string;
  text: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  border: string;
  danger: string;
  onPrimary: string;
}

export const lightPalette: Palette = {
  background: '#F3F7F2',
  card: '#FFFFFF',
  text: '#1B2A1E',
  textMuted: '#6B7B6E',
  primary: '#2E8B57',
  primarySoft: '#DFF1E6',
  border: '#E1E8E2',
  danger: '#D64545',
  onPrimary: '#FFFFFF',
};

export const darkPalette: Palette = {
  background: '#0F1712',
  card: '#1A251E',
  text: '#E8F1EA',
  textMuted: '#93A597',
  primary: '#4CC383',
  primarySoft: '#1F3A2A',
  border: '#2A3A2F',
  danger: '#FF6B6B',
  onPrimary: '#0F1712',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const radius = { sm: 8, md: 14, lg: 20, pill: 999 } as const;
