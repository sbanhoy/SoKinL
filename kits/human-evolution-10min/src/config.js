// Composition constants — CONTRACTS.md §4: Longform 1920x1080 @30fps, 18000 frames.
export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export const LONGFORM_FRAMES = 18000; // 600.0 s exactly
export const DEMO_FRAMES = 600; // Milestone 1 look-dev demo: 20 s

export const DATA_DIR = 'data';
export const DEMO_COMPOSITION = 'Demo';
export const LONGFORM_COMPOSITION = 'Longform';

// How long the "Wikimedia Commons" source credit stays on screen after a new image (6 s, brief §4.1).
export const SOURCE_LINE_FRAMES = 6 * FPS;

// Chapter card duration specified by CONTRACTS.md §2.4 (42 frames = 1.4 s).
export const CHAPTER_CARD_FRAMES = 42;
