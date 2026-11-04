#!/usr/bin/env node
// vision.mjs — gửi ảnh cho model vision FREE (proxy Antigravity local, OpenAI-compatible) và in câu trả lời.
//   node tools/vision.mjs "<prompt>" img1.png [img2.png ...]
// Key đọc từ .agents/state/gemini-provider.env (ADMIN_API_KEY) — không in key ra output.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WORKSPACE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENV_FILE = path.join(WORKSPACE, ".agents/state/gemini-provider.env");
const BASE = process.env.VISION_BASE || "http://127.0.0.1:9788/v1";
const MODEL = process.env.VISION_MODEL || "gemini-3.8-flash-high";

function envKey() {
  try {
    const m = fs.readFileSync(ENV_FILE, "utf8").match(/^\s*ADMIN_API_KEY\s*=\s*(.+)$/m);
    return m ? m[1].trim().replace(/^["']|["']$/g, "") : "";
  } catch { return ""; }
}

const [prompt, ...imgs] = process.argv.slice(2);
if (!prompt || !imgs.length) {
  console.error('usage: node tools/vision.mjs "<prompt>" img.png [...]');
  process.exit(2);
}
const content = [{ type: "text", text: prompt }];
for (const f of imgs) {
  const buf = fs.readFileSync(f);
  const mime = f.endsWith(".jpg") || f.endsWith(".jpeg") ? "image/jpeg" : "image/png";
  content.push({ type: "image_url", image_url: { url: `data:${mime};base64,${buf.toString("base64")}` } });
}

const ac = new AbortController();
const timer = setTimeout(() => ac.abort(), 120_000);
try {
  const res = await fetch(`${BASE}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${envKey()}` },
    body: JSON.stringify({ model: MODEL, max_tokens: 4000, temperature: 0.2, messages: [{ role: "user", content }] }),
    signal: ac.signal,
  });
  const text = await res.text();
  if (!res.ok) { console.error(`[vision] HTTP ${res.status}: ${text.slice(0, 400)}`); process.exit(1); }
  const j = JSON.parse(text);
  console.log(j.choices?.[0]?.message?.content ?? text);
} catch (e) {
  console.error("[vision] " + e.message);
  process.exit(1);
} finally { clearTimeout(timer); }
