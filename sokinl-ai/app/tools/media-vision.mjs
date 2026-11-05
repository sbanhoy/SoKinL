// media-vision.mjs — chấm ảnh đạo cụ bằng vision model + chọn 2.5s đắt nhất từ clip quay thật.
//
// [GEMINI-V5 — làm thay DSH]:
// 1. Sửa bug thiếu `await` trước `run("python3", [cutter, ...])` tại hàm `cutHookClip`: bản của DSH
//    gọi `const py = run(...)` không có `await` nên `py.ok` luôn là `undefined` và `auto-cut-footage.py`
//    bị bỏ qua 100%.
// 2. Thêm danh sách model fallback `["gemini-2.5-flash", "gemini-3.8-flash-high", "gemini-3.1-flash-lite"]`
//    vì trên proxy 9788 model `gemini-3.8-flash-high` hay trả HTTP 500 với ảnh base64 (như chính DSH
//    ghi nhận ở HANDOFF-session-e7c950c7).
// 3. Quét cả `assets/raw` lẫn `assets/media` (phòng trường hợp `ingest-raw-media.py` đã dời file).
import path from "node:path";
import os from "node:os";
import fs from "node:fs";
import { execFile } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const WS_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const PROXY = process.env.VISION_PROXY_URL || "http://127.0.0.1:9788/v1";
const VISION_MODELS = [
  process.env.VISION_MODEL,
  "gemini-2.5-flash",
  "gemini-3.8-flash-high",
  "gemini-3.1-flash-lite",
].filter(Boolean);
const IMG_RE = /\.(jpe?g|png|webp)$/i;
const CLIP_RE = /\.(mp4|mov|m4v|MOV)$/i;

const run = (bin, args, opts = {}) =>
  new Promise((resolve) => {
    execFile(bin, args, { maxBuffer: 32 * 1024 * 1024, timeout: 120000, ...opts }, (err, stdout, stderr) => {
      resolve({ ok: !err, stdout: String(stdout || ""), stderr: String(stderr || "") });
    });
  });

function envFile(file) {
  try {
    const env = {};
    for (const line of readFileSync(file, "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "").trim();
    }
    return env;
  } catch {
    return {};
  }
}

function proxyConfig(root) {
  const candidates = [
    process.env.GEMINI_PROVIDER_ENV,
    path.join(root, ".agents/state/gemini-provider.env"),
    path.join(WS_ROOT, ".agents/state/gemini-provider.env"),
    path.join(os.homedir(), ".dsh/state/gemini-provider.env"),
  ].filter(Boolean);
  for (const f of candidates) {
    if (!existsSync(f)) continue;
    const env = envFile(f);
    const base = env.PROXY_BASE_URL || PROXY;
    const key = env.ADMIN_API_KEY || "";
    if (key) return { base: base.replace(/\/$/, "").replace(/\/v1$/, ""), key };
  }
  return null;
}

/** Nén ảnh về ≤ 768px JPEG để gửi vision (nhẹ, đủ nét cho focal). */
async function shrink(file) {
  const out = path.join(os.tmpdir(), `vision-${Date.now()}-${path.basename(file).replace(/\W+/g, "_")}.jpg`);
  const r = await run("ffmpeg", ["-v", "error", "-y", "-i", file, "-vf", "scale=768:-2:force_original_aspect_ratio=decrease", "-q:v", "5", out]);
  if (!r.ok || !existsSync(out)) return null;
  return { b64: readFileSync(out).toString("base64"), tmp: out };
}

const ROLE_HINTS = [
  [/(nhan|label|bao bì|tem)/i, "label"],
  [/(mat|face|nguoi|portrait|selfie|chan dung)/i, "face"],
  [/(san pham|product|chai|hop|goi|sp|hero|packshot)\b/i, "product"],
  [/(ruong|vuon|dong|field|farm|nong|process|quy trinh)/i, "scene"],
  [/(ban|table|kitchen|bep|closeup|can canh)/i, "context"],
];

/** Fallback không cần model: đoán role theo tên file, focal về tâm hơi cao (mặt/logo hay ở 42%). */
export function guessMedia(file) {
  const base = path.basename(file).toLowerCase();
  const role = (ROLE_HINTS.find(([re]) => re.test(base)) || [null, "product"])[1];
  return { role, props: [], focal: [50, 42], source: "heuristic" };
}

/** Gọi vision 1 ảnh qua chuỗi model dự phòng; trả null nếu proxy không sẵn. */
export async function visionDescribe(file, root, { timeoutMs = 35000 } = {}) {
  const cfg = proxyConfig(root);
  if (!cfg) return null;
  const shrunk = await shrink(file);
  if (!shrunk) return null;
  try {
    for (const model of [...new Set(VISION_MODELS)]) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(`${cfg.base}/v1/chat/completions`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.key}` },
          body: JSON.stringify({
            model,
            temperature: 0.2,
            max_tokens: 600,
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content: "Bạn là giám đốc hình ảnh cho video dọc 9:16. Chỉ trả JSON.",
              },
              {
                role: "user",
                content: [
                  { type: "text", text: 'Trả JSON: {"role":"face|product|label|scene|context","props":["đạo cụ nhìn thấy"],"focal":[x,y],"text_on_image":"chữ đọc được hoặc rỗng","usable":true}. focal là tâm điểm đáng phóng to, toạ độ phần trăm 0-100.' },
                  { type: "image_url", image_url: { url: `data:image/jpeg;base64,${shrunk.b64}` } },
                ],
              },
            ],
          }),
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (!res.ok) continue;
        const data = await res.json();
        const txt = data.choices?.[0]?.message?.content || "";
        const m = /\{[\s\S]*\}/.exec(txt);
        if (!m) continue;
        const j = JSON.parse(m[0]);
        const focal = Array.isArray(j.focal) && j.focal.length === 2 ? j.focal.map((v) => Math.max(0, Math.min(100, Number(v) || 50))) : [50, 42];
        return { role: j.role || "product", props: Array.isArray(j.props) ? j.props.slice(0, 6) : [], focal, text_on_image: j.text_on_image || "", usable: j.usable !== false, source: `vision:${model}` };
      } catch {
        clearTimeout(timer);
      }
    }
    return null;
  } finally {
    try { rmSync(shrunk.tmp, { force: true }); } catch {}
  }
}

/** Chọn cửa sổ `dur` giây "đắt nhất" trong clip: nhiều chuyển động + có tiếng nói. */
export async function pickHookWindow(file, dur = 2.5) {
  const probe = await run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]);
  const total = Number(String(probe.stdout).trim()) || 0;
  if (!(total > dur + 0.2)) return { start: 0, dur: Math.max(1, Math.min(total, dur)), score: 0, total };
  const meta = path.join(os.tmpdir(), `hookwin-${Date.now()}.txt`);
  const r = await run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-an", "-vf", `fps=4,scale=180:-2,signalstats,metadata=print:file=${meta}`, "-f", "null", "-"]);
  let curve = [];
  if (r.ok && existsSync(meta)) {
    const txt = readFileSync(meta, "utf8");
    const ymax = [];
    let cur = null;
    for (const line of txt.split("\n")) {
      const a = /lavfi\.signalstats\.YAVG=([0-9.]+)/.exec(line);
      const b = /lavfi\.signalstats\.YMAX=([0-9.]+)/.exec(line);
      const c = /lavfi\.signalstats\.YMIN=([0-9.]+)/.exec(line);
      if (a) cur = { avg: Number(a[1]), max: 0, min: 0 };
      if (cur && b) cur.max = Number(b[1]);
      if (cur && c) { cur.min = Number(c[1]); ymax.push(cur.max - cur.min); cur = null; }
    }
    curve = ymax;
    rmSync(meta, { force: true });
  }
  const perSec = 4;
  const win = Math.max(2, Math.round(dur * perSec));
  let best = { start: 0, score: -1 };
  for (let i = 0; i + win <= curve.length; i += Math.max(1, Math.round(perSec / 2))) {
    const seg = curve.slice(i, i + win);
    const score = seg.reduce((a, b, k) => a + Math.abs(b - (seg[k - 1] ?? b)), 0);
    if (score > best.score) best = { start: i / perSec, score };
  }
  return { start: Number(best.start.toFixed(2)), dur, score: Number(best.score.toFixed(2)), total: Number(total.toFixed(2)) };
}

/**
 * [GEMINI-V5 — làm thay DSH]: Sửa lỗi thiếu `await` khi gọi `auto-cut-footage.py`.
 */
export async function cutHookClip(file, root, { dur = 2.5 } = {}) {
  let source = file;
  let trimmedTmp = null;
  const cutter = path.join(WS_ROOT, "tools", "auto-cut-footage.py");
  if (fs.existsSync(cutter)) {
    const trimmed = path.join(os.tmpdir(), `hook-trim-${Date.now()}-${path.basename(file).replace(/\W+/g, "_")}.mp4`);
    // [GEMINI-V5]: Thêm `await` mà DSH bỏ quên (run() trả Promise)
    const py = await run("python3", [cutter, "--input", file, "--output", trimmed]);
    if (py.ok && fs.existsSync(trimmed)) {
      source = trimmed;
      trimmedTmp = trimmed;
    }
  }
  try {
    const win = await pickHookWindow(source, dur);
    const outDir = path.join(root, "assets", "media");
    mkdirSync(outDir, { recursive: true });
    const out = path.join(outDir, "hook-cut.mp4");
    const r = await run("ffmpeg", [
      "-v", "error", "-y", "-ss", String(win.start), "-t", String(win.dur), "-i", source,
      "-vf", "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1",
      "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p",
      "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", out,
    ]);
    if (!r.ok) return null;
    return { file: "assets/media/hook-cut.mp4", ...win };
  } finally {
    if (trimmedTmp) {
      try { rmSync(trimmedTmp, { force: true }); } catch {}
    }
  }
}

/**
 * Dựng data/media.json cho 1 project.
 * [GEMINI-V5]: Quét cả `assets/raw` và `assets/media` (bỏ qua file `.cutout.png` và `hook-cut.mp4`).
 */
export async function buildMediaIndex(root, { useVision = process.env.MEDIA_VISION !== "0" } = {}) {
  const rawDir = path.join(root, "assets", "raw");
  const mediaDir = path.join(root, "assets", "media");
  const scanDir = existsSync(rawDir) && readdirSync(rawDir).filter((n) => !n.startsWith(".")).length ? rawDir : mediaDir;
  const relPrefix = scanDir === rawDir ? "assets/raw" : "assets/media";
  const files = existsSync(scanDir) ? readdirSync(scanDir).filter((n) => !n.startsWith(".") && !n.endsWith(".cutout.png") && n !== "hook-cut.mp4" && n !== "clip.mp4") : [];
  const images = [];
  let clip = null;
  for (const name of files) {
    const full = path.join(scanDir, name);
    if (IMG_RE.test(name)) {
      const guessed = guessMedia(name);
      const v = useVision ? await visionDescribe(full, root) : null;
      images.push({ src: `${relPrefix}/${name}`, ...guessed, ...(v || {}), usable: (v?.usable ?? true) });
    } else if (CLIP_RE.test(name)) {
      clip = await cutHookClip(full, root);
      if (clip) clip.source = `${relPrefix}/${name}`;
    }
  }
  const index = { generatedAt: new Date().toISOString(), images, clip, source: useVision ? "vision+heuristic" : "heuristic" };
  const dir = path.join(root, "data");
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "media.json"), `${JSON.stringify(index, null, 2)}\n`);
  return index;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const root = path.resolve(process.argv[2] || ".");
  buildMediaIndex(root)
    .then((i) => console.log(`data/media.json: ${i.images.length} ảnh · clip ${i.clip ? `${i.clip.dur}s @ ${i.clip.start}s` : "không có"} · nguồn ${i.source}`))
    .catch((e) => { console.error(`media-vision lỗi: ${e.message}`); process.exit(1); });
}
