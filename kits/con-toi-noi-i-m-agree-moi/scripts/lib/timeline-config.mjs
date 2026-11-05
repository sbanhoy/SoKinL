// Loads data/timeline-config.json + data/music-arrangement.json and exposes the music grid.
// Time values in the config are either seconds (number) or { "beat": n, "plus": seconds } on the grid.
import { readJson, readJsonIf } from "./project-io.mjs";

const DEFAULTS = {
  fps: 30,
  tempo: 1.08, // energetic lines play this much faster; outro scenes keep natural pace
  cutAfter: 0.25, // next scene cuts on the first beat at least this long after the last spoken word (a breath)
  voLead: 0.05, // voice starts this long after its scene cut
  segPre: 0.15, // audio kept before a line's first word (aligner onsets can land late on soft vowels)
  segPost: 0.15, // audio kept after a line's last word
  kick: [], // quarter-note ranges [from, to) where the full beat plays (drives visual pulses)
  drops: [], // drop beats (big flash / shake)
  anchors: {}, // { sceneId: { scene: time, lines: [time|null, ...] } }
  outroBed: null, // seconds where outro-raw.mp3 fades in under the main track (null = no outro bed)
  musicDb: -3, // music level vs the voice (both normalised to -16 LUFS) before ducking; lands ~4-6 dB under speech
  fadeOut: 3.5, // final fade of the whole mix, seconds
};

/** `override` ({ bpm, beat0, arrangement, anchors }) lets compose-synth-music evaluate a candidate tempo without touching the files
 *  on disk (`arrangement: null` ignores data/music-arrangement.json). */
export function loadTimeline(root, override = {}) {
  const cfg = { ...DEFAULTS, ...readJson(root, "data/timeline-config.json"), ...("anchors" in override ? { anchors: override.anchors } : {}) };
  const finite = (name, value, min = 0, strict = false) => {
    if (!Number.isFinite(value) || (strict ? value <= min : value < min))
      throw new Error(`${name} must be a finite ${strict ? "positive" : "nonnegative"} number`);
  };
  finite("duration", cfg.duration, 0, true);
  if (!Number.isInteger(cfg.fps) || cfg.fps <= 0) throw new Error("fps must be a positive integer (default 30)");
  finite("tempo", cfg.tempo, 0, true);
  for (const key of ["cutAfter", "voLead", "segPre", "segPost", "fadeOut"]) finite(key, cfg[key]);
  if (cfg.fadeOut > cfg.duration) throw new Error("fadeOut exceeds duration");
  if (!Number.isFinite(cfg.musicDb)) throw new Error("musicDb must be finite");
  if (cfg.outroBed != null) {
    finite("outroBed", cfg.outroBed);
    if (cfg.outroBed > cfg.duration) throw new Error("outroBed exceeds duration");
  }
  const arrangement = "arrangement" in override ? override.arrangement : readJsonIf(root, "data/music-arrangement.json");
  const bpm = override.bpm ?? arrangement?.bpm ?? cfg.bpm ?? 120;
  const beat0 = override.beat0 ?? arrangement?.beat0 ?? cfg.beat0 ?? 0;
  finite("bpm", bpm, 0, true);
  finite("beat0", beat0);
  const beatLen = 60 / bpm;
  const beat = (n) => beat0 + beatLen * n;
  const nextBeat = (t) => beat(Math.ceil((t - beat0) / beatLen - 1e-6));
  const time = (v, opts = {}) => {
    if (v == null) return null;
    if (typeof v !== "number" && (!v || typeof v !== "object" || Array.isArray(v) ||
      Object.keys(v).some((key) => !["beat", "plus"].includes(key)) ||
      !Number.isFinite(v.beat) || v.beat < 0 || (v.plus != null && !Number.isFinite(v.plus))))
      throw new Error("anchor must be finite seconds or { beat, plus }");
    const t = typeof v === "number" ? v : beat(v.beat) + (v.plus ?? 0);
    finite("anchor time", t);
    if (t > cfg.duration) {
      // V5 fix (2026-11-05): mốc neo viết theo thời lượng mẫu của kit; sau TTS video thật có thể ngắn
      // hơn nên mốc cuối vượt duration. Mốc cảnh/câu (soft) bỏ neo cho scheduler tự xếp; mốc lưới
      // nhạc (kick/drops) vẫn lỗi cứng. Trước đây throw làm cả build chết.
      if (opts.soft) {
        console.warn(`timeline: mốc ${t.toFixed(2)}s vượt duration ${cfg.duration}s — bỏ neo, dùng mốc tự động`);
        return null;
      }
      throw new Error(`anchor time ${t} exceeds duration ${cfg.duration}`);
    }
    return t;
  };
  if (!cfg.anchors || typeof cfg.anchors !== "object" || Array.isArray(cfg.anchors)) throw new Error("anchors must be an object");
  for (const anchor of Object.values(cfg.anchors)) {
    if (!anchor || typeof anchor !== "object" || Array.isArray(anchor)) throw new Error("scene anchor must be an object");
    const sceneAt = time(anchor.scene, { soft: true });
    if (anchor.scene != null) { if (sceneAt == null) delete anchor.scene; else anchor.scene = sceneAt; }
    if (anchor.lines != null && !Array.isArray(anchor.lines)) throw new Error("anchor lines must be an array");
    // Chuẩn hoá mốc câu về giây; mốc nào vượt duration thì thành null để scheduler tự xếp.
    if (Array.isArray(anchor.lines)) anchor.lines = anchor.lines.map((l) => (l == null ? null : time(l, { soft: true })));
  }
  if (!Array.isArray(cfg.drops) || !Array.isArray(cfg.kick)) throw new Error("drops and kick must be arrays");
  // Mốc lưới nhạc (drops/kick) template đặt theo thời lượng mẫu; TTS làm video ngắn lại thì kẹp về
  // nhịp cuối còn nằm trong duration thay vì throw "anchor time … exceeds duration" (V5 fix 05/11).
  const maxBeatInDuration = Math.max(0, Math.floor((cfg.duration - 0.02 - beat0) / beatLen));
  cfg.drops = cfg.drops.filter((n) => { finite("drop beat", n); return n <= maxBeatInDuration; });
  const kickRanges = [];
  for (const range of cfg.kick) {
    if (!Array.isArray(range) || range.length !== 2) throw new Error("kick must contain [from, to] beat ranges");
    range.forEach((n) => finite("kick beat", n));
    if (range[1] <= range[0]) throw new Error("kick beat range must increase");
    const from = Math.min(range[0], maxBeatInDuration);
    const to = Math.min(range[1], maxBeatInDuration);
    if (to > from) kickRanges.push([from, to]);
  }
  cfg.kick = kickRanges;
  // Nhịp outro lấy từ music-arrangement có thể nằm sau khi TTS làm video ngắn lại — kẹp về nhịp
  // cuối còn nằm trong duration thay vì throw "anchor time … exceeds duration" (V5 fix 05/11).
  const lastBeatInDuration = Math.max(0, Math.floor((cfg.duration - 0.05 - beat0) / beatLen));
  const outroBeat = Math.min(arrangement?.fadeOut?.beat ?? lastBeatInDuration, lastBeatInDuration);
  finite("outroBeat", outroBeat);
  time({ beat: outroBeat });
  return { cfg, arrangement, bpm, beat0, beatLen, beat, nextBeat, time, outroBeat };
}
