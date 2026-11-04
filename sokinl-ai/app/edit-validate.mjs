// Structural validation for script.json + storyboard.json before saving them from the Edit tab.
// Catches the mistakes that otherwise only explode three steps later in build-timeline:
// wrong scene ids, anchor words that are not spoken, missing assets, wrong scene fields, bad anchor types.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { checkWordRate, checkTextOverflow, BANNED_HOOK_CLICHES } from "./tools/preflight-sync-gate.mjs";

export const normWord = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "");

const SAFE_ID = /^[\w-]+$/;
const BG_KEYS = new Set(["bg", "src", "photo", "logo", "logoOnLight", "logoMark", "img", "mascot", "poster", "card", "assets", "file"]);

function words(tokens, text) {
  const hay = String(text || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  return hay;
}

function sceneText(scriptScene) {
  return (scriptScene?.lines || []).map((l) => `${l.text || ""} ${l.say || ""}`).join(" ");
}

function checkAnchor(anchor, text, where, errors, warnings) {
  if (anchor == null) return;
  if (typeof anchor === "number") {
    if (!Number.isFinite(anchor) || anchor < 0) errors.push(`${where}: anchor số phải ≥ 0`);
    return;
  }
  if (typeof anchor === "string") {
    const n = normWord(anchor);
    if (!n) return warnings.push(`${where}: anchor rỗng`);
    if (!words(null, text).includes(anchor.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"))) {
      const hay = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
      if (!hay.includes(n)) warnings.push(`${where}: anchor "${anchor}" không có trong lời đọc của cảnh này — build-timeline sẽ fallback giãn đều`);
    }
    return;
  }
  if (typeof anchor === "object" && !Array.isArray(anchor)) {
    if (anchor.word != null) checkAnchor(anchor.word, text, where, errors, warnings);
    if (anchor.nth != null && (!Number.isInteger(anchor.nth) || anchor.nth < 1)) errors.push(`${where}: nth phải là số nguyên ≥ 1`);
    if (anchor.plus != null && !Number.isFinite(anchor.plus)) errors.push(`${where}: plus phải là số`);
    return;
  }
  errors.push(`${where}: anchor phải là chuỗi, số hoặc {word,nth,plus}`);
}

function walkAnchors(node, text, where, errors, warnings) {
  if (Array.isArray(node)) {
    node.forEach((v, i) => walkAnchors(v, text, `${where}[${i}]`, errors, warnings));
    return;
  }
  if (!node || typeof node !== "object") return;
  for (const [k, v] of Object.entries(node)) {
    if (k === "at") checkAnchor(v, text, `${where}.at`, errors, warnings);
    else if (v && typeof v === "object") walkAnchors(v, text, `${where}.${k}`, errors, warnings);
  }
}

const REQUIRED = {
  hook: ["lines"], label: ["top", "title"], photo: ["photos"], illus: ["src", "caption"],
  howto: ["title", "src", "steps"], tips: ["title"], offer: ["price"], title: ["title"],
  tree: ["root", "children"], stack: ["top", "rows"], compare: ["a", "b", "rows"], bars: ["bars"],
  segments: ["parts"], flow: ["steps"], stat: ["label"], shot: ["src", "ratio", "caption"],
  quote: ["author", "text", "source"], code: ["lines"], meme: ["src", "top"], outro: ["question"],
};

export function validateScript(script) {
  const errors = [];
  const warnings = [];
  if (!script || typeof script !== "object") return { errors: ["script.json phải là object JSON"], warnings };
  if (!script.title || typeof script.title !== "string") errors.push("script.title: cần chuỗi");
  if (!script.source) errors.push("script.source: cần ghi rõ nguồn facts (vd 'data/facts.md')");
  if (!["vi", "en"].includes(script.language)) errors.push(`script.language: "${script.language}" — chỉ hỗ trợ vi/en`);
  if (!Array.isArray(script.scenes) || !script.scenes.length) {
    errors.push("script.scenes: cần mảng không rỗng");
    return { errors, warnings };
  }
  const ids = new Set();
  script.scenes.forEach((s, i) => {
    const where = `scenes[${i}]${s?.id ? `(${s.id})` : ""}`;
    if (!s || typeof s !== "object") return errors.push(`${where}: phải là object`);
    if (typeof s.id !== "string" || !SAFE_ID.test(s.id)) errors.push(`${where}: id chỉ chữ/số/gạch, không trùng (hiện: ${JSON.stringify(s.id)})`);
    else if (ids.has(s.id)) errors.push(`${where}: id bị trùng`);
    else ids.add(s.id);
    if (!Array.isArray(s.lines) || !s.lines.length) errors.push(`${where}.lines: cần ít nhất 1 dòng`);
    else
      s.lines.forEach((l, j) => {
        if (!l || typeof l.text !== "string" || !l.text.trim()) errors.push(`${where}.lines[${j}].text: cần chuỗi`);
        if (l?.say != null && typeof l.say !== "string") errors.push(`${where}.lines[${j}].say: phải là chuỗi`);
        if (l?.text && l.text.length > 140) warnings.push(`${where}.lines[${j}]: dài ${l.text.length} ký tự — caption sẽ bị cắt`);
        if (l?.text) {
          const words = String(l.text).trim().split(/\s+/).filter(Boolean);
          if (words.length < 3) warnings.push(`${where}.lines[${j}]: chỉ ${words.length} từ — câu quá cụt cho caption/giọng đọc`);
          if (words.length > 14) warnings.push(`${where}.lines[${j}]: ${words.length} từ — nên chia ngắn hơn (≤12 từ)`);
          if (!/[.!?…]$/.test(String(l.text).trim())) warnings.push(`${where}.lines[${j}]: chưa có dấu kết câu — giọng đọc dễ dính cảnh sau`);
          if (/^\p{Ll}/u.test(String(l.text).trim())) warnings.push(`${where}.lines[${j}]: bắt đầu bằng chữ thường — có vẻ là mảnh cắt từ prompt, nên viết lại thành câu`);
        }
      });
    // Check banned hook cliches on first scene
    if (i === 0) {
      const hookText = s.voiceover || s.lines?.[0]?.text || "";
      for (const re of BANNED_HOOK_CLICHES) {
        if (re.test(hookText)) {
          warnings.push(`${where}: câu hook mở đầu "${hookText}" dùng từ sáo rỗng (${re.source}), nên mở thẳng vào vấn đề hoặc con số`);
        }
      }
    }
    // Check on_screen_text if present
    if (s.on_screen_text) {
      if (typeof s.on_screen_text !== "string") errors.push(`${where}.on_screen_text: phải là chuỗi`);
      else {
        const ostWords = s.on_screen_text.trim().split(/\s+/).filter(Boolean).length;
        if (ostWords > 7) warnings.push(`${where}.on_screen_text: ${ostWords} từ — vượt quá giới hạn 7 từ cho màn hình`);
        if (s.on_screen_text.length > 40) warnings.push(`${where}.on_screen_text: ${s.on_screen_text.length} ký tự — vượt quá 40 ký tự, có thể bị tràn khung hình`);
      }
    }
    if (s.outro && i !== script.scenes.length - 1) errors.push(`${where}: chỉ cảnh cuối được đặt outro: true`);
  });
  if (!script.scenes[script.scenes.length - 1]?.outro) warnings.push("cảnh cuối nên có \"outro\": true (CTA/kết)");
  const dupOutro = script.scenes.filter((s) => s?.outro).length;
  if (dupOutro > 1) errors.push(`chỉ nên có 1 cảnh outro (đang có ${dupOutro})`);
  return { errors, warnings };
}

export function validateStoryboard(board, script, theme) {
  const errors = [];
  const warnings = [];
  const types = new Set(theme?.sceneTypes || Object.keys(REQUIRED));
  if (!board || typeof board !== "object") return { errors: ["storyboard.json phải là object JSON"], warnings };
  if (!Array.isArray(board.scenes) || !board.scenes.length) {
    errors.push("storyboard.scenes: cần mảng không rỗng");
    return { errors, warnings };
  }
  const scriptById = new Map((script?.scenes || []).map((s) => [s.id, s]));
  const boardIds = new Set();
  board.scenes.forEach((b, i) => {
    const where = `scenes[${i}]${b?.id ? `(${b.id})` : ""}`;
    if (!b || typeof b !== "object") return errors.push(`${where}: phải là object`);
    if (typeof b.id !== "string" || !SAFE_ID.test(b.id)) errors.push(`${where}: id không hợp lệ`);
    else if (boardIds.has(b.id)) errors.push(`${where}: id bị trùng`);
    else boardIds.add(b.id);
    if (!scriptById.has(b.id)) errors.push(`${where}: id không có trong script.json (storyboard và script phải cùng bộ cảnh, cùng thứ tự)`);
    if (!b.type) errors.push(`${where}.type: thiếu scene type`);
    else if (!types.has(b.type)) errors.push(`${where}.type: "${b.type}" không có trong theme (${[...types].join(", ")})`);
    else for (const key of REQUIRED[b.type] || []) {
      const v = b[key];
      const empty = v === undefined || v === null || (typeof v === "string" && !v.trim()) || (Array.isArray(v) && !v.length);
      if (empty) errors.push(`${where}: type "${b.type}" cần field "${key}"`);
    }
    // asset existence for known keys / explicit asset arrays
    const checkAsset = (p, label) => {
      if (typeof p !== "string" || !p.trim()) return;
      if (!p.startsWith("assets/")) return;
      if (!existsSync(path.join(theme?.__root || ".", p))) errors.push(`${label}: file không tồn tại — ${p}`);
    };
    checkAsset(b.bg, `${where}.bg`);
    checkAsset(b.src, `${where}.src`);
    checkAsset(b.photo, `${where}.photo`);
    if (Array.isArray(b.photos)) b.photos.forEach((p, j) => checkAsset(p?.src, `${where}.photos[${j}].src`));
    // anchors
    const text = sceneText(scriptById.get(b.id));
    walkAnchors(b, text, where, errors, warnings);
    // size warnings for known limits (per scene type — a title scene may be long, a label title must not)
    if (b.type === "label" && typeof b.title === "string" && b.title.length > 18) warnings.push(`${where}: label.title dài ${b.title.length} > 18 ký tự`);
    if (b.type === "label" && typeof b.stamp === "string" && b.stamp.length > 20) warnings.push(`${where}: label.stamp dài ${b.stamp.length} > 20 ký tự`);
    if (typeof b.tag?.text === "string" && b.tag.text.length > 14) warnings.push(`${where}: tag dài ${b.tag.text.length} > 14 ký tự`);
    if (Array.isArray(b.lines)) b.lines.forEach((l, j) => { if (typeof l?.text === "string" && l.text.length > 30 && b.type === "hook") warnings.push(`${where}.lines[${j}] dài ${l.text.length} > 30 ký tự (hook line)`); });
  });
  const missing = [...scriptById.keys()].filter((id) => !boardIds.has(id));
  if (missing.length) errors.push(`storyboard thiếu cảnh so với script: ${missing.join(", ")}`);
  const order = board.scenes.map((s) => s.id).filter(Boolean);
  const scriptOrder = (script?.scenes || []).map((s) => s.id);
  if (order.length === scriptOrder.length && order.some((id, i) => id !== scriptOrder[i]))
    warnings.push("thứ tự scene khác script — giữ đúng thứ tự để anchor/timeline khớp");
  return { errors, warnings };
}

export function validateProject(projectDir, { script, storyboard } = {}) {
  const readJson = (p) => {
    try {
      return JSON.parse(readFileSync(path.join(projectDir, p), "utf8"));
    } catch {
      return null;
    }
  };
  const theme = readJson("data/theme.json") || {};
  theme.__root = projectDir;
  const currentScript = script ?? readJson("data/script.json");
  const currentBoard = storyboard ?? readJson("data/storyboard.json");
  const scriptRes = validateScript(currentScript);
  const boardRes = validateStoryboard(currentBoard, currentScript, theme);
  const errors = [...scriptRes.errors, ...boardRes.errors];
  const warnings = [...scriptRes.warnings, ...boardRes.warnings];
  return {
    ok: errors.length === 0,
    errors,
    warnings,
    counts: { scenes: currentScript?.scenes?.length || 0, storyboardScenes: currentBoard?.scenes?.length || 0 },
    sceneTypes: theme.sceneTypes || [],
  };
}

/* ------------------------------------------------------------ reviewer packet */

export function buildReviewPacket(projectDir, gate) {
  const read = (p) => {
    try {
      return readFileSync(path.join(projectDir, p), "utf8");
    } catch {
      return "";
    }
  };
  const wordLimit = (s, n) => (s.length > n ? s.slice(0, n) + "\n…(truncated)" : s);
  const report = gate === "A" ? read("review/content-review.md") : gate === "B" ? read("review/ui-review.md") : "";
  const facts = read("data/facts.md");
  const script = read("data/script.json");
  const board = read("data/storyboard.json");
  const gates = read("review/gates.json");
  const images = gate === "B"
    ? ["review/ui-contact-sheet.jpg", ...(read("review/gates.json") ? [] : [])]
    : gate === "C"
      ? ["out/poster.jpg", "renders/scene-strip.jpg", "renders/contact-sheet.jpg"]
      : ["assets/shots/wfa-press.png"];
  const existing = images.filter((p) => existsSync(path.join(projectDir, p)));
  // Kit farm/photo không có cảnh outro (chỉ hook/label/tips/offer) nên "style credit in outro"
  // không có chỗ hiển thị: thay bằng việc cảnh chốt đơn phải mang kênh đặt hàng thật của người bán.
  const farmLook = existsSync(path.join(projectDir, "scenes", "farm-scenes.js"));
  const checklist = gate === "A"
    ? ["Every claim/number on screen or in voice traces to data/facts.md.", "No real brand/product/person unless the video is about it.", "First line is a 3-second hook; voice and captions say the same thing.", "Shot/quote scenes use a real screenshot or self-written card, no invented quote.", farmLook ? "Offer scene shows the seller's real order channel (no placeholder CTA)." : "Style credit in outro."]
    : gate === "B"
      ? ["No clipped, overlapped or out-of-box text.", "A stamp/caption never covers the number it is about.", "Vietnamese diacritics intact on every frame; no placeholder text.", "Caption line shows only words already spoken; bottom third empty.", "Every scene has a picture/chart, 2–3 layers; numbers match narration."]
      : ["MP4 matches what gate B approved (hook, one frame per scene, outro).", "Numbers/words match the script and the facts.", "No clipped text, no black frames, audio present and not clipped.", "Outro credit + sources readable.", "SRT captions match the burned-in captions."];
  return {
    path: `review/ai-review-${gate}.md`,
    text: [
      `# AI review request — gate ${gate}`,
      "",
      `Project: ${projectDir}`,
      `Gate: ${gate}`,
      `Generated: ${new Date().toISOString()}`,
      "",
      "Bạn là REVIEWER ĐỘC LẬP, khác người dựng. Chỉ đọc, KHÔNG sửa file. Hãy kiểm tra bằng chứng dưới đây",
      "(và các ảnh được nhắc tới), trả lời từng mục checklist, rồi in ra đúng một JSON:",
      '{"verdict":"pass"|"fail","notes":"<2-5 câu>","defects":["..."]}',
      "Nếu không chắc, chọn fail. Không bịa nguồn, không tự sửa script.",
      "",
      "## Checklist",
      ...checklist.map((c, i) => `${i + 1}. ${c}`),
      "",
      "## Report của builder",
      "```",
      wordLimit(report || "(chưa có report — hãy chạy gate script trước)", 6000),
      "```",
      "",
      "## facts.md (trích)",
      "```",
      wordLimit(facts, 6000),
      "```",
      "",
      "## script.json (trích)",
      "```json",
      wordLimit(script, 8000),
      "```",
      "",
      "## storyboard.json (trích)",
      "```json",
      wordLimit(board, 8000),
      "```",
      "",
      "## gates.json (trích)",
      "```json",
      wordLimit(gates, 2000),
      "```",
      "",
      "## Ảnh cần mở (nếu có)",
      ...(existing.length ? existing.map((p) => `- ${path.join(projectDir, p)}`) : ["- (không có ảnh)"]),
      "",
      "Kết thúc bằng JSON verdict, không thêm chữ nào sau JSON.",
    ].join("\n"),
    images: existing,
  };
}
