// Test tầng chấm điểm QC-1000: công thức khoá ở spec §14.2, P0 là quyền phủ quyết,
// N/A không có duyệt thì bản chạy KHÔNG HỢP LỆ (exit 2) bất kể điểm.
import test from "node:test";
import assert from "node:assert/strict";

import { scoreRun, THRESHOLD } from "./qc-score.mjs";

const c = (id, prio) => ({ id, group: "A", prio, title: id, probe: { kind: "file", path: "x" } });
const r = (id, ok, skipped = false) => ({ id, ok, skipped, evidence: "", ms: 1 });
const series = (n) => Array.from({ length: n }, (_, i) => c(`TC-${String(i + 1).padStart(4, "0")}`, "P1"));

test("THRESHOLD là 985", () => {
  assert.equal(THRESHOLD, 985);
});

test("đủ 1000 pass thì điểm 1000, ĐẠT", () => {
  const cs = series(1000);
  const out = scoreRun(cs.map((x) => r(x.id, true)), cs, { p0ApprovedNa: [] });
  assert.equal(out.score, 1000);
  assert.equal(out.verdict, "ĐẠT");
  assert.equal(out.exitCode, 0);
  assert.equal(out.pass, 1000);
  assert.equal(out.fail, 0);
  assert.equal(out.p0Fail, 0);
});

test("15 fail không P0 vẫn ĐẠT ở 985", () => {
  const cs = series(1000);
  const results = cs.map((x, i) => r(x.id, i >= 15));
  const out = scoreRun(results, cs, { p0ApprovedNa: [] });
  assert.equal(out.score, 985);
  assert.equal(out.verdict, "ĐẠT");
  assert.equal(out.exitCode, 0);
  assert.equal(out.fail, 15);
});

test("1 P0 fail thì KHÔNG ĐẠT dù điểm 999", () => {
  const cs = series(1000);
  cs[0].prio = "P0";
  const results = cs.map((x, i) => r(x.id, i !== 0));
  const out = scoreRun(results, cs, { p0ApprovedNa: [] });
  // 999 pass / 1000 => 999.0 theo công thức round(1000 * pass / (total - naApproved), 1).
  assert.equal(out.score, 999);
  assert.equal(out.p0Fail, 1);
  assert.deepEqual(out.p0FailIds, [cs[0].id]);
  assert.equal(out.verdict, "KHÔNG ĐẠT");
  assert.equal(out.exitCode, 1);
});

test("thiếu kết quả cho tiêu chí P0 thì tính là P0 fail", () => {
  const cs = series(1000);
  cs[0].prio = "P0";
  // Không có kết quả cho tiêu chí P0 đầu tiên: thiếu kết quả cũng là fail.
  const results = cs.slice(1).map((x) => r(x.id, true));
  const out = scoreRun(results, cs, { p0ApprovedNa: [] });
  assert.equal(out.score, 999);
  assert.equal(out.fail, 1);
  assert.equal(out.p0Fail, 1);
  assert.deepEqual(out.p0FailIds, [cs[0].id]);
  assert.equal(out.verdict, "KHÔNG ĐẠT");
  assert.equal(out.exitCode, 1);
});

test("N/A có duyệt thì loại khỏi mẫu số, N/A không duyệt thì exit 2", () => {
  const cs = series(1000);
  const naId = cs[0].id;
  const results = cs.map((x, i) => (i === 0 ? r(x.id, false, true) : r(x.id, true)));
  const ok = scoreRun(results, cs, { p0ApprovedNa: [naId] });
  assert.equal(ok.score, 1000);
  assert.equal(ok.na, 1);
  assert.equal(ok.naApproved, 1);
  assert.equal(ok.naUnapproved, 0);
  assert.equal(ok.exitCode, 0);

  const bad = scoreRun(results, cs, { p0ApprovedNa: [] });
  assert.equal(bad.na, 1);
  assert.equal(bad.naApproved, 0);
  assert.equal(bad.naUnapproved, 1);
  assert.equal(bad.exitCode, 2);
  assert.equal(bad.verdict, "KHÔNG HỢP LỆ");
});

test("mẫu số bằng 0 thì điểm 0, không chia cho 0", () => {
  const cs = [c("TC-0001", "P1")];
  const out = scoreRun([r("TC-0001", false, true)], cs, { p0ApprovedNa: ["TC-0001"] });
  assert.equal(out.score, 0);
  assert.equal(out.verdict, "KHÔNG ĐẠT");
  assert.equal(out.exitCode, 1);
  assert.equal(out.measuredCount, 0);
});

test("N/A trên tiêu chí P0 có duyệt thì không bị tính là P0 fail", () => {
  const cs = series(10);
  cs[0].prio = "P0";
  cs[0].id = "TC-0001";
  const results = cs.map((x, i) => (i === 0 ? r(x.id, false, true) : r(x.id, true)));
  const out = scoreRun(results, cs, { p0ApprovedNa: ["TC-0001"] });
  assert.equal(out.p0Fail, 0);
  assert.equal(out.score, 1000);
  assert.equal(out.exitCode, 0);
});

test("kết quả rỗng vẫn trả đủ trường, không ném lỗi", () => {
  const out = scoreRun([], [], { p0ApprovedNa: [] });
  assert.equal(out.score, 0);
  assert.equal(out.total, 0);
  assert.equal(out.verdict, "KHÔNG ĐẠT");
  assert.equal(out.exitCode, 1);
});

test("measuredCount = số tiêu chí đo thật (pass + fail)", () => {
  const cs = series(10);
  const results = cs.map((x, i) => (i < 2 ? r(x.id, false, true) : r(x.id, true)));
  const out = scoreRun(results, cs, { p0ApprovedNa: [cs[0].id, cs[1].id] });
  assert.equal(out.measuredCount, 8);
  assert.equal(out.pass, 8);
  assert.equal(out.score, 1000);
});
