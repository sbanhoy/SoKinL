export type ThemeStyle = 'ink-press' | 'studio-dark' | 'signal-light';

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
  badge: string;
  shadow: string;
}

export interface TypographyScale {
  heroTitle: number;
  sectionTitle: number;
  cardTitle: number;
  metricValue: number;
  metricLabel: number;
  body: number;
  badge: number;
  caption: number;
}

export const TYPOGRAPHY_9X16: TypographyScale = {
  heroTitle: 64,
  sectionTitle: 48,
  cardTitle: 36,
  metricValue: 80,
  metricLabel: 28,
  body: 32,
  badge: 24,
  caption: 26,
};

export const TYPOGRAPHY_16X9: TypographyScale = {
  heroTitle: 56,
  sectionTitle: 40,
  cardTitle: 28,
  metricValue: 68,
  metricLabel: 22,
  body: 24,
  badge: 18,
  caption: 20,
};

export const STYLES: Record<ThemeStyle, StyleColors> = {
  'ink-press': {
    name: 'Ink Press',
    bg: '#f2eee6',
    surface: '#ffffff',
    surfaceSubtle: '#e8e3d8',
    border: '#d8d2c4',
    text: '#13110f',
    textMuted: '#65635f',
    accent: '#955905',
    accentGlow: 'rgba(149, 89, 5, 0.25)',
    grid: 'rgba(19, 17, 15, 0.05)',
    badge: '#ae6700',
    shadow: 'rgba(19, 17, 15, 0.15)',
  },
  'studio-dark': {
    name: 'Studio Dark',
    bg: '#0b0f17',
    surface: '#151d2a',
    surfaceSubtle: '#1e293b',
    border: '#334155',
    text: '#f8fafc',
    textMuted: '#94a3b8',
    accent: '#00ffcc',
    accentGlow: 'rgba(0, 255, 204, 0.45)',
    grid: 'rgba(56, 189, 248, 0.08)',
    badge: '#38bdf8',
    shadow: 'rgba(0, 0, 0, 0.85)',
  },
  'signal-light': {
    name: 'Signal Light',
    bg: '#f8fafc',
    surface: '#ffffff',
    surfaceSubtle: '#f1f5f9',
    border: '#e2e8f0',
    text: '#0f172a',
    textMuted: '#64748b',
    accent: '#ff7a1a',
    accentGlow: 'rgba(255, 122, 26, 0.35)',
    grid: 'rgba(15, 23, 42, 0.04)',
    badge: '#ea580c',
    shadow: 'rgba(15, 23, 42, 0.12)',
  },
};
