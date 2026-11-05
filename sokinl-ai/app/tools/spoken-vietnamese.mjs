// Spoken Vietnamese text normalizer for TTS (VieNeu) and script editing.
// Converts numbers, currency, phone numbers, units, and decimals to natural spoken Vietnamese words.

const DIGITS = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];

export function readGroup(n) {
  const h = Math.floor(n / 100);
  const t = Math.floor((n % 100) / 10);
  const u = n % 10;
  let res = "";
  if (h > 0) res += DIGITS[h] + " trăm ";
  if (t > 1) {
    res += DIGITS[t] + " mươi ";
    if (u === 1) res += "mốt";
    else if (u === 5) res += "lăm";
    else if (u > 0) res += DIGITS[u];
  } else if (t === 1) {
    res += "mười ";
    if (u === 5) res += "lăm";
    else if (u > 0) res += DIGITS[u];
  } else if (u > 0) {
    if (h > 0) res += "lẻ " + DIGITS[u];
    else res += DIGITS[u];
  }
  return res.trim();
}

export function readNumber(num) {
  const val = Number(num);
  if (!Number.isFinite(val) || isNaN(val)) return String(num || "");
  if (val === 0) return "không";
  const scales = ["", "nghìn", "triệu", "tỷ", "nghìn tỷ"];
  let s = "";
  let n = Math.floor(Math.abs(val));
  let idx = 0;
  while (n > 0 && idx < scales.length) {
    const rem = n % 1000;
    if (rem > 0) {
      const g = readGroup(rem);
      s = g + (scales[idx] ? " " + scales[idx] : "") + (s ? " " + s : "");
    }
    n = Math.floor(n / 1000);
    idx++;
  }
  return s.trim();
}

export function countWords(s) {
  return String(s || "").trim().split(/\s+/).filter(Boolean).length;
}

export function cleanText(s) {
  return String(s || "").replace(/\s+/g, " ").trim();
}

export function truncateWords(s, max = 12) {
  const words = String(s || "").trim().split(/\s+/).filter(Boolean);
  if (words.length <= max) return words.join(" ");
  return words.slice(0, max).join(" ");
}

/**
 * Units that must be spelled out for TTS. Longest alternatives FIRST so "mm/s"
 * wins over "mm"/"m" and "kg" wins over "g".
 */
const UNIT_SPOKEN = {
  "mm/s": "mi-li-mét trên giây",
  mm: "mi-li-mét",
  cm: "xen-ti-mét",
  mg: "miligram",
  ml: "mililit",
  kg: "kilogam",
  m: "mét",
  g: "gam",
  lít: "lít",
  l: "lít",
  w: "oát",
  // Memory / display / frequency units: "16GB" -> "mười sáu gi-ga-bai".
  gb: "gi-ga-bai",
  tb: "tê-ra-bai",
  hz: "héc",
  // Spoken currency scales: "14 triệu" -> "mười bốn triệu" (TTS reads the number).
  nghìn: "nghìn",
  ngàn: "ngàn",
  triệu: "triệu",
  tỷ: "tỷ",
};
const UNIT_SRC = "mm\\/s|mm|cm|mg|ml|kg|gb|tb|hz|lít|l|m|g|w|nghìn|ngàn|triệu|tỷ";
const unitSpoken = (u) => UNIT_SPOKEN[String(u).toLowerCase()] || String(u).toLowerCase();
// Decimal digits are read one by one so 0.02 is "không phẩy không hai", not "không phẩy hai".
const readDecimalDigits = (digits) => String(digits).split("").map((c) => DIGITS[+c] ?? c).join(" ");

/**
 * Từ viết tắt / tên công nghệ đọc theo khẩu ngữ người Việt. Phải chạy TRƯỚC các luật số để
 * "4K" không bị luật giá "k" bắt, và để "Wi-Fi"/"AI" không bị đọc rời từng ký tự.
 */
const ACRONYMS = [
  [/\bwi[\s-]?fi\b/gi, "oai phai"],
  [/\bAI\b/g, "ây ai"],
  [/\bRAM\b/gi, "ram"],
  [/\bsale\b/gi, "sêu"],
  [/(?<![\p{L}\p{N}])([48])\s*K(?![\p{L}\p{N}])/gu, (m, n) => `${n === "4" ? "bốn" : "tám"} ka`],
];

export function normalizeSpokenNumbers(text) {
  let s = String(text || "");

  // 0. Viết tắt / độ phân giải: "Wi-Fi" -> "oai phai", "AI" -> "ây ai", "4K" -> "bốn ka"
  for (const [re, to] of ACRONYMS) s = s.replace(re, to);

  // 1. Phone numbers: 10-11 digits e.g. 0933.522.175, 0933 522 175, 0933522175
  s = s.replace(/(\b0\d{2,3})[.\s]?(\d{3})[.\s]?(\d{3,4})\b/g, (_, p1, p2, p3) => {
    const r1 = p1.split("").map((c) => DIGITS[+c] || c).join(" ");
    const r2 = p2.split("").map((c) => DIGITS[+c] || c).join(" ");
    const r3 = p3.split("").map((c) => DIGITS[+c] || c).join(" ");
    return `${r1}, ${r2}, ${r3}`;
  });

  // 2. Percentages: 100% -> một trăm phần trăm
  s = s.replace(/(\d+)\s*%/g, (_, n) => `${readNumber(+n)} phần trăm`);

  // 3. Price with per unit: e.g. 300.000đ/lít, 300.000 đồng/lít, 300.000/lít
  s = s.replace(/(\d{1,3}(?:[.,]\d{3})+|\d+)\s*(?:đ|vnđ|đồng)?\s*\/\s*(lít|chai|hộp|gói|kg|sản phẩm|cái|chiếc)/gi, (_, n, u) => {
    const rawNum = n.replace(/[.,]/g, "");
    return `${readNumber(+rawNum)} đồng một ${u.toLowerCase()}`;
  });

  // 4. Price in K: e.g. 300k, 50k (lowercase k only — "4K"/"8K" is a resolution, not a price)
  s = s.replace(/(?<![\p{L}\p{N}])(\d+)\s*k\b/gu, (_, n) => `${readNumber(+n)} nghìn đồng`);

  // 4b. Display resolution 4K / 8K đã xử lý ở bước 0 (đọc "bốn ka" / "tám ka").

  // 5. Currency with unit: e.g. 300.000đ, 300.000 vnđ, 300.000 đồng
  s = s.replace(/(\d{1,3}(?:[.,]\d{3})+|\d+)\s*(?:đ|vnđ|đồng)\b/gi, (_, n) => {
    const rawNum = n.replace(/[.,]/g, "");
    return `${readNumber(+rawNum)} đồng`;
  });

  // 6. Decimals WITH a unit: 0.02mm -> không phẩy không hai mi-li-mét (must run before
  //    the single-unit pass, and must swallow the whole decimal so no digit is left behind).
  s = s.replace(
    new RegExp(`(?<![\\p{L}\\p{N}])(\\d+)[.,](\\d{1,2})\\s*(${UNIT_SRC})(?![\\p{L}\\p{N}])`, "giu"),
    (_, n1, n2, u) => `${readNumber(+n1)} phẩy ${readDecimalDigits(n2)} ${unitSpoken(u)}`,
  );

  // 7. Standalone large numbers: 300.000, 1.000.000
  s = s.replace(/(?<![\p{L}\p{N}])(\d{1,3}(?:[.,]\d{3})+)(?![\p{L}\p{N}])/gu, (_, n) => readNumber(+(n.replace(/[.,]/g, ""))));

  // 8. Numbers with a unit: 500g, 2 lít, 50kg, 65W, 300mm/s, 10cm, 2m
  s = s.replace(
    new RegExp(`(?<![\\p{L}\\p{N}])(\\d+)\\s*(${UNIT_SRC})(?![\\p{L}\\p{N}])`, "giu"),
    (_, n, u) => `${readNumber(+n)} ${unitSpoken(u)}`,
  );

  // 9. Remaining decimals without a unit: 3,5 -> ba phẩy năm
  s = s.replace(/(?<![\p{L}\p{N}])(\d+)[.,](\d{1,2})(?![\p{L}\p{N}])/gu, (_, n1, n2) => `${readNumber(+n1)} phẩy ${readDecimalDigits(n2)}`);

  // Clean double spaces
  return s.replace(/\s+/g, " ").trim();
}
