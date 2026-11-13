// Cứu 2 chữ ký lỗi dựng hay gặp mà KHÔNG sửa script của kit (tầng đóng băng ~/.claude/skills/**):
//   1) bước align: "sXX: the aligner heard no words" → tự nội suy word timing từ độ dài giọng đọc
//   2) bước timeline: "missing music/SFX ... — run arrange-music" → chạy lại bước tạo nhạc/SFX
// Hàm thuần (interpolateWords, pickUnrescuedAlignScene) tách khỏi hàm có I/O để test độc lập.
import { existsSync, copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";

// Đường dẫn tuyệt đối theo yêu cầu task: PATH của server/LaunchAgent có thể thiếu /opt/homebrew/bin.
const FFPROBE = process.env.SOKINL_FFPROBE || "/opt/homebrew/bin/ffprobe";
const FFMPEG = process.env.SOKINL_FFMPEG || "/opt/homebrew/bin/ffmpeg";
const SILENT_DB = -50;
const EDGE_SEC = 0.15;

const round3 = (n) => Math.round(Number(n) * 1000) / 1000;

/** Token đúng cách kit đọc (wordTokens: tách khoảng trắng, giữ token có chữ/số). */
export function textTokens(text) {
  return String(text || "")
    .split(/\s+/)
    .filter((t) => /[\p{L}\p{N}]/u.test(t));
}

/**
 * Mảng `{ t, s, e }` đúng dạng phần tử `matchScene` của kit đọc (lib/match-script-words.mjs).
 * Timing rải theo số ký tự, chừa 0,15 giây đầu/cuối, tăng dần và nằm trong [0, durationSec].
 */
export function interpolateWords(text, durationSec) {
  const tokens = textTokens(text);
  const total = Number(durationSec);
  if (!tokens.length || !Number.isFinite(total) || total <= 0) return [];
  const margin = Math.min(EDGE_SEC, total / 4);
  const start = margin;
  const end = Math.max(start, total - margin);
  const span = Math.max(0.001, end - start);
  const weights = tokens.map((t) => Math.max(1, [...t.replace(/[^\p{L}\p{N}]/gu, "")].length));
  const sum = weights.reduce((a, b) => a + b, 0);
  let cursor = start;
  return tokens.map((t, i) => {
    const isLast = i === tokens.length - 1;
    const rawEnd = isLast ? end : cursor + (span * weights[i]) / sum;
    const s = round3(cursor);
    const e = round3(Math.min(end, Math.max(rawEnd, cursor + 0.001)));
    cursor = e;
    return { t, s, e };
  });
}

/** Scene id trong thông báo align, ví dụ "s01-cover: the aligner heard no words". */
export function findAlignScene(errorText) {
  const matches = String(errorText || "").matchAll(/([\p{L}\p{N}][\p{L}\p{N}_.-]*):\s*the aligner heard no words/giu);
  for (const m of matches) return m[1];
  return null;
}

/** Cảnh kế tiếp chưa được cứu; cảnh đã cứu (kể cả vừa cứu mà vẫn lỗi) không cứu lần 2. */
export function pickUnrescuedAlignScene(errorText, rescued = []) {
  const done = new Set(
    (Array.isArray(rescued) ? rescued : [])
      .filter((r) => r && (r.step === undefined || r.step === "align"))
      .map((r) => (typeof r === "string" ? r : r.scene))
      .filter(Boolean),
  );
  const re = /([\p{L}\p{N}][\p{L}\p{N}_.-]*):\s*the aligner heard no words/giu;
  for (const m of String(errorText || "").matchAll(re)) {
    if (!done.has(m[1])) return m[1];
  }
  return null;
}

export function hasMissingMusicSignature(text) {
  return /missing\s+(music|sfx|sound\s*effect)|run\s+arrange-music|run\s+generate-sfx-and-music/i.test(String(text || ""));
}

/** Text của một cảnh trong data/script.json; `say` thắng `text` như kit. */
export function sceneTextFromScript(projectDir, sceneId) {
  try {
    const script = JSON.parse(readFileSync(join(projectDir, "data", "script.json"), "utf8"));
    const scene = (script.scenes || []).find((s) => String(s.id) === String(sceneId));
    if (!scene) return null;
    return (scene.lines || []).map((l) => l.say || l.text || "").join(" ").trim();
  } catch {
    return null;
  }
}

function probeWav(file) {
  const p = spawnSync(FFPROBE, ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file], {
    encoding: "utf8",
  });
  if (p.status !== 0) return { ok: false, reason: "probe-failed", detail: String(p.stderr || p.error || "").trim() };
  const duration = Number(String(p.stdout || "").trim());
  if (!Number.isFinite(duration) || duration <= 0) return { ok: false, reason: "probe-failed", detail: "duration = 0" };
  const v = spawnSync(FFMPEG, ["-hide_banner", "-nostdin", "-i", file, "-af", "volumedetect", "-f", "null", "-"], {
    encoding: "utf8",
  });
  const m = /mean_volume:\s*(-?[\d.]+)\s*dB/i.exec(`${v.stderr || ""}\n${v.stdout || ""}`);
  if (!m) return { ok: false, reason: "probe-failed", detail: "volumedetect không trả mean_volume" };
  return { ok: true, duration, meanDb: Number(m[1]) };
}

/**
 * Cứu cảnh align "nghe 0 từ": đo wav bằng ffprobe/ffmpeg, nếu có tiếng thật thì ghi cache align
 * `{ engine:"interpolated", words:[{t,s,e}] }` để script kit (đọc cache) khỏi nhận dạng lại.
 * Im lặng (< -50 dB) hoặc wav hỏng → không cứu, trả lý do tiếng Việt.
 */
export async function rescueAlignNoWords({ projectDir, sceneId, text }) {
  const id = String(sceneId || "").trim();
  if (!projectDir || !id) return { ok: false, reason: "bad-args", message: "thiếu projectDir hoặc sceneId" };
  const wav = join(projectDir, "assets", "audio", "vo", `${id}.wav`);
  if (!existsSync(wav)) {
    return { ok: false, reason: "no-audio", message: `không thấy file giọng đọc cảnh ${id} — cần tạo lại voice` };
  }
  const probe = probeWav(wav);
  if (!probe.ok) {
    return { ok: false, reason: "probe-failed", message: `không đọc được file giọng đọc cảnh ${id} — cần thu lại` };
  }
  if (probe.duration <= 0 || probe.meanDb < SILENT_DB) {
    return { ok: false, reason: "silent", message: `giọng đọc cảnh ${id} im lặng — cần thu lại` };
  }
  const words = interpolateWords(text, probe.duration);
  if (!words.length) {
    return { ok: false, reason: "no-text", message: `cảnh ${id} không có chữ trong script để căn timing` };
  }
  const rel = join("data", "align", `${id}.json`);
  const cache = join(projectDir, rel);
  mkdirSync(dirname(cache), { recursive: true });
  if (existsSync(cache)) {
    try { copyFileSync(cache, `${cache}.bak`); } catch {}
  }
  writeFileSync(cache, JSON.stringify({ engine: "interpolated", words }, null, 1));
  return { ok: true, method: "interpolate", engine: "interpolated", words: words.length, durationSec: round3(probe.duration), cache: rel };
}

/**
 * Bước timeline báo thiếu music/SFX: tìm bước tạo nhạc/SFX trong steps của kit (music/arrange-music/sfx)
 * để chạy lại trước timeline. Không có bước nào → không cứu.
 */
export function rescueMissingMusic({ projectDir, kit } = {}) {
  void projectDir;
  const steps = Array.isArray(kit) ? kit : Array.isArray(kit?.steps) ? kit.steps : [];
  const music = steps.filter((s) => {
    if (!s || typeof s !== "object" || !s.cmd) return false;
    const id = String(s.id || "").toLowerCase();
    const cmd = String(s.cmd || "");
    if (id === "timeline" || id === "render" || /build-timeline|render-and-verify/i.test(cmd)) return false;
    return (
      /^(music|sfx|arrange-music|generate-sfx.*|compose-.*music)$/.test(id) ||
      /arrange-music|generate-sfx-and-music|compose-synth-music|compose-calm-bed/.test(cmd)
    );
  });
  if (!music.length) {
    return { ok: false, reason: "no-music-step", message: "kit không có bước tạo nhạc/SFX để chạy lại" };
  }
  return { ok: true, steps: music.map((s) => ({ id: s.id, label: s.label, cmd: s.cmd })) };
}
