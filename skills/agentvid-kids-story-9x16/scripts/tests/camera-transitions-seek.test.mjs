// A frame must be a pure function of timeline time: for zoom-into, match and implode, seeking straight to t (in a
// shuffled order, with backward jumps) gives the same DOM state as stepping 0 -> t frame by frame.
// Browser test: needs Playwright (PLAYWRIGHT_DIR or an installed `playwright`); skipped otherwise.
import assert from "node:assert/strict";
import { copyFileSync, existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import test from "node:test";

const here = dirname(fileURLToPath(import.meta.url));
const kits = resolve(here, "../../../..");
const runtime = resolve(here, "../../runtime");
const gsap = join(kits, "live-player/vendor/gsap.min.js");
const require = createRequire(import.meta.url);
let chromium = null;
try {
  chromium = require(process.env.PLAYWRIGHT_DIR || "playwright").chromium;
} catch { /* not installed */ }
const skip = !chromium ? "needs Playwright" : !existsSync(gsap) || !existsSync(join(runtime, "camera-transitions.js")) ? "repo-only: needs kits/live-player/vendor and core/runtime" : false;

// four scenes (a -> b zoom-into, b -> c implode, c -> d match) of plain boxes, scene starts 5 s apart, 120 BPM
const PAGE = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body{margin:0} #root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#eee;--accent:#c8501e;--ink:#222}
  .layer{position:absolute;inset:0} .scene{background:#f3e9d2;box-shadow:-18px 0 30px rgba(60,45,25,.2)}
  .box{position:absolute;box-sizing:border-box;border:4px solid #222;border-radius:24px;display:flex;align-items:center;justify-content:center;font:700 40px sans-serif}
  .main .dn-box{width:100%;height:100%;background:#e8b49a} .main{width:200px;height:200px}
</style></head><body>
<div id="root"><div id="shake" class="layer"><div id="stage" class="layer">
  <section id="a" class="scene layer"><div class="box main dnode" style="left:400px;top:600px"><div class="dn-box"></div></div><div class="box" style="left:100px;top:300px;width:300px;height:100px">alpha</div><div class="box" style="left:600px;top:1200px;width:250px;height:90px">beta</div></section>
  <section id="b" class="scene layer"><div class="box main dnode" style="left:200px;top:400px"><div class="dn-box"></div></div><div class="box" style="left:500px;top:900px;width:300px;height:100px">gamma</div><div class="box" style="left:150px;top:1300px;width:300px;height:100px">delta</div></section>
  <section id="c" class="scene layer"><div class="box" data-match="m" style="left:120px;top:500px;width:700px;height:300px;background:#fff;border-color:#c8501e">source</div><div class="box" style="left:300px;top:1100px;width:200px;height:80px">eps</div></section>
  <section id="d" class="scene layer"><div class="box" data-match="m" style="left:300px;top:1000px;width:420px;height:90px;border-radius:45px;background:#c8501e;color:#fff;border-color:#8a3010">target</div><div class="box" style="left:200px;top:400px;width:500px;height:100px">zeta</div></section>
</div></div><div id="flash" class="layer"></div></div>
<script src="gsap.min.js"></script><script src="motion-runtime.js"></script><script src="camera-transitions.js"></script>
<script>
  const sc = (s) => ({ start: s, end: s + 5, lines: [] });
  const T = { duration: 20, fps: 30, beat0: 0, beatLen: 0.5, kick: [], drops: [], outroBeat: 99, aspect: { width: 1080, height: 1920 }, scenes: { a: sc(0), b: sc(5), c: sc(10), d: sc(15) }, env: [] };
  const kit = MotionKit.create(T);
  const cam = MotionKit.cameraTransitions(kit, {});
  const none = (el, t) => kit.tl.set(el, { autoAlpha: 1 }, t);
  kit.windows([["#a", "a", "none"], ["#b", "b", "zoom-into"], ["#c", "c", "implode"], ["#d", "d", "match"]], {
    transitions: { none, ...cam.entrance },
    outro: (el, t1, next, ctx) => (cam.exit[next] ? cam.exit[next](el, t1, ctx) : kit.tl.set(el, { autoAlpha: 0 }, t1)),
  });
  kit.finish({ fadeSel: "#flash" });
  // every element under #root, in DOM order (ghosts, washes and rings are appended by the transitions), as a string
  const PROPS = ["opacity", "visibility", "transform", "clipPath", "width", "height", "backgroundColor", "boxShadow", "borderRadius", "borderColor"];
  // an identity matrix and "none" draw the same pixels (which one is left depends on whether a tween touched the element): compare them as equal
  const norm = (p, v) => (p === "transform" ? v.replace(/-?\\d*\\.?\\d+(e-?\\d+)?/g, (n) => String(Math.round(parseFloat(n) * 1000) / 1000 + 0)).replace("matrix(1, 0, 0, 1, 0, 0)", "none") : v);
  window.__state = () => [...document.querySelectorAll("#root *")].map((e) => { const cs = getComputedStyle(e); return PROPS.map((p) => norm(p, cs[p])).join("|"); }).join("\\n");
</script></body></html>`;

test("zoom-into, match and implode are pure functions of timeline time", { skip, timeout: 120000 }, async () => {
  const dir = mkdtempSync(join(tmpdir(), "camera-seek-"));
  let browser;
  try {
    writeFileSync(join(dir, "index.html"), PAGE);
    copyFileSync(gsap, join(dir, "gsap.min.js"));
    for (const f of ["motion-runtime.js", "camera-transitions.js"]) copyFileSync(join(runtime, f), join(dir, f));
    browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => m.type() === "warning" && errors.push(m.text()));
    await page.goto(pathToFileURL(join(dir, "index.html")).href);
    await page.waitForFunction(() => Boolean(window.__timelines && window.__timelines.main && window.__state), null, { polling: 100 });
    // times inside every transition: zoom 4.25..5.5, implode 9.5..10.7, match 14.6..15.9, plus rests
    const times = [1, 4.3, 4.6, 4.9, 5.0, 5.1, 5.4, 6.5, 9.5, 9.7, 9.9, 10.0, 10.1, 10.3, 10.7, 12, 14.65, 14.8, 15.0, 15.2, 15.5, 15.9, 18];
    // stepped: walk 0 -> end in 1/30 s steps; at the frame nearest each wanted time, read the state at exactly that time
    const stepped = await page.evaluate(([wanted]) => {
      const tl = window.__timelines.main, out = {}, left = new Map(wanted.map((t) => [Math.round(t * 600), t]));
      for (let k = 0; k <= 20 * 600; k += 20) { // 1/30 s
        tl.pause();
        tl.seek(k / 600, false);
        for (const [key, t] of left) {
          if (Math.abs(key - k) > 10) continue;
          tl.seek(t, false);
          out[t] = window.__state();
          left.delete(key);
          tl.seek(k / 600, false);
        }
      }
      return out;
    }, [times]);
    const shuffled = [...times].sort((a, b) => ((a * 7919) % 13) - ((b * 7919) % 13)); // fixed pseudo-random order, includes backward jumps
    const jumped = await page.evaluate(([order]) => {
      const tl = window.__timelines.main, out = {};
      for (const t of order) { tl.pause(); tl.seek(t, false); out[t] = window.__state(); }
      return out;
    }, [shuffled]);
    for (const t of times) {
      const a = jumped[t].split("\n"), b = stepped[t].split("\n");
      const diff = a.flatMap((line, i) => (line === b[i] ? [] : [`element ${i}: seek ${line} | step ${b[i]}`]));
      assert.deepEqual(diff, [], `state at ${t}s differs between a straight seek and stepping`);
    }
    // the transitions really do something: a mid-transition state differs from the rests around it
    assert.notEqual(jumped[4.9], jumped[1]);
    assert.notEqual(jumped[9.9], jumped[12]);
    assert.notEqual(jumped[15.0], jumped[18]);
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
