// board-tech.mjs — chuẩn hoá bảng hình kit tech. KHUNG do Claude dựng; DSH điền (task c20-tech).
import { spokenTokens, isGenericText, polishText, polishDisplay, cleanAnchors, anchorFor, clipWords } from "./board-util.mjs";

export const TECH_MID_TYPES = ["flow", "compare", "bars", "stat", "tree", "stack", "segments", "code"];

// Trần chữ của bảng dự phòng, bằng trần polishDisplay ở normalizeTechBoard.
const FALLBACK_MAX = 40;
const SPLIT_BEFORE = new Set(["để", "là", "vì", "khi", "nếu", "thì", "nên", "mà", "nhưng", "với", "cho", "trong", "bằng"]);
const VIEW_KEYS = ["label", "title", "text", "name"];
const NUM_UNIT_RE = /(\d+(?:[.,]\d+)?)\s*(Gbps|Mbps|MHz|GHz|GB|TB|MB|%|năm|tháng|ngày|giờ|phút|lần|triệu|tỷ|nghìn|W|mAh)(?=$|[\s,.;:!?)])/i;

const str = (v) => (typeof v === "string" ? v.trim() : "");
const wordsOf = (s) => String(s ?? "").trim().split(/\s+/).filter(Boolean);
const asArray = (v) => (Array.isArray(v) ? v : []);

/** Số có đọc trong lời? */
function numSpoken(v, tokens) {
  const n = Number(String(v ?? "").replace(",", "."));
  if (!Number.isFinite(n)) return false;
  const forms = [String(n), String(n).replace(".", ","), n.toLocaleString("vi-VN")];
  return forms.some((f) => tokens.has(f));
}

/** Mục con có chữ hiển thị chung chung? */
function genericItem(it) {
  if (!it || typeof it !== "object" || Array.isArray(it)) return false;
  for (const k of VIEW_KEYS) {
    if (Object.prototype.hasOwnProperty.call(it, k) && isGenericText(it[k])) return true;
  }
  return false;
}

/** Bản sao đã bỏ mục con chung chung (đệ quy). */
function cleanItem(node) {
  if (Array.isArray(node)) return node.map(cleanItem);
  if (!node || typeof node !== "object") return node;
  const out = {};
  for (const [k, v] of Object.entries(node)) {
    if (Array.isArray(v)) {
      out[k] = v
        .filter((x) => !(x && typeof x === "object" && !Array.isArray(x) && genericItem(x)))
        .map(cleanItem);
    } else if (v && typeof v === "object") {
      if (genericItem(v)) continue;
      out[k] = cleanItem(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

function cleanBoard(board) {
  const out = cleanItem(board);
  if (typeof out.title === "string" && isGenericText(out.title)) delete out.title;
  return out;
}

/** Tách vế lời đọc: dấu câu trước, rồi từ nối. */
function splitClauses(text) {
  const out = [];
  for (const raw of String(text ?? "").split(/[,.;:!?…]+/)) {
    for (const piece of raw.split(/\s+(?:còn|nhưng|rồi|sau đó)\s+/i)) {
      let t = piece.trim().replace(/^(còn|nhưng|và|mà)\s+/i, "").trim();
      if (wordsOf(t).length >= 2) out.push(t);
    }
  }
  return out;
}

/** Board LLM của 1 cảnh giữa có dùng được không. */
export function techMidValid(board, tokens) {
  if (!board || typeof board !== "object" || Array.isArray(board)) return null;
  const type = board.type;
  if (!TECH_MID_TYPES.includes(type)) return null;
  const out = cleanBoard(board);

  if (type === "flow") {
    const steps = asArray(out.steps).filter((s) => s && typeof s === "object" && str(s.label) && !isGenericText(s.label));
    if (steps.length < 2) return null;
    out.steps = steps.slice(0, 6);
  } else if (type === "compare") {
    const a = out.a, b = out.b;
    if (!a || typeof a !== "object" || !b || typeof b !== "object") return null;
    if (!str(a.name) || !str(b.name) || isGenericText(a.name) || isGenericText(b.name)) return null;
    const rows = asArray(out.rows).filter((r) => r && (typeof r !== "object" || !isGenericText(r.label)));
    if (rows.length < 1) return null;
    out.rows = rows;
  } else if (type === "bars") {
    const bars = asArray(out.bars).filter(
      (bar) => bar && typeof bar === "object" && ((Array.isArray(bar.parts) && bar.parts.length > 0) || numSpoken(bar.value, tokens))
    );
    if (bars.length < 1) return null;
    out.bars = bars.slice(0, 4);
  } else if (type === "stat") {
    if (!numSpoken(out.value, tokens)) return null;
  } else if (type === "tree") {
    if (!out.root || typeof out.root !== "object" || !str(out.root.text) || isGenericText(out.root.text)) return null;
    const children = asArray(out.children).filter((c) => c && typeof c === "object" && str(c.title) && !isGenericText(c.title));
    if (children.length < 2) return null;
    out.children = children.slice(0, 4);
  } else if (type === "stack") {
    const rows = asArray(out.rows).filter((r) => r && (typeof r !== "object" || !isGenericText(r.label)));
    if (rows.length < 2) return null;
    out.rows = rows;
  } else if (type === "segments") {
    const parts = asArray(out.parts).filter((p) => p && (typeof p !== "object" || !isGenericText(p.label)));
    if (parts.length < 2) return null;
    out.parts = parts;
  } else if (type === "code") {
    const lines = asArray(out.lines).filter((l) => l && (typeof l !== "object" || !isGenericText(l.text)));
    if (lines.length < 2) return null;
    out.lines = lines;
  }
  return out;
}

/** Chỗ tách câu làm 2 nửa: trước từ nối gần giữa nhất (lệch tối đa 1/4 câu), không có thì đúng giữa. */
function splitPoint(ws) {
  const mid = Math.ceil(ws.length / 2);
  const near = ws
    .map((w, i) => i)
    .filter((i) => i >= 2 && i <= ws.length - 2 && SPLIT_BEFORE.has(ws[i].toLowerCase()) && Math.abs(i - mid) <= ws.length / 4)
    .sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid));
  return near.length ? near[0] : mid;
}

/** Dự phòng 1 cảnh giữa từ lời đọc + chữ màn hình của CHÍNH cảnh đó. */
export function techFallback(scene, tokens) {
  const s = scene || {};
  const id = s.id;
  const voice = String(s.voiceover ?? "");
  const screen = String(s.on_screen_text ?? "");

  // a. Tách vế → flow
  const clauses = splitClauses(voice);
  if (clauses.length >= 2) {
    const steps = clauses.slice(0, 4).map((c) => {
      const at = anchorFor(c, tokens);
      return at ? { label: polishText(c, FALLBACK_MAX), at } : { label: polishText(c, FALLBACK_MAX) };
    });
    return { id, type: "flow", steps };
  }

  // b. Số kèm đơn vị → stat
  const m = voice.match(NUM_UNIT_RE);
  if (m) {
    const numStr = m[1];
    const unit = m[2];
    const n = Number(numStr.replace(",", "."));
    const dot = numStr.search(/[.,]/);
    const dec = dot >= 0 ? numStr.length - dot - 1 : 0;
    let label = polishText(voice.slice(0, m.index), 28);
    if (wordsOf(label).length < 2) {
      const scr = polishText(screen.replace(NUM_UNIT_RE, " "), 28);
      if (wordsOf(scr).length >= 2) label = scr;
    }
    return {
      id,
      type: "stat",
      label,
      value: n,
      dec,
      suffix: unit === "%" ? "%" : " " + unit,
      at: { value: numStr },
    };
  }

  // c. Còn lại → tree 2 nửa
  const ws = wordsOf(voice);
  const half = splitPoint(ws);
  const halves = [ws.slice(0, half).join(" "), ws.slice(half).join(" ")].filter((h) => h);
  const rootText = str(screen) && !isGenericText(screen) ? polishText(screen, 28) : polishText(voice, 28);
  const children = halves.slice(0, 2).map((h) => {
    const at = anchorFor(h, tokens);
    return at ? { title: polishText(h, FALLBACK_MAX), at } : { title: polishText(h, FALLBACK_MAX) };
  });
  return { id, type: "tree", root: { text: rootText }, children };
}

/** Số chữ số thập phân của một số hữu hạn (2.4 → 1, 9.6 → 1). */
function decimalsOf(n) {
  const s = String(n);
  if (/[eE]/.test(s)) {
    const m = s.match(/^-?\d+(?:\.(\d+))?e([+-]?\d+)$/i);
    if (!m) return 0;
    return Math.max(0, (m[1] ? m[1].length : 0) - Number(m[2]));
  }
  const dot = s.indexOf(".");
  return dot < 0 ? 0 : s.length - dot - 1;
}

const toNum = (v) => {
  if (typeof v === "number") return v;
  const s = String(v ?? "").trim().replace(",", ".");
  return s === "" ? NaN : Number(s);
};

const LETTER_START_RE = /^[^\W\d_]/u;
const SUFFIX_NO_SPACE_RE = /^[xX×+%]/;

/**
 * Số trên board phải khớp lời đọc: đủ chữ số thập phân (`dec`) và có dấu cách
 * giữa số với đơn vị dạng chữ ("2,4 lần", "9,6 Gbps").
 */
function fixNumDisplay(board, repairs, sid) {
  if (!board || typeof board !== "object" || Array.isArray(board)) return board;
  if (board.type !== "stat" && board.type !== "bars") return board;
  const out = { ...board };

  if (board.type === "stat") {
    const v = toNum(board.value);
    if (Number.isFinite(v) && !Number.isInteger(v)) {
      const need = decimalsOf(v);
      const cur = Number(board.dec);
      const curOk = Number.isFinite(cur) ? cur : 0;
      if (need > curOk) {
        out.dec = need;
        repairs.push(`${sid} stat dec ${curOk} → ${need}`);
      }
    }
    const suf = typeof board.suffix === "string" ? board.suffix : "";
    if (
      suf &&
      !/^\s/.test(suf) &&
      !SUFFIX_NO_SPACE_RE.test(suf) &&
      LETTER_START_RE.test(suf)
    ) {
      out.suffix = " " + suf;
      repairs.push(`${sid} stat suffix "${suf}" → "${out.suffix}"`);
    }
    return out;
  }

  out.bars = asArray(board.bars).map((bar) => {
    if (!bar || typeof bar !== "object" || Array.isArray(bar)) return bar;
    const v = toNum(bar.value);
    if (!Number.isFinite(v)) return bar;
    const cur = Number(bar.dec);
    if (!Number.isInteger(v)) {
      const need = decimalsOf(v);
      const curOk = Number.isFinite(cur) ? cur : 0;
      if (need > curOk) {
        repairs.push(`${sid} bar dec ${curOk} → ${need}`);
        return { ...bar, dec: need };
      }
      return bar;
    }
    if (Number.isFinite(cur) && cur > 0) {
      const next = { ...bar };
      delete next.dec;
      repairs.push(`${sid} bar dec ${cur} → bỏ (số nguyên)`);
      return next;
    }
    return bar;
  });
  return out;
}

// Khoá mang chữ hiển thị trên bảng (để so trùng với header).
const DISPLAY_KEYS = new Set(["label", "title", "text", "name", "value", "sub", "suffix", "note", "question"]);

/** Gom mọi chữ hiển thị trên bảng (bỏ header, at, id, type…). */
function collectDisplay(node, out) {
  if (Array.isArray(node)) {
    for (const x of node) collectDisplay(x, out);
    return;
  }
  if (!node || typeof node !== "object") return;
  for (const [k, v] of Object.entries(node)) {
    if (k === "header") continue;
    if (typeof v === "string") {
      if (DISPLAY_KEYS.has(k)) out.push(v);
    } else {
      collectDisplay(v, out);
    }
  }
}

const sameText = (s) => String(s ?? "").normalize("NFC").toLowerCase().replace(/[\u2060\u200b]/g, "").replace(/\s+/g, " ").trim();

/** Cảnh giữa chưa có header → gắn chữ màn hình của chính cảnh, trừ khi trùng chữ đã có. */
function attachHeader(board, scene, repairs, sid) {
  if (!board || typeof board !== "object" || Array.isArray(board)) return board;
  const cur = board.header;
  if (cur && typeof cur === "object" && str(cur.text)) return board;
  const screen = str(scene && scene.on_screen_text);
  if (!screen || isGenericText(screen)) return board;
  const text = polishText(screen, 40);
  const key = sameText(text);
  if (!key) return board;
  const existing = [];
  collectDisplay(board, existing);
  if (existing.some((v) => sameText(v) === key)) return board;
  repairs.push(`${sid} header → chữ màn hình`);
  return { ...board, header: { text } };
}

/** Cảnh đầu. */
export function techTitle(scene, board, title, repairs) {
  const s = scene || {};
  const sid = s.id;
  const b = board && typeof board === "object" && !Array.isArray(board) ? board : null;
  let t = "";
  if (b && b.type === "title" && str(b.title) && !isGenericText(b.title)) {
    t = str(b.title);
  } else {
    repairs.push(`${sid} title → chữ màn hình`);
    if (str(s.on_screen_text) && !isGenericText(s.on_screen_text)) {
      t = str(s.on_screen_text);
    } else {
      repairs.push(`${sid} title → lời đọc`);
      t = str(title) || clipWords(s.voiceover, 60) || "";
    }
  }
  const out = { id: sid, type: "title", title: polishText(t, 60) };
  if (b && str(b.sub) && !isGenericText(b.sub)) out.sub = polishText(str(b.sub), 40);
  return out;
}

/** Cảnh cuối. */
export function techOutro(scene, board, intent, repairs) {
  const s = scene || {};
  const sid = s.id;
  const b = board && typeof board === "object" && !Array.isArray(board) ? board : null;
  let q = "";
  if (b && str(b.question) && !isGenericText(b.question)) {
    q = str(b.question);
  } else {
    repairs.push(`${sid} outro → chữ màn hình`);
    if (str(s.on_screen_text) && !isGenericText(s.on_screen_text)) {
      q = str(s.on_screen_text);
    } else {
      repairs.push(`${sid} outro → lời đọc`);
      const asked = String(s.voiceover ?? "").match(/[^.!?…]*\?+/);
      q = asked ? asked[0].trim() : clipWords(s.voiceover, 60) || "";
    }
  }
  let cta = b ? str(b.cta) : "";
  if (!cta) cta = intent === "sales" ? "Nhắn tin để nhận tư vấn" : "Lưu video để xem lại";
  return { id: sid, type: "outro", question: polishText(q, 60), cta: polishText(cta, 40), credit: "SoKinL Studio" };
}

/** @returns {{ scenes: object[], repairs: string[] }} */
export function normalizeTechBoard({ scenes = [], boards = [], title = "", intent = "knowledge" } = {}) {
  const list = Array.isArray(scenes) ? scenes : [];
  if (list.length === 0) return { scenes: [], repairs: [] };
  const repairs = [];
  const out = [];
  const n = list.length;

  for (let i = 0; i < n; i++) {
    const scene = list[i] || {};
    const sid = scene.id;
    const tokens = spokenTokens(scene.voiceover);
    const raw = Array.isArray(boards) ? boards[i] : null;
    const b = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : null;

    let built;
    if (i === 0) {
      built = techTitle(scene, b, title, repairs);
    } else if (i === n - 1) {
      built = techOutro(scene, b, intent, repairs);
    } else {
      const valid = techMidValid(b, tokens);
      if (valid) {
        built = valid;
      } else {
        const label = b && typeof b.type === "string" && b.type ? b.type : "không có board";
        repairs.push(`${sid} ${label} → dự phòng`);
        built = techFallback(scene, tokens);
      }
      built = polishDisplay(built, 40);
      built = fixNumDisplay(built, repairs, sid);
      built = attachHeader(built, scene, repairs, sid);
    }

    built.id = sid;
    out.push(cleanAnchors(built, tokens, repairs, sid));
  }

  return { scenes: out, repairs };
}
