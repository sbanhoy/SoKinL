#!/usr/bin/env node
// review-llm.mjs — reviewer AI cho SoKinL studio, chạy 24/7 bằng model FREE (beam:free).
//
//   node tools/review-llm.mjs <packet.md>          # cwd = thư mục project
//
// Chiến lược (theo yêu cầu: free trước, Gemini 3.8 chỉ khi cần):
//   1. Không có ảnh  → beam:free  →  laguna-s-2.1-free  →  gemini-3.8-flash
//   2. Có ảnh (gate B) → gemini-3.8-flash (nhìn được frame)  →  beam:free (degraded, chỉ đọc text)
//
// Key đọc từ .agents/state/cmdcode.env (CMD_API_KEY) — không cần export env, không cần key Google riêng.
// In JSON verdict ra stdout để app/reviewer.mjs parse; log chạy ghi ra stderr.

import { readFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WORKSPACE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENV_FILE = path.join(WORKSPACE, ".agents/state/cmdcode.env");
const BASE = process.env.CMD_BASE_URL || "https://api.commandcode.ai/provider/v1";
const TIMEOUT_MS = Number(process.env.REVIEW_TIMEOUT_MS || 90_000);

function log(msg) {
  process.stderr.write(`[review-llm] ${msg}\n`);
}

function readKey() {
  if (process.env.CMD_API_KEY) return process.env.CMD_API_KEY.trim();
  try {
    for (const line of readFileSync(ENV_FILE, "utf8").split("\n")) {
      const m = line.match(/^\s*CMD_API_KEY\s*=\s*(.+)\s*$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  } catch {}
  return "";
}

function findImages(text, cwd) {
  const out = [];
  const re = /(?:^|[\s("'`[])([A-Za-z0-9_\-./]+\.(?:png|jpe?g|webp))/gi;
  for (const m of text.matchAll(re)) {
    const rel = m[1];
    if (out.includes(rel)) continue;
    const full = path.resolve(cwd, rel);
    try {
      const st = statSync(full);
      if (!st.isFile() || st.size > 4 * 1024 * 1024) continue;
    } catch {
      continue;
    }
    out.push(rel);
    if (out.length >= 4) break;
  }
  return out;
}

const SYSTEM = `Bạn là reviewer độc lập cho video dọc 1080x1920 (TikTok/Reels).
Bạn nhận một packet gồm: mô tả cảnh, lời thoại, thời lượng, số liệu QC và (nếu có) ảnh frame.
Hãy soi 4 thứ: (1) chữ có bị tràn/che/khuất vùng an toàn không; (2) số liệu/nhãn có tự mâu thuẫn không;
(3) tiếng Việt có sai chính tả/dấu không; (4) nội dung có bịa claim không chứng cứ không.
CHỈ trả về đúng một JSON object, không giải thích ngoài JSON:
{"verdict":"pass"|"fail","notes":"<=400 ký tự","defects":["..."]}
Nếu không có ảnh, chỉ đánh giá phần chữ và ghi rõ trong notes: "text-only review".`;

function contentFor(text, images, cwd) {
  if (!images.length) return [{ type: "text", text }];
  const parts = [{ type: "text", text }];
  for (const rel of images) {
    try {
      const buf = readFileSync(path.resolve(cwd, rel));
      const mime = rel.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg";
      parts.push({ type: "image_url", image_url: { url: `data:${mime};base64,${buf.toString("base64")}` } });
    } catch {}
  }
  return parts;
}

async function callModel({ model, text, images, cwd, key }) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${BASE}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 1200,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: contentFor(text, images, cwd) },
        ],
      }),
      signal: ctrl.signal,
    });
    const raw = await res.text();
    if (!res.ok) return { ok: false, status: res.status, error: raw.slice(0, 300) };
    let data = null;
    try {
      data = JSON.parse(raw);
    } catch {}
    const out = data?.choices?.[0]?.message?.content;
    const flat = Array.isArray(out) ? out.map((p) => p?.text || "").join("\n") : String(out || "");
    if (!flat.trim()) return { ok: false, status: 200, error: "empty content" };
    return { ok: true, text: flat };
  } catch (err) {
    return { ok: false, status: 0, error: err.name === "AbortError" ? "timeout" : String(err.message || err) };
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const packetPath = process.argv[2];
  if (!packetPath) {
    log("usage: node tools/review-llm.mjs <packet.md>");
    process.exit(2);
  }
  const cwd = process.cwd();
  let text = "";
  try {
    text = readFileSync(packetPath, "utf8");
  } catch (err) {
    log(`không đọc được packet: ${err.message}`);
    process.exit(2);
  }
  const key = readKey();
  if (!key) {
    log("thiếu CMD_API_KEY (.agents/state/cmdcode.env)");
    process.exit(2);
  }
  const images = findImages(text, cwd);
  const free = ["reflection/beam:free", "poolside/laguna-s-2.1-free"];
  const vision = process.env.REVIEW_VISION_MODEL || "google/gemini-3.8-flash";
  const chain = images.length ? [vision, ...free] : [...free, vision];

  log(`packet=${path.basename(packetPath)} images=${images.length} chain=${chain.join(" → ")}`);

  for (const model of chain) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      log(`→ ${model} (lần ${attempt})`);
      const r = await callModel({ model, text, images: model === vision ? images : [], cwd, key });
      if (r.ok) {
        log(`✓ ${model}`);
        process.stdout.write(r.text.trim() + "\n");
        return;
      }
      log(`✕ ${model} [${r.status}] ${String(r.error).slice(0, 160)}`);
      const retryable = r.status === 0 || r.status === 429 || r.status >= 500;
      if (!retryable || attempt === 2) break;
      await new Promise((res) => setTimeout(res, 2500));
    }
  }
  log("tất cả model đều lỗi — không stamp gate");
  process.exit(1);
}

main();
