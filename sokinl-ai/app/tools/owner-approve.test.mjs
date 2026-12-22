import test from "node:test";
import assert from "node:assert/strict";
import { approveAsOwner, canApprove, OWNER_REVIEWER } from "./owner-approve.mjs";
import { guard, classifyPath } from "../owner-guard.mjs";

const cho = { id: "j1", state: "failed", errorCode: "needs_review" };
const goi = (url, clientId, owner = "chu") => {
  const out = { status: 0 };
  const req = { method: "POST", url, clientId, headers: { "cf-connecting-ip": "9.9.9.9" }, socket: { remoteAddress: "127.0.0.1" } };
  const res = { writeHead: (s) => { out.status = s; }, end() {} };
  out.chan = guard(req, res, { readIntake: () => ({ clientId: owner }), isSampleId: () => false });
  return out;
};

test("từ trang công khai: chủ bài duyệt được, người khác nhận 404", () => {
  assert.equal(goi("/api/projects/p1/approve", "chu").chan, false);
  assert.deepEqual(goi("/api/projects/p1/approve", "la"), { status: 404, chan: true });
  assert.deepEqual(goi("/api/projects/p1/approve", undefined), { status: 404, chan: true });
});
test("/stamp vẫn khoá với trang công khai, kể cả chủ bài", () => {
  assert.equal(classifyPath("POST", "/api/projects/p1/stamp").group, "admin");
  assert.deepEqual(goi("/api/projects/p1/stamp", "chu"), { status: 403, chan: true });
});
test("chỉ duyệt đúng lượt đang chờ duyệt", () => {
  assert.equal(canApprove(cho, "j1"), true);
  for (const [job, id] of [[cho, "j0"], [{ ...cho, state: "done" }, "j1"], [{ ...cho, errorCode: "failed" }, "j1"], [null, "j1"], [cho, undefined]]) assert.equal(canApprove(job, id), false);
});
test("ký A rồi B bằng dấu cố định; A từ chối thì không ký B", async () => {
  const calls = [];
  await approveAsOwner({ gateScript: "g.py", latestJob: cho, jobId: "j1", run: async (a) => { calls.push(a); return { ok: true }; } });
  assert.deepEqual(calls.map((a) => a[a.indexOf("--gate") + 1]), ["A", "B"]);
  assert.ok(calls.every((a) => a.includes(OWNER_REVIEWER) && a.includes("human")));
  let n = 0;
  await assert.rejects(approveAsOwner({ gateScript: "g.py", latestJob: cho, jobId: "j1", run: async () => { n++; return { ok: false, stdout: "report còn lỗi" }; } }), /cổng A từ chối: report còn lỗi/);
  assert.equal(n, 1);
});
test("không ở bước chờ duyệt thì không chạy gì", async () => {
  await assert.rejects(approveAsOwner({ latestJob: { ...cho, state: "done" }, jobId: "j1", run: () => assert.fail("không được chạy") }), /không ở bước chờ duyệt/);
});
test("job đọc lại từ đĩa không có errorCode vẫn nhận ra là đang chờ duyệt; lỗi khác thì không", () => {
  const tuDia = { id: "j1", state: "failed", error: "Đã dựng xong khung hình, đang chờ duyệt nội dung và hình trước khi xuất video. Xem review/content-review.md" };
  assert.equal(canApprove(tuDia, "j1"), true);
  assert.equal(canApprove({ ...tuDia, error: "exit code 1: node scripts/render.mjs" }, "j1"), false);
});
