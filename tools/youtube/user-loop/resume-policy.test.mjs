// resume-policy.test.mjs — luật resume ca 06h/17h (P11b).
import test from "node:test";
import assert from "node:assert/strict";
import {
  shouldResume,
  isScriptError,
  countConsecutiveFailures,
  decideResume,
} from "./resume-policy.mjs";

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

// ── Vá 08/12: hai thông điệp lọt lưới làm ca sau vẫn RESUME Project hỏng ──────────────
// Chuỗi THẬT trích từ tmp/logs/user-shift-17h.log (2026-12-07) và ...-2026-12-08.
const CHARS_FAIL =
  'bước "resume-project": job dựng dot failed: le: 36 chars > 22  "11 phút chờ: điều người mua nên biết"\n  x estimated 91 s vs target 60-90 s: remove a scene or shorten/lengthen screen text\n2 problem(s): fix script.json and run this again';
const SCRIPT_FAIL_ONLY =
  "2 problem(s): fix script.json and run this again";
const RENDER_FAIL =
  'bước "cho-render": dựng video hỏng trên giao diện: ngay-6-chu-de-11-phut · Giải thích quy trình\nBước hỏng: Validate script.json. Thử lại bước đó trước, nếu vẫn lỗi thì dựng lại từ đầu.';

test("(a) tiêu đề vượt số ký tự (chars > N) là lỗi kịch bản", () => {
  assert.equal(isScriptError(CHARS_FAIL), true);
  assert.equal(isScriptError('title: 24 chars > 22  "11 phút chờ, còn 2 phút?"'), true);
  assert.equal(isScriptError("le: 36 chars > 22"), true);
  // Không được bắt oan chữ thường không phải cổng validate.
  assert.equal(isScriptError("nạp 12 chars"), false);
});

test("(b) shouldResume false với chars > N và với dựng video hỏng trên giao diện", () => {
  assert.equal(shouldResume({ projectId: "proj-1", status: "failed", reason: CHARS_FAIL }), false);
  assert.equal(shouldResume({ projectId: "proj-1", status: "failed", reason: RENDER_FAIL }), false);
});

test("(c) đếm ca fail liên tiếp cùng projectId, >= 2 thì chặn resume", () => {
  const rec = (date, shift, projectId, status, reason = null) => ({ date, shift, projectId, status, reason });
  // Lỗi KHÔNG nhận diện được (timeout, mất mạng, UI lạ): đây là ca mà lưới chặn phải bắt,
  // vì chính sách cũ vẫn muốn resume.
  const UNKNOWN = "browser: timeout 30000ms";
  const stuck = [
    rec("2026-12-05", "06h", "p-1", "failed", UNKNOWN),
    rec("2026-12-05", "17h", "p-1", "failed", UNKNOWN),
    rec("2026-12-06", "06h", "p-1", "failed", UNKNOWN),
    rec("2026-12-06", "17h", "p-1", "failed", UNKNOWN),
  ];
  assert.equal(countConsecutiveFailures(stuck, "p-1"), 4);

  const freshAfterDone = [...stuck, rec("2026-12-07", "06h", "p-1", "done")];
  assert.equal(countConsecutiveFailures(freshAfterDone, "p-1"), 0);

  // Project khác xen vào không làm đứt chuỗi của p-1.
  const mixed = [
    rec("2026-12-05", "06h", "p-1", "failed"),
    rec("2026-12-05", "17h", "p-2", "failed"),
    rec("2026-12-06", "06h", "p-1", "failed"),
  ];
  assert.equal(countConsecutiveFailures(mixed, "p-1"), 2);
  assert.equal(countConsecutiveFailures(mixed, "p-2"), 1);

  const one = [rec("2026-12-05", "06h", "p-1", "failed")];
  assert.equal(decideResume({ prog: one[0], records: one }).blocked_repeat, false);
  assert.equal(decideResume({ prog: one[0], records: one }).resume, true);

  const blocked = decideResume({ prog: stuck[3], records: stuck });
  assert.equal(blocked.resume, false);
  assert.equal(blocked.blocked_repeat, true);
  assert.equal(blocked.projectId, "p-1");
  assert.equal(blocked.consecutiveFailures, 4);

  // Chưa có hồ sơ hôm nay thì không có gì để resume: không chặn, ca tự dựng Project mới.
  const noProg = decideResume({ prog: null, records: stuck });
  assert.equal(noProg.blocked_repeat, false);
  assert.equal(noProg.resume, false);
  assert.equal(noProg.projectId, null);

  // Không có lịch sử thì không chặn.
  assert.equal(decideResume({ prog: null, records: [] }).blocked_repeat, false);

  // Hồ sơ hôm nay là lỗi kịch bản -> không resume, và cũng KHÔNG phải blocked_repeat:
  // ca phải viết kịch bản mới, không được dừng cả ngày.
  const scriptProg = rec("2026-12-07", "17h", "p-2", "failed", SCRIPT_FAIL_ONLY);
  const scriptHist = [
    rec("2026-12-06", "06h", "p-2", "failed", SCRIPT_FAIL_ONLY),
    scriptProg,
  ];
  const byScript = decideResume({ prog: scriptProg, records: scriptHist });
  assert.equal(byScript.resume, false);
  assert.equal(byScript.blocked_repeat, false);
});
