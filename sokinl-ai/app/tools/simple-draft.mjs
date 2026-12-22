// Create a broadcast-grade first draft (script.json + storyboard.json) for SoKinL Studio.
// Một đường LLM duy nhất: cổng chung tools/llm/gateway.mjs (deepseek/deepseek-v4.1-flash),
// editorial schema chặt, hook 3 góc, tách voiceover vs on-screen text, fallback regex tất định.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chat } from "../../../tools/llm/gateway.mjs";
import { normalizeSpokenNumbers, countWords, truncateWords } from "./spoken-vietnamese.mjs";
import { clipWords } from "./text-clip.mjs";
import {
  checkTextOverflow,
  validateEditorialSchema,
  scoreViralReadiness,
  extractMandatorySpecs,
  hasSpecTokens,
  BANNED_HOOK_CLICHES,
} from "./preflight-sync-gate.mjs";
import { detectIntent } from "../router.mjs";
import { KITS } from "../kits.mjs";
import { getKitViralPromptBlock } from "./viral-kits-engine.mjs";
import { validateDraft } from "./draft-validate.mjs";
import { boardPromptSpec, listedOptions, normalizeTechBoard, normalizeOptionCompareBoard, fixCountWords, cleanAnchors, spokenTokens } from "./board-contract.mjs";
import { factsMarkdown } from "./research.mjs";
import { hedgeProblems, overclaimProblems, textUnits, unsourcedNumbers, unsourcedMoney, sceneProblems } from "./hedge.mjs";
import { sellerFacts, salesBudget, assignFacts, buildSellerFactsBlock, salesOutline, parsePrice } from "./sell-facts.mjs";
import { patchDraft } from "./draft-patch.mjs";

// Tên nền tảng là tên riêng: người bán nói "nhắn Zalo", "đặt trên Shopee", "đăng TikTok" thì
// phải giữ nguyên. Trước đây 3 luật dưới viết lại thành "nhắn tin"/"sàn"/"video ngắn" nên câu
// thoại mất đúng kênh khách dùng. Các nhãn còn lại (Facebook, Instagram, YouTube, Google) vẫn
// được trung tính hoá vì chúng không phải kênh nhận đơn của kit.
const SAFE_BRANDS = [
  [/facebook|messenger|\bfb\b/gi, "nhắn tin"],
  [/instagram|insta|\big\b/gi, "trang cá nhân"],
  [/youtube/gi, "kênh video"],
  [/google|gemini|chatgpt|openai/gi, "công cụ"],
];
export const sanitizeBrands = (s) => SAFE_BRANDS.reduce((x, [re, to]) => x.replace(re, to), String(s || ""));
export const cleanText = (s) => sanitizeBrands(String(s || "").replace(/\s+/g, " ").trim());

/** Default VieNeu voice for a kit: the kit registry is the single source of truth. */
export function defaultDraftVoice(kit = "farm") {
  const entry = KITS[kit];
  if (entry?.voiceDefault) return entry.voiceDefault;
  return kit === "tech" ? "Hải Đăng" : "Ngọc Huyền";
}

// ── Short-form 60–90s standard (2026-10-29) ──────────────────────────────────
// Reel/TikTok/Shorts giữ chân ở 60–90s. Một luận đề, hook "video mồi" đánh trúng
// người xem chỉ quan tâm ~30%, rồi beat map dẫn tới CTA.
export const DRAFT_WPS = 2.6;
export const SHORTFORM_MIN_SEC = 60;
// VieNeu (tempo 1.14, giọng miền Nam) đọc thật ~3,4 từ/giây — đo 14/11/2026: 41 từ → 12,1 s.
// DRAFT_WPS (2,6) là nhịp *biên tập* của short-form 60–90s, không phải tốc độ đọc thật của video ngắn.
export const DRAFT_WPS_MEASURED = 3.4;

// ── Tốc độ viết kịch bản (Đợt 2A, 14/11/2026) ───────────────────────────────
// Đo 14/11: mỗi kịch bản gọi LLM 3–4 lần (30–105 s/lần), 2 lần viết lại cuối chỉ vì điểm viral
// 6/10 — phí ~1,5 phút mà bản cuối vẫn 6/10. Luật mới: 1 lần đầu + tối đa 1 lần viết lại, và chỉ
// viết lại khi có lỗi CỨNG (sai khuôn kit, tổng từ ngoài 0,8–1,25× ngân sách, cảnh vượt trần,
// hook > 14 từ). Điểm viral thấp là lỗi MỀM: ghi vào data/quality.json, không gọi lại.
export const DRAFT_MAX_LLM_CALLS = 2;
// Phần suy nghĩ (reasoning) ăn 4–8k token; trần 8000 có lần chạm đỉnh → content rỗng.
// Dựng thật 15/11 tech 80 s: suy luận ăn hết 12000 → nâng trần lên 20000.
export const DRAFT_MAX_TOKENS = 20000;
// Đo 22/12/2026 (prompt kit tech 80 s): để model suy nghĩ mất 120 tới hơn 240 s, tắt thì ~60 s.
export const DRAFT_REASONING = "off";
// Trần tổng cho mọi lượt gọi: phải xong trước mốc 6 phút server giết tiến trình.
export const DRAFT_TOTAL_BUDGET_MS = 300000;
export const DRAFT_HOOK_HARD_MAX_WORDS = 14;

/**
 * Spoken CTA for a sales video — built from the seller's real channel, never invented.
 * "Zalo" → "Nhắn Zalo đặt hàng nhé." · "0933 522 175" → "Gọi 0933 522 175 đặt hàng nhé."
 */
export function ctaFromProduct(product) {
  const channel = String(product?.channel || "").trim();
  if (!channel) return "";
  const bare = channel.replace(/^(sđt|đt|điện thoại|phone|zalo|facebook|fb|messenger)\s*:?\s*/i, "");
  const isPhone = /^(\+?84|0)[\d\s.\-]{8,}$/.test(bare);
  return isPhone ? `Gọi ${bare} đặt hàng nhé.` : `Nhắn ${bare} đặt hàng nhé.`;
}
/** Nhãn ngắn để mời đặt hàng trên hình: "Gọi 0933…" / "Nhắn Zalo…" — không bịa kênh. */
export function orderHint(product) {
  const channel = String(product?.channel || "").trim();
  if (!channel) return "";
  const bare = channel.replace(/^(sđt|đt|điện thoại|phone|zalo|facebook|fb|messenger)\s*:?\s*/i, "").trim();
  if (!bare) return "";
  return /^(\+?84|0)[\d\s.\-]{8,}$/.test(bare) ? `Gọi ${bare}` : `Nhắn ${bare}`;
}

export const SHORTFORM_SCENE_SEC = 4.2;

const SHORTFORM_BEATS = [
  { id: "hook", label: "HOOK MỒI", weight: 3 },
  { id: "thesis", label: "LUẬN ĐỀ", weight: 9 },
  { id: "arg1", label: "LUẬN ĐIỂM 1 + BẰNG CHỨNG", weight: 23 },
  { id: "arg2", label: "LUẬN ĐIỂM 2", weight: 20 },
  { id: "caveat", label: "PHẢN BIỆN/NUANCE", weight: 15 },
  { id: "decision", label: "KHUNG QUYẾT ĐỊNH", weight: 15 },
  { id: "cta", label: "CTA", weight: 5 },
];

const SHORTFORM_BEAT_GUIDE = {
  hook: "câu/hình mồi đứng một mình vẫn hiểu, đánh trúng người quan tâm ~30%, ≤ 12 từ, chữ màn hình ≤ 5 từ",
  thesis: "hứa hẹn cụ thể, 1 luận đề duy nhất: xem hết thì biết gì",
  arg1: "cơ chế + số liệu thật, quy ra tiền/công/thời gian; cứ 2–3 cảnh có re-hook",
  arg2: "góc đối lập/so sánh, vẫn bám đúng luận đề",
  caveat: "'không phải lúc nào cũng vậy…' giữ niềm tin, chống cảm giác quảng cáo",
  decision: "'Nếu bạn X → chọn A; nếu Y → chọn B'",
  cta: "câu hỏi mở + lưu video (knowledge) / đặt hàng (sales)",
};

/** Plan a 60–90s short-form script: beat map, scene count and word budget. */
export function planShortform(runtime) {
  const sec = Number(runtime) || 0;
  if (sec < SHORTFORM_MIN_SEC) return null;
  const sceneCount = Math.min(22, Math.max(14, Math.round(sec / SHORTFORM_SCENE_SEC)));
  const targetWords = Math.round(sec * DRAFT_WPS);
  const totalWeight = SHORTFORM_BEATS.reduce((s, b) => s + b.weight, 0);
  const beats = [];
  let cursor = 0;
  for (const b of SHORTFORM_BEATS) {
    const fromSec = Math.round((cursor / totalWeight) * sec * 10) / 10;
    cursor += b.weight;
    beats.push({ id: b.id, label: b.label, fromSec, toSec: Math.round((cursor / totalWeight) * sec * 10) / 10, scenes: 0 });
  }
  beats[beats.length - 1].toSec = sec;

  // 1 hook + 1 CTA; the remaining scenes share the middle beats by weight (min 1 each).
  const remaining = sceneCount - 2;
  const middle = beats.slice(1, -1);
  const middleWeight = SHORTFORM_BEATS.filter((b) => !["hook", "cta"].includes(b.id))
    .reduce((s, b) => s + b.weight, 0);
  const raw = middle.map((b) => {
    const spec = SHORTFORM_BEATS.find((x) => x.id === b.id);
    return (spec.weight / middleWeight) * remaining;
  });
  const assigned = raw.map((v) => Math.max(1, Math.floor(v)));
  let used = assigned.reduce((s, v) => s + v, 0);
  const order = raw.map((v, i) => ({ i, frac: v - Math.floor(v) })).sort((a, b) => b.frac - a.frac);
  let k = 0;
  while (used < remaining) { assigned[order[k % order.length].i]++; used++; k++; }
  while (used > remaining) {
    const idx = assigned.findIndex((v) => v > 1);
    if (idx < 0) break;
    assigned[idx]--;
    used--;
  }
  beats[0].scenes = 1;
  beats[beats.length - 1].scenes = 1;
  middle.forEach((b, i) => { b.scenes = assigned[i]; });
  return {
    format: "shortform",
    runtime: sec,
    sceneCount,
    targetWords,
    wps: DRAFT_WPS,
    sceneSec: SHORTFORM_SCENE_SEC,
    beats,
  };
}

/** Estimated read time of a scene list (spoken words / 2.6 wps, no pause added). */
export function estimateDraftDuration(scenes = []) {
  const words = (scenes || []).reduce((sum, sc) => {
    const raw = sc?.voiceover || sc?.lines?.[0]?.text || "";
    return sum + countWords(normalizeSpokenNumbers(raw));
  }, 0);
  return Math.round((words / DRAFT_WPS) * 10) / 10;
}

const clampNum = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * Ngân sách chữ cho một thời lượng kit. Đo 14/11/2026: kịch bản "hesman" 4 cảnh/41 từ ra video
 * 12,1 s dù runtime 35, vì prompt không nói tổng số từ. Hàm này là nguồn duy nhất cho số cảnh +
 * số từ, dùng chung cho prompt, cổng word-rate và vòng thử lại.
 *
 * - wordsTotal = runtime × 3,4 (tốc độ đọc thật của VieNeu).
 * - runtime < 60 s: 1 cảnh ~6 s, kẹp 4–7 cảnh; video bán hàng ≥ 5 cảnh (giữ CTA);
 *   option-compare cần 5–6 cảnh vì palette chỉ có 3–4 cột so sánh.
 * - runtime ≥ 60 s: giữ nguyên số cảnh của planShortform.
 */
export function draftBudget({ kit = "farm", runtime = 30, sales = false } = {}) {
  const sec = Math.max(1, Number(runtime) || 30);
  const wordsTotal = Math.round(sec * DRAFT_WPS_MEASURED);
  const plan = planShortform(sec);
  let sceneCount;
  if (plan) {
    sceneCount = plan.sceneCount;
  } else {
    sceneCount = clampNum(Math.round(sec / 6), 4, 7);
    if (sales) sceneCount = Math.max(sceneCount, 5);
    if (kit === "option-compare") sceneCount = clampNum(sceneCount, 5, 6);
  }
  const avg = wordsTotal / sceneCount;
  const min = Math.max(8, Math.floor(avg * 0.8));
  const max = Math.max(min, Math.min(40, Math.ceil(avg * 1.2)));
  return {
    sceneCount,
    wordsTotal,
    wordsPerScene: [min, max],
    secondsPerScene: Math.round((sec / sceneCount) * 100) / 100,
    wps: DRAFT_WPS_MEASURED,
  };
}

/**
 * Tổng từ lời đọc của một kịch bản có nằm trong ngân sách không (0,8×–1,25× wordsTotal).
 * Tách riêng để kiểm được bằng test mà không cần gọi mạng.
 */
export function checkDraftWordTotal(scenes = [], budget = null) {
  const words = (scenes || []).reduce((n, sc) => n + countWords(sc?.voiceover || sc?.lines?.[0]?.text || sc?.text || ""), 0);
  if (!budget || !Number(budget.wordsTotal)) return { ok: true, words, min: 0, max: Infinity };
  const min = Math.round(budget.wordsTotal * 0.8);
  const max = Math.round(budget.wordsTotal * 1.25);
  return { ok: words >= min && words <= max, words, min, max };
}

/**
 * Trần từ/cảnh của CỔNG TỐC ĐỘ ĐỌC — một nguồn luật độ dài duy nhất: `draftBudget`.
 * max = ceil(wordsPerScene[1] × 1.2). Trước 14/11/2026 cổng dùng số cứng ~20 từ/cảnh trong khi
 * ngân sách cho 22–24 từ/cảnh, nên cảnh đúng ngân sách vẫn bị coi là vượt và LLM phải viết lại 2 lần.
 */
export function sceneWordLimit(budget) {
  const max = Number(budget?.wordsPerScene?.[1]);
  if (!Number.isFinite(max) || max <= 0) return 15;
  return Math.max(6, Math.ceil(max * 1.2));
}

/** Số từ "đọc thành tiếng" (65W = 4 từ) — trần cảnh phải tính trên bản đọc, không phải bản viết. */
export function countSpokenWords(text) {
  const raw = String(text || "");
  return Math.max(countWords(raw), countWords(normalizeSpokenNumbers(raw)));
}

/**
 * Cổng từ/cảnh theo ngân sách (thay checkWordRate của preflight cho đường draft hiện tại).
 * autoShorten chỉ cắt khi bản nhận cuối vẫn vượt: bỏ trọn câu phụ, không cắt nửa từ.
 */
export function checkDraftSceneWords(scenes = [], limit = 15, { autoShorten = false, display = false } = {}) {
  const cap = Math.max(6, Math.round(Number(limit) || 15));
  const violations = [];
  const adjustedScenes = [];
  (scenes || []).forEach((sc, i) => {
    const id = sc?.id || `s${String(i + 1).padStart(2, "0")}`;
    const text = sc?.voiceover || sc?.lines?.[0]?.text || sc?.text || "";
    const words = countSpokenWords(text);
    if (words > cap) violations.push({ index: i, id, words, limit: cap, text });
    const voiceover = autoShorten && words > cap ? cleanSpokenLine(text, { maxWords: Math.max(6, cap - 2), display }) : text;
    adjustedScenes.push({ ...sc, voiceover, wordCount: countWords(voiceover) });
  });
  return { ok: violations.length === 0, violations, adjustedScenes, limit: cap };
}

/** Câu hook = câu ĐẦU của cảnh 1 (đúng cách bộ kiểm check-draft-speed đo). */
export function draftHookText(scenes = []) {
  const first = Array.isArray(scenes) ? scenes[0] : null;
  const text = first?.voiceover || first?.lines?.[0]?.text || first?.text || "";
  return String(text).split(/[.!?…]+/)[0].trim();
}

/**
 * Chấm MỘT bản LLM trả về. Tách lỗi cứng (đáng viết lại 1 lần) khỏi lỗi mềm (ghi nhận, KHÔNG
 * viết lại). Lỗi hook/editorial là mềm vì hệ thống còn 3 ứng viên hook và data/quality.json để
 * ghi lại; lỗi khuôn/thông số/độ dài là cứng vì không tự sửa được mà không bịa.
 */
export function evaluateDraftAttempt(parsed, {
  budget = null,
  sceneCount = 0,
  prompt = "",
  mandatorySpecs = [],
  facts = [],
  sourceText = "",
  hookMaxWords = DRAFT_HOOK_HARD_MAX_WORDS,
} = {}) {
  const hard = [];
  const soft = [];
  const limit = sceneWordLimit(budget);
  if (!parsed || !Array.isArray(parsed.scenes)) {
    hard.push("LLM không trả JSON kịch bản hợp lệ (thiếu mảng scenes)");
    return { hard, soft, scenes: [], limit, viral: null, hookWords: 0 };
  }
  const scenes = sceneCount > 0 ? parsed.scenes.slice(0, sceneCount) : parsed.scenes.slice();
  if (scenes.length < 3) hard.push(`Chỉ trả ${scenes.length} cảnh, cần ít nhất 3 cảnh`);

  // Lỗi khuôn: giữ phần cứng (thiếu voiceover, thiếu thông số bắt buộc, bịa số, CTA sai) — bỏ
  // phần hook vì hook được chọn lại từ 3 ứng viên và đo riêng bên dưới.
  const SOFT_SCHEMA = /selected_hook|hook_candidates|hook_selection|Hook "|editorial_core/i;
  const edVal = validateEditorialSchema({ ...parsed, scenes }, { prompt, mandatorySpecs });
  for (const e of edVal.errors || []) (SOFT_SCHEMA.test(e) ? soft : hard).push(e);

  const wc = checkDraftWordTotal(scenes, budget);
  if (!wc.ok) hard.push(`Tổng lời đọc ${wc.words} từ, cần ${wc.min}–${wc.max} từ (mục tiêu ${budget?.wordsTotal} từ cho ${budget?.sceneCount} cảnh)`);

  for (const v of checkDraftSceneWords(scenes, limit).violations) {
    hard.push(`Cảnh ${v.id} đọc thành ${v.words} từ (tối đa ${v.limit} từ = 1,2× ngân sách ${budget?.wordsPerScene?.[1] ?? "?"} từ/cảnh)`);
  }

  // Hook phải đo trên bản ĐỌC: "8GB" là 1 chữ nhưng đọc thành "tám gi-ga-bai" (2 từ), nên câu
  // 14 chữ có thể thành 15 từ sau khi normalize — đúng cách bộ kiểm đo kịch bản cuối.
  const hookWords = countSpokenWords(draftHookText(scenes));
  const selectedWords = countSpokenWords(String(parsed?.hook_selection?.selected_hook || ""));
  if (hookWords > hookMaxWords || selectedWords > hookMaxWords) {
    hard.push(`Câu hook ${Math.max(hookWords, selectedWords)} từ (tối đa ${hookMaxWords} từ)`);
  }

  // 21/12/2026: lời dặn của người dùng ("không bịa giá", "không claim sức khoẻ", "dẫn nguồn") là ràng buộc,
  // không phải nội dung. LLM chép nguyên vào lời đọc/chữ trên hình (kit farm lượt đổi mẫu) = lỗi CỨNG, viết lại.
  const INSTRUCTION_RE = /\b(không bịa|không claim|không nêu giá|không ghi giá|ghi credit|dẫn nguồn|có giấy phép|nhạc có giấy phép|ảnh cc)\b/iu;
  for (const sc of scenes) {
    const texts = [sc?.voiceover, sc?.onScreen, sc?.on_screen, sc?.title, ...(Array.isArray(sc?.lines) ? sc.lines.map((l) => l?.text) : [])];
    const hit = texts.find((t) => typeof t === "string" && INSTRUCTION_RE.test(t));
    if (hit) hard.push(`Cảnh ${sc?.id ?? "?"} chép lời dặn của người dùng lên video ("${String(hit).slice(0, 60)}"): đó là ràng buộc, không đọc/ghi ra; viết nội dung thật`);
  }

  // Điểm viral là lỗi MỀM: không gây viết lại, chỉ ghi vào data/quality.json.
  const viral = scoreViralReadiness({ scenes });
  if (!viral.ok) {
    for (const r of viral.reasons) soft.push(`Điểm viral ${viral.score}/10 — ${r}`);
  }
  // Bỏ từ giới hạn khi nói con số lấy từ nguồn ("lên đến 46" viết thành "chạm 46") = lỗi CỨNG,
  // vì bản đọc/board đã biến con số tối đa của nguồn thành con số chắc chắn.
  if (Array.isArray(facts) && facts.length) {
    const units = textUnits({ title: parsed.title, scenes });
    for (const p of hedgeProblems(facts, units)) hard.push(p);
    for (const p of unsourcedNumbers(facts, `${prompt} ${sourceText}`, units)) hard.push(p);
    for (const p of overclaimProblems(facts, `${prompt} ${sourceText}`, units)) hard.push(p);
  } else {
    for (const p of unsourcedMoney(`${prompt} ${sourceText}`, textUnits({ title: parsed.title, scenes }))) hard.push(p);
  }
  return { hard, soft, scenes, limit, viral, hookWords };
}

/** Chọn bản tốt hơn trong 2 bản: ít lỗi cứng trước, rồi ít lỗi mềm; hoà thì giữ bản đầu. */
export function pickBestDraftAttempt(attempts = []) {
  let best = null;
  attempts.forEach((a, i) => {
    if (!a || !a.parsed) return;
    if (!best) {
      best = { ...a, index: i };
      return;
    }
    const delta = (a.hard.length - best.hard.length) || (a.soft.length - best.soft.length);
    if (delta < 0) best = { ...a, index: i };
  });
  return best;
}

/** Chủ đề kể chuyện/hoài niệm/nhân vật: dùng nhịp kể thay khung vấn đề → nguyên nhân → lợi ích. */
export function isStoryTopic({ kit = "farm", intent = "knowledge" } = {}) {
  return ["comic", "kids-story", "profile-intro"].includes(kit) || intent === "story";
}

export const HOOK_BAIT_SIGNALS = [
  /\d/, // con số cụ thể
  /(sai|sai lầm|mất|tốn|chậm|hỏng|nứt|bong|đứt|phí|đừng|nhầm|kém)/i, // mất mát / sai lầm
  /(thay vì|nhưng|không phải|so với|hay bị|hơn|kém)/i, // đối lập
  /(hay|hoặc)\b[^.!?]*\?/i, // câu hỏi lựa chọn
  /(bạn|anh|chị|em)\b[^.!?]*\?/i, // hỏi trực diện
];
const HOOK_EXTRA_BANNED = [/trong video này/i, /video này/i, /video dưới đây/i];

/** Luật 30%: hook phải là "video mồi" cho người xem chỉ quan tâm ~30%. */
export function validateHookBait(text) {
  const hook = String(text || "").trim();
  const errors = [];
  if (!hook) {
    errors.push("hook rỗng");
    return { ok: false, errors };
  }
  for (const re of [...BANNED_HOOK_CLICHES, ...HOOK_EXTRA_BANNED]) {
    if (re.test(hook)) errors.push(`hook mở đầu sáo rỗng (${re.source})`);
  }
  const words = countWords(hook);
  if (words > 12) errors.push(`hook dài ${words} từ (tối đa 12 từ cho 3 giây đầu)`);
  if (!HOOK_BAIT_SIGNALS.some((re) => re.test(hook))) {
    errors.push("hook thiếu tín hiệu mồi (số / mất mát / đối lập / câu hỏi lựa chọn)");
  }
  return { ok: errors.length === 0, errors };
}

const readJson = (p, d = null) => { try { return JSON.parse(readFileSync(p, "utf8")); } catch { return d; } };

// ── Bảng phát âm: chữ hiển thị giữ chính tả, phiên âm chỉ cho giọng đọc (14/11/2026) ──────────
// Lỗi C (HANDOFF 14/11, ca tech "Giải thích Wi-Fi 7"): model phiên âm vào lời đọc nên phụ đề hiện
// "oai phai 7", "chín phẩy sáu Gbps". Từ đây chữ hiển thị (voiceover / lines[].text /
// on_screen_text) giữ ĐÚNG chính tả; cách đọc tiếng Việt chỉ nằm trong script.json "pronounce"
// (lõi applyPronounce gắn line.say cho TTS) hoặc line.say do file này ghi khi cần đọc số.
const PRONOUNCE_DEFAULTS_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), "pronounce-vi.json");
let pronounceDefaultsCache = null;

/** Bảng phát âm mặc định của máy (pronounce-vi.json). Đọc lười; lỗi thì coi như rỗng. */
export function readDefaultPronounce() {
  if (pronounceDefaultsCache) return pronounceDefaultsCache;
  try {
    const data = JSON.parse(readFileSync(PRONOUNCE_DEFAULTS_PATH, "utf8"));
    pronounceDefaultsCache = data && typeof data === "object" && !Array.isArray(data)
      ? Object.fromEntries(Object.entries(data).filter(([w, s]) => String(w).trim() && typeof s === "string" && s.trim()))
      : {};
  } catch {
    pronounceDefaultsCache = {};
  }
  return pronounceDefaultsCache;
}

const escapeRegExp = (w) => String(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const WORD_CHAR = String.raw`\p{L}\p{N}\p{M}_`;
const wholeWordRe = (word, flags = "giu") => new RegExp(`(?<![${WORD_CHAR}])${escapeRegExp(word)}(?![${WORD_CHAR}])`, flags);
const countWholeWord = (word, text, flags) => (String(text || "").match(wholeWordRe(word, flags)) || []).length;

/** Thuật ngữ có xuất hiện NGUYÊN TỪ trong text không (cùng luật biên với respell của lõi). */
export function pronounceTermInText(word, text) {
  const w = String(word || "").trim();
  if (!w) return false;
  // Viết tắt ngắn toàn chữ hoa (AI, CPU…) khớp đúng chữ hoa, để "ai" trong câu tiếng Việt
  // ("ai cũng biết") không bị coi là thuật ngữ.
  return wholeWordRe(w, /^[A-Z]{2,3}$/.test(w) ? "gu" : "giu").test(String(text || ""));
}

/**
 * Gộp bảng phát âm: bảng mặc định (CHỈ từ có xuất hiện trong lời đọc) < `pronounce` model trả.
 * Trả { "<từ y như trong lời đọc>": "<cách đọc tiếng Việt>" }.
 */
export function mergePronounce({ text = "", model = {}, defaults = readDefaultPronounce() } = {}) {
  const out = {};
  for (const [word, said] of Object.entries(defaults || {})) {
    const w = String(word || "").trim();
    const s = String(said || "").trim();
    if (!w || !s || !pronounceTermInText(w, text)) continue;
    // Lõi respell không phân biệt hoa/thường: nếu cùng chữ đó còn xuất hiện viết thường (từ
    // tiếng Việt "ai", "ram"…) thì bỏ khỏi bảng để giọng đọc không đọc sai cả câu.
    if (/^[A-Z]{2,3}$/.test(w) && countWholeWord(w, text, "giu") !== countWholeWord(w, text, "gu")) continue;
    out[w] = s;
  }
  for (const [word, said] of Object.entries(model && typeof model === "object" ? model : {})) {
    const w = String(word || "").trim();
    const s = typeof said === "string" ? said.trim() : "";
    if (w && s) out[w] = s;
  }
  return out;
}

/**
 * Hậu kiểm tất định: đổi ngược chữ phiên âm về chính tả chuẩn trước khi ghi ("oai phai" → "Wi-Fi").
 * Chỉ đụng giá trị có trong bảng; chấp nhận biến thể gạch nối/khoảng trắng giữa các tiếng.
 */
export function revertPhoneticSpelling(text, table = {}) {
  let out = String(text || "");
  const pairs = Object.entries(table || {})
    .map(([word, said]) => [String(word || "").trim(), String(said || "").trim()])
    .filter(([word, said]) => word.length >= 2 && said.length >= 3)
    .filter(([word, said]) => word.toLowerCase() !== said.toLowerCase())
    // Cụm dài trước để "gi-ga-bít mỗi giây" không bị cụm ngắn ăn mất.
    .sort((a, b) => b[1].length - a[1].length);
  for (const [word, said] of pairs) {
    const body = said.split(/[\s-]+/).filter(Boolean).map(escapeRegExp).join(String.raw`[\s-]+`);
    out = out.replace(new RegExp(`(?<![${WORD_CHAR}])${body}(?![${WORD_CHAR}])`, "giu"), word);
  }
  return out;
}

// Cổng LLM duy nhất (luật anh Long 13/11/2026): deepseek/deepseek-v4.1-flash qua
// tools/llm/gateway.mjs. Không còn proxy 9788, agy CLI, Cloud LLM hay command-code trực tiếp.

/**
 * Tên `callGemmaChat` giữ lại để server.mjs / framejam-bridge.mjs / viral-kits-engine.mjs /
 * test-pipeline-upgrade.mjs không phải sửa call site. Ruột là cổng chung, trả về chuỗi nội dung
 * (kiểu cũ) hoặc null khi cổng lỗi. `throwOnError: true` thì ném lỗi của cổng (vd "timeout") để nơi
 * gọi phân biệt được hết giờ với JSON hỏng.
 */
export async function callGemmaChat(messages, opts = {}) {
  let res;
  try {
    res = await chat({
      caller: opts.caller || "simple-draft",
      messages,
      json: opts.json ?? true,
      // Đường viết kịch bản truyền 12000 (xem DRAFT_MAX_TOKENS); caller khác giữ 8000 như cũ.
      maxTokens: Number(opts.maxTokens) > 0 ? Number(opts.maxTokens) : 8000,
      timeoutMs: opts.timeoutMs ?? 180000,
      attempts: 2,
      ...(opts.reasoning ? { reasoning: opts.reasoning } : {}),
    });
  } catch (err) {
    if (opts.throwOnError) throw err;
    return null;
  }
  if (res.ok) return res.text;
  if (opts.throwOnError) throw new Error(res.error || "LLM lỗi");
  return null;
}

/**
 * Clean and parse JSON returned from LLM.
 */
export function parseGemmaJson(raw) {
  if (!raw || typeof raw !== "string") return null;
  let text = raw.trim();
  text = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start >= 0 && end > start) {
    text = text.slice(start, end + 1);
  }
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/**
 * System prompt for Unified Editorial & Hook generation.
 */
// Trí tuệ học hỏi từng ngày: bơm bài học + điểm YouTube Public vào system prompt.
import { injectLearning } from "./intelligence-ledger.mjs";

export function getDraftSystemPrompt(kit = "farm", intent = "knowledge", opts = {}) {
  const ctaGuidance = intent === "sales"
    ? "Cảnh cuối gắn CTA mua hàng / đặt hàng / nhắn tin một cách tự nhiên."
    : "Cảnh cuối gắn CTA lưu video / theo dõi kênh (CẤM nhồi 'Liên hệ ngay' vào video kiến thức).";

  const basePrompt = `Bạn là Giám đốc Sáng tạo kiêm Biên tập viên kịch bản video ngắn (TikTok/Reels/Shorts 9:16) cho bộ dựng "${kit}".
Mục tiêu: giữ chân người xem ngay 3 giây đầu, viết như người thật nói, tuyệt đối không sáo rỗng, nhịp 2.5–3 từ/giây.

Xuất DUY NHẤT một JSON hợp lệ, KHÔNG suy nghĩ, KHÔNG giải thích, KHÔNG markdown ngoài JSON:
{
  "editorial_core": {
    "target_audience": "Người xem cụ thể là ai",
    "pain_or_curiosity": "Vấn đề họ đang gặp hoặc điều khiến họ tò mò nhất",
    "core_message": "1 thông điệp duy nhất cần đọng lại"
  },
  "hook_selection": {
    "hook_candidates": [
      { "angle": "pain_or_mistake", "text": "Câu hook đánh thẳng vào nỗi đau/sai lầm (dưới 12 từ)" },
      { "angle": "result_or_stat", "text": "Câu hook nêu kết quả/con số đắt giá (dưới 12 từ)" },
      { "angle": "curiosity_question", "text": "Câu hook hỏi trúng tâm lý (dưới 12 từ)" }
    ],
    "selected_hook": "Chọn câu sắc bén nhất trong 3 câu trên",
    "selection_reason": "Lý do chọn ngắn gọn"
  },
  "title": "Tiêu đề video dưới 30 ký tự",
  "pronounce": { "Wi-Fi": "oai phai", "CapCut": "cáp cắt" },
  "scenes": [
    {
      "id": "s01",
      "scene_type": "hook",
      "voiceover": "Câu thoại mở đầu (dùng selected_hook), 8–11 từ",
      "on_screen_text": "Chữ màn hình 3–6 từ, dưới 40 ký tự",
      "highlight_word": "từ đắt nhất trong câu, đúng như nó được ĐỌC",
      "motion_preset": "hero | card | text | popout | counter",
      "sfx_cue": "pop | whoosh | impact | tick | riser",
      "visual_prop": "đạo cụ/hình ảnh nên hiện, hoặc null"
    }
  ]
}

LOẠI CẢNH ĐƯỢC PHÉP (scene_type, chọn đúng 1 trong 19): hook · label · photo · illus · howto · tips · offer · stats · feature · statement · outro · compare · figure · formula · reveal · choice · stairs · balance · power.
Chọn loại theo NỘI DUNG cảnh, đừng lặp một loại cho cả video: cảnh nêu con số dùng stats/figure, cảnh so sánh dùng compare, cảnh chốt dùng offer/outro.
Trường highlight_word phải là từ CÓ trong câu thoại sau khi đọc số (viết "oát" chứ không phải "65W" nếu máy đọc thành "sáu mươi lăm oát").

QUY TẮC BIÊN TẬP BẮT BUỘC:
1. CẤU TRÚC 4–5 CẢNH THEO MẠCH NHÂN QUẢ:
   - Cảnh 1 (Hook): đánh thẳng vào nỗi đau, túi tiền hoặc sai lầm cụ thể của người xem. CẤM mở đầu sáo rỗng: "Bạn có biết", "Trong thời đại ngày nay", "Hôm nay chúng ta sẽ tìm hiểu", "Chào mừng các bạn", "Xin chào mọi người", "Trong video này".
   - Cảnh 2 (Nguyên nhân/khác biệt cốt lõi): giải thích TẠI SAO, kèm thông số hoặc giá tiền thật.
   - Cảnh 3 (Bằng chứng/giá trị quy đổi): quy con số ra thứ người xem cảm được (một lần sạc, một chuyến đi, một tháng lãi…).
   - Cảnh 4 (Kết luận/CTA): chốt hành động tự nhiên.
2. VĂN PHONG ĐỜI THƯỜNG, TRỰC DIỆN, GIÀU HÌNH ẢNH. TUYỆT ĐỐI CẤM văn dịch máy và từ trừu tượng, ví dụ cấm: "tối ưu hóa", "lực căng ổn định", "trải nghiệm tuyệt vời", "giải pháp toàn diện", "nâng tầm đẳng cấp", "mang lại giá trị vượt trội", "hệ sinh thái", "đột phá".
   Sai kiểu máy dịch: "Vật liệu sẽ bị vỡ do thiếu thông số chính xác." → Đúng kiểu người nói: "Chỉnh sai một chút là lớp in nứt, đổ cả tiếng công."
3. SỐ LIỆU (mandatory_specs): mọi giá tiền/thông số NGƯỜI DÙNG ĐƯA phải xuất hiện trong voiceover, ít nhất 75% (bắt buộc có giá + thông số chính). TUYỆT ĐỐI KHÔNG bịa thêm con số/claim không có trong đề (không "gấp ba lần", không "230 độ C", không thêm giá khác).
4. TÁCH voiceover (lời đọc, 8–11 từ, văn nói) và on_screen_text (3–6 từ khoá đắt, < 40 ký tự, KHÔNG chép nguyên voiceover). ĐỘ DÀI TÍNH THEO SỐ TỪ SAU KHI ĐỌC: "65W" = 4 từ ("sáu mươi lăm oát"), "350k" = 6 từ ("ba trăm năm mươi nghìn đồng"), "0.02mm" = 6 từ. Trần cứng là 15 từ sau khi đọc, nên câu chứa 1 giá + 1 thông số chỉ được thêm 4–5 từ khác. Ví dụ ĐÚNG: "GaN 65W giá 350k, sạc gọn." (14 từ).
   Mỗi cảnh phải có on_screen_text RIÊNG, cụ thể theo đúng nội dung cảnh đó (tên nhân vật/sự kiện/con số/đối tượng). CẤM chữ chung chung: "Chi tiết", "Tổng quan", "Nội dung", "Phần N", "Giới thiệu".
5. SỐ ĐỌC: cứ viết ĐÚNG con số gốc như đề (350k, 65W, 0.02mm, 300mm/s, 16GB); hệ thống tự đọc số hộ bạn. KHÔNG tự đổi số sang chữ (đừng viết "ba trăm năm mươi nghìn đồng", đừng viết "mười hai oát"), KHÔNG đổi đơn vị (đừng viết "oát" thay "W"), KHÔNG bịa thông số không có trong đề.
6. CHỮ HIỂN THỊ GIỮ CHÍNH TẢ CHUẨN (bắt buộc): "voiceover" và "on_screen_text" viết ĐÚNG tên riêng/thuật ngữ/số y như đề — "Wi-Fi 7", "Wi-Fi 6", "AI", "CapCut", "9,6 Gbps", "320 MHz". TUYỆT ĐỐI KHÔNG phiên âm vào hai trường đó (cấm "oai phai", "ây ai", "cáp cắt", "chín phẩy sáu"). Cách đọc tiếng Việt chỉ đặt ở trường "pronounce" cấp gốc JSON: { "<thuật ngữ y như trong lời đọc>": "<cách đọc tiếng Việt>" } — chỉ cho tên riêng/viết tắt/ký hiệu dễ đọc sai; không có thì để {}.
7. CTA: ${ctaGuidance}
${getKitViralPromptBlock(kit)}

VÍ DỤ MẪU 1 — QUẢNG CÁO SO SÁNH (điểm 10/10, mỗi cảnh đọc dưới 15 từ):
Đề: so sánh sạc GaN 65W 3 cổng giá 350k với sạc thường 20W 1 cổng giá 180k khi đi công tác.
- Cảnh 1: "Đi công tác, anh mang một củ sạc hay hai cục?"
- Cảnh 2: "GaN 65W giá 350k, sạc gọn."
- Cảnh 3: "Sạc thường 20W giá 180k, chậm hơn."
- Cảnh 4: "Đi xa chọn 65W cho nhẹ túi. Lưu lại nhé."

VÍ DỤ MẪU 2 — GIẢI THÍCH KỸ THUẬT (điểm 10/10, mỗi cảnh đọc dưới 15 từ):
Đề: cuộn nhựa in 3D PETG 300mm/s, 1kg, sai số 0.02mm, giá 280k.
- Cảnh 1: "In PETG ở 300mm/s hay bị kéo sợi, đứt."
- Cảnh 2: "PETG cần nhiệt ổn định, chạy ẩu là lớp đầu bong ngay."
- Cảnh 3: "Sai số 0.02mm đủ làm mối ghép không khít."
- Cảnh 4: "Cuộn 1kg giá 280k, in êm. Lưu nhé."`;

  // Bơm bài học gần nhất + điểm YouTube Public của kit (nếu có sổ não) trước khi trả về.
  const withLearning = (prompt) => injectLearning(prompt, { kitId: kit });
  // Chủ đề kể chuyện/hoài niệm/nhân vật: nhịp kể thay khung "vấn đề → nguyên nhân → lợi ích".
  // Khung bán hàng bị ép lên chủ đề này đẩy LLM bịa góc (14/11: "Cất Hesman sai chỗ…").
  const rhythmRule = opts?.story
    ? `

NHỊP KỂ CHUYỆN (THAY khung 4–5 cảnh nhân quả ở trên — chủ đề này không bán hàng, không giải thích kỹ thuật):
- Cảnh 1 HOOK: một chi tiết cụ thể gây tò mò (mốc thời gian, con số, tên nhân vật) — câu hook ≤ 12 từ.
- Cảnh 2 BỐI CẢNH: ai, khi nào, ở đâu — đúng 1 chi tiết thật.
- Cảnh giữa CHI TIẾT BẤT NGỜ: lấy từ SỰ THẬT CÓ NGUỒN; không có nguồn thì kể cảm xúc, TUYỆT ĐỐI không bịa mốc/số/tên.
- Cảnh cuối CẢM XÚC/KẾT: đọng lại một cảm xúc hoặc câu hỏi; CTA nhẹ (lưu video / theo dõi).
- KHÔNG ép "nguyên nhân gốc", "lợi ích", "giá tiền" lên chủ đề kể chuyện.`
    : "";
  // Khi có ngân sách chữ (draftBudget): trần 8–11 từ/cảnh ở trên là của short-form cũ và làm
  // video ngắn hơn thời lượng kit. Khối này nói rõ luật mới thay thế, không xoá luật cũ.
  const lengthRule = opts?.budget
    ? `

LUẬT ĐỘ DÀI THEO THỜI LƯỢNG KIT (thay cho trần 8–11 từ/cảnh và khung 4–5 cảnh ở trên):
- Đúng ${opts.budget.sceneCount} cảnh, tổng lời đọc khoảng ${opts.budget.wordsTotal} từ (~${opts.budget.secondsPerScene} s/cảnh).
- Mỗi cảnh ${opts.budget.wordsPerScene[0]}–${opts.budget.wordsPerScene[1]} từ, viết thành 1–2 CÂU NGẮN (mỗi câu ≤ 15 từ), chấm/phẩy rõ để giọng đọc ngắt nghỉ.
- Câu hook (câu đầu cảnh 1) ≤ 12 từ, có tín hiệu mồi: con số, mất mát/sai lầm, đối lập, hoặc câu hỏi lựa chọn. Đếm cả từ đọc ra từ số: "8GB" đọc thành "tám gi-ga-bai" là 2 từ.
- Tổng từ cả kịch bản phải nằm trong ${Math.round(opts.budget.wordsTotal * 0.8)}–${Math.round(opts.budget.wordsTotal * 1.25)} từ (đếm trên câu viết, trước khi số được đọc thành chữ).
- Câu ngắn, nhiều câu — KHÔNG kéo dài một câu cho đủ chữ. Không thêm câu đệm vô nghĩa.`
    : "";

  if (!opts?.shortform) return withLearning(basePrompt + rhythmRule + lengthRule);
  return withLearning(`${basePrompt}
${rhythmRule}

LUẬT HOOK 30% (video mồi) — BẮT BUỘC:
- Người xem chỉ quan tâm ~30% vẫn phải dừng lướt. Cảnh 1 là "video mồi": hình ảnh/câu nói cụ thể (con số, mất tiền, sai lầm, đối lập, câu hỏi lựa chọn) — đứng một mình vẫn hiểu, không đòi kiến thức nền, không hỏi lại đề bài.
- CẤM mở đầu: "Bạn có biết", "Trong thời đại ngày nay", "Hôm nay chúng ta", "Chào mừng các bạn", "Xin chào mọi người", "Trong video này".
- Hook ≤ 12 từ; chữ màn hình hook ≤ 5 từ, đọc được khi không bật tiếng.
- Cấu trúc 60–90s MỘT LUẬN ĐỀ duy nhất: Hook mồi (0–3s) → Luận đề → Luận điểm 1 + bằng chứng → Luận điểm 2 → Phản biện/nuance → Khung quyết định → CTA. Không nhồi nhiều luận đề.
- Cứ 7–10s phải có re-hook (con số mới, đối lập, câu hỏi tu từ, đổi hình); không cảnh nào quá 10s.
- Mỗi voiceover 8–12 từ; không tính thời gian chết (logo/intro/subscribe).${lengthRule}`);
}

/**
 * Build the user prompt as an explicit per-scene brief.
 * A bare "write N scenes from this" made small local models copy the question back
 * instead of explaining it, and skip the closing CTA.
 */
/**
 * Khối sự thật có nguồn (data/research.json) để nhét vào user prompt.
 * Có facts: chỉ được dùng facts + câu người dùng. Không fact: cấm nêu số liệu/chi tiết không chắc.
 */
export function buildResearchPromptBlock(research) {
  const facts = Array.isArray(research?.facts)
    ? research.facts.filter((f) => f && String(f.text || "").trim())
    : [];
  if (!facts.length) {
    return `SỰ THẬT CÓ NGUỒN: không có. Đây là video kể chuyện/cảm xúc: TUYỆT ĐỐI KHÔNG nêu số liệu, năm, tên riêng hay chi tiết cụ thể nào ngoài câu người dùng; không suy đoán, không bịa.`;
  }
  const lines = facts.slice(0, 8).map((f) => `- ${String(f.text).trim()} — Nguồn: ${String(f.source?.title || f.source?.url || "nguồn đã đọc").trim()}`);
  const unknownNote = research?.unknown
    ? `\n- Phần chưa có trong danh sách trên là chưa chắc: viết theo lối kể chuyện/cảm xúc, KHÔNG nêu số liệu hay chi tiết không chắc.`
    : "";
  return `SỰ THẬT CÓ NGUỒN (chỉ được dùng những điều dưới đây hoặc điều người dùng nói; không bịa thêm):
${lines.join("\n")}
- Số liệu, năm, tên riêng và mọi khẳng định cụ thể CHỈ được lấy từ danh sách này hoặc từ câu người dùng.${unknownNote}
- GIỮ TỪ GIỚI HẠN: sự thật nào có "khoảng", "gần", "lên đến", "tối đa", "hơn", "có lúc", "một số", "có thể"… thì lời đọc, chữ trên màn hình và chữ trên bảng nhắc tới con số hay ý đó PHẢI giữ từ đó. Ví dụ nguồn "Wi-Fi 7 lên đến 46 Gbps": lời đọc "Wi-Fi 7 lên đến 46 Gbps", màn hình/bảng "Tối đa 46 Gbps" (sai: "Wi-Fi 7 chạm 46 Gbps"). Không biến con số tối đa/lý thuyết thành con số chắc chắn.
- KHÔNG ĐỔI VIỆC: tính năng, số liệu của tên nào chỉ gán cho đúng tên đó; giữ đúng động từ của nguồn (nguồn "hỗ trợ chỉnh sửa video 4K" thì không viết "xuất video 4K").
- KHÔNG THÊM KHẲNG ĐỊNH: không tự thêm "không cần…", "luôn", "duy nhất", "mọi", "tốt nhất", chi tiết cấu tạo hay con số mà danh sách trên không có. Lựa chọn chưa có sự thật riêng (vd "AI editor") thì chỉ nói điều người dùng đã nêu hoặc nhận định chung có rào ("thường", "tuỳ công cụ"), không mượn tính năng của tên khác. Nguồn nêu ví dụ ("các thiết bị như smartphone, laptop") thì giữ chữ "như", không đổi thành "mọi máy", "khắp nơi", "ai cũng".`;
}

export function buildDraftUserPrompt({ kit, intent, sceneCount, prompt, feedback = "", mandatoryTokens = [], plan = null, factsBlock = "", budget = null, story = false, sellerOutline = null }) {
  const outline = [];
  if (plan?.beats?.length) {
    outline.push(`LUẬT 30%: hook phải giữ được người xem chỉ quan tâm ~30% (video mồi) — đứng một mình vẫn hiểu, không đòi kiến thức nền, không hỏi lại đề bài.`);
    plan.beats.forEach((b) => {
      outline.push(`- ${b.label} — ${b.scenes} cảnh (${b.fromSec}–${b.toSec}s): ${SHORTFORM_BEAT_GUIDE[b.id] || ""}`);
    });
    outline.push(`- Tổng cộng ${plan.sceneCount} cảnh, đọc khoảng ${plan.runtime}s (~${budget?.wordsTotal ?? plan.targetWords} từ). Cảnh 1 dùng selected_hook; cảnh cuối là CTA.`);
  } else if (story) {
    // Nhịp kể cho chủ đề kể chuyện/hoài niệm/nhân vật: hook → bối cảnh → chi tiết bất ngờ → cảm xúc.
    outline.push(`- Cảnh 1 (HOOK): một chi tiết cụ thể gây tò mò (mốc thời gian, con số, tên nhân vật), ≤ 12 từ.`);
    if (sceneCount >= 2) outline.push(`- Cảnh 2 (BỐI CẢNH): ai, khi nào, ở đâu — đúng 1 chi tiết thật.`);
    const surprises = Math.max(0, sceneCount - 3);
    for (let i = 0; i < surprises; i++) {
      outline.push(`- Cảnh ${i + 3} (CHI TIẾT BẤT NGỜ): một chi tiết thật lấy từ SỰ THẬT CÓ NGUỒN; không có nguồn thì kể cảm xúc, KHÔNG bịa mốc/số/tên.`);
    }
    if (sceneCount >= 3) outline.push(`- Cảnh ${sceneCount} (CẢM XÚC/KẾT): đọng lại một cảm xúc hoặc câu hỏi; CTA nhẹ (lưu video/theo dõi).`);
    if (budget) outline.push(`- Tổng lời đọc khoảng ${budget.wordsTotal} từ cho ${sceneCount} cảnh (~${budget.secondsPerScene} s/cảnh).`);
  } else {
    if (Array.isArray(sellerOutline) && sellerOutline.length) {
      outline.push(...sellerOutline);
    } else {
      outline.push(`- Cảnh 1 (hook): câu móc 3 giây, KHÔNG phải câu hỏi lặp lại đề bài.`);
      const middle = Math.max(0, sceneCount - 2);
      for (let i = 0; i < middle; i++) {
        const idx = i + 2;
        if (intent === "knowledge") {
          if (i === 0) outline.push(`- Cảnh ${idx}: NGUYÊN NHÂN gốc — cơ chế/vật lý đằng sau hiện tượng.`);
          else if (i === 1) outline.push(`- Cảnh ${idx}: SỐ LIỆU so sánh — nêu con số cụ thể (ví dụ nhiệt độ mềm/chuyển thuỷ tinh) để chứng minh.`);
          else outline.push(`- Cảnh ${idx}: HỆ QUẢ thực tế khi chọn sai.`);
        } else {
          outline.push(`- Cảnh ${idx}: lợi ích/đặc điểm bán hàng cụ thể.`);
        }
      }
      if (sceneCount >= 2) {
        outline.push(`- Cảnh ${sceneCount} (cuối): kết luận hành động được + CTA ${intent === "sales" ? "đặt mua" : "lưu video"}.`);
      }
    }
    if (budget) {
      outline.push(`- Tổng lời đọc khoảng ${budget.wordsTotal} từ cho ${sceneCount} cảnh (~${budget.secondsPerScene} s/cảnh).`);
    }
  }

  const dataRule = intent === "knowledge" && !story
    ? `\nYÊU CẦU NỘI DUNG: Đây là video kiến thức. BẮT BUỘC giải thích cơ chế và nêu ÍT NHẤT MỘT con số kỹ thuật cụ thể (nhiệt độ, thông số) trong phần thân. TUYỆT ĐỐI KHÔNG lặp lại nguyên câu hỏi của người dùng thành nội dung cảnh.

VÍ DỤ MẪU VỀ VĂN PHONG (chỉ bắt chước cách viết + cách nêu số, KHÔNG chép nội dung):
- Cảnh 2: "Nhựa PLA mềm dần từ khoảng 60 độ C."
- Cảnh 3: "PETG giữ cứng tới khoảng 80 độ C."
- Cảnh 4: "Vậy ngoài trời nắng, chọn PETG. Lưu video để dùng sau."`
    : "";

  const retryRule = feedback
    ? budget
      ? `\nLƯU Ý SỬA LỖI LẦN TRƯỚC: ${feedback}.
- Giữ đúng ngân sách: tổng ~${budget.wordsTotal} từ, mỗi cảnh ${budget.wordsPerScene[0]}–${budget.wordsPerScene[1]} từ, chia thành câu ngắn (mỗi câu ≤ 15 từ).
- Câu hook (câu đầu cảnh 1) ≤ 12 từ, tính cả từ đọc ra từ số.
- KHÔNG rút cảnh xuống 7–9 từ: video sẽ ngắn hơn thời lượng đặt.`
      : `\nLƯU Ý SỬA LỖI LẦN TRƯỚC: ${feedback}.
- Rút mỗi voiceover còn 7–9 từ GỐC. Đếm theo SỐ TỪ SAU KHI ĐỌC: "65W" = 4 từ, "350k" = 6 từ, "0.02mm" = 6 từ.
- Câu chứa cả giá và công suất chỉ được thêm tối đa 4 từ khác. Ví dụ ĐÚNG: "GaN 65W giá 350k, sạc gọn."`
    : "";

  const mandatoryRule = mandatoryTokens.length
    ? `\nDANH SÁCH THÔNG SỐ BẮT BUỘC (mandatory_tokens): ${JSON.stringify(mandatoryTokens)}
- Phải dùng ÍT NHẤT 75% số thông số trên; BẮT BUỘC có giá tiền và thông số kỹ thuật chính trong voiceover.
- CẤM bịa thêm con số/claim không có trong danh sách (không "gấp ba lần", không "230 độ C", không tự thêm giá khác).
- Giữ đúng giá trị như đề (350k, 65W, 0.02mm…); hệ thống sẽ đọc số hộ bạn.`
    : "";

  // Hợp đồng "board" (bảng hình) chỉ dạy cho 2 kit có bộ dựng bảng: tech + option-compare.
  const boardSpec = boardPromptSpec(kit, { sceneCount });
  const boardBlock = boardSpec ? `\n\n${boardSpec}` : "";
  // Kit option-compare: đề bài đã nêu đúng 3–4 lựa chọn thì chốt danh sách đó, không cho LLM bịa thêm.
  const listedNames = kit === "option-compare" ? listedOptions(prompt) : [];
  const listedBlock = listedNames.length >= 3 && listedNames.length <= 4
    ? `\n\nNgười dùng đã nêu đúng ${listedNames.length} lựa chọn: ${listedNames.join(", ")}. Chỉ so sánh đúng các lựa chọn này theo thứ tự đó, KHÔNG thêm lựa chọn khác; "options" dùng đúng các tên này.`
    : "";

  return `Viết kịch bản video dọc ${sceneCount} cảnh cho bộ dựng "${kit}".

Dàn cảnh bắt buộc:
${outline.join("\n")}

Đề bài người dùng: ${prompt}${mandatoryRule}${dataRule}${retryRule}
${factsBlock ? `\n${factsBlock}\n` : ""}
Ràng buộc kỹ thuật khi xuất JSON:
${budget
    ? `- Tổng "voiceover" của cả video khoảng ${budget.wordsTotal} từ (chấp nhận ${Math.round(budget.wordsTotal * 0.8)}–${Math.round(budget.wordsTotal * 1.25)} từ).
- Mỗi "voiceover": ${budget.wordsPerScene[0]}–${budget.wordsPerScene[1]} từ, viết thành 1–2 câu ngắn, mỗi câu ≤ 15 từ, có dấu chấm/phẩy để ngắt nghỉ.
- Câu ngắn, nhiều câu — không kéo dài một câu cho đủ chữ; không thêm câu đệm vô nghĩa.`
    : `- Mỗi "voiceover": 8–11 từ (TUYỆT ĐỐI không quá 11 từ; đếm trên câu viết gốc, trước khi số được đọc thành chữ).`}
- Mỗi "on_screen_text": 3–6 từ, dưới 40 ký tự, KHÔNG trùng nguyên văn voiceover.
- "voiceover"/"on_screen_text" giữ ĐÚNG chính tả thương hiệu, thuật ngữ, số (Wi-Fi 7, AI, CapCut, 9,6 Gbps); KHÔNG phiên âm vào đó. Cách đọc tiếng Việt để ở trường gốc "pronounce": { "<thuật ngữ y như trong lời đọc>": "<cách đọc>" }; không có thuật ngữ khó đọc thì "pronounce": {}.
- Trả về đúng ${sceneCount} phần tử trong "scenes".${boardBlock}${listedBlock}`;
}

/**
 * If the raw (pre-normalization) voiceover line carries a price, return a short
 * numeric on-screen label ("Giá 450K/lít") so the 38-char screen limit can never
 * chop the amount into a wrong number. Returns "" when there is no price.
 */
export function priceOnScreenText(rawText) {
  const raw = String(rawText || "");
  if (!raw) return "";
  // NOTE: \b is ASCII-only, so it fails right after "đ". Use a letter/digit lookahead instead.
  const m = raw.match(/(\d{1,3}(?:[.,]\d{3})+|\d{2,7})\s*(k|nghìn|ngàn|vnđ|đồng|đ)(?![\p{L}\p{N}])\s*(?:(?:\/\s*)|(?:một\s+))?(lít|chai|hộp|gói|kg|cái|chiếc)?/iu);
  if (!m) return "";
  const amount = m[1].replace(/[.,](?=\d{3}(?!\d))/g, "");
  const isK = /k|nghìn|ngàn/i.test(m[2] || "");
  const numeric = Number(amount);
  const roundK = Number.isFinite(numeric) && numeric >= 1000 && numeric % 1000 === 0;
  const suffix = isK || roundK ? "K" : "";
  const shown = roundK && !isK ? String(numeric / 1000) : amount;
  const unit = m[3] ? `/${m[3].toLowerCase()}` : "";
  return cleanOnScreenLine(`Giá ${shown}${suffix}${unit}`, "");
}

const FILLER_WORDS = new Set([
  "rất", "vô", "cùng", "thực", "sự", "khá", "hơi", "đang", "sẽ", "nhé", "đấy", "ạ", "nha", "cũng", "đã",
]);
const CUT_DANGLING = new Set([
  "trong", "ở", "tại", "với", "cho", "về", "của", "khi", "nhờ", "và", "hoặc", "là",
  "các", "những", "không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín",
  "mười", "mươi", "trăm", "nghìn", "triệu", "tỷ", "phẩy",
  "lẫn", "hay", "rồi", "thì", "mà", "nên", "vì", "nhưng", "để", "cũng",
  "cả", "chỉ", "đủ", "lại", "nữa", "thêm",
]);
// Adverbs that add no information and can be dropped before cutting real content.
const INTENSIFIER_WORDS = new Set(["cực", "rất", "quá", "khá", "hơi", "thực", "sự", "vô", "cùng", "lắm", "thật"]);

export function cleanSpokenLine(text, { maxWords = 0, display = false } = {}) {
  let s = cleanText(text);
  // Remove parenthesized or bracketed stage directions e.g. (Hình ảnh cận cảnh...)
  s = s.replace(/\([^)]*\)/g, "").replace(/\[[^\]]*\]/g, "");
  // maxWords: trần từ cho CẢ cảnh theo ngân sách thời lượng (draftBudget). Không truyền thì giữ
  // hành vi cũ (13–14 từ/cảnh) cho đường fallback và các ca đơn cảnh.
  const sceneCap = Number(maxWords) > 0 ? Math.round(Number(maxWords)) : 0;
  const spokenLimit = sceneCap ? sceneCap + 2 : 15;

  // A 2-sentence line that overflows the word budget must lose the WHOLE trailing sentence,
  // never the last word of sentence 2 ("…Lưu lại để dùng lần" [sau]). Numbers inflate when
  // spoken ("65W" → 3 words), so measure the spoken projection here, not only the raw words.
  // Có ngân sách thì KHÔNG gộp về câu đầu: cảnh được phép 1–2 câu ngắn.
  const sentenceParts = s.split(/(?<=[.!?])\s+/).map((p) => p.trim()).filter(Boolean);
  if (!sceneCap && sentenceParts.length >= 2) {
    const spokenFull = countWords(normalizeSpokenNumbers(s));
    if (spokenFull > 14 || s.split(/\s+/).filter(Boolean).length > 14) {
      const head = sentenceParts[0].replace(/[.!?]+$/, "").trim();
      const headRaw = head.split(/\s+/).filter(Boolean).length;
      const headSpoken = countWords(normalizeSpokenNumbers(head));
      if (headRaw >= 5 && headRaw <= 14 && headSpoken >= 6 && headSpoken <= 15) s = head;
    }
  }

  // Có ngân sách mà vượt: bỏ trọn câu cuối trước, chỉ cắt trong câu khi còn đúng một câu dài.
  if (sceneCap) {
    const kept = sentenceParts.slice();
    const wordsOf = (list) => list.join(" ").split(/\s+/).filter(Boolean).length;
    while (kept.length > 1 && wordsOf(kept) > sceneCap && wordsOf(kept.slice(0, -1)) >= 5) kept.pop();
    if (kept.length < sentenceParts.length) s = kept.join(" ");
  }

  // Shorten on the RAW wording: later "65W" becomes 3 spoken words ("sáu mươi lăm oát"),
  // so measuring after normalization would cut a sentence that was already short enough.
  let rawWords = s.split(/\s+/).filter(Boolean);
  let limit = sceneCap || (hasSpecTokens(s) ? 14 : 13);
  if (rawWords.length > limit) {
    let words = rawWords;
    // 1. Prefer removing filler words over cutting content.
    const trimmed = words.filter((w) => !FILLER_WORDS.has(w.toLowerCase()));
    if (trimmed.length >= 8 && trimmed.length < words.length) words = trimmed;
    // 2. Still long: cut at a clause boundary (comma) before the limit, keeping the sentence whole.
    if (words.length > limit) {
      let cut = -1;
      for (let i = Math.min(limit, words.length - 1); i > 5; i--) {
        if (/[,;:]$/.test(words[i - 1])) { cut = i; break; }
      }
      if (cut < 0) cut = limit;
      while (cut > 5 && (CUT_DANGLING.has(words[cut - 1]?.toLowerCase()) || BINDING_PREFIXES.has(words[cut - 1]?.toLowerCase()))) cut--;
      words = words.slice(0, Math.max(5, cut));
      while (words.length && /[,;:]$/.test(words[words.length - 1])) words.pop();
    }
    s = words.join(" ");
  }

  // Numbers inflate when spoken ("65W" → 3 words, "350k" → 5), so trim the RAW line before
  // normalizing: first drop intensifiers, then keep the largest prefix whose SPOKEN form fits
  // the spoken limit. This keeps a number phrase intact instead of snipping its last word later.
  if (countWords(normalizeSpokenNumbers(s)) > spokenLimit) {
    const lean = s.split(/\s+/).filter((w) => !INTENSIFIER_WORDS.has(w.toLowerCase())).join(" ");
    if (countWords(normalizeSpokenNumbers(lean)) <= spokenLimit && countWords(lean) >= 5) s = lean;
  }
  if (countWords(normalizeSpokenNumbers(s)) > spokenLimit) {
    const words = s.split(/\s+/).filter(Boolean);
    let best = 5;
    for (let k = words.length - 1; k >= 5; k--) {
      if (countWords(normalizeSpokenNumbers(words.slice(0, k).join(" "))) <= spokenLimit) { best = k; break; }
    }
    let cut = best;
    for (let k = best; k >= Math.max(5, best - 6); k--) {
      if (/[,;:]$/.test(words[k - 1])) { cut = k; break; }
    }
    while (cut > 5) {
      const last = words[cut - 1]?.toLowerCase() || "";
      // Function words, bare verbs and adverbs make a bad sentence ending after the cut.
      if (!CUT_DANGLING.has(last) && !BINDING_PREFIXES.has(last) && !/^(sạc|cắm|chạy|dùng|chọn|trả|mua|in|dựng|xử|cần|giúp|tăng|giảm|thấy|biết|làm|nổi)$/iu.test(last)) break;
      cut--;
    }
    s = words.slice(0, Math.max(5, cut)).join(" ");
  }

  // Chữ hiển thị: KHÔNG phiên âm số/thuật ngữ vào câu (phụ đề phải giữ "Wi-Fi 7", "9,6 Gbps").
  // Bản đọc cho TTS nằm ở line.say (normalizeSpokenNumbers) + script.json "pronounce".
  if (display) {
    let shown = s.trim().replace(/[,;:]+$/, "").trim();
    if (shown) shown = shown.charAt(0).toUpperCase() + shown.slice(1);
    return shown;
  }

  // Convert numbers, currency, units, phone numbers last so the spoken form is never chopped.
  s = normalizeSpokenNumbers(s);
  s = s.trim().replace(/[,;:]+$/, "").trim();
  // A line that starts with a digit/percentage can end up lowercase after normalization.
  if (s) s = s.charAt(0).toUpperCase() + s.slice(1);
  return s;
}

/**
 * Clean on-screen text to make sure it's short, punchy, and < 40 chars.
 */
export function cleanOnScreenLine(text, fallback = "") {
  let s = cleanText(text).replace(/["'`]/g, "").trim();
  if (!s) s = cleanText(fallback);
  // Remove trailing period or punctuation for on-screen keywords
  s = s.replace(/[,;:.!?…]+$/g, "").trim();
  if (countWords(s) > 7) {
    const words = s.split(/\s+/).filter(Boolean);
    let cut = 7;
    const prev = words[cut - 1]?.toLowerCase();
    const next = words[cut]?.toLowerCase();
    if (BINDING_PREFIXES.has(prev) || (prev === "bạc" && next === "hà") || (prev === "nguyên" && next === "chất")) {
      if (cut + 1 <= words.length && cut + 1 <= 7) cut += 1;
      else cut -= 1;
    }
    s = words.slice(0, Math.max(1, cut)).join(" ");
  }
  // Cắt cứng 37 ký tự cũ có thể rơi giữa từ ("…LÀM QUE"); clipWords bỏ nguyên từ cuối.
  if (s.length > 38) s = clipWords(s, 38);
  return s.normalize("NFC");
}

/**
 * Smartly shorten text to punchy on-screen keywords (<= 5-6 words)
 * while strictly preserving compound phrases like "Mật ong hoa bạc hà" or "nhựa PLA".
 */
export function shortenOnScreenText(text, fallback = "Điểm nổi bật") {
  let raw = cleanText(text).replace(/["'`]/g, "").trim();
  raw = raw.replace(/[,;:.!?…]+$/g, "").trim();
  const words = raw.split(/\s+/).filter(Boolean);
  if (words.length <= 4) {
    return cleanOnScreenLine(words.join(" "), fallback);
  }

  // Filter leading prepositions
  let startIdx = 0;
  if (["ở", "bằng", "tại", "cho", "với", "trong", "về", "của", "và"].includes(words[0]?.toLowerCase())) {
    startIdx = 1;
  }

  // Filter stop words from content
  const stopWords = new Set(["ở", "bằng", "tại", "cho", "với", "trong", "về", "của", "và"]);
  const meaningful = words.slice(startIdx).filter((w) => !stopWords.has(w.toLowerCase()));
  const pool = meaningful.length >= 3 ? meaningful : words.slice(startIdx);

  // Take up to 4-5 words, expanding if it splits a compound phrase
  let cut = Math.min(4, pool.length);
  const prev = pool[cut - 1]?.toLowerCase();
  const next = pool[cut]?.toLowerCase();

  if (BINDING_PREFIXES.has(prev) || (prev === "bạc" && next === "hà") || (prev === "nguyên" && next === "chất") || (next && /^[A-Z0-9]+$/.test(pool[cut]))) {
    if (cut + 1 <= pool.length && cut + 1 <= 6) {
      cut += 1;
    } else if (cut - 1 >= 2) {
      cut -= 1;
    }
  }

  return cleanOnScreenLine(pool.slice(0, cut).join(" "), fallback);
}

/** "10/2026" theo giờ VN — mốc thời gian cho giá tham khảo (kit farm bắt buộc). */
export function priceStamp(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" }).formatToParts(date);
  const m = parts.find((p) => p.type === "month")?.value || "01";
  const y = parts.find((p) => p.type === "year")?.value || String(date.getFullYear());
  return `${m}/${y}`;
}

/**
 * 19 loại cảnh có renderer thật: 7 trong scenes/farm-scenes.js + 12 trong
 * sokinl-ai/kits/_shared/generic-scenes.js (nạp cùng mọi kit đã nối file này).
 */
const FARM_SCENE_TYPES = new Set([
  "hook", "label", "photo", "illus", "howto", "tips", "offer",
  "stats", "feature", "statement", "outro", "compare", "figure", "formula", "reveal", "choice", "stairs", "balance", "power",
]);
/** 19 loại trong từ vựng LLM -> loại gần nhất mà engine của kit vẽ được. */
const SCENE_TYPE_FALLBACK = {
  stats: "tips", figure: "tips", formula: "tips", compare: "tips", choice: "tips", balance: "tips",
  feature: "tips", statement: "tips", reveal: "photo", stairs: "howto", power: "label", outro: "offer",
};

/**
 * Chọn loại cảnh: ưu tiên loại LLM đề xuất nếu engine của kit có handler, không thì rơi về
 * loại gần nghĩa nhất, cuối cùng mới về mặc định của builder. Nhờ vậy LLM dùng được cả 19 loại
 * mà không scene nào render ra khung trắng.
 */
export function resolveSceneType(suggested, fallback, { allowed = FARM_SCENE_TYPES, hasMedia = false } = {}) {
  const t = String(suggested || "").trim();
  if (allowed.has(t)) return t;
  const mapped = SCENE_TYPE_FALLBACK[t];
  if (mapped === "photo" && !hasMedia) return allowed.has("tips") ? "tips" : fallback;
  return mapped && allowed.has(mapped) ? mapped : fallback;
}

export function farmStoryboard(ids, voiceoverLines = [], onScreenLines = [], media = [], shortTitle = "", price = null, cta = "", hint = "", types = [], clip = false, factsByScene = null) {
  const typeAt = (i, def) => resolveSceneType(types[i], def, { hasMedia: media.length > 0 });
  const ostAt = (i, fallback) => cleanOnScreenLine(onScreenLines[i] || fallback);
  const pickMedia = (i) => media.length ? media[i % media.length] : null;
  // Tên người bán nhập là nguồn duy nhất cho chữ dự phòng; trống thì dùng "Sản phẩm".
  // Các câu khẳng định cũ ("Chuẩn hàng nguyên chất", "Nông sản chọn lọc"...) không có
  // nguồn nên đã bỏ (duyệt nội dung chặn đúng).
  const name = String(shortTitle || "").trim();
  const fallback = name || "Sản phẩm";
  // Nhãn trên cảnh label: ≤ 26 ký tự, cắt đúng ranh giới từ (không cắt cứng 4 từ).
  const labelTop = (() => {
    const up = name.toUpperCase();
    if (!up) return "SẢN PHẨM";
    if (up.length <= 26) return up;
    let out = "";
    for (const w of up.split(/\s+/)) {
      const next = out ? `${out} ${w}` : w;
      if (next.length > 26) break;
      out = next;
    }
    return out || up.slice(0, 26);
  })();
  // Dữ kiện người bán → thẻ: tối đa 40 ký tự, cắt đúng ranh giới từ, không thêm "…".
  const clip40 = (text) => {
    const s = String(text || "").trim();
    if (s.length <= 40) return s;
    let out = "";
    for (const w of s.split(/\s+/)) {
      const next = out ? `${out} ${w}` : w;
      if (next.length > 40) break;
      out = next;
    }
    return out || s.slice(0, 40);
  };
  // Schema của kit farm (tầng đóng băng): scene "tips" vẽ cards.checklist → {label, items:[{text}]}.
  // Bản cũ ghi {head, rows} nên thẻ ra khung trắng trơn (Gate B bắt được đúng lỗi này).
  const tipsCard = (head, text) => ({ label: head || "", items: text ? [{ text }] : [] });
  const priceNumber = Number(String(price?.price ?? "").replace(/[^\d]/g, ""));
  // Badge giá trên kit farm là vòng tròn nhỏ: "960.000đ" tràn ra ngoài viền (Gate B bắt).
  // Số dài thì rút gọn kiểu Việt (960K / 9.6M) để vừa khung; số ngắn giữ nguyên để đếm lên.
  const compactPrice = (n) =>
    n >= 1e9 ? `${(n / 1e9).toFixed(1).replace(/\.0$/, "")}B`
      : n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M`
        : n >= 1e3 ? `${Math.round(n / 1e3)}K`
          : String(n);
  const priceFits = String(priceNumber).length <= 5; // 960.000 -> 7 ký tự là quá dài cho badge

  const scenes = [];
  const n = Array.isArray(ids) ? ids.length : 0;
  if (!n) return { scenes };
  // Có clip quay thật -> cảnh mở màn là clip (Real-to-Motion), câu hook nằm trong banner 20%H
  // để chữ không che mặt/sản phẩm thật (V5 §4.4).
  const hasClip = Boolean(clip);
  scenes.push({
    id: ids[0],
    type: typeAt(0, "hook"),
    ...(pickMedia(0) ? { bg: pickMedia(0) } : {}),
    ...(hasClip ? { banner: ostAt(0, fallback) } : {}),
    lines: [{ text: ostAt(0, fallback) }],
    // Không gắn pill số điện thoại ở hook: kênh đặt hàng chỉ xuất hiện ở cảnh chốt đơn,
    // còn hook phải là câu mồi (nhồi SĐT ở 2 giây đầu là lạc đề — Gate A bắt).
  });
  if (n > 1) {
    scenes.push({
      id: ids[1],
      type: typeAt(1, "label"),
      top: labelTop,
      title: ostAt(1, fallback),
      bottom: "",
    });
  }
  // Cảnh giữa: chỉ dựng từ dữ kiện người bán nhập, một thẻ = danh sách gạch đầu dòng.
  for (let i = 2; i <= n - 2; i++) {
    if (i === 2 && media.length) {
      scenes.push({
        id: ids[i],
        type: typeAt(i, "photo"),
        no: "01",
        photos: [{ src: pickMedia(1), ratio: "4:5" }],
        tag: ostAt(i, fallback),
        notes: "",
      });
      continue;
    }
    const rawItems = Array.isArray(factsByScene?.[i]) ? factsByScene[i] : [];
    const list = rawItems.map((fact) => clip40(fact)).filter(Boolean);
    const items = list.length ? list : [ostAt(i, fallback)];
    scenes.push({
      id: ids[i],
      type: typeAt(i, "tips"),
      title: ostAt(i, fallback),
      card: { label: "", items: items.map((text) => ({ text })) },
    });
  }
  // Cảnh cuối (khi đủ 3 cảnh) là cảnh chốt: giá nếu có, không thì lời mời nhắn tin.
  if (n >= 3) {
    const i = n - 1;
    if (price) {
      scenes.push({
        id: ids[i],
        type: typeAt(i, "offer"),
        ...(pickMedia(0) ? { bg: pickMedia(0) } : {}),
        // Số thật để renderer đếm lên (vi-VN); không parse được thì giữ nguyên chuỗi.
        price: Number.isFinite(priceNumber) && priceNumber > 0
          ? (priceFits ? priceNumber : compactPrice(priceNumber))
          : String(price.price || ""),
        unit: price.unit,
        per: price.per,
        // Kit farm bắt buộc giá ghi kèm mốc thời gian: "GIÁ THAM KHẢO 10/2026".
        stamp: `GIÁ THAM KHẢO ${priceStamp()}`,
        cta: cta || "Nhắn tin đặt hàng",
      });
    } else {
      scenes.push({
        id: ids[i],
        type: typeAt(i, "tips"),
        title: ostAt(i, "Nhắn tin đặt hàng"),
        card: tipsCard("", hint || ostAt(i, "Nhắn tin đặt hàng")),
      });
    }
  }
  return { scenes };
}

export function techStoryboard(ids, voiceoverLines = [], onScreenLines = [], title = "", intent = "knowledge") {
  const scenes = (Array.isArray(ids) ? ids : []).map((id, i) => ({
    id,
    voiceover: voiceoverLines[i] || "",
    on_screen_text: onScreenLines[i] || "",
  }));
  const norm = normalizeTechBoard({ scenes, boards: [], title, intent });
  return { scenes: norm.scenes };
}

/**
 * Option-compare storyboard: the kit's own scene vocabulary (stack -> option... -> pick),
 * NOT the farm hook/label/tips cards. Thân hàm đi qua cùng normalizer với đường LLM.
 */
export function optionCompareStoryboard(ids, voiceoverLines = [], onScreenLines = [], title = "", intent = "comparison") {
  const scenes = (Array.isArray(ids) ? ids : []).map((id, i) => ({
    id,
    voiceover: voiceoverLines[i] || "",
    on_screen_text: onScreenLines[i] || "",
  }));
  if (!scenes.length) return { options: [], scenes };
  const norm = normalizeOptionCompareBoard({ scenes, boards: [], options: [], title, intent });
  return { options: norm.options, scenes: norm.scenes };
}

/** Từ vựng loại cảnh của kit comic (theme sokinl-motion-comic-hype-9x16). */
export const COMIC_SCENE_TYPES = ["cover", "stats", "power", "statement", "outro"];

/** Trần ký tự của từ "bùm": khung statement in 190px, quá 14 ký tự là tràn viền. */
export const COMIC_BOOM_MAX_CHARS = 14;

/** Số từ tối đa của cụm "bùm": 3 từ là hết, dài hơn thì khung không đọc kịp. */
export const COMIC_BOOM_MAX_WORDS = 3;

/**
 * Hư từ không được đứng đầu/cuối cụm "bùm".
 *
 * VÌ SAO: bản cũ cắt thẳng 2 từ cuối, nên "cắt thủ công hay auto-edit" ra "HAY AUTO-EDIT",
 * "tốc độ diệt khủng long" bị cắt giữa thành "DIỆT KHỦNG". Cụm in to phải đọc lên là một ý,
 * không phải mảnh câu gãy.
 */
const COMIC_FILLER_WORDS = new Set([
  "của", "và", "là", "thì", "với", "cho", "mà", "những", "các", "một", "rồi", "để", "khi", "như", "ở",
  "từ", "đến", "bị", "được", "này", "đó", "kia", "ấy", "nhé", "nha", "ạ", "vậy", "thế", "cũng", "vẫn",
  "còn", "hay", "hoặc", "đang", "sẽ", "đã", "hơn", "nữa", "chỉ", "mới", "việc", "điều", "cái", "con",
]);

/** Nhãn panel/số phát hành (#02, PANEL, SỐ 01) là trang trí, không phải nội dung để in "bùm". */
const COMIC_BADGE_RE = /^(#\d+|#|panel|số|\d+)$/i;

/**
 * Cụm chữ in to trên khung statement: lấy cụm cuối có nghĩa, không cắt giữa cụm.
 *
 * Luật: bỏ dấu câu và nhãn panel ở hai đầu, bỏ hư từ ở hai đầu, rồi gom từ từ cuối lên
 * tối đa 3 từ / 14 ký tự. Gom theo từ nên không bao giờ ra nửa từ ("DIỆT KHỦNG").
 */
export function comicBoomWord(text, fallback = "BÙM!") {
  const raw = String(text || "").trim();
  if (!raw) return fallback;
  const words = raw
    .toUpperCase()
    .replace(/[“”"'`()[\]{}!?.,;:…/\\]+/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^[-–]+|[-–]+$/g, ""))
    .filter(Boolean)
    // nhãn panel đứng giữa câu cũng không phải nội dung in to ("MÀU NỔ, PANEL RÕ" -> "MÀU NỔ RÕ")
    .filter((w) => !/^(#\d+|#|panel|số)$/i.test(w));

  const trimEnds = () => {
    while (words.length && COMIC_BADGE_RE.test(words[0])) words.shift();
    while (words.length && COMIC_BADGE_RE.test(words[words.length - 1])) words.pop();
    while (words.length && COMIC_FILLER_WORDS.has(words[0].toLowerCase())) words.shift();
    while (words.length && COMIC_FILLER_WORDS.has(words[words.length - 1].toLowerCase())) words.pop();
  };
  trimEnds();
  if (!words.length) return fallback;

  const phrase = [];
  for (let i = words.length - 1; i >= 0 && phrase.length < COMIC_BOOM_MAX_WORDS; i--) {
    const next = [words[i], ...phrase];
    if (next.join(" ").length > COMIC_BOOM_MAX_CHARS) break;
    phrase.unshift(words[i]);
  }
  while (phrase.length && COMIC_FILLER_WORDS.has(phrase[0].toLowerCase())) phrase.shift();
  const out = phrase.join(" ").trim();
  return out || fallback;
}

/**
 * Tiêu đề bìa của cover: nhận đủ tiêu đề kịch bản, để renderer tự ngắt dòng theo từng từ.
 *
 * VÌ SAO: bản cũ cắt còn 4 từ đầu ("Kit Comic: Cắt hay auto?" → "KIT COMIC") nên bìa mất
 * chính câu hỏi mở video. Renderer tách mỗi từ thành một span (.cover-title .w) và dải chữ
 * rộng 34..1046px nên tự xuống dòng đúng chỗ; chỉ chặn ở 16 từ để tiêu đề bất thường không
 * tràn khỏi vùng bìa.
 */
export const COMIC_COVER_MAX_WORDS = 16;

export function comicCoverTitle(title, fallback = "KIT COMIC") {
  const words = String(title || "")
    .replace(/\s+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return String(fallback || "KIT COMIC").toUpperCase();
  return words.slice(0, COMIC_COVER_MAX_WORDS).join(" ").toUpperCase();
}

/**
 * Storyboard theo schema riêng của kit comic: cover · power (card list) · statement · outro.
 *
 * VÌ SAO RIÊNG: kit comic dùng bộ loại cảnh riêng (theme.json: cover, stats, power, statement,
 * outro) và renderer đọc field riêng (cover.issue/title/subtitle, power.kicker/card, statement.text,
 * outro.line). Trước 12/11/2026 kit comic rơi nhầm vào farmStoryboard nên storyboard ra
 * hook/label/tips; build-timeline chết với "unknown scene type" và ca 06h không ra video.
 */
export function comicStoryboard(ids, voiceoverLines = [], onScreenLines = [], title = "", cta = "") {
  const ostAt = (i, fallback) => cleanOnScreenLine(onScreenLines[i] || fallback);
  const n = ids.length;
  const scenes = [];
  if (!n) return { scenes };

  const coverTitle = comicCoverTitle(title, ostAt(0, "KIT COMIC"));

  // 1. cover: bìa truyện với số phát hành, logo brand, title xếp tầng, hộp subtitle.
  scenes.push({
    id: ids[0],
    type: "cover",
    issue: "SỐ 01",
    version: "SOKINL AI",
    title: coverTitle,
    subtitle: ostAt(0, "PANEL MỞ MÀN"),
  });

  // 2. thân: mỗi cảnh một "siêu năng lực" (panel + card list); gần cuối chèn cú "BÙM" statement.
  for (let i = 1; i < n - 1; i++) {
    const line = ostAt(i, `PANEL #${String(i).padStart(2, "0")}`);
    if (n >= 4 && i === n - 2) {
      scenes.push({ id: ids[i], type: "statement", text: comicBoomWord(line), sub: line });
    } else {
      scenes.push({
        id: ids[i],
        type: "power",
        kicker: `PANEL #${String(i).padStart(2, "0")}`,
        title: line,
        card: { kind: "list", items: [{ text: line }] },
      });
    }
  }

  // 3. outro: logo + câu chốt + "to be continued" của brand.
  scenes.push({
    id: ids[n - 1],
    type: "outro",
    line: ostAt(n - 1, cta || title || "HẸN GẶP LẠI"),
    continued: "SoKinL AI",
  });

  return { scenes };
}

export function extractSubject(prompt) {
  let s = cleanText(prompt);
  s = s.replace(/^(?:làm|tạo|viết|dựng)\s+(?:video|clip|kịch\s+bản|quảng\s+cáo|phim)?\s*(?:ngắn)?\s*(?:bán|về|giới\s+thiệu|quảng\s+cáo|giải\s+thích|so\s+sánh)?\s*(?:vì\s+sao|tại\s+sao)?\s*/i, "");
  s = s.replace(/^(?:video|clip|bài)\s+(?:về|giới\s+thiệu|quảng\s+cáo|giải\s+thích|so\s+sánh)\s*(?:vì\s+sao|tại\s+sao)?\s*/i, "");
  s = s.replace(/^(?:giải\s+thích|phân\s+tích|hướng\s+dẫn)\s+(?:vì\s+sao|tại\s+sao|lý\s+do)?\s*/i, "");
  return s.trim() || cleanText(prompt);
}

const BINDING_PREFIXES = new Set([
  "nhựa", "chất", "vật liệu", "thương hiệu", "nhà vườn", "hoa", "cây", "mật", "mật ong",
  "tỉnh", "thành phố", "quận", "huyện", "cao nguyên", "chuẩn", "hệ", "chuẩn mực",
  "phiên bản", "mã", "chip", "mạng", "công nghệ", "so với", "hơn", "bằng", "ở", "cho", "giá",
  "bạc", "nguyên", "chịu", "khí"
]);

export function smartSplitClause(text, maxWords = 11) {
  const words = cleanText(text).split(/\s+/).filter(Boolean);
  if (words.length <= 12) return [words.join(" ")];

  // Try natural split at prepositions/conjunctions/comparatives
  // ensuring BOTH parts have >= 5 words and <= 12 words
  const breakWords = ["so với", "tốt hơn", "hơn", "ở", "tại", "trong", "khi", "nhờ", "để", "nhưng", "bởi vì"];

  // 1. First look for two-word breaks like "tốt hơn", "so với"
  for (let i = Math.min(words.length - 5, 12); i >= 5; i--) {
    const two = (words[i - 1] + " " + words[i]).toLowerCase();
    if (two === "tốt hơn" || two === "so với") {
      const splitAt = two === "tốt hơn" ? i - 1 : i;
      const part1 = words.slice(0, splitAt).join(" ");
      const part2 = words.slice(splitAt).join(" ");
      if (countWords(part1) >= 5 && countWords(part1) <= 12 && countWords(part2) >= 5 && countWords(part2) <= 12) {
        return [part1, part2];
      }
    }
  }

  // 2. Then look for single break words, ensuring tail has >= 5 words
  for (let i = Math.min(words.length - 5, 12); i >= 5; i--) {
    if (breakWords.includes(words[i].toLowerCase())) {
      const part1 = words.slice(0, i).join(" ");
      const part2 = words.slice(i).join(" ");
      if (countWords(part1) >= 5 && countWords(part1) <= 12 && countWords(part2) >= 5 && countWords(part2) <= 12) {
        return [part1, part2];
      }
    }
  }

  // 3. Fallback: split near middle, ensuring BOTH parts >= 5 words
  let cut = Math.min(Math.max(5, Math.floor(words.length / 2)), 11);
  if (words.length - cut < 5) {
    cut = words.length - 5;
  }
  const lastWord = words[cut - 1]?.toLowerCase();
  const nextWord = words[cut];

  if (BINDING_PREFIXES.has(lastWord) || (nextWord && /^[A-Z0-9]+$/.test(nextWord))) {
    if (cut + 1 <= words.length - 5 && cut + 1 <= 12) {
      cut += 1;
    } else if (cut - 1 >= 5) {
      cut -= 1;
    }
  }

  const p1 = words.slice(0, cut).join(" ");
  const p2 = words.slice(cut).join(" ");
  if (countWords(p2) < 5) {
    if (countWords(p1) + countWords(p2) <= 12) {
      return [p1 + " " + p2];
    }
  }
  return [p1, p2];
}

export function extractClauses(prompt) {
  const cleanPrompt = extractSubject(prompt)
    .replace(/^\s*(video|clip|reel|quảng cáo|motion|bài)[^:]{0,60}:\s*/iu, "")
    .replace(/(^|[.;]\s*)(nói về|giới thiệu|giải thích)\s+/giu, "$1");
  const splitClauses = cleanPrompt.split(/[!?;•\n]+|,\s+|\.\s+/).map(cleanText).filter(Boolean);
  const rawClauses = [];
  let curClause = "";
  for (const c of splitClauses) {
    if (!curClause) {
      curClause = c;
    } else if (countWords(curClause) < 3 || (countWords(curClause) + countWords(c) <= 9 && countWords(c) <= 3)) {
      curClause += ", " + c;
    } else {
      rawClauses.push(curClause);
      curClause = c;
    }
  }
  if (curClause) rawClauses.push(curClause);

  // 21/12/2026: lời dặn của người dùng ("Không bịa giá", "không claim sức khoẻ", "kêu gọi nhắn tin", "dẫn nguồn")
  // là ràng buộc, không phải nội dung: trước đây bản dự phòng đưa nguyên văn lên hình (kit farm lượt đổi mẫu 20/12).
  const isInstruction = (c) =>
    /^(không|đừng|cấm|chỉ dùng|kêu gọi|dẫn nguồn|ghi rõ|ghi credit|có (phiên âm|giấy phép|credit)|ảnh (cc|có)|nhạc có|số liệu phải|cần \d)/iu.test(c.trim()) ||
    /\b(không bịa|không claim|không nêu|không ghi|giấy phép|ghi credit|dẫn nguồn)\b/iu.test(c);
  return rawClauses.flatMap((c) => smartSplitClause(c, 11)).filter((c) => countWords(c) >= 2 && !isInstruction(c));
}

/**
 * Deterministic regex fallback generator with 3-angle hook and separate on-screen text.
 */
export function deterministicRegexDraft(prompt, kit, sceneCount, intent = "knowledge", plan = null) {
  const cleanPrompt = extractSubject(prompt);
  const sentences = extractClauses(prompt);
  const fullTitle = clipWords(sentences[0] || cleanPrompt || "Video mới", 50);
  const shortTitle = (() => {
    const words = fullTitle.split(" ");
    let cut = Math.min(5, words.length);
    const prev = words[cut - 1]?.toLowerCase();
    const next = words[cut]?.toLowerCase();
    if (BINDING_PREFIXES.has(prev) || (prev === "bạc" && next === "hà") || (next && /^[A-Z0-9]+$/.test(words[cut]))) {
      if (cut + 1 <= words.length && cut + 1 <= 6) cut += 1;
    }
    return words.slice(0, cut).join(" ");
  })();

  // Editorial Core
  const editorial_core = {
    target_audience: intent === "sales"
      ? `Người tiêu dùng đang tìm mua ${shortTitle} chất lượng`
      : intent === "comparison"
        ? `Người dùng phân vân lựa chọn giải pháp tối ưu cho ${shortTitle}`
        : `Người muốn nắm nhanh bản chất và sự thật về ${shortTitle}`,
    pain_or_curiosity: intent === "sales"
      ? "Lo ngại mua phải hàng kém chất lượng hoặc giá không đúng giá trị"
      : intent === "comparison"
        ? "Quá nhiều thông tin gây nhiễu, không biết loại nào phù hợp nhất"
        : "Nhiều thông tin phức tạp, cần cách giải thích trực quan và dễ hiểu",
    core_message: `${shortTitle}: sự thật và điểm đắt giá nhất bạn cần biết.`,
  };

  // Hook Selection (3 angles tailored to intent, <= 12 words)
  const hookSubject = shortTitle.split(" ").slice(0, 3).join(" ");
  const hook_candidates = intent === "sales"
    ? [
        { angle: "pain_or_mistake", text: cleanSpokenLine(`Đừng mua ${hookSubject} khi chưa rõ giá.`, { display: true }) },
        { angle: "result_or_stat", text: cleanSpokenLine(`Mua ${hookSubject} sai chỗ, tốn tiền.`, { display: true }) },
        { angle: "curiosity_question", text: cleanSpokenLine(`${hookSubject} bán chạy hơn nhờ đâu?`, { display: true }) },
      ]
    : intent === "comparison"
      ? [
          { angle: "pain_or_mistake", text: cleanSpokenLine(`Đừng chọn nhầm ${hookSubject}.`, { display: true }) },
          { angle: "result_or_stat", text: cleanSpokenLine(`Chọn nhầm ${hookSubject} là mất tiền.`, { display: true }) },
          { angle: "curiosity_question", text: cleanSpokenLine(`Loại ${hookSubject} nào đáng tiền hơn?`, { display: true }) },
        ]
      : [
          { angle: "pain_or_mistake", text: cleanSpokenLine(`Sai lầm phổ biến khi tìm hiểu ${hookSubject}.`, { display: true }) },
          { angle: "result_or_stat", text: cleanSpokenLine(`Bản chất ${hookSubject} trong 30 giây.`, { display: true }) },
          { angle: "curiosity_question", text: cleanSpokenLine(`${hookSubject} nhanh hơn nhờ đâu?`, { display: true }) },
        ];

  const selected_hook = hook_candidates[0].text;
  const hook_selection = {
    hook_candidates,
    selected_hook,
    selection_reason: "Đánh thẳng vào tâm lý tránh sai lầm và gây tò mò tức thì.",
  };

  // Dynamic scene count: 1 hook + actual sentences + 1 outro (cấm chèn câu đệm chung chung)
  const effectiveCount = sceneCount ? Math.max(3, sceneCount) : Math.max(3, sentences.length + 2);

  const scenes = [];
  for (let i = 0; i < effectiveCount; i++) {
    const id = `s${String(i + 1).padStart(2, "0")}`;
    let vo = "";
    let ost = "";

    if (i === 0) {
      vo = selected_hook;
      const hookOstPrefix = countWords(shortTitle) <= 4 ? "Bí mật về " : "Bí mật ";
      ost = cleanOnScreenLine(`${hookOstPrefix}${shortTitle}`, "Điểm cốt lõi");
    } else if (i === effectiveCount - 1) {
      if (intent === "sales") {
        vo = "Liên hệ người bán để nhận ưu đãi hôm nay.";
        ost = "Liên hệ người bán";
      } else {
        vo = "Lưu video để xem lại khi cần nhé.";
        ost = "Lưu để xem lại";
      }
    } else {
      const rawClause = sentences.length ? sentences[(i - 1) % sentences.length] : "Nội dung đang cập nhật.";
      vo = cleanSpokenLine(rawClause, { display: true });
      let keyword = shortenOnScreenText(rawClause, "Điểm nổi bật");
      if (!keyword || keyword.toLowerCase() === vo.toLowerCase()) {
        const wordsArr = vo.split(" ").filter(Boolean);
        keyword = "Đặc tính " + wordsArr.slice(0, Math.min(2, wordsArr.length)).join(" ");
      }
      ost = cleanOnScreenLine(keyword, "Điểm nổi bật");
    }

    scenes.push({
      id,
      voiceover: vo,
      on_screen_text: ost,
      lines: [{ text: vo }],
      ...(i === effectiveCount - 1 ? { outro: kit === "tech" } : {}),
    });
  }

  // Đã bỏ khối TAILS độn chữ: nó kéo đủ số từ bằng câu rỗng, làm video dài nhưng không thêm
  // thông tin. Bản fallback giờ giữ đúng số cảnh theo ý đề; thiếu từ thì để Gate A chấm.

  return {
    title: fullTitle,
    shortTitle,
    editorial_core,
    hook_selection,
    scenes,
  };
}

let activeLlmCalls = 0;
const MAX_CONCURRENT_LLM = 2;
const LLM_QUEUE_TIMEOUT_MS = 15000;
const llmWaitQueue = [];

export async function acquireLlmSlot(timeoutMs = LLM_QUEUE_TIMEOUT_MS) {
  if (activeLlmCalls < MAX_CONCURRENT_LLM) {
    activeLlmCalls++;
    return true;
  }
  return new Promise((resolve) => {
    let timer = null;
    const entry = {
      resolve: () => {
        if (timer) clearTimeout(timer);
        activeLlmCalls++;
        resolve(true);
      },
    };
    timer = setTimeout(() => {
      const idx = llmWaitQueue.indexOf(entry);
      if (idx !== -1) llmWaitQueue.splice(idx, 1);
      resolve(false);
    }, timeoutMs);
    llmWaitQueue.push(entry);
  });
}

export function releaseLlmSlot() {
  activeLlmCalls = Math.max(0, activeLlmCalls - 1);
  if (llmWaitQueue.length > 0 && activeLlmCalls < MAX_CONCURRENT_LLM) {
    const next = llmWaitQueue.shift();
    if (next) next.resolve();
  }
}

/**
 * Main drafting function with Retry Gate and Preflight validation.
 */
/* ---------------------------------------------------------------- V5: chuyển động & giọng */

/** 19 loại cảnh có animation riêng mà LLM được phép chọn (thay vì luôn ra hook/photo/tips). */
export const MOTION_SCENE_TYPES = [
  "hook", "label", "photo", "illus", "howto", "tips", "offer", "stats", "feature",
  "statement", "outro", "compare", "figure", "formula", "reveal", "choice", "stairs", "balance", "power",
];

/** Preset chuyển động 3 tầng (khớp engine: hero = slam/overshoot, card = tilt+clip, text = mask). */
export const MOTION_PRESETS = {
  hero: "slam-overshoot",   // .em / .pt-num / .hook-line: scale 1.45→0.96→1.0 back.out(1.8)
  card: "tilt-clip",        // .card / .plank: rotationX 14→0, y 64→0, expo.out + clip-path
  text: "mask-reveal",      // chữ dẫn: yPercent 115→0, stagger 0.035
  popout: "pop-out-parallax", // chủ thể tách nền nổi trước khung thẻ + ring sweep
  counter: "counter-roll",  // số chạy + bump 1.06
};

const VOICE_MAP_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "voice-map.json");

/** Chọn giọng theo kit + từ khoá đề bài (voice-map.json). Locked không bao giờ được chọn. */
export function pickVoiceForMood(kit = "farm", prompt = "") {
  const map = readJson(VOICE_MAP_PATH, null);
  if (!map) return defaultDraftVoice(kit);
  const locked = map.locked || {};
  const hints = map.keywordHints || {};
  const lower = String(prompt || "").toLowerCase();
  let mood = (map.kits || {})[kit] || "story";
  // đề bài nói rõ cảm xúc thì thắng mặc định của kit
  for (const [id, words] of Object.entries(hints)) {
    if (words.some((w) => lower.includes(w))) { mood = id; break; }
  }
  const entry = (map.moods || {})[mood] || {};
  const pool = [entry.voice, ...(entry.voices || [])].filter((v) => v && !locked[v]);
  const fallback = defaultDraftVoice(kit);
  return pool[0] || (locked[fallback] ? "Thiện Minh" : fallback);
}

const SPOKEN_STOPWORDS = new Set(["của", "và", "là", "thì", "mà", "cho", "với", "những", "các", "có", "không", "này", "đó", "để",
  "khi", "rồi", "nhé", "thêm", "rất", "hơn", "cũng", "đang", "bị", "ở", "ra", "vào", "lên", "xuống", "mình", "bạn", "anh", "em"]);

/**
 * Từ đắt nhất trong câu ĐÃ ĐỌC (đi qua normalizeSpokenNumbers) — vì cues.json neo vào từ
 * trong bản align, không phải chữ số trên script: "65W" được đọc thành "sáu mươi lăm oát" nên
 * từ neo phải là "oát", không phải "65w".
 */
export function pickHighlightWord(text = "") {
  const spoken = normalizeSpokenNumbers(String(text));
  const words = spoken.normalize("NFC").split(/\s+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "").toLowerCase())
    .filter((w) => w && !SPOKEN_STOPWORDS.has(w));
  if (!words.length) return "";
  const strong = words.find((w) => /\d/.test(w));
  if (strong) return strong;
  return [...words].sort((a, b) => b.length - a.length)[0];
}

/** Gán preset chuyển động theo vị trí cảnh (đầu = hero, giữa = card/text, cuối = hero CTA). */
export function assignMotionPreset(index, total, type = "") {
  if (["offer", "stats", "figure", "compare", "power"].includes(type)) return MOTION_PRESETS.counter;
  if (index === 0 || index === total - 1) return MOTION_PRESETS.hero;
  if (["label", "feature", "statement", "reveal"].includes(type)) return MOTION_PRESETS.text;
  return index % 2 ? MOTION_PRESETS.card : MOTION_PRESETS.text;
}

/**
 * Sinh data/cues.json tự động, khớp 1-1 với animation (đề xuất V5 §3.1):
 *   - 0.08s: tiếng chặn tay người lướt (pop/bottle-open)
 *   - mỗi chuyển cảnh: whoosh (offset −0.06 để tiếng đáp trước khi hình cắt)
 *   - từ khoá đắt (highlight_word): impact (offset −0.02)
 *   - nét vẽ ở cảnh checklist/howto: tick
 *   - trước cảnh cuối (climax/CTA) 1 nhịp: riser
 * Chỉ dùng SFX id CÓ THẬT trong assets/audio/sfx (hoặc khai báo trong data/sfx.json) — cue trỏ
 * vào file không tồn tại sẽ làm render-audio-mix ném lỗi giữa pipeline.
 */
export function buildCueSheet(scenes = [], { available = [], sceneTypes = {} } = {}) {
  const pick = (names) => names.find((n) => available.includes(n)) || null;
  const hookSfx = pick(["pop", "bottle-open", "stamp", "swish"]);
  const moveSfx = pick(["synth-whoosh", "whoosh", "swish", "page"]);
  const hitSfx = pick(["synth-impact", "impact", "stamp", "swish"]);
  const tickSfx = pick(["synth-tick", "marker-stroke", "pencil", "swish", "page"]);
  const riserSfx = pick(["synth-riser", "riser", "chime", "swish"]);
  const cues = [];
  const push = (c) => { if (c && !cues.some((x) => x.scene === c.scene && x.sfx === c.sfx && (x.at ?? 0) === (c.at ?? 0))) cues.push(c); };
  if (!scenes.length) return cues;
  const climaxId = scenes[scenes.length - 1].id;
  const spokenOf = (sc) => normalizeSpokenNumbers(String(sc.voiceover || sc.lines?.[0]?.text || "")).toLowerCase();
  if (hookSfx) push({ scene: scenes[0].id, at: 0.08, sfx: hookSfx, vol: 0.5 });
  scenes.forEach((s, i) => {
    const type = sceneTypes[s.id] || s.type || "";
    // cảnh cao trào/CTA: riser kéo lên đón phách thay cho whoosh thường (một tiếng, không chồng)
    if (i > 0) {
      if (s.id === climaxId && riserSfx) push({ scene: s.id, at: 0, offset: -0.5, sfx: riserSfx, vol: 0.4 });
      else if (moveSfx) push({ scene: s.id, at: 0, offset: -0.06, sfx: moveSfx, vol: 0.45 });
    }
    const hw = s.highlight_word;
    // chỉ neo vào từ khi từ đó thật sự được đọc trong cảnh, tránh resolve-sfx-cues ném lỗi
    if (hitSfx && hw && spokenOf(s).includes(String(hw).toLowerCase())) {
      push({ scene: s.id, word: hw, offset: -0.02, sfx: hitSfx, vol: 0.55 });
    }
    if (tickSfx && ["tips", "howto"].includes(type)) push({ scene: s.id, at: 0.5, sfx: tickSfx, vol: 0.4 });
  });
  return cues;
}

/** SFX id dùng được trong project: file .mp3/.wav có sẵn + id khai báo trong data/sfx.json. */
export function availableSfxIds(dir) {
  const ids = new Set();
  try {
    for (const f of readdirSync(path.join(dir, "assets", "audio", "sfx"))) {
      if (/\.(mp3|wav|m4a|ogg)$/i.test(f)) ids.add(f.replace(/\.[^.]+$/, ""));
    }
  } catch {}
  const spec = readJson(path.join(dir, "data", "sfx.json"), null) || readJson(path.join(dir, "data", "sfx.example.json"), null);
  if (Array.isArray(spec)) for (const x of spec) if (x?.id) ids.add(x.id);
  return [...ids];
}

export async function draftProject({ dir, kit = "farm", prompt = "", runtime = 30, timeoutMs = 180000, product = null, llm = null, reviewFeedback = "", patch = false }) {
  if (!dir) throw new Error("thiếu --project: cần đường dẫn thư mục project (ví dụ --project ./ten-project)");
  if (!existsSync(dir)) throw new Error(`thư mục project không tồn tại: ${dir} — tạo project trước rồi mới viết nháp (không tự tạo để tránh ghi nhầm chỗ)`);
  // Nhóm 12 (fail-analysis): quickstart ghi data/script.json khi project chưa có data/ → ENOENT.
  mkdirSync(path.join(dir, "data"), { recursive: true });
  const scriptPath = path.join(dir, "data/script.json");
  const base = readJson(scriptPath, {}) || {};
  const language = base.language || "vi";
  // Sự thật có nguồn do tools/research.mjs ghi trước khi viết nháp: chỉ facts này (hoặc câu
  // người dùng) mới được nêu số liệu/tên riêng; không có fact thì cấm bịa chi tiết.
  const research = readJson(path.join(dir, "data/research.json"), null);
  let factsBlock = research ? buildResearchPromptBlock(research) : "";
  // tempo 1.14: V5 §3.2 — đọc 3.5–4.0 từ/giây mới giữ được nhịp short-form; 1.0 nghe như đọc chậm.
  const voice = base.voice || { engine: "vieneu", voice: pickVoiceForMood(kit, prompt), tempo: 1.14 };

  // 60–90s short-form: the beat map drives the scene count (hook mồi → … → CTA).
  // Shorter ads keep the legacy 4–5 scene causal chain.
  const plan = runtime >= SHORTFORM_MIN_SEC ? planShortform(runtime) : null;
  // A sales video that stops before the CTA is not a sales video (ban-kho-muc-duc-loi-960 shipped with
  // "Lưu video nhé." and no order channel). When the seller gave a price or a channel, keep one scene
  // free for the offer/CTA card — 4 scenes is what silently dropped it before.
  const intentPreview = detectIntent(prompt);
  const sales = (kit === "farm" || kit === "product-promo") && (intentPreview === "sales" || !!product?.channel || !!product?.price);
  // Ngân sách chữ là nguồn duy nhất cho số cảnh + tổng từ: prompt, cổng word-rate và vòng thử
  // lại đều đọc từ đây, nên kịch bản không còn ra 41 từ cho một video runtime 35.
  const budgetBase = draftBudget({ kit, runtime, sales });
  const sellFacts = sales ? sellerFacts(prompt, product) : [];
  if (sellFacts.length) factsBlock = buildSellerFactsBlock(sellFacts) + (Array.isArray(research?.facts) && research.facts.length ? "\n\n" + buildResearchPromptBlock(research) : "");
  // Kit option-compare: người dùng đã nêu đúng 3–4 lựa chọn thì số cảnh đi theo danh sách đó
  // (mỗi lựa chọn 1 cảnh giữa), KHÔNG để LLM bịa thêm cột. Tổng từ giữ nguyên ngân sách, chỉ
  // chia lại số từ/cảnh theo số cảnh mới.
  const listed = kit === "option-compare" ? listedOptions(prompt) : [];
  const listedOverride = listed.length >= 3 && listed.length <= 4;
  let budget = budgetBase;
  if (listedOverride) {
    const nextCount = listed.length + 2;
    const avg = budgetBase.wordsTotal / nextCount;
    const min = Math.max(8, Math.floor(avg * 0.8));
    const max = Math.max(min, Math.min(40, Math.ceil(avg * 1.2)));
    const sec = Math.max(1, Number(runtime) || 30);
    budget = {
      ...budgetBase,
      sceneCount: nextCount,
      wordsPerScene: [min, max],
      secondsPerScene: Math.round((sec / nextCount) * 100) / 100,
    };
  }
  if (sellFacts.length) budget = salesBudget(sellFacts, budgetBase);
  const sceneCount = budget.sceneCount;
  // Trần từ/cảnh: cho phép 1–2 câu ngắn cộng lại đúng ngân sách, không cắt còn 13 từ như cũ.
  const sceneCap = budget.wordsPerScene[1];
  // Cổng tốc độ đọc đọc CÙNG ngân sách với prompt: max = ceil(wordsPerScene[1] × 1.2), không còn
  // số cứng ~20 từ/cảnh vốn mâu thuẫn với ngân sách 22–24 từ/cảnh và gây 2 lần viết lại.
  const sceneMaxWords = sceneWordLimit(budget);
  const mandatorySpecs = extractMandatorySpecs(prompt);
  const mandatoryTokens = mandatorySpecs.map((sp) => sp.raw);
  const mediaDir = path.join(dir, "assets/media");
  const media = existsSync(mediaDir) ? readdirSync(mediaDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).map((f) => `assets/media/${f}`) : [];

  // The seller's typed price wins: it carries the unit ("960.000đ/kg"), which the prompt regex drops.
  const price = product?.price
    ? { price: String(product.price), unit: product.currency || "đ", per: product.per || "sản phẩm" }
    : parsePrice(prompt);

  const intent = detectIntent(prompt);

  let usedLlm = false;
  let llmEngine = "";
  let title = "";
  let shortTitle = "";
  let editorialCore = null;
  let hookSelection = null;
  let modelPronounce = {};
  // "options" gốc JSON của option-compare (LLM trả) — chỉ dùng cho storyboard, không ghi script.json.
  let llmOptions = [];
  let scenes = [];
  // Sổ ghi vòng viết: số lần gọi LLM, lỗi cứng/mềm của bản được nhận — đổ vào data/quality.json để
  // Claude nghiệm thu tốc độ mà không phải đọc log dài.
  const draftMeta = { calls: 0, hard_errors: [], soft_errors: [], viral_score: null, story: false };

  // 1. Cổng LLM chung (deepseek/deepseek-v4.1-flash), tối đa 2 lần gọi: 1 lần đầu + 1 lần viết
  // lại chỉ khi có lỗi cứng. `llm` chỉ dùng cho test (LLM giả, không gọi mạng).
  // Concurrency limited to 2 active LLM calls; excess waits up to 15s then falls straight to fallback-regex.
  if (prompt && process.env.DRAFT_LLM_DISABLE !== "1") {
    const gotSlot = await acquireLlmSlot(LLM_QUEUE_TIMEOUT_MS);
    if (!gotSlot) {
      console.warn("[simple-draft] Quá 2 lượt gọi LLM đồng thời, chờ 15s không có slot -> rơi thẳng về fallback-regex");
    } else {
      try {
        // Tối đa 2 lần gọi LLM: 1 lần đầu + 1 lần viết lại CHỈ khi có lỗi cứng (sai khuôn kit, tổng
        // từ ngoài 0,8–1,25× ngân sách, cảnh vượt trần, hook > 14 từ). Điểm viral thấp là lỗi MỀM:
        // ghi vào data/quality.json, không đốt thêm 30–105 s để viết lại (đo 14/11: 2 lần viết lại
        // cuối chỉ vì viral 6/10, bản cuối vẫn 6/10).
        const story = isStoryTopic({ kit, intent });
        draftMeta.story = story;
        const draftDeadline = Date.now() + DRAFT_TOTAL_BUDGET_MS;
        // Đường tiêm LLM giả cho test (không gọi mạng); mặc định vẫn là cổng chung.
        const generate = typeof llm === "function"
          ? async (messages) => llm(messages)
          : async (messages) => {
              const left = draftDeadline - Date.now();
              if (left < 1000) throw new Error("timeout: hết quỹ thời gian viết kịch bản");
              return callGemmaChat(messages, { caller: "simple-draft", maxTokens: DRAFT_MAX_TOKENS, timeoutMs: Math.min(timeoutMs, left), reasoning: DRAFT_REASONING, throwOnError: true });
            };
        const attempts = [];
        let patchedDraft = false;
        let feedback = String(reviewFeedback || "").trim().slice(0, 1500);

        if (patch) {
          const prevParsed = readJson(path.join(dir, "data/draft-parsed.json"), null);
          if (prevParsed && Array.isArray(prevParsed.scenes) && prevParsed.scenes.length >= 3) {
            const machine = Array.isArray(research?.facts) && research.facts.length
              ? sceneProblems(research.facts, `${prompt} ${product ? JSON.stringify(product) : ""}`, prevParsed.scenes)
              : [];
            const extraFeedback = machine.length
              ? "MÁY SOÁT THÊM (sửa luôn):\n" + machine.map((m) => `cảnh ${m.id}: ${m.problems.join("; ")}`).join("\n")
              : "";
            const fixed = await patchDraft({ prev: prevParsed, feedback: String(reviewFeedback || ""), extraFeedback, alsoFlag: machine.map((m) => m.id), factsBlock, generate });
            if (fixed) {
              patchedDraft = true;
              llmEngine = "gateway:deepseek-v4.1-flash";
              const checked = evaluateDraftAttempt(fixed.parsed, { budget, sceneCount, prompt, mandatorySpecs, facts: Array.isArray(research?.facts) ? research.facts : [], sourceText: product ? JSON.stringify(product) : "" });
              attempts.push({ parsed: checked.scenes.length ? { ...fixed.parsed, scenes: checked.scenes } : fixed.parsed, ...checked });
              console.warn(`[simple-draft] Sửa khoanh vùng (không viết lại toàn bộ): ${fixed.changed.join(", ")}`);
            }
          }
        }

        for (let attempt = 0; attempt < DRAFT_MAX_LLM_CALLS && !patchedDraft; attempt++) {
          // Danh sách lựa chọn đã chốt số cảnh: bỏ dàn ý planShortform để prompt không mâu thuẫn số cảnh.
          const promptPlan = listedOverride || sellFacts.length ? null : plan;
          const userPrompt = buildDraftUserPrompt({ kit, intent, sceneCount, prompt, feedback, mandatoryTokens, plan: promptPlan, factsBlock, budget, story: sellFacts.length ? false : story, sellerOutline: sellFacts.length ? salesOutline(sellFacts, sceneCount) : null });
          const systemPrompt = getDraftSystemPrompt(kit, intent, { shortform: !!promptPlan, budget, story: sellFacts.length ? false : story });
          // Một đường duy nhất: cổng chung tools/llm/gateway.mjs (deepseek/deepseek-v4.1-flash).
          const messages = [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ];
          let rawContent = null;
          try {
            rawContent = await generate(messages);
          } catch (err) {
            console.warn(`[simple-draft] Lỗi lượt ${attempt + 1} (${err.message})`);
            // timeout: rơi thẳng về fallback tất định, không đốt thêm 3 phút cho lần 2.
            if (String(err?.message || "").includes("timeout")) break;
            attempts.push({ parsed: null, hard: [`Lỗi gọi LLM: ${err.message}`], soft: [] });
            continue;
          }
          if (rawContent) llmEngine = "gateway:deepseek-v4.1-flash";

          const parsed = parseGemmaJson(rawContent);
          const checked = evaluateDraftAttempt(parsed, { budget, sceneCount, prompt, mandatorySpecs, facts: Array.isArray(research?.facts) ? research.facts : [], sourceText: product ? JSON.stringify(product) : "" });
          attempts.push({ parsed: checked.scenes.length ? { ...parsed, scenes: checked.scenes } : parsed, ...checked });
          // Lỗi mềm (viral thấp, hook chưa đủ mồi) KHÔNG gây viết lại: nhận bản này luôn.
          if (!checked.hard.length) break;
          feedback = [String(reviewFeedback || "").trim(), checked.hard.join("; ")].filter(Boolean).join("; ").slice(0, 1500);
          if (attempt + 1 < DRAFT_MAX_LLM_CALLS) {
            console.warn(`[simple-draft] Viết lại ${attempt + 1}/${DRAFT_MAX_LLM_CALLS - 1} (chỉ lỗi cứng): ${feedback}`);
          }
        }

        draftMeta.calls = attempts.length;
        const best = pickBestDraftAttempt(attempts);
        if (best?.parsed) { try { writeFileSync(path.join(dir, "data/draft-parsed.json"), JSON.stringify(best.parsed, null, 1)); } catch {} }
        draftMeta.hard_errors = best ? best.hard : [];
        draftMeta.soft_errors = best ? best.soft : [];
        draftMeta.viral_score = best?.viral ? { score: best.viral.score, max: best.viral.max, ok: best.viral.ok } : null;
        if (attempts.length > 1) {
          console.warn(`[simple-draft] So 2 bản: ${attempts.map((a, i) => `bản ${i + 1} ${a.hard.length} lỗi cứng/${a.soft.length} mềm`).join(" · ")} → ${best ? `nhận bản ${best.index + 1}` : "không bản nào hợp lệ → dự phòng"}`);
        }

        if (best?.parsed && Array.isArray(best.parsed.scenes) && best.parsed.scenes.length >= 3) {
          const parsed = best.parsed;
          modelPronounce = parsed.pronounce && typeof parsed.pronounce === "object" && !Array.isArray(parsed.pronounce) ? parsed.pronounce : {};
          llmOptions = Array.isArray(parsed.options) ? parsed.options : [];
          title = clipWords(parsed.title || cleanText(prompt) || "Video mới", 50);
          shortTitle = clipWords(title, 24);
          editorialCore = parsed.editorial_core || null;
          hookSelection = parsed.hook_selection || null;
          if (hookSelection) {
            // Hook chưa đạt luật 30% là lỗi MỀM: chọn ứng viên tốt nhất trong 3, không viết lại.
            const cands = Array.isArray(hookSelection.hook_candidates) ? hookSelection.hook_candidates : [];
            const chosen = cands.find((c) => validateHookBait(c?.text || "").ok);
            if (chosen) {
              hookSelection = {
                ...hookSelection,
                selected_hook: chosen.text,
                selection_reason: hookSelection.selection_reason || `Chọn hook "${chosen.angle}" đạt luật 30% video mồi`,
              };
            }
          }

          // Map and sanitize scenes using preflight gate
          scenes = parsed.scenes.slice(0, sceneCount).map((s, idx) => {
            const rawVo = s.voiceover || s.lines?.[0]?.text || s.text || "";
            // Chữ hiển thị giữ chính tả chuẩn (Wi-Fi 7, 9,6 Gbps); bản đọc cho TTS ghi ở line.say.
            // Trần là sceneMaxWords (đúng trần của cổng): cắt ở sceneCap làm câu cổng đã cho qua bị xén đuôi.
            const vo = cleanSpokenLine(rawVo, { maxWords: sceneMaxWords, display: true });
            // A price sentence spoken in words ("bốn trăm năm mươi nghìn/lít") gets chopped by the
            // 38-char on-screen limit and can misread the amount. Keep the numeric form instead.
            const priceOst = priceOnScreenText(rawVo);
            const ost = priceOst || cleanOnScreenLine(s.on_screen_text, vo.split(" ").slice(0, 4).join(" "));
            return {
              id: `s${String(idx + 1).padStart(2, "0")}`,
              voiceover: vo,
              on_screen_text: ost,
              lines: [{ text: vo }],
              // "board" chỉ sống trong bộ nhớ tới bước dựng storyboard; script.json ghi trường tường minh.
              board: s.board ?? null,
              ...(idx === Math.min(parsed.scenes.length, sceneCount) - 1 ? { outro: kit === "tech" } : {}),
            };
          });

          // Pad fillers if needed
          const fillers = kit === "tech"
            ? ["Điểm chính bạn cần nắm.", "Cách nó vận hành thực tế.", "Một ví dụ rất dễ thấy.", "Lưu ý quan trọng cần nhớ.", "Tóm lại trong một câu."]
            : ["Mỗi công đoạn đều làm kỹ.", "Nguyên liệu chọn mỗi ngày.", "Dùng được cho bữa nhỏ.", "Đóng gói gọn, dễ bảo quản.", "Cần thì nhắn người bán."];
          const boardMinScenes = kit === "tech" ? 4 : kit === "option-compare" ? 5 : sceneCount;
          const keepLlmSceneCount = (kit === "tech" || kit === "option-compare") && scenes.length >= boardMinScenes && scenes.length < sceneCount;
          while (!keepLlmSceneCount && scenes.length < sceneCount) {
            const idx = scenes.length;
            const vo = cleanSpokenLine(fillers[idx % fillers.length], { display: true });
            const ost = cleanOnScreenLine(vo.split(" ").slice(0, 3).join(" "), "Chi tiết");
            scenes.push({
              id: `s${String(idx + 1).padStart(2, "0")}`,
              voiceover: vo,
              on_screen_text: ost,
              lines: [{ text: vo }],
              ...(idx === sceneCount - 1 ? { outro: kit === "tech" } : {}),
            });
          }

          usedLlm = true;
        }
      } finally {
        releaseLlmSlot();
      }
    }
  }

  // 2. Deterministic regex fallback if LLM did not succeed
  if (!usedLlm || !scenes.length) {
    llmEngine = "fallback-regex";
    const regDraft = deterministicRegexDraft(prompt, kit, sceneCount, intent, plan);
    title = regDraft.title;
    shortTitle = regDraft.shortTitle;
    editorialCore = regDraft.editorial_core;
    hookSelection = regDraft.hook_selection;
    scenes = regDraft.scenes;
  }

  // Sales CTA: the last scene carries the seller's channel, spoken and on screen. The storyboard then
  // renders that scene as an `offer` card (price + unit + "nhắn/gọi …") instead of a generic tip card.
  const ctaLine = sales ? ctaFromProduct(product) : "";
  const hintLine = sales ? orderHint(product) : "";
  if (ctaLine && scenes.length) {
    const last = scenes[scenes.length - 1];
    last.voiceover = ctaLine;
    last.lines = [{ text: ctaLine }];
    // "Zalo" is rewritten to "nhắn tin" by the brand sanitiser, so prefixing "Nhắn" produced
    // "Nhắn nhắn tin 0933…". Show the bare channel instead.
    const channelBare = String(product?.channel || "").replace(/^(zalo|facebook|fb|messenger|sđt|đt|điện thoại|phone)\s*:?\s*/i, "").trim();
    last.on_screen_text = cleanOnScreenLine(channelBare ? `Đặt hàng: ${channelBare}` : "Nhắn tin đặt hàng", "Nhắn tin đặt hàng");
  }

  // Preflight Gate pass: Enforce word-rate <= 12 words and text overflow <= 38 chars
  // Cổng cuối đọc CÙNG ngân sách (sceneMaxWords); chỉ cắt khi bản nhận vẫn vượt trần 1,2× để
  // không bao giờ đẩy tổng từ xuống dưới 0,8× ngân sách.
  const wrPass = checkDraftSceneWords(scenes, sceneMaxWords, { autoShorten: true, display: true });
  const toPass = checkTextOverflow(wrPass.adjustedScenes);
  scenes = toPass.sanitizedScenes;

  // ── Chữ hiển thị giữ chính tả chuẩn, phiên âm chỉ dành cho giọng đọc (14/11/2026) ──────────
  // Hậu kiểm tất định, không gọi LLM thêm: model lỡ viết phiên âm vào lời đọc/chữ màn hình thì
  // đổi ngược về chính tả chuẩn ("oai phai" → "Wi-Fi", "ây ai" → "AI") TRƯỚC khi ghi file.
  const revertTable = { ...readDefaultPronounce(), ...modelPronounce };
  scenes = scenes.map((s) => {
    const revert = (t) => (typeof t === "string" ? revertPhoneticSpelling(t, revertTable) : t);
    return {
      ...s,
      voiceover: revert(s.voiceover),
      on_screen_text: revert(s.on_screen_text),
      lines: Array.isArray(s.lines) ? s.lines.map((l) => (l && typeof l === "object" ? { ...l, text: revert(l.text) } : l)) : s.lines,
    };
  });
  title = revertPhoneticSpelling(title, revertTable);
  // Bảng phát âm ghi vào script.json: bảng mặc định (CHỈ từ có trong lời đọc) < model trả.
  const pronounce = mergePronounce({ text: scenes.map((s) => s.voiceover || "").join(" \n "), model: modelPronounce });

  // option-compare: hook phải nói ĐÚNG số cột của bảng. Số cột = số cảnh giữa (sceneCount - 2),
  // không phải con số LLM tự viết trong hook. Sửa tất định trước khi dựng script + storyboard.
  if (kit === "option-compare" && scenes.length >= 3) {
    const nCols = scenes.length - 2;
    const first = scenes[0];
    const fixHook = (t) => (typeof t === "string" ? fixCountWords(t, nCols) : t);
    first.voiceover = fixHook(first.voiceover);
    first.on_screen_text = fixHook(first.on_screen_text);
    if (Array.isArray(first.lines)) {
      first.lines = first.lines.map((l) => (l && typeof l === "object" ? { ...l, text: fixHook(l.text) } : l));
    }
  }

  const sceneVoLines = scenes.map((s) => s.voiceover || s.lines?.[0]?.text || "");
  const sceneOstLines = scenes.map((s) => s.on_screen_text || "");

  let script = {
    ...base,
    title: title || base.title || "Video mới",
    source: "data/facts.md",
    editorial_core: editorialCore,
    hook_selection: hookSelection,
    pronounce,
    language,
    align: "auto",
    voice,
    scenes: scenes.map((s, i) => {
      const display = s.voiceover;
      // Bản đọc cho TTS: số/đơn vị đổi sang chữ ở `say`; lõi applyPronounce sẽ respell tiếp bằng
      // bảng "pronounce" lúc đọc (generate-voiceover). `text` giữ chính tả chuẩn cho phụ đề.
      const said = normalizeSpokenNumbers(display);
      return {
        id: s.id,
        voiceover: display,
        on_screen_text: s.on_screen_text,
        // V5: mỗi cảnh mang đủ dữ kiện cho engine chuyển động + bộ sinh SFX.
        highlight_word: s.highlight_word || pickHighlightWord(display),
        motion_preset: s.motion_preset || assignMotionPreset(i, scenes.length, s.type),
        sfx_cue: s.sfx_cue || (["tips", "howto"].includes(s.type) ? "tick" : "impact"),
        visual_prop: s.visual_prop || null,
        lines: [said !== display ? { text: display, say: said } : { text: display }],
        ...(s.outro ? { outro: true } : {}),
      };
    }),
  };

  // V5 §3.2: tempo mặc định 1.14 (3.5–4.0 từ/giây). Chỉ đổi khi project còn để mặc định 1 —
  // không ghi đè con số người dùng đã chỉnh tay.
  try {
    const tcfgPath = path.join(dir, "data", "timeline-config.json");
    if (existsSync(tcfgPath)) {
      const tcfg = JSON.parse(readFileSync(tcfgPath, "utf8"));
      if (Number(tcfg.tempo) === 1) {
        tcfg.tempo = 1.14;
        writeFileSync(tcfgPath, `${JSON.stringify(tcfg, null, 2)}\n`);
      }
    }
  } catch {}

  const ids = scenes.map((s) => s.id);
  // Hợp đồng bảng hình: board LLM sống trong bộ nhớ tới đây rồi được normalizer vá/thay thế bằng
  // dự phòng tất định. Kit khác giữ nguyên builder cũ.
  const boardInput = scenes.map((s) => ({ id: s.id, voiceover: s.voiceover, on_screen_text: s.on_screen_text }));
  const boardsIn = scenes.map((s) => s.board || null);
  const warnBoardRepairs = (repairs) => {
    if (Array.isArray(repairs) && repairs.length) {
      console.warn(`[simple-draft] board: ${repairs.length} chỗ vá — ${repairs.slice(0, 3).join(" · ")}`);
    }
  };
  let storyboard;
  if (kit === "tech" && boardInput.length) {
    const norm = normalizeTechBoard({ scenes: boardInput, boards: boardsIn, title, intent });
    warnBoardRepairs(norm.repairs);
    storyboard = norm.scenes.length ? { scenes: norm.scenes } : techStoryboard(ids, sceneVoLines, sceneOstLines, title, intent);
  } else if (kit === "option-compare" && boardInput.length >= 3) {
    const norm = normalizeOptionCompareBoard({ scenes: boardInput, boards: boardsIn, options: llmOptions, title, intent });
    warnBoardRepairs(norm.repairs);
    storyboard = norm.scenes.length ? { options: norm.options, scenes: norm.scenes } : optionCompareStoryboard(ids, sceneVoLines, sceneOstLines, title, intent);
  } else {
    storyboard = kit === "comic"
      ? comicStoryboard(ids, sceneVoLines, sceneOstLines, title, ctaLine)
      : farmStoryboard(ids, sceneVoLines, sceneOstLines, media, shortTitle, price, ctaLine, hintLine, scenes.map((x) => x.scene_type || x.type), existsSync(path.join(dir, "assets", "media", "clip.mp4")), sellFacts.length ? assignFacts(sellFacts, ids.length) : null);
  }

  // selected_hook ghi lại đúng câu hook đã dùng: sau các lần retry từ-giới-hạn, LLM có thể đổi
  // câu hook, và Gate A đọc metadata này để đối chiếu với s01.
  if (scenes.length) {
    script.hook_selection = {
      ...(script.hook_selection || {}),
      selected_hook: scenes[0].voiceover,
      selected_angle: (script.hook_selection || {}).selected_angle || "pain_or_mistake",
    };
  }
  const viralScore = scoreViralReadiness({ scenes: script.scenes.map((sc, i) => ({ ...sc, voiceover: scenes[i]?.voiceover || sc.voiceover })) });
  script.viral_score = { score: viralScore.score, max: viralScore.max, ok: viralScore.ok, beats: viralScore.beats };

  // Chặn nháp sai khuôn NGAY tại đây (fail-analysis nhóm 1/13): sửa tất định nếu được,
  // không thì ném lỗi tiếng Việt để job dừng trước khi timeline/render chết.
  const draftCheck = validateDraft(kit, script, storyboard);
  if (!draftCheck.ok) {
    throw new Error(`nháp sai khuôn kit ${kit}: ${draftCheck.errors.join("; ")}`);
  }
  if (draftCheck.repaired) {
    script = draftCheck.script;
    storyboard = draftCheck.storyboard;
    console.warn("[simple-draft] đã tự sửa khuôn nháp (draft-validate)");
  }

  // draft-validate gán neo tổng hợp "cach-N" cho stack.items, trong khi hợp đồng bảng hình đòi
  // MỌI neo "at" phải là từ có đọc trong chính cảnh đó. Renderer stack chỉ đọc items[].opt và
  // runtime tự chia đều thời điểm khi thiếu neo, nên bỏ neo không đọc được là an toàn.
  if (kit === "option-compare" && Array.isArray(storyboard.scenes)) {
    const stack = storyboard.scenes.find((s) => s && s.type === "stack");
    if (stack && storyboard.options?.length) {
      const tokens = spokenTokens(script.scenes?.[0]?.voiceover || "");
      storyboard = {
        ...storyboard,
        scenes: storyboard.scenes.map((s) => (s && s.type === "stack" ? cleanAnchors(s, tokens, [], String(s.id || "s01")) : s)),
      };
    }
  }

  writeFileSync(scriptPath, JSON.stringify(script, null, 2) + "\n");
  writeFileSync(path.join(dir, "data/storyboard.json"), JSON.stringify(storyboard, null, 2) + "\n");

  // V5 §4.1: giữ NGUYÊN cả 3 hook candidate để còn xuất 3 biến thể A/B/C (multi-hook.mjs).
  const cands = (script.hook_selection && Array.isArray(script.hook_selection.hook_candidates))
    ? script.hook_selection.hook_candidates.filter((c) => c && c.text)
    : [];
  const hookVariants = cands.length >= 2 ? cands.slice(0, 3) : [];
  if (hookVariants.length >= 2) {
    writeFileSync(
      path.join(dir, "data/hook-variants.json"),
      JSON.stringify({ selected: "A", selected_text: script.hook_selection?.selected_hook || scenes[0]?.voiceover, candidates: hookVariants }, null, 2) + "\n",
    );
  }

  // V5 §3.1: SFX khớp từng động tác animation — sinh cues.json thay vì để trống rồi /deliver xoá.
  const sceneTypes = Object.fromEntries((storyboard.scenes || []).map((b) => [b.id, b.type]));
  const cues = buildCueSheet(
    script.scenes.map((sc) => ({ ...sc, type: sceneTypes[sc.id] })),
    { available: availableSfxIds(dir), sceneTypes },
  );
  if (cues.length) {
    writeFileSync(path.join(dir, "data/cues.json"), JSON.stringify(cues, null, 2) + "\n");
  }
  // The seller's own intake (name / price / unit / order channel) stays next to the script so the
  // offer card, Gate A and the next editor read the same numbers the seller typed.
  if (product && Object.keys(product).length) {
    writeFileSync(
      path.join(dir, "data/product.json"),
      `${JSON.stringify({ ...product, cta: ctaLine || null, price_card: price ? { price: price.price, unit: price.unit, per: price.per } : null }, null, 2)}\n`,
    );
  }
  const researchFacts = Array.isArray(research?.facts) ? research.facts.filter((f) => f && String(f.text || "").trim()) : [];
  const facts = `# Facts — ${title || "video mới"}\n\n- Yêu cầu: ${prompt || "(chưa có mô tả)"}\n${
    product?.price ? `- Giá người bán nhập: ${product.price} ${product.currency || "đ"}/${product.per || "sản phẩm"} (nguồn: form nhập liệu)\n` : ""
  }${product?.channel ? `- Kênh nhận đơn: ${product.channel} (nguồn: form nhập liệu)\n` : ""}- Nguồn/giá trị cần kiểm chứng: bổ sung trước khi xuất bản.\n${
    researchFacts.length ? `\n${factsMarkdown(research)}\n` : ""}`;
  writeFileSync(path.join(dir, "data/facts.md"), facts);

  try {
    writeFileSync(
      path.join(dir, "data/quality.json"),
      JSON.stringify(
        {
          mode: "auto-draft",
          format: plan ? "shortform-60-90s" : "short",
          runtime: plan ? plan.runtime : runtime,
          selected_kit: kit,
          engine: llmEngine,
          editorial_core: editorialCore,
          selected_hook: hookSelection?.selected_hook || scenes[0]?.voiceover,
          viral_score: `${viralScore.score}/${viralScore.max} (${viralScore.ok ? "đạt Gate A+" : "dưới ngưỡng 8 — chỉ ghi nhận, không viết lại"})`,
          word_rate_status: `passed (<= ${sceneMaxWords} words/scene = 1,2× ngân sách ${sceneCap}, ${budget.wps} wps)`,
          text_overflow_status: "passed (<= 7 words, < 40 chars/scene)",
          llm_calls: draftMeta.calls,
          story_rhythm: draftMeta.story,
          hard_errors: draftMeta.hard_errors,
          soft_errors: draftMeta.soft_errors,
          note: usedLlm ? `Bản nháp có giải thích khoa học từ LLM (${llmEngine}), hook 3 góc, tách voiceover vs on_screen_text.` : "Bản nháp chuẩn thương mại (fallback regex có hook 3 góc).",
        },
        null,
        2,
      ) + "\n",
    );
  } catch {}

  const summary = `drafted: ${scenes.length} scenes · kit ${kit} · media ${media.length} · engine: ${llmEngine} · viral ${viralScore.score}/10 · hook: "${hookSelection?.selected_hook || scenes[0]?.voiceover}" · llm ${draftMeta.calls} lần`;
  console.log(summary);
  return {
    ok: true,
    usedLlm,
    llmEngine,
    title,
    editorial_core: editorialCore,
    hook_selection: hookSelection,
    viral_score: { score: viralScore.score, max: viralScore.max, ok: viralScore.ok },
    llm_calls: draftMeta.calls,
    scenes,
    storyboard,
    summary,
  };
}

/**
 * CLI Runner when invoked directly.
 */
async function runCli() {
  const args = process.argv.slice(2);
  const val = (k, d = "") => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] || d : d; };
  const dir = val("--project");
  const kit = val("--kit", "farm");
  const prompt = val("--prompt", "").trim();
  const reviewFeedback = val("--feedback", "").trim();
  const patch = args.includes("--patch");
  const runtime = Number(val("--runtime", "30")) || 30;
  const timeoutMs = Number(val("--timeout", "180000")) || 180000;
  let product = null;
  const rawProduct = val("--product");
  if (rawProduct) {
    try {
      product = JSON.parse(rawProduct);
    } catch {
      console.warn("[simple-draft] --product không phải JSON hợp lệ — bỏ qua");
    }
  }
  await draftProject({ dir, kit, prompt, runtime, timeoutMs, product, reviewFeedback, patch });
}

const isMain = process.argv[1] && (path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url)) || process.argv[1].endsWith("simple-draft.mjs"));
if (isMain) {
  runCli().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
