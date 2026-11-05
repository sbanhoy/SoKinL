// Text-to-speech engines behind one interface: speak(jobs, voiceCfg) writes one WAV per job.
// job = { id, text, style, out }   voiceCfg = script.json "voice" { engine, voice, model?, style?, language }
//   gemini      multix gemini generate-speech (style prompt steers delivery)      key GEMINI_API_KEY
//   elevenlabs  multix elevenlabs tts, mp3 converted to WAV                        key ELEVENLABS_API_KEY
//   soniox      Soniox REST tts-rt-v2, any voice speaks any language              key SONIOX_API_KEY
//   vieneu      local VieNeu-TTS (Vietnamese, free, CPU) via scripts/tts-vieneu-batch.py
//   macsay      macOS `say` — one offline English voice, rate in words/minute; added for kit-english-listening
//               (no key, no install; the voice must stay the same for the whole video, so the kit uses one take)
import { execFileSync, spawnSync } from "node:child_process";
import { unlinkSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { multix, pool } from "./run-multix.mjs";
import { sonioxSpeak } from "./soniox-client.mjs";
import { vieneuPython } from "./vieneu-env.mjs";

const toWav = (src, out) => {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", src, "-ar", "48000", "-ac", "1", out]);
  unlinkSync(src);
};

const ENGINES = {
  async gemini(jobs, v) {
    await pool(jobs, 4, (j) =>
      multix(["gemini", "generate-speech", "--model", v.model || "gemini-3.8-flash-tts", "--voice", v.voice || "Puck",
        ...(j.style ? ["--style", j.style] : []), "--text", j.text, "--output", j.out], { output: j.out }));
  },
  async elevenlabs(jobs, v) {
    await pool(jobs, 3, async (j) => {
      const mp3 = j.out.replace(/\.wav$/, ".mp3");
      await multix(["elevenlabs", "tts", "--model", v.model || "eleven_v3", ...(v.voice ? ["--voice", v.voice] : []),
        "--language-code", v.language, "--format", "mp3_44100_192", "--text", j.text, "--output", mp3], { output: mp3 });
      toWav(mp3, j.out);
    });
  },
  async soniox(jobs, v) {
    await pool(jobs, 4, (j) => sonioxSpeak({ text: j.text, voice: v.voice || "Adrian", language: v.language, out: j.out, model: v.model }));
  },
  async vieneu(jobs, v, { scriptsDir }) {
    // One process for all jobs: loading the model takes ~12 s, each line then takes about its own duration.
    const list = join(tmpdir(), `vieneu-jobs-${process.pid}.json`);
    writeFileSync(list, JSON.stringify(jobs.map(({ text, out }) => ({ text, out }))));
    const r = spawnSync(vieneuPython(), [join(scriptsDir, "tts-vieneu-batch.py"), list, "--voice", v.voice || "Thanh Bình"],
      { stdio: "inherit", env: { ...process.env, PYTHONIOENCODING: "utf-8", HF_HUB_DISABLE_SYMLINKS_WARNING: "1" } });
    unlinkSync(list);
    if (r.status !== 0) throw new Error("VieNeu synthesis failed (see output above)");
  },
  async macsay(jobs, v) {
    // `say` writes an AIFF container; toWav turns it into the 48 kHz mono WAV the pipeline expects.
    for (const j of jobs) {
            const aiff = j.out.replace(/\.wav$/, ".aiff");
      // Thư mục vo/ không có sẵn trong kit copy (bị loại khi tạo project) — tạo trước khi `say` ghi,
      // nếu không say báo "Opening output file failed" (ca english-listening 05/11).
      mkdirSync(dirname(aiff), { recursive: true });
      const r = spawnSync("say", ["-v", v.voice || "Samantha", "-r", String(v.rate || 150), "-o", aiff, j.text],
        { encoding: "utf8" });
      if (r.status !== 0) throw new Error(`say failed for ${j.id}: ${r.stderr || r.error?.message || "unknown error"}`);
      toWav(aiff, j.out);
    }
  },
};

export const ENGINE_NAMES = Object.keys(ENGINES);

export async function speak(jobs, voiceCfg, ctx) {
  const fn = ENGINES[voiceCfg.engine];
  if (!fn) throw new Error(`unknown voice engine "${voiceCfg.engine}" (use ${ENGINE_NAMES.join(", ")})`);
  if (jobs.length) await fn(jobs, voiceCfg, ctx);
}
