// Chính sách khi bộ nghe (ASR) trả 0 chữ cho một cảnh: ước lượng mốc giờ hay báo lỗi.
// Tách thành hàm thuần để đo được, tránh chết cứng job dựng khi audio có tiếng nhưng máy không bắt được chữ.

/**
 * Quyết định khi ASR không nghe được chữ nào của một cảnh voice.
 * Thời lượng có tiếng = durationSec trừ tổng các đoạn im (kẹp trong [0, durationSec]).
 * @param {number} durationSec độ dài file audio (giây).
 * @param {Array<[number, number]>} silenceRanges các đoạn im [start, end] như silences() trả về.
 * @returns {"estimate"|"fail"} "estimate" nếu còn đủ tiếng, ngược lại "fail".
 */
export function noWordsAction(durationSec, silenceRanges = []) {
  if (!(durationSec > 0)) return "fail";
  const spans = (Array.isArray(silenceRanges) ? silenceRanges : [])
    .map(([start, end]) => [Math.max(0, Number(start)), Math.min(durationSec, Number(end))])
    .filter(([start, end]) => Number.isFinite(start) && Number.isFinite(end) && end > start)
    .sort((a, b) => a[0] - b[0]);
  let silent = 0;
  let reach = 0;
  for (const [start, end] of spans) {
    const from = Math.max(start, reach);
    if (end > from) silent += end - from;
    reach = Math.max(reach, end);
  }
  const voiced = Math.min(durationSec, Math.max(0, durationSec - silent));
  return voiced >= Math.max(0.5, 0.1 * durationSec) ? "estimate" : "fail";
}
