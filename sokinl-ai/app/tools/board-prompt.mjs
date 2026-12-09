// board-prompt.mjs — chuỗi dạy LLM viết "board" + sửa số đếm ở hook. KHUNG do Claude dựng; DSH điền (task c20-prompt).

const COUNT_WORDS = { 2: "hai", 3: "ba", 4: "bốn", 5: "năm" };
const NUMBER_WORDS = [
  "không", "một", "hai", "ba", "bốn", "năm",
  "sáu", "bảy", "tám", "chín", "mười",
];

/** Chuỗi tiếng Việt dạy LLM viết trường "board" mỗi cảnh (+ "options" cho option-compare). Kit khác → "". */
export function boardPromptSpec(kit, { sceneCount = 5 } = {}) {
  const total = Number.isFinite(Number(sceneCount)) ? Number(sceneCount) : 5;

  if (kit === "tech") {
    return [
      'Viết thêm trường "board" trong MỖI phần tử của "scenes": hình minh hoạ cho đúng ý cảnh đó.',
      '- Cảnh đầu: {"type":"title","title":"…","sub":"…"}.',
      '- Cảnh cuối: {"type":"outro","question":"…","cta":"…"}.',
      '- Cảnh giữa: chọn 1 loại hợp nội dung; các cảnh giữa phải dùng ít nhất 2 loại khác nhau:',
      '  + Cảnh giữa thêm "header":{"text":"≤ 28 ký tự"} nêu ý chính của cảnh, không trùng chữ đã có trên bảng.',
      '  + compare: so 2 thứ {"a":{"name":"…"},"b":{"name":"…"},"rows":[{"a":"…","b":"…","at":"…"}]}',
      '  + flow: 2-5 bước hoặc nguyên nhân → kết quả {"steps":[{"label":"…","at":"…"}]}',
      '  + stat: 1 con số {"label":"…","value":42,"suffix":"…","at":"…"} CHỈ khi lời đọc cảnh đó nói đúng số ấy',
      '  + bars: 2-4 số đều có trong lời đọc {"bars":[{"label":"…","value":30,"unit":"%","at":"…"}]}',
      '  + tree: 1 khái niệm tách 2-4 phần {"root":{"text":"…"},"children":[{"title":"…","sub":"…","at":"…"}]}',
      '  + stack: 2-5 dòng thông số {"rows":[{"label":"…","value":"…","at":"…"}]}',
      '  + segments: chỉ dùng cho mã/định danh.',
      '- Mỗi "at" là MỘT từ có trong voiceover của chính cảnh đó, để mục hiện ra đúng lúc từ ấy được đọc.',
      '- Bảng nên đủ 3-4 mục khi nội dung cho phép (flow 3-4 bước, stack 3-4 dòng, compare 2-3 dòng); thêm "chips":[{"text":"…","at":"…"}] hoặc "note" ở chân nếu hợp.',
      '- Chữ trên bảng ≤ 28 ký tự, cụ thể theo nội dung; cấm chữ chung chung ("Chi tiết", "Tổng quan", "Xử lý", "Phần 2"). Không bịa số.',
    ].join("\n");
  }

  if (kit === "option-compare") {
    const n = Math.max(1, total - 2);
    const hookWord = NUMBER_WORDS[n] ?? String(n);
    return [
      'Viết thêm trường "board" trong từng cảnh, cộng trường "options" ở gốc JSON.',
      `- Gốc JSON thêm "options": ĐÚNG ${n} phần tử {"name":"…","icon":"…"} theo thứ tự cảnh 2..${n + 1}.`,
      '- "name" ≤ 12 ký tự, là TÊN lựa chọn (1-2 từ, vd "CapCut"), không phải ưu điểm.',
      '- "icon" chọn 1 trong: globe, layers, smartphone, search, cpu, shield, clock, zap, package, book-open.',
      `- Cảnh hook (cảnh 1) nói đúng số ${n} ("${hookWord} lựa chọn…"); board {"type":"stack","unit":"lựa chọn","alert":{"text":"…","at":"…"}} với "text" ≤ 18 ký tự.`,
      `- Mỗi cảnh option (cảnh 2..${n + 1}): voiceover nhắc tên lựa chọn; board {"type":"option","chips":[{"text":"…","at":"…"}]} 2-3 chip, chữ ≤ 19 ký tự, ưu/nhược CỤ THỂ, khác nhau giữa các lựa chọn (cấm "ĐÁNG THỬ").`,
      '- Cảnh cuối: {"type":"pick","title":{"text":"CHỌN NHANH","at":"…"},"rows":[{"opt":1,"text":"…","at":"…"}]}. "text" ≤ 28 ký tự là ĐIỀU KIỆN để chọn lựa chọn đó (vd "Chưa rõ hướng", "Muốn làm web"), KHÔNG lặp lại tên lựa chọn.',
      '- Mỗi "at" là MỘT từ có trong voiceover của chính cảnh đó.',
      '- Chữ trên bảng cụ thể theo nội dung; cấm chữ chung chung ("Chi tiết", "Tổng quan", "Xử lý", "Phần 2"). Không bịa số.',
    ].join("\n");
  }

  return "";
}

/**
 * Tách đúng danh sách lựa chọn người dùng đã nêu trong đề bài (kit option-compare).
 * Trả mảng tên giữ nguyên hoa/thường gốc; không nhận ra danh sách thì [].
 * Luật: NFC + trim + bỏ ? ! . cuối; tách theo "," rồi " hay " / " hoặc " / " và " / " vs ";
 * mục ĐẦU bỏ phần đứng trước từ dẫn cuối cùng (so sánh/chọn/nên/mua/dùng/bằng/giữa/học);
 * mục CUỐI cắt từ từ ngữ cảnh đầu tiên (cho/để/khi/nào/ở/trong/tại/thì/nên);
 * < 2 mục hoặc có mục > 4 từ thì trả [].
 */
export function listedOptions(prompt) {
  const raw = String(prompt ?? "").normalize("NFC").trim();
  const cleaned = raw.replace(/[?!.\s]+$/u, "");
  if (!cleaned) return [];

  let items = cleaned
    .split(",")
    .flatMap((chunk) => chunk.split(/\s+(?:hay|hoặc|và|vs\.?)\s+/iu))
    .map((s) => s.trim())
    .filter(Boolean);

  if (items.length) {
    const leadRe = /(?<!\S)(?:so sánh|chọn|nên|mua|dùng|bằng|giữa|học)\s+/giu;
    let lastLead = null;
    for (const m of items[0].matchAll(leadRe)) lastLead = m;
    if (lastLead) items[0] = items[0].slice(lastLead.index + lastLead[0].length).trim();
  }

  if (items.length) {
    const last = items.length - 1;
    const tail = items[last].match(/(?<!\S)(?:cho|để|khi|nào|ở|trong|tại|thì|nên)(?=\s|$)/iu);
    if (tail) items[last] = items[last].slice(0, tail.index).trim();
  }

  items = items.filter(Boolean);
  if (items.length < 2) return [];
  if (items.some((name) => name.split(/\s+/u).length > 4)) return [];
  return items;
}

/** Đổi số đếm đứng ngay trước danh từ lựa chọn thành n. */
export function fixCountWords(text, n) {
  return String(text ?? "").replace(
    /(^|[\s,.:;!?(])(hai|ba|bốn|năm|\d+)(\s+)(cách|lựa chọn|phương án|công cụ|ứng dụng|app|loại|kiểu|lối)(?=$|[\s,.:;!?)])/giu,
    (match, before, count, gap, noun) => {
      const isDigit = /^\d+$/.test(count);
      let out = isDigit ? String(n) : (COUNT_WORDS[n] ?? String(n));
      if (!isDigit && count.charAt(0) !== count.charAt(0).toLowerCase()) {
        out = out.charAt(0).toUpperCase() + out.slice(1);
      }
      return before + out + gap + noun;
    },
  );
}
