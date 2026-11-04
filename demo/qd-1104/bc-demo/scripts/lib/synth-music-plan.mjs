// Pure planning for the synth music option (no file or audio access): which scene is the drop, which tempo puts that
// scene on a downbeat, and the score (calm -> drive -> break -> pulse drop -> calm outro) for kits/shared-audio.
// compose-synth-music.mjs does the I/O around these functions.

/** Section energies of the generated score; `pulse` is the drop body. */
const ENERGY = { calm: 0.45, drive: 0.75, break: 0.6, pulse: 1.0, outro: 0.5 };
export const DEFAULT_CHORDS = ["Fmaj7", "G", "C", "Am7"];
export const TEMPO_RANGE = [96, 128];
const TEMPO_PREFERRED = 112; // ties between tempos go to the one nearest this

/** Stable 31-bit seed from a project folder name (FNV-1a), so a project always gets the same bed. */
export function seedFromSlug(slug) {
  let h = 0x811c9dc5;
  for (const c of String(slug)) h = Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0;
  return h & 0x7fffffff;
}

/**
 * The scene that gets the drop: an explicit id, else the storyboard scene marked `"climax": true` (or `"drop": true`),
 * else the voiced scene that starts nearest 60 % of the video. Never the first scene or the outro.
 */
export function pickDropScene(scenes, storyboard, { duration, explicit } = {}) {
  const usable = scenes.slice(1).filter((s) => !s.outro);
  if (!usable.length) throw new Error("synth music needs a scene after the first one to put the drop on");
  if (explicit) {
    const hit = scenes.find((s) => s.id === explicit);
    if (!hit) throw new Error(`music-plan dropScene "${explicit}" is not a scene in script.json`);
    return hit;
  }
  const marked = (storyboard?.scenes || []).find((s) => s.climax === true || s.drop === true);
  if (marked) {
    const hit = usable.find((s) => s.id === marked.id);
    if (hit) return hit;
  }
  return usable.reduce((best, s) => (Math.abs(s.start - 0.6 * duration) < Math.abs(best.start - 0.6 * duration) ? s : best));
}

/** Where the drop scene lands on a grid of `bpm` (beat 0 at 0 s): beat index, nearest downbeat and the nudge between them. */
export function dropAlignment(startSeconds, bpm) {
  const beatLen = 60 / bpm;
  const beat = Math.round(startSeconds / beatLen);
  const downbeat = Math.round(beat / 4) * 4;
  return { beat, downbeat, bar: downbeat / 4, nudgeBeats: downbeat - beat };
}

/**
 * Pick the tempo (whole BPM) whose scene cuts put the drop scene closest to a downbeat. `schedule(bpm)` returns the voiced
 * scenes for that tempo (scheduleVoiceLines). A nudge that would cut the previous scene's voice is penalised.
 * -> { bpm, scenes, dropScene, ...dropAlignment }
 */
export function chooseTempo({ schedule, storyboard, duration, explicitDrop, fixedBpm, range = TEMPO_RANGE }) {
  const tempos = fixedBpm ? [fixedBpm] : Array.from({ length: range[1] - range[0] + 1 }, (_, i) => range[0] + i);
  let best = null;
  for (const bpm of tempos) {
    const scenes = schedule(bpm);
    const dropScene = pickDropScene(scenes, storyboard, { duration, explicit: explicitDrop });
    const align = dropAlignment(dropScene.start, bpm);
    const beatLen = 60 / bpm;
    const bars = Math.ceil(duration / (beatLen * 4));
    if (align.bar < 2 || align.bar > bars - 2) continue; // no room for an intro / an outro
    const prev = scenes[scenes.indexOf(dropScene) - 1];
    const voiceEnd = prev ? Math.max(...prev.lines.map((l) => l.segEnd)) : 0;
    const clips = align.nudgeBeats < 0 && align.downbeat * beatLen < voiceEnd - 0.2;
    const cost = Math.abs(align.nudgeBeats) * 100 + (clips ? 1000 : 0) + Math.abs(bpm - TEMPO_PREFERRED) / 100;
    if (!best || cost < best.cost) best = { cost, bpm, scenes, dropScene, ...align };
  }
  if (!best) throw new Error(`no tempo in ${tempos[0]}-${tempos.at(-1)} BPM leaves 2+ bars before and after the drop scene: set "dropScene" or "tempo" in data/music-plan.json`);
  const { cost, ...result } = best;
  return result;
}

/**
 * Score for kits/shared-audio: calm intro, drive build, one drumless break bar, pulse body from the drop bar, calm outro
 * from the outro scene's bar (or the last 3 bars). Also the kick ranges / drop beat for timeline-config.
 */
export function buildScore({ bpm, duration, dropBar, outroSceneStart, seed, key = "Am", chords = DEFAULT_CHORDS, chordBars = 1 }) {
  const barLen = 240 / bpm;
  const bars = Math.ceil(duration / barLen);
  if (dropBar < 2) throw new Error(`drop bar ${dropBar}: the drop scene starts too early for an intro (needs bar 2 or later)`);
  if (dropBar > bars - 2) throw new Error(`drop bar ${dropBar} leaves no room for an outro in ${bars} bars`);
  let outroBar = outroSceneStart != null ? Math.round(outroSceneStart / barLen) : bars - 3;
  if (outroBar < dropBar + 2 || outroBar > bars - 1) outroBar = Math.max(dropBar + 2, bars - 3);
  outroBar = Math.min(outroBar, bars - 1);
  if (outroBar <= dropBar) throw new Error("synth music: the drop is too close to the end for a pulse section");
  const intro = Math.max(1, Math.min(4, Math.round(dropBar * 0.3)));
  const driveBars = dropBar - 1 - intro;
  const sections = [{ name: "calm", bar: 0, bars: driveBars > 0 ? intro : dropBar - 1, pattern: "calm", energy: ENERGY.calm }];
  if (driveBars > 0) sections.push({ name: "drive", bar: intro, bars: driveBars, pattern: "drive", energy: ENERGY.drive });
  sections.push({ name: "break", bar: dropBar - 1, bars: 1, pattern: "break", energy: ENERGY.break });
  sections.push({ name: "drop", bar: dropBar, bars: outroBar - dropBar, pattern: "pulse", energy: ENERGY.pulse });
  sections.push({ name: "outro", bar: outroBar, bars: bars - outroBar, pattern: "calm", energy: ENERGY.outro });
  const score = { tempo: bpm, bars, seed, key, chords, chordBars, sections, drops: [dropBar], fadeOutBeats: 4 };
  const kick = driveBars > 0 ? [[intro * 4, (dropBar - 1) * 4]] : [];
  kick.push([dropBar * 4, outroBar * 4]);
  return { score, kick, dropBeat: dropBar * 4, outroBeat: outroBar * 4 };
}
