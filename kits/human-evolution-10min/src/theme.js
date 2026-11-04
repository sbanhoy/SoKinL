// Design tokens — Discovery documentary look (brief.md §4.1).
// Single source of truth for colour / type / grade so every scene stays in one visual language.
export const COLORS = {
  bg: '#0B0E0F',
  bgDeep: '#070908',
  ink: '#EDE6D6',
  amber: '#C9A227',
  moss: '#2F4547',
  accent: '#FFC21A', // brand accent: watermark + karaoke active word ONLY
  line: 'rgba(237, 230, 214, 0.22)',
  lineSoft: 'rgba(237, 230, 214, 0.10)',
  inkMuted: 'rgba(237, 230, 214, 0.62)',
  inkDim: 'rgba(237, 230, 214, 0.40)',
  inkFaint: 'rgba(237, 230, 214, 0.16)',
  shadow: 'rgba(0, 0, 0, 0.72)',
  scrimTop: 'rgba(7, 9, 8, 0.66)',
  scrimBottom: 'rgba(7, 9, 8, 0.78)',
};

export const FONTS = {
  serif: '"Playfair Display", "Cormorant Garamond", Georgia, serif',
  serifAlt: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
  sans: '"Be Vietnam Pro", "Helvetica Neue", Arial, sans-serif',
  caps: '"Oswald", "Be Vietnam Pro", "Helvetica Neue", sans-serif',
};

export const TYPE = {
  chapterNumber: 430,
  chapterTitle: 104,
  chapterEyebrow: 22,
  chapterMeta: 22,
  titleMega: 214,
  titleHero: 128,
  titleSub: 30,
  label: 25,
  labelSmall: 19,
  caption: 33,
  karaoke: 46,
  credit: 26,
  creditSmall: 20,
};

export const LAYOUT = {
  safeX: 96,
  safeTop: 62,
  watermarkBottom: 46,
  watermarkRight: 58,
  sourceBottom: 48,
  karaokeBottom: 116,
  karaokeMaxWidth: 1340,
};

// cubic-bezier control points (used through Easing.bezier in components)
export const EASE = {
  out: [0.16, 1, 0.3, 1],
  inOut: [0.45, 0, 0.55, 1],
  soft: [0.33, 1, 0.68, 1],
  linear: [0, 0, 1, 1],
};

// Grade cinema: saturation down, warm highlights, teal shadows, soft contrast.
// Applied as a single CSS filter on the <Img> (cheap, GPU composited) + two blend layers.
export const GRADE = {
  cssFilter: 'saturate(0.82) contrast(1.07) brightness(0.96) sepia(0.05)',
  warm: 'rgba(201, 162, 39, 0.12)',
  teal: 'rgba(47, 69, 71, 0.20)',
  grainOpacity: 0.075,
  vignetteOpacity: 0.72,
  dustOpacity: 0.10,
  grainTiles: 6,
};
