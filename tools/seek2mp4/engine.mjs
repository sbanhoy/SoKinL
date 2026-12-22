// Chọn máy dựng hình cho kit SoKinL: seek2mp4 (nhanh ~2,3 lần) khi kit chỉ chuyển động bằng GSAP timeline và không có
// video; còn lại, hoặc khi seek2mp4 lỗi / sai số khung, dùng HyperFrames. Ép HyperFrames: SOKINL_RENDER_ENGINE=hyperframes.
// scripts/render-and-verify.mjs của kit dò lên thư mục cha tìm file này; không thấy thì kit tự dùng HyperFrames.
// Trang chạy ngoài sandbox Chromium: chỉ dựng kit của mình, không dựng URL ngoài.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { VERSION, isPatched } from "./va.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = join(HERE, "node_modules/seek2mp4");
const ENV_KEEP = /^(PATH|HOME|USER|LOGNAME|SHELL|TMPDIR|LANG|LC_.*|XDG_CACHE_HOME|SEEK2MP4_.*)$/;
const VIDEO_FILE = /\.(mp4|webm|mov|m4v)\b/i;
const VIDEO_IN_JS = /<video\b|createElement\(\s*["'`]video["'`]/;
const NOT_GSAP = [
  [/@keyframes\b/, "CSS @keyframes"],
  [/\.animate\(\s*[[{]/, "Web Animations"],
  [/\blottie\b/i, "Lottie"],
];

// Kit comic: ảnh chấm 264 px thu còn 18-22 px, Electron thu mịn hơn nên mất chất chấm (SSIM khung 0,80, đo 22/12/2026).
const HALFTONE = /url\([^)]*\bdots-(?:pink|ink)\b/;

export const cleanEnv = (env) => Object.fromEntries(Object.entries(env).filter(([k]) => ENV_KEEP.test(k)));

/** "" khi seek2mp4 dùng được, ngược lại là lý do. */
export function findInstallProblem() {
  try {
    const { version } = JSON.parse(readFileSync(join(PKG, "package.json"), "utf8"));
    if (version !== VERSION) return `seek2mp4 ${version}, cần ${VERSION}`;
    if (!isPatched(readFileSync(join(PKG, "electron/media-seek.cjs"), "utf8"))) return "seek2mp4 chưa vá (node tools/seek2mp4/va.mjs)";
    if (!existsSync(join(HERE, "node_modules/electron/path.txt"))) return "chưa tải Electron";
    return "";
  } catch {
    return "chưa cài seek2mp4 (bash tools/seek2mp4/cai.sh)";
  }
}

const WEBGL = /\bWebGLRenderer\b|getContext\(\s*["'`](?:experimental-)?webgl/;
const isLocal = (ref) => ref && !/^(?:[a-z]+:)?\/\//i.test(ref) && !ref.startsWith("data:");
const refsOf = (html, attr) => [...html.matchAll(new RegExp(`\\b${attr}\\s*=\\s*["']([^"'?#]+)`, "gi"))].map((m) => m[1]);

/** Đọc index.html, mọi composition con, và js/css trong dự án mà chúng trỏ tới. */
function readSources(root) {
  const base = resolve(root);
  const html = [];
  const code = [];
  const vendor = [];
  const seen = new Set();
  const load = (ref, from) => {
    const file = [resolve(base, ref), resolve(from, ref)].find((p) => p.startsWith(base + sep) && existsSync(p));
    if (!file || seen.has(file)) return file ? null : undefined;
    seen.add(file);
    return { file, text: readFileSync(file, "utf8") };
  };
  const queue = [["index.html", base]];
  while (queue.length) {
    const [ref, from] = queue.shift();
    const got = load(ref, from);
    if (got === undefined) return { problem: `không đọc được composition ${ref}` };
    if (!got) continue;
    const text = got.text.replace(/<!--[\s\S]*?-->/g, "");
    html.push(text);
    refsOf(text, "data-composition-src").forEach((r) => queue.push([r, dirname(got.file)]));
    for (const r of [...refsOf(text, "src"), ...refsOf(text, "href")]) {
      if (!isLocal(r) || !/\.(m?js|css)$/i.test(r)) continue;
      const c = load(r, dirname(got.file));
      if (c) (/\.min\.js$/i.test(r) ? vendor : code).push(c.text); // thư viện nén chỉ để biết có WebGL, không xét luật chuyển động
    }
  }
  return { html, code, webgl: [...html, ...code, ...vendor].some((t) => WEBGL.test(t)) };
}

function hasClip(root) {
  const inAssets = existsSync(join(root, "assets")) && readdirSync(join(root, "assets"), { recursive: true }).some((f) => VIDEO_FILE.test(f));
  if (inAssets) return true;
  if (!existsSync(join(root, "data"))) return false;
  // chỉ dữ liệu cảnh; các file sổ sách dưới đây ghi tên MP4 đầu ra, không phải clip đầu vào
  return readdirSync(join(root, "data")).some((f) => /\.(json|js)$/.test(f) && !/report|log|versions|framejam/.test(f) && VIDEO_FILE.test(readFileSync(join(root, "data", f), "utf8")));
}

function rootSize(html) {
  const tag = /<[a-z][^>]*\bdata-composition-id\s*=[^>]*>/i.exec(html)?.[0] || "";
  const num = (name) => Number(new RegExp(`\\bdata-${name}\\s*=\\s*["']([\\d.]+)["']`).exec(tag)?.[1]);
  const size = { width: num("width"), height: num("height"), duration: num("duration") };
  return Object.values(size).every((n) => n > 0) ? size : null;
}

export function chooseEngine(root, { env = process.env, installProblem = findInstallProblem } = {}) {
  const hyperframes = (reason) => ({ engine: "hyperframes", reason });
  if ((env.SOKINL_RENDER_ENGINE || "").trim().toLowerCase() === "hyperframes") return hyperframes("SOKINL_RENDER_ENGINE=hyperframes");
  const problem = installProblem();
  if (problem) return hyperframes(problem);
  const src = readSources(root);
  if (src.problem) return hyperframes(src.problem);
  if (src.html.some((t) => /<video\b/i.test(t))) return hyperframes("kit có <video>");
  if (src.code.some((t) => VIDEO_IN_JS.test(t)) && hasClip(root)) return hyperframes("cảnh JS dùng clip video");
  const other = NOT_GSAP.find(([re]) => [...src.html, ...src.code].some((t) => re.test(t)));
  if (other) return hyperframes(`chuyển động ngoài GSAP: ${other[1]}`);
  if (src.code.some((t) => HALFTONE.test(t))) return hyperframes("họa tiết chấm halftone");
  const size = rootSize(src.html[0]);
  if (!size) return hyperframes("root thiếu data-width/height/duration");
  return { engine: "seek2mp4", reason: "chỉ GSAP, không video", size, webgl: src.webgl };
}

// Đo trên Mac mini M4 22/12/2026: 2 luồng ~1,6 GB, 4 luồng ~3,3 GB, 7 luồng (mặc định của seek2mp4) ~5,8 GB mà không nhanh hơn 4.
// Kit 3D chỉ 1 luồng: luồng sau phải vẽ lại 3D từ giây 0 tới đoạn của nó, ~30 s cho video 15 s, chạm hạn chờ khung của seek2mp4
// («segment reset stalled», 2 lần trong 6 lượt). Đo espresso 15 s: 2 luồng 50 s, 1 luồng 35 s.
export const workersFor = (lowMemory, webgl = false) => (webgl ? 1 : lowMemory ? 2 : 4);

function runSeek2mp4({ root, out, fps, size, env, workers }) {
  const args = [join(PKG, "dist/cli.js"), "render", join(root, "index.html"), "-o", out, "--width", String(size.width), "--height", String(size.height),
    "--fps", String(fps), "--duration", String(size.duration), "--crf", "15", "--seek", "hyperframes",
    // mỗi luồng một đoạn liền mạch: bản vá đi tuần tự từ đầu tới đoạn của nó, nhiều đoạn thì đi lại nhiều lần
    "--workers", String(workers), "--segment-seconds", String(Math.ceil(size.duration / workers))];
  const r = spawnSync(process.execPath, args, { cwd: root, stdio: "inherit", env: cleanEnv(env), timeout: (120 + size.duration * 4) * 1000 });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`seek2mp4 thoát mã ${r.status ?? r.signal}`);
}

const probeFrames = (out) => Number(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", out], { encoding: "utf8" }).trim().replace(/,$/, ""));

/** Dựng hình (không tiếng) ra `out`, trả về tên máy đã dùng. `hyperframes` là hàm dựng cũ của kit. */
export function renderVideo({ root, out, fps, hyperframes, lowMemory = true, env = process.env, installProblem, seek2mp4 = runSeek2mp4, countFrames = probeFrames, log = console.log }) {
  const choice = chooseEngine(root, { env, installProblem });
  if (choice.engine === "seek2mp4") {
    try {
      log(`> seek2mp4 render ${choice.size.width}x${choice.size.height} ${choice.size.duration}s @${fps}`);
      seek2mp4({ root, out, fps, size: choice.size, env, workers: workersFor(lowMemory, choice.webgl) });
      const want = Math.round(choice.size.duration * fps);
      const got = countFrames(out);
      if (got !== want) throw new Error(`ra ${got} khung, cần ${want}`);
      log("engine: seek2mp4");
      return "seek2mp4";
    } catch (e) {
      log(`CẢNH BÁO: seek2mp4 hỏng (${e.message}), dựng lại bằng HyperFrames`);
    }
  }
  hyperframes();
  log(`engine: hyperframes${choice.engine === "hyperframes" ? ` (${choice.reason})` : " (sau khi seek2mp4 hỏng)"}`);
  return "hyperframes";
}
