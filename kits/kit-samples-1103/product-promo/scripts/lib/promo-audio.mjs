// Audio for a product promo: splice the measured music track to the planned segments, lay the SFX, normalise to
// -14 LUFS / -1.5 dBTP (two-pass loudnorm + limiter) and write assets/audio/mix.m4a (AAC 48 kHz stereo) — the file
// render-and-verify remuxes into the video. Same chain as the profile-intro mixer (float premix, -2.5 dBFS limiter).
import { execFileSync, spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import { join } from "node:path";

const SFX = {
  whoosh: { file: "sfx-whoosh.m4a", gain: 0.55 },
  glitch: { file: "sfx-glitch.m4a", gain: 0.45 },
  impact: { file: "sfx-impact.m4a", gain: 0.9 },
  sting: { file: "sfx-sting.m4a", gain: 0.8 },
};
const r3 = (x) => Math.round(x * 1000) / 1000;

/** SFX cues from the scene timing (seconds, root time): glitch on the logo, a whoosh into every scene, a tick per slam
 *  word, the sting where the call to action starts. soft-luxe keeps them quiet and skips the slam ticks. */
export function sfxCues(slots, wordCount = 0, style = "night-block") {
  const soft = style === "soft-luxe" || style === "editorial-mono";
  const cues = [soft ? ["sting", 0.4, 0.35] : ["glitch", 0.5]];
  for (const s of slots.scenes) {
    if (s.id.startsWith("card-") || s.id === "finale") cues.push(["whoosh", s.start - 0.08, soft ? 0.3 : undefined]);
    if (s.id === "slam" && !soft) {
      for (let i = 0; i < wordCount; i++) cues.push(["glitch", s.start + i * slots.slamInterval, 0.28]);
    }
  }
  const at = slots.music.hit;
  if (slots.music.synthHit) cues.push(["impact", at - 0.02, soft ? 0.55 : undefined]);
  cues.push(["sting", at + 0.05, soft ? 0.5 : undefined]);
  return cues.map(([id, t, gain]) => ({ id, t: Math.max(0, r3(t)), gain: gain ?? SFX[id].gain }));
}

const ff = (args) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-y", ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${r.stderr.slice(-1200)}`);
  return r.stderr;
};

/** Build the mix. root = project dir; track = library entry; slots = computeSlots(); wordCount = slam words. */
export function renderPromoMix(root, track, slots, wordCount = 0, style = "night-block") {
  const music = join(root, "assets/audio/music", track.file);
  const sfxDir = join(root, "assets/audio/sfx");
  const T = slots.duration;
  const { segments } = slots.music;
  const cues = sfxCues(slots, wordCount, style);
  const F = 0.005; // 5 ms edge fades: clean joins without shifting a sample of the beat grid
  const parts = [];
  const seg = segments.map(([a, b], i) => {
    parts.push(`[m${i}]atrim=start=${a}:end=${b},asetpts=PTS-STARTPTS,afade=t=in:d=${F},afade=t=out:st=${Math.max(0, b - a - F)}:d=${F}[s${i}]`);
    return `[s${i}]`;
  });
  const split = `[0:a]atrim=start=${track.offset || 0},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,asplit=${segments.length}${segments.map((_, i) => `[m${i}]`).join("")}`;
  const bed = `${seg.join("")}concat=n=${segments.length}:v=0:a=1,apad,atrim=end=${T},afade=t=out:st=${Math.max(0, T - 1.5)}:d=1.5[bed]`;
  const sfxIn = cues.map((c, i) => `[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${c.gain},adelay=${Math.round(c.t * 1000)}|${Math.round(c.t * 1000)}[x${i}]`);
  const mix = `[bed]${cues.map((_, i) => `[x${i}]`).join("")}amix=inputs=${cues.length + 1}:normalize=0:duration=first,atrim=end=${T}[mix]`;
  const graph = [split, ...parts, bed, ...sfxIn, mix].join(";");
  const inputs = ["-i", music, ...cues.flatMap((c) => ["-i", join(sfxDir, SFX[c.id].file)])];
  const pre = join(root, "assets/audio/mix-pre.wav");
  ff([...inputs, "-filter_complex", graph, "-map", "[mix]", "-c:a", "pcm_f32le", "-ar", "48000", pre]);

  const target = "I=-14:TP=-1.5:LRA=11";
  const m = /\{[\s\S]*\}/.exec(ff(["-i", pre, "-af", `loudnorm=${target}:print_format=json`, "-f", "null", "-"]));
  const j = JSON.parse(m[0]);
  const out = join(root, "assets/audio/mix.m4a");
  ff(["-i", pre, "-af", `loudnorm=${target}:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,` +
    "alimiter=limit=0.75:attack=1:release=60:level=false,aresample=48000",
    "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", out]);
  rmSync(pre, { force: true }); // the ~11 MB float premix is only an intermediate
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
