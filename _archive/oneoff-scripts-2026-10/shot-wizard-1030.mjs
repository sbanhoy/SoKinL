// Chụp thẻ 09 (big-canvas) của wizard /index.html — desktop 1440 + mobile 390, cắt đúng phần tử.
import fs from "node:fs";
const CP = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const outDir = process.argv[2] || "/tmp/wizard-1030";
fs.mkdirSync(outDir, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const port = 9371;
const { spawn } = await import("node:child_process");
const chrome = spawn(CP, ["--headless=new", "--disable-gpu", `--remote-debugging-port=${port}`, "--user-data-dir=/tmp/cdp-wizard-1030", "--hide-scrollbars", "-remote-allow-origins=*", "http://127.0.0.1:4317/index.html"], { stdio: "ignore" });
let ws, id = 0; const pend = new Map();
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
try {
  let list;
  for (let k = 0; k < 40; k++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.some(t => t.type === "page" && t.url.includes("4317"))) break; } catch {} await sleep(250); }
  const page = list.find(t => t.type === "page" && t.url.includes("4317"));
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener("open", r));
  ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } });
  await send("Page.enable");
  const ev = async (expression) => (await send("Runtime.evaluate", { returnByValue: true, awaitPromise: true, expression })).result.value;
  for (const [name, w, h, mobile] of [["desktop1440", 1440, 1200, false], ["mobile390", 390, 844, true]]) {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
    await send("Page.reload", { ignoreCache: true });
    await sleep(1800);
    const box = await ev(`(() => { const el=document.querySelector('.kit-option[data-kit="big-canvas"]'); el.scrollIntoView({block:'center'}); const r=el.getBoundingClientRect(); return {x:Math.max(0,r.x), y:Math.max(0,r.y), w:r.width, h:r.height, top:window.scrollY}; })()`);
    await sleep(500);
    const box2 = await ev(`(() => { const el=document.querySelector('.kit-option[data-kit="big-canvas"]'); const r=el.getBoundingClientRect(); return {x:Math.max(0,r.x), y:Math.max(0,r.y), w:r.width, h:r.height}; })()`);
    const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    fs.writeFileSync(`${outDir}/${name}.png`, Buffer.from(shot.data, "base64"));
    const styles = await ev(`(() => { const p=document.querySelector('.kit-option[data-kit="big-canvas"] .kit-preview'); const cs=getComputedStyle(p); return {bg: cs.backgroundImage.slice(0,60), ratio: p.clientWidth+'x'+p.clientHeight, word: getComputedStyle(document.querySelector('.kit-option[data-kit="big-canvas"] .kp-word')).display}; })()`);
    console.log(name, JSON.stringify(styles));
  }
} finally { try { chrome.kill(); } catch {} }
