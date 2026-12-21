export const colors = {
  bg: '#07080A',
  bgElevated: '#101317',
  surface: '#15181D',
  surfaceAlt: '#1C2026',
  border: '#282D35',
  borderStrong: '#3A414C',
  text: '#F2F4F8',
  textMuted: '#98A1AE',
  textFaint: '#5D6673',
  accent: '#E01F26',
  accentSoft: '#2B0C0E',
  accentBorder: '#7B1116',
  silver: '#C9CFD8',
  silverSoft: '#7E8794',
  green: '#2FE07A',
  greenSoft: '#12351F',
  greenBorder: '#1E7A45',
  amber: '#F5B544',
  red: '#FF5B5B',
  blue: '#4C9BFF',
  purple: '#A77BFF',
  white: '#FFFFFF',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 26,
  pill: 999,
};

export const typography = {
  h1: { fontSize: 26, fontWeight: '800' as const, letterSpacing: -0.6 },
  h2: { fontSize: 20, fontWeight: '700' as const, letterSpacing: -0.4 },
  h3: { fontSize: 16, fontWeight: '700' as const },
  body: { fontSize: 14, fontWeight: '500' as const },
  small: { fontSize: 12, fontWeight: '600' as const },
  tiny: { fontSize: 10, fontWeight: '700' as const, letterSpacing: 0.6 },
};
