#!/usr/bin/env node
// Đo quỹ đạo camera THẬT của một trang house-review (đọc window.__cam theo t).
// Dùng: node tools/house-review/cam-probe.mjs <page.html> [fps=10] [duration]
// Ra: t, lng, lat, zoom, tốc độ pan (px/s trên khung 720×1280), pan tích luỹ, zoom tích luỹ.
import { spawn } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const page = "file://" + process.argv[2];
const FPS = +(process.argv[3] || 10);
const DUR = +(process.argv[4] || 9);
const PORT = 9600 + Math.floor(Math.random() * 300);
const PROFILE = `/tmp/cc-camprobe-${PORT}`;
mkdirSync(PROFILE, { recursive: true });
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`,
  "--disable-gpu", "--enable-unsafe-swiftshader", "--hide-scrollbars", "--mute-audio", "--no-first-run",
  "--no-default-browser-check", "--disable-extensions", "--force-device-scale-factor=1",
  "--allow-file-access-from-files", "--window-size=720,1280", "about:blank"], { stdio: ["ignore", "ignore", "ignore"] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitPort() {
  for (let i = 0; i < 200; i++) { try { const r = await fetch(`http://127.0.0.1:${PORT}/json/version`); if (r.ok) return (await r.json()).webSocketDebuggerUrl; } catch {} await sleep(150); }
  throw new Error("chrome không lên");
}
const ws = new WebSocket(await waitPort());
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pending = new Map();
ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); } };
const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) })); });
const { targetId } = await send("Target.createTarget", { url: "about:blank" });
const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
const S = (m, p = {}) => send(m, p, sessionId);
await S("Page.enable");
await S("Emulation.setDeviceMetricsOverride", { width: 720, height: 1280, deviceScaleFactor: 1, mobile: false });
await S("Page.navigate", { url: page });
for (let i = 0; i < 900; i++) {
  const r = await S("Runtime.evaluate", { expression: "document.title==='READY'", returnByValue: true });
  if (r?.result?.value) break;
  await sleep(200);
}
const ev = async (e) => (await S("Runtime.evaluate", { expression: e, awaitPromise: true, returnByValue: true })).result?.value;
const cfg = await ev("JSON.stringify(window.__camcfg||{})");
console.log("# camcfg", cfg);

const mercY = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const pxPerDeg = (z) => (256 * Math.pow(2, z)) / 360;
const pxPerMercY = (z) => pxPerDeg(z) * (360 / (2 * Math.PI));
const rows = [];
for (let i = 0; i <= Math.round(DUR * FPS); i++) {
  const t = i / FPS;
  await ev(`window.renderAt(${t.toFixed(4)})`);
  const c = JSON.parse(await ev("JSON.stringify(window.__cam)") || "null");
  if (!c) continue;
  rows.push({ t, ...c, x: c.lng * pxPerDeg(c.zoom), y: mercY(c.lat) * pxPerMercY(c.zoom) });
}
const PX = (z) => pxPerDeg(z);
let cum = 0, z0 = rows[0].zoom;
const sp = [];
for (let i = 1; i < rows.length; i++) {
  const a = rows[i - 1], b = rows[i];
  const zAvg = (a.zoom + b.zoom) / 2;
  const pxdeg = PX(zAvg);
  const dx = (b.lng - a.lng) * pxdeg;
  const dy = (mercY(b.lat) - mercY(a.lat)) * (pxPerMercY(zAvg));
  const d = Math.hypot(dx, dy);
  cum += d;
  sp.push(d * FPS);
  rows[i].speed = d * FPS; rows[i].cum = cum; rows[i].dx = dx; rows[i].dy = dy;
}
console.log(`${"t".padStart(6)} ${"zoom".padStart(7)} ${"px/s".padStart(7)} ${"cum(px)".padStart(8)} ${"dir".padStart(5)}`);
for (const r of rows) {
  if (Math.abs(r.t * FPS - Math.round(r.t * FPS)) < 1e-6 && r.t * FPS % Math.max(1, Math.round(FPS / 2)) === 0) {
    const ang = (r.dx || r.dy) ? Math.round(Math.atan2(r.dy, r.dx) * 180 / Math.PI) : 0;
    console.log(`${r.t.toFixed(2).padStart(6)} ${r.zoom.toFixed(2).padStart(7)} ${(r.speed || 0).toFixed(0).padStart(7)} ${(r.cum || 0).toFixed(0).padStart(8)} ${String(ang).padStart(5)}`);
  }
}
const speeds = sp.filter((v) => v > 0.01);
if (speeds.length) {
  const med = speeds.slice().sort((a, b) => a - b)[Math.floor(speeds.length / 2)];
  console.log(`\n# pan: trung vị ${med.toFixed(0)} px/s · max ${Math.max(...speeds).toFixed(0)} px/s · tổng ${cum.toFixed(0)} px · zoom ${rows[0].zoom.toFixed(2)}→${rows[rows.length - 1].zoom.toFixed(2)}`);
}
chrome.kill("SIGKILL");
try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
process.exit(0);
