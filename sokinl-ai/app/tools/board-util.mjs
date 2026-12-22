// board-util.mjs — tiện ích chung cho hợp đồng bảng hình. KHUNG do Claude dựng; DSH điền thân hàm (task c20-util).
import { clipWords } from "./text-clip.mjs";

export const DANGLING_WORDS = ["và", "hay", "hoặc", "nhưng", "thì", "là", "của", "cho", "với", "để", "khi", "mà", "theo", "từ", "vào", "các", "những"];
export const GENERIC_TEXTS = ["chi tiết", "tổng quan", "nội dung", "giới thiệu", "đặc tính kỹ thuật", "thông tin thêm", "khởi tạo", "xử lý", "tóm tắt nhanh", "một ý cần hiểu", "đáng thử"];
/** Đứng trước «từ» thì thành danh từ ghép («động từ», «cụm từ»), không phải hư từ treo. */
const TU_COMPOUND = new Set(["động", "tính", "danh", "trạng", "đại", "giới", "liên", "mạo", "thán", "phó", "số", "lượng", "cụm", "một", "mỗi", "từng", "nhiều"]);
/** Khoá KHÔNG phải chữ hiển thị: polishDisplay bỏ qua. */
export const SKIP_KEYS = new Set(["at", "atB", "focus", "type", "id", "tone", "tagTone", "valueTone", "icon", "src", "logo", "side", "transition", "accent", "word", "dim", "opt", "suffix", "prefix"]);
export const WJ = "⁠"; // word joiner

const PUNCT_RE = /^["'“”‘’()\[\]{}.,;:!?…*]+|["'“”‘’()\[\]{}.,;:!?…*]+$/gu;

/** Tập từ có đọc trong lời. */
export function spokenTokens(text) {
  const out = new Set();
  const raw = String(text ?? "").normalize("NFC").toLowerCase();
  for (const part of raw.split(/\s+/)) {
    if (!part) continue;
    const w = part.replace(PUNCT_RE, "");
    if (!w) continue;
    out.add(w);
    for (const piece of w.split(/[-/–]/)) if (piece) out.add(piece);
    for (const num of w.match(/\d+(?:[.,]\d+)*/g) || []) out.add(num);
  }
  return out;
}

/** Chữ chung chung? */
export function isGenericText(s) {
  const t = String(s ?? "")
    .normalize("NFC")
    .toLowerCase()
    .trim()
    .replace(/[:.!?…\s]+$/u, "")
    .trim();
  if (GENERIC_TEXTS.includes(t)) return true;
  return /^(phần|bước|cách|lựa chọn|ý|option)\s*\d+$/.test(t);
}

/** Đánh bóng 1 chuỗi hiển thị. */
export function polishText(s, maxLen = 40) {
  const src = String(s ?? "").normalize("NFC").replace(/\s+/g, " ").trim();
  let out = clipWords(src, maxLen);
  const words = out.split(" ").filter(Boolean);
  const bare = (w) => String(w ?? "").toLowerCase().replace(/^["'“‘(]+|[.,;:]+$/gu, "").trim();
  const isDangling = (w, prev) => DANGLING_WORDS.includes(bare(w)) && !(bare(w) === "từ" && TU_COMPOUND.has(bare(prev)));
  while (words.length > 1 && isDangling(words[words.length - 1], words[words.length - 2])) words.pop();
  out = words.join(" ").replace(/[,;:]+$/u, "").trim();
  if (/\.$/u.test(out) && !/\.{2,}$/u.test(out)) out = out.replace(/\.$/u, "").trim();
  return out.replace(/([\p{L}\p{N}])-(?=[\p{L}\p{N}])/gu, `$1-${WJ}`);
}

function deepCopy(v) {
  if (Array.isArray(v)) return v.map(deepCopy);
  if (v && typeof v === "object") {
    const out = {};
    for (const [k, x] of Object.entries(v)) out[k] = deepCopy(x);
    return out;
  }
  return v;
}

/** Đánh bóng mọi chuỗi hiển thị trong 1 cảnh (đệ quy, trả bản sao). */
export function polishDisplay(node, maxLen = 40) {
  if (typeof node === "string") return polishText(node, maxLen);
  if (Array.isArray(node)) return node.map((v) => polishDisplay(v, maxLen));
  if (node && typeof node === "object") {
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      out[k] = SKIP_KEYS.has(k) ? deepCopy(v) : polishDisplay(v, maxLen);
    }
    return out;
  }
  return node;
}

/** Bỏ neo không có trong lời đọc (đệ quy, trả bản sao, ghi repairs). */
export function cleanAnchors(node, tokens, repairs = [], sid = "") {
  const norm = (v) =>
    String(v ?? "")
      .split("#")[0]
      .normalize("NFC")
      .toLowerCase()
      .replace(PUNCT_RE, "")
      .trim();
  const ok = (v) => {
    const w = norm(v);
    return !!w && tokens.has(w);
  };
  const rep = (w) => repairs.push(`${sid} bỏ neo "${w}" (không có trong lời)`);

  const walk = (n) => {
    if (Array.isArray(n)) return n.map(walk);
    if (!n || typeof n !== "object") return n;
    const out = {};
    for (const [k, v] of Object.entries(n)) {
      if (k === "at" || k === "atB" || k === "focus") {
        if (typeof v === "number") {
          out[k] = v;
          continue;
        }
        if (typeof v === "string") {
          if (ok(v)) out[k] = v;
          else rep(norm(v));
          continue;
        }
        if (Array.isArray(v)) {
          out[k] = v.map(walk);
          continue;
        }
        if (v && typeof v === "object") {
          if (Object.prototype.hasOwnProperty.call(v, "word")) {
            if (ok(v.word)) out[k] = walk(v);
            else rep(norm(v.word));
            continue;
          }
          if (k === "at") {
            const map = {};
            for (const [ck, cv] of Object.entries(v)) {
              if (typeof cv === "string") {
                if (ok(cv)) map[ck] = cv;
                else rep(norm(cv));
              } else {
                map[ck] = walk(cv);
              }
            }
            if (Object.keys(map).length === 0) rep("");
            else out[k] = map;
            continue;
          }
          out[k] = walk(v);
          continue;
        }
        out[k] = v;
        continue;
      }
      out[k] = walk(v);
    }
    return out;
  };

  return walk(node);
}

/** Từ neo của 1 chuỗi (từ đầu, chữ thường, bỏ dấu câu) nếu có trong tokens, không thì undefined. */
export function anchorFor(text, tokens) {
  const first = String(text ?? "").normalize("NFC").split(/\s+/).filter(Boolean)[0];
  if (!first) return undefined;
  const w = first.toLowerCase().replace(PUNCT_RE, "").trim();
  return w && tokens.has(w) ? w : undefined;
}

export { clipWords };
