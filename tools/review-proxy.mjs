#!/usr/bin/env node
// review-proxy.mjs — reviewer AI nhanh cho SoKinL studio, đi thẳng proxy Antigravity local
// (OpenAI-compatible, có vision, quota free) thay vì bật `agy` (agent đầy đủ, hay treo 5–10 phút).
//
//   node tools/review-proxy.mjs <packet.md>     # cwd = thư mục project
//
// - Đọc packet + tối đa 4 ảnh được nhắc trong packet (data-URL base64) → POST /v1/chat/completions.
// - Timeout cứng (mặc định 90s); lỗi/timeout thì exit != 0 để `app/reviewer.mjs` rơi xuống backend kế.
// - In JSON verdict ra stdout; log ra stderr. Không sửa file nào trong project.
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WORKSPACE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENV_FILE = path.join(WORKSPACE, ".agents", "state", "gemini-provider.env");

const log = (m) => process.stderr.write(`[review-proxy] ${m}\n`);

function loadProviderEnv() {
  const out = { ...process.env };
  if (!out.ADMIN_API_KEY && existsSync(ENV_FILE)) {
    for (const line of readFileSync(ENV_FILE, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      const v = m[2].replace(/^["']|["']$/g, "");
      if (!(m[1] in process.env)) out[m[1]] = v;
    }
  }
  return out;
}

const SYSTEM = `Bạn là reviewer độc lập cho video dọc 1080x1920 (TikTok/Reels).
Bạn nhận packet: mô tả cảnh, lời thoại, thời lượng, số liệu QC và (nếu có) ảnh frame.
Soi 4 thứ: (1) chữ tràn/che/khuất vùng an toàn 320px dưới; (2) số liệu/nhãn tự mâu thuẫn;
(3) tiếng Việt sai chính tả/dấu; (4) claim không có chứng cứ (bịa số, bịa nguồn).
Quy tắc: chỉ dùng packet + ảnh đính kèm, không suy đoán ngoài bằng chứng. Nếu có ảnh thì phải xem ảnh trước.
Bắt đầu câu trả lời NGAY bằng dấu ngoặc nhọn mở và kết thúc bằng dấu ngoặc nhọn đóng — không viết checklist, không giải thích,
không markdown, không tự suy luận dài trước khi trả lời.
Đúng một JSON object:
{"verdict":"pass"|"fail","notes":"<=400 ký tự","defects":["..."]}`;

function extractObject(raw) {
  const s = String(raw || "");
  const fenced = [...s.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)].map((m) => m[1]);
  const spans = [...s.matchAll(/\{[\s\S]*?\}/g)].map((m) => m[0]);
  for (const c of [...fenced.reverse(), ...spans.reverse()]) {
    try {
      const o = JSON.parse(c);
      if (o && (o.verdict === "pass" || o.verdict === "fail")) {
        return { verdict: o.verdict, notes: String(o.notes || "").slice(0, 4000), defects: Array.isArray(o.defects) ? o.defects.map(String).slice(0, 30) : [] };
      }
    } catch {}
  }
  // JSON bị cắt (model hết token): vẫn lấy được phán quyết thay vì mất trắng.
  const vm = s.match(/"verdict"\s*:\s*"(pass|fail)"/i);
  if (vm) {
    const nm = s.match(/"notes"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    return {
      verdict: vm[1].toLowerCase(),
      notes: (nm ? nm[1] : "(JSON bị cắt — chỉ đọc được verdict)").slice(0, 4000),
      defects: [],
      truncated: true,
    };
  }
  return null;
}

function imagesFrom(packetText, cwd) {
  const out = [];
  const re = /(?:^|[\s("'`[])([A-Za-z0-9_\-./]+\.(?:png|jpe?g|webp))/gi;
  for (const m of String(packetText).matchAll(re)) {
    const rel = m[1];
    if (out.includes(rel)) continue;
    const p = path.resolve(cwd, rel);
    try {
      const buf = readFileSync(p);
      if (!buf.length || buf.length > 6 * 1024 * 1024) continue;
      const mime = /\.png$/i.test(rel) ? "image/png" : /\.webp$/i.test(rel) ? "image/webp" : "image/jpeg";
      out.push({ rel, dataUrl: `data:${mime};base64,${buf.toString("base64")}` });
    } catch {
      continue;
    }
    if (out.length >= 4) break;
  }
  return out;
}

async function main() {
  const packetPath = process.argv[2];
  if (!packetPath) {
    log("thiếu đường dẫn packet");
    process.exit(2);
  }
  const env = loadProviderEnv();
  let base = (env.PROXY_BASE_URL || `http://127.0.0.1:${env.PROXY_PORT || 9788}`).replace(/\/+$/, "");
  if (!/\/v1$/.test(base)) base += "/v1";
  const model = env.REVIEW_MODEL || "gemini-3.8-flash-medium";
  const timeoutMs = Number(env.REVIEW_TIMEOUT_S || 90) * 1000;

  const cwd = process.cwd();
  const packetText = readFileSync(path.resolve(cwd, packetPath), "utf8");
  const imgs = imagesFrom(packetText, cwd);
  log(`model=${model} timeout=${timeoutMs / 1000}s images=${imgs.length}`);

  const content = [{ type: "text", text: packetText.slice(0, 60000) }];
  for (const im of imgs) content.push({ type: "image_url", image_url: { url: im.dataUrl } });

  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  const t0 = Date.now();
  let res;
  try {
    res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(env.ADMIN_API_KEY ? { Authorization: `Bearer ${env.ADMIN_API_KEY}` } : {}) },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content },
        ],
        temperature: 0.1,
        max_tokens: 4000,
      }),
      signal: ac.signal,
    });
  } catch (e) {
    clearTimeout(timer);
    log(`fetch lỗi sau ${Date.now() - t0}ms: ${e?.name === "AbortError" ? `timeout ${timeoutMs / 1000}s` : e?.message}`);
    process.exit(3);
  }
  clearTimeout(timer);

  const body = await res.text();
  if (!res.ok) {
    log(`HTTP ${res.status}: ${body.slice(0, 400)}`);
    process.exit(4);
  }
  let data;
  try {
    data = JSON.parse(body);
  } catch {
    log("response không phải JSON");
    process.exit(5);
  }
  const msg = data?.choices?.[0]?.message || {};
  let text = msg.content;
  if (Array.isArray(text)) text = text.map((p) => (typeof p === "string" ? p : p?.text || "")).join("\n");
  text = String(text || "").trim();
  const ms = Date.now() - t0;
  if (!text) {
    // model chỉ trả reasoning (bị cắt token) → coi như fail để caller thử backend khác
    log(`rỗng (reasoning=${String(msg.reasoning_content || "").length} ký tự) sau ${ms}ms`);
    process.exit(6);
  }
  const v = extractObject(text);
  log(`xong ${ms}ms · verdict=${v?.verdict || "?"} · ${text.length} ký tự`);
  process.stdout.write((v ? JSON.stringify(v) : text) + "\n");
  process.exit(v ? 0 : 7);
}

main().catch((e) => {
  log(`lỗi: ${e?.stack || e}`);
  process.exit(1);
});
