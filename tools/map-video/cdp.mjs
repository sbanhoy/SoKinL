// CDP tối giản, không phụ thuộc thư viện. Node >= 22 (WebSocket native).
// Dùng: node cdp.mjs <url> <out.png|-> [w] [h] [waitExpr] [timeoutMs] [evalExpr]
// Nếu có evalExpr: in JSON kết quả ra stdout (thay cho ảnh khi out = "-").
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync, rmSync } from "node:fs";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const [url, out, w = "720", h = "1280", waitExpr = "document.title==='READY'", timeoutMs = "60000", evalExpr = ""] = process.argv.slice(2);
const PORT = 9333 + Math.floor(Math.random() * 400);
const PROFILE = `/tmp/cc-chrome-${PORT}`;
mkdirSync(PROFILE, { recursive: true });

const chrome = spawn(CHROME, [
  "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`,
  "--disable-gpu", "--enable-unsafe-swiftshader", "--hide-scrollbars",
  "--no-first-run", "--no-default-browser-check", "--disable-extensions",
  "--force-device-scale-factor=1", "--allow-file-access-from-files",
  `--window-size=${w},${h}`, "about:blank",
], { stdio: ["ignore", "ignore", "ignore"] });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitPort() {
  for (let i = 0; i < 120; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (r.ok) return (await r.json()).webSocketDebuggerUrl;
    } catch {}
    await sleep(150);
  }
  throw new Error("chrome không lên");
}

const t0 = Date.now();
let ok = false;
try {
  const browserWs = await waitPort();
  const ws = new WebSocket(browserWs);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id);
      m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
  };
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
    const i = ++id; pending.set(i, { res, rej });
    ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const S = (m, p = {}) => send(m, p, sessionId);
  await S("Page.enable");
  await S("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: 1, mobile: false });
  await S("Page.navigate", { url });
  const deadline = Date.now() + +timeoutMs;
  let ready = false;
  while (Date.now() < deadline) {
    const r = await S("Runtime.evaluate", { expression: `(()=>{try{return !!(${waitExpr})}catch(e){return false}})()`, returnByValue: true });
    if (r?.result?.value === true) { ready = true; break; }
    await sleep(250);
  }
  if (!ready) throw new Error("hết thời gian chờ: " + waitExpr);
  if (evalExpr) {
    const r = await S("Runtime.evaluate", { expression: evalExpr, returnByValue: true, awaitPromise: true });
    const v = r?.result?.value;
    console.log(typeof v === "string" ? v : JSON.stringify(v));
  }
  if (out && out !== "-") {
    await sleep(400);
    const shot = await S("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    writeFileSync(out, Buffer.from(shot.data, "base64"));
    console.error(`shot ${out} in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
  ok = true;
} catch (e) {
  console.error("FAIL", e.message);
} finally {
  chrome.kill("SIGKILL");
  try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
  setTimeout(() => process.exit(ok ? 0 : 1), 300);
}
