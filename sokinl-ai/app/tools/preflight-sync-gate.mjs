// Preflight & Sync Gate: Code-level validation, word-rate check, text-overflow check,
// and audio-first duration synchronization to guarantee broadcast-grade video quality.

import { existsSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { countWords, truncateWords, cleanText, normalizeSpokenNumbers } from "./spoken-vietnamese.mjs";
import { clampArrangementBeats } from "./timing-fixes.mjs";

/**
 * Natural speaking rate for Vietnamese voiceover:
 * 2.5 to 3.0 words per second.
 */
export const MIN_WORDS_PER_SEC = 2.2;
export const NATURAL_WORDS_PER_SEC = 2.7;
export const MAX_WORDS_PER_SEC = 3.0;

/**
 * Fact-Preservation Gate helpers: pull every price / technical measurement out of the
 * user's original prompt so the draft can be checked against it later.
 */
const SPEC_UNIT_SRC = "mm\\/s|mm|cm|mg|ml|kg|gb|tb|hz|m|g|l|lít|w|%";
const SPEC_NUM_SRC = "\\d{1,3}(?:[.,]\\d{3})+|\\d+(?:[.,]\\d+)?";
const PRICE_UNIT_SRC = "k|nghìn|ngàn|triệu|tỷ|vnđ|đồng|đ";
const PRICE_WORD_UNIT_SRC = "nghìn|ngàn|triệu|tỷ|vnđ|đồng|đ";
const PRICE_UNITS = new Set(["k", "nghìn", "ngàn", "triệu", "tỷ", "vnđ", "đồng", "đ"]);
const SPEC_MEASURE_RE = new RegExp(`(?<![\\p{L}\\p{N}])(${SPEC_NUM_SRC})\\s*(${SPEC_UNIT_SRC})(?![\\p{L}\\p{N}])`, "giu");
// lowercase "k" is the Vietnamese price shorthand; uppercase K ("4K", "8K") is a resolution.
const SPEC_PRICE_K_RE = new RegExp(`(?<![\\p{L}\\p{N}])(${SPEC_NUM_SRC})\\s*k(?![\\p{L}\\p{N}])`, "gu");
const SPEC_PRICE_WORD_RE = new RegExp(`(?<![\\p{L}\\p{N}])(${SPEC_NUM_SRC})\\s*(${PRICE_WORD_UNIT_SRC})(?![\\p{L}\\p{N}])`, "giu");
// Display resolutions 4K / 8K: uppercase K only, captured as a measure spec.
const SPEC_RESOLUTION_RE = /(?<![\p{L}\p{N}])([48])\s*K(?![\p{L}\p{N}])/gu;

/** Price multiplier to VND base: "350k" and "350 nghìn" are both 350.000đ. */
function priceToVnd(value, unit) {
  switch (String(unit || "").toLowerCase()) {
    case "k":
    case "nghìn":
    case "ngàn":
      return Math.round(value * 1000);
    case "triệu":
      return Math.round(value * 1e6);
    case "tỷ":
      return Math.round(value * 1e9);
    default:
      return Math.round(value);
  }
}

/** "0.02" -> 0.02 ; "300.000" -> 300000 ; "15,7" -> 15.7 */
function parseSpecNumber(raw) {
  const str = String(raw);
  if (/^\d{1,3}(?:[.,]\d{3})+$/.test(str)) return Number(str.replace(/[.,]/g, ""));
  return Number(str.replace(",", "."));
}


/** True when a voiceover line carries a price / technical spec (word-rate gets +2 tolerance). */
export function hasSpecTokens(text = "") {
  const s = String(text);
  if (/\d/.test(s) && /(mm\/s|mm|cm|mg|ml|kg|\bk\b|đồng|vnđ|%|\bl\b|\bw\b|oát|mi-li-mét|xen-ti-mét|kilogam|gam|mét)/i.test(s)) return true;
  return /(oát|mi-li-mét|xen-ti-mét|kilogam|nghìn đồng|phần trăm)/i.test(s);
}

/**
 * Extract mandatory specs from the user prompt: prices ("350k", "300.000đ", "14 triệu")
 * and technical measurements ("65W", "300mm/s", "0.02mm", "1kg", "10cm", "5%", "16GB", "4K", "144Hz").
 * Bare counts ("3 cổng") are intentionally NOT mandatory.
 */
export function extractMandatorySpecs(prompt = "") {
  const text = String(prompt || "");
  const found = new Map();
  for (const re of [SPEC_PRICE_K_RE, SPEC_PRICE_WORD_RE]) {
    for (const m of text.matchAll(re)) {
      const raw = m[0].trim();
      const unit = (m[2] || "k").toLowerCase();
      const value = parseSpecNumber(m[1]);
      found.set(`price:${value}:${unit}`, { raw, value, unit, kind: "price", vnd: priceToVnd(value, unit) });
    }
  }
  for (const m of text.matchAll(SPEC_MEASURE_RE)) {
    const raw = m[0].trim();
    const unit = m[2].toLowerCase();
    found.set(`measure:${parseSpecNumber(m[1])}:${unit}`, { raw, value: parseSpecNumber(m[1]), unit, kind: "measure" });
  }
  for (const m of text.matchAll(SPEC_RESOLUTION_RE)) {
    const raw = m[0].trim();
    const value = parseSpecNumber(m[1]);
    found.set(`measure:${value}:k`, { raw, value, unit: "k", kind: "measure", resolution: true });
  }
  return [...found.values()];
}

const normalizeForMatch = (t) => String(t || "").toLowerCase().replace(/\s+/g, " ").trim();
function specMatchCandidates(spec) {
  const raw = normalizeForMatch(spec.raw);
  const comma = normalizeForMatch(spec.raw.replace(".", ","));
  const dot = normalizeForMatch(spec.raw.replace(",", "."));
  let spoken = "";
  try { spoken = normalizeForMatch(normalizeSpokenNumbers(spec.raw)); } catch {}
  return [...new Set([raw, comma, dot, spoken].filter(Boolean))];
}
function textHasSpec(spec, hay, hayTight) {
  if (specMatchCandidates(spec).some((c) => hay.includes(c) || hayTight.includes(c.replace(/\s+/g, "")))) return true;
  // Numeric fallback: "280k" also matches "280 nghìn đồng"; "14 triệu" -> "14.000.000".
  if (spec.kind === "price") {
    const value = String(spec.value).replace(/\.0+$/, "");
    return new RegExp(`(?:^|[^\\p{L}\\p{N}])${value}\\s*(?:k|nghìn|ngàn|triệu|tỷ|đ|vnđ|đồng)`, "iu").test(hay);
  }
  return false;
}

/* ---------- Spoken (word) numbers: "mười hai oát" = 12W, "chục triệu" = 10.000.000đ ---------- */
const SPOKEN_ONES = { "không": 0, "một": 1, "mốt": 1, "hai": 2, "ba": 3, "bốn": 4, "tư": 4, "năm": 5, "lăm": 5, "sáu": 6, "bảy": 7, "tám": 8, "chín": 9 };
const SPOKEN_SCALES = { "nghìn": 1e3, "ngàn": 1e3, "triệu": 1e6, "tỷ": 1e9 };
const SPOKEN_NUMBER_TOKENS = new Set([...Object.keys(SPOKEN_ONES), "mười", "mươi", "chục", "trăm", ...Object.keys(SPOKEN_SCALES)]);

function parseSpokenUnder1000(tokens) {
  let pending = null;
  let hundreds = 0;
  let tens = 0;
  for (const t of tokens) {
    if (t === "trăm") { hundreds = pending ?? 1; pending = null; }
    else if (t === "mười" || t === "mươi") { tens = pending ?? 1; pending = null; }
    else if (t === "chục") { tens = pending ?? 1; pending = null; }
    else if (SPOKEN_ONES[t] !== undefined) pending = SPOKEN_ONES[t];
  }
  return hundreds * 100 + tens * 10 + (pending ?? 0);
}

function parseSpokenInteger(tokens) {
  let total = 0;
  let group = [];
  for (const t of tokens) {
    if (SPOKEN_SCALES[t]) {
      total += (group.length ? parseSpokenUnder1000(group) : 1) * SPOKEN_SCALES[t];
      group = [];
    } else {
      group.push(t);
    }
  }
  if (group.length) total += parseSpokenUnder1000(group);
  return total;
}

function parseSpokenNumber(tokens) {
  const idx = tokens.indexOf("phẩy");
  if (idx < 0) return parseSpokenInteger(tokens);
  const intPart = parseSpokenInteger(tokens.slice(0, idx));
  const digits = tokens.slice(idx + 1).map((t) => SPOKEN_ONES[t]).filter((d) => d !== undefined).join("");
  return intPart + (digits ? Number(`0.${digits}`) : 0);
}

const SPOKEN_UNIT_ONE = {
  "mi-li-mét": "mm", "xen-ti-mét": "cm", "ki-lô-gam": "kg", "kilogam": "kg",
  "gam": "g", "mét": "m", "lít": "l", "oát": "w", "oắt": "w",
  "gi-ga-bai": "gb", "gigabyte": "gb", "tê-ra-bai": "tb", "terabyte": "tb",
  "héc": "hz", "mi-li-gam": "mg", "mi-li-lít": "ml", "ca": "k",
};
const SPOKEN_CURRENCY_UNITS = new Set(["đồng", "vnđ", "đ"]);

function matchSpokenUnit(tokens, i) {
  if (tokens[i] === "mi-li-mét" && tokens[i + 1] === "trên" && tokens[i + 2] === "giây") return { unit: "mm/s", len: 3, kind: "measure", word: "mi-li-mét trên giây" };
  if (tokens[i] === "phần" && tokens[i + 1] === "trăm") return { unit: "%", len: 2, kind: "measure", word: "phần trăm" };
  if (tokens[i] === "độ" && tokens[i + 1] === "c") return { unit: "độ c", len: 2, kind: "measure", word: "độ C" };
  const u = SPOKEN_UNIT_ONE[tokens[i]];
  if (u) return { unit: u, len: 1, kind: "measure", word: tokens[i] };
  if (SPOKEN_CURRENCY_UNITS.has(tokens[i])) return { unit: "đồng", len: 1, kind: "price", word: tokens[i] };
  return null;
}

const normalizeFabValue = (v) => String(Number(Number(v).toFixed(4)));
const normalizeFabUnit = (u) => String(u).toLowerCase().replace(/\s+/g, " ").trim();

/**
 * Find quantities written as Vietnamese words + a unit, e.g. "mười hai oát" (12W),
 * "chục triệu" (10.000.000đ), "năm phần trăm" (5%). A bare count ("hai câu") is skipped.
 */
export function findSpokenNumberSpecs(text = "") {
  const tokens = String(text || "")
    .toLowerCase()
    .replace(/[.,;:!?…"“”()]+/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ""))
    .filter(Boolean);
  const out = [];
  let i = 0;
  while (i < tokens.length) {
    if (!SPOKEN_NUMBER_TOKENS.has(tokens[i])) { i++; continue; }
    const run = [];
    let sawPhay = false;
    while (i < tokens.length) {
      const t = tokens[i];
      if (SPOKEN_NUMBER_TOKENS.has(t)) { run.push(t); i++; }
      else if (t === "phẩy" && !sawPhay) { sawPhay = true; run.push(t); i++; }
      else break;
    }
    if (!run.some((t) => SPOKEN_ONES[t] !== undefined || t === "chục" || SPOKEN_SCALES[t])) continue;
    const matched = matchSpokenUnit(tokens, i);
    const endsWithScale = SPOKEN_SCALES[run[run.length - 1]] !== undefined;
    let unit;
    let kind;
    let consumed = 0;
    if (matched) { unit = matched.unit; kind = matched.kind; consumed = matched.len; }
    else if (endsWithScale) { unit = "đồng"; kind = "price"; }
    else continue;
    const value = parseSpokenNumber(run);
    if (!Number.isFinite(value) || value <= 0) continue;
    i += consumed;
    const raw = matched ? `${run.join(" ")} ${matched.word}`.trim() : run.join(" ");
    out.push({ value, unit, kind, phrase: run.join(" "), raw });
  }
  return out;
}

const FABRICATION_PATTERNS = [
  { re: /gấp\s+(một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)\s+lần/iu, label: "gấp N lần" },
];
const FAB_NUMBER_RE = new RegExp(`(?<![\\p{L}\\p{N}])(\\d+(?:[.,]\\d+)?)\\s*(độ\\s*c|°c|%|mm\\/s|mm|cm|kg|mg|ml|gb|tb|hz|m|g|l|lít|w)(?![\\p{L}\\p{N}])`, "giu");
// Uppercase K is a display resolution ("4K"), not a price ("350k").
const FAB_RESOLUTION_RE = /(?<![\p{L}\p{N}])(\d{1,2})\s*K(?![\p{L}\p{N}])/gu;

function promptHasValue(promptNorm, value) {
  if (!promptNorm) return false;
  const num = String(value).replace(/\.0+$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^\\p{L}\\p{N}])${num}(?:[^\\p{L}\\p{N}]|$)`).test(promptNorm);
}

/** Detect numbers in the draft that never appeared in the user's prompt ("230 độ C", "mười hai oát"…). */
export function findFabricatedNumbers(payload, specs = [], opts = {}) {
  const scenes = Array.isArray(payload?.scenes) ? payload.scenes : [];
  const hay = scenes.map((sc) => sc.voiceover || sc.lines?.[0]?.text || sc.text || "").join(" ");
  const allowedMeasures = new Set(
    specs.filter((sp) => sp.kind !== "price").map((sp) => `${normalizeFabValue(sp.value)}:${normalizeFabUnit(sp.unit)}`),
  );
  const allowedPrices = new Set(
    specs.filter((sp) => sp.kind === "price").map((sp) => Math.round(sp.vnd ?? priceToVnd(sp.value, sp.unit))),
  );
  const promptNorm = normalizeForMatch(opts.prompt || "");
  const out = [];
  const push = (raw) => { if (raw && !out.includes(raw)) out.push(raw); };

  for (const p of FABRICATION_PATTERNS) {
    const m = hay.match(p.re);
    if (m) push(m[0]);
  }
  for (const m of hay.matchAll(FAB_NUMBER_RE)) {
    const value = parseSpecNumber(m[1]);
    const unit = normalizeFabUnit(m[2]);
    if (!allowedMeasures.has(`${normalizeFabValue(value)}:${unit}`)) push(m[0]);
  }
  for (const m of hay.matchAll(FAB_RESOLUTION_RE)) {
    const value = parseSpecNumber(m[1]);
    if (!allowedMeasures.has(`${normalizeFabValue(value)}:k`)) push(m[0]);
  }
  // Word-written numbers: the old digit matcher could not see "mười hai oát" or "chục triệu".
  for (const sp of findSpokenNumberSpecs(hay)) {
    const allowed = sp.kind === "price"
      ? allowedPrices.has(Math.round(sp.value))
      : allowedMeasures.has(`${normalizeFabValue(sp.value)}:${normalizeFabUnit(sp.unit)}`);
    if (allowed) continue;
    if (promptNorm && (promptNorm.includes(sp.phrase) || promptHasValue(promptNorm, sp.value))) continue;
    push(sp.raw);
  }
  return out;
}

/**
 * Banned generic intro cliches that ruin video retention.
 */
export const BANNED_HOOK_CLICHES = [
  /bạn có biết/i,
  /trong thời đại ngày nay/i,
  /hôm nay chúng ta sẽ tìm hiểu/i,
  /hôm nay chúng ta cùng/i,
  /chào mừng các bạn/i,
  /xin chào mọi người/i,
  /chào các bạn/i,
  /hôm nay mình xin/i,
  /trong video này/i,
];

/**
 * Measure duration of audio file in seconds.
 * Primary: ffprobe; Fallback: RIFF WAV header parsing.
 */
export function getAudioDuration(filePath) {
  if (!existsSync(filePath)) return 0;

  // Try ffprobe first
  try {
    const out = execFileSync("ffprobe", [
      "-v", "error",
      "-show_entries", "format=duration",
      "-of", "csv=p=0",
      filePath
    ], { encoding: "utf8" });
    const dur = Number(String(out).trim());
    if (Number.isFinite(dur) && dur > 0) return dur;
  } catch {}

  // Pure Node.js WAV header parser fallback
  try {
    const buf = readFileSync(filePath);
    if (buf.length >= 44 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WAVE") {
      let offset = 12;
      let byteRate = 0;
      let dataLen = 0;
      while (offset < buf.length - 8) {
        const chunkId = buf.toString("ascii", offset, offset + 4);
        const chunkSize = buf.readUInt32LE(offset + 4);
        if (chunkId === "fmt " && chunkSize >= 16) {
          byteRate = buf.readUInt32LE(offset + 16);
        } else if (chunkId === "data") {
          dataLen = chunkSize;
          break;
        }
        offset += 8 + chunkSize;
      }
      if (byteRate > 0 && dataLen > 0) {
        return dataLen / byteRate;
      }
    }
  } catch {}

  return 0;
}

const TRIM_DANGLING = new Set([
  "trong", "ở", "tại", "với", "cho", "về", "của", "khi", "nhờ", "và", "hoặc", "là", "các", "những",
  "để", "nhưng", "nên", "vì", "do", "bằng", "theo", "từ", "đến", "vào", "ra", "lên", "xuống",
  "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín", "mười", "mươi", "trăm", "nghìn",
  "triệu", "tỷ", "phẩy", "rất", "khá", "hơi", "đang", "sẽ",
]);

/** Trim to `limit` words, preferring a comma/clause boundary and never ending on a dangling word. */
export function smartTrim(text, limit) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  if (words.length <= limit) return words.join(" ");
  let cut = -1;
  for (let i = Math.min(limit, words.length - 1); i > 5; i--) {
    if (/[,;:]$/.test(words[i - 1])) { cut = i; break; }
  }
  if (cut < 0) cut = limit;
  while (cut > 5 && TRIM_DANGLING.has(words[cut - 1]?.toLowerCase())) cut--;
  return words.slice(0, Math.max(5, cut)).join(" ").replace(/[,;:]+$/, "").trim();
}

/**
 * 1. Word-rate Check (Kiểm soát tốc độ đọc)
 * Vietnamese voiceover needs 2.5–3 words/second.
 * For a scene with duration D (default 4s), words > Math.floor(D * 3.0) + 1 triggers violation.
 */
export function checkWordRate(scenes = [], options = {}) {
  const defaultSceneDuration = options.defaultSceneDuration || 4.0;
  const maxWps = options.maxWps || MAX_WORDS_PER_SEC;
  const violations = [];
  const adjustedScenes = [];

  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    const text = sc.voiceover || sc.lines?.[0]?.text || sc.text || "";
    const duration = Number(sc.duration) || defaultSceneDuration;
    // Count the SPOKEN projection too: "65W" is one written word but three spoken words
    // ("sáu mươi lăm oát"), "350k" five. A scene that only fits on paper would otherwise
    // pass the gate and get chopped later by cleanSpokenLine.
    const words = Math.max(countWords(text), countWords(normalizeSpokenNumbers(text)));
    const maxAllowed = Math.floor(duration * maxWps);
    // A sentence carrying a real price / spec may run 1–2 words longer (max 14) so the
    // number is not chopped off the tail; plain prose keeps the old tolerance.
    const specBonus = hasSpecTokens(text) ? 2 : 0;
    const limit = maxAllowed + (duration >= 4 ? 1 : 0) + (specBonus ? 2 : 0);

    const isExceeded = words > limit;
    const suggestedDuration = Math.max(duration, Math.ceil(words / NATURAL_WORDS_PER_SEC));

    if (isExceeded) {
      violations.push({
        index: i,
        id: sc.id || `s${String(i + 1).padStart(2, "0")}`,
        words,
        duration,
        maxAllowed,
        limit,
        excessWords: words - limit,
        suggestedDuration,
        text,
      });
    }

    // Auto-adjusted scene: trim at a clause boundary first, never blunt-cut a phrase tail.
    let adjustedVoiceover = text;
    if (options.autoShorten && isExceeded) {
      adjustedVoiceover = smartTrim(text, specBonus ? limit : maxAllowed);
    }

    adjustedScenes.push({
      ...sc,
      voiceover: adjustedVoiceover,
      duration: options.autoExtend ? suggestedDuration : duration,
      wordCount: countWords(adjustedVoiceover),
    });
  }

  return {
    ok: violations.length === 0,
    violations,
    adjustedScenes,
  };
}

/**
 * 2. Text Overflow Check (Kiểm tra chữ hiển thị trên màn hình)
 * on_screen_text must be punchy (<= 5–7 words, < 40 characters),
 * with valid Vietnamese diacritics and no code formatting.
 */
export function checkTextOverflow(scenes = [], options = {}) {
  const maxWords = options.maxWords || 7;
  const maxChars = options.maxChars || 40;
  const violations = [];
  const sanitizedScenes = [];

  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    let onScreen = String(sc.on_screen_text || sc.title || sc.lines?.[0]?.text || "").trim();
    const wordCount = countWords(onScreen);
    const charCount = onScreen.length;

    // Check Vietnamese tone marks integrity (detect malformed or decomposed unicode artifacts)
    const isMalformed = /\ufffd|\\u[0-9a-fA-F]{4}/.test(onScreen);
    const isExceeded = wordCount > maxWords || charCount > maxChars || isMalformed;

    if (isExceeded) {
      violations.push({
        index: i,
        id: sc.id || `s${String(i + 1).padStart(2, "0")}`,
        text: onScreen,
        words: wordCount,
        maxWords,
        chars: charCount,
        maxChars,
        isMalformed,
      });
    }

    // Sanitize on_screen_text
    let clean = cleanText(onScreen).replace(/["'`]/g, "").trim();
    if (countWords(clean) > maxWords) {
      clean = truncateWords(clean, maxWords);
    }
    if (clean.length > maxChars) {
      clean = clean.slice(0, maxChars - 1).trim();
      const lastSpace = clean.lastIndexOf(" ");
      if (lastSpace > 15) clean = clean.slice(0, lastSpace).trim();
    }
    clean = clean.normalize("NFC");

    sanitizedScenes.push({
      ...sc,
      on_screen_text: clean,
    });
  }

  return {
    ok: violations.length === 0,
    violations,
    sanitizedScenes,
  };
}

/**
 * 3. Validate Editorial Schema & Hook rules
 */
export function validateEditorialSchema(payload, opts = {}) {
  const errors = [];
  const warnings = [];

  if (!payload || typeof payload !== "object") {
    return { ok: false, errors: ["Dữ liệu kịch bản không phải là JSON object"], warnings };
  }

  // Check editorial_core
  const core = payload.editorial_core;
  if (!core || typeof core !== "object") {
    warnings.push("Thiếu phân tích editorial_core (target_audience, pain_or_curiosity, core_message)");
  } else {
    if (!core.target_audience) warnings.push("editorial_core thiếu target_audience");
    if (!core.pain_or_curiosity) warnings.push("editorial_core thiếu pain_or_curiosity");
    if (!core.core_message) warnings.push("editorial_core thiếu core_message");
  }

  // Check hook_selection
  const hook = payload.hook_selection;
  if (!hook || typeof hook !== "object") {
    warnings.push("Thiếu trường hook_selection");
  } else {
    if (!Array.isArray(hook.hook_candidates) || hook.hook_candidates.length < 3) {
      warnings.push("hook_candidates cần đủ 3 phương án hook cho 3 giây đầu");
    }
    const selected = String(hook.selected_hook || "").trim();
    if (!selected) {
      errors.push("Thiếu selected_hook cho cảnh mở đầu");
    } else {
      // Check banned cliches
      for (const re of BANNED_HOOK_CLICHES) {
        if (re.test(selected)) {
          errors.push(`Hook "${selected}" vi phạm quy tắc: cấm dùng mở đầu sáo rỗng (${re.source})`);
        }
      }
      if (countWords(selected) > 13) {
        errors.push(`selected_hook "${selected}" dài ${countWords(selected)} từ (vượt quá 12 từ cho 3 giây đầu)`);
      }
    }
  }

  // Check scenes
  if (!Array.isArray(payload.scenes) || payload.scenes.length < 3) {
    errors.push("Kịch bản cần ít nhất 3 phân cảnh");
  } else {
    payload.scenes.forEach((sc, i) => {
      const id = sc.id || `s${String(i + 1).padStart(2, "0")}`;
      const vo = sc.voiceover || sc.lines?.[0]?.text;
      const ost = sc.on_screen_text;

      if (!vo) errors.push(`Cảnh ${id} thiếu voiceover (lời đọc)`);
      if (!ost) warnings.push(`Cảnh ${id} thiếu on_screen_text (chữ màn hình)`);

      // Check if on_screen_text is a verbatim copy of voiceover
      if (vo && ost && vo.trim().toLowerCase() === ost.trim().toLowerCase() && countWords(vo) > 6) {
        warnings.push(`Cảnh ${id}: on_screen_text đang chép y nguyên voiceover (${countWords(ost)} từ), cần rút gọn thành từ khoá đắt giá`);
      }
    });

    // Check CTA on the last scene
    const lastScene = payload.scenes[payload.scenes.length - 1];
    const lastVo = (lastScene?.voiceover || lastScene?.lines?.[0]?.text || "").toLowerCase();
    const lastOst = (lastScene?.on_screen_text || "").toLowerCase();
    const combinedCta = `${lastVo} ${lastOst}`;
    if (payload.intent === "knowledge") {
      const salesCtaWords = ["mua ngay", "liên hệ", "đặt hàng", "giá chỉ", "gọi hotline", "mua ngay kẻo lỡ", "inbox", "nhắn tin để mua"];
      const foundSales = salesCtaWords.filter((w) => combinedCta.includes(w));
      if (foundSales.length > 0) {
        errors.push(`Video kiến thức vi phạm quy tắc CTA: cảnh cuối chứa từ bán hàng (${foundSales.join(", ")}). Cần dùng CTA lưu video hoặc theo dõi.`);
      }
    }
  }

  // Fact-Preservation Gate (only when the caller passes the original prompt / specs)
  const mandatorySpecs = Array.isArray(opts.mandatorySpecs)
    ? opts.mandatorySpecs
    : (opts.prompt ? extractMandatorySpecs(opts.prompt) : []);
  if (mandatorySpecs.length && Array.isArray(payload.scenes) && payload.scenes.length) {
    const hay = normalizeForMatch(payload.scenes.map((sc) => sc.voiceover || sc.lines?.[0]?.text || "").join(" "));
    const hayTight = hay.replace(/\s+/g, "");
    const missing = mandatorySpecs.filter((sp) => !textHasSpec(sp, hay, hayTight));
    const required = Math.ceil(mandatorySpecs.length * 0.75);
    if (mandatorySpecs.length - missing.length < required) {
      errors.push(`Thiếu thông số bắt buộc trong kịch bản: ${missing.map((m) => m.raw).join(", ")} (chỉ giữ ${mandatorySpecs.length - missing.length}/${mandatorySpecs.length}, cần >= 75%)`);
    }
    const fabricated = findFabricatedNumbers(payload, mandatorySpecs, { prompt: opts.prompt });
    if (fabricated.length) {
      errors.push(`Kịch bản tự bịa số liệu ngoài prompt gốc: "${fabricated.join('", "')}" — chỉ được dùng thông số người dùng đã cung cấp`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * 3b. scoreViralReadiness — Gate A+ (đề xuất V5 §4): chấm kịch bản theo 5 nhịp viral, thang 10.
 *
 *   1. Hook mồi (2đ)      — câu 1 đánh vào nỗi đau/sai lầm/con số, ≤ 12 từ, không sáo rỗng.
 *   2. Nguyên nhân (2đ)   — cảnh 2 giải thích TẠI SAO, có chi tiết cụ thể.
 *   3. Bằng chứng (2đ)    — có số liệu/đơn vị/quy đổi cảm được, không nói chung chung.
 *   4. Lợi ích (2đ)       — người xem được gì (tiền, thời gian, an tâm).
 *   5. Chốt hành động (2đ)— CTA rõ kênh/việc cần làm, không "liên hệ ngay" chung chung.
 *
 * Ngưỡng đạt: >= 8/10. Trả cả lý do trượt để lớp retry sửa đúng chỗ.
 */
export function scoreViralReadiness(payload, opts = {}) {
  const scenes = Array.isArray(payload?.scenes) ? payload.scenes : [];
  const spoken = (sc) => String(sc?.voiceover || sc?.lines?.[0]?.text || "").trim();
  const words = (t) => t.split(/\s+/).filter(Boolean).length;
  const beats = {};
  const reasons = [];
  const add = (key, label, pts, why) => {
    beats[key] = { label, points: pts, max: 2, ...(why ? { why } : {}) };
    if (why) reasons.push(`${label}: ${why}`);
  };

  const hook = spoken(scenes[0]);
  const hookWords = words(hook);
  const bait = VIRAL_HOOK_SIGNALS.some((re) => re.test(hook));
  const cliche = BANNED_HOOK_CLICHES.some((re) => re.test(hook));
  if (!hook) add("hook", "Hook mồi", 0, "cảnh 1 không có lời đọc");
  else if (hookWords > 12) add("hook", "Hook mồi", 0, `${hookWords} từ (> 12), người xem lướt trước khi hết câu`);
  else if (cliche) add("hook", "Hook mồi", 0, "mở đầu bằng câu sáo rỗng bị cấm");
  else if (!bait) add("hook", "Hook mồi", 1, "câu mở chưa có tín hiệu mồi (số/mất mát/đối lập/câu hỏi lựa chọn)");
  else add("hook", "Hook mồi", 2);

  const why = spoken(scenes[1]);
  const hasReason = /vì|do|nhờ|bởi|nguyên nhân|tại sao|là bởi|nên|vì thế/i.test(why) || /\d/.test(why);
  if (!why) add("why", "Nguyên nhân", 0, "thiếu cảnh giải thích");
  else if (!hasReason) add("why", "Nguyên nhân", 1, "cảnh 2 chưa nói TẠI SAO, chỉ nêu lại vấn đề");
  else add("why", "Nguyên nhân", 2);

  const specRe = /\d|triệu|nghìn|tỷ|phần trăm|%|lần|giờ|phút|kg|gam|w|v|mah|gb|km/i;
  const specHay = scenes.map(spoken).join(" ");
  const specCount = (specHay.match(new RegExp(specRe.source, "gi")) || []).length;
  if (specCount === 0) add("proof", "Bằng chứng", 0, "không có con số/đơn vị nào để tin");
  else if (specCount < 2) add("proof", "Bằng chứng", 1, "chỉ 1 chi tiết định lượng, chưa đủ làm bằng chứng");
  else add("proof", "Bằng chứng", 2);

  const benefitRe = /tiết kiệm|rẻ hơn|nhanh hơn|bền|an tâm|đỡ|nhẹ|gọn|sạch|thơm|ngon|lợi|tránh|không lo|yên tâm/i;
  const benefit = scenes.slice(2).map(spoken).some((t) => benefitRe.test(t));
  if (!benefit) add("payoff", "Lợi ích", 1, "chưa nói rõ người xem được gì");
  else add("payoff", "Lợi ích", 2);

  const last = spoken(scenes[scenes.length - 1]);
  const cta = /nhắn|gọi|đặt|lưu|theo dõi|bình luận|chia sẻ|inbox|để lại|comment|share|save/i.test(last);
  if (!last) add("cta", "Chốt hành động", 0, "cảnh cuối trống");
  else if (!cta) add("cta", "Chốt hành động", 0, "cảnh cuối không có lời kêu gọi");
  else if (/liên hệ ngay/i.test(last) && !/nhắn|gọi|đặt/i.test(last)) add("cta", "Chốt hành động", 1, "CTA chung chung, thiếu kênh cụ thể");
  else add("cta", "Chốt hành động", 2);

  const score = Object.values(beats).reduce((a, b) => a + b.points, 0);
  return {
    score,
    max: 10,
    ok: score >= (opts.threshold ?? 8),
    threshold: opts.threshold ?? 8,
    beats,
    reasons,
  };
}

/** Tín hiệu mồi cho hook — dùng riêng cho scoreViralReadiness (BANNED_HOOK_CLICHES khai báo ở §hook). */
const VIRAL_HOOK_SIGNALS = [/\d/, /mất|sai|đừng|tránh|hết|không còn|phí|tốn/i, /nhưng|mà|thay vì|so với|hay/i, /hay hơn|nào|gì|đâu|bao nhiêu/i];

/**
 * 4. Audio-first Sync (Đồng bộ thời lượng âm thanh thực tế)
 * Synchronize real audio durations generated by TTS into timeline-config.json and storyboard.json
 * to prevent audio clipping and out-of-sync playback.
 */
export function syncAudioDurations(projectDir, options = {}) {
  const dir = path.resolve(projectDir);
  const voDir = path.join(dir, "assets", "audio", "vo");
  const timelineCfgPath = path.join(dir, "data", "timeline-config.json");
  const storyboardPath = path.join(dir, "data", "storyboard.json");
  const scriptPath = path.join(dir, "data", "script.json");

  if (!existsSync(dir)) return { ok: false, error: "Thư mục project không tồn tại" };

  const audioDurations = {};
  let totalAudioDuration = 0;

  if (existsSync(voDir)) {
    const files = readdirSync(voDir).filter((f) => /\.(wav|mp3|m4a|aac)$/i.test(f) && !f.startsWith("_"));
    for (const f of files) {
      const sceneId = f.replace(/\.(wav|mp3|m4a|aac)$/i, "");
      const fullPath = path.join(voDir, f);
      const dur = getAudioDuration(fullPath);
      if (dur > 0) {
        audioDurations[sceneId] = dur;
        totalAudioDuration += dur;
      }
    }
  }

  let updatedTimeline = false;
  let updatedStoryboard = false;

  // 1. Update timeline-config.json
  if (existsSync(timelineCfgPath) && Object.keys(audioDurations).length > 0) {
    try {
      const tc = JSON.parse(readFileSync(timelineCfgPath, "utf8"));
      const currentDuration = Number(tc.duration) || 30;
      const minPadding = 0.5; // padding after each scene
      const sceneCount = Object.keys(audioDurations).length;
      const outroPadding = 2.5;

      // Two-way fit: the timeline must match the real scene durations, so it SHRINKS when the
      // generated script is shorter than the template runtime (no dead air at the end) and grows
      // when the voiceover needs more time.
      const syncedSceneDuration = totalAudioDuration + sceneCount * minPadding;
      const requiredDuration = Math.ceil(syncedSceneDuration + outroPadding);

      if (requiredDuration !== currentDuration) {
        tc.duration = requiredDuration;
        updatedTimeline = true;
        // The kit's music arrangement carries its own beat grid; shrink it with the timeline or
        // build-timeline dies on "anchor time … exceeds duration".
        clampArrangementBeats(dir, requiredDuration);
      }

      // Ensure anchors don't clip voice clips
      if (!tc.anchors) tc.anchors = {};
      let runningTime = 0;
      for (const [id, dur] of Object.entries(audioDurations)) {
        if (!tc.anchors[id]) tc.anchors[id] = {};
        runningTime += dur + minPadding;
      }

      // Keep music cues inside the new duration. The kit template ships kick ranges / drops /
      // outro in BEATS for the template runtime; when the draft script is shorter the timeline
      // shrinks and those beats would land past the end (build-timeline throws "anchor time …
      // exceeds duration"). Clamp them instead of failing the whole build.
      // BPM/beat0 phải đọc đúng nguồn mà build-timeline dùng (music-arrangement.json thắng cfg),
      // nếu không thì kẹp sai nhịp: hệ số 120 vs 100 làm beat 120 thành 60s trong khi duration 59,7s
      // (ca system-decode 05/11).
      let arrangementBpm = null;
      let arrangementBeat0 = null;
      try {
        const arr = JSON.parse(readFileSync(path.join(dir, "data", "music-arrangement.json"), "utf8"));
        arrangementBpm = Number(arr?.bpm) || null;
        arrangementBeat0 = Number.isFinite(Number(arr?.beat0)) ? Number(arr.beat0) : null;
      } catch { /* không có file thì thôi */ }
      const bpm = Number(arrangementBpm) || Number(tc.bpm) || 120;
      const beatLen = 60 / bpm;
      const beat0 = Number.isFinite(Number(arrangementBeat0)) ? Number(arrangementBeat0) : (Number(tc.beat0) || 0);
      const maxBeat = Math.max(0, Math.floor((tc.duration - 0.05 - beat0) / beatLen));
      if (Array.isArray(tc.kick)) {
        tc.kick = tc.kick
          .map((r) => (Array.isArray(r) ? [Math.min(r[0], maxBeat), Math.min(r[1], maxBeat)] : r))
          .filter((r) => Array.isArray(r) && r[1] > r[0]);
      }
      if (Array.isArray(tc.drops)) tc.drops = tc.drops.filter((n) => Number(n) >= 0 && Number(n) <= maxBeat);
      if (tc.outroBed != null && Number(tc.outroBed) > tc.duration) tc.outroBed = Math.max(0, tc.duration - 1);
      if (tc.fadeOut != null && Number(tc.fadeOut) > tc.duration) tc.fadeOut = Math.max(0, tc.duration - 0.5);

      // Scene/line anchors are absolute seconds authored for the template runtime. When the draft
      // script shrinks the video they land past the end and build-timeline used to die with
      // "anchor time 49.56 exceeds duration 49" (whiteboard-draw, 2026-11-05). Drop the ones that no
      // longer fit so the scheduler places those scenes/lines automatically.
      let droppedAnchors = 0;
      for (const a of Object.values(tc.anchors)) {
        if (!a || typeof a !== "object" || Array.isArray(a)) continue;
        if (Number.isFinite(a.scene) && a.scene > tc.duration - 0.02) { delete a.scene; droppedAnchors++; }
        if (Array.isArray(a.lines)) {
          a.lines = a.lines.map((t) => {
            if (Number.isFinite(t) && t > tc.duration - 0.02) { droppedAnchors++; return null; }
            return t;
          });
        }
      }
      if (droppedAnchors) console.warn(`[syncAudioDurations] bỏ ${droppedAnchors} mốc neo vượt duration ${tc.duration}s`);

      writeFileSync(timelineCfgPath, JSON.stringify(tc, null, 2) + "\n");
    } catch (err) {
      console.warn(`[syncAudioDurations] Không update được timeline-config.json: ${err.message}`);
    }
  }

  // 2. Update storyboard.json (set audioDuration, sceneDuration, and duration per scene)
  if (existsSync(storyboardPath) && Object.keys(audioDurations).length > 0) {
    try {
      const sb = JSON.parse(readFileSync(storyboardPath, "utf8"));
      if (Array.isArray(sb.scenes)) {
        sb.scenes.forEach((sc) => {
          const matchKey = audioDurations[sc.id] != null
            ? sc.id
            : Object.keys(audioDurations).find((k) => k.startsWith(sc.id) || sc.id.startsWith(k));
          if (matchKey && audioDurations[matchKey] != null) {
            const rawDur = audioDurations[matchKey];
            sc.audioDuration = Number(rawDur.toFixed(2));
            sc.sceneDuration = Number((rawDur + 0.5).toFixed(2));
            sc.duration = sc.sceneDuration;
            updatedStoryboard = true;
          }
        });
        writeFileSync(storyboardPath, JSON.stringify(sb, null, 2) + "\n");
      }
    } catch (err) {
      console.warn(`[syncAudioDurations] Không update được storyboard.json: ${err.message}`);
    }
  }

  return {
    ok: true,
    audioDurations,
    totalAudioDuration: Number(totalAudioDuration.toFixed(2)),
    updatedTimeline,
    updatedStoryboard,
  };
}

/**
 * 5. Retry Gate Orchestrator
 * Executes LLM call with up to 2 retries on validation errors.
 * On 2nd failure, activates deterministic fallback without blocking pipeline.
 */
export async function executeWithRetryGate(generatorFn, validatorFn, fallbackFn, { maxRetries = 2, log = console.log } = {}) {
  let attempt = 0;
  let lastError = "";

  while (attempt <= maxRetries) {
    try {
      const result = await generatorFn(lastError, attempt);
      const validation = validatorFn(result);
      if (validation.ok) {
        return { ok: true, data: result, retries: attempt, engine: "llm" };
      }

      // Collect validation feedback
      lastError = (validation.errors || []).concat(validation.warnings || []).join("; ");
      log(`[RetryGate] Lần thử ${attempt + 1}/${maxRetries + 1} vi phạm: ${lastError}. Đang retry...`);
    } catch (err) {
      lastError = err.message;
      log(`[RetryGate] Lần thử ${attempt + 1}/${maxRetries + 1} gặp lỗi gọi LLM: ${err.message}`);
    }
    attempt++;
  }

  // Exceeded retries -> use deterministic fallback
  log(`[RetryGate] Quá ${maxRetries} lần retry, kích hoạt fallback code an toàn để không treo hệ thống.`);
  const fallbackResult = fallbackFn(lastError);
  return { ok: true, data: fallbackResult, retries: attempt, engine: "fallback" };
}
