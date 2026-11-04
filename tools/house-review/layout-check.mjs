#!/usr/bin/env node
// QC bố cục: tìm chữ đè nhau / tràn khung ở từng mốc thời gian (đọc DOM thật, không đoán).
// Dùng: node tools/house-review/layout-check.mjs <page.html> [duration] [fps]
import { spawn } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const page = "file://" + process.argv[2];
const DUR = +(process.argv[3] || 9);
const N = +(process.argv[4] || 18);
const PORT = 9900 + Math.floor(Math.random() * 90);
const PROFILE = `/tmp/cc-layout-${PORT}`;
mkdirSync(PROFILE, { recursive: true });
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`,
  "--disable-gpu", "--enable-unsafe-swiftshader", "--hide-scrollbars", "--mute-audio", "--no-first-run",
  "--no-default-browser-check", "--disable-extensions", "--force-device-scale-factor=1",
  "--allow-file-access-from-files", "--window-size=720,1280", "about:blank"], { stdio: ["ignore", "ignore", "ignore"] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitPort() {
  for (let i = 0; i < 200; i++) { try { const r = await fetch(`http://127.0.0.1:${PORT}/json/version`); if (r.ok) return (await r.json()).webSocketDebuggerUrl; } catch {} await sleep(150); }
  throw new Error("no chrome");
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
for (let i = 0; i < 900; i++) { const r = await S("Runtime.evaluate", { expression: "document.title==='READY'", returnByValue: true }); if (r?.result?.value) break; await sleep(200); }
const ev = async (e) => (await S("Runtime.evaluate", { expression: e, awaitPromise: true, returnByValue: true })).result?.value;

const PROBE = `(() => {
  const out = [];
  const els = document.querySelectorAll("body *");
  for (const el of els) {
    let op = 1, hidden = false;
    for (let q = el; q && q !== document.body; q = q.parentElement) {
      const qs = getComputedStyle(q);
      if (qs.visibility === "hidden" || qs.display === "none") { hidden = true; break; }
      op *= parseFloat(qs.opacity);
    }
    if (hidden || op < 0.25) continue;
    if (!el.textContent || !el.textContent.trim()) continue;
    if (el.children.length > 0 && [...el.children].some(c => c.textContent.trim())) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) continue;
    out.push({ sel: el.id ? "#" + el.id : (el.className ? "." + String(el.className).split(" ").join(".") : el.tagName),
               txt: el.textContent.trim().slice(0, 42).replace(/\\s+/g, " "),
               x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) });
  }
  return out;
})()`;

let bad = 0;
for (let k = 0; k <= N; k++) {
  const t = (DUR * k) / N;
  await ev(`window.renderAt(${t.toFixed(3)})`);
  await sleep(60);
  const els = await ev(PROBE);
  const problems = [];
  for (let i = 0; i < els.length; i++) {
    const a = els[i];
    if (a.x < -2 || a.y < -2 || a.x + a.w > 722 || a.y + a.h > 1282) problems.push(`TRÀN KHUNG: ${a.sel} "${a.txt}" @${a.x},${a.y} ${a.w}x${a.h}`);
    for (let j = i + 1; j < els.length; j++) {
      const b = els[j];
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > 6 && oy > 6 && ox * oy > 90) {
        const ratio = (ox * oy) / Math.min(a.w * a.h, b.w * b.h);
        if (ratio > 0.18) problems.push(`ĐÈ NHAU ${(ratio * 100).toFixed(0)}%: "${a.txt}" ↔ "${b.txt}"`);
      }
    }
  }
  const uniq = [...new Set(problems)];
  if (uniq.length) {
    bad += uniq.length;
    console.log(`\n[t=${t.toFixed(2)}] ${uniq.length} lỗi`);
    uniq.slice(0, 8).forEach((p) => console.log("   " + p));
  }
}
console.log(bad ? `\nTỔNG: ${bad} lỗi bố cục` : "\nBỐ CỤC SẠCH: không đè, không tràn");
chrome.kill("SIGKILL");
try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
process.exit(0);
