// Chụp ảnh trang chủ lật trang (p1/p2/p3 desktop 1440×900 + p2 mobile 390) — cho Lead kiểm bố cục.
const CP = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const { spawn } = await import("node:child_process");
const fs = await import("node:fs");
const OUT = process.argv[2] || "sokinl-ai/docs";
const port = 9362;
const chrome = spawn(CP, ["--headless=new","--disable-gpu",`--remote-debugging-port=${port}`,
  "--user-data-dir=/tmp/cdp-shot-kit9","--window-size=1440,900","http://127.0.0.1:4317/"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0, pend = new Map();
const send = (m, p={}) => new Promise((res, rej) => { const i = ++id; pend.set(i, {res,rej}); ws.send(JSON.stringify({id:i,method:m,params:p})); });
const ev = async (expression) => (await send("Runtime.evaluate", { returnByValue: true, expression })).result.value;
const click = async (sel) => { await ev(`(document.querySelector(${JSON.stringify(sel)})||{click(){}}).click()`); await sleep(800); };
const shot = async (name) => {
  const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.data, "base64"));
  console.log("OK", `${OUT}/${name}.png`);
};
try {
  let list;
  for (let k=0;k<40;k++){ try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.some(t=>t.type==="page"&&t.url.includes("4317"))) break; } catch {} await sleep(250); }
  const page = list.find(t => t.type === "page" && t.url.includes("4317"));
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener("open", r));
  ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } });
  await send("Runtime.enable"); await send("Page.enable"); await sleep(2600);
  await ev(`localStorage.clear()`); await send("Page.reload"); await sleep(2400);
  await shot("home-1030-p1-1440");
  await click('[data-pg="next"]'); await shot("home-1030-p2-kit9-1440");
  await click('[data-pg="next"]'); await shot("home-1030-p3-soon-1440");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await sleep(600); await click('[data-pg="prev"]'); await click('[data-pg="prev"]');
  await click('[data-pg="next"]'); await shot("home-1030-p2-kit9-390");
  await send("Emulation.clearDeviceMetricsOverride");
} catch (e) { console.log("ERR", String(e && e.message || e)); }
finally { try { ws && ws.close(); } catch {} chrome.kill("SIGKILL"); }
