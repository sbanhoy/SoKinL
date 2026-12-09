// Test cho phần so/chuẩn hoá của golden (node --test tools/core/).
import test from "node:test";
import assert from "node:assert/strict";
import { deepDiff, normalizePaths, storyboardWarnings, TOL } from "./compare.mjs";

test("normalizePaths: thay đường dẫn tuyệt đối của cả hai thư mục tạm bằng <ROOT>", () => {
  const a = "/tmp/sokinl-golden-abc/A";
  const b = "/tmp/sokinl-golden-abc/B";
  const val = { video: `${a}/renders/master.mp4`, note: `${a} và ${b}` };
  assert.deepEqual(normalizePaths(val, [a, b]), { video: "<ROOT>/renders/master.mp4", note: "<ROOT> và <ROOT>" });
});

test("normalizePaths: đổi backslash sang slash để Windows/macOS so được", () => {
  assert.equal(normalizePaths("renders\\master.mp4", []), "renders/master.mp4");
});

test("deepDiff: số lệch ≤ ngưỡng (0,05 s) coi là khớp", () => {
  assert.deepEqual(deepDiff({ t: 1.0 }, { t: 1.0 + TOL }), []);
});

test("deepDiff: lệch quá ngưỡng thì báo đúng đường dẫn", () => {
  const d = deepDiff({ scenes: { s1: { end: 4.0 } } }, { scenes: { s1: { end: 4.07 } } });
  assert.equal(d.length, 1);
  assert.match(d[0], /scenes\.s1\.end/);
});

test("deepDiff: mảng thiếu phần tử, key thiếu, kiểu khác đều báo", () => {
  assert.match(deepDiff({ a: [1, 2] }, { a: [1] })[0], /độ dài 2 ≠ 1/);
  assert.match(deepDiff({ a: 1 }, { b: 1 }).join(" "), /chỉ có ở B/);
  assert.match(deepDiff({ a: 1 }, { a: "1" }).join(" "), /kiểu number ≠ string/);
});

test("deepDiff: object giống nhau trả rỗng (không phụ thuộc thứ tự key)", () => {
  assert.deepEqual(deepDiff({ a: 1, b: [2, { c: "x" }] }, { b: [2, { c: "x" }], a: 1 }), []);
});

test("storyboardWarnings: chỉ lấy dòng cảnh báo check-storyboard, sắp xếp ổn định", () => {
  const out = "s01 0.00 → 2.00\nstoryboard: b: same transition\nstoryboard: a: anchor not spoken";
  assert.deepEqual(storyboardWarnings(out, "storyboard: c: khác"), [
    "storyboard: a: anchor not spoken",
    "storyboard: b: same transition",
    "storyboard: c: khác",
  ]);
});
