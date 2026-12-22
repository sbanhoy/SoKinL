// sell-facts.mjs — Hợp đồng dữ liệu video BÁN HÀNG (kit farm, product-promo). Tất định, 0 LLM.
// Khung do Claude viết 24/11/2026; thân hàm do DSH làm theo task w1–w3.
//
// Vì sao (A/B dựng thật 15/11): câu "Nhà tôi bán mật ong rừng Tây Nguyên. Lọ thuỷ tinh 500 ml giá 250 nghìn…"
//  - giá lấy nhầm "500 ml" → badge 500;
//  - không có facts → prompt bảo "video kể chuyện, cấm chi tiết" nhưng dàn cảnh lại đòi "đặc điểm bán hàng
//    cụ thể" và ngân sách 119 từ (lỗi cứng nếu < 0,8×) → LLM bịa ("không pha đường thì ngọt gắt", "pha nước
//    ấm", "ghi ngày lên lọ") hoặc lặp câu → duyệt nội dung chặn cả v1 lẫn v2.
// Cách sửa: dữ kiện người bán = nguồn duy nhất; ngân sách chữ co theo số dữ kiện; mỗi cảnh giữa nhận đúng
// phần dữ kiện của nó; bảng hình dùng chính dữ kiện đó.

const COUNT_UNITS = "ml|l|lít|g|gr|gram|kg|ký|cm|mm|m|%|tháng|ngày|năm|giờ|phút|mẫu|cái|lọ|hũ|chai|người|lần|cây|con|bao|trái|quả|cuốn|bộ|đôi";
const CONTAINERS = "lọ|hũ|chai|hộp|gói|túi|bịch|thùng";

/**
 * Giá trong câu người bán. Trả { price: string chỉ chữ số (có thể "1200000"), unit: "K" | "đ" | "", per: string } hoặc null.
 * THUẬT TOÁN:
 *  1. Duyệt mọi số trong text: /(\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?)/g. Với mỗi số lấy phần đuôi ngay sau (bỏ khoảng trắng).
 *  2. Đuôi khớp đơn vị tiền /^(k|nghìn|ngàn|triệu|tr|đ|đồng|vnđ|vnd)(?![\p{L}])/iu → ứng viên MẠNH.
 *     Đuôi khớp /^(COUNT_UNITS)(?![\p{L}])/iu → KHÔNG phải giá, bỏ.
 *     Không đơn vị: nếu 12 ký tự ngay trước số chứa /(giá|chỉ|còn|bán)\s*$/i (cho phép dấu ":" và khoảng trắng) → MẠNH
 *     (coi như đơn vị "đ"); ngược lại nếu giá trị số ≥ 1000 → YẾU (unit ""); còn lại bỏ.
 *  3. Chọn ứng viên MẠNH đầu tiên; không có thì YẾU đầu tiên; không có thì null.
 *  4. Chuẩn hoá (số khớp nhánh 1 của regex = có dấu ngăn nghìn; nhánh 2 có [.,] = số thập phân, đọc "1,2" = 1.2):
 *     "k|nghìn|ngàn": số nguyên → price = chữ số, unit "K" ("250 nghìn" → "250");
 *                     số thập phân → price = String(Math.round(n * 1000)), unit "đ" ("1,5k" → "1500").
 *     "triệu|tr" → price = String(Math.round(n * 1e6)) (n đọc "1,2" = 1.2), unit "đ".
 *     "đ|đồng|vnđ|vnd" hoặc MẠNH-không-đơn-vị → price = chữ số bỏ dấu ngăn cách ("960.000" → "960000"), unit "đ".
 *     YẾU → chữ số bỏ dấu ngăn cách, unit "".
 *  5. per: ngay sau (số + đơn vị) khớp /^\s*(?:\/|một|mỗi|1)\s*(kg|ký|lọ|hũ|chai|hộp|gói|túi|cái|bó|thùng)(?![\p{L}])/iu
 *     → per = từ đó ("ký" → "kg"). Không có: trong CÙNG câu (đoạn từ dấu . ; ! ? \n gần nhất phía trước tới số),
 *     tìm lần xuất hiện CUỐI của /(CONTAINERS)(?![\p{L}])/iu; có thì per = từ đó (chữ thường) + nếu trong đoạn từ
 *     từ đó tới số có kích cỡ /(\d+(?:[.,]\d+)?)\s*(ml|l|lít|g|gr|gram|kg)(?![\p{L}])/iu thì nối " " + kích cỡ
 *     viết lại thành `${số} ${đơn vị}` nếu gốc có khoảng trắng, `${số}${đơn vị}` nếu gốc liền. Không có → "sản phẩm".
 * VÍ DỤ:
 *  "Lọ thuỷ tinh 500 ml giá 250 nghìn" → {price:"250",unit:"K",per:"lọ 500 ml"}
 *  "Chôm chôm Long Khánh 45k/kg"       → {price:"45",unit:"K",per:"kg"}
 *  "Khô mực 960.000đ/kg"               → {price:"960000",unit:"đ",per:"kg"}
 *  "Mật lấy từ tháng 3 đến tháng 5"     → null
 */
export function parsePrice(text) {
  if (typeof text !== "string" || !text.trim()) return null;

  const NUM_RE = /\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?/gu;
  const MONEY_RE = /^(k|nghìn|ngàn|triệu|tr|đ|đồng|vnđ|vnd)(?![\p{L}])/iu;
  const COUNT_RE = new RegExp(`^(?:${COUNT_UNITS})(?![\\p{L}])`, "iu");
  const THOUSANDS_RE = /^\d{1,3}(?:[.,]\d{3})+$/;

  const numValue = (raw) =>
    THOUSANDS_RE.test(raw) ? Number(raw.replace(/[.,]/g, "")) : Number(raw.replace(",", "."));
  const digitsOf = (raw) => raw.replace(/[.,]/g, "");

  let strong = null;
  let weak = null;

  for (const m of text.matchAll(NUM_RE)) {
    const raw = m[0];
    const idx = m.index;
    const afterNum = text.slice(idx + raw.length);
    const lead = /^\s*/.exec(afterNum)[0].length;
    const tail = afterNum.slice(lead);

    let unitWord;
    const money = tail.match(MONEY_RE);
    if (money) {
      unitWord = money[1].toLowerCase();
    } else if (COUNT_RE.test(tail)) {
      continue;
    } else {
      const before = text.slice(Math.max(0, idx - 12), idx);
      if (/(giá|chỉ|còn|bán)\s*:?\s*$/iu.test(before)) {
        unitWord = "";
      } else if (numValue(raw) >= 1000) {
        if (!weak) weak = { raw, idx, unitWord: "" };
        continue;
      } else {
        continue;
      }
    }

    strong = { raw, idx, unitWord };
    break;
  }

  const cand = strong || weak;
  if (!cand) return null;

  const { raw, idx, unitWord } = cand;
  const isWeak = !strong;
  const n = numValue(raw);
  const digits = digitsOf(raw);
  const thousands = THOUSANDS_RE.test(raw);

  let price;
  let unit;
  if (!isWeak && (unitWord === "k" || unitWord === "nghìn" || unitWord === "ngàn")) {
    if (thousands || !/[.,]/.test(raw)) {
      price = digits;
      unit = "K";
    } else {
      price = String(Math.round(n * 1000));
      unit = "đ";
    }
  } else if (!isWeak && (unitWord === "triệu" || unitWord === "tr")) {
    price = String(Math.round(n * 1e6));
    unit = "đ";
  } else if (!isWeak) {
    price = digits;
    unit = "đ";
  } else {
    price = digits;
    unit = "";
  }

  const afterNum = text.slice(idx + raw.length);
  const lead = /^\s*/.exec(afterNum)[0].length;
  const afterUnit = idx + raw.length + lead + unitWord.length;

  let per = null;
  const perM = text
    .slice(afterUnit)
    .match(/^\s*(?:\/|một|mỗi|1)\s*(kg|ký|lọ|hũ|chai|hộp|gói|túi|cái|bó|thùng)(?![\p{L}])/iu);
  if (perM) {
    const w = perM[1].toLowerCase();
    per = w === "ký" ? "kg" : w;
  } else {
    const sepRe = /[.;!?\n]/g;
    let segStart = 0;
    let sm;
    while ((sm = sepRe.exec(text)) && sm.index < idx) segStart = sm.index + 1;
    const segment = text.slice(segStart, idx);

    const contRe = new RegExp(`(?:${CONTAINERS})(?![\\p{L}])`, "giu");
    let last = null;
    let cm;
    while ((cm = contRe.exec(segment))) last = { word: cm[0], index: cm.index };

    if (last) {
      const sizeSeg = segment.slice(last.index + last.word.length);
      const sizeRe = /(\d+(?:[.,]\d+)?)\s*(ml|l|lít|g|gr|gram|kg)(?![\p{L}])/giu;
      let sizeM = null;
      let zm;
      while ((zm = sizeRe.exec(sizeSeg))) sizeM = zm;

      const word = last.word.toLowerCase();
      if (sizeM) {
        const gap = sizeM[0].slice(sizeM[1].length, sizeM[0].length - sizeM[2].length);
        per = `${word} ${sizeM[1]}${/\s/.test(gap) ? " " : ""}${sizeM[2].toLowerCase()}`;
      } else {
        per = word;
      }
    } else {
      per = "sản phẩm";
    }
  }

  return { price, unit, per };
}

/**
 * Dữ kiện người bán: mảng chuỗi ngắn, đúng chữ người bán (chỉ cắt/trim), tối đa 8, không trùng.
 * THUẬT TOÁN:
 *  1. parts = []. Nếu product là object: name → parts.push(name); price → `Giá ${price}${currency ? " " + currency : ""}${per ? "/" + per : ""}`;
 *     channel → `Đặt hàng: ${channel}`; thêm các trường chuỗi khác nếu có trong ["origin","desc","description","note","notes","highlight"].
 *  2. Câu lệnh: tách câu bằng /(?<=[.!?;])\s+|\n+/ (chỉ cắt khi dấu câu theo sau là khoảng trắng → "TP.HCM", "250.000" không bị cắt).
 *     Mỗi câu tách tiếp theo ", " (dấu phẩy + khoảng trắng; "1,2 triệu" không bị cắt).
 *  3. Mỗi mẩu: trim, bỏ dấu câu cuối /[.!?;,:]+$/, bỏ nếu < 2 từ, bỏ nếu là lời nhờ làm video:
 *     /\b(muốn|cần|nhờ|giúp|hãy|làm|tạo|dựng)\b.*\bvideo\b/iu hoặc /^video\b/iu.
 *  4. Bỏ trùng không phân biệt hoa thường (giữ bản đầu). Cắt còn 8.
 * VÍ DỤ:
 *  "Nhà tôi bán mật ong rừng Tây Nguyên, muốn video giới thiệu" → ["Nhà tôi bán mật ong rừng Tây Nguyên"]
 *  "Mật lấy từ tháng 3 đến tháng 5, không pha đường." → ["Mật lấy từ tháng 3 đến tháng 5", "không pha đường"]
 */
export function sellerFacts(prompt = "", product = null) {
  // Giá trị dùng được: chuỗi/số khác rỗng. Còn lại coi như không có.
  const val = (v) => {
    if (typeof v === "number") return Number.isFinite(v) ? String(v) : "";
    if (typeof v !== "string") return "";
    const s = v.trim();
    return s;
  };

  const parts = [];
  if (product && typeof product === "object" && !Array.isArray(product)) {
    const name = val(product.name);
    if (name) parts.push(name);

    const price = val(product.price);
    if (price) {
      const currency = val(product.currency);
      const per = val(product.per);
      parts.push(`Giá ${price}${currency ? " " + currency : ""}${per ? "/" + per : ""}`);
    }

    const channel = val(product.channel);
    if (channel) parts.push(`Đặt hàng: ${channel}`);

    for (const key of ["origin", "desc", "description", "note", "notes", "highlight"]) {
      const v = val(product[key]);
      if (v) parts.push(v);
    }
  }

  const text = typeof prompt === "string" ? prompt : "";
  if (text.trim()) {
    for (const sentence of text.split(/(?<=[.!?;])\s+|\n+/u)) {
      for (const chunk of sentence.split(", ")) {
        // 21/12/2026: lời dặn ("Không bịa giá", "không claim sức khoẻ", "kêu gọi nhắn tin…") là ràng buộc,
        // không phải dữ kiện bán hàng: trước đây lên nguyên văn thành checklist trên hình (kit farm lượt đổi mẫu).
        const c = chunk.trim().replace(/[.!?;]+$/u, "");
        if (!c) continue;
        if (/^(không|đừng|cấm|kêu gọi|dẫn nguồn|ghi rõ|ghi credit|chỉ dùng)\b/iu.test(c) || /\b(không bịa|không claim|giấy phép|dẫn nguồn)\b/iu.test(c)) continue;
        if (/^video\b[^:]{0,60}:\s*/iu.test(c)) { const rest = c.replace(/^video\b[^:]{0,60}:\s*/iu, ""); if (rest) parts.push(rest); continue; }
        parts.push(chunk);
      }
    }
  }

  const out = [];
  const seen = new Set();
  for (const raw of parts) {
    const clean = raw.trim().replace(/[.!?;,:]+$/u, "").trim();
    if (!clean) continue;
    if (clean.split(/\s+/u).filter(Boolean).length < 2) continue;
    if (/\b(muốn|cần|nhờ|giúp|hãy|làm|tạo|dựng)\b.*\bvideo\b/iu.test(clean)) continue;
    if (/^video\b/iu.test(clean)) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= 8) break;
  }

  return out;
}

/**
 * Ngân sách chữ co theo số dữ kiện. `base` = kết quả draftBudget(...) của simple-draft (có sceneCount, wordsTotal, wps).
 * facts rỗng → trả nguyên `base` (cùng giá trị). Ngược lại (n = facts.length):
 *  wordsTotal = Math.min(base.wordsTotal, Math.max(36, 16 + 13 * n))
 *  sceneCount = Math.min(base.sceneCount, Math.max(4, n + 2))
 *  avg = wordsTotal / sceneCount; min = Math.max(6, Math.floor(avg * 0.8)); max = Math.max(min, Math.min(40, Math.ceil(avg * 1.2)))
 *  trả { ...base, sceneCount, wordsTotal, wordsPerScene: [min, max],
 *        secondsPerScene: Math.round((wordsTotal / base.wps / sceneCount) * 100) / 100,
 *        estSeconds: Math.round(wordsTotal / base.wps), factCount: n }
 * VÍ DỤ (base 35 s: sceneCount 6, wordsTotal 119, wps 3.4): 6 dữ kiện → 94 từ, 6 cảnh, [12,19], 28 s; 1 dữ kiện → 36 từ, 4 cảnh, [7,11].
 */
export function salesBudget(facts = [], base) {
  if (!Array.isArray(facts) || facts.length === 0) return { ...base };
  const n = facts.length;
  const wordsTotal = Math.min(base.wordsTotal, Math.max(36, 16 + 13 * n));
  const sceneCount = Math.min(base.sceneCount, Math.max(4, n + 2));
  const avg = wordsTotal / sceneCount;
  const min = Math.max(6, Math.floor(avg * 0.8));
  const max = Math.max(min, Math.min(40, Math.ceil(avg * 1.2)));
  return {
    ...base,
    sceneCount,
    wordsTotal,
    wordsPerScene: [min, max],
    secondsPerScene: Math.round((wordsTotal / base.wps / sceneCount) * 100) / 100,
    estSeconds: Math.round(wordsTotal / base.wps),
    factCount: n,
  };
}

/**
 * Chia dữ kiện cho các cảnh: mảng độ dài sceneCount, mỗi phần tử là mảng chuỗi.
 * Cảnh 0 (hook) và cảnh cuối (CTA) = []. middle = sceneCount - 2 (≤ 0 → mọi phần tử []).
 * Cảnh j+1 (j = 0..middle-1) nhận facts.slice(Math.floor(j * n / middle), Math.floor((j + 1) * n / middle)).
 * VÍ DỤ: 6 dữ kiện, 6 cảnh → [[], [f0], [f1,f2], [f3], [f4,f5], []]; 1 dữ kiện, 4 cảnh → [[], [], [f0], []].
 */
export function assignFacts(facts = [], sceneCount = 0) {
  const list = Array.isArray(facts) ? facts : [];
  const count = Math.max(0, Math.floor(Number(sceneCount) || 0));
  const slots = Array.from({ length: count }, () => []);
  const middle = count - 2;
  if (middle <= 0) return slots;
  const n = list.length;
  for (let j = 0; j < middle; j++) {
    slots[j + 1] = list.slice(Math.floor((j * n) / middle), Math.floor(((j + 1) * n) / middle));
  }
  return slots;
}

/** Nhãn chung chung bị cấm trên màn hình/bảng (duyệt nội dung 15/11 bắt đúng các nhãn này). */
export const GENERIC_LABELS = ["Chất lượng", "Đặc tính", "Giá bán", "Ưu đãi", "Chi tiết", "Cách dùng", "Gọn và dễ", "Thông tin thêm", "Liên hệ"];

/**
 * Khối dữ kiện cho prompt. facts rỗng → "". Ngược lại trả ĐÚNG khuôn sau (mỗi dữ kiện 1 dòng `${i+1}. ${f}`):
 *
 * SỰ THẬT NGƯỜI BÁN (nguồn DUY NHẤT — người bán tự nói, không có nguồn nào khác):
 * 1. …
 * 2. …
 * LUẬT VIẾT VIDEO BÁN HÀNG:
 * - Mọi điều nói về sản phẩm (nguồn gốc, thành phần, mùi vị, cảm quan, cách làm, cách dùng, bảo quản, hạn dùng, giao hàng, đổi trả, so sánh với hàng khác) CHỈ lấy từ danh sách trên, giữ đúng nghĩa. Không có trong danh sách thì KHÔNG nói.
 * - Không chê hàng người khác, không thêm tính từ khen (thơm, ngon, đặc, chuẩn, thật, sạch, tươi, nguyên chất, chọn lọc…) nếu danh sách không có.
 * - Thiếu ý thì viết câu ngắn hơn hoặc mời người xem nhắn hỏi thêm. KHÔNG lặp lại câu đã nói.
 * - Chữ trên màn hình: cụm từ lấy từ dữ kiện của chính cảnh đó; CẤM nhãn chung: ${GENERIC_LABELS.join(", ")}.
 */
export function buildSellerFactsBlock(facts = []) {
  if (!Array.isArray(facts) || facts.length === 0) return "";
  const lines = [
    "SỰ THẬT NGƯỜI BÁN (nguồn DUY NHẤT — người bán tự nói, không có nguồn nào khác):",
  ];
  facts.forEach((f, i) => lines.push(`${i + 1}. ${f}`));
  lines.push(
    "LUẬT VIẾT VIDEO BÁN HÀNG:",
    "- Mọi điều nói về sản phẩm (nguồn gốc, thành phần, mùi vị, cảm quan, cách làm, cách dùng, bảo quản, hạn dùng, giao hàng, đổi trả, so sánh với hàng khác) CHỈ lấy từ danh sách trên, giữ đúng nghĩa. Không có trong danh sách thì KHÔNG nói.",
    "- Không chê hàng người khác, không thêm tính từ khen (thơm, ngon, đặc, chuẩn, thật, sạch, tươi, nguyên chất, chọn lọc…) nếu danh sách không có.",
    "- Thiếu ý thì viết câu ngắn hơn hoặc mời người xem nhắn hỏi thêm. KHÔNG lặp lại câu đã nói.",
    `- Chữ trên màn hình: cụm từ lấy từ dữ kiện của chính cảnh đó; CẤM nhãn chung: ${GENERIC_LABELS.join(", ")}.`,
  );
  return lines.join("\n");
}

/**
 * Khối cho mode "common": điều người dùng nói + phép dùng kiến thức phổ thông. Luôn trả chữ, kể cả khi facts rỗng.
 */
export function buildCommonKnowledgeBlock(facts = []) {
  const list = Array.isArray(facts) ? facts : [];
  return [
    ...(list.length ? ["ĐIỀU NGƯỜI DÙNG NÓI (ưu tiên dùng, giữ đúng nghĩa):", ...list.map((f, i) => `${i + 1}. ${f}`)] : []),
    "LUẬT KIẾN THỨC PHỔ THÔNG:",
    "- Người dùng kể bộ phận nào thì dùng đúng các bộ phận đó. Kể thiếu hoặc không kể thì TỰ điền bộ phận mà hầu hết máy cùng loại đều có, kèm việc nó làm, đúng như sách phổ thông mô tả.",
    "- Mỗi bộ phận gọi bằng tên riêng của nó (vd quạt điện: lồng quạt, cánh quạt, động cơ, bầu dầu, đế quạt). CẤM chữ giữ chỗ: «Bộ phận», «Bên trong», «Linh kiện», «Trong máy».",
    "- Không chắc máy loại này có bộ phận đó thì chọn bộ phận khác chắc chắn hơn.",
    "- KHÔNG số liệu, thông số, vật liệu cụ thể, thương hiệu, mẫu máy, giá, so sánh hơn kém, lời khen, trừ khi người dùng nói.",
  ].join("\n");
}

/**
 * Dàn cảnh cho prompt: mảng ĐÚNG sceneCount dòng, dùng assignFacts(facts, sceneCount).
 *  dòng 0: `- Cảnh 1 (hook): câu mồi ≤ 12 từ dựng từ dữ kiện ${facts[0] ? "«" + facts[0] + "»" : "người bán"}; không chê hàng khác, không hỏi lại đề bài.`
 *  cảnh giữa có dữ kiện: `- Cảnh ${k}: nói đúng ${list} — không thêm ý mới.` với list = các dữ kiện dạng «…» nối bằng ", ".
 *  cảnh giữa không có dữ kiện: `- Cảnh ${k}: một câu ngắn mời người xem nhắn hỏi thêm; KHÔNG nêu đặc điểm mới.`
 *  dòng cuối: `- Cảnh ${sceneCount} (cuối): CTA đặt hàng theo đúng kênh người bán nói (nếu có); không đọc số điện thoại.`
 * (k = chỉ số cảnh tính từ 1.)
 */
export function salesOutline(facts = [], sceneCount = 0) {
  const list = Array.isArray(facts) ? facts : [];
  const count = Math.max(0, Math.floor(Number(sceneCount) || 0));
  if (count <= 0) return [];
  const slots = assignFacts(list, count);
  const lines = [
    `- Cảnh 1 (hook): câu mồi ≤ 12 từ dựng từ dữ kiện ${list[0] ? "«" + list[0] + "»" : "người bán"}; không chê hàng khác, không hỏi lại đề bài.`,
  ];
  for (let k = 2; k < count; k++) {
    const assigned = slots[k - 1] || [];
    if (assigned.length > 0) {
      const quoted = assigned.map((f) => "«" + f + "»").join(", ");
      lines.push(`- Cảnh ${k}: nói đúng ${quoted} — không thêm ý mới.`);
    } else {
      lines.push(
        `- Cảnh ${k}: một câu ngắn mời người xem nhắn hỏi thêm; KHÔNG nêu đặc điểm mới.`,
      );
    }
  }
  if (count >= 2) {
    lines.push(
      `- Cảnh ${count} (cuối): CTA đặt hàng theo đúng kênh người bán nói (nếu có); không đọc số điện thoại.`,
    );
  }
  return lines;
}
