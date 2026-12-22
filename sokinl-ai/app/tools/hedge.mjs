// hedge.mjs — giữ "từ giới hạn" (khoảng, lên đến, tối đa…) của sự thật nguồn khi viết kịch bản.
// Khung do Claude viết 15/11/2026; DSH điền thân hàm. Bộ kiểm: tools/studio-ci/checks/check-hedge.mjs --only=unit
//
// Vì sao: duyệt nội dung trước dựng (content-review.mjs, lượt "phong-dai") chặn 5/14 job trong 36 h; ca Wi-Fi 7:
// nguồn "Wi-Fi 6 khoảng 9,6 Gbps, Wi-Fi 7 lên đến 46 Gbps" → kịch bản "Wi-Fi 7 chạm 46 Gbps, Wi-Fi 6 dừng ở 9,6 Gbps".
// Module này phát hiện TẤT ĐỊNH (không gọi LLM) con số có từ giới hạn trong nguồn mà kịch bản nhắc lại không kèm
// từ giới hạn nào → simple-draft coi là lỗi cứng và cho LLM viết lại ngay trong lúc viết nháp.
// Cố ý nới tay (thà bỏ sót còn hơn chặn oan): bộ duyệt nội dung vẫn là cổng cuối.

// Cụm từ giới hạn CHẤP NHẬN trong kịch bản (chữ thường, NFC). So khớp NGUYÊN TỪ: " khoảng " có, "khoảngg" không.
export const HEDGES = [
  "khoảng", "gần", "xấp xỉ", "chừng", "cỡ", "ước tính", "ước chừng",
  "lên đến", "lên tới", "đến", "tới", "tối đa", "tối thiểu", "ít nhất", "nhiều nhất", "trở lên", "trở xuống",
  "hơn", "trên", "dưới", "có lúc", "có khi", "có thể", "một số", "đôi khi",
];
// Cụm từ giới hạn tính trong SỰ THẬT NGUỒN: như HEDGES nhưng bỏ "đến", "tới" đứng một mình
// ("sạc tới 4,20V" không phải giới hạn; "lên đến", "lên tới" vẫn tính).
export const FACT_HEDGES = HEDGES.filter((x) => x !== "đến" && x !== "tới");
// Ký hiệu giới hạn: tính khi nằm trong 2 ký tự ngay trước con số ("~9,6", "≈ 46", "≤ 320").
export const HEDGE_SYMBOLS = ["~", "≈", "≤", "≥", "<", ">"];
// Nhóm nghĩa của từ giới hạn: kịch bản phải giữ từ CÙNG NHÓM với từ của nguồn (Claude thêm 15/11 sau dựng thật:
// bộ duyệt chặn "Wi-Fi 6 tối đa 9,6 Gbps" vì nguồn ghi "khoảng 9,6 Gbps" — "khoảng" ≠ "tối đa").
export const HEDGE_CLASS = {
  approx: { words: ["khoảng", "gần", "xấp xỉ", "chừng", "cỡ", "ước tính", "ước chừng"], symbols: ["~", "≈"] },
  upper: { words: ["lên đến", "lên tới", "đến", "tới", "tối đa", "nhiều nhất", "trở xuống", "dưới"], symbols: ["≤", "<"] },
  lower: { words: ["hơn", "trên", "ít nhất", "tối thiểu", "trở lên"], symbols: ["≥", ">"] },
  some: { words: ["có lúc", "có khi", "có thể", "một số", "đôi khi"], symbols: [] },
};
// Danh từ đếm: số nguyên nhỏ đứng trước các từ này là số đếm/thứ tự trong video, không cần nguồn ("3 cách", "2 lựa chọn").
export const COUNT_WORDS = ["bước", "cách", "lựa", "phần", "cảnh", "ý", "điều", "lý", "mẹo", "loại", "nhóm", "câu"];

// Khoá KHÔNG phải chữ người xem thấy (bỏ khi gom chữ trên bảng). suffix/prefix GIỮ (vd " Gbps").
export const UNIT_SKIP = new Set([
  "at", "atB", "focus", "type", "id", "tone", "tagTone", "valueTone", "icon", "src", "logo", "side",
  "transition", "accent", "word", "dim", "opt", "dec", "delay", "dur", "x", "y", "w", "h", "size", "color",
  "start", "end", "duration", "time", "t0", "t1", "index", "order", "layer", "z", "scale", "opacity", "rotate",
  // storyboard đã dựng (build-timeline) có thời lượng từng cảnh — không phải chữ người xem thấy; header lo riêng (xem textUnits)
  "audioDuration", "sceneDuration", "voiceStart", "voiceEnd", "startTime", "endTime", "offset", "gap", "header",
]);

/**
 * Chuẩn hoá chuỗi số để so: bỏ dấu chấm ngăn nghìn, dấu phẩy thập phân → ".".
 *   "9,6"→"9.6"  "9.6"→"9.6"  "1.000"→"1000"  "180.000"→"180000"  "1.000,5"→"1000.5"  "46"→"46"  "802.11"→"802.11"
 * Luật: nếu khớp /^\d{1,3}(\.\d{3})+(,\d+)?$/ thì "." là ngăn nghìn; còn lại "," là thập phân.
 */
export function normNum(raw) {
  const s = String(raw).trim();
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
    return s.replace(/\./g, "").replace(/,/g, ".");
  }
  return s.replace(/,/g, ".");
}

/**
 * Mọi con số trong text: [{ raw, num, unit, start, end }]
 *  - khớp regex \d+(?:[.,]\d+)* với cờ g; BỎ nếu ký tự ngay trước là chữ cái (vd "MP4", "H264").
 *  - BỎ số nguyên nhỏ (< 10, không thập phân) đứng sau một TÊN: token liền trước chứa "-" hoặc có chữ HOA
 *    ở vị trí khác ký tự đầu ("Wi-Fi 7", "iOS 9"). "Bước 2", "Sau 2 năm" thì GIỮ.
 *  - raw = chuỗi khớp; num = normNum(raw); start/end = vị trí trong text.
 *  - unit = phần còn lại của CÙNG token sau số (bỏ dấu "-–—/" ở đầu) nếu không rỗng, nếu rỗng thì token kế tiếp;
 *    viết thường, bỏ dấu câu cuối [,.;:!?)"'”]; nếu unit bắt đầu bằng chữ số hoặc rỗng → "".
 *    "46 Gbps," → "gbps" · "4,2V" → "v" · "4096-QAM" → "qam" · "300–500 chu kỳ" → 300:"" và 500:"chu" · "35%" → "%"
 */
export function numbersIn(text) {
  const s = String(text || "");
  const out = [];
  const re = /\d+(?:[.,]\d+)*/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    const raw = m[0];
    const prevChar = s[start - 1];
    if (prevChar && /\p{L}/u.test(prevChar)) continue;
    const small = !/[.,]/.test(raw) && Number(raw) < 10;
    const prevTok = s.slice(0, start).trimEnd().split(/\s+/).pop() || "";
    if (small && (prevTok.includes("-") || /\p{Lu}/u.test(prevTok.slice(1)))) continue;
    const rest = (s.slice(end).match(/^\S*/) || [""])[0].replace(/^[-–—/]+/, "");
    let unitTok = rest;
    if (unitTok === "") {
      unitTok = (s.slice(end).match(/^\s+(\S+)/) || [])[1] || "";
    }
    if (/^[-–—~\/]+$/.test(unitTok) || /^(tới|đến)$/.test(unitTok.toLowerCase())) {
      unitTok = "";
    }
    let unit = unitTok.toLowerCase().replace(/[,.;:!?)"'”]+$/, "");
    if (/^\d/.test(unit)) unit = "";
    out.push({ raw, num: normNum(raw), unit, start, end });
  }
  return out;
}

/**
 * true nếu chuỗi (đã lowercase NFC, bỏ dấu câu ,.;:!?()"'“”) chứa một cụm trong `list` như nguyên từ,
 * hoặc chứa một ký hiệu trong `symbols`. `list` mặc định HEDGES, `symbols` mặc định HEDGE_SYMBOLS.
 */
export function hasHedge(str, list = HEDGES, symbols = HEDGE_SYMBOLS) {
  const source = String(str);
  if (symbols.some((sym) => source.includes(sym))) return true;
  const s =
    " " +
    source
      .normalize("NFC")
      .toLowerCase()
      .replace(/[,.;:!?()"'“”]/g, " ")
      .replace(/\s+/g, " ")
      .trim() +
    " ";
  return list.some((p) => s.includes(" " + p + " "));
}

/**
 * Tên nhóm ("approx" | "upper" | "lower" | "some") của một từ/ký hiệu giới hạn theo HEDGE_CLASS; không thuộc nhóm nào → "".
 *   hedgeClass("khoảng") → "approx" · hedgeClass("lên đến") → "upper" · hedgeClass("≥") → "lower" · hedgeClass("xyz") → ""
 */
export function hedgeClass(h) {
  for (const [k, v] of Object.entries(HEDGE_CLASS)) {
    if (v.words.includes(h) || v.symbols.includes(h)) return k;
  }
  return "";
}

// Chuẩn hoá để so cụm nguyên từ: lowercase NFC, dấu câu → khoảng trắng, gộp trắng, bọc 1 dấu cách mỗi đầu.
function norm(s) {
  return (
    " " +
    String(s)
      .normalize("NFC")
      .toLowerCase()
      .replace(/[,.;:!?()"'“”]/g, " ")
      .replace(/\s+/g, " ")
      .trim() +
    " "
  );
}

/**
 * Con số CÓ từ giới hạn trong một câu sự thật: [{ raw, num, unit, hedge }] (số lấy từ numbersIn).
 *  - cửa sổ = đoạn TRƯỚC số, bắt đầu từ chỗ muộn nhất trong: đầu câu (sau dấu [.;!?] + khoảng trắng gần nhất),
 *    hoặc ngay sau con số đứng trước đó trong numbersIn (để "khoảng 80%, để ở 40°C" không gán "khoảng" cho 40);
 *  - có giới hạn khi cửa sổ chứa cụm FACT_HEDGES (dùng hasHedge(…, FACT_HEDGES)), hoặc 2 ký tự ngay trước số chứa ký hiệu;
 *  - hedge = cụm gần số nhất (vị trí kết thúc muộn nhất; trùng vị trí thì cụm DÀI hơn: "lên đến" thắng "đến"); ký hiệu thì chính nó.
 *  "Tốc độ tối đa của Wi-Fi 6 khoảng 9,6 Gbps, còn Wi-Fi 7 lên đến 46 Gbps." → 9.6 ("khoảng"), 46 ("lên đến")
 *  "Wi-Fi 7 ra mắt năm 2024." → []
 */
export function hedgedNumbers(factText) {
  const text = String(factText || "");
  const nums = numbersIn(text);
  const out = [];
  for (let i = 0; i < nums.length; i++) {
    const n = nums[i];
    if (text[n.start - 1] === "(") continue;
    const before = text.slice(0, n.start);
    const sentMatches = [...before.matchAll(/[.;!?]\s/g)];
    const sent = sentMatches.length ? sentMatches[sentMatches.length - 1] : null;
    const sentStart = sent ? sent.index + 2 : 0;
    const from = Math.max(sentStart, i > 0 ? nums[i - 1].end : 0);
    const win = norm(text.slice(from, n.start));
    const near = text.slice(Math.max(0, n.start - 2), n.start);
    let hedge = HEDGE_SYMBOLS.find((sym) => near.includes(sym));
    if (!hedge) {
      let best = "";
      let bestScore = -1;
      for (const p of FACT_HEDGES) {
        const idx = win.lastIndexOf(" " + p + " ");
        if (idx < 0) continue;
        const score = idx + p.length;
        if (score > bestScore || (score === bestScore && p.length > best.length)) {
          best = p;
          bestScore = score;
        }
      }
      hedge = best;
    }
    if (hedge) out.push({ raw: n.raw, num: n.num, unit: n.unit, hedge });
  }
  return out;
}

/**
 * Gom chữ người xem nghe/thấy thành các "đơn vị" để soát: string[] (đã trim, gộp khoảng trắng, không trùng, không rỗng).
 *  - script.title (nếu là chuỗi);
 *  - mỗi cảnh trong script.scenes (mảng hoặc object): voiceover, on_screen_text, title, text, caption, headline (nếu là chuỗi),
 *    và lines[].text;
 *  - bảng: scene.board của script và mọi scene của storyboard.scenes → đi đệ quy; với MỖI object thuần: nối các giá trị
 *    nguyên thuỷ (string|number) trực tiếp của nó có khoá KHÔNG thuộc UNIT_SKIP, theo thứ tự khoá, cách nhau 1 dấu cách
 *    → 1 đơn vị nếu có chữ số.  {label:"Tối đa", num:46, suffix:" Gbps", at:"chạm"} → "Tối đa 46 Gbps"
 *  - TIÊU ĐỀ BẢNG (Claude thêm 15/11 sau dựng thật: thanh "9,6 Gbps" nằm dưới tiêu đề "Thông lượng tối đa" bị báo oan):
 *    headerText(v) = v.header nếu là chuỗi, hoặc v.header.text nếu là chuỗi, ngược lại "".
 *    Khi đi vào object có headerText khác rỗng: add(headerText) thành 1 đơn vị riêng, KHÔNG đi đệ quy vào khoá "header",
 *    và mọi đơn vị con (của object đó và con cháu) có tiền tố `${tiêu đề} · `. Tiêu đề gần nhất thắng.
 *    Bảng của cảnh script chưa có header thì lấy on_screen_text của cảnh làm tiêu đề (studio dùng nó làm header).
 *    {header:{text:"Thông lượng tối đa"}, items:[{label:"Wi-Fi 6", num:9.6, suffix:" Gbps"}]}
 *      → "Thông lượng tối đa", "Thông lượng tối đa · Wi-Fi 6 9.6 Gbps"
 */
export function textUnits(script, storyboard = null) {
  const out = [];
  const add = (s) => {
    if (typeof s !== "string") return;
    const t = s.replace(/\s+/g, " ").trim();
    if (t && !out.includes(t)) out.push(t);
  };
  const headerText = (v) =>
    typeof v?.header === "string" ? v.header : typeof v?.header?.text === "string" ? v.header.text : "";
  const walk = (v, ctx = "") => {
    if (Array.isArray(v)) {
      for (const x of v) walk(x, ctx);
      return;
    }
    if (!v || typeof v !== "object") return;
    const h = headerText(v).replace(/\s+/g, " ").trim();
    if (h) {
      add(h);
      ctx = h;
    }
    const parts = Object.entries(v)
      .filter(([k, x]) => !UNIT_SKIP.has(k) && (typeof x === "string" || typeof x === "number"))
      .map(([, x]) => String(x));
    const s = parts.join(" ");
    if (/\d/.test(s)) add(ctx ? `${ctx} · ${s}` : s);
    for (const [k, x] of Object.entries(v)) {
      if (k !== "header" && x && typeof x === "object") walk(x, ctx);
    }
  };
  add(script?.title);
  const scenes = Array.isArray(script?.scenes)
    ? script.scenes
    : script?.scenes && typeof script.scenes === "object"
      ? Object.values(script.scenes)
      : [];
  for (const sc of scenes) {
    if (!sc || typeof sc !== "object") continue;
    for (const k of ["voiceover", "on_screen_text", "title", "text", "caption", "headline"]) add(sc[k]);
    if (Array.isArray(sc.lines)) {
      for (const l of sc.lines) add(l?.text);
    }
    if (sc.board)
      walk(
        sc.board,
        typeof sc.on_screen_text === "string" ? sc.on_screen_text.replace(/\s+/g, " ").trim() : "",
      );
  }
  if (Array.isArray(storyboard?.scenes)) {
    for (const sc of storyboard.scenes) walk(sc, "");
  }
  return out;
}

/**
 * Lỗi "bỏ từ giới hạn": string[] (không trùng theo num, tối đa 6 mục).
 * facts: [{ text }] (bỏ mục không có text). units: string[] (thường từ textUnits).
 * Với mỗi con số có giới hạn F (hedgedNumbers của từng fact) và mỗi số S trong mỗi đơn vị (numbersIn):
 *   cùng đại lượng khi F.num === S.num và (F.unit && S.unit ? F.unit === S.unit : số "lớn")
 *   (số "lớn" = có phần thập phân hoặc ≥ 10).
 *   Nếu cùng đại lượng mà cửa sổ quanh S KHÔNG có từ/ký hiệu CÙNG NHÓM với F.hedge → lỗi:
 *   c = hedgeClass(F.hedge); words = c ? HEDGE_CLASS[c].words : HEDGES; syms = c ? HEDGE_CLASS[c].symbols : HEDGE_SYMBOLS;
 *   "có giới hạn" = hasHedge(before, words, syms) || hasHedge(after, words, syms) || 2 ký tự trước S chứa ký hiệu trong syms.
 *   Cửa sổ của S = tối đa 12 token trước + 4 token sau (token sau tính cả token chứa số), trong cùng câu
 *   (dừng ở [.;!?] + khoảng trắng), cộng 2 ký tự ngay trước số (ký hiệu).
 * Mẫu chữ lỗi (giữ đúng các phần trong ngoặc kép, raw và câu lấy từ NGUỒN, câu nguồn cắt ≤ 120 ký tự):
 *   giữ từ giới hạn "lên đến" khi nói 46 (nguồn: "Tốc độ lý thuyết tối đa của Wi-Fi 6 khoảng 9,6 Gbps, còn Wi-Fi 7 lên đến 46 Gbps.")
 */
export function hedgeProblems(facts, units) {
  const out = [];
  const seen = new Set();
  const fs = Array.isArray(facts) ? facts : [];
  const us = Array.isArray(units) ? units : [];
  for (const f of fs) {
    if (!f || typeof f.text !== "string" || f.text.length === 0) continue;
    for (const F of hedgedNumbers(f.text)) {
      const c = hedgeClass(F.hedge);
      const words = c ? HEDGE_CLASS[c].words : HEDGES;
      const syms = c ? HEDGE_CLASS[c].symbols : HEDGE_SYMBOLS;
      if (seen.has(F.num)) continue;
      const big = F.num.includes(".") || Number(F.num) >= 10;
      let hit = false;
      for (const u of us) {
        for (const S of numbersIn(u)) {
          const same = F.num === S.num && (F.unit && S.unit ? F.unit === S.unit : big);
          if (!same) continue;
          const head = u.slice(0, S.start);
          const sent = [...head.matchAll(/[.;!?]\s/g)];
          const a = sent.length ? sent[sent.length - 1].index + 2 : 0;
          const stop = /[.;!?](\s|$)/.exec(u.slice(S.end));
          const b = stop ? S.end + stop.index : u.length;
          const before = head.slice(a).trim().split(/\s+/).slice(-12).join(" ");
          const after = u.slice(S.start, b).trim().split(/\s+/).slice(0, 4).join(" ");
          const sym = u.slice(Math.max(0, S.start - 2), S.start);
          if (hasHedge(before, words, syms) || hasHedge(after, words, syms) || syms.some((x) => sym.includes(x))) continue;
          out.push(`giữ từ giới hạn "${F.hedge}" khi nói ${F.raw} (nguồn: "${f.text.trim().slice(0, 120)}")`);
          seen.add(F.num);
          hit = true;
          break;
        }
        if (hit) break;
      }
      if (out.length >= 6) return out;
    }
  }
  return out;
}

/**
 * Con số TỰ THÊM (không có trong sự thật nguồn lẫn câu người dùng): string[] (không trùng theo num+unit, tối đa 6 mục).
 * Claude thêm 15/11 sau dựng thật: đề "pin chai sau vài năm" → kịch bản "Vì sao pin chai sau 2 năm", bộ duyệt chặn.
 * facts: [{ text }]; sourceText: chuỗi câu người dùng (+ thông tin sản phẩm nếu có); units: string[] (từ textUnits).
 *  - SRC = mọi số của numbersIn(text) trên từng fact.text và trên sourceText.
 *  - Với mỗi số S trong numbersIn(u) của mọi đơn vị u:
 *      BỎ QUA nếu số nguyên nhỏ (< 10, không thập phân) và (S.unit === "" hoặc COUNT_WORDS chứa S.unit);
 *      BỎ QUA nếu S.raw có ≥ 8 chữ số (số điện thoại, mã);
 *      có nguồn khi có N trong SRC: N.num === S.num && (!S.unit || !N.unit || N.unit === S.unit);
 *      không có nguồn → lỗi.
 *  - Không có fact nào (facts rỗng/không có text) → [] (video không có tìm hiểu: luật khác lo).
 * Mẫu chữ lỗi: con số "2 năm" không có trong sự thật nguồn hay câu người dùng: bỏ, hoặc chỉ dùng số có nguồn
 *   (phần trong ngoặc kép = S.raw + (S.unit ? " " + S.unit : "")).
 */
export function unsourcedNumbers(facts, sourceText, units) {
  const fs = (Array.isArray(facts) ? facts : []).filter((f) => f && typeof f.text === "string" && f.text !== "");
  if (fs.length === 0) return [];
  const SRC = numbersIn(String(sourceText || "")).concat(...fs.map((f) => numbersIn(f.text)));
  const out = [];
  const seen = new Set();
  for (const u of Array.isArray(units) ? units : []) {
    for (const S of numbersIn(u)) {
      const small = !S.num.includes(".") && Number(S.num) < 10;
      if (small && (S.unit === "" || COUNT_WORDS.includes(S.unit))) continue;
      if ((S.raw.match(/\d/g) || []).length >= 8) continue;
      const ok = SRC.some((N) => N.num === S.num && (!S.unit || !N.unit || N.unit === S.unit));
      if (ok) continue;
      const key = S.num;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(`con số "${S.raw}${S.unit ? " " + S.unit : ""}" không có trong sự thật nguồn hay câu người dùng: bỏ, hoặc chỉ dùng số có nguồn`);
      if (out.length >= 6) return out;
    }
  }
  return out;
}

// Số tiền khi KHÔNG có sự thật nguồn (chỉ huy tiep31 21/12/2026): mẫu option-compare đề «không bịa số tiền»
// vẫn ra «vốn 10–30 triệu». unsourcedNumbers bỏ qua khi facts rỗng → số tiền không có trong đề/nguồn = bịa.
export const MONEY_UNITS = ["triệu", "tỷ", "tỉ", "nghìn", "ngàn", "đồng", "đ", "k", "₫", "usd", "$", "vnđ", "vnd"];
export function unsourcedMoney(sourceText, units) {
  const SRC = numbersIn(String(sourceText || ""));
  const out = []; const seen = new Set();
  for (const u of Array.isArray(units) ? units : []) {
    for (const S of numbersIn(u)) {
      if (!MONEY_UNITS.includes(String(S.unit).toLowerCase())) continue;
      if (SRC.some((N) => N.num === S.num)) continue;
      if (seen.has(S.num)) continue;
      seen.add(S.num);
      out.push(`số tiền "${S.raw} ${S.unit}" không có nguồn và không có trong câu người dùng: bỏ, không bịa số tiền`);
      if (out.length >= 6) return out;
    }
  }
  return out;
}

// ---------------------------------------------------------------- từ phóng rộng (Claude thêm 15/11, anh duyệt "Làm luôn")
// Dựng thật 15/11 11:30 "pin chai": nguồn "các thiết bị như smartphone, máy tính bảng hay laptop" → kịch bản
// "Pin chai là chuyện của mọi máy", "Pin chai có mặt khắp nơi" → bộ duyệt chặn (phóng đại). Bắt TẤT ĐỊNH lúc viết nháp.
// Cố ý KHÔNG có "luôn" đứng một mình ("sạc luôn" = sạc ngay) và "đầu tiên" ("Đầu tiên, mở cài đặt" = bước 1).
export const OVERCLAIM = [
  "mọi", "tất cả", "khắp nơi", "ai cũng", "nào cũng", "luôn luôn", "không bao giờ", "duy nhất", "kỷ lục",
  "tốt nhất", "nổi tiếng nhất", "nhất thế giới", "vô địch", "suốt đời", "mãi mãi", "vĩnh viễn", "hoàn toàn",
  "chắc chắn", "bất kỳ", "một mình",
];
// Cụm KHÔNG tính: từ phóng rộng mà token NGAY SAU nó nằm trong danh sách ("mọi người" là lời gọi khán giả).
export const OVERCLAIM_EXEMPT_AFTER = { "mọi": ["người"] };
// Có từ phủ định NGAY TRƯỚC thì không tính ("không hoàn toàn", "chưa chắc chắn").
export const NEGATORS = ["không", "chưa", "chẳng"];

/**
 * Từ phóng rộng TỰ THÊM: string[] (không trùng theo từ, tối đa 6 mục).
 * facts: [{ text }]; sourceText: câu người dùng (+ thông tin sản phẩm); units: string[] (từ textUnits).
 *  - fs = facts có text chuỗi khác rỗng; fs rỗng → [] (như unsourcedNumbers).
 *  - SRC = norm(nối mọi fact.text + " " + sourceText)   (norm như trong file: lowercase NFC, dấu câu → khoảng trắng, bọc " ")
 *  - với mỗi w trong OVERCLAIM: nếu SRC.includes(" " + w + " ") → bỏ qua (nguồn/đề đã nói thì được dùng).
 *  - với mỗi u: toks = norm(u).trim().split(" "); wt = w.split(" ");
 *      tìm mọi vị trí i mà toks[i..i+wt.length-1] khớp wt;
 *      bỏ qua vị trí nếu toks[i-1] thuộc NEGATORS, hoặc toks[i+wt.length] thuộc OVERCLAIM_EXEMPT_AFTER[w];
 *      còn vị trí nào → lỗi cho w (1 lỗi mỗi từ dù gặp nhiều lần/nhiều đơn vị).
 * Mẫu chữ lỗi: từ phóng rộng "mọi" không có trong sự thật nguồn hay câu người dùng: viết đúng phạm vi nguồn (vd "nhiều", "các … như …")
 */
export function overclaimProblems(facts, sourceText, units) {
  const fs = (Array.isArray(facts) ? facts : []).filter((f) => f && typeof f.text === "string" && f.text !== "");
  if (!fs.length) return [];
  const SRC = norm(fs.map((f) => f.text).join(" ") + " " + String(sourceText || ""));
  const out = [];
  for (const w of OVERCLAIM) {
    if (SRC.includes(" " + w + " ")) continue;
    const wt = w.split(" ");
    let hit = false;
    for (const u of Array.isArray(units) ? units : []) {
      const toks = norm(u).trim().split(" ");
      for (let i = 0; i <= toks.length - wt.length; i++) {
        if (
          wt.every((x, k) => toks[i + k] === x) &&
          !NEGATORS.includes(toks[i - 1]) &&
          !(OVERCLAIM_EXEMPT_AFTER[w] || []).includes(toks[i + wt.length])
        ) {
          hit = true;
          break;
        }
      }
      if (hit) break;
    }
    if (hit) {
      out.push(
        `từ phóng rộng "${w}" không có trong sự thật nguồn hay câu người dùng: viết đúng phạm vi nguồn (vd "nhiều", "các … như …")`
      );
      if (out.length >= 6) return out;
    }
  }
  return out;
}

/**
 * Lỗi máy soát THEO CẢNH (Claude thêm 15/11): [{ id, problems }] chỉ cho cảnh có lỗi, theo thứ tự cảnh, id = String(sc.id).
 * Bản pin cuối 15/11 12:31 còn "Xuống 2,7V…" không nguồn mà bộ duyệt bỏ sót → lượt sửa khoanh vùng cần biết cảnh nào máy bắt.
 *  - facts không có mục text chuỗi khác rỗng → [].
 *  - Với mỗi cảnh sc trong (mảng scenes hoặc []): units = textUnits({ scenes: [sc] });
 *    problems = [...hedgeProblems(facts, units), ...unsourcedNumbers(facts, sourceText, units), ...overclaimProblems(facts, sourceText, units)];
 *    problems khác rỗng → push { id: String(sc.id), problems }.
 */
export function sceneProblems(facts, sourceText, scenes) {
  const fs = (Array.isArray(facts) ? facts : []).filter((f) => f && typeof f.text === "string" && f.text !== "");
  if (fs.length === 0) return [];
  const out = [];
  for (const sc of Array.isArray(scenes) ? scenes : []) {
    if (!sc || typeof sc !== "object") continue;
    const units = textUnits({ scenes: [sc] });
    const problems = [
      ...hedgeProblems(facts, units),
      ...unsourcedNumbers(facts, sourceText, units),
      ...overclaimProblems(facts, sourceText, units),
    ];
    if (problems.length > 0) out.push({ id: String(sc.id), problems });
  }
  return out;
}
