/**
 * Chủ bài bấm «Duyệt và xuất video»: ký cổng A rồi B, đúng một kiểu dấu, không nhận tham số nào từ trình duyệt.
 * Route `/stamp` nhận người duyệt, kết quả và cổng tuỳ ý nên vẫn chỉ mở cho máy nội bộ (owner-guard ADMIN_PROJECT_SUBPATHS).
 */
import { explainError } from "../error-map.mjs";

export const OWNER_REVIEWER = "người dùng Studio";
const NOTES = "Người dùng đã xem khung hình và nội dung trên trang Studio rồi bấm Duyệt.";

/** Nhật ký trên đĩa không lưu errorCode, nên sau khi Studio khởi động lại phải nhận ra qua lời báo. */
export function waitsForReview(job) {
  if (job?.state !== "failed") return false;
  return job.errorCode === "needs_review" || (!job.errorCode && explainError(String(job.error || "")).code === "needs_review");
}

export function canApprove(latestJob, jobId) {
  return Boolean(jobId && latestJob?.id === jobId && waitsForReview(latestJob));
}

/** `run(args)` chạy review-gate.py. Cổng nào từ chối thì dừng ở đó, không ký cổng sau. */
export async function approveAsOwner({ gateScript, latestJob, jobId, run }) {
  if (!canApprove(latestJob, jobId)) throw Object.assign(new Error("bài này không ở bước chờ duyệt, hãy tải lại trang"), { status: 409 });
  for (const gate of ["A", "B"]) {
    const r = await run([gateScript, "stamp", "--project", ".", "--gate", gate, "--reviewer", OWNER_REVIEWER, "--reviewer-kind", "human", "--author", "studio", "--verdict", "pass", "--notes", NOTES]);
    if (!r.ok) throw Object.assign(new Error(`cổng ${gate} từ chối: ${String(r.stdout || r.stderr || "").trim().slice(0, 300)}`), { status: 409 });
  }
}
