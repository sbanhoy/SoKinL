// rule-coverage-scope.test.mjs: đo luật phải phủ cả map/ lẫn AGENTS.md.
//
// Cùng lỗ với bộ kiểm cửa: đợt 29/11 tách thân luật khỏi AGENTS.md sang map/. Bộ đo
// check-rule-coverage vẫn chỉ đọc AGENTS.md, nên báo "0 dòng không có máy kiểm" trong khi
// 157 dòng luật trong map/ chưa từng được đo. Con số 0 đó là thật nhưng phạm vi hẹp.
//
// Test này khoá: `--all` phải có, và phải báo cáo cả số dòng luật trong map/.
//
// Chạy: node --test tools/night/checks/rule-coverage-scope.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const R = path.resolve(HERE, "..", "..", "..");
const CHECK = path.join(HERE, "check-rule-coverage.mjs");

function run(args) {
  return spawnSync(process.execPath, [CHECK, ...args], { cwd: R, encoding: "utf8" });
}

test("--all báo cáo cả bề mặt map/ lẫn AGENTS.md", () => {
  const r = run(["--all"]);
  assert.equal(r.status, 0, `--all phải chạy được:\n${r.stderr}`);
  assert.match(r.stdout, /map\//, `phải nêu tên file trong map/:\n${r.stdout.slice(0, 600)}`);
  // Số dòng luật phải lớn hơn hẳn số dòng của riêng AGENTS.md.
  const m = r.stdout.match(/dòng luật[^:\n]*:\s*(\d+)/);
  assert.ok(m, `phải in tổng số dòng luật:\n${r.stdout.slice(0, 600)}`);
  assert.ok(
    Number(m[1]) > 100,
    `--all phải đo được hơn 100 dòng luật (AGENTS.md chỉ 34); đo được ${m[1]}`
  );
});

test("--all --json có trường phạm vi theo file", () => {
  const r = run(["--all", "--json"]);
  assert.equal(r.status, 0, r.stderr);
  const o = JSON.parse(r.stdout);
  assert.ok(o.theoFile, "phải có trường theoFile");
  assert.ok(Array.isArray(o.theoFile) && o.theoFile.length > 5, "phải có >5 file");
  const tong = o.theoFile.reduce((s, f) => s + f.dong, 0);
  assert.equal(tong, o.tong, "tổng theo file phải khớp tổng chung");
});

test("không có --all thì vẫn hành xử như cũ (chỉ AGENTS.md)", () => {
  const r = run([]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /dòng luật trong AGENTS\.md/);
});
