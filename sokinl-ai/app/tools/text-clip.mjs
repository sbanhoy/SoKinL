// text-clip.mjs — Cắt chữ HIỂN THỊ theo ranh giới TỪ, dùng chung cho toàn Studio.
//
// Ca thật 14/11 17:53 (option-compare): "MIỄN PHÍ, DỄ LÀM QUEN" (21 ký tự) bị
// `.toUpperCase().slice(0, 20)` thành "MIỄN PHÍ, DỄ LÀM QUE" — cắt giữa từ "QUEN",
// bộ duyệt trước dựng chặn video (đúng). Mọi chỗ cắt cứng chữ hiển thị phải đi qua đây.

/** Bỏ dấu `, ; :` thừa ở cuối dòng chữ hiển thị. */
function stripTail(s) {
  return String(s || "").replace(/[,;:]+$/, "").trim();
}

/**
 * clipWords(text, max) → chuỗi hiển thị không bao giờ bị cắt giữa một từ.
 *
 * - Chuẩn hoá NFC, gộp khoảng trắng (kể cả đầu/cuối).
 * - Vừa `max` ký tự thì giữ nguyên (chỉ bỏ dấu `, ; :` thừa ở cuối).
 * - Dài hơn thì bỏ bớt TỪ cuối cho tới khi ≤ `max`; không bao giờ cắt giữa từ,
 *   không thêm "…" (dấu ba chấm do nơi hiển thị tự quyết).
 * - Nếu riêng từ đầu đã dài hơn `max` thì trả nguyên từ đầu (không cắt giữa từ).
 *
 * @param {string} text
 * @param {number} max số ký tự tối đa
 * @returns {string}
 */
export function clipWords(text, max) {
  const src = String(text == null ? "" : text).normalize("NFC").replace(/\s+/g, " ").trim();
  if (!src) return "";
  const n = Number(max);
  const limit = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  if (src.length <= limit) return stripTail(src) || src;

  const words = src.split(" ");
  let out = words[0];
  let kept = 1;
  for (let i = 1; i < words.length; i++) {
    const next = `${out} ${words[i]}`;
    if (next.length > limit) break;
    out = next;
    kept = i + 1;
  }
  // Không cắt ngang tên riêng nhiều chữ: «Cà phê Robusta Buôn Ma | Thuột» → lùi về trước cả cụm viết hoa
  // («Cà phê Robusta»). Cả chuỗi giữ được là tên riêng thì giữ nguyên (không trả rỗng). tiep31 21/12/2026.
  const cap = (w) => /^\p{Lu}/u.test(w || "");
  const mixedCase = src !== src.toUpperCase(); // chữ IN HOA toàn bộ thì không phân biệt được tên riêng
  if (mixedCase && kept < words.length && cap(words[kept]) && cap(words[kept - 1])) {
    let k = kept;
    while (k > 0 && cap(words[k - 1])) k--;
    if (k > 0) out = words.slice(0, k).join(" ");
  }
  return stripTail(out) || words[0];
}

/**
 * clipTitle(text, max) → như clipWords, dành cho TIÊU ĐỀ ngắn (cảnh label…): khi cắt làm rơi cụm
 * tên riêng viết hoa nằm ở chỗ cắt mà riêng cụm đó vừa `max`, trả trọn cụm tên
 * («Cà phê Robusta Buôn Ma Thuột», 26 → «Robusta Buôn Ma Thuột», không phải «Cà phê Robusta Buôn Ma»).
 * Chữ IN HOA toàn bộ hoặc cụm dài hơn `max`: trả đúng clipWords. tiep31g 21/12/2026.
 */
export function clipTitle(text, max) {
  const src = String(text == null ? "" : text).normalize("NFC").replace(/\s+/g, " ").trim();
  const base = clipWords(src, max);
  const limit = Math.floor(Number(max)) || 0;
  if (!src || src.length <= limit || src === src.toUpperCase()) return base;
  const words = src.split(" ");
  const cap = (w) => /^\p{Lu}/u.test(w || "");
  // chỗ cắt tham lam (số từ vừa `max`), chưa lùi tên riêng
  let greedy = 1;
  for (let len = words[0].length; greedy < words.length && len + 1 + words[greedy].length <= limit; greedy++) len += 1 + words[greedy].length;
  // cụm viết hoa ≥ 2 từ VẮT QUA chỗ cắt, vừa `max` và chiếm phần lớn tiêu đề (≥ 60 % ký tự):
  // «Mẹo nhỏ khi đi Đà Lạt» không thành «Đà Lạt».
  for (let i = 0; i < words.length; i++) {
    if (!cap(words[i]) || (i > 0 && cap(words[i - 1]))) continue;
    let j = i;
    while (j + 1 < words.length && cap(words[j + 1])) j++;
    if (j > i && i < greedy && j >= greedy) {
      const run = stripTail(words.slice(i, j + 1).join(" "));
      if (run.length <= limit && run.length >= 0.6 * src.length) return run;
    }
  }
  return base;
}

export default clipWords;
