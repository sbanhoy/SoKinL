// subject.mjs — "ground" chủ đề video vào ảnh thật của kit trước khi nhờ AI viết kịch bản.
//
// Vì sao: `buildTopic()` chỉ ghép tên kit + subtitle, nên kịch bản nói "rau vừa hái" trong khi ảnh
// của kit farm là mít Thái (đã xảy ra thật đêm 10/11). Bước này lấy 2 khung hình từ video mẫu của kit,
// nhờ model có vision (cx/gpt-6.1-sol) mô tả sản phẩm + chi tiết cụ thể, rồi cache lại theo kit.
//
// Luật: KHÔNG in key. Lỗi mạng không được làm chết ca — trả `null` và để chủ đề chạy kiểu cũ.

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { brainEnv, FOSTA_BASE_URL, FOSTA_MODEL } from "./brain.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
export const DEFAULT_CACHE_FILE = path.join(ROOT, ".agents", "state", "user-loop-kit-subject.json");
export const FFPEG = process.env.FFMPEG || "/opt/homebrew/bin/ffmpeg";

/** Prompt hỏi model: chỉ cần sản phẩm + 3 chi tiết nhìn thấy được. */
export function buildSubjectPrompt(kitTitle) {
  return [
    `Đây là 2 khung hình của video mẫu cho kit "${kitTitle}" của kênh bán hàng Việt Nam.`,
    "Nhìn ảnh và trả về đúng một khối JSON, không giải thích, dạng:",
    '{"san_pham": "<tên sản phẩm/đối tượng cụ thể nhìn thấy>", "chi_tiet": ["<chi tiết 1>", "<chi tiết 2>", "<chi tiết 3>"]}',
    "Quy tắc: chi tiết phải là thứ NHÌN THẤY trong ảnh (màu sắc, cách bày, bối cảnh), không bịa số liệu.",
  ].join("\n");
}

/**
 * Bóc JSON khỏi câu trả lời của model (chấp nhận có rào ```json, có chữ thừa hai đầu).
 * @param {string} text
 * @returns {{sanPham:string, chiTiet:string[]}|null}
 */
export function parseSubjectPayload(text) {
  const raw = String(text ?? "").trim();
  if (!raw) return null;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  let obj;
  try {
    obj = JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
  }
  const sanPham = typeof obj?.san_pham === "string" ? obj.san_pham.trim() : "";
  const chiTiet = Array.isArray(obj?.chi_tiet)
    ? obj.chi_tiet.map((x) => String(x ?? "").trim()).filter(Boolean).slice(0, 5)
    : [];
  if (!sanPham) return null;
  return { sanPham, chiTiet };
}

/** Đọc cache `{ <kitId>: { sanPham, chiTiet, at } }`; hỏng thì coi như rỗng. */
export function readSubjectCache(file) {
  try {
    const j = JSON.parse(fs.readFileSync(file, "utf8"));
    return j && typeof j === "object" ? j : {};
  } catch {
    return {};
  }
}

export function writeSubjectCache(file, kitId, entry) {
  const all = readSubjectCache(file);
  all[kitId] = entry;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(all, null, 2) + "\n", "utf8");
  return all;
}

/** Lấy khung hình từ video mẫu của kit. Trả mảng đường dẫn PNG (2 khung) hoặc [] nếu không có nguồn. */
export function extractSampleFrames(kitId, { samplesDir, tmpDir, ffmpeg = FFPEG } = {}) {
  const candidates = [
    path.join(samplesDir, kitId, "master-9x16.mp4"),
    path.join(samplesDir, kitId, `${kitId}.mp4`),
  ];
  const src = candidates.find((p) => fs.existsSync(p));
  if (!src) return [];
  fs.mkdirSync(tmpDir, { recursive: true });
  const out = [];
  for (const t of [1, Math.max(2, Math.floor(probeDuration(src, ffmpeg) / 2))]) {
    const png = path.join(tmpDir, `${kitId}-subject-${t}s.png`);
    const r = spawnSync(
      ffmpeg,
      ["-v", "error", "-ss", String(t), "-i", src, "-frames:v", "1", "-vf", "scale=720:-2", "-y", png],
      { encoding: "utf8", timeout: 30000 },
    );
    if (r.status === 0 && fs.existsSync(png) && fs.statSync(png).size > 1000) out.push(png);
  }
  return out;
}

function probeDuration(file, ffmpeg) {
  const probe = ffmpeg.replace(/ffmpeg$/, "ffprobe");
  const r = spawnSync(probe, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8", timeout: 15000 });
  const n = Number(String(r.stdout || "").trim());
  return Number.isFinite(n) && n > 0 ? n : 6;
}

/** Gọi model vision thật qua gateway FOSTA. Không log key. */
export async function callVision(images, prompt, { envFile } = {}) {
  const env = brainEnv(envFile ? { envFile } : {});
  const key = env.CLOUD_LLM_API_KEY || "";
  const base = env.CLOUD_LLM_BASE_URL || FOSTA_BASE_URL;
  const model = env.CLOUD_LLM_MODEL || FOSTA_MODEL;
  if (!key) throw new Error("chưa có FOSTA_KEY để ground chủ đề");
  const content = [{ type: "text", text: prompt }];
  for (const img of images) {
    const b64 = fs.readFileSync(img).toString("base64");
    content.push({ type: "image_url", image_url: { url: `data:image/png;base64,${b64}` } });
  }
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, messages: [{ role: "user", content }], max_tokens: 500 }),
    signal: AbortSignal.timeout(90000),
  });
  if (!res.ok) throw new Error(`vision HTTP ${res.status}`);
  const j = await res.json();
  const text = j?.choices?.[0]?.message?.content;
  if (typeof text !== "string") throw new Error("vision trả rỗng");
  return text;
}

/**
 * Lấy mô tả sản phẩm cho kit: cache trước, không có thì hỏi model vision.
 * @returns {Promise<{sanPham:string, chiTiet:string[], fromCache:boolean}|null>}
 */
export async function groundSubject(kitId, opts = {}) {
  const {
    kitTitle = kitId,
    samplesDir = path.join(ROOT, "out", "g3-samples"),
    tmpDir = path.join(ROOT, "tmp", "eyes"),
    cacheFile = DEFAULT_CACHE_FILE,
    now = () => new Date().toISOString(),
    callVisionImpl = callVision,
    framesImpl = extractSampleFrames,
  } = opts;

  const cache = readSubjectCache(cacheFile);
  const hit = cache[kitId];
  if (hit?.sanPham) return { sanPham: hit.sanPham, chiTiet: Array.isArray(hit.chiTiet) ? hit.chiTiet : [], fromCache: true };

  const frames = framesImpl(kitId, { samplesDir, tmpDir });
  if (!frames.length) return null;
  let text;
  try {
    text = await callVisionImpl(frames, buildSubjectPrompt(kitTitle));
  } catch {
    return null;
  }
  const parsed = parseSubjectPayload(text);
  if (!parsed) return null;
  writeSubjectCache(cacheFile, kitId, { ...parsed, at: now() });
  return { ...parsed, fromCache: false };
}
