// Test hợp đồng nhóm D — Cửa sổ FrameJam.
// Khoá số học: đúng 100 tiêu chí, đúng 52 P0, 36 P1, 12 P2 (CONTRACT trong ../qc-criteria.mjs).
// Ngoài số lượng, test còn khoá: shape criterion, probe.kind hợp lệ, ref tương đối và tồn tại,
// và hai bề mặt bắt buộc của nhóm D (skill FrameJam v7 + app :2400, và repo versions/store/routes).
import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { criteria } from "./d-framejam.mjs";

// Thư mục này là sokinl-ai/app/tools/qc-criteria, gốc workspace lùi 4 cấp.
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, "../../../..");

const VALID_KINDS = new Set(["http", "cli", "file", "node", "test", "compose"]);
const EXPECTED = { total: 100, P0: 52, P1: 36, P2: 12 };

const probeJson = (c) => JSON.stringify(c.probe || {});

test("nhóm D có đúng 100 tiêu chí", () => {
  assert.equal(criteria.length, EXPECTED.total);
});

test("phân bổ prio đúng hợp đồng: 52 P0, 36 P1, 12 P2", () => {
  for (const prio of ["P0", "P1", "P2"]) {
    const got = criteria.filter((c) => c.prio === prio).length;
    assert.equal(got, EXPECTED[prio], `số tiêu chí ${prio}`);
  }
  assert.equal(criteria.filter((c) => !["P0", "P1", "P2"].includes(c.prio)).length, 0);
});

test("không tiêu chí nào tự khai id (assembler gán) và title không trùng", () => {
  for (const c of criteria) {
    assert.equal(Object.prototype.hasOwnProperty.call(c, "id"), false, `title tự khai id: ${c.title}`);
  }
  const titles = criteria.map((c) => c.title.trim());
  assert.equal(new Set(titles).size, titles.length, "có title trùng");
});

test("title tiếng Việt, đủ dài, không emoji, không em-dash", () => {
  for (const c of criteria) {
    assert.equal(typeof c.title, "string", "title phải là chuỗi");
    const t = c.title.trim();
    assert.ok(t.length >= 8, `title quá ngắn: ${t}`);
    assert.equal(t, c.title, `title cần cắt khoảng trắng đầu cuối: ${c.title}`);
    assert.equal(/\p{Extended_Pictographic}/u.test(t), false, `title có emoji: ${t}`);
    assert.equal(/[—–]/.test(t), false, `title có em-dash: ${t}`);
    // Có ít nhất một ký tự có dấu tiếng Việt để khẳng định title là tiếng Việt.
    assert.equal(/[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(t), true, `title không phải tiếng Việt: ${t}`);
  }
});

test("probe.kind hợp lệ, probe không rỗng, readonly nếu có phải boolean", () => {
  for (const c of criteria) {
    assert.equal(typeof c.probe, "object", `thiếu probe: ${c.title}`);
    assert.ok(c.probe, `probe rỗng: ${c.title}`);
    assert.ok(VALID_KINDS.has(c.probe.kind), `probe.kind không hợp lệ (${c.probe.kind}): ${c.title}`);
    if (Object.prototype.hasOwnProperty.call(c, "readonly")) {
      assert.equal(typeof c.readonly, "boolean", `readonly phải boolean: ${c.title}`);
    }
  }
});

test("ref là đường dẫn tương đối nằm trong repo và tồn tại ngay bây giờ", () => {
  for (const c of criteria) {
    assert.equal(typeof c.ref, "string", `thiếu ref: ${c.title}`);
    const ref = c.ref.trim();
    assert.ok(ref.length > 0, `ref rỗng: ${c.title}`);
    assert.equal(path.isAbsolute(ref), false, `ref không được tuyệt đối: ${ref}`);
    assert.equal(ref.includes(".."), false, `ref không được chứa ..: ${ref}`);
    assert.equal(ref.startsWith("~"), false, `ref không được dùng ~: ${ref}`);
    const abs = path.resolve(REPO_ROOT, ref);
    assert.ok(abs.startsWith(REPO_ROOT + path.sep), `ref thoát khỏi repo: ${ref}`);
    assert.ok(existsSync(abs), `ref không tồn tại: ${ref}`);
  }
});

test("không tiêu chí nào của repo phụ thuộc tool add_version của FrameJam MCP", () => {
  for (const c of criteria) {
    assert.equal(probeJson(c).includes("add_version"), false, `probe phụ thuộc add_version: ${c.title}`);
  }
});

test("probe cli dùng spawn không qua shell: cmd là node hoặc curl, args là mảng", () => {
  const cli = criteria.filter((c) => c.probe.kind === "cli");
  assert.ok(cli.length >= 15, `quá ít probe cli (${cli.length})`);
  for (const c of cli) {
    assert.equal(typeof c.probe.cmd, "string", `cli thiếu cmd: ${c.title}`);
    assert.equal(Array.isArray(c.probe.args), true, `cli thiếu args: ${c.title}`);
    assert.equal(["sh", "bash", "zsh"].includes(path.basename(c.probe.cmd)), false, `cli qua shell: ${c.title}`);
  }
});

test("không đánh dấu probe nặng để tránh N/A khi chạy mặc định", () => {
  for (const c of criteria) {
    assert.notEqual(c.probe.heavy, true, `probe nặng sẽ bị skip thành N/A: ${c.title}`);
  }
});

test("bề mặt 1: có tiêu chí bám hợp đồng skill FrameJam v7 và catalog bundle", () => {
  const refs = criteria.map((c) => c.ref);
  assert.ok(refs.includes("sokinl-ai/app/tools/framejam-catalog-bundle.json"), "thiếu ref catalog bundle");
  const bundleVersion = criteria.filter((c) => c.ref === "sokinl-ai/app/tools/framejam-catalog-bundle.json" && /7\.0\.0-cloned/.test(c.title));
  assert.ok(bundleVersion.length >= 1, "thiếu tiêu chí khoá phiên bản 7.0.0-cloned");
  const skillV7 = criteria.filter((c) => /FrameJam v7/.test(probeJson(c)) || /FrameJam v7/.test(c.title));
  assert.ok(skillV7.length >= 1, "thiếu tiêu chí khoá hợp đồng skill FrameJam v7");
});

test("bề mặt 1: có tiêu chí đo ứng dụng FrameJam trên cổng 2400", () => {
  const app = criteria.filter((c) => probeJson(c).includes("2400"));
  assert.ok(app.length >= 8, `quá ít tiêu chí đo app :2400 (${app.length})`);
});

test("bề mặt 2: có tiêu chí đo data/versions.json và out/versions", () => {
  const versionRefs = criteria.filter((c) => /data\/versions\.json/.test(c.ref) || /data\/versions\.json/.test(probeJson(c)));
  assert.ok(versionRefs.length >= 6, `quá ít tiêu chí versions.json (${versionRefs.length})`);
  const outVersions = criteria.filter((c) => /out\/versions/.test(probeJson(c)));
  assert.ok(outVersions.length >= 4, `quá ít tiêu chí out/versions (${outVersions.length})`);
});

test("bề mặt 2: có tiêu chí đo review/framejam-store và route /api/reviews", () => {
  const store = criteria.filter((c) => /review\/framejam-store/.test(c.ref) || /review[\\/]framejam-store/.test(probeJson(c)));
  assert.ok(store.length >= 4, `quá ít tiêu chí framejam-store (${store.length})`);
  const routes = criteria.filter((c) => c.probe.kind === "http" && /^\/api\/(reviews|projects)/.test(c.probe.path || ""));
  assert.ok(routes.length >= 10, `quá ít tiêu chí route HTTP (${routes.length})`);
  // Bốn route con bắt buộc của cửa sổ version: video, transcript, transcription, download.
  for (const tail of ["/video", "/transcript", "/transcription", "/download"]) {
    assert.ok(criteria.some((c) => probeJson(c).includes(tail)), `thiếu tiêu chí route ${tail}`);
  }
});

test("ref của tiêu chí versions/store phải là tệp dữ liệu thật của project", () => {
  const storeJson = criteria.filter((c) => c.ref.endsWith(".json") && c.ref.includes("framejam-store"));
  for (const c of storeJson) {
    assert.match(path.basename(c.ref), /^rev_[0-9a-f]{10}\.json$/, `ref store sai dạng: ${c.ref}`);
  }
  const fixtureVersions = criteria.filter((c) => c.ref.endsWith("data/versions.json"));
  for (const c of fixtureVersions) {
    assert.ok(existsSync(path.resolve(REPO_ROOT, c.ref)), `fixture versions.json không tồn tại: ${c.ref}`);
  }
});
