// Kit saas-demo phải dựng DỰ ÁN, không dựng bài mẫu nằm trong skill (22/12/2026, anh Long cho mở kit để sửa).
// Lỗi cũ: mọi script tính đường dẫn từ thư mục skill, public/ của dự án trỏ ngược về skill, product.json đọc sai chỗ,
// nên mọi đề đều ra cùng một video «Nếp Studio» với số bịa. Chạy: node --test tools/core/saas-demo-project.test.mjs
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";

const SKILL = join(homedir(), ".claude/skills/sokinl-motion-saas-demo-9x16");
const skip = existsSync(SKILL) ? false : "thiếu skill saas-demo";
const lib = () => import(pathToFileURL(join(SKILL, "scripts/lib/project.mjs")).href);
const run = (script, args, cwd) => spawnSync("node", [join(SKILL, "scripts", script), ...args], { cwd, encoding: "utf8" });
const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const snap = (dir) => readdirSync(dir, { recursive: true }).map((f) => { const s = statSync(join(dir, f)); return `${f}:${s.size}:${s.mtimeMs}`; }).sort();

function withProject(fn, args = []) {
  const base = mkdtempSync(join(tmpdir(), "saas-"));
  const dir = join(base, "p");
  try {
    const r = run("new-project.mjs", [dir, ...args], base);
    assert.equal(r.status, 0, r.stderr);
    return fn(dir);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
}
const png = (file, w, h) => execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `color=c=red:s=${w}x${h}`, "-frames:v", "1", file]);
const MINE = { name: "App Của Tôi", style: "ink-press", headline: "Chấm công bằng một chạm", tagline: "Hết sổ tay", music: "audio/music/raw-minimal.mp3",
  features: [{ title: "Mở máy", desc: "Bấm một lần" }, { title: "Xem bảng", desc: "Ai đi trễ" }], cta: { label: "Dùng thử", url: "vi-du.vn" } };

test("dự án mới có public riêng, không trỏ ngược về skill, có thư viện dựng", { skip }, () => withProject((dir) => {
  for (const f of ["public/captures", "public/audio", "public/fonts"]) {
    assert.ok(existsSync(join(dir, f)), `thiếu ${f}`);
    assert.ok(!lstatSync(join(dir, f)).isSymbolicLink() && !realpathSync(join(dir, f)).startsWith(realpathSync(SKILL)), `${f} trỏ về skill`);
  }
  assert.ok(existsSync(join(dir, "template/node_modules/.bin/remotion")), "thiếu remotion");
}));

test("--style của Studio được ghi vào dữ liệu", { skip }, () => withProject((dir) => {
  assert.equal(readJson(join(dir, "data/product.json")).style, "signal-light");
}, ["--style=signal-light", "--language=vi"]));

test("ảnh người dùng gửi thành ảnh trong video, skill không bị ghi", { skip }, () => withProject((dir) => {
  const truoc = snap(join(SKILL, "public")).concat(snap(join(SKILL, "data")));
  mkdirSync(join(dir, "assets/raw"), { recursive: true });
  png(join(dir, "assets/raw/a.png"), 720, 1280);
  png(join(dir, "assets/raw/b.png"), 1440, 900);
  const r = run("capture-pages.mjs", [], dir);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(readdirSync(join(dir, "public/captures")).sort(), ["01.png", "02.png"]);
  assert.deepEqual(snap(join(SKILL, "public")).concat(snap(join(SKILL, "data"))), truoc);
}));

test("dữ liệu dựng lấy từ dự án, mỗi tính năng có ảnh của nó, không có số bịa", { skip }, async () => {
  const { buildProps } = await lib();
  withProject((dir) => {
    writeFileSync(join(dir, "data/product.json"), JSON.stringify(MINE));
    rmSync(join(dir, "public/captures"), { recursive: true });
    mkdirSync(join(dir, "public/captures"));
    png(join(dir, "public/captures/01.png"), 720, 1280);
    const { demo } = buildProps(dir);
    assert.equal(demo.name, "App Của Tôi");
    assert.deepEqual(demo.features.map((f) => [f.shot.src, f.shot.w, f.shot.h]), [["captures/01.png", 720, 1280], ["captures/01.png", 720, 1280]]);
    assert.equal(demo.proof, null, "không có bằng chứng thì bỏ cảnh, không điền số mẫu");
    assert.doesNotMatch(JSON.stringify(demo), /320%|85%|Nếp Studio/);
  });
});

test("dự án Studio còn nguyên bài mẫu thì dừng và nói rõ, không dựng video sai đề", { skip }, async () => {
  const { buildProps } = await lib();
  withProject((dir) => {
    buildProps(dir); // tạo tay từ skill: được xem bài mẫu
    writeFileSync(join(dir, "data/intake.json"), JSON.stringify({ prompt: "phần mềm chấm công" }));
    assert.throws(() => buildProps(dir), /product\.json vẫn là bài mẫu/);
  });
});

test("thời lượng 20-40 s, tính từ dữ liệu", { skip }, async () => {
  const { segments, totalFrames, FPS } = await import(pathToFileURL(join(SKILL, "template/src/timeline.mjs")).href);
  const f = (n, proof) => ({ features: Array(n).fill({}), proof });
  for (const n of [2, 3, 4]) for (const p of [null, { quote: "x" }]) {
    const s = totalFrames(f(n, p)) / FPS;
    assert.ok(s >= 15 && s <= 40, `${n} tính năng = ${s}s`);
  }
  const seg = segments(f(3, { quote: "x" }));
  assert.deepEqual(seg.map((x) => x.id), ["hook", "feature-1", "feature-2", "feature-3", "proof", "cta"]);
  seg.slice(1).forEach((x, i) => assert.equal(x.from, seg[i].from + seg[i].frames));
  assert.ok(!segments(f(3, null)).some((x) => x.id === "proof"));
});

// Studio điền chữ vào data/storyboard.json (board-fill, chỉ dùng điều người dùng nói); kit phải dựng bằng chữ đó.
const BOARD = { title: "x", scenes: [
  { id: "hook", kicker: "Sổ Quán", title: "Ghi đơn không cần sổ" },
  { id: "feature-1", title: "Ghi đơn", text: "Chạm vào món là xong" },
  { id: "feature-2", title: "Xem doanh thu", text: "Cuối ngày mở ra coi" },
  { id: "cta", sub: "Cho quán ăn nhỏ", cta: "Nhắn để dùng thử", note: "" }] };

test("chữ Studio điền theo lời người dùng được dựng, không lẫn chữ mẫu", { skip }, async () => {
  const { buildProps } = await lib();
  withProject((dir) => {
    writeFileSync(join(dir, "data/intake.json"), "{}");
    writeFileSync(join(dir, "data/storyboard.json"), JSON.stringify(BOARD));
    rmSync(join(dir, "public/captures"), { recursive: true });
    mkdirSync(join(dir, "public/captures"));
    png(join(dir, "public/captures/01.png"), 720, 1280);
    const { demo } = buildProps(dir);
    assert.deepEqual([demo.name, demo.headline, demo.tagline, demo.cta.label, demo.cta.url], ["Sổ Quán", "Ghi đơn không cần sổ", "Cho quán ăn nhỏ", "Nhắn để dùng thử", ""]);
    assert.deepEqual(demo.features.map((f) => [f.title, f.desc, f.focus, f.type]), [["Ghi đơn", "Chạm vào món là xong", null, null], ["Xem doanh thu", "Cuối ngày mở ra coi", null, null]]);
    assert.equal(demo.proof, null);
    assert.doesNotMatch(JSON.stringify(demo), /SoKinL|sokinl/);
  });
});

test("dự án Studio không có ảnh giao diện thì dừng ngay bước đầu, không mượn ảnh mẫu", { skip }, () => withProject((dir) => {
  writeFileSync(join(dir, "data/intake.json"), "{}");
  const r = run("capture-pages.mjs", [], dir);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr + r.stdout, /ảnh chụp giao diện/);
}));
