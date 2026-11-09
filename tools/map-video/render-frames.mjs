// Chụp từng frame tất định: mở Chrome 1 lần, gọi renderAt(t) rồi chụp.
// node frames.mjs <html> <outDir> <fps> <durationSec> [w] [h] [from] [to] [dsf]
//
// [w]/[h] là KHUNG THIẾT KẾ (CSS px) của trang, [dsf] là device pixel ratio khi chụp:
// PNG ra = w*dsf × h*dsf. dsf > 1 KHÔNG phải phóng to ảnh chụp — Chrome vẽ lại ở mực ảnh
// cao hơn (canvas Maplibre dùng devicePixelRatio, chữ/SVG rasterize ở khổ thật), nên video
// 1080×1920 là render native chứ không phải upscale từ 720×1280. Không truyền dsf → 1,
// y hệt hành vi cũ từng byte.
//
// Môi trường bị chặn sandbox (macOS seatbelt, vd chạy trong DSH workspace-write) làm Chrome
// chết ngay khi khởi động với "sandbox initialization failed: Operation not permitted".
// Đặt `MAPVIDEO_CHROME_NO_SANDBOX=1` để thêm `--no-sandbox --disable-crashpad` (chỉ đổi cách
// khởi động Chrome, không đổi nội dung frame). Mặc định không thêm cờ gì.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const NO_SANDBOX = process.env.MAPVIDEO_CHROME_NO_SANDBOX === "1";
const [html, outDir, fpsArg = "30", durArg = "8", wArg = "720", hArg = "1280", sArg = "0", eArg = "", dsfArg = "1"] = process.argv.slice(2);
const FPS = +fpsArg, DUR = +durArg, W = +wArg, H = +hArg, DSF = +dsfArg || 1;
const N = Math.round(FPS * DUR);
const START = +sArg, ENDA = eArg ? Math.min(+eArg, N) : N;
mkdirSync(outDir, { recursive: true });

const PORT = 9400 + Math.floor(Math.random() * 400);
const PROFILE = `/tmp/cc-frames-${PORT}`;
mkdirSync(PROFILE, { recursive: true });
const chrome = spawn(CHROME, [
  "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`,
  ...(NO_SANDBOX ? ["--no-sandbox", "--disable-crashpad"] : []),
  "--disable-gpu", "--enable-unsafe-swiftshader", "--hide-scrollbars", "--mute-audio",
  "--no-first-run", "--no-default-browser-check", "--disable-extensions",
  "--force-device-scale-factor=1", "--allow-file-access-from-files",
  `--window-size=${Math.round(W * DSF)},${Math.round(H * DSF)}`, "about:blank",
], { stdio: ["ignore", "ignore", "ignore"] });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t0 = Date.now();

async function waitPort() {
  for (let i = 0; i < 140; i++) {
    try { const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (r.ok) return (await r.json()).webSocketDebuggerUrl; } catch {}
    await sleep(150);
  }
  throw new Error("chrome không lên");
}

let ok = false;
try {
  const ws = new WebSocket(await waitPort());
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id);
      m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); } };
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
    const i = ++id; pending.set(i, { res, rej });
    ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) })); });

  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const S = (m, p = {}) => send(m, p, sessionId);
  await S("Page.enable");
  await S("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: DSF, mobile: false });
  await S("Page.navigate", { url: html });
  for (let i = 0; i < 600; i++) {
    const r = await S("Runtime.evaluate", { expression: "document.title==='READY'", returnByValue: true });
    if (r?.result?.value) break;
    await sleep(200);
  }
  for (let i = START; i < ENDA; i++) {
    const t = i / FPS;
    await S("Runtime.evaluate", { expression: `window.renderAt(${t.toFixed(4)})`, awaitPromise: true, returnByValue: true });
    const shot = await S("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    const buf = Buffer.from(shot.data, "base64");
    writeFileSync(`${outDir}/f_${String(i).padStart(4, "0")}.png`, buf);
    if (i === START) console.log(`khổ frame: ${buf.readUInt32BE(16)}×${buf.readUInt32BE(20)} (design ${W}×${H} × dsf ${DSF})`);
    if (i % 30 === 0) console.log(`frame ${i}/${ENDA} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ok = true;
  console.log(`xong ${ENDA-START} frame trong ${((Date.now() - t0) / 1000).toFixed(1)}s`);
} catch (e) {
  console.error("FAIL", e.message);
} finally {
  chrome.kill("SIGKILL");
  try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
  setTimeout(() => process.exit(ok ? 0 : 1), 300);
}
