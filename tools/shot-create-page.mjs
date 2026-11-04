// Chụp trang "tạo video" trong kit (viewTypeWorkspace) để QC giao diện.
// Chạy: node tools/shot-create-page.mjs [outDir] [kitId]
import fs from "node:fs";
import { spawn } from "node:child_process";
const CP = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const outDir = process.argv[2] || "/tmp/create-page";
const kit = process.argv[3] || "farm";
const port = 9366;
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const chrome = spawn(CP, ["--headless=new", "--disable-gpu", `--remote-debugging-port=${port}`, "--user-data-dir=/tmp/cdp-shot-create", "--hide-scrollbars", "http://127.0.0.1:4317/"], { stdio: "ignore" });
let ws;
let id = 0;
const pend = new Map();
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const evaluate = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + " " + (r.exceptionDetails.exception?.description || ""));
  return r.result?.value;
};
const expandForFullPage = async () => {
  const r = await send("Runtime.evaluate", {
    expression: `(() => { const st=document.createElement('style'); st.textContent='.frame{height:auto!important} #main{overflow:visible!important;height:auto!important} html,body{height:auto!important;overflow:visible!important}'; document.head.appendChild(st); return document.documentElement.scrollHeight; })()`,
    returnByValue: true,
  });
  return r.result?.value || 0;
};
const shot = async (name, full = true) => {
  await sleep(700);
  const metrics = await send("Page.getLayoutMetrics");
  const h = full ? Math.ceil(metrics.cssContentSize?.height || 0) : 0;
  const width = metrics.cssContentSize?.width || 1440;
  const r = await send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: !!h,
    ...(full ? { clip: { x: 0, y: 0, width, height: Math.min(h, 6000), scale: 1 } } : {}),
  });
  fs.writeFileSync(`${outDir}/${name}.png`, Buffer.from(r.data, "base64"));
  console.log("OK " + `${outDir}/${name}.png`);
};
try {
  let list;
  for (let k = 0; k < 60; k++) {
    try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.some((t) => t.type === "page" && t.url.includes("4317"))) break; } catch {}
    await sleep(250);
  }
  const page = list.find((t) => t.type === "page" && t.url.includes("4317"));
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send("Page.reload", { ignoreCache: true });
  await sleep(3200);
  await evaluate(`(() => { location.hash = ""; const el = document.querySelector('[data-open="${kit}"]'); if (!el) return "no-card"; el.click(); return "clicked"; })()`);
  await sleep(1800);
  await shot("desktop-" + kit);
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await sleep(900);
  await shot("mobile-" + kit);
} catch (e) {
  console.log("FAIL " + e.message);
  process.exitCode = 1;
} finally {
  try { ws && ws.close(); } catch {}
  chrome.kill("SIGKILL");
}
