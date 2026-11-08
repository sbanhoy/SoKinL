// Chụp 1 URL sau khi overlay/transition ổn định — dùng cho so sánh a11y trước/sau.
// Chạy: node tmp/a11y-before-after/shot.mjs <url> <outfile.png> [width] [height] [waitMs]
import fs from "node:fs";
import { spawn } from "node:child_process";
const CP = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const [url, out, w = "1280", h = "1500", wait = "6000"] = process.argv.slice(2);
const width = Number(w), height = Number(h), waitMs = Number(wait);
const port = 9500 + Math.floor(Math.random() * 200);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const chrome = spawn(CP, ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-breakpad",
  `--crash-dumps-dir=/tmp/cdp-crashes`, `--remote-debugging-port=${port}`, "--hide-scrollbars",
  `--user-data-dir=/tmp/cdp-a11y-${port}`, "about:blank"], { stdio: "ignore" });
let ws, id = 0; const pend = new Map();
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
try {
  let list;
  for (let k = 0; k < 80; k++) {
    try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list?.length) break; } catch {}
    await sleep(250);
  }
  const page = list.find((t) => t.type === "page");
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } });
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url });
  await sleep(waitMs);
  // tắt animation/transition để khung chụp là trạng thái cuối, không phải giữa hiệu ứng
  await send("Runtime.evaluate", { expression: `(()=>{const s=document.createElement('style');s.id='a11y-shot-freeze';s.textContent='*,*::before,*::after{animation-play-state:paused!important;transition:none!important}';document.head.appendChild(s);})()` });
  await sleep(400);
  const m = await send("Page.getLayoutMetrics");
  const cw = Math.ceil(m.cssContentSize.width), ch = Math.ceil(Math.min(m.cssContentSize.height, 4000));
  const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: cw, height: ch, scale: 1 } });
  fs.writeFileSync(out, Buffer.from(r.data, "base64"));
  console.log("OK", out, cw + "x" + ch);
} catch (e) { console.log("FAIL " + e.message); process.exitCode = 1; }
finally { try { ws && ws.close(); } catch {} chrome.kill("SIGKILL"); }
