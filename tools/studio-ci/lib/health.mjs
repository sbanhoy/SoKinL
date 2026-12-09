// health.mjs — GET /api/health phải ok, GET /api/queue phải đọc được.
import { parseArgs } from "./common.mjs";

const a = parseArgs();
const BASE = String(a.base || "http://127.0.0.1:4317").replace(/\/+$/, "");

async function get(p) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 10000);
  try {
    const res = await fetch(BASE + p, { signal: c.signal });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {}
    return { status: res.status, json, text };
  } finally {
    clearTimeout(t);
  }
}

let h, q;
try {
  h = await get("/api/health");
  q = await get("/api/queue");
} catch (e) {
  console.log(`FAIL không gọi được ${BASE}: ${e.message.slice(0, 160)}`);
  process.exit(1);
}
const bad = [];
if (h.status !== 200 || !h.json?.ok) bad.push(`health HTTP ${h.status} ok=${h.json?.ok}`);
if (q.status !== 200 || !q.json || typeof q.json !== "object") bad.push(`queue HTTP ${q.status} không đọc được`);
if (bad.length) {
  console.log(`FAIL ${bad.join("; ")}`);
  process.exit(1);
}
const run1 = (q.json.heavy?.running?.length || 0) + (q.json.light?.running?.length || 0);
const queue1 = (q.json.heavy?.queued?.length || 0) + (q.json.light?.queued?.length || 0);
console.log(`ok health v${h.json.version || "?"} · queue ${run1} running, ${queue1} queued`);
