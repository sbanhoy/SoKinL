import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { applyEngine, isApplied } from "./ap-dung.mjs";

const SRC = [
  'import { join } from "node:path";',
  "if (!args.has(\"--verify-only\")) {",
  '  hf("lint");',
  '  if (!args.has("--skip-check")) hf("check");',
  '  hf("render", "-q", "high", "-f", String(fps), "--strict", ...(lowMem ? ["--low-memory-mode"] : []), "-o", out);',
  "}",
  'writeJson(root, "data/render-report.json", { video: out, checks, failed });',
  "",
].join("\n");

test("giữ lint, check và lệnh dựng HyperFrames cũ, thêm chọn máy + ghi engine", () => {
  const out = applyEngine(SRC);
  assert.ok(isApplied(out));
  assert.match(out, /hf\("lint"\);\n {2}if \(!args\.has\("--skip-check"\)\) hf\("check"\);/);
  assert.match(out, /const hfRender = \(\) => hf\("render", "-q", "high"/);
  assert.match(out, /\{ video: out, engine, checks, failed \}/);
});

test("mã sau khi sửa đúng cú pháp", () => {
  const dir = mkdtempSync(join(tmpdir(), "ap-"));
  try {
    writeFileSync(join(dir, "a.mjs"), applyEngine(SRC));
    assert.equal(spawnSync(process.execPath, ["--check", join(dir, "a.mjs")]).status, 0);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("giữ nguyên kiểu xuống dòng CRLF", () => {
  const out = applyEngine(SRC.replaceAll("\n", "\r\n"));
  assert.equal(out.replaceAll("\r\n", "").includes("\n"), false);
  assert.equal(out.replaceAll("\r\n", "\n"), applyEngine(SRC));
});

test("chạy lại không đổi gì; file lạ thì báo lỗi", () => {
  const once = applyEngine(SRC);
  assert.equal(applyEngine(once), once);
  assert.throws(() => applyEngine("console.log(1)"), /không khớp mẫu/);
});
