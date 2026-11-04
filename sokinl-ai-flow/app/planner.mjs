// SoKinL AI · Flow v4 — deterministic preproduction engine (storyboard-first).
// Brief → segment map (valid model durations) → still prompts → clip prompts → credit estimate
// → Agent-Mode brief → Flow-native tool spec. No LLM call, no network, no filesystem: same input,
// same output. Prompts are English (Veo/Imagen work best); UI copy stays Vietnamese.
//
// Prompt rules follow the google-flow-scripting skill: a still prompt must command image
// generation in its first sentence and declare count/layout; every prompt starts with an
// explicit text policy; referenced assets use canonical @PascalCase handles.

import {
  APP_VERSION,
  PLAN_VERSION,
  VIDEO_MODELS,
  DEFAULT_MODEL,
  DEFAULT_ASPECT,
  IMAGE_MODEL,
  IMAGE_CREDITS,
  MAX_CLIP_COUNT,
  CREDITS_NOTE,
  IMAGE_CREDITS_NOTE,
  REF_ROLES,
  normalizeRole,
  normalizeModel,
  normalizeAspect,
  allocateDurations,
  estimateCredits,
  guardBudget,
} from "./config.mjs";

// Backward-compatible view of the old v3 MODELS table.
export const MODELS = Object.fromEntries(
  Object.entries(VIDEO_MODELS).map(([id, m]) => [id, { label: m.label, credits: m.credits, durations: m.durations, r2vRefs: m.refCap, note: m.note }]),
);
export { VIDEO_MODELS };

export const FORMATS = [
  { id: "auto", name: "Tự động", hint: "app tự chọn nhịp theo brief" },
  { id: "product", name: "Quảng cáo sản phẩm", hint: "packshot + use + CTA" },
  { id: "film", name: "Phim ngắn", hint: "nhân vật + cảm xúc + payoff" },
  { id: "mood", name: "Mood film", hint: "không lời, không CTA cứng" },
  { id: "fashion", name: "Fashion lookbook", hint: "3 look, chuyển máy" },
  { id: "ugc", name: "UGC", hint: "cầm tay, tự nhiên, 1 người nói" },
];

export const RUNTIMES = {
  15: { beats: ["hook", "use", "cta"] },
  20: { beats: ["hook", "use", "proof", "cta"] },
  30: { beats: ["hook", "use", "proof", "payoff", "cta"] },
  45: { beats: ["hook", "use", "proof", "payoff", "apply", "cta"] },
  60: { beats: ["hook", "problem", "product", "use", "proof", "payoff", "apply", "cta"] },
};

const TONES = {
  warm: "warm amber practicals, golden hour, 35mm, shallow depth of field, subtle 16mm grain, premium commercial grade",
  clean: "clean neutral daylight, 50mm, soft shadows, crisp product-commercial grade, subtle film grain",
  moody: "moody low-key lighting, teal shadows, 35mm anamorphic, shallow depth of field, cinematic grade",
  documentary: "natural available light, handheld 35mm, documentary realism, gentle grain, honest texture",
  playful: "bright saturated daylight, 24mm, playful energy, social-first grade, crisp and clean",
  luxury: "soft directional key light, deep shadow, 85mm, luxurious texture, controlled and premium grade",
  nostalgic: "late-afternoon haze, 16mm film look, amber and green palette, dust in the air, nostalgic texture",
};
const TONE_MAP = {
  "ấm": "warm", am: "warm", "tự nhiên": "documentary", "chân thật": "documentary",
  "tối": "moody", "điện ảnh": "moody", "vui": "playful", "năng lượng": "playful",
  sang: "luxury", "cao cấp": "luxury", "hoài niệm": "nostalgic", xưa: "nostalgic",
};

function styleSuffixFor(brief) {
  if (brief.styleSuffix) return brief.styleSuffix;
  const t = String(brief.tone || "").toLowerCase();
  const key = Object.entries(TONE_MAP).find(([k]) => t.includes(k))?.[1] || "warm";
  const aspect = normalizeAspect(brief.aspect);
  return `cinematic ${aspect}, ${TONES[key]}`;
}

const BEAT_COPY = {
  hook: {
    purpose: "Mở bằng một khoảnh khắc mạnh, giữ người xem 2 giây đầu",
    image: "the most striking first-frame image: the subject fills 60-70% of the frame, eyes/face or product label clearly readable, background simple",
    motion: "slow push-in (5-8% over the clip), no cut, the subject holds the key action for the first second",
    audio: "one clean ambience layer plus one signature sound; no music",
  },
  problem: {
    purpose: "Cho thấy vấn đề/tình huống cũ trước khi sản phẩm xuất hiện",
    image: "the old way, the friction, the empty state: honest and recognizable, no product yet",
    motion: "handheld drift, small parallax, one gesture, no cut",
    audio: "room tone, a small frustration sound; no music",
  },
  product: {
    purpose: "Sản phẩm vào khung, nhìn rõ nhãn/hình dáng, không lẫn hàng giả",
    image: "the hero product exactly as the reference: shape, label, colour and size preserved; clean rim light; product is the only star",
    motion: "slow 15-degree orbit or gentle 8% push; never morph the label",
    audio: "soft whoosh on entry, product settle; no music",
  },
  use: {
    purpose: "Cách dùng thật, một hành động duy nhất",
    image: "hands using the product naturally; one action, both hands visible, clean background",
    motion: "single action from start to end, camera follows the hands, no cut",
    audio: "real practical sounds of the action; no music",
  },
  proof: {
    purpose: "Bằng chứng: kết quả, số đo, hoặc chi tiết đáng tin",
    image: "the closest honest detail of the result (texture, pour, steam, before/after within one frame), macro or close-up",
    motion: "macro drift, shallow focus pull, one detail revealed",
    audio: "crisp detail sound; no music",
  },
  payoff: {
    purpose: "Cảm xúc/không khí: lý do người xem muốn",
    image: "the emotional payoff frame: the person's reaction or the product in its ideal context, warm and inviting",
    motion: "gentle arc or slight pull-out, one beat of stillness",
    audio: "ambience opens up, one warm accent; no music",
  },
  apply: {
    purpose: "Áp dụng cụ thể: ai, khi nào, thế nào",
    image: "a concrete everyday situation where this fits: real location, real hands, real light",
    motion: "steady follow, one action, minimal camera movement",
    audio: "natural location sound; no music",
  },
  cta: {
    purpose: "Chốt một hành động, để lại end-frame sạch cho post",
    image: "clean end frame: product/packshot or the subject looking at camera, 25-30% negative space on one side for later text",
    motion: "very slow push and settle; hold the last 0.5s still",
    audio: "final clean sound of the product; leave 0.3s tail",
  },
};

const negatives =
  "no text, no captions, no subtitles, no logo, no watermark, no UI, no extra fingers, no deformed hands, no face morphing, no animal distortion, no flicker, no jump cuts, no crowd";

// Format-specific beat copy: a nostalgic short film must not talk about "hands using the product".
const FORMAT_COPY = {
  film: {
    hook: { purpose: "Đặt nhân vật + thế giới trong 2 giây", image: "the character caught mid-moment, cinematic and specific, background tells the world in one glance", motion: "slow handheld push-in, one held gesture, no cut", audio: "wind, insects, distant village; one human sound" },
    use: { purpose: "Một hành động kể chuyện duy nhất", image: "the character's defining action of the scene, whole body readable", motion: "tracking follow, one continuous action, no cut", audio: "footsteps, cloth, breath" },
    proof: { purpose: "Chi tiết neo cảm xúc", image: "a tactile memory detail: a bare foot in dust, a small hand on a worn object, rain on a straw hat", motion: "macro drift, shallow focus pull", audio: "one close practical detail" },
    payoff: { purpose: "Khoảnh khắc cảm xúc", image: "emotional wide: character + landscape + sky, quiet and warm, the story lands without dialogue", motion: "gentle pull-out or slight arc, tableaux stillness", audio: "ambience opens up, a distant call" },
    cta: { purpose: "Kết lặng, chừa chỗ cho title/end card", image: "final tableaux with 25-30% clean negative space for a later title, no text rendered", motion: "almost still, slow settle, hold last 0.5s", audio: "clean ambient tail" },
  },
  mood: {
    hook: { purpose: "Một hình ảnh gây tò mò, không lời", image: "one arresting texture or silhouette, no clear subject yet, strong colour field", motion: "slow drift, no subject action", audio: "texture sound, no music" },
    use: { purpose: "Chuỗi hình ảnh nối cảm xúc", image: "an abstract but concrete visual: light through fabric, water, smoke, hands", motion: "macro drift / rack focus", audio: "soft practical" },
    proof: { purpose: "Chi tiết tạo chất liệu", image: "extreme close-up of material, grain, drop or fibre", motion: "very slow push", audio: "close texture" },
    payoff: { purpose: "Hình ảnh mở ra", image: "a wider frame that resolves the colour/mood", motion: "gentle pull-out", audio: "ambience" },
    cta: { purpose: "Chừa chỗ cho end card", image: "minimal frame with large clean area", motion: "still", audio: "tail" },
  },
  fashion: {
    hook: { purpose: "Look đầu tiên, dáng rõ", image: "full-body look 1, confident pose, clean studio or street background, fabric readable", motion: "slow push, one pose change", audio: "heel, fabric, room tone" },
    use: { purpose: "Chi tiết chất liệu", image: "fabric texture and fit detail in motion", motion: "macro drift", audio: "close fabric" },
    proof: { purpose: "Look 2 — chuyển phong cách", image: "full-body look 2, different light/location", motion: "steady track, no whip", audio: "practical" },
    payoff: { purpose: "Look 3 — tạo dáng cuối", image: "hero look with movement, wind or walk", motion: "arc around the model", audio: "ambience" },
    cta: { purpose: "Packshot/logo space", image: "final look with negative space", motion: "still", audio: "tail" },
  },
  ugc: {
    hook: { purpose: "Người thật, câu mở đầu tự nhiên", image: "a real person at home, phone-camera framing, mid-sentence expression, product visible or not", motion: "handheld selfie hold, tiny natural movement", audio: "room tone + voice-ready silence" },
    use: { purpose: "Một thao tác thật", image: "the person uses the product naturally in their real kitchen/bathroom", motion: "one handheld action, no cut", audio: "practical" },
    proof: { purpose: "Kết quả thật", image: "close-up of result, honest, no beauty-filter look", motion: "handheld macro", audio: "practical" },
    payoff: { purpose: "Phản ứng thật", image: "natural reaction, slight smile, product in frame", motion: "small handheld push", audio: "practical" },
    cta: { purpose: "End frame cho CTA", image: "product on a plain surface, phone framing, clean space for later text", motion: "still", audio: "tail" },
  },
};

const BEAT_REFS = {
  hook: ["character", "product", "environment", "style"],
  problem: ["character", "environment", "style"],
  product: ["product", "character", "style"],
  use: ["product", "character", "environment"],
  proof: ["product", "environment", "style"],
  payoff: ["character", "environment", "style"],
  apply: ["character", "product", "environment"],
  cta: ["product", "style", "environment", "character"],
};

export function resolveFormat(brief) {
  if (brief.format && brief.format !== "auto") return brief.format;
  const refs = brief.refs || [];
  if (refs.some((r) => normalizeRole(r.role) === "product")) return "product";
  return "film";
}

export function pickRuntime(brief) {
  const r = Number(brief.runtime) || 20;
  const key = Object.keys(RUNTIMES).map(Number).sort((a, b) => a - b).find((k) => k >= r);
  return key || 60;
}

/* ------------------------------------------------------------ ref handles */

export function refHandle(name, used = new Set()) {
  const words = String(name || "ref")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
  let base = words.map((w) => w[0].toUpperCase() + w.slice(1)).join("") || "Ref";
  if (/^[0-9]/.test(base)) base = `R${base}`;
  let handle = `@${base}`;
  let n = 2;
  while (used.has(handle.toLowerCase())) {
    handle = `@${base}${n}`;
    n += 1;
  }
  used.add(handle.toLowerCase());
  return handle;
}

function referenceLine(picked) {
  if (!picked.length) return "";
  const parts = picked.map((r) => {
    if (r.role === "product") return `${r.handle} is the product: match shape, label text, colours and proportions exactly, never restyle or invent packaging`;
    if (r.role === "character") return `${r.handle} is the character: keep face, hair, outfit and body exactly, no new people`;
    if (r.role === "style") return `${r.handle} is the look reference only: borrow palette, grade and texture, never its objects`;
    return `${r.handle} is the environment: keep geography, light direction and palette`;
  });
  return `REFERENCES: ${parts.join("; ")}.`;
}

/* ----------------------------------------------------------------- planner */

export function planBrief(brief = {}) {
  const runtime = pickRuntime(brief);
  const beats = RUNTIMES[runtime].beats;
  const model = normalizeModel(brief.model);
  const meta = VIDEO_MODELS[model];
  const aspect = normalizeAspect(brief.aspect);
  const style = styleSuffixFor(brief);
  const subject = String(brief.subject || "the subject").trim();
  const location = String(brief.location || "").trim();
  const detail = String(brief.detail || "").trim();
  const format = resolveFormat(brief);
  const warnings = [];

  const used = new Set();
  const refs = (brief.refs || []).map((r, i) => {
    const role = normalizeRole(r.role, i === 0 ? "product" : "character");
    const name = r.name || role || `ref${i + 1}`;
    const handle = r.handle && String(r.handle).startsWith("@") ? r.handle : refHandle(name, used);
    if (r.handle) used.add(String(r.handle).toLowerCase());
    return { ...r, role, name, handle, path: r.path || "" };
  });

  const alloc = allocateDurations(runtime, meta.durations, beats.length);
  warnings.push(...alloc.warnings);

  const overrides = brief.promptOverrides || {};
  const segments = beats.map((beat, i) => {
    const b = { ...(BEAT_COPY[beat] || BEAT_COPY.use), ...((FORMAT_COPY[format] || {})[beat] || {}) };
    const duration = alloc.durations[i];
    if (!meta.durations.includes(duration)) {
      warnings.push(`${beat}: ${duration}s không hợp lệ cho ${model} (${meta.durations.join("/")}s)`);
    }
    const wanted = BEAT_REFS[beat] || BEAT_REFS.use;
    const ordered = [];
    for (const role of wanted) for (const r of refs) if (r.role === role && !ordered.includes(r)) ordered.push(r);
    const picked = ordered.slice(0, meta.refCap);
    if (ordered.length > picked.length) {
      warnings.push(`${beat}: ${ordered.length} ref > cap ${meta.refCap} của ${model} — bỏ ${ordered.slice(picked.length).map((r) => r.handle).join(", ")}`);
    }
    const refLine = referenceLine(picked);
    const audioLine = brief.language === "en"
      ? b.audio
      : `${b.audio}; Vietnamese ambience only if the brief says so`;
    const id = `s${String(i + 1).padStart(2, "0")}`;

    const imagePrompt = [
      "GENERATE THE STORYBOARD IMAGE NOW.",
      `One image, single ${aspect} frame, no grid, no collage.`,
      "NO TEXT IN THE IMAGE: do not render words, labels, captions, or watermarks.",
      `STYLE: ${style}.`,
      `SHOT ${i + 1}/${beats.length} — ${beat.toUpperCase()} (${duration}s): ${b.image}.`,
      subject ? `SUBJECT: ${subject}${detail ? ` — ${detail}` : ""}.` : "",
      location ? `LOCATION: ${location}.` : "",
      refLine,
      "COMPOSITION: 2-3 readable layers, readable at phone size, 25% clean negative space for later text.",
      `NEGATIVE: ${negatives}.`,
    ].filter(Boolean).join(" ");

    const videoPrompt = [
      "NO TEXT IN THE IMAGE: do not render words, labels, captions, or watermarks.",
      `STYLE: ${style}.`,
      `ONE SHOT, ${duration}s, ${aspect}. ${b.motion}. No cuts, no transitions, no montage.`,
      subject ? `SUBJECT: ${subject}${detail ? `, ${detail}` : ""}.` : "",
      location ? `LOCATION: ${location}.` : "",
      refLine,
      `AUDIO: ${audioLine}. No music, no narration (added in post).`,
      "HANDOFF: end on a usable frame; wardrobe, light direction and product state must match the next shot.",
      `NEGATIVE: ${negatives}.`,
    ].filter(Boolean).join(" ");

    const o = overrides[id] || {};
    const preferredMode = meta.i2v ? "i2v" : meta.r2v && picked.length ? "r2v" : "t2v";
    const fallbackMode = meta.r2v && picked.length ? "r2v" : "t2v";
    return {
      id,
      index: i + 1,
      beat,
      purpose: b.purpose,
      duration,
      model,
      refs: picked.map((r) => r.name),
      handles: picked.map((r) => r.handle),
      refPaths: picked.map((r) => r.path).filter(Boolean),
      mode: preferredMode,
      fallbackMode,
      imagePrompt: o.imagePrompt || imagePrompt,
      videoPrompt: o.videoPrompt || videoPrompt,
    };
  });

  const credits = estimateCredits({ model, segments, brief, stills: segments.length });
  const budgetGuard = guardBudget(credits, brief.budgetCredits ?? 0, { action: "generate" });
  const hero = segments.findIndex((s) => s.beat === "use" || s.beat === "product");

  return {
    planVersion: PLAN_VERSION,
    appVersion: APP_VERSION,
    format,
    runtime,
    aspect,
    beats,
    plannedSeconds: alloc.total,
    overshoot: alloc.overshoot,
    styleSuffix: style,
    model,
    modelLabel: meta.label,
    modelNote: meta.note,
    refCap: meta.refCap,
    refs,
    negative: negatives,
    creditsEstimate: credits.total,
    credits,
    budgetGuard,
    storyboardNote: `Storyboard ${IMAGE_MODEL} = 0 credit video (chỉ tốn quota ảnh/ngày); tạo ảnh cần đăng nhập Flow, prompt pack thì không.`,
    segments,
    heroIndex: hero >= 0 ? hero : 0,
    warnings: [...new Set(warnings)],
    instructions: instructionCards({ brief, style, segments, refs, aspect, model, meta }),
  };
}

function instructionCards({ brief, style, segments, refs, aspect, model, meta }) {
  const product = refs.find((r) => r.role === "product");
  const characters = refs.filter((r) => r.role === "character");
  const styleRef = refs.find((r) => r.role === "style");
  return [
    { title: "Look lock", text: `Every generation must use this look: ${style}.`, enabled: true },
    { title: `${aspect} framing`, text: `Always ${aspect}, 24fps source, safe margins for platform UI; keep the subject inside the central 80%.`, enabled: true },
    ...(product ? [{ title: "Product lock", text: `The product must match ${product.handle} "${product.name}" exactly: shape, label text, colours, proportions. Never restyle or invent packaging.`, refs: product.path ? [product.path] : [], enabled: true }] : []),
    ...characters.map((r) => ({ title: `Character lock — ${r.name}`, text: `${r.handle} must keep the exact face, hair, outfit and body of the reference. No new people.`, refs: r.path ? [r.path] : [], enabled: true })),
    ...(styleRef ? [{ title: "Look reference", text: `${styleRef.handle} is a look reference only: palette, grade, texture. Never copy its objects.`, refs: styleRef.path ? [styleRef.path] : [], enabled: true }] : []),
    { title: "Storyboard first", text: "Generate and approve stills before any video generation. Animate the approved frame with i2v; never animate a broken still.", enabled: true },
    { title: "One shot per generation", text: "Each generated clip contains exactly one action and one camera move. No montage, no cuts, no transitions inside a clip.", enabled: true },
    { title: "No on-screen text", text: "Never render text, captions, logos, watermarks or UI inside the frame. Text and brand marks are added in post.", enabled: true },
    { title: "Audio policy", text: "Clean location ambience or practical sounds only. No music, no voice-over. Music/VO are added in post.", enabled: true },
    { title: "Continuity handoff", text: "Every clip ends on a usable frame; the next clip's first frame must match wardrobe, light direction and product state; avoid cutting mid-action.", enabled: true },
    { title: "Credit guard", text: `Model ${meta.label}: ${meta.credits} credit/clip (estimate), exactly 1 generation per shot. Never batch before the hero clip is approved.`, enabled: true },
    { title: "Model limits", text: `${meta.label}: ${meta.durations.join("/")}s, ${meta.refCap} reference images${meta.r2v ? "" : ", no references-to-video"}.`, enabled: true },
  ];
}

/* ------------------------------------------------------------------- packs */

const shotList = (plan) => plan.segments
  .map((s) => `[${s.id}] ${s.beat.toUpperCase()} — ${s.duration}s — ${s.mode} — ${s.purpose}`)
  .join("\n");

export function buildStoryboard(plan) {
  const prompts = (plan.segments || []).map((s) => ({
    id: s.id,
    index: s.index,
    beat: s.beat,
    duration: s.duration,
    file: `storyboard/${s.id}.png`,
    prompt: s.imagePrompt,
  }));
  return {
    model: IMAGE_MODEL,
    aspect: plan.aspect || DEFAULT_ASPECT,
    credits: IMAGE_CREDITS,
    creditsNote: IMAGE_CREDITS_NOTE,
    requiresLogin: true,
    loginCommand: "gflow auth login --browser chrome",
    prompts,
    text: prompts.map((p) => p.prompt.replace(/\s+/g, " ").trim()).join("\n") + (prompts.length ? "\n" : ""),
  };
}

export function buildPack(brief, plan, project = {}) {
  const storyboard = buildStoryboard(plan);
  const credits = plan.credits || {};
  const md = [
    `# Prompt pack v4 — ${brief.title || project.slug || "flow-project"}`,
    "",
    `- Plan: **${plan.planVersion}** · runtime ${plan.runtime}s (planned ${plan.plannedSeconds}s) · ${plan.segments.length} clip · ${plan.aspect} · model **${plan.modelLabel}**`,
    `- Credit estimate: **${credits.total ?? plan.creditsEstimate}** (video ${credits.videoCredits ?? "?"} + ảnh ${credits.imageCredits ?? 0}); ${MAX_CLIP_COUNT} generation/clip`,
    `- Budget: ${brief.budgetCredits ?? 0} · guard: ${plan.budgetGuard?.code || "?"}`,
    `- Look: ${plan.styleSuffix}`,
    brief.notes ? `- Notes: ${brief.notes}` : "",
    "",
    "## 0. Auth (một lần)",
    "```bash",
    "gflow auth login --browser chrome   # đăng nhập đúng account có Flow/Veo credits",
    "```",
    "Prompt pack + credit estimate chạy được khi chưa đăng nhập. Pipeline thật (ảnh/clip) thì cần.",
    "",
    "## 1. Segment map",
    shotList(plan),
    "",
    "## 2. Refs (@handles)",
    ...(plan.refs || []).map((r) => `- \`${r.handle}\` — ${r.role} · \`${r.path || r.name}\``),
    plan.refs?.length ? "" : "- (chưa có ref — identity sẽ trôi; upload packshot/character trước khi animate)",
    "## 3. Storyboard stills (nano-pro · 0 video credit)",
    "Mỗi shot một ảnh 9:16, tên file cố định để i2v dùng lại:",
    "",
    "```bash",
    `gflow image t2i "<prompt của s02>" --aspect ${plan.aspect} --model ${IMAGE_MODEL} -o storyboard/s02.png --json --project "$FLOW_PROJECT_ID"`,
    "```",
    "",
    "## 4. Shot prompts (hero trước)",
  ];
  plan.segments.forEach((s, i) => {
    md.push(
      "",
      `### ${s.id} — ${s.beat} — ${s.duration}s — ${s.mode}${i === plan.heroIndex ? "  ← HERO (generate this first)" : ""}`,
      "",
      `Refs: ${s.handles.length ? s.handles.map((h) => `\`${h}\``).join(", ") : "(không)"}`,
      "",
      "**Still prompt**",
      "```",
      s.imagePrompt,
      "```",
      "**Clip prompt**",
      "```",
      s.videoPrompt,
      "```",
    );
  });
  md.push(
    "",
    "## 5. Guardrails",
    `- 1 generation/clip, ${VIDEO_MODELS[plan.model].durations.join("/")}s; 10s chỉ với omni-flash.`,
    "- Storyboard duyệt (nhãn, tay, địa hình, text-free) trước khi animate.",
    "- Hero clip trước; chưa duyệt thì không batch.",
    "- Không text/logo/watermark trong frame; nhạc/VO thêm ở post.",
    `- Credit: ${CREDITS_NOTE}`,
    "",
    "## 6. Handoff",
    "Brief → Storyboard duyệt → Hero clip → Batch → QC → Master ffmpeg → editor `http://127.0.0.1:4317`.",
    "",
  );
  return {
    md: md.filter((x) => x != null).join("\n"),
    json: JSON.stringify({ appVersion: APP_VERSION, project: project.slug || null, brief, plan }, null, 2),
    storyboard: storyboard.text,
    commands: commandScript(brief, plan, project),
    agentBrief: agentBriefToml(plan),
  };
}

const dq = (s) => `"${String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\$/g, "\\$").replace(/`/g, "\\`")}"`;

export function commandScript(brief, plan, project = {}) {
  const aspect = plan.aspect || DEFAULT_ASPECT;
  const lines = [
    "#!/usr/bin/env bash",
    "set -euo pipefail",
    `# SoKinL AI · Flow v4 — generated commands for ${project.slug || "flow-project"}`,
    "# Run inside the project dir (flow-projects/<slug>).",
    "# 0) Đăng nhập một lần (bỏ qua nếu chỉ xuất prompt pack):",
    "#    gflow auth login --browser chrome",
    "# 1) Flow project id + Agent brief (0 credit):",
    `# FLOW_PROJECT_ID="<id từ: gflow project create --name ${dq(brief.title || project.slug || "flow")} --json>"`,
    ': "${FLOW_PROJECT_ID:?set FLOW_PROJECT_ID first}"',
    'gflow instructions apply flow-pack/agent-brief.toml --project "$FLOW_PROJECT_ID"',
    'gflow instructions list --project "$FLOW_PROJECT_ID"   # xác nhận card đã vào project',
    "",
    "# 2) Storyboard stills — nano-pro, 0 video credit, 1 call/shot để giữ tên file:",
  ];
  plan.segments.forEach((s) => {
    lines.push(`gflow image t2i ${dq(s.imagePrompt)} --aspect ${aspect} --model ${IMAGE_MODEL} -o storyboard/${s.id}.png --json --project "$FLOW_PROJECT_ID"`);
  });
  lines.push("", "# 3) HERO clip first — i2v từ ảnh đã duyệt, count 1:");
  const hero = plan.segments[plan.heroIndex];
  lines.push(
    `gflow video i2v -i storyboard/${hero.id}.png ${dq(hero.videoPrompt)} --model ${plan.model} --duration ${hero.duration} --aspect ${aspect} --count 1 --out-dir clips/ --json --project "$FLOW_PROJECT_ID"`,
  );
  lines.push("", "# ⚠ XEM hero clip trước. Chỉ chạy phần 4 khi hero đạt (đừng batch mù).");
  lines.push("");
  lines.push("", "# 4) Sau khi duyệt hero, chạy các clip còn lại:");
  plan.segments.forEach((s, i) => {
    if (i === plan.heroIndex) return;
    lines.push(
      `gflow video i2v -i storyboard/${s.id}.png ${dq(s.videoPrompt)} --model ${plan.model} --duration ${s.duration} --aspect ${aspect} --count 1 --out-dir clips/ --json --project "$FLOW_PROJECT_ID"`,
    );
  });
  lines.push(
    "",
    "# 5) Ghép server-side (credit-free) hoặc dùng nút Assemble (ffmpeg local):",
    '# gflow scene create <workflowId:s>... --project "$FLOW_PROJECT_ID" -o out/scene.mp4',
    "",
    "# 6) Clip đã trả tiền mà tải lỗi: gflow data download <mediaId> --out clips/",
    "",
  );
  return lines.join("\n");
}

export function agentBriefToml(plan) {
  const safe = (s) => String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  return plan.instructions.map((c) => [
    "[[card]]",
    `title = "${safe(c.title)}"`,
    `text = "${safe(c.text)}"`,
    ...(c.refs || []).map((r) => `ref = "${safe(r)}"`),
    `enabled = ${c.enabled ? "true" : "false"}`,
    "",
  ].join("\n")).join("\n");
}

/* ---------------------------------------------- Flow-native Tool spec (v4) */

export function toolV3Spec(brief) {
  const refs = brief?.refs || [];
  const sample = planBrief({ ...brief, runtime: brief?.runtime || 20, refs });
  const inputs = [
    ["refs", "1–4 ảnh tham chiếu có role: product / character / style / environment", "bắt buộc khi cần giữ identity", "Veo chỉ nhận 3 ref, omni-flash 7"],
    ["brief", "1 câu yêu cầu + subject/location/detail", "bắt buộc", "Càng cụ thể prompt càng tốt"],
    ["format", "Tự động / Quảng cáo sản phẩm / Phim ngắn / Mood film / Fashion / UGC", "Tự động", "Suy ra từ brief"],
    ["runtime", "15 / 20 / 30 / 45 / 60s", "20s", "Số clip + duration hợp lệ theo model"],
    ["aspect", "9:16 / 16:9", "9:16", "TikTok/Reels/Shorts"],
    ["model", "Veo Lite / Fast / Quality / Omni Flash", "Veo Fast", "Quality chỉ 8s và không R2V"],
    ["budget", "credit tối đa được phép đốt", "0 = chỉ prompt", "Chặn trước khi gọi generate"],
  ];
  const gates = [
    "Auth gate: không generate khi Flow chưa đăng nhập; prompt pack vẫn chạy 0 credit.",
    "Budget gate: budget = 0 ⇒ chỉ prompt pack; estimate > budget ⇒ chặn, không retry mù.",
    "Storyboard gate: phải duyệt storyboard (label/shape/hands/geography/text-free) trước khi animate.",
    "Hero gate: hero clip chưa có thì không batch; mỗi shot đúng 1 generation.",
    "Model gate: duration phải thuộc matrix của model (Veo 4/6/8s; Omni 4/6/8/10s); Quality chỉ 8s, không R2V.",
    "Ref gate: mỗi prompt nhắc đúng @handle; vượt ref cap thì bỏ bớt theo priority product > character > environment > style.",
    "No on-screen text/logo/watermark; nhạc/VO ở post.",
    "Không bịa số/claim/quote; credit thật ghi vào credit-log.jsonl để hiệu chuẩn rate card.",
  ];
  return {
    name: "Flow Film Director v4",
    tagline: "Brief + refs → segment map → storyboard duyệt → hero clip → batch → QC → master, có auth gate + credit guard",
    inputs,
    outputs: [
      "Segment map với duration hợp lệ theo model",
      "Still prompts (storyboard-first) + clip prompts 1 shot/clip",
      "flow-pack/{prompt-pack.md,json,storyboard.txt,gflow-commands.sh,agent-brief.toml}",
      "Credit estimate + budget guard + handoff 6 bước",
      "Clips + out/master-9x16.mp4 + poster + qc-report",
    ],
    gates,
    ui: [
      "Cột trái: refs theo role + brief + format/runtime/aspect/model/budget",
      "Bước 1 Brief: subject/location/detail, refs có @handle",
      "Bước 2 Storyboard: still prompts + ảnh + nút duyệt (chặn video tới khi duyệt)",
      "Bước 3–4 Hero/Batch: 1 generation/shot, log stream, lỗi dừng",
      "Bước 5–6 QC/Master: ffprobe + ffmpeg, report trong out/",
      "Footer: auth pill + lệnh đăng nhập + credit-log",
    ],
    upgradeChecklist: [
      ["v3 duration lệch runtime (20s → 28s)", "allocateDurations: tổng ≥ runtime, mọi clip đúng matrix model"],
      ["v3 auth regex bỏ sót 410", "auth-gate.mjs đọc JSON status_code + exit code; trả needs_login"],
      ["v3 storyboard = prompt suông", "storyboard-first: still prompt command ngay câu đầu, approve gate, i2v từ still"],
      ["v3 credit chỉ 1 con số", "estimate tách video/ảnh, rate card override, credit-log.jsonl hiệu chuẩn"],
      ["v3 ref không role chuẩn", "4 role product/character/style/environment + @handle trong mọi prompt"],
      ["v3 thiếu handoff", "6 bước + next step + deep-link editor 4317"],
      ["v3 không test offline", "self-test.mjs: determinism, duration matrix, budget, auth gate, handoff"],
    ],
    templates: sample.instructions.map((c) => c.title),
    instructionCards: sample.instructions,
    refRoles: REF_ROLES.map((r) => r.id),
  };
}
