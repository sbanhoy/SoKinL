#!/usr/bin/env node
// So hình seek2mp4 với HyperFrames trên từng kit, dựng thưa khung (mặc định 2 fps, kit > 100 s thì 1 fps) nên mỗi kit chỉ vài giây.
// Dùng khi thêm kit mới hoặc lên bản seek2mp4. Chạy tuần tự (luật: không render song song).
// node tools/seek2mp4/so-sanh.mjs --out=<thư mục> [--fps=2] <kit-dir>...   → <out>/ket-qua.jsonl, thoát 1 nếu có kit SSIM khung < 0,97
import { spawnSync } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chooseEngine, renderVideo } from "./engine.mjs";

const MIN_FRAME_SSIM = 0.97;
const WS = resolve(fileURLToPath(import.meta.url), "../../..");
const opt = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=");
const outDir = resolve(opt("out") || "tmp/seek2mp4-so-sanh");
const kits = process.argv.slice(2).filter((a) => !a.startsWith("--")).map((k) => resolve(k));
mkdirSync(outDir, { recursive: true });

const npx = join(WS, "sokinl-ai/.npm-cache/_npx");
const hfBin = readdirSync(npx).map((d) => join(npx, d, "node_modules/.bin/hyperframes")).find((p) => spawnSync(p, ["--version"]).status === 0);
if (!hfBin) throw new Error("không thấy hyperframes trong sokinl-ai/.npm-cache");

const seconds = (fn) => { const t = performance.now(); fn(); return Number(((performance.now() - t) / 1000).toFixed(1)); };
const hyperframes = (root, out, fps) => {
  const r = spawnSync(hfBin, ["render", root, "-o", out, "-f", String(fps), "-q", "high", "--quiet"], { cwd: root, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`hyperframes: ${(r.stderr || r.stdout).slice(-300)}`);
};
// shortest: thời lượng lẻ ở fps thưa thì HyperFrames làm tròn khung lên, seek2mp4 làm tròn gần nhất; chỉ so khung cả hai cùng có
const ssim = (a, b, statsFile) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-i", a, "-i", b, "-lavfi", `ssim=stats_file=${basename(statsFile)}:shortest=1`, "-f", "null", "-"], { cwd: outDir, encoding: "utf8" });
  const all = Number(/All:([\d.]+)/.exec(r.stderr)?.[1]);
  const frames = [...readFileSync(statsFile, "utf8").matchAll(/n:(\d+).*?All:([\d.]+)/g)].map((m) => ({ n: Number(m[1]) - 1, v: Number(m[2]) })).sort((x, y) => x.v - y.v);
  return { all, lowest: frames.slice(0, 3), count: frames.length };
};

function compare(root) {
  const name = basename(root);
  const pick = chooseEngine(root, { env: {} });
  if (pick.engine !== "seek2mp4") return { name, engine: "hyperframes", reason: pick.reason, ok: true };
  const fps = Number(opt("fps")) || (pick.size.duration > 100 ? 1 : 2);
  const file = (tag) => join(outDir, `${name}.${tag}.mp4`);
  const hf = seconds(() => hyperframes(root, file("hf"), fps));
  let used;
  const s2m = seconds(() => { used = renderVideo({ root, out: file("s2m"), fps, env: { ...process.env, SOKINL_RENDER_ENGINE: "" }, hyperframes() { throw new Error("seek2mp4 không dựng được"); }, log() {} }); });
  const s = ssim(file("s2m"), file("hf"), join(outDir, `${name}.ssim.txt`));
  return { name, engine: used, fps, giay: { hf, s2m }, ssim: s.all, khungThapNhat: s.lowest.map((f) => `${f.n / fps}s=${f.v}`), ok: s.lowest[0]?.v >= MIN_FRAME_SSIM };
}

// Nhường Studio và chat khác: chờ tới khi không còn render nào ngoài mình (công cụ này chạy tuần tự nên lúc này mình không dựng gì).
const othersRendering = () => /render-and-verify\.mjs|hyperframes\S* render |remotion\S* render /.test(
  spawnSync("ps", ["-axo", "command"], { encoding: "utf8" }).stdout.split("\n").filter((l) => !/\bzsh -c|\bbash -c|\bgrep\b/.test(l)).join("\n"));
const waitTurn = () => { while (othersRendering()) spawnSync("sleep", ["5"]); };

let bad = 0;
for (const root of kits) {
  waitTurn();
  let row;
  try { row = compare(root); } catch (e) { row = { name: basename(root), ok: false, loi: e.message }; }
  if (!row.ok) bad += 1;
  appendFileSync(join(outDir, "ket-qua.jsonl"), `${JSON.stringify(row)}\n`);
  console.log(`${row.ok ? "ok  " : "LECH"} ${JSON.stringify(row)}`);
}
process.exit(bad ? 1 : 0);
