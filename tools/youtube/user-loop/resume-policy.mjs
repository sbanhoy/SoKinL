// resume-policy.mjs — có nên RESUME Project cũ của ca trước hay viết kịch bản mới.
//
// VÌ SAO CẦN: 25/11 Ngày 6 hỏng vì kịch bản 91 giây vượt khung 60–90 giây. Các lượt sau vẫn
// RESUME đúng Project đó nên lỗi lặp mãi. Lỗi kịch bản/storyboard phải sinh kịch bản mới;
// lỗi trình duyệt/timeout/blocked thì resume để không đẻ project thứ hai trong ngày.
// Hàm thuần, không đọc file, không gọi mạng.

/** Lỗi kịch bản/storyboard: resume chỉ lặp lại đúng lỗi cũ nên phải viết kịch bản mới. */
export function isScriptError(reason) {
  if (typeof reason !== "string") return false;
  return (
    /fix script\.json/i.test(reason) ||
    /estimated \d+(\.\d+)? ?s vs target/i.test(reason) ||
    (/storyboard/i.test(reason) && /problem\(s\)/i.test(reason))
  );
}

/**
 * Quyết định RESUME Project trong hồ sơ tiến trình của ca.
 * @param {{projectId?: string, status?: string, reason?: string}|null|undefined} prog hồ sơ readProgress
 * @returns {boolean} true = resume Project cũ; false = tạo project mới (hoặc không có gì để resume)
 */
export function shouldResume(prog) {
  if (!prog || typeof prog !== "object") return false;
  if (!prog.projectId) return false;
  if (prog.status === "done") return false;
  if (isScriptError(prog.reason)) return false;
  return true;
}
