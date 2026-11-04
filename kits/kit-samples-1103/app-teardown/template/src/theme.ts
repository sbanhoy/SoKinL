export type ThemeStyle = 'lab-steel' | 'studio-warm' | 'neon-teardown';

export interface StyleColors {
  name: string;
  bg: string;
  surface: string;
  surfaceSubtle: string;
  border: string;
  text: string;
  textMuted: string;
  accent: string;
  accentGlow: string;
  grid: string;
  hudColor: string;
  shadow: string;
}

export interface TypographyScale {
  title: number;
  specValue: number;
  specLabel: number;
  body: number;
  caption: number;
  kicker: number;
  badge: number;
}

export const TYPOGRAPHY: TypographyScale = {
  title: 72,
  specValue: 84,
  specLabel: 32,
  body: 36,
  caption: 28,
  kicker: 26,
  badge: 24,
};

export const STYLES: Record<ThemeStyle, StyleColors> = {
  'lab-steel': {
    name: 'Lab Steel',
    bg: '#0e1318',
    surface: '#151e28',
    surfaceSubtle: '#1f2c3b',
    border: '#33485e',
    text: '#ffffff',
    textMuted: '#cbd5e1',
    accent: '#38bdf8',
    accentGlow: 'rgba(56, 189, 248, 0.65)',
    grid: 'rgba(56, 189, 248, 0.05)',
    hudColor: '#38bdf8',
    shadow: 'rgba(0, 0, 0, 0.8)',
  },
  'studio-warm': {
    name: 'Studio Warm',
    bg: '#f6f3ed',
    surface: '#ffffff',
    surfaceSubtle: '#eae4d7',
    border: '#d5cdc1',
    text: '#1c1917',
    textMuted: '#44403c',
    accent: '#ea580c',
    accentGlow: 'rgba(234, 88, 12, 0.35)',
    grid: 'rgba(28, 25, 23, 0.04)',
    hudColor: '#b45309',
    shadow: 'rgba(41, 37, 36, 0.15)',
  },
  'neon-teardown': {
    name: 'Neon Teardown',
    bg: '#09090d',
    surface: '#12121a',
    surfaceSubtle: '#1c1b29',
    border: '#383363',
    text: '#ffffff',
    textMuted: '#c7d2fe',
    accent: '#00f5d4',
    accentGlow: 'rgba(0, 245, 212, 0.65)',
    grid: 'rgba(247, 37, 133, 0.06)',
    hudColor: '#00f5d4',
    shadow: 'rgba(0, 0, 0, 0.85)',
  },
};

export interface Theme extends StyleColors {
  typography: TypographyScale;
  style: ThemeStyle;
}

export const getTheme = (style?: string): Theme => {
  const chosenStyle: ThemeStyle =
    style && style in STYLES ? (style as ThemeStyle) : 'lab-steel';
  const colors = STYLES[chosenStyle];
  return {
    ...colors,
    typography: TYPOGRAPHY,
    style: chosenStyle,
  };
};
