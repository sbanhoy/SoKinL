// capture-shot.mjs: screenshot of a PUBLIC web page (or one element of it) for a `shot` scene.
//   node scripts/capture-shot.mjs <https-url> --out assets/shots/<name>.png [--selector "css"] [--clip x,y,w,h]
//                                 [--width 1200] [--height 800] [--full] [--wait 2500] [--browser <exe>]
// Without --selector: the first --height px of the page (or the whole page with --full). With --selector: that element only
// (scrolled into view, clipped to its box). Fixed / sticky bars are hidden in every mode.. Writes the PNG and prints its size and the ratio to use as `ratio` in the shot scene.
// Only capture public pages and credit the source in the scene caption ("Nguồn: <site>, <date>").
// Browser: a headless Chromium from the HyperFrames / puppeteer / Playwright cache (see lib/headless-browser.mjs), started with a
// private profile, driven over the DevTools protocol (Node's built-in WebSocket), and always closed in `finally` (this tree only).
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { browsers, killTree } from "./lib/headless-browser.mjs";
import { parseArgs, projectRoot } from "./lib/project-io.mjs";

const root = projectRoot(import.meta.url);
// accept both "--out file" and "--out=file"
const VALUE_FLAGS = new Set(["out", "selector", "width", "height", "wait", "browser", "clip"]);
const argv = [];
const raw = process.argv.slice(2);
for (let i = 0; i < raw.length; i++) {
  const flag = /^--([a-z]+)$/.exec(raw[i])?.[1];
  if (flag && VALUE_FLAGS.has(flag) && i + 1 < raw.length) argv.push(`--${flag}=${raw[++i]}`);
  else argv.push(raw[i]);
}
const args = parseArgs(argv);
const url = argv.find((a) => /^https?:\/\//i.test(a));
const num = (name, dflt, lo, hi) => {
  const raw = args.value(name);
  if (raw == null) return dflt;
  const v = Number(raw);
  if (!Number.isInteger(v) || v < lo || v > hi) throw new Error(`--${name} must be an integer ${lo}..${hi}, got "${raw}"`);
  return v;
};

/** minimal DevTools client: send(method, params, sessionId) -> result; rejects on protocol errors and after 30 s */
function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const waiting = new Map();
  const listeners = [];
  ws.addEventListener("message", (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && waiting.has(msg.id)) {
      const { ok, bad, timer } = waiting.get(msg.id);
      clearTimeout(timer);
      waiting.delete(msg.id);
      if (msg.error) bad(new Error(msg.error.message));
      else ok(msg.result);
    } else listeners.forEach((l) => l(msg));
  });
  const opened = new Promise((ok, bad) => {
    ws.addEventListener("open", ok);
    ws.addEventListener("error", () => bad(new Error("DevTools connection failed")));
  });
  const send = (method, params = {}, sessionId) => new Promise((ok, bad) => {
    const mid = ++id;
    const timer = setTimeout(() => { waiting.delete(mid); bad(new Error(`DevTools ${method} timed out`)); }, 30_000);
    waiting.set(mid, { ok, bad, timer });
    ws.send(JSON.stringify({ id: mid, method, params, sessionId }));
  });
  return { opened, send, on: (l) => listeners.push(l), close: () => ws.close() };
}

async function capture(exe, o) {
  const profile = mkdtempSync(join(tmpdir(), "tb-shot-"));
  const child = spawn(exe, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--remote-debugging-port=0",
    `--user-data-dir=${profile}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  let cdp;
  try {
    const wsUrl = await new Promise((ok, bad) => {
      const timer = setTimeout(() => bad(new Error("browser did not start in 20 s")), 20_000);
      let buf = "";
      child.stderr.on("data", (d) => {
        buf += d;
        const m = /DevTools listening on (ws:\/\/\S+)/.exec(buf);
        if (m) { clearTimeout(timer); ok(m[1]); }
      });
      child.on("error", (e) => { clearTimeout(timer); bad(e); });
      child.on("exit", () => { clearTimeout(timer); bad(new Error("browser exited before it was ready")); });
    });
    cdp = connect(wsUrl);
    await cdp.opened;
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    const s = (m, p) => cdp.send(m, p, sessionId);
    await s("Page.enable");
    await s("Emulation.setDeviceMetricsOverride", { width: o.width, height: o.height, deviceScaleFactor: 1, mobile: false });
    const loaded = new Promise((ok) => cdp.on((msg) => msg.method === "Page.loadEventFired" && msg.sessionId === sessionId && ok()));
    const nav = await s("Page.navigate", { url: o.url });
    if (nav.errorText) throw new Error(`could not open ${o.url}: ${nav.errorText}`);
    await Promise.race([loaded, new Promise((_, bad) => setTimeout(() => bad(new Error("page did not finish loading in 30 s")), 30_000))]);
    await new Promise((r) => setTimeout(r, o.wait)); // late scripts / lazy images
    const ev = async (expression) => {
      const r = await s("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || "page script failed");
      return r.result.value;
    };
    // best effort: remove cookie / consent banners that cover the page (common ids only)
    await ev("document.querySelectorAll('[id*=\"cookie\" i],[class*=\"cookie-banner\" i],[id*=\"consent\" i]').forEach((e) => e.remove())");
    // fixed / sticky bars (site header, subscribe widgets) would cover the page: hide them in every mode
    await ev("document.querySelectorAll('*').forEach((e) => { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') e.style.setProperty('display', 'none', 'important'); })");
    let clip;
    if (o.selector) {
      const box = await ev(`(async () => { const e = document.querySelector(${JSON.stringify(o.selector)}); if (!e) return null;
        e.scrollIntoView({ block: "start" }); await new Promise((r) => setTimeout(r, 400)); const r = e.getBoundingClientRect();
        return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height }; })()`);
      if (!box || box.width < 10 || box.height < 10) throw new Error(`selector "${o.selector}" matched nothing visible on ${o.url}`);
      clip = { ...box, scale: 1 };
    } else if (o.clip) {
      clip = { x: o.clip[0], y: o.clip[1], width: o.clip[2], height: o.clip[3], scale: 1 };
    } else if (o.full) {
      const h = await ev("Math.ceil(document.documentElement.scrollHeight)");
      clip = { x: 0, y: 0, width: o.width, height: Math.min(h, 6000), scale: 1 };
    } else clip = { x: 0, y: 0, width: o.width, height: o.height, scale: 1 };
    const shot = await s("Page.captureScreenshot", { format: "png", clip, captureBeyondViewport: true });
    return { png: Buffer.from(shot.data, "base64"), width: Math.round(clip.width), height: Math.round(clip.height) };
  } finally {
    try { cdp?.close(); } catch { /* socket already closed */ }
    const gone = new Promise((ok) => (child.exitCode !== null ? ok() : child.once("exit", ok)));
    killTree(child);
    await Promise.race([gone, new Promise((ok) => setTimeout(ok, 5000))]);
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 400 }); } catch (e) { console.error(`note: could not remove ${profile} (${e.code}); safe to delete later`); }
  }
}

async function main() {
  const out = args.value("out");
  if (!url || !out) throw new Error("usage: node scripts/capture-shot.mjs <https-url> --out assets/shots/<name>.png [--selector css] [--clip x,y,w,h] [--width 1200] [--height 800] [--full] [--wait 2500]");
  if (!/\.png$/i.test(out)) throw new Error("--out must end in .png");
  const clip = args.value("clip")?.split(",").map(Number);
  if (clip && (clip.length !== 4 || clip.some((v, i) => !Number.isFinite(v) || v < 0 || (i > 1 && v < 10)))) throw new Error("--clip must be x,y,width,height in page px");
  const o = { clip, url, selector: args.value("selector"), full: args.has("--full"), width: num("width", 1200, 320, 2400), height: num("height", 800, 200, 4000), wait: num("wait", 2500, 0, 30_000) };
  let lastError;
  for (const exe of browsers(args.value("browser"))) {
    try {
      const r = await capture(exe, o);
      const file = resolve(root, out);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, r.png);
      console.log(`shot ${r.width}x${r.height} -> ${file}\nshot scene: "src": "${out.replaceAll("\\", "/")}", "ratio": ${(r.height / r.width).toFixed(3)}`);
      return;
    } catch (e) {
      lastError = e;
      console.error(`${exe}: ${e.message}`);
      if (/selector|could not open|did not finish/.test(e.message)) break; // the page is the problem, another browser will not help
    }
  }
  throw lastError;
}

main().catch((e) => { console.error(e.message); process.exit(1); });
