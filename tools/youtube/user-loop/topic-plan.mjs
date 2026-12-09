// topic-plan.mjs — chọn "góc kể" cho chủ đề mỗi ca, để cùng một kit quay lại vòng sau
// không lặp y câu cũ.
//
// Vì sao cần file này: `buildTopic()` cũ chỉ có 2 khuôn cố định (06h kể chuyện, 17h lợi ích + CTA)
// và bỏ qua `dayIndex`, nên vòng 2 quay lại kit là gặp đúng câu chữ của vòng 1. Ở đây góc kể được
// chọn tất định theo (kit, ngày, ca) và né 3 góc đã dùng gần nhất của chính kit đó, để:
//   - cùng đầu vào luôn ra cùng kết quả (test được, không phụ thuộc random),
//   - 3 ngày liên tiếp cùng kit chắc chắn ra 3 góc khác nhau,
//   - 06h và 17h trong cùng ngày không trùng góc (nhờ offset riêng cho ca 17h).

/** 12 góc kể. `text` được ghép thẳng vào chủ đề gửi cho não viết kịch bản. */
export const ANGLES = [
  { id: "mat-mat-that", text: "một mất mát thật của người làm nghề khi chọn sai" },
  { id: "so-sanh-2-lua-chon", text: "so sánh 2 lựa chọn, nêu rõ bên nào hơn ở điểm nào" },
  { id: "chi-phi-that", text: "chi phí thật, tính bằng tiền và thời gian" },
  { id: "quy-trinh-3-buoc", text: "quy trình 3 bước làm được ngay hôm nay" },
  { id: "hau-qua-lam-sai", text: "hậu quả cụ thể nếu làm sai" },
  { id: "nguoi-moi-sai", text: "người mới hay sai ở đâu, sửa thế nào" },
  { id: "truoc-sau", text: "trước và sau khi làm đúng, có số đo" },
  { id: "mot-ngay-lam-nghe", text: "một ngày làm nghề, kể bằng một chi tiết đáng tin" },
  { id: "be-hieu-lam", text: "bẻ một hiểu lầm phổ biến, đưa bằng chứng" },
  { id: "con-so-gay-soc", text: "một con số gây sốc nhưng kiểm chứng được" },
  { id: "loi-khuyen-1-cau", text: "một lời khuyên 1 câu, kèm lý do và bằng chứng" },
  { id: "cau-hoi-mo", text: "mở bằng câu hỏi người xem đang tự hỏi" },
];

const HISTORY_PER_KIT = 3;

/** Hash ổn định theo tên kit, không phụ thuộc thứ tự gọi. */
function hashKit(kitId = "") {
  let h = 0;
  for (const ch of String(kitId)) h = (h + ch.charCodeAt(0)) % 9973;
  return h;
}

/** Các góc đã dùng gần nhất của kit (tối đa 3). History thiếu/sai kiểu thì coi như rỗng. */
function usedAngles(history, kitId) {
  const list = history && typeof history === "object" ? history[kitId] : null;
  if (!Array.isArray(list)) return [];
  return list
    .slice(-HISTORY_PER_KIT)
    .map((x) => (typeof x === "string" ? x : x?.angle))
    .filter(Boolean);
}

/**
 * Chọn góc kể tất định.
 * @param {{kitId?:string, dayIndex?:number, shift?:"06h"|"17h", history?:object}} args
 * @returns {{id:string, text:string}}
 */
export function pickAngle({ kitId = "", dayIndex = 0, shift = "06h", history = {} } = {}) {
  const used = new Set(usedAngles(history, kitId));
  const offset = shift === "17h" ? 5 : 0;
  const start = (Number(dayIndex || 0) * 7 + hashKit(kitId) + offset) % ANGLES.length;
  for (let i = 0; i < ANGLES.length; i++) {
    const angle = ANGLES[(start + i) % ANGLES.length];
    if (!used.has(angle.id)) return { id: angle.id, text: angle.text };
  }
  // Đã dùng hết cả 12 góc (chỉ xảy ra nếu history bị bơm sai): trả góc theo vị trí, không ném.
  return { ...ANGLES[start] };
}

/**
 * Ghi một lần dùng góc vào lịch sử, giữ 3 phần tử/kit. Trả object mới, không sửa đầu vào.
 * @param {object} history
 * @param {string} kitId
 * @param {{angle:string, shift:string, date:string}} item
 */
export function pushHistory(history, kitId, item) {
  const next = { ...(history && typeof history === "object" ? history : {}) };
  const list = Array.isArray(next[kitId]) ? next[kitId] : [];
  next[kitId] = [...list, { angle: item.angle, shift: item.shift, date: item.date }].slice(-HISTORY_PER_KIT);
  return next;
}

export { HISTORY_PER_KIT };
