// Chụp ảnh trang chủ bằng CDP (chờ animation vào trang chạy xong) — 1440×1000 + 390×844.
// Chạy: node tools/shot-apple-1030.mjs [outDir]
import fs from "node:fs";
import { spawn } from "node:child_process";
const CP = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const outDir = process.argv[2] || "/tmp/home-apple-1030";
const port = 9362;
fs.mkdirSync(outDir, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const chrome = spawn(CP, ["--headless=new", "--disable-gpu", `--remote-debugging-port=${port}`, "--user-data-dir=/tmp/cdp-shot-apple", "--hide-scrollbars", "http://127.0.0.1:4317/"], { stdio: "ignore" });
let ws, id = 0; const pend = new Map();
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const shot = async (name) => {
  await sleep(2400); // chờ dữ liệu + animation apple-rise xong
  const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  fs.writeFileSync(`${outDir}/${name}.png`, Buffer.from(r.data, "base64"));
  console.log("OK " + `${outDir}/${name}.png`);
};
try {
  let list;
  for (let k = 0; k < 40; k++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.some(t => t.type === "page" && t.url.includes("4317"))) break; } catch { } await sleep(250); }
  const page = list.find(t => t.type === "page" && t.url.includes("4317"));
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener("open", r));
  ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } });
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send("Page.reload", { ignoreCache: true });
  await shot("desktop");

  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Page.reload", { ignoreCache: true });
  await shot("mobile");
} catch (e) { console.log("FAIL " + e.message); process.exitCode = 1; }
finally { try { ws && ws.close(); } catch { } chrome.kill("SIGKILL"); }
