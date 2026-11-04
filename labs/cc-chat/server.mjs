#!/usr/bin/env node
// cc-chat — web chat tối giản nói chuyện với model DeepSeek của Command Code.
// Chạy: PORT=3099 node server.mjs
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const BASE = process.env.CC_BASE || "https://api.commandcode.ai/provider/v1";
const PORT = Number(process.env.PORT || 3099);
const HOST = process.env.HOST || "0.0.0.0";

async function loadKey() {
  if (process.env.CMD_API_KEY) return process.env.CMD_API_KEY.trim();
  try {
    const raw = await readFile(join(ROOT, ".agents/state/cmdcode.env"), "utf8");
    const m = raw.match(/^CMD_API_KEY=(.+)$/m);
    if (m) return m[1].trim();
  } catch {}
  return "";
}
const KEY = await loadKey();
if (!KEY) {
  console.error("Thiếu CMD_API_KEY (env hoặc .agents/state/cmdcode.env)");
  process.exit(1);
}

// Cổng khoá nhẹ: có CC_TOKEN (env hoặc .agents/state/cc-chat.token) thì request phải kèm
// ?t=<token> một lần (server set cookie) hoặc cookie cc_t. Không set token = mở tự do như cũ.
async function loadToken() {
  if (process.env.CC_TOKEN) return process.env.CC_TOKEN.trim();
  try {
    return (await readFile(join(ROOT, ".agents/state/cc-chat.token"), "utf8")).trim();
  } catch {
    return "";
  }
}
const TOKEN = await loadToken();

function cookieToken(req) {
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === "cc_t") return decodeURIComponent(part.slice(i + 1).trim());
  }
  return "";
}
function authed(req, url) {
  if (!TOKEN) return true;
  return url.searchParams.get("t") === TOKEN || cookieToken(req) === TOKEN;
}

const j = (res, code, obj) => {
  res.writeHead(code, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(obj));
};

async function readBody(req, limit = 4 * 1024 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw new Error("body too large");
    chunks.push(c);
  }
  return Buffer.concat(chunks).toString("utf8");
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");

  // Health luôn mở (run.sh dùng để check sống/chết). Mọi route khác phải qua token nếu có CC_TOKEN.
  if (TOKEN && url.pathname !== "/api/health") {
    const q = url.searchParams.get("t");
    if (q === TOKEN && req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
      res.writeHead(302, {
        location: url.pathname,
        "set-cookie": `cc_t=${encodeURIComponent(TOKEN)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`,
      });
      return res.end();
    }
    if (!authed(req, url)) {
      res.writeHead(401, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });
      return res.end("401 — cần link có token (?t=…)");
    }
  }

  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
    try {
      const html = await readFile(join(HERE, "public/index.html"));
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" });
      return res.end(html);
    } catch (e) {
      return j(res, 500, { error: String(e) });
    }
  }

  if (req.method === "GET" && url.pathname === "/api/health") {
    return j(res, 200, { ok: true, model: "commandcode", base: BASE });
  }

  if (req.method === "GET" && url.pathname === "/api/models") {
    try {
      const r = await fetch(`${BASE}/models`, { headers: { authorization: `Bearer ${KEY}` } });
      const data = await r.json();
      return j(res, r.status, data);
    } catch (e) {
      return j(res, 502, { error: String(e) });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/chat") {
    let body;
    try {
      body = JSON.parse(await readBody(req));
    } catch {
      return j(res, 400, { error: "JSON không hợp lệ" });
    }
    const model = body.model || "deepseek/deepseek-v4.1-flash";
    const messages = Array.isArray(body.messages) ? body.messages : [];
    if (!messages.length) return j(res, 400, { error: "messages rỗng" });

    const ac = new AbortController();
    req.on("close", () => ac.abort());

    let upstream;
    try {
      upstream = await fetch(`${BASE}/chat/completions`, {
        method: "POST",
        headers: { authorization: `Bearer ${KEY}`, "content-type": "application/json" },
        body: JSON.stringify({ model, messages, stream: true, max_tokens: body.maxTokens || 8192 }),
        signal: ac.signal,
      });
    } catch (e) {
      return j(res, 502, { error: `Không gọi được Command Code: ${e}` });
    }

    if (!upstream.ok) {
      const text = await upstream.text().catch(() => "");
      return j(res, upstream.status, { error: text.slice(0, 2000) || `HTTP ${upstream.status}` });
    }

    res.writeHead(200, {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
      "x-accel-buffering": "no",
    });

    const reader = upstream.body.getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(value);
      }
    } catch {
      /* client hoặc upstream ngắt */
    } finally {
      res.end();
    }
    return;
  }

  return j(res, 404, { error: "not found" });
});

server.listen(PORT, HOST, () => {
  console.log(`cc-chat: http://${HOST}:${PORT}  (model mặc định deepseek/deepseek-v4.1-flash)`);
});
