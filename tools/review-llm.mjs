#!/usr/bin/env node
// tools/review-llm.mjs — Reviewer AI cho SoKinL Studio. Một model duy nhất: deepseek/deepseek-v4.1-flash
// (Thinking + Vision 1M token, cache rẻ trên gói GOAT Command-Code, giảm tải cho Mac mini).
//
//   node tools/review-llm.mjs <packet.md>          # cwd = thư mục project
//
// Luật anh Long 13/11/2026: qua Command Code chỉ gọi deepseek/deepseek-v4.1-flash. Không model nào khác,
// không đổi model qua biến môi trường. Không có chuỗi dự phòng.
//   - max_tokens mặc định 8000, đổi bằng REVIEW_MAX_TOKENS nhưng sàn cứng 6000. Model có phần suy nghĩ
//     (reasoning) chiếm token; mức 1200 cũ làm `content` rỗng với finish_reason=length.
//   - Mỗi packet tối đa 3 lần gọi cùng model khi: content rỗng, lỗi mạng/quá giờ, HTTP 429, HTTP >= 500.
//     Lỗi 4xx khác (401, 403...) thì dừng ngay, không thử lại.
//
// Key đọc từ .agents/state/cmdcode.env (CMD_API_KEY).
// In JSON verdict ra stdout để app/reviewer.mjs parse; log chạy ghi ra stderr.

import { readFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WORKSPACE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENV_FILE = path.join(WORKSPACE, ".agents/state/cmdcode.env");
const BASE = process.env.CMD_BASE_URL || "https://api.commandcode.ai/provider/v1";
const TIMEOUT_MS = Number(process.env.REVIEW_TIMEOUT_MS || 90_000);
// Một model duy nhất cho mọi packet (chữ lẫn ảnh) — không có đường đổi model.
const MODEL = "deepseek/deepseek-v4.1-flash";
// Sàn cứng 6000: dưới mức đó phần suy nghĩ ăn hết token, `content` rỗng.
const MAX_TOKENS = Math.max(6000, Number(process.env.REVIEW_MAX_TOKENS) || 8000);
const MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 2500;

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

async function callModel({ text, images, cwd, key }) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${BASE}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.2,
        max_tokens: MAX_TOKENS,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: contentFor(text, images, cwd) },
        ],
      }),
      signal: ctrl.signal,
    });
    const raw = await res.text();
    if (!res.ok) {
      // 429 và >= 500 thì thử lại; 4xx khác (401, 403...) là lỗi cấu hình/quyền: dừng ngay.
      const retryable = res.status === 429 || res.status >= 500;
      return { ok: false, status: res.status, error: raw.slice(0, 300), retryable };
    }
    let data = null;
    try {
      data = JSON.parse(raw);
    } catch {}
    const out = data?.choices?.[0]?.message?.content;
    const flat = Array.isArray(out) ? out.map((p) => p?.text || "").join("\n") : String(out || "");
    if (!flat.trim()) return { ok: false, status: 200, error: "empty content", retryable: true };
    return { ok: true, text: flat };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: err.name === "AbortError" ? "timeout" : String(err.message || err),
      retryable: true,
    };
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

  log(`packet=${path.basename(packetPath)} images=${images.length} model=${MODEL}`);

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    log(`→ ${MODEL} (lần ${attempt})`);
    const r = await callModel({ text, images, cwd, key });
    if (r.ok) {
      log(`✓ ${MODEL}`);
      process.stdout.write(r.text.trim() + "\n");
      return;
    }
    log(`✕ ${MODEL} [${r.status}] ${String(r.error).slice(0, 160)}`);
    if (!r.retryable || attempt === MAX_ATTEMPTS) break;
    await new Promise((res) => setTimeout(res, RETRY_DELAY_MS));
  }
  log(`hết lượt gọi ${MODEL} — không stamp gate`);
  process.exit(1);
}

main();
