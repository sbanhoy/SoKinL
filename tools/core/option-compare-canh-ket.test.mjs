// Cảnh kết của kit option-compare: tên thương hiệu dài hai dòng không được đè lên địa chỉ và câu chốt (lỗi thật 22/12/2026).
// Kiểm cả CSS của kit lẫn CSS Studio phủ lên khi tạo project: sửa một bên mà quên bên kia là hỏng lại.
// Chạy: node --test tools/core/option-compare-canh-ket.test.mjs   (cần Chrome máy; không có thì bỏ qua)
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const TPL = join(homedir(), ".claude/skills/sokinl-motion-option-compare-basic-9x16/template");
const PHU = process.env.OC_PHU || join(ROOT, "sokinl-core/engines/motion/overlays/option-compare");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PUPPETEER = join(ROOT, "tools/browse-deps/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js");
const lacks = [TPL, CHROME, PUPPETEER].find((p) => !existsSync(p));

const word = (t, s) => [t, s, s + 0.3];
const scene = (start) => ({ start, end: start + 4, outro: false, lines: [{ on: start, off: start + 1, words: [word("lưu", start + 0.1), word("lại", start + 0.5)] }] });
const TIMING = { duration: 8, fps: 30, language: "vi", aspect: { width: 1080, height: 1920, safe: { top: 360, right: 180, bottom: 300, left: 80 }, captions: { bottom: 300, width: 820, fontSize: 52 } },
  beat0: 0, beatLen: 0.5, kick: [], drops: [], outroBeat: 0, scenes: { s01: scene(0), s02: scene(4) }, captions: [], sfx: [], env: {} };
const BOARD = { options: ["Xe đẩy", "Kiosk", "Quán"].map((name) => ({ name, icon: "user" })),
  scenes: [{ id: "s01", type: "rule", lines: [{ text: "chọn theo vốn", at: "lưu" }] }, { id: "s02", type: "outro", line: "Xem lại trước khi đặt cọc." }] };

for (const [css, phu] of [["CSS của kit", false], ["CSS Studio phủ", true]]) {
  for (const name of ["SoKinL", "SoKinL Studio"]) {
    test(`cảnh kết không đè chữ: «${name}», ${css}`, { skip: lacks ? `thiếu ${lacks}` : false, timeout: 60000 }, async () => {
      const { default: puppeteer } = await import(PUPPETEER);
      const dir = mkdtempSync(join(tmpdir(), "oc-ket-"));
      let browser;
      try {
        cpSync(TPL, dir, { recursive: true });
        if (phu) for (const f of ["styles", "theme.css"]) if (existsSync(join(PHU, f))) cpSync(join(PHU, f), join(dir, f), { recursive: true });
        const html = readFileSync(join(TPL, "index.html"), "utf8")
          .replaceAll("{{STYLE}}", "crt-signal-hud").replaceAll("{{WIDTH}}", "1080").replaceAll("{{HEIGHT}}", "1920")
          .replace("window.TIMING=null", () => `window.TIMING=${JSON.stringify(TIMING)}`)
          .replace("window.BRAND=null", () => `window.BRAND=${JSON.stringify({ name, hudLabel: name, url: "studio.sokinl.io.vn" })}`)
          .replace("window.STORYBOARD=null", () => `window.STORYBOARD=${JSON.stringify(BOARD)}`);
        writeFileSync(join(dir, "index.html"), html);
        browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--allow-file-access-from-files"] });
        const page = await browser.newPage();
        await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 0.25 });
        const loi = [];
        page.on("pageerror", (e) => loi.push(e.message));
        await page.goto(pathToFileURL(join(dir, "index.html")).href, { waitUntil: "load" });
        assert.deepEqual(loi, []);
        const box = await page.evaluate(async () => {
          await document.fonts.ready;
          window.__timelines.main.seek(6, false);
          return Object.fromEntries(["plate", "wordmark", "url", "ep"].map((k) => { const r = document.querySelector(`.oc-${k}`).getBoundingClientRect(); return [k, [r.top, r.bottom, r.height]]; }));
        });
        const order = ["wordmark", "url", "ep"].map((k) => box[k]);
        assert.ok(order.every((b) => b[2] > 0), JSON.stringify(box));
        assert.ok(order[0][0] >= box.plate[0] && order[2][1] <= box.plate[1], `chữ tràn khỏi tấm nền: ${JSON.stringify(box)}`);
        assert.ok(order[0][1] <= order[1][0] && order[1][1] <= order[2][0], `chữ đè nhau: ${JSON.stringify(box)}`);
      } finally {
        await browser?.close();
        rmSync(dir, { recursive: true, force: true });
      }
    });
  }
}
