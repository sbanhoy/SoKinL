// Kit option-compare: không khung nào được trống (22/12/2026, anh Long cho mở kit để sửa).
// Gốc lỗi: cảnh mới bật lên khi mọi phần tử còn chờ mốc của mình (0,1-0,5 s) và khung đầu video đen vì #fade.
// blackdetect (pix_th 0,10, pic_th 0,98) tính nền #0a0c16 là đen, nên qc-kit chặn cả video.
// Test mở trang thật của kit trong Chrome, tua từng khung quanh mỗi chỗ đổi cảnh, đếm phần khung sáng hơn ngưỡng đen.
// Chạy: node --test tools/core/option-compare-khung-trong.test.mjs   (cần Chrome máy; không có thì bỏ qua)
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const TPL = join(homedir(), ".claude/skills/sokinl-motion-option-compare-basic-9x16/template");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PUPPETEER = join(ROOT, "tools/browse-deps/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js");
const CSS_PHU = join(ROOT, "sokinl-core/engines/motion/overlays/option-compare");
const FPS = 30;
const SANG_TOI_THIEU = 0.02; // = 1 - pic_th của blackdetect

const NAMES = ["Xe đẩy cà phê", "Kiosk", "Quán nhỏ"];
const words = (s, t0) => s.toLowerCase().split(" ").map((w, i) => [w, +(t0 + i * 0.3).toFixed(3), +(t0 + i * 0.3 + 0.25).toFixed(3)]);

/** Cảnh dài 5 s, lời bắt đầu sau `tre` giây: tre lớn = mọi mốc neo theo từ đều đến muộn. */
function build(types, tre) {
  const text = "mở quán cà phê nhỏ nên chọn xe đẩy kiosk hay quán";
  const scenes = {};
  const specs = types.map((type, i) => {
    const id = `s0${i + 1}`;
    const w = words(text, i * 5 + tre);
    scenes[id] = { start: i * 5, end: (i + 1) * 5, outro: false, lines: [{ on: w[0][1], off: w.at(-1)[2], words: w }] };
    const opt = type === "option" ? types.slice(0, i + 1).filter((t) => t === "option").length : undefined;
    return { id, ...{
      stack: { type, items: [{ opt: 1, at: "xe" }, { opt: 2, at: "kiosk" }, { opt: 3, at: "hay" }], count: { unit: "hướng mở quán" } },
      option: { type, opt, at: "xe", chips: [{ text: "vốn ít", at: "kiosk" }, { text: "cơ động", at: "hay" }] },
      pick: { type, title: { text: "Chọn nhanh", at: "nên" }, rows: [{ opt: 1, text: "mới thử bán", at: "xe" }, { opt: 2, text: "có chỗ đông", at: "kiosk" }] },
      focus: { type, title: { text: "Quán nhỏ", at: "nên" }, bullets: [{ text: "khi đã có khách", at: "xe" }] },
      rule: { type, lines: [{ text: "chọn theo vốn", at: "chọn" }, { text: "không theo mốt", at: "hay" }] },
      teaser: { type, label: "bảng giá", lines: [{ text: "ghi sổ", at: "chọn" }] },
      outro: { type, line: "tập 1" },
    }[type] };
  });
  return {
    timing: { duration: types.length * 5, fps: FPS, language: "vi", aspect: { width: 1080, height: 1920, safe: { top: 360, right: 180, bottom: 300, left: 80 }, captions: { maxWords: 5, maxChars: 30, bottom: 300, width: 820, fontSize: 52 } },
      beat0: 0, beatLen: 0.5172, kick: [], drops: [], outroBeat: 0, scenes, captions: [{ start: -0.07, end: 1.5, words: [["mở", 0.05], ["quán", 0.35]] }], sfx: [], env: {} },
    board: { options: NAMES.map((name, i) => ({ name, icon: ["smartphone", "laptop", "user"][i] })), scenes: specs },
  };
}

function makePage(dir, { timing, board }) {
  const p = join(dir, "index.html");
  const html = readFileSync(join(TPL, "index.html"), "utf8")
    .replaceAll("{{STYLE}}", "crt-signal-hud").replaceAll("{{WIDTH}}", "1080").replaceAll("{{HEIGHT}}", "1920")
    .replace("window.TIMING=null", () => `window.TIMING=${JSON.stringify(timing)}`)
    .replace("window.BRAND=null", () => `window.BRAND={"name":"SoKinL","hudLabel":"SOKINL AI","url":"studio.sokinl.io.vn"}`)
    .replace("window.STORYBOARD=null", () => `window.STORYBOARD=${JSON.stringify(board)}`);
  writeFileSync(p, html);
  return pathToFileURL(p).href;
}

/** Phần khung sáng hơn ngưỡng đen (luma giới hạn > 16 + 0,10 * 219), đo trên bản chụp thu nhỏ. */
async function brightShare(page, probe, t) {
  await page.evaluate((x) => { window.__timelines.main.seek(x, false); }, t); // đừng trả về timeline: Chrome đóng gói cả đối tượng, rất chậm
  const shot = await page.screenshot({ encoding: "base64", type: "png" });
  return probe.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2] > 25.5) n++;
    return n / (d.length / 4);
  }, shot);
}

const CASES = [
  ["bản Studio: tung, 3 lựa chọn, chọn nhanh", ["stack", "option", "option", "option", "pick"], 0.05],
  ["lời vào muộn 1,2 s", ["stack", "option", "option", "option", "pick"], 1.2],
  ["đủ loại cảnh, lời vào muộn", ["stack", "option", "focus", "rule", "teaser", "pick", "outro"], 1.2],
];
const lacks = [TPL, CHROME, PUPPETEER].find((p) => !existsSync(p));

for (const phu of [false, true]) {
  for (const [ten, types, tre] of CASES) {
    test(`không khung trống: ${ten}${phu ? " (CSS Studio phủ)" : ""}`, { skip: lacks ? `thiếu ${lacks}` : false, timeout: 170000 }, async () => {
      const { default: puppeteer } = await import(PUPPETEER);
      const dir = mkdtempSync(join(tmpdir(), "oc-trong-"));
      let browser;
      try {
        cpSync(TPL, dir, { recursive: true });
        if (phu) { cpSync(join(CSS_PHU, "styles"), join(dir, "styles"), { recursive: true }); cpSync(join(CSS_PHU, "theme.css"), join(dir, "theme.css")); }
        const data = build(types, tre);
        const url = makePage(dir, data);
        browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--allow-file-access-from-files", "--force-color-profile=srgb"] });
        const page = await browser.newPage();
        await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 0.25 });
        const loi = [];
        page.on("pageerror", (e) => loi.push(e.message));
        await page.goto(url, { waitUntil: "load" });
        await page.evaluate(() => document.fonts.ready.then(() => true));
        const probe = await browser.newPage();
        await page.bringToFront();
        assert.deepEqual(loi, []);
        // phụ đề đầu có mốc âm từng đẩy cả timeline trễ 0,07 s so với giọng
        const lech = await page.evaluate((id, t) => { const s = gsap.getTweensOf(document.getElementById(id)).map((k) => k.startTime()); return Math.min(...s.map((x) => Math.abs(x - t))); }, `sc-${data.board.scenes[1].id}`, 5);
        assert.ok(lech < 0.01, `cảnh 2 lệch ${lech} s so với timeline.json`);
        const trong = [];
        for (let i = 0; i < types.length; i++) {
          // 14 khung sau chỗ cắt soi từng khung, phần còn lại của cảnh cách 10 khung
          for (const k of [...Array(15).keys()].map((x) => x - 1).concat([20, 30, 40, 50, 60, 80, 100, 120])) {
            const f = i * 5 * FPS + k;
            if (f < 0) continue;
            const share = await brightShare(page, probe, f / FPS);
            if (share < SANG_TOI_THIEU) trong.push(`${types[i]}+${k}k=${(share * 100).toFixed(1)}%`);
          }
        }
        assert.deepEqual(trong, [], `khung trống: ${trong.join(" ")}`);
      } finally {
        await browser?.close();
        if (process.env.GIU_TRANG) cpSync(dir, process.env.GIU_TRANG, { recursive: true });
        rmSync(dir, { recursive: true, force: true });
      }
    });
  }
}
