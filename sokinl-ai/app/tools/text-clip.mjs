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
  for (let i = 1; i < words.length; i++) {
    const next = `${out} ${words[i]}`;
    if (next.length > limit) break;
    out = next;
  }
  return stripTail(out) || words[0];
}

export default clipWords;
