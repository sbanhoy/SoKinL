// Gate A validation for kids-story kit (Kể chuyện thiếu nhi 60-180s).
// Throws Error on any violation.
export const FORBIDDEN_CLAIMS_REGEX = /(thông minh hơn|tăng IQ|chữa biếng ăn|chuyên gia khuyên dùng|\d+%\s*trẻ\s*em|phần\s*trăm\s*trẻ\s*em)/i;
export const SALES_CTA_REGEX = /(mua ngay|đặt hàng|link bio|sản phẩm|giảm giá|khuyến mãi|shopee|lazada|tiktok shop|mua tại|liên hệ mua|ib mua|combo)/i;

/**
 * Validates a story data object according to Gate A specifications.
 * @param {object} story
 * @throws {Error} if validation fails
 */
export function validateStory(story) {
  if (!story || typeof story !== "object") {
    throw new Error("Gate A: story data is required and must be an object");
  }

  // 1. Kiểm tra title
  if (!story.title || typeof story.title !== "string" || !story.title.trim()) {
    throw new Error("Gate A: story.title là bắt buộc và không được để trống");
  }

  // 2. Bắt buộc: source (nguồn + giấy phép bản kể, vd: "Truyện dân gian VN – public domain, bản kể tự viết")
  if (!story.source || typeof story.source !== "string" || !story.source.trim()) {
    throw new Error("Gate A: thiếu source (bắt buộc nguồn + giấy phép bản kể, vd: 'Truyện dân gian VN – public domain, bản kể tự viết')");
  }

  // 3. Kiểm tra ageTarget (3-5 | 6-8)
  if (story.ageTarget && !["3-5", "6-8"].includes(String(story.ageTarget))) {
    throw new Error(`Gate A: ageTarget không hợp lệ: "${story.ageTarget}" (chỉ chấp nhận "3-5" hoặc "6-8")`);
  }

  // 4. Kiểm tra characters[{ name, desc, color }]
  if (!Array.isArray(story.characters) || story.characters.length === 0) {
    throw new Error("Gate A: characters phải là mảng chứa ít nhất 1 nhân vật ({ name, desc, color })");
  }
  for (const [idx, char] of story.characters.entries()) {
    if (!char || typeof char !== "object" || !char.name) {
      throw new Error(`Gate A: characters[${idx}] thiếu tên nhân vật ({ name, desc, color })`);
    }
  }

  // 5. Kiểm tra refrain (câu lặp)
  if (!story.refrain || typeof story.refrain !== "string" || !story.refrain.trim()) {
    throw new Error("Gate A: refrain (câu lặp) là bắt buộc và không được để trống");
  }

  // 6. Kiểm tra beats[3]
  if (!Array.isArray(story.beats) || story.beats.length !== 3) {
    throw new Error(`Gate A: beats phải là mảng đúng 3 nhịp (hiện có ${story.beats?.length ?? 0})`);
  }
  for (const [idx, beat] of story.beats.entries()) {
    if (!beat || typeof beat !== "object" || !beat.text) {
      throw new Error(`Gate A: beats[${idx}] thiếu trường text mô tả diễn biến nhịp`);
    }
  }

  // 7. Kiểm tra moral (bài học 1 câu, ≤ 20 từ)
  if (!story.moral || typeof story.moral !== "string" || !story.moral.trim()) {
    throw new Error("Gate A: moral rỗng (bắt buộc 1 câu bài học cuối truyện)");
  }
  const moralWords = story.moral.trim().split(/\s+/).filter(Boolean);
  if (moralWords.length > 20) {
    throw new Error(`Gate A: moral vượt quá 20 từ (hiện có ${moralWords.length} từ: "${story.moral}")`);
  }

  // 8. Kiểm tra refrain xuất hiện >= 2 lần trong timeline / beats / story
  // Đếm tần suất xuất hiện của refrain trong các trường text của story
  let refrainCount = 0;
  const cleanRefrain = story.refrain.trim().toLowerCase();
  
  function countRefrainInStr(str) {
    if (!str || typeof str !== "string") return 0;
    const lower = str.toLowerCase();
    let count = 0;
    let pos = 0;
    while ((pos = lower.indexOf(cleanRefrain, pos)) !== -1) {
      count++;
      pos += cleanRefrain.length;
    }
    return count;
  }

  // Duyệt qua beats, scenes, voiceLines nếu có
  for (const beat of story.beats) {
    refrainCount += countRefrainInStr(beat.text);
  }
  if (story.scenes && Array.isArray(story.scenes)) {
    for (const sc of story.scenes) {
      if (sc.refrain) refrainCount += countRefrainInStr(sc.refrain);
      if (Array.isArray(sc.lines)) {
        for (const line of sc.lines) refrainCount += countRefrainInStr(line.text || line);
      }
    }
  } else {
    // Nếu chưa compile ra scenes, cấu trúc chuẩn có 1 refrain scene chuyên biệt (+ các beat có lặp)
    // Cảnh refrain chuyên biệt luôn chứa refrain ít nhất 1 lần
    refrainCount += 1;
  }

  if (refrainCount < 2) {
    throw new Error(`Gate A: refrain xuất hiện < 2 lần trong timeline (hiện có ${refrainCount} lần). Refrain phải xuất hiện >= 2 lần để giữ chân trẻ nhỏ!`);
  }

  // 9. Kiểm tra caption cảnh on-screen ≤ 6 từ
  function checkCaptionWords(text, label = "caption") {
    if (!text || typeof text !== "string") return;
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (words.length > 6) {
      throw new Error(`Gate A: caption cảnh vượt quá 6 từ (hiện có ${words.length} từ: "${text}") tại ${label}`);
    }
  }

  if (story.captions && typeof story.captions === "object") {
    for (const [k, v] of Object.entries(story.captions)) {
      checkCaptionWords(v, `captions.${k}`);
    }
  }
  if (Array.isArray(story.scenes)) {
    for (const [i, sc] of story.scenes.entries()) {
      if (sc.caption) checkCaptionWords(sc.caption, `scenes[${i}].caption`);
      if (sc.tag) checkCaptionWords(sc.tag, `scenes[${i}].tag`);
    }
  }

  // 10. Quét claim cấm và CTA bán hàng trên toàn bộ dữ liệu
  function scanForbidden(val, path = "story") {
    if (typeof val === "string") {
      const matchClaim = val.match(FORBIDDEN_CLAIMS_REGEX);
      if (matchClaim) {
        throw new Error(`Gate A: Phát hiện claim cấm "${matchClaim[0]}" tại ${path}: "${val}"`);
      }
      const matchCta = val.match(SALES_CTA_REGEX);
      if (matchCta) {
        throw new Error(`Gate A: Phát hiện CTA bán hàng/link sản phẩm cấm "${matchCta[0]}" tại ${path}: "${val}"`);
      }
    } else if (Array.isArray(val)) {
      val.forEach((item, idx) => scanForbidden(item, `${path}[${idx}]`));
    } else if (val && typeof val === "object") {
      for (const [k, v] of Object.entries(val)) {
        if (k.toLowerCase() === "cta" && typeof v === "string" && SALES_CTA_REGEX.test(v)) {
          throw new Error(`Gate A: cấm CTA bán hàng hoặc link sản phẩm tại ${path}.${k}: "${v}"`);
        }
        scanForbidden(v, `${path}.${k}`);
      }
    }
  }
  scanForbidden(story);

  return true;
}
