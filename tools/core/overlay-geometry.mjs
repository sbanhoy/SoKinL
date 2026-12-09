#!/usr/bin/env node
// overlay-geometry.mjs — đo hình học lớp phủ bố cục của một project Engine Motion (task c17-overlays).
//
//   node tools/core/overlay-geometry.mjs <projectDir> --json [--roles <roles.json>] [--shots <dir>]
//
// Mở index.html của project bằng Chrome headless (puppeteer-core trong hypit-lab/probe, KHÔNG cài thêm),
// viewport 1080x1920, tua `window.__timelines.main` (GSAP paused timeline — đúng cách renderer HyperFrames
// seek, xem scripts/snapshot-scenes.mjs + runtime/motion-runtime.js) tới 0,5 s và giữa mỗi cảnh trong
// data/timeline.json, rồi trả bounding box (toạ độ trang, đã tính transform), `fontSize` computed (px) và text
// của các phần tử khớp selector trong roles.json.
//
// roles.json: {"content":[...selectors],"caption":[...],"title":[...]} + (tuỳ chọn) "hud":[...]
// (thanh đầu/chân, nhãn REC, số đếm, khung trang trí cố định) + "match":[file...] để kit tự nhận ra project.
// Không ghi gì vào project.
//
// Vòng 3 (c17-overlays3): mỗi phần tử CHỮ trả thêm `lines` (số dòng hiển thị, đếm bằng Range.getClientRects()
// gộp theo top) và `lastLineWords` (số từ trên dòng cuối) — để bắt lỗi "xuống dòng lẻ 1 chữ". Phần tử khung
// chỉ chứa phần tử con (không có chữ trực tiếp) trả `lines: null` để bộ kiểm không đếm nhầm khung bao.
//
// Exit 0 = đo xong. Exit 1 = lỗi (không thấy Chrome/GSAP/timeline, project thiếu file).

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "../../hypit-lab/probe/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const OV = path.join(WS, "sokinl-core", "engines", "motion", "overlays");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OPEN_T = 0.5;

const argv = process.argv.slice(2);
const flag = (n) => argv.includes(`--${n}`);
const opt = (n, d = null) => {
  const i = argv.indexOf(`--${n}`);
  return i > -1 && argv[i + 1] ? argv[i + 1] : d;
};
const project = argv.find((a) => !a.startsWith("--") && argv[argv.indexOf(a) - 1]?.startsWith("--") !== true);

function die(msg) {
  console.error(`overlay-geometry: ${msg}`);
  process.exit(1);
}
if (!project) die("thiếu <projectDir>. Dùng: node tools/core/overlay-geometry.mjs <projectDir> --json");
const root = path.resolve(project);
for (const f of ["index.html", "data/timeline.json"]) if (!fs.existsSync(path.join(root, f))) die(`không thấy ${f} trong ${root}`);

/** roles.json: ưu tiên --roles, sau đó kit nào có "match" đúng với file trong project. */
function loadRoles() {
  const explicit = opt("roles");
  if (explicit) {
    const p = path.resolve(explicit);
    if (!fs.existsSync(p)) die(`không thấy roles.json: ${p}`);
    return { file: p, roles: JSON.parse(fs.readFileSync(p, "utf8")) };
  }
  if (!fs.existsSync(OV)) die(`không thấy thư mục lớp phủ ${OV}`);
  const kits = fs
    .readdirSync(OV, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
  for (const kit of kits) {
    const p = path.join(OV, kit, "roles.json");
    if (!fs.existsSync(p)) continue;
    let roles;
    try {
      roles = JSON.parse(fs.readFileSync(p, "utf8"));
    } catch {
      continue;
    }
    const need = Array.isArray(roles.match) ? roles.match : [];
    if (need.length && need.every((f) => fs.existsSync(path.join(root, f)))) return { file: p, roles };
  }
  die(`không khớp kit nào trong ${path.relative(WS, OV)} — truyền --roles <roles.json>`);
}

const { file: rolesFile, roles } = loadRoles();
for (const k of ["content", "caption", "title"]) if (!Array.isArray(roles[k])) die(`roles.json thiếu mảng "${k}" (${rolesFile})`);
// role tuỳ chọn (task c17-overlays2: comic khai "logo" + "panel") — giữ thứ tự cố định để kết quả ổn định.
const extraRoles = Object.keys(roles).filter((k) => Array.isArray(roles[k]) && !["content", "caption", "title", "match"].includes(k)).sort();
const ROLE_ORDER = ["content", "caption", "title", ...extraRoles];

const timeline = JSON.parse(fs.readFileSync(path.join(root, "data/timeline.json"), "utf8"));
const scenes = Object.entries(timeline.scenes || {});
if (!scenes.length) die("data/timeline.json không có scenes");

const frames = [{ t: OPEN_T, kind: "open", scene: scenes[0][0] }];
for (const [id, s] of scenes) {
  const start = Number(s.start);
  const end = Number(s.end);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue;
  frames.push({ t: +(start + (end - start) / 2).toFixed(3), kind: "mid", scene: id });
}
frames.sort((a, b) => a.t - b.t);
frames[0].kind = "open";

if (!fs.existsSync(CHROME)) die(`không thấy Chrome ở ${CHROME} (đặt CHROME_PATH=...)`);

const shotsDir = opt("shots");
if (shotsDir) fs.mkdirSync(path.resolve(shotsDir), { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--window-size=1080,1920", "--force-device-scale-factor=1", "--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required"],
  defaultViewport: { width: 1080, height: 1920, deviceScaleFactor: 1 },
  protocolTimeout: 180000,
});

let out;
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 200));
  });
  await page.goto(pathToFileURL(path.join(root, "index.html")).href, { waitUntil: "load", timeout: 60000 });

  // GSAP + DOM phải sẵn sàng; font phải load xong để bbox không nhảy.
  await page
    .waitForFunction(() => window.gsap && window.__timelines && window.__timelines.main && document.querySelector("#root"), { timeout: 45000 })
    .catch(() => die(`trang không dựng được timeline (gsap/__timelines.main). Lỗi trang: ${errors.slice(-3).join(" | ") || "không có"}`));
  await page.evaluate(() => document.fonts?.ready);
  // ảnh (nếu có) ảnh hưởng chiều cao vài khối; chờ tối đa 8 s rồi đo.
  await page.evaluate(
    (ms) =>
      Promise.race([
        Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => (i.onload = i.onerror = r)))),
        new Promise((r) => setTimeout(r, ms)),
      ]),
    8000
  );

  const collect = (sel, role) =>
    page.evaluate(
      ({ sel, role }) => {
        const shown = (el) => {
          if (!el) return false;
          let o = 1;
          for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
            const cs = getComputedStyle(n);
            if (cs.display === "none" || cs.visibility === "hidden" || cs.visibility === "collapse") return false;
            const own = parseFloat(cs.opacity);
            o *= Number.isFinite(own) ? own : 1;
            if (o <= 0.05) return false;
          }
          return true;
        };
        const out = [];
        // Số dòng + số từ dòng cuối của phần tử CHỮ. Đếm bằng Range.getClientRects() của từng từ rồi gộp
        // theo top (sai số nửa dòng) — không dùng innerText vì khung bao (vd .tb-it) sẽ đếm lẫn phần tử con.
        const lineStats = (el) => {
          const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && String(n.nodeValue || "").trim());
          if (!ownText) return { lines: null, lastLineWords: null };
          const words = [];
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            // bỏ chữ nằm trong khối con (block/flex/grid: <small>, <div>…) — đó là khối riêng, không phải
            // dòng của phần tử này; vẫn tính chữ trong inline con (<em>, <b>, <span>).
            let blockChild = false;
            for (let p = n.parentElement; p && p !== el; p = p.parentElement) {
              const d = getComputedStyle(p).display;
              if (!/^inline/.test(d) && d !== "contents") {
                blockChild = true;
                break;
              }
            }
            if (blockChild) continue;
            const v = String(n.nodeValue || "");
            const re = /\S+/g;
            for (let m = re.exec(v); m; m = re.exec(v)) {
              const r = document.createRange();
              r.setStart(n, m.index);
              r.setEnd(n, m.index + m[0].length);
              const box = [...r.getClientRects()].find((x) => x.width > 0 && x.height > 1);
              if (box) words.push({ top: box.top, h: box.height, word: m[0] });
            }
          }
          if (!words.length) return { lines: null, lastLineWords: null };
          words.sort((a, b) => a.top - b.top);
          const medH = [...words].sort((a, b) => a.h - b.h)[Math.floor(words.length / 2)].h;
          const tol = Math.max(6, medH * 0.62);
          const groups = [];
          for (const w of words) {
            const g = groups[groups.length - 1];
            if (g && w.top - g.top <= tol) g.words.push(w.word);
            else groups.push({ top: w.top, words: [w.word] });
          }
          return { lines: groups.length, lastLineWords: groups[groups.length - 1].words.length };
        };
        for (const s of sel) {
          for (const el of document.querySelectorAll(s)) {
            if (!shown(el)) continue;
            const r = el.getBoundingClientRect();
            if (r.width < 2 || r.height < 2) continue;
            if (r.bottom <= 0 || r.top >= window.innerHeight) continue;
            const text = String(el.innerText || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 140);
            // fontSize computed (px) — task c17-overlays2: đo chữ thật to/nhỏ, không chỉ đo khung.
            const fsz = parseFloat(getComputedStyle(el).fontSize);
            const { lines, lastLineWords } = lineStats(el);
            out.push({ role, selector: s, top: Math.round(r.top + window.scrollY), bottom: Math.round(r.bottom + window.scrollY), left: Math.round(r.left + window.scrollX), right: Math.round(r.right + window.scrollX), fontSize: Number.isFinite(fsz) ? Math.round(fsz * 100) / 100 : 0, lines, lastLineWords, text });
          }
        }
        return out;
      },
      { sel, role }
    );

  const result = { project: path.relative(WS, root) || ".", roles: path.relative(WS, rolesFile), viewport: { w: 1080, h: 1920 }, frames: [] };
  for (const f of frames) {
    await page.evaluate((t) => {
      const tl = window.__timelines.main;
      tl.pause();
      tl.seek(t, false);
    }, f.t);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const elements = [];
    for (const role of ROLE_ORDER) elements.push(...(await collect(roles[role], role)));
    result.frames.push({ t: f.t, kind: f.kind, scene: f.scene, viewport: { w: 1080, h: 1920 }, elements });
    if (shotsDir) {
      const name = `${String(f.t).replace(".", "_")}-${f.scene}-${f.kind}.png`;
      await page.screenshot({ path: path.join(path.resolve(shotsDir), name) });
    }
  }
  if (errors.length) result.pageErrors = errors.slice(0, 5);
  out = result;
} finally {
  await browser.close();
}

if (flag("json")) {
  const target = opt("out");
  const text = JSON.stringify(out, null, 1);
  if (target) fs.writeFileSync(path.resolve(target), text);
  console.log(text);
} else {
  const rel = path.relative(WS, root) || ".";
  console.log(`${rel}  (roles: ${path.relative(WS, rolesFile)})`);
  for (const f of out.frames) {
    const pick = (r) => f.elements.filter((e) => e.role === r).sort((a, b) => a.top - b.top);
    console.log(`\n${f.t.toFixed(2)}s ${f.kind.padEnd(4)} ${f.scene}`);
    for (const r of ROLE_ORDER) {
      const list = pick(r);
      if (!list.length) {
        console.log(`  ${r.padEnd(7)} —`);
        continue;
      }
      console.log(`  ${r.padEnd(7)} top ${Math.min(...list.map((e) => e.top))} … bottom ${Math.max(...list.map((e) => e.bottom))} (${list.length} pt)`);
      for (const e of list.slice(0, 4)) console.log(`          y${e.top}-${e.bottom}${Number.isFinite(e.lines) ? ` ${e.lines}dòng/${e.lastLineWords}từ-cuối` : ""}  ${e.selector}  ${e.text.slice(0, 46)}`);
    }
  }
  if (out.pageErrors) console.log(`\npageErrors: ${out.pageErrors.join(" | ")}`);
}
