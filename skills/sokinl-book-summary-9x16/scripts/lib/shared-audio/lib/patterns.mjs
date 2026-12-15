// Pattern table: one bar = 16 steps (4/4, step = 16th). Each voice lists the steps it plays.
// `bass` entries are [step, lengthInSteps, octaveShift]. `duck` is how hard the kick pumps bass/pad (0..1).
export const VOICES = ['kick', 'clap', 'hat', 'openhat', 'bass', 'pad', 'pluck'];

const even = [0, 2, 4, 6, 8, 10, 12, 14];
const all16 = Array.from({ length: 16 }, (_, i) => i);

export const PATTERNS = {
  // soft kick on 1 & 3, light off-beat hats, warm pad, sine bass: explainer / reading
  calm: {
    voices: ['kick', 'hat', 'bass', 'pad'], duck: 0.25, soft: true,
    steps: { kick: [0, 8], clap: [], hat: [2, 6, 10, 14], openhat: [14], pluck: [0, 6, 10],
      bass: [[0, 7, 0], [8, 7, 0]] },
  },
  // four-on-the-floor, off-beat bass, clap on 2 & 4: motion body
  pulse: {
    voices: ['kick', 'clap', 'hat', 'openhat', 'bass', 'pad', 'pluck'], duck: 0.6, soft: false,
    steps: { kick: [0, 4, 8, 12], clap: [4, 12], hat: all16.filter((s) => s % 2 === 1), openhat: [2, 6, 10, 14], pluck: [0, 3, 6, 10, 12],
      bass: [[2, 2, 0], [6, 2, 0], [10, 2, 0], [14, 2, 0]] },
  },
  // busier hats, rolling bass: builds
  drive: {
    voices: ['kick', 'clap', 'hat', 'openhat', 'bass', 'pad'], duck: 0.55, soft: false,
    steps: { kick: [0, 4, 8, 12], clap: [4, 12], hat: all16, openhat: [14], pluck: [0, 3, 6, 10, 12],
      bass: even.map((s) => [s, 1.6, s % 4 === 2 ? 1 : 0]) },
  },
  // pad + soft bass, no drums: before a drop, or a place to read
  break: {
    voices: ['bass', 'pad'], duck: 0, soft: true,
    steps: { kick: [], clap: [], hat: [], openhat: [], pluck: [0, 8], bass: [[0, 14, 0]] },
  },
};

/** Hat-style velocity by step: strong on off-beat 8ths, weaker on the others. */
export const hatVelocity = (step) => (step % 4 === 2 ? 1 : step % 2 === 0 ? 0.8 : 0.5);
