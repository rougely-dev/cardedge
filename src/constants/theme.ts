export const colors = {
  bg: '#0A0C10',
  bgElevated: '#12161D',
  surface: '#161B23',
  surfaceAlt: '#1D2430',
  border: '#242C38',
  borderStrong: '#313B4A',
  text: '#F2F5F9',
  textMuted: '#8B97A8',
  textFaint: '#5C6878',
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
