#!/usr/bin/env node
// tools/review-llm.mjs — Reviewer AI cho SoKinL Studio. Một model duy nhất: deepseek/deepseek-v4.1-flash
// (Thinking + Vision 1M token, cache rẻ trên gói GOAT Command-Code, giảm tải cho Mac mini).
//
//   node tools/review-llm.mjs <packet.md>          # cwd = thư mục project
//
// Luật anh Long 13/11/2026: mọi lời gọi LLM qua cổng chung `tools/llm/gateway.mjs`, chỉ
// `deepseek/deepseek-v4.1-flash`. Không model nào khác, không đổi model qua biến môi trường.
// Không có chuỗi dự phòng.
//   - max_tokens 8000 (cổng tự nâng sàn lên 6000): model có phần suy nghĩ (reasoning) chiếm token,
//     mức 1200 cũ làm `content` rỗng với finish_reason=length.
//   - Cổng tự thử lại cùng model tối đa 3 lần khi: content rỗng, lỗi mạng/quá giờ, HTTP 429, HTTP >= 500.
//     Lỗi 4xx khác (401, 403...) thì dừng ngay. Deadline tổng 240 s cho mọi lần thử.
//
// Key: cổng đọc CMD_API_KEY trong .agents/state/cmdcode.env.
// In JSON verdict ra stdout để app/reviewer.mjs parse; log chạy ghi ra stderr.

import { readFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chat } from "./llm/gateway.mjs";

const WORKSPACE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENV_FILE = path.join(WORKSPACE, ".agents/state/cmdcode.env");
// Một model duy nhất cho mọi packet (chữ lẫn ảnh) — không có đường đổi model.
const MODEL = "deepseek/deepseek-v4.1-flash";
const MAX_TOKENS = 8000;
const TIMEOUT_MS = 240_000;
const MAX_ATTEMPTS = 3;

function log(msg) {
  process.stderr.write(`[review-llm] ${msg}\n`);
}

/** Có khoá Command Code thì mới gọi mạng; không in giá trị khoá. */
function hasKey() {
  if (String(process.env.CMD_API_KEY || "").trim()) return true;
  try {
    if (!existsSync(ENV_FILE)) return false;
    for (const line of readFileSync(ENV_FILE, "utf8").split("\n")) {
      const m = line.match(/^\s*CMD_API_KEY\s*=\s*(.+)\s*$/);
      if (m && m[1].trim()) return true;
    }
  } catch {}
  return false;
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
  if (!hasKey()) {
    log("thiếu CMD_API_KEY (.agents/state/cmdcode.env)");
    process.exit(2);
  }
  const images = findImages(text, cwd);

  log(`packet=${path.basename(packetPath)} images=${images.length} model=${MODEL}`);
  log(`→ ${MODEL} (lần 1)`);

  let r;
  try {
    r = await chat({
      caller: "review-llm",
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: contentFor(text, images, cwd) },
      ],
      maxTokens: MAX_TOKENS,
      timeoutMs: TIMEOUT_MS,
      attempts: MAX_ATTEMPTS,
    });
  } catch (err) {
    r = { ok: false, status: 0, attempts: 0, error: String(err?.message || err) };
  }

  if (r.ok) {
    log(`✓ ${MODEL} (attempts=${r.attempts})`);
    process.stdout.write(String(r.text).trim() + "\n");
    return;
  }
  log(`✕ ${MODEL} [${r.status}] ${String(r.error).slice(0, 160)} (attempts=${r.attempts})`);
  log(`hết lượt gọi ${MODEL} — không stamp gate`);
  process.exit(1);
}

main();
