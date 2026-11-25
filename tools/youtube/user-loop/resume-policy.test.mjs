// resume-policy.test.mjs — luật resume ca 06h/17h (P11b).
import test from "node:test";
import assert from "node:assert/strict";
import { shouldResume, isScriptError } from "./resume-policy.mjs";

// Chuỗi lỗi thật của Ngày 6 (kit explainer, sáng 25/11).
const SCRIPT_FAIL =
  "storyboard: estimated 91 s vs target 60-90 s (1 problem(s)) — fix script.json and run this again";

test("rỗng/không có projectId thì không resume", () => {
  assert.equal(shouldResume(null), false);
  assert.equal(shouldResume(undefined), false);
  assert.equal(shouldResume({}), false);
  assert.equal(shouldResume({ status: "failed", reason: "timeout" }), false);
  assert.equal(shouldResume({ projectId: "", status: "failed" }), false);
});

test("status done thì không resume", () => {
  assert.equal(shouldResume({ projectId: "proj-1", status: "done" }), false);
  assert.equal(shouldResume({ projectId: "proj-1", status: "done", reason: "timeout" }), false);
});

test("lỗi kịch bản thật của Ngày 6 thì không resume", () => {
  assert.equal(isScriptError(SCRIPT_FAIL), true);
  assert.equal(shouldResume({ projectId: "proj-1", status: "failed", reason: SCRIPT_FAIL }), false);
});

test("khớp riêng từng dấu hiệu lỗi kịch bản", () => {
  const cases = [
    "fix script.json and run this again",
    "estimated 91.5 s vs target 60-90 s",
    "storyboard có 2 problem(s) về nhịp",
  ];
  for (const reason of cases) {
    assert.equal(isScriptError(reason), true, reason);
    assert.equal(shouldResume({ projectId: "proj-1", status: "failed", reason }), false, reason);
  }
});

test("storyboard không kèm problem(s), hoặc lỗi khác, thì vẫn resume", () => {
  assert.equal(isScriptError("storyboard chậm nhưng không có vấn đề nào"), false);
  assert.equal(
    shouldResume({ projectId: "proj-1", status: "failed", reason: "storyboard chậm nhưng không có vấn đề nào" }),
    true,
  );
  const ok = [
    "browser: timeout 30000ms",
    "blocked: studio chưa mở",
    "Project đang loading",
    "editor lỗi 153",
  ];
  for (const reason of ok) {
    assert.equal(shouldResume({ projectId: "proj-1", status: "failed", reason }), true, reason);
  }
});

test("status chưa done, không reason, vẫn resume", () => {
  assert.equal(shouldResume({ projectId: "proj-1" }), true);
  assert.equal(shouldResume({ projectId: "proj-1", status: "blocked" }), true);
  assert.equal(shouldResume({ projectId: "proj-1", status: "failed" }), true);
});
