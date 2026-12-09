#!/usr/bin/env node
// check-overlays4.mjs — Bộ kiểm vòng 4 của Claude (DSH KHÔNG được sửa, KHÔNG cần đọc): bố cục Engine Motion v2 của kit tech
// khi bảng MỎNG (2 mục, không chân) như LLM viết sau Đợt 2C.
// Claude dựng thật 14/11 22:11 + đo project mẫu kits/fixture-tech-sparse-9x16 (15/11): `.tb-col{justify-content:space-between}`
// đẩy mục đầu lên đỉnh, mục cuối xuống đáy → giữa bảng trống 554–822 px (bars, compare, stat, flow 2 bước);
// stack 2 dòng chỉ chiếm 362 px ở đỉnh; ô flow rộng 560/960 lệch trái.
// Luật: (A) mẫu mỏng: khoảng trống dọc lớn nhất ≤ 300 px, khối nội dung cao ≥ 440 px, chữ ≥ 44 px, không tràn bảng, không lẻ chữ;
//       (B) mẫu đầy đặn gốc (SAMPLES.json): không tụt so với vòng trước (đáy nội dung ≥ y1380 ở ≥ n−2 khung, chữ ≥ 36 px).
// Ảnh lưới khung giữa cảnh của mẫu mỏng ghi ra /tmp/claude-pull/ov4-after.jpg (để soi bằng tools/llm/look.mjs).
//   node tools/studio-ci/checks/check-overlays4.mjs
import { readFileSync, existsSync, readdirSync, cpSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const OV = path.join(WS, "sokinl-core/engines/motion/overlays");
const GEO = path.join(WS, "tools/core/overlay-geometry.mjs");
const FIX = path.join(WS, "kits/fixture-tech-sparse-9x16");
const RICH = path.join(WS, JSON.parse(readFileSync(path.join(OV, "SAMPLES.json"), "utf8")).tech);
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d && !ok ? " — " + String(d).slice(0, 400) : ""}`);
};
const skip = (p) => !/\/(renders|snapshots|out|review|node_modules|\.git)(\/|$)/.test(p);
const BOARD = { top: 300, bottom: 1430, left: 60, right: 1020 };

function measure(src, shots) {
  const dir = tmpDir("ov4-");
  cpSync(src, dir, { recursive: true, filter: skip });
  cpSync(path.join(OV, "tech"), dir, { recursive: true, filter: (p) => !p.endsWith("roles.json") });
  const args = [GEO, dir, "--json", "--roles", path.join(OV, "tech/roles.json")];
  if (shots) args.push("--shots", path.join(dir, "shots"));
  const r = spawnSync(process.execPath, args, { encoding: "utf8", timeout: 300000 });
  let g = {};
  try {
    g = JSON.parse(r.stdout || "{}");
  } catch {}
  return { dir, frames: g.frames || [], err: r.status === 0 ? "" : String(r.stderr).slice(-300) };
}
const content = (f) => (f.elements || []).filter((e) => e.role === "content" && e.bottom > e.top && e.right > e.left);
function stats(f) {
  const els = content(f);
  if (!els.length) return null;
  const iv = els.map((e) => [e.top, e.bottom]).sort((a, b) => a[0] - b[0]);
  const m = [];
  for (const x of iv) {
    if (m.length && x[0] <= m.at(-1)[1]) m.at(-1)[1] = Math.max(m.at(-1)[1], x[1]);
    else m.push([...x]);
  }
  let gap = 0;
  for (let i = 1; i < m.length; i++) gap = Math.max(gap, m[i][0] - m[i - 1][1]);
  const text = els.filter((e) => Number.isFinite(e.lines) && e.lines >= 1);
  return {
    top: Math.min(...els.map((e) => e.top)),
    bottom: Math.max(...els.map((e) => e.bottom)),
    left: Math.min(...els.map((e) => e.left)),
    right: Math.max(...els.map((e) => e.right)),
    gap,
    extent: m.length ? m.at(-1)[1] - m[0][0] : 0,
    center: m.length ? Math.round((m[0][0] + m.at(-1)[1]) / 2) : 0,
    minFont: text.length ? Math.min(...text.map((e) => e.fontSize)) : 0,
    orphans: text.filter((e) => e.lines >= 2 && e.lastLineWords === 1 && String(e.text || "").trim().split(/\s+/).length >= 3).map((e) => e.text),
  };
}
const show = (s) => (s ? `y${s.top}-${s.bottom} trống ${s.gap} cao ${s.extent} chữ ${s.minFont}` : "trống");
// Đúng lệnh scripts/render-and-verify.mjs chạy trước khi render (hyperframes@0.8.75 check). Dựng thật 15/11 09:41
// "Giải thích Wi-Fi 7": compare 2 dòng dài ("Wi-Fi 6 khoảng 9,6 Gbps") ở chế độ .tb-few tràn lên đè tiêu đề →
// Layout "content_overlap" → render bị chặn. Trả danh sách dòng ✗ của phần Layout (rỗng = đạt).
function hfLayoutErrors(dir) {
  const r = spawnSync("npx", ["--yes", "hyperframes@0.8.75", "check"], { cwd: dir, encoding: "utf8", timeout: 240000, env: { ...process.env, PATH: `/opt/homebrew/bin:${process.env.PATH}` } });
  const out = String(r.stdout || "") + String(r.stderr || "");
  if (!/\nLayout\n/.test(out)) return [`không đọc được kết quả hyperframes check: ${out.slice(-300)}`];
  const layout = out.split(/\nLayout\n/)[1].split(/\n(?:Motion|Contrast|Snapshots|Runtime|Lint)\n/)[0];
  return (layout.match(/^\s*✗.*$/gm) || []).map((l) => l.trim().slice(0, 220));
}

// ---------------------------------------------------------------- (A) mẫu mỏng
rec("có project mẫu mỏng kits/fixture-tech-sparse-9x16", existsSync(path.join(FIX, "index.html")), "dựng lại: bash tools/core/make-fixture-tech-sparse.sh");
const A = measure(FIX, true);
rec("đo được mẫu mỏng (overlay-geometry exit 0, có khung giữa cảnh)", A.frames.some((f) => f.kind === "mid"), A.err);
const midA = A.frames.filter((f) => f.kind === "mid" && !/^s01|outro/.test(f.scene));
for (const f of midA) {
  const s = stats(f);
  const ok = s && s.gap <= 300 && s.extent >= 440 && s.minFont >= 44;
  rec(`mỏng ${f.scene}: trống dọc ≤ 300, khối cao ≥ 440, chữ ≥ 44`, !!ok, show(s));
  rec(`mỏng ${f.scene}: khối nội dung nằm giữa bảng (tâm y640–1100), không dồn đỉnh/đáy`, !!s && s.center >= 640 && s.center <= 1100, s ? `tâm y${s.center} (${s.top}-${s.bottom})` : "");
  const inside = s && s.top >= BOARD.top && s.bottom <= BOARD.bottom && s.left >= BOARD.left && s.right <= BOARD.right;
  rec(`mỏng ${f.scene}: không tràn bảng (y300–1430, x60–1020)`, !!inside, s ? `x${s.left}-${s.right} y${s.top}-${s.bottom}` : "");
  rec(`mỏng ${f.scene}: không dòng cuối lẻ 1 chữ`, s && s.orphans.length === 0, s?.orphans.join(" | "));
}
// flow (2–3 bước, không ghi chú bên phải) — ô bước phải nằm giữa ngang, không lệch trái (Claude soi lưới vòng 4: flow 3 bước tâm x≈368)
for (const f of midA) {
  const steps = (f.elements || []).filter((e) => e.selector === ".tb-step .card b" && e.right > e.left);
  if (!steps.length) continue;
  const off = steps.filter((e) => Math.abs((e.left + e.right) / 2 - 540) > 80).map((e) => `"${String(e.text).slice(0, 18)}" tâm x${Math.round((e.left + e.right) / 2)}`);
  rec(`mỏng ${f.scene}: chữ các bước flow nằm giữa ngang (tâm x460–620)`, off.length === 0, off.join(" | "));
}
// bars: nhãn và số không dính nhau (dựng thật 15/11 07:07: "Nhiều nhất1.000 lần")
function barClash(frames) {
  const out = [];
  for (const f of frames) {
    const els = f.elements || [];
    const lbls = els.filter((e) => e.selector === ".tb-bar .lbl" && e.right > e.left);
    const nums = els.filter((e) => e.selector === ".tb-bar .num" && e.right > e.left);
    for (const l of lbls) {
      const n = nums.find((x) => Math.min(x.bottom, l.bottom) - Math.max(x.top, l.top) > 10);
      if (n && n.left - l.right < 20) out.push(`${f.scene} "${l.text}"|"${n.text}" cách ${Math.round(n.left - l.right)}px`);
    }
  }
  return out;
}
{
  const errs = hfLayoutErrors(A.dir);
  rec("mỏng: hyperframes check (lệnh trước render) — phần Layout 0 lỗi ✗ (gồm compare 2 dòng dài s09)", errs.length === 0, errs.join(" | "));
}
const clashA = barClash(midA);
rec("mỏng: nhãn thanh số và con số cách nhau ≥ 20 px", clashA.length === 0 && midA.some((f) => (f.elements || []).some((e) => e.selector === ".tb-bar .num")), clashA.join(" | ") || "không đo được .tb-bar .num");
// ảnh lưới để soi
const shotDir = path.join(A.dir, "shots");
const mids = existsSync(shotDir) ? readdirSync(shotDir).filter((x) => x.endsWith("-mid.png")).sort((a, b) => parseFloat(a.replace("_", ".")) - parseFloat(b.replace("_", "."))) : [];
if (mids.length) {
  mkdirSync("/tmp/claude-pull", { recursive: true });
  const inputs = mids.flatMap((m) => ["-i", path.join(shotDir, m)]);
  const n = mids.length;
  const filt = mids.map((_, i) => `[${i}:v]scale=270:-1[v${i}];`).join("") + mids.map((_, i) => `[v${i}]`).join("") + `xstack=inputs=${n}:layout=` + mids.map((_, i) => `${(i % 5) * 270}_${Math.floor(i / 5) * 480}`).join("|");
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", filt, "-frames:v", "1", "/tmp/claude-pull/ov4-after.jpg"], { encoding: "utf8", env: { ...process.env, PATH: `/opt/homebrew/bin:${process.env.PATH}` } });
  rec("ghi ảnh lưới /tmp/claude-pull/ov4-after.jpg", r.status === 0, String(r.stderr).slice(-200));
}

// ---------------------------------------------------------------- (B) mẫu đầy đặn gốc: không tụt
const B = measure(RICH, false);
const midB = B.frames.filter((f) => f.kind === "mid");
rec("đo được mẫu đầy đặn gốc", midB.length >= 8, B.err);
const sB = midB.map((f) => ({ scene: f.scene, s: stats(f) }));
const low = sB.filter((x) => !x.s || x.s.bottom < 1380);
rec(`đầy đặn: đáy nội dung ≥ y1380 ở ≥ ${midB.length - 2}/${midB.length} khung`, low.length <= 2, low.map((x) => `${x.scene} ${show(x.s)}`).join(" | "));
// Cỡ chữ nhỏ nhất đo 15/11 trước vòng 4 (chip/nguồn/ghi chú nhỏ theo thiết kế); không được nhỏ hơn quá 2 px.
const BASE_FONT = { "s01-hook": 28, "s03-secret": 34, "s04-numbers": 34, "s05-compare": 30, "s07-limit": 28 };
const smallB = sB.filter((x) => x.s && x.s.minFont < (BASE_FONT[x.scene] ?? 36) - 2);
rec("đầy đặn: cỡ chữ nhỏ nhất không tụt so với trước vòng 4", smallB.length === 0, smallB.map((x) => `${x.scene} ${x.s.minFont}`).join(" | "));
const outB = sB.filter((x) => x.s && (x.s.top < BOARD.top || x.s.bottom > BOARD.bottom || x.s.left < BOARD.left || x.s.right > BOARD.right));
rec("đầy đặn: không tràn bảng", outB.length === 0, outB.map((x) => `${x.scene} x${x.s.left}-${x.s.right} y${x.s.top}-${x.s.bottom}`).join(" | "));
const clashB = barClash(midB);
rec("đầy đặn: nhãn thanh số và con số cách nhau ≥ 20 px", clashB.length === 0, clashB.join(" | "));
const orB = sB.flatMap((x) => (x.s?.orphans || []).map((o) => `${x.scene} "${o}"`));
rec("đầy đặn: không dòng cuối lẻ 1 chữ", orB.length === 0, orB.join(" | "));
{
  const errs = hfLayoutErrors(B.dir);
  rec("đầy đặn: hyperframes check — phần Layout 0 lỗi ✗", errs.length === 0, errs.join(" | "));
}

console.log(`check-overlays4: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
