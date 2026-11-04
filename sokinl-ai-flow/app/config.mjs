// SoKinL AI · Flow v4 — single source of truth for models, durations and credit guard.
// Facts checked against the installed gflow 0.86.0 (`gflow models`, `gflow docs`) on 2026-10-27.
// Credit numbers are NOT published by Google: they are a rough rate card, overridable per brief.

export const APP_NAME = "SoKinL AI · Flow";
export const APP_VERSION = "4.0.0";
export const PLAN_VERSION = "v4";
export const EDITOR_URL = "http://127.0.0.1:4317";

// Veo/Omni: one generation = one shot. 10s is omni-flash only (gflow refuses it pre-submit otherwise).
export const VIDEO_MODELS = {
  "veo-lite": {
    label: "Veo 3.1 Lite",
    durations: [4, 6, 8],
    refCap: 3,
    r2v: true,
    i2v: true,
    credits: 10,
    note: "rẻ nhất, dùng cho nháp/animatic",
  },
  "veo-fast": {
    label: "Veo 3.1 Fast",
    durations: [4, 6, 8],
    refCap: 3,
    r2v: true,
    i2v: true,
    credits: 20,
    note: "mặc định; R2V tối đa 3 ref",
  },
  "veo-quality": {
    label: "Veo 3.1 Quality",
    durations: [8],
    refCap: 0,
    r2v: false,
    i2v: true,
    credits: 100,
    note: "chỉ 8s, không R2V — animate từ ảnh storyboard (i2v)",
  },
  "omni-flash": {
    label: "Gemini Omni Flash",
    durations: [4, 6, 8, 10],
    refCap: 7,
    r2v: true,
    i2v: true,
    credits: 12,
    note: "10s, tối đa 7 ref, sửa bằng hội thoại",
  },
  "veo-lite-lp": {
    label: "Veo 3.1 Lite LP",
    durations: [4, 6, 8],
    refCap: 3,
    r2v: true,
    i2v: true,
    credits: 10,
    note: "biến thể Lite (lower priority)",
  },
};

export const DEFAULT_MODEL = "veo-fast";
export const MODEL_IDS = Object.keys(VIDEO_MODELS);
export const ASPECTS = ["9:16", "16:9"];
export const DEFAULT_ASPECT = "9:16";

export const IMAGE_MODEL = "nano-pro";
// gflow docs (E2E_TESTING): image generation costs ZERO Flow credits, only video (Veo) spends credits.
// Images are limited by a per-model daily cap instead. Re-check before trusting this in a paid run.
export const IMAGE_CREDITS = 0;

// One generation per clip. Never fan out before the hero shot is approved.
export const MAX_CLIP_COUNT = 1;

export const CREDITS_NOTE =
  "Credit/clip là ước tính thô (rate card v3 + tài liệu gflow); Google không công bố giá. " +
  "Sửa brief.creditRates nếu tài khoản của bạn khác, và đối chiếu credit-log.jsonl (remainingCredits thật) sau mỗi lần generate.";

export const IMAGE_CREDITS_NOTE =
  "Ảnh storyboard (nano-pro) không trừ credit video — chỉ tốn quota ảnh/ngày (theo tài liệu gflow). " +
  "Vẫn cần đăng nhập Flow mới tạo được ảnh; prompt pack thì không cần.";

export const REF_ROLES = [
  { id: "product", label: "product", note: "packshot: nhãn, hình dáng, màu — giữ chính xác" },
  { id: "character", label: "character", note: "mặt, tóc, trang phục, dáng" },
  { id: "style", label: "style", note: "mood board: grade, palette, texture (không lấy vật thể)" },
  { id: "environment", label: "environment", note: "bối cảnh, ánh sáng, địa hình" },
];
export const ROLE_IDS = REF_ROLES.map((r) => r.id);
const LEGACY_ROLE_MAP = { location: "environment", place: "environment", env: "environment", background: "environment" };

export function normalizeRole(role, fallback = "product") {
  const key = String(role || "").trim().toLowerCase();
  if (ROLE_IDS.includes(key)) return key;
  return LEGACY_ROLE_MAP[key] || fallback;
}

export function normalizeModel(model) {
  return VIDEO_MODELS[model] ? model : DEFAULT_MODEL;
}

export function normalizeAspect(aspect) {
  return aspect === "16:9" ? "16:9" : DEFAULT_ASPECT;
}

/* ------------------------------------------------------------ duration map */

// Pick valid clip lengths whose sum >= runtime, balanced across beats.
// Deterministic: same (runtime, model, count) always yields the same array.
export function allocateDurations(runtime, allowed, count) {
  const values = [...new Set(allowed.map(Number))].filter((n) => n > 0).sort((a, b) => a - b);
  if (!values.length || count <= 0) return { durations: [], total: 0, runtime, overshoot: 0, fits: false, warnings: ["không có duration hợp lệ cho model này"] };
  const max = values.at(-1);
  const lowerOf = (v) => {
    const i = values.indexOf(v);
    return i > 0 ? values[i - 1] : null;
  };
  const durations = Array(count).fill(max);
  let total = max * count;
  for (let guard = 0; guard < 500 && total > runtime; guard += 1) {
    const candidates = durations
      .map((d, i) => ({ d, i, lower: lowerOf(d) }))
      .filter((c) => c.lower != null)
      .sort((a, b) => b.d - a.d || b.i - a.i);
    const step = candidates.find((c) => total - (c.d - c.lower) >= runtime);
    if (!step) break;
    total -= step.d - step.lower;
    durations[step.i] = step.lower;
  }
  const overshoot = total - runtime;
  const warnings = [];
  if (total < runtime) warnings.push(`model ${values.join("/")}s không phủ đủ ${runtime}s với ${count} clip — thêm clip hoặc đổi runtime`);
  if (overshoot > 2) warnings.push(`tổng ${total}s vượt ${runtime}s ${overshoot}s — trim khi ghép`);
  return { durations, total, runtime, overshoot, fits: total >= runtime, warnings };
}

/* ------------------------------------------------------------- credit guard */

export function creditRates(brief = {}) {
  const overrides = brief?.creditRates && typeof brief.creditRates === "object" ? brief.creditRates : {};
  const rates = {};
  for (const [id, meta] of Object.entries(VIDEO_MODELS)) {
    const override = Number(overrides[id]);
    rates[id] = Number.isFinite(override) && override >= 0 ? override : meta.credits;
  }
  return rates;
}

export function estimateCredits({ model, segments = [], brief = {}, stills = 0 }) {
  const rates = creditRates(brief);
  const fallback = rates[normalizeModel(model)] ?? 0;
  const perSegment = segments.map((seg) => ({
    id: seg.id,
    model: seg.model || model,
    duration: seg.duration,
    credits: Number(rates[seg.model || model] ?? fallback),
  }));
  const videoCredits = perSegment.reduce((sum, s) => sum + s.credits, 0);
  const imageCredits = stills * IMAGE_CREDITS;
  return {
    model: normalizeModel(model),
    clips: perSegment.length,
    stills,
    perClip: fallback,
    perSegment,
    videoCredits,
    imageCredits,
    total: videoCredits + imageCredits,
    countPerClip: MAX_CLIP_COUNT,
    source: CREDITS_NOTE,
    imageSource: IMAGE_CREDITS_NOTE,
  };
}

// Budget default is 0: planning is always free, generation never happens by accident.
export function guardBudget(estimate, budget, { zeroCreditOk = false, action = "generate" } = {}) {
  const est = Number(estimate?.total ?? estimate ?? 0);
  const cap = Number(budget ?? 0);
  if (zeroCreditOk && est <= 0) {
    return { ok: true, code: "zero_credit", action, estimate: est, budget: cap, message: `${action}: 0 credit — không cần budget.` };
  }
  if (!Number.isFinite(cap) || cap <= 0) {
    return {
      ok: false,
      code: "budget_zero",
      action,
      estimate: est,
      budget: 0,
      message: `Credit guard: budget = 0. Ước tính ${est} credit cho ${action}. Đặt budget > 0 trong tab Brief nếu thật sự muốn đốt credit.`,
    };
  }
  if (est > cap) {
    return {
      ok: false,
      code: "budget_exceeded",
      action,
      estimate: est,
      budget: cap,
      message: `Credit guard: ước tính ${est} > budget ${cap}. Giảm số clip, chọn model rẻ hơn, hoặc tăng budget.`,
    };
  }
  return { ok: true, code: "within_budget", action, estimate: est, budget: cap, remaining: cap - est, message: `Trong budget: ${est}/${cap} credit.` };
}

export function describeModel(model) {
  const id = normalizeModel(model);
  const meta = VIDEO_MODELS[id];
  return { id, ...meta, label: meta.label };
}
