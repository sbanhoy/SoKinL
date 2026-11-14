// ops-server.mjs — trang Vận hành chỉ đọc, chỉ nghe loopback + Tailscale.
// Chạy tay: node tools/ops/ops-server.mjs   → http://100.108.187.23:4320
import http from "node:http";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildSummary } from "./summary.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE = path.resolve(HERE, "..", "..");
const PORT = Number(process.env.OPS_PORT) || 4320;
const DATA_ROOT = path.resolve(process.env.OPS_DATA_ROOT || WORKSPACE);
const STUDIO_BASE = process.env.STUDIO_BASE || "http://127.0.0.1:4317";
const INDEX = path.join(HERE, "web", "index.html");

const FORBIDDEN_BINDS = new Set(["0.0.0.0", "::", "[::]", "*"]);
const BINDS = String(process.env.OPS_BIND || "127.0.0.1,100.108.187.23")
  .split(",")
  .map((s) => s.trim())
  .filter((s) => s && !FORBIDDEN_BINDS.has(s));
if (!BINDS.length) BINDS.push("127.0.0.1");

const BASE_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "no-store",
};

function sendJson(res, status, body) {
  const text = JSON.stringify(body);
  res.writeHead(status, {
    ...BASE_HEADERS,
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(text),
  });
  res.end(text);
}

function sendHtml(res) {
  let html;
  try {
    html = readFileSync(INDEX);
  } catch {
    sendJson(res, 500, { error: "không đọc được web/index.html" });
    return;
  }
  res.writeHead(200, {
    ...BASE_HEADERS,
    "Content-Type": "text/html; charset=utf-8",
    "Content-Length": html.length,
    "Content-Security-Policy":
      "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src data:; base-uri 'none'; form-action 'none'",
  });
  res.end(html);
}

async function readQueue() {
  try {
    const r = await fetch(STUDIO_BASE + "/api/queue", { signal: AbortSignal.timeout(1500) });
    if (!r.ok) return null;
    const v = await r.json();
    return v && typeof v === "object" ? v : null;
  } catch {
    return null;
  }
}

const clampDays = (raw) => {
  const n = Number.parseInt(String(raw ?? "1"), 10);
  if (!Number.isFinite(n)) return 1;
  return Math.min(30, Math.max(1, n));
};

async function handle(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    sendJson(res, 405, { error: "chỉ đọc" });
    return;
  }

  let url;
  try {
    url = new URL(req.url || "/", "http://localhost");
  } catch {
    sendJson(res, 400, { error: "URL hỏng" });
    return;
  }

  if (url.pathname === "/") {
    sendHtml(res);
    return;
  }

  if (url.pathname === "/api/summary") {
    const days = clampDays(url.searchParams.get("days"));
    try {
      const summary = await buildSummary({
        dataRoot: DATA_ROOT,
        days,
        now: Date.now(),
        queue: await readQueue(),
      });
      sendJson(res, 200, summary);
    } catch (err) {
      console.error("[ops] summary lỗi:", err?.message || err);
      sendJson(res, 500, { error: "không dựng được bản tổng hợp" });
    }
    return;
  }

  sendJson(res, 404, { error: "không có trang này" });
}

for (const host of BINDS) {
  const server = http.createServer((req, res) => {
    handle(req, res).catch((err) => {
      console.error("[ops] lỗi xử lý:", err?.message || err);
      if (!res.headersSent) sendJson(res, 500, { error: "lỗi máy chủ" });
      else res.end();
    });
  });
  server.on("error", (err) => {
    console.error(`[ops] không nghe được ${host}:${PORT} — ${err?.code || err?.message || err}`);
  });
  server.on("listening", () => {
    console.log(`[ops] nghe http://${host}:${PORT} · dữ liệu ${DATA_ROOT}`);
  });
  server.listen(PORT, host);
}
