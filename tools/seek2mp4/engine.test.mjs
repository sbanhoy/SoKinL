import { after, test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { chooseEngine, cleanEnv, renderVideo, workersFor } from "./engine.mjs";

const dirs = [];
after(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));
const ROOT = (body = "", attrs = 'data-width="1080" data-height="1920" data-duration="14.4"') =>
  `<html><body><div id="root" data-composition-id="main" data-start="0" ${attrs}>${body}</div><script src="scenes/a.js"></script></body></html>`;
function project(files) {
  const root = mkdtempSync(join(tmpdir(), "s2m-"));
  dirs.push(root);
  for (const [name, text] of Object.entries({ "index.html": ROOT(), "scenes/a.js": "window.__timelines.main = tl;", ...files })) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), text);
  }
  return root;
}
const installed = () => "";
const pick = (files, env = {}) => chooseEngine(project(files), { env, installProblem: installed });

test("kit chỉ có GSAP thì dùng seek2mp4, lấy khổ và độ dài từ root", () => {
  const c = pick({});
  assert.equal(c.engine, "seek2mp4");
  assert.deepEqual(c.size, { width: 1080, height: 1920, duration: 14.4 });
});

test("SOKINL_RENDER_ENGINE=hyperframes thắng", () => {
  assert.equal(pick({}, { SOKINL_RENDER_ENGINE: "hyperframes" }).engine, "hyperframes");
});

test("chưa cài hoặc chưa vá thì HyperFrames", () => {
  const c = chooseEngine(project({}), { env: {}, installProblem: () => "chưa vá" });
  assert.equal(c.engine, "hyperframes");
  assert.match(c.reason, /chưa vá/);
});

test("có thẻ <video trong index.html thì HyperFrames", () => {
  assert.equal(pick({ "index.html": ROOT('<video id="clip" src="a.mp4"></video>') }).engine, "hyperframes");
});

test("<video nằm trong chú thích HTML thì không tính", () => {
  assert.equal(pick({ "index.html": ROOT('<!-- xoá <video id="clip"> khi không có clip -->') }).engine, "seek2mp4");
});

test("<video trong composition con (kể cả lồng nhau) thì HyperFrames", () => {
  const files = {
    "index.html": ROOT('<div data-composition-src="compositions/a.html"></div>'),
    "compositions/a.html": '<div data-composition-src="compositions/b.html"></div>',
    "compositions/b.html": "<video src='x.mp4'></video>",
  };
  assert.equal(pick(files).engine, "hyperframes");
});

test("composition con không đọc được thì HyperFrames", () => {
  assert.equal(pick({ "index.html": ROOT('<div data-composition-src="compositions/mat.html"></div>') }).engine, "hyperframes");
});

test("JS có thể tạo video: chỉ HyperFrames khi dự án thật sự có clip", () => {
  const js = { "scenes/a.js": 'const v = document.createElement("video");' };
  assert.equal(pick(js).engine, "seek2mp4");
  assert.equal(pick({ ...js, "data/versions.json": '{"videoPath":"out/v1.mp4"}' }).engine, "seek2mp4");
  assert.equal(pick({ ...js, "assets/media/clip.mp4": "x" }).engine, "hyperframes");
  assert.equal(pick({ ...js, "data/storyboard.json": '{"clip":"https://a.b/c.webm"}' }).engine, "hyperframes");
});

test("chuyển động ngoài GSAP (CSS, WAAPI, Lottie) thì HyperFrames", () => {
  assert.equal(pick({ "a.css": "@keyframes x { to { opacity: 0 } }", "index.html": ROOT("", 'data-width="2" data-height="2" data-duration="1"').replace("<body>", '<link rel="stylesheet" href="a.css"><body>') }).engine, "hyperframes");
  assert.equal(pick({ "scenes/a.js": "el.animate([{}], 300)" }).engine, "hyperframes");
  assert.equal(pick({ "scenes/a.js": "lottie.loadAnimation({})" }).engine, "hyperframes");
});

test("root thiếu khổ hoặc độ dài thì HyperFrames", () => {
  assert.equal(pick({ "index.html": ROOT("", 'data-width="1080"') }).engine, "hyperframes");
});

const run = (over) => {
  const log = [];
  const calls = [];
  const engine = renderVideo({
    root: project(over.files || {}), out: "/tmp/x.mp4", fps: 30, env: {}, installProblem: installed, log: (m) => log.push(m),
    hyperframes: () => calls.push("hf"), seek2mp4: () => { calls.push("s2m"); over.fail?.(); }, countFrames: () => over.frames ?? 432,
  });
  return { engine, calls, log: log.join("\n") };
};

test("đủ khung thì nhận bản seek2mp4, không gọi HyperFrames", () => {
  const r = run({});
  assert.deepEqual([r.engine, r.calls], ["seek2mp4", ["s2m"]]);
  assert.match(r.log, /engine: seek2mp4/);
});

test("sai số khung thì dựng lại bằng HyperFrames và ghi rõ", () => {
  const r = run({ frames: 431 });
  assert.deepEqual([r.engine, r.calls], ["hyperframes", ["s2m", "hf"]]);
  assert.match(r.log, /431.*432/);
});

test("seek2mp4 lỗi thì dựng lại bằng HyperFrames", () => {
  const r = run({ fail: () => { throw new Error("chết"); } });
  assert.deepEqual([r.engine, r.calls], ["hyperframes", ["s2m", "hf"]]);
  assert.match(r.log, /chết/);
});

test("HyperFrames lỗi thì lỗi nổi lên, không nuốt", () => {
  assert.throws(() => renderVideo({ root: project({}), out: "/tmp/x.mp4", fps: 30, env: { SOKINL_RENDER_ENGINE: "hyperframes" }, installProblem: installed, log() {}, hyperframes: () => { throw new Error("hf hỏng"); } }), /hf hỏng/);
});

test("trang chạy ngoài sandbox nên không nhận khoá API; bỏ ELECTRON_RUN_AS_NODE", () => {
  const e = cleanEnv({ PATH: "/bin", HOME: "/h", OPENAI_API_KEY: "k", ELECTRON_RUN_AS_NODE: "1", SEEK2MP4_CHROMIUM_ARGS: "--no-sandbox" });
  assert.deepEqual(e, { PATH: "/bin", HOME: "/h", SEEK2MP4_CHROMIUM_ARGS: "--no-sandbox" });
});

test("chấm halftone của kit comic (ảnh thu nhỏ ra hình khác) thì HyperFrames", () => {
  const html = ROOT().replace("<body>", '<link rel="stylesheet" href="theme.css"><body>');
  const c = pick({ "theme.css": '#tone { background-image: url("assets/images/dots-ink.png"); background-size: 22px }', "index.html": html });
  assert.equal(c.engine, "hyperframes");
  assert.match(c.reason, /halftone/);
});

test("kit 3D (WebGL) dựng 1 luồng, kể cả khi thư viện nằm trong .min.js", () => {
  const html = ROOT().replace("<script", '<script src="assets/vendor/three/three.min.js"></script><script');
  const files = { "index.html": html, "assets/vendor/three/three.min.js": "class WebGLRenderer{}" };
  assert.equal(pick(files).webgl, true);
  assert.equal(pick({ "scenes/a.js": 'c.getContext("webgl2")' }).webgl, true);
  assert.equal(pick({}).webgl, false);
  const used = [];
  for (const f of [files, {}]) {
    renderVideo({ root: project(f), out: "x.mp4", fps: 30, env: {}, installProblem: installed, hyperframes: () => assert.fail("không được lùi"), log: () => {},
      seek2mp4: (o) => used.push(o.workers), countFrames: () => 432 });
  }
  assert.deepEqual(used, [1, 2]);
  assert.deepEqual([workersFor(true), workersFor(false), workersFor(false, true)], [2, 4, 1]);
});
