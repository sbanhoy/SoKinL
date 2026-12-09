/**
 * draft-validate.mjs — kiểm khuôn nháp (script.json + storyboard.json) theo từng kit TRƯỚC khi dựng.
 *
 * VÌ SAO: fail-analysis 14 ngày tới 13/11/2026 chỉ ra 2 nhóm hỏng vì nháp sai schema:
 *   - option-compare: storyboard "options" must list 3 or 4 options, got 0 (ca 06h 13/11,
 *     project ngay-5-chu-de-ba-dung) — renderer oc-core.js đọc board().options còn draft chỉ phát
 *     scene-level {opt,...}.
 *   - comic: unknown scene type "hook"/"label"/"tips" (10/11, 12/11) — nháp rơi vào từ vựng farm.
 * Lỗi schema là dữ liệu tất định: chặn ngay sau draft rẻ hơn nhiều so với để timeline/render chết.
 *
 * Hàm THUẦN: không đọc/ghi đĩa, không gọi mạng. Sửa được tất định thì tự sửa và ghi vào `repaired`;
 * không sửa được thì trả lỗi tiếng Việt nói rõ đang thiếu gì.
 *
 * @param {string} kitId
 * @param {object} script     — data/script.json (hoặc script.json với kit template-copy)
 * @param {object} storyboard — data/storyboard.json
 * @returns {{ok: boolean, errors: string[], repaired: boolean, script: object, storyboard: object}}
 */

/** Icon Lucide có thật trong template option-compare (morph-icons.js) — dùng cho storyboard.options[].icon. */
export const OPTION_ICONS = ["globe", "layers", "smartphone", "search", "cpu", "shield", "clock", "zap", "package", "book-open"];

/** Từ vựng cảnh của kit comic (agentvid-motion-comic-hype-9x16/template/scenes). */
export const COMIC_TYPES = ["cover", "stats", "power", "statement", "outro"];

/** Từ vựng cảnh của kit option-compare (oc-core.js + layout-*.js). */
export const OPTION_COMPARE_TYPES = ["stack", "option", "pick", "focus", "rule", "teaser", "outro"];

/**
 * Trần ký tự tiêu đề của kit đang dùng. Kit english-learning do validate-script.py của skill
 * explainer-english-learning-voice kiểm; log ca 11-08 06:57 ghi "title 32 chars > 20", nên dùng 20
 * (chặt hơn trần 26 hiện tại của skill, cắt thêm 6 ký tự không làm hỏng câu).
 */
export const KIT_TITLE_MAX = { "english-learning": 20 };

/** Kit có storyboard dạng {scenes:[...]} — chỉ các kit này mới kiểm cấu trúc cảnh. */
export const STORYBOARD_KITS = new Set(["farm", "tech", "option-compare", "comic", "product-promo", "life-problem"]);

export const OPTION_NAMES_MAX_CHARS = 20;

const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();

/** Lấy chuỗi đầu tiên có nghĩa trong danh sách (nhận cả field dạng {text} của kit). */
function firstText(...values) {
  for (const v of values) {
    if (typeof v === "string" && v.trim()) return v.trim();
    if (isObj(v) && typeof v.text === "string" && v.text.trim()) return v.text.trim();
  }
  return "";
}

/** Cắt tiêu đề tại ranh giới TỪ (không để lại nửa từ tiếng Việt), bỏ dấu câu cuối. */
export function trimAtWord(text, max) {
  const t = norm(text);
  const limit = Math.max(1, Number(max) || 0);
  if (t.length <= limit) return t;
  const head = t.slice(0, limit + 1);
  const space = head.lastIndexOf(" ");
  const cut = space > 0 ? head.slice(0, space) : t.slice(0, limit);
  return cut.replace(/[\s,;:.!?…/\\-]+$/g, "").trim();
}

/** Tên lựa chọn in trên cột kit: viết hoa, gọn ≤ 20 ký tự, cắt theo từ. */
export function optionName(text, fallback = "") {
  const raw = norm(text) || norm(fallback);
  if (!raw) return "";
  return trimAtWord(raw.toUpperCase(), OPTION_NAMES_MAX_CHARS);
}

function validIcon(name) {
  const n = norm(name).toLowerCase();
  return OPTION_ICONS.includes(n) ? n : "";
}

function boomWord(text, fallback = "BÙM!") {
  const words = norm(text)
    .toUpperCase()
    .replace(/[“”"'`()[\]{}!?.,;:…/\\]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const picks = [];
  for (let i = words.length - 1; i >= 0 && picks.length < 3; i--) {
    if ([words[i], ...picks].join(" ").length > 14) break;
    picks.unshift(words[i]);
  }
  return picks.join(" ") || fallback;
}

/** Sửa/nhận xét storyboard option-compare: options 3–4, scene option khớp 1-1, stack/pick khớp số cột. */
function checkOptionCompare(script, storyboard, res) {
  const scenes = storyboard.scenes;
  const optScenes = scenes.filter((s) => s && s.type === "option");
  if (!optScenes.length) {
    // Nháp cũ chỉ có hook/label/tips của farm → không thể đoán 3 lựa chọn từ hư không.
    const farmLike = scenes.filter((s) => ["hook", "label", "tips", "offer"].includes(s.type)).length;
    res.errors.push(
      `option-compare: nháp không có cảnh "option" nào (cần 3–4 lựa chọn)${farmLike ? " — nháp đang dùng loại cảnh của kit farm" : ""}; viết lại nháp với 3–4 lựa chọn`,
    );
    return;
  }
  if (optScenes.length < 3) {
    res.errors.push(`option-compare: cần 3–4 lựa chọn, nháp chỉ có ${optScenes.length} cảnh "option" — viết lại nháp với ít nhất 3 lựa chọn`);
    return;
  }
  if (optScenes.length > 4) {
    const drop = new Set(optScenes.slice(4));
    storyboard.scenes = scenes.filter((s) => !drop.has(s));
    res.repaired = true;
  }
  const kept = storyboard.scenes.filter((s) => s && s.type === "option");
  const existing = Array.isArray(storyboard.options) ? storyboard.options : [];
  const scriptScenes = Array.isArray(script?.scenes) ? script.scenes : [];
  const before = JSON.stringify(storyboard.options || null);
  const usedNames = new Set();

  storyboard.options = kept.map((s, i) => {
    const fromScene = firstText(s.chips?.[0]?.text, s.title, scriptScenes[i + 1]?.on_screen_text, s.text);
    // Tên trùng nhau làm 3 cột giống hệt (fallback regex hay lặp câu) → đánh số để cột nào cũng đọc được.
    let name = optionName(firstText(existing[i]?.name), fromScene) || `CÁCH ${i + 1}`;
    if (usedNames.has(name)) {
      let k = 2;
      while (usedNames.has(`${name} ${k}`)) k++;
      name = trimAtWord(`${name} ${k}`, OPTION_NAMES_MAX_CHARS);
    }
    usedNames.add(name);
    const icon = validIcon(existing[i]?.icon) || OPTION_ICONS[i % OPTION_ICONS.length];
    return { name, icon };
  });

  kept.forEach((s, i) => {
    const wantOpt = i + 1;
    if (s.opt !== wantOpt) {
      s.opt = wantOpt;
      res.repaired = true;
    }
    if (!norm(s.at)) {
      s.at = `cach-${wantOpt}`;
      res.repaired = true;
    }
    if (!Array.isArray(s.chips) || !s.chips.length) {
      const name = storyboard.options[i].name;
      s.chips = [{ text: name, at: "chọn" }];
      res.repaired = true;
    } else if (s.chips.some((c) => !isObj(c) || !norm(c.text))) {
      s.chips = s.chips.filter((c) => isObj(c) && norm(c.text));
      if (!s.chips.length) s.chips = [{ text: storyboard.options[i].name, at: "chọn" }];
      res.repaired = true;
    }
  });

  const stack = storyboard.scenes.find((s) => s && s.type === "stack");
  if (!stack) {
    res.errors.push('option-compare: nháp thiếu cảnh "stack" mở màn — không tự chèn được');
  } else {
    const wantItems = storyboard.options.map((_, i) => ({ opt: i + 1, at: `cach-${i + 1}` }));
    if (JSON.stringify(stack.items || null) !== JSON.stringify(wantItems)) {
      stack.items = wantItems;
      if (!isObj(stack.count)) stack.count = { unit: "CÁCH" };
      res.repaired = true;
    }
  }

  for (const pick of storyboard.scenes.filter((s) => s && s.type === "pick")) {
    const rows = storyboard.options.map((o, i) => ({
      opt: i + 1,
      text: optionName(o.name) || `CÁCH ${i + 1}`,
      at: norm(pick.rows?.[i]?.at) || "chọn",
    }));
    if (JSON.stringify(pick.rows || null) !== JSON.stringify(rows)) {
      pick.rows = rows;
      res.repaired = true;
    }
  }

  if (JSON.stringify(storyboard.options) !== before) res.repaired = true;
}

/** Sửa storyboard comic: chỉ dùng từ vựng comic, cảnh lạ đổi về loại gần nhất KÈM field renderer cần. */
function checkComic(script, storyboard, res) {
  const scenes = storyboard.scenes;
  scenes.forEach((s, idx) => {
    if (!isObj(s)) return;
    const type = norm(s.type);
    const allowed = COMIC_TYPES.includes(type);
    const isFirst = idx === 0;
    const isLast = idx === scenes.length - 1;
    if (!allowed) {
      const body = firstText(s.title, s.text, s.line, s.sub, s.question, s.chips?.[0]?.text, s.items?.[0]?.text, s.kicker);
      const target = isFirst ? "cover" : isLast ? "outro" : "power";
      s.type = target;
      if (target === "cover") {
        s.issue = norm(s.issue) || "SỐ 01";
        s.version = norm(s.version) || "SOKINL AI";
        s.title = (norm(s.title) || body || "KIT COMIC").toUpperCase();
        s.subtitle = norm(s.subtitle) || body || "PANEL MỞ MÀN";
      } else if (target === "outro") {
        s.line = norm(s.line) || body || "HẸN GẶP LẠI";
        s.continued = norm(s.continued) || "SoKinL AI";
      } else {
        s.kicker = norm(s.kicker) || `PANEL #${String(idx).padStart(2, "0")}`;
        s.title = norm(s.title) || body || `PANEL #${String(idx).padStart(2, "0")}`;
        if (!isObj(s.card) || !Array.isArray(s.card.items) || !s.card.items.length) {
          s.card = { kind: "list", items: [{ text: s.title }] };
        }
      }
      res.repaired = true;
      return;
    }
    // Loại cảnh đã đúng từ vựng nhưng thiếu field bắt buộc của renderer → bù tất định.
    if (type === "cover" && !norm(s.title)) {
      s.title = (firstText(s.subtitle, "KIT COMIC")).toUpperCase();
      res.repaired = true;
    }
    if (type === "power" && (!isObj(s.card) || !Array.isArray(s.card.items) || !s.card.items.length)) {
      s.card = { kind: "list", items: [{ text: norm(s.title) || "PANEL" }] };
      res.repaired = true;
    }
    if (type === "statement" && !norm(s.text)) {
      s.text = boomWord(firstText(s.sub, s.title));
      res.repaired = true;
    }
    if (type === "outro" && !norm(s.line)) {
      s.line = "HẸN GẶP LẠI";
      res.repaired = true;
    }
  });
}

/** Kiểm chung cho kit storyboard: cảnh có id duy nhất + type khai báo được. */
function checkScenesShape(storyboard, res) {
  const scenes = storyboard.scenes;
  if (!scenes.length) {
    res.errors.push("storyboard: không có cảnh nào (scenes rỗng)");
    return;
  }
  const seen = new Set();
  scenes.forEach((s, i) => {
    if (!isObj(s)) {
      res.errors.push(`storyboard: cảnh #${i + 1} không phải object`);
      return;
    }
    if (!norm(s.id)) {
      s.id = `s${String(i + 1).padStart(2, "0")}`;
      res.repaired = true;
    }
    if (seen.has(s.id)) res.errors.push(`storyboard: id cảnh "${s.id}" bị trùng`);
    seen.add(s.id);
    if (!norm(s.type)) res.errors.push(`storyboard: cảnh ${s.id} thiếu "type"`);
  });
}

export function validateDraft(kitId, script, storyboard) {
  const kit = norm(kitId) || "farm";
  const out = {
    ok: true,
    errors: [],
    repaired: false,
    script: isObj(script) ? structuredClone(script) : {},
    storyboard: isObj(storyboard) ? structuredClone(storyboard) : {},
  };

  // Riêng english-learning: script.json theo schema template-copy (không phải {scenes}).
  const titleMax = KIT_TITLE_MAX[kit];
  if (titleMax) {
    const src = norm(out.script.title ?? out.storyboard.title);
    if (!src) {
      out.errors.push(`${kit}: thiếu "title" trong script.json`);
    } else if (src.length > titleMax) {
      const cut = trimAtWord(src, titleMax);
      if (!cut) out.errors.push(`${kit}: "title" ${src.length} ký tự, không cắt được về ≤ ${titleMax}`);
      else {
        if (norm(out.script.title)) out.script.title = cut;
        if (norm(out.storyboard.title)) out.storyboard.title = cut;
        out.repaired = true;
      }
    }
  }

  if (!STORYBOARD_KITS.has(kit)) {
    out.ok = out.errors.length === 0;
    return out;
  }

  if (!Array.isArray(out.storyboard.scenes)) {
    out.errors.push(`${kit}: storyboard thiếu mảng "scenes"`);
    out.ok = false;
    return out;
  }
  checkScenesShape(out.storyboard, out);

  if (kit === "option-compare") checkOptionCompare(out.script, out.storyboard, out);
  if (kit === "comic") checkComic(out.script, out.storyboard, out);

  out.ok = out.errors.length === 0;
  return out;
}
