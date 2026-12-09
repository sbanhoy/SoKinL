// kit-trigger.mjs — quyết định "bấm vào đâu để mở trang kit" trên trang chủ Studio.
//
// VÌ SAO CẦN: trang chủ có 2 chế độ xem. "Lưới" chỉ vẽ 5 thẻ `button.vcard` (các kit có mẫu
// nổi bật); 36 kit còn lại chỉ hiện sau khi bấm nút "Danh sách", dưới dạng `article.krow`.
// Vòng lặp ca 6h/17h trước đây chỉ chờ `button.vcard[data-open="<kit>"]`, nên kit đầu tiên
// ngoài 5 thẻ lưới (comic, ngày 4) làm cả ca chết với UI_MISSING.
//
// Hàm thuần, không đụng DOM: caller đọc trigger đang có trong DOM rồi truyền vào đây.
// Thứ tự ưu tiên: thẻ lưới trước (một cú bấm), dòng danh sách sau (phải bấm "Danh sách" trước).

/** Nhãn nút chuyển sang chế độ xem danh sách, đúng chữ người dùng thấy trên giao diện. */
export const KIT_LIST_TOGGLE_TEXT = "Danh sách";

/** Selector bấm của từng kiểu trigger, suy ra từ kitId để không lệch với markup Studio. */
export const TRIGGER_SELECTOR = {
  vcard: (kitId) => `button.vcard[data-open="${kitId}"]`,
  row: (kitId) => `.krow[data-open="${kitId}"]`,
};

/**
 * Chọn trigger mở kit.
 * @param {string} kitId
 * @param {Array<{kind: "vcard"|"row", kitId: string}>} candidates trigger đang có trong DOM
 * @returns {{kind: "vcard"|"row", selector: string} | null}
 */
export function chooseKitTrigger(kitId, candidates = []) {
  if (!kitId) return null;
  for (const kind of ["vcard", "row"]) {
    const hit = candidates.some((c) => c && c.kind === kind && c.kitId === kitId);
    if (hit) return { kind, selector: TRIGGER_SELECTOR[kind](kitId) };
  }
  return null;
}

/** Câu lỗi đọc được khi không có trigger nào: nói rõ thiếu kit gì và đang thấy kit gì. */
export function describeMissingKit(kitId, candidates = []) {
  const seen = [...new Set(candidates.map((c) => c && c.kitId).filter(Boolean))];
  const tail = seen.length ? `đang thấy: ${seen.join(", ")}` : "không thấy thẻ kit nào";
  return `trang chủ không có thẻ kit "${kitId}" (${tail})`;
}
