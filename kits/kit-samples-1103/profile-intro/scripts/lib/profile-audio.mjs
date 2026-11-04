// Audio for a profile intro: splice the measured music track to the planned segments, duck it under the whisper
// line when the track has no hit of its own, lay the SFX, normalise to -14 LUFS / -1.5 dBTP (two-pass loudnorm + limiter)
// and write assets/audio/mix.m4a (AAC 48 kHz stereo) — the file render-and-verify remuxes into the video.
import { execFileSync, spawnSync } from "node:child_process";
import { join } from "node:path";

const SFX = {
  whoosh: { file: "sfx-whoosh.m4a", gain: 0.55 },
  glitch: { file: "sfx-glitch.m4a", gain: 0.45 },
  impact: { file: "sfx-impact.m4a", gain: 0.9 },
  sting: { file: "sfx-sting.m4a", gain: 0.8 },
};

/** SFX cues from the scene timing (seconds, root time). */
export function sfxCues(slots) {
  if (slots.teaser) return teaserCues(slots);
  const at = (id) => slots.scenes.find((s) => s.id === id);
  const cues = [["glitch", 1.8], ["whoosh", 3.3]];
  const name = at("name");
  cues.push(["whoosh", name.start + 2.15]);
  const journey = at("journey");
  if (journey) cues.push(["whoosh", journey.start + journey.duration - 0.4]);
  const wall = at("wall");
  if (wall) cues.push(["whoosh", wall.start + 0.3]);
  cues.push(["glitch", slots.music.hit, 0.35]);
  if (slots.music.synthHit) cues.push(["impact", slots.music.hit - 0.02]);
  cues.push(["sting", at("outro").start - 0.1]);
  return cues.map(([id, t, gain]) => ({ id, t: Math.max(0, Math.round(t * 1000) / 1000), gain: gain ?? SFX[id].gain }));
}

/** Teaser: a glitch into the drop, a whoosh into the stat and the end card, the stamp thump, the sting. */
function teaserCues(slots) {
  const at = (id) => slots.scenes.find((s) => s.id === id);
  const cues = [["glitch", 1.7], ["impact", at("teaser-name").start, 0.6], ["whoosh", at("teaser-stat").start - 0.1], ["whoosh", at("teaser-signed").start - 0.1],
    ["impact", at("teaser-signed").start + 2.42, 0.7], ["sting", at("teaser-signed").start + 0.2]];
  return cues.map(([id, t, gain]) => ({ id, t: Math.max(0, Math.round(t * 1000) / 1000), gain: gain ?? SFX[id].gain }));
}

const ff = (args) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-y", ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${r.stderr.slice(-1200)}`);
  return r.stderr;
};

/**
 * Build the mix. root = project dir; track = library entry; slots = computeSlots() output.
 * Returns { lufs, truePeak, duration }.
 */
export function renderProfileMix(root, track, slots) {
  const music = join(root, "assets/audio/music", track.file);
  const sfxDir = join(root, "assets/audio/sfx");
  const T = slots.duration;
  const { segments, phil, synthHit } = slots.music;
  const cues = sfxCues(slots);
  const F = 0.005; // 5 ms edge fades: clean joins without shifting a single sample of the beat grid
  const parts = [];
  const seg = segments.map(([a, b], i) => {
    parts.push(`[m${i}]atrim=start=${a}:end=${b},asetpts=PTS-STARTPTS,afade=t=in:d=${F},afade=t=out:st=${Math.max(0, b - a - F)}:d=${F}[s${i}]`);
    return `[s${i}]`;
  });
  const split = `[0:a]atrim=start=${track.offset || 0},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,asplit=${segments.length}${segments.map((_, i) => `[m${i}]`).join("")}`;
  // dip: -12 dB under the whisper line (0.15 s ramps), only when the track has no dip/hit of its own
  const duck = synthHit
    ? `,volume='if(between(t,${phil},${phil + 1.5}),0.25+0.75*max(0,1-min(t-${phil},${phil + 1.5}-t)/0.15),1)':eval=frame`
    : "";
  const bed = `${seg.join("")}concat=n=${segments.length}:v=0:a=1${duck},apad,atrim=end=${T},afade=t=out:st=${Math.max(0, T - 1.5)}:d=1.5[bed]`;
  const sfxIn = cues.map((c, i) => `[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${c.gain},adelay=${Math.round(c.t * 1000)}|${Math.round(c.t * 1000)}[x${i}]`);
  const mix = `[bed]${cues.map((_, i) => `[x${i}]`).join("")}amix=inputs=${cues.length + 1}:normalize=0:duration=first,atrim=end=${T}[mix]`;
  const graph = [split, ...parts, bed, ...sfxIn, mix].join(";");
  const inputs = ["-i", music, ...cues.flatMap((c) => ["-i", join(sfxDir, SFX[c.id].file)])];
  const pre = join(root, "assets/audio/mix-pre.wav");
  // float premix: music + impact/sting SFX can sum above 0 dBFS here and 16-bit would hard-clip before normalisation
  ff([...inputs, "-filter_complex", graph, "-map", "[mix]", "-c:a", "pcm_f32le", "-ar", "48000", pre]);

  // two-pass loudnorm to -14 LUFS integrated, -1.5 dBTP
  const target = "I=-14:TP=-1.5:LRA=11";
  const m = /\{[\s\S]*\}/.exec(ff(["-i", pre, "-af", `loudnorm=${target}:print_format=json`, "-f", "null", "-"]));
  const j = JSON.parse(m[0]);
  const out = join(root, "assets/audio/mix.m4a");
  // linear loudnorm cannot lower transients and the AAC encode adds true peak on top (measured -0.9 dBTP on a
  // -1.5 target, 2026-09-28): a -2.5 dBFS limiter trims the hits, loudness stays -14 LUFS (same as the core mix).
  ff(["-i", pre, "-af", `loudnorm=${target}:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,` +
    "alimiter=limit=0.75:attack=1:release=60:level=false,aresample=48000",
    "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", out]);
  const check = ff(["-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"]);
  const sum = check.slice(check.lastIndexOf("Summary"));
  const duration = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out], { encoding: "utf8" }).trim());
  return {
    lufs: Number(/I:\s+(-?[\d.]+) LUFS/.exec(sum)?.[1]),
    truePeak: Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(sum)?.[1]),
    duration,
    cues,
  };
}
