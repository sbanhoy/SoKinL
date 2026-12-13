// resume-policy.mjs — có nên RESUME Project cũ của ca trước hay viết kịch bản mới.
//
// VÌ SAO CẦN: 25/11 Ngày 6 hỏng vì kịch bản 91 giây vượt khung 60–90 giây. Các lượt sau vẫn
// RESUME đúng Project đó nên lỗi lặp mãi. Lỗi kịch bản/storyboard phải sinh kịch bản mới;
// lỗi trình duyệt/timeout/blocked thì resume để không đẻ project thứ hai trong ngày.
// Hàm thuần, không đọc file, không gọi mạng.
//
// VÁ 08/12: hai thông điệp nữa lọt lưới làm ca sau vẫn RESUME Project hỏng tới 7 ngày
// (chuỗi thật trong tmp/logs/user-shift-17h.log):
//   - `le: 36 chars > 22  "11 phút chờ: điều người mua nên biết"` → cổng validate-script.py
//     chặn tiêu đề quá số ký tự; sửa kịch bản mới hết, resume thì lặp y nguyên.
//   - `bước "cho-render": dựng video hỏng trên giao diện` (errorCode JOB_FAILED) → job dựng
//     chết trên giao diện; resume đúng Project đó chỉ dựng lại đúng chỗ hỏng.
// Kèm chốt chặn: cùng một `projectId` fail ≥ 2 ca liên tiếp thì thôi resume (blocked_repeat).

/**
 * Lỗi kịch bản/storyboard: resume chỉ lặp lại đúng lỗi cũ nên phải viết kịch bản mới.
 * @param {unknown} reason
 * @returns {boolean}
 */
export function isScriptError(reason) {
  if (typeof reason !== "string") return false;
  return (
    /fix script\.json/i.test(reason) ||
    /estimated \d+(\.\d+)? ?s vs target/i.test(reason) ||
    (/storyboard/i.test(reason) && /problem\(s\)/i.test(reason)) ||
    // Cổng validate script: "le: 36 chars > 22", "title: 24 chars > 22".
    // Không khớp "nạp 12 chars" (thiếu dấu >) để không chặn oan lỗi khác.
    /\b\d+ chars > \d+/i.test(reason)
  );
}

/**
 * Lỗi dựng video hỏng ngay trên giao diện (bước `cho-render`, errorCode JOB_FAILED):
 * resume đúng Project đó chỉ dựng lại đúng chỗ hỏng, phải dựng project mới.
 * @param {unknown} reason
 * @returns {boolean}
 */
export function isRenderError(reason) {
  if (typeof reason !== "string") return false;
  return /dựng video hỏng trên giao diện/i.test(reason);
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
  if (isRenderError(prog.reason)) return false;
  return true;
}

/** Ngưỡng chặn: cùng một Project fail từng này ca liên tiếp thì thôi resume. */
export const REPEAT_FAILURE_LIMIT = 2;

/**
 * Đếm số ca fail LIÊN TIẾP của một `projectId`, tính từ bản ghi mới nhất đi ngược lên.
 *
 * Bản ghi của Project khác xen vào KHÔNG làm đứt chuỗi (ca 06h và 17h ghi hai file riêng, và
 * project của kit khác có thể chen giữa). Chỉ một bản ghi `status:"done"` của chính Project đó
 * mới reset chuỗi.
 *
 * @param {Array<{date?:string, shift?:string, projectId?:string, status?:string}>} records
 * @param {string} projectId
 * @returns {number} số ca fail liên tiếp (0 nếu chưa fail lần nào)
 */
export function countConsecutiveFailures(records, projectId) {
  if (!Array.isArray(records) || !projectId) return 0;
  const mine = records.filter((r) => r && typeof r === "object" && r.projectId === projectId);
  // Sắp theo ngày rồi ca (06h trước 17h) để "liên tiếp" có nghĩa thời gian, không phụ thuộc
  // thứ tự file được đưa vào.
  const order = { "06h": 0, "17h": 1 };
  const sorted = mine
    .map((r, i) => ({ r, i }))
    .sort((a, b) => {
      const da = String(a.r.date || "");
      const db = String(b.r.date || "");
      if (da !== db) return da < db ? -1 : 1;
      const sa = order[a.r.shift] ?? 9;
      const sb = order[b.r.shift] ?? 9;
      if (sa !== sb) return sa - sb;
      return a.i - b.i;
    })
    .map(({ r }) => r);

  let n = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i].status === "done") break;
    if (sorted[i].status === "failed") n++;
  }
  return n;
}

/**
 * Quyết định cuối cho một ca: resume Project cũ, hay chặn vì lặp fail, hay dựng mới.
 *
 * @param {{prog?: object|null, records?: Array<object>, limit?: number}} args
 *   `prog` là hồ sơ readProgress của ca hôm nay; `records` là lịch sử các ca (mỗi phần tử
 *   `{date, shift, projectId, status, reason}`).
 * @returns {{resume:boolean, blocked_repeat:boolean, projectId:string|null, consecutiveFailures:number, reason:string|null}}
 */
export function decideResume({ prog = null, records = [], limit = REPEAT_FAILURE_LIMIT } = {}) {
  const progProjectId = prog && typeof prog === "object" && prog.projectId ? String(prog.projectId) : null;
  const repeated = countConsecutiveFailures(records, progProjectId);
  // Chỉ chặn đúng đường RESUME. Không có hồ sơ hôm nay thì có gì để resume đâu: ca sẽ tự dựng
  // Project mới, nên chặn ở đây chỉ làm mất một ngày video chứ không sửa được lỗi gì.
  const wouldResume = shouldResume(prog);

  if (wouldResume && repeated >= limit) {
    return {
      resume: false,
      blocked_repeat: true,
      projectId: progProjectId,
      consecutiveFailures: repeated,
      reason: `cùng Project ${progProjectId} fail ${repeated} ca liên tiếp — thôi resume, dựng Project mới`,
    };
  }

  return {
    resume: wouldResume,
    blocked_repeat: false,
    projectId: wouldResume ? progProjectId : null,
    consecutiveFailures: repeated,
    reason: null,
  };
}
