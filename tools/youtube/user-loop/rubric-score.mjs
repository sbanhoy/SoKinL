// rubric-score.mjs — chấm điểm thẩm mỹ (rubric v1.1) + điểm nội lực bằng LLM, thay cho hàm
// `measureVideoRubricV1_1` giả trong run-shift.mjs (A3/A4/A5/A6/A7 viết cứng hằng số).
//
// Vì sao phải gọi LLM: rubric `RUBRIC-THAM-MY-v1.1.md` khai rõ phần lớn tiêu chí (hook, nhịp, độ
// khớp chữ với hình, CTA) không đo được bằng ffmpeg. Bộ chấm máy cũ cho điểm lệch 20-30 điểm so với
// chấm người (25,0 vs 48,8 · 36,8 vs 65,5 trong `CHAM-5-VIDEO-CU-v1.1.json`).
//
// Chống nhiễu: chấm 3 lần độc lập, lấy TRUNG VỊ từng tiêu chí, rồi tự tính điểm từ trung vị
// (`diem = Σ trọng số × mức / 4`). Số model tự cộng không được dùng.
//
// Công thức nội lực (anh Long chốt 11/11/2026):
//   internal60 = inspiration(0-2) + clarity(0-1,5) + dna(0-1) + diem_tham_my/100*1,5

// Chấm bằng một model duy nhất theo luật anh Long 13/11/2026: `deepseek/deepseek-v4.1-flash` qua
// Command Code. Các model free cũ (`reflection/beam:free`, `poolside/laguna-*`) đã bị Command Code
// khoá 403, nên không còn danh sách model dự phòng; lỗi thì gọi lại đúng model đó, tối đa 2 lần.

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { INTERNAL_LAWS } from "../../../sokinl-ai/app/tools/intelligence-ledger.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, "..", "..", "..");

export const RUBRIC_FILE = path.join(ROOT, "bench/rubric-video-9x16/tham-my/RUBRIC-THAM-MY-v1.1.md");
export const ENV_FILE = path.join(ROOT, ".agents/state/cmdcode.env");

/** Trọng số 10 tiêu chí, tổng 100 (nguyên văn rubric v1.1). */
export const WEIGHTS = { A1: 16, A2: 14, A3: 13, A4: 9, A5: 9, A6: 8, A7: 6, A8: 7, A9: 10, A10: 8 };
export const CRITERIA = Object.keys(WEIGHTS);

const MODEL = "deepseek/deepseek-v4.1-flash";
const BASE = process.env.CMD_BASE_URL || "https://api.commandcode.ai/provider/v1";
// Không đổi model khi lỗi: chỉ thử lại cùng DeepSeek, tổng cộng tối đa 2 lần gọi.
const MAX_ATTEMPTS = 2;
const VISION_CAPABLE = new Set(["deepseek/deepseek-v4.1-flash"]);

/** `diem = Σ(trọng số × mức / 4)`, thang 0-100, làm tròn 1 chữ số. */
export function computeDiem(muc = {}) {
  let total = 0;
  for (const id of CRITERIA) {
    const level = Math.max(0, Math.min(4, Number(muc?.[id]) || 0));
    total += (WEIGHTS[id] * level) / 4;
  }
  return Number(total.toFixed(1));
}

/** `internal60 = inspiration + clarity + dna + diem/100*1,5`, thang 6.0. */
export function internal60From({ noi_luc = {}, diem = 0 } = {}) {
  const insp = Number(noi_luc?.inspiration) || 0;
  const clar = Number(noi_luc?.clarity) || 0;
  const dna = Number(noi_luc?.dna) || 0;
  return Number((insp + clar + dna + (Number(diem) || 0) / 100 * 1.5).toFixed(2));
}

/** Bóc fence ```json và parse; hỏng thì null. */
export function parseModelJson(raw) {
  const text = String(raw || "").trim();
  if (!text) return null;
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1] : text;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const obj = JSON.parse(body.slice(start, end + 1));
    return obj && typeof obj === "object" ? obj : null;
  } catch {
    return null;
  }
}

function median(list) {
  const xs = list.filter((x) => Number.isFinite(Number(x))).map(Number).sort((a, b) => a - b);
  if (!xs.length) return null;
  const mid = Math.floor(xs.length / 2);
  return xs.length % 2 ? xs[mid] : (xs[mid - 1] + xs[mid]) / 2;
}

function run(cmd, args, opts = {}) {
  return execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], ...opts });
}

/** Đọc rubric v1.1 một lần: khối JSON trong code block đầu tiên. */
let rubricCache = null;
export function loadRubric(file = RUBRIC_FILE) {
  if (rubricCache && rubricCache.file === file) return rubricCache.data;
  try {
    const text = fs.readFileSync(file, "utf8");
    const m = text.match(/```json\s*([\s\S]*?)```/i);
    const data = JSON.parse(m[1]);
    rubricCache = { file, data };
    return data;
  } catch {
    return null;
  }
}

function readKey() {
  if (process.env.CMD_API_KEY) return process.env.CMD_API_KEY.trim();
  try {
    for (const line of fs.readFileSync(ENV_FILE, "utf8").split("\n")) {
      const m = line.match(/^\s*CMD_API_KEY\s*=\s*(.+)\s*$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  } catch {}
  return "";
}

/** ffprobe: thời lượng + kích thước. Hỏng thì null. */
export function probe(videoPath) {
  try {
    const out = run("ffprobe", [
      "-v", "error", "-select_streams", "v:0",
      "-show_entries", "stream=width,height",
      "-show_entries", "format=duration",
      "-of", "json", videoPath,
    ]);
    const j = JSON.parse(out);
    const s = j.streams?.[0] || {};
    return { durationSec: Number(j.format?.duration) || 0, width: Number(s.width) || 0, height: Number(s.height) || 0 };
  } catch {
    return null;
  }
}

/** Tín hiệu đo được bằng máy để model không phải đoán A1/A9. */
export function measureSignals(videoPath) {
  const info = probe(videoPath) || { durationSec: 0, width: 0, height: 0 };
  const signals = { ...info, cutCount: 0, lufs: null, truePeak: null };
  // ffmpeg ghi số liệu ra STDERR (cả scdet metadata=print và ebur128 summary), nên phải đọc stderr,
  // không phải stdout. Dùng spawnSync để lấy cả hai mà không phụ thuộc mã thoát.
  const scd = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-nostats", "-i", videoPath, "-vf", "scdet=t=8,metadata=print", "-an", "-f", "null", "-"],
    { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
  );
  const scdText = `${scd.stdout || ""}\n${scd.stderr || ""}`;
  signals.cutCount = (scdText.match(/lavfi\.scd\.time/g) || []).length;

  const eb = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-nostats", "-i", videoPath, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"],
    { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
  );
  const ebText = `${eb.stdout || ""}\n${eb.stderr || ""}`;
  const iMatch = /I:\s*(-?[0-9.]+)\s*LUFS/.exec(ebText.slice(-4000));
  const tpMatch = /(?:Peak|True peak):\s*(-?[0-9.]+)\s*dBFS/.exec(ebText.slice(-4000));
  signals.lufs = iMatch ? Number(iMatch[1]) : null;
  signals.truePeak = tpMatch ? Number(tpMatch[1]) : null;
  return signals;
}

/** Trích `count` frame cách đều, mỗi frame rộng ≤ 1280, JPEG q6. Video ngắn vẫn ra đủ count file. */
export async function extractFrames(videoPath, outDir, count = 12) {
  fs.mkdirSync(outDir, { recursive: true });
  const info = probe(videoPath);
  const duration = Number(info?.durationSec) || 0;
  const files = [];
  for (let i = 0; i < count; i++) {
    const frac = count > 1 ? i / (count - 1) : 0;
    const at = Math.max(0, Math.min(duration - 0.05, duration * frac));
    const out = path.join(outDir, `frame-${String(i).padStart(2, "0")}.jpg`);
    try {
      execFileSync(
        "ffmpeg",
        ["-hide_banner", "-loglevel", "error", "-y", "-ss", at.toFixed(3), "-i", videoPath,
          "-frames:v", "1", "-vf", "scale='min(1280,iw)':-2", "-q:v", "6", out],
        { stdio: ["ignore", "ignore", "pipe"] },
      );
      if (fs.existsSync(out) && fs.statSync(out).size > 0) files.push(out);
    } catch {
      // frame lỗi thì bỏ, không làm hỏng cả lần chấm
    }
  }
  return files;
}

function criteriaPrompt(rubric) {
  const lines = [];
  if (rubric?.cach_tinh) lines.push(`CÁCH TÍNH: ${rubric.cach_tinh}`);
  for (const c of rubric?.rubric || []) {
    lines.push(`- ${c.id} ${c.ten} (trọng số ${WEIGHTS[c.id] ?? "?"}/100) — câu hỏi: ${c.cau_hoi}`);
    for (const [level, desc] of Object.entries(c.muc || {})) lines.push(`    mức ${level}: ${desc}`);
  }
  return lines.join("\n");
}

function internalLawsPrompt() {
  return INTERNAL_LAWS.map(
    (law) => `- ${law.title}: ${law.rules.map((r) => String(r)).join(" · ")}`,
  ).join("\n");
}

function buildSystemPrompt() {
  const rubric = loadRubric();
  return [
    "Bạn là giám khảo độc lập chấm video dọc 1080x1920 theo RUBRIC THẨM MỸ v1.1 của SoKinL AI.",
    "Chấm từng tiêu chí độc lập, mỗi tiêu chí chọn ĐÚNG MỘT mức 0-4.",
    criteriaPrompt(rubric),
    "NGOÀI RA chấm điểm nội lực (thang đúng trọng số, không làm tròn quá 1 chữ số):",
    internalLawsPrompt(),
    'Chỉ trả về MỘT JSON object, không giải thích ngoài JSON:',
    '{"diem":0,"muc":{"A1":0,"A2":0,"A3":0,"A4":0,"A5":0,"A6":0,"A7":0,"A8":0,"A9":0,"A10":0},' +
      '"ly_do":{"A1":"đo được gì, tại sao mức này","A2":"..."},' +
      '"flaws":["tối đa 3 lỗi cụ thể, mỗi lỗi ≤120 ký tự"],' +
      '"noi_luc":{"inspiration":0.0,"clarity":0.0,"dna":0.0,"ly_do":"≤200 ký tự"},' +
      '"luat_cho_luot_sau":["tối đa 2 luật mệnh lệnh, đo được, mỗi luật ≤200 ký tự"]}',
    'Nếu video KHÔNG có transcript, hãy ghi rõ "thiếu transcript" và chỉ chấm trên hình + số đo.',
    "Không bịa số liệu. Không chấm phần nội dung đúng sai sự thật vì bạn chỉ có hình và số đo.",
  ].join("\n");
}

function buildUserPrompt({ videoPath, kitId, shift, signals, transcript, frameCount }) {
  return [
    `VIDEO: ${path.basename(videoPath)}`,
    `KIT: ${kitId || "không rõ"}${shift ? ` · CA ${shift}` : ""}`,
    `THỜI LƯỢNG: ${signals.durationSec}s · KHUNG: ${signals.width}x${signals.height}`,
    `SỐ MỐC CẮT (ffmpeg scdet t=8): ${signals.cutCount}`,
    `ÂM THANH: ${signals.lufs ?? "?"} LUFS · true peak ${signals.truePeak ?? "?"} dBTP`,
    `SỐ FRAME GỬI KÈM: ${frameCount}`,
    transcript
      ? `TRANSCRIPT:\n${transcript.slice(0, 4000)}`
      : "TRANSCRIPT: KHÔNG CÓ (thiếu transcript, chỉ chấm trên hình và số đo)",
  ].join("\n");
}

function imagesToParts(images) {
  const parts = [];
  for (const file of images.slice(0, 12)) {
    try {
      const buf = fs.readFileSync(file);
      parts.push({ type: "image_url", image_url: { url: `data:image/jpeg;base64,${buf.toString("base64")}` } });
    } catch {}
  }
  return parts;
}

async function callOnce({ model, system, user, images, timeoutMs = 120_000 }) {
  const key = readKey();
  if (!key) return { ok: false, reason: "no_api_key" };
  if (images.length && !VISION_CAPABLE.has(model)) return { ok: false, reason: "fallback_no_vision", model };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        max_tokens: 8000,
        messages: [
          { role: "system", content: system },
          { role: "user", content: [{ type: "text", text: user }, ...imagesToParts(images)] },
        ],
      }),
      signal: ctrl.signal,
    });
    const raw = await res.text();
    if (!res.ok) return { ok: false, reason: `http_${res.status}`, error: raw.slice(0, 200), model };
    let data = null;
    try {
      data = JSON.parse(raw);
    } catch {}
    const out = data?.choices?.[0]?.message?.content;
    const text = Array.isArray(out) ? out.map((p) => p?.text || "").join("\n") : String(out || "");
    if (!text.trim()) return { ok: false, reason: "empty_content", model };
    return { ok: true, text, model };
  } catch (err) {
    return { ok: false, reason: err?.name === "AbortError" ? "timeout" : String(err?.message || err), model };
  } finally {
    clearTimeout(timer);
  }
}

const defaultCallModel = async (args) => {
  let last = null;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    last = await callOnce({ ...args, model: MODEL });
    if (last.ok) return last;
    // Thiếu vision thì gọi lại cũng vô ích (cùng model), dừng ngay.
    if (last.reason === "fallback_no_vision") return last;
  }
  return last;
};

function validPayload(obj) {
  if (!obj || typeof obj !== "object") return false;
  const muc = obj.muc;
  if (!muc || typeof muc !== "object") return false;
  for (const id of CRITERIA) {
    const v = Number(muc[id]);
    if (!Number.isFinite(v) || v < 0 || v > 4) return false;
  }
  return true;
}

/**
 * Chấm một video. Lỗi bất kỳ (không frame, model hỏng, JSON hỏng cả 3 lần) -> null, không ném.
 * @returns {Promise<null|{diem:number,muc:object,ly_do:object,flaws:string[],noi_luc:object|null,
 *   luat_cho_luot_sau:string[]|null,cong_cu:string[],model:string,at:string,spread:number,unstable:boolean}>}
 */
export async function scoreVideo({
  videoPath,
  kitId = null,
  shift = null,
  transcriptPath = null,
  root = ROOT,
  callModel = defaultCallModel,
  extractFrames: extract = extractFrames,
  runs = 3,
} = {}) {
  const abs = path.isAbsolute(videoPath) ? videoPath : path.join(root, videoPath);
  // Chỉ kiểm file khi dùng bộ trích frame thật; test bơm extractor giả nên không cần file tồn tại.
  const usingDefaultExtractor = extract === extractFrames;
  if (usingDefaultExtractor && !fs.existsSync(abs)) return null;
  const signals = usingDefaultExtractor ? measureSignals(abs) : probe(abs) || { durationSec: 0, width: 0, height: 0, cutCount: 0, lufs: null, truePeak: null };
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const outDir = path.join(root, "tmp", "rubric", `${shift || "ca"}-${stamp}`);
  let frames = [];
  try {
    frames = await extract(abs, outDir, 12);
  } catch {
    frames = [];
  }
  if (!frames.length) return null;

  let transcript = null;
  if (transcriptPath) {
    try {
      transcript = fs.readFileSync(path.isAbsolute(transcriptPath) ? transcriptPath : path.join(root, transcriptPath), "utf8");
    } catch {
      transcript = null;
    }
  }

  const system = buildSystemPrompt();
  const user = buildUserPrompt({ videoPath: abs, kitId, shift, signals, transcript, frameCount: frames.length });

  const runsOut = [];
  let lastModel = MODEL;
  const collect = async (times) => {
    for (let i = 0; i < times; i++) {
      const res = await callModel({ system, user, images: frames, timeoutMs: 120_000 });
      if (!res?.ok) continue;
      if (res.model) lastModel = res.model;
      const obj = parseModelJson(res.text);
      if (!validPayload(obj)) continue;
      runsOut.push(obj);
    }
  };
  await collect(Math.max(1, runs));

  // Chấm thêm khi kết quả bất ổn: 3 lần là mức rẻ, nhưng nếu 3 lần lệch nhau > 2 điểm thì chấm
  // thêm tối đa 2 lần nữa và lấy trung vị của cả 5. Chỉ trả tiền thêm cho video khó chấm.
  const spreadOf = (list) => {
    const ds = list.map((r) => computeDiem(r.muc));
    return ds.length ? Number((Math.max(...ds) - Math.min(...ds)).toFixed(1)) : 0;
  };
  if (runsOut.length >= 2 && spreadOf(runsOut) > 2 && runsOut.length < 5) {
    await collect(5 - runsOut.length);
  }
  if (!runsOut.length) return null;

  const muc = {};
  for (const id of CRITERIA) muc[id] = median(runsOut.map((r) => Number(r.muc[id])));
  const diem = computeDiem(muc);
  const perRun = runsOut.map((r) => computeDiem(r.muc));
  const spread = Number((Math.max(...perRun) - Math.min(...perRun)).toFixed(1));

  // Lấy lý do/luật từ lần chấm gần trung vị nhất, để lời giải thích khớp với điểm đã chọn.
  const closest = runsOut[perRun.indexOf(perRun.reduce((best, x) => (Math.abs(x - diem) < Math.abs(best - diem) ? x : best), perRun[0]))];
  const noiLucRaw = closest?.noi_luc || {};
  const noi_luc = {
    inspiration: Number(noiLucRaw.inspiration) || 0,
    clarity: Number(noiLucRaw.clarity) || 0,
    dna: Number(noiLucRaw.dna) || 0,
    ly_do: typeof noiLucRaw.ly_do === "string" ? noiLucRaw.ly_do.slice(0, 300) : null,
  };

  return {
    diem,
    muc,
    ly_do: closest?.ly_do || {},
    flaws: Array.isArray(closest?.flaws) ? closest.flaws.slice(0, 3).map((f) => String(f)) : [],
    noi_luc,
    luat_cho_luot_sau: Array.isArray(closest?.luat_cho_luot_sau)
      ? closest.luat_cho_luot_sau.slice(0, 2).map((r) => String(r).slice(0, 200))
      : null,
    cong_cu: ["ffprobe", "ffmpeg scdet=t=8", "ffmpeg ebur128", "12 frame JPEG q6", `llm:${lastModel}`],
    model: lastModel,
    at: new Date().toISOString(),
    spread,
    unstable: spread > 2,
    framesDir: outDir,
  };
}

export { defaultCallModel, buildSystemPrompt, buildUserPrompt };
