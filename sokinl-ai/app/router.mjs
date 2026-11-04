// Auto-router: one vague request → which kit, which style, how long, which music source, what is missing.
// Eight SoKinL AI kits share the pipeline skeleton but NOT the expressive surface:
//   farm            = scene vocabulary for a product (hook/label/photo/illus/howto/tips/offer) + kraft/gift/fresh + licensed bed
//   tech            = scene vocabulary for an idea (tree/stack/compare/bars/segments/flow/stat/shot/quote/code/meme/outro) + night-teal/grid-whiteboard + synth CC0
//   comic           = comic-book hype (cover/stats/power/statement/outro) + comic-halftone + CC0 hip-hop
//   option-compare  = 3–4 similar options → pick one (stack/option/pick/focus/rule) + crt-signal-hud + bundled 116 BPM bed
//   explainer       = one manual business process replaced by an AI agent, music-only (no voice) + pencil-notebook
//   product-promo   = shop product promo 15–25s for 1–6 items, music-only (no voice) + 5 looks (night-block/pastel-band/soft-luxe/pop-sticker/editorial-mono)
//   profile-intro   = one person's own site → 30–45s horizontal 16:9 showreel, music-only + 4 looks (showreel-ink default)
//   english-learning = 2–3 common English mistakes → 60–90s vertical lesson, music-only + sticky-doodle
//   flow            = AI footage from refs (Veo/i2v/r2v) + generated shots, no real product photos needed
// This module decides deterministically and explains WHY, so a wrong route is debuggable.

import { KITS } from "./kits.mjs";

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

// Whole-token matching on the normalised text: "tra" must not fire inside "trau", "lo" not inside "flow".
const includesAny = (text, words) => {
  const hay = ` ${text} `;
  return words.filter((w) => {
    const needle = norm(w);
    if (!needle) return false;
    if (/[^a-z0-9]/.test(needle)) return hay.includes(` ${needle} `) || hay.includes(` ${needle}`) || hay.includes(`${needle} `);
    return new RegExp(`(^|[^a-z0-9])${needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^a-z0-9])`, "i").test(text);
  });
};

const FARM_STRONG = [
  "nong san", "dac san", "nha vuon", "trai cay", "mat ong", "chanh", "gung", "gạo", "gao", "ca phe", "hat dieu", "hat sen",
  "mam", "kho ca", "banh", "mut", "tra", "yen", "dong trung", "nam kho", "rau cu", "thit kho", "ruou", "nuoc mam",
  "hu", "lo", "can", "hop qua", "giao hang", "ship", "ban online", "khach dat", "gia ban", "gia le", "vua thu hoach",
  "vuon", "nong trai", "che bien", "me lam", "lam tay", "sach", "huu co", "ocop",
];
const FARM_WEAK = ["san pham", "ban hang", "quang cao", "mua", "dat hang", "khach hang", "review san pham", "anh san pham"];

const TECH_STRONG = [
  "ai", "tri tue nhan han tao", "llm", "model", "gpt", "gemini", "claude", "api", "sdk", "dev", "developer", "code",
  "benchmark", "token", "gpu", "chip", "wifi", "5g", "6g", "ssd", "ram", "cpu", "http", "quic", "dns", "kubernetes",
  "docker", "cloud", "server", "database", "thuat toan", "thuat toan", "ma nguon", "open source", "tool", "framework",
  "tin cong nghe", "cong nghe", "ky thuat", "lap trinh", "quantum", "robot", "vr", "ar", "blockchain", "crypto",
  "vi sao", "tai sao", "hoat dong the nao", "giai thich", "so sanh", "benchmark", "dien ra the nao",
  "app", "ung dung", "phan mem", "website", "landing page", "saas", "api",
];
const TECH_WEAK = ["tin tuc", "ra mat", "cap nhat", "phien ban", "tinh nang", "hieu nang", "toi uu", "lo hong", "bao mat"];

const FLOW_STRONG = [
  "google flow", "veo", "phim ai", "quay bang ai", "tao clip bang ai", "ai tao video", "text to video", "image to video",
  "nano banana", "genai video", "phim ngan tu anh", "nhan vat nhat quan", "giu nguyen khuon mat", "reference image",
];
const FLOW_WEAK = ["phim ngan", "mood film", "lookbook", "treatment", "storyboard", "dien vien", "boi canh"];

const COMIC_STRONG = ["comic", "truyen tranh", "halftone", "hype", "kho tai nguyen", "repo", "changelog", "release note", "launch", "power"];
const COMIC_WEAK = ["ra mat", "tinh nang moi", "ban tin", "su kien", "gioi thieu"];

const OPTION_STRONG = ["so sanh", "chon cai nao", "nen chon", "phuong an nao", "option", "hay la", "khac nhau", "khac gi", "vs", "so sanh 3", "so sanh 4"];
const OPTION_WEAK = ["lua chon", "4 cach", "3 cach", "cai nao", "chon giua"];

const EXPLAINER_STRONG = ["explainer", "giai thich quy trinh", "doanh nghiep", "chu doanh nghiep", "thay viec", "tu dong hoa", "agent lam thay", "tiet kiem gio", "quy trinh thu cong", "bai toan van hanh"];
const EXPLAINER_WEAK = ["quy trinh", "van hanh", "hoa don", "cong no", "truoc va sau", "nhan vien"];

const PROMO_STRONG = [
  "product promo", "promo", "quang cao shop", "quang cao cua hang", "bst san pham", "trang san pham",
  "link san pham", "nhieu san pham", "shop online", "ad ngan", "gioi thieu san pham",
  "night-block", "pastel-band", "soft-luxe", "pop-sticker", "editorial-mono",
];
const PROMO_WEAK = ["san pham", "bo suu tap", "lookbook", "catalogue", "gia san pham"];

const PROFILE_STRONG = [
  "profile intro", "showreel", "gioi thieu ban than", "video gioi thieu ban than", "ho so ca nhan",
  "dien gia", "speaker", "founder", "personal brand", "thuong hieu ca nhan", "portfolio", "ly lich",
];
const PROFILE_WEAK = ["chuyen gia", "tu van", "mentor", "coach", "website ca nhan", "kinh nghiem cua toi", "su nghiep"];

const ENGLISH_STRONG = [
  "tieng anh", "english", "loi tieng anh", "hoc tieng anh", "day tieng anh", "ngu phap",
  "phat am", "trong am", "ipa", "tu vung", "giao tiep tieng anh",
];
const ENGLISH_WEAK = ["phuong phap hoc", "hoc ngoai ngu", "ielts", "toeic", "bai hoc", "sua cau sai"];

const GIFT_WORDS = [
  "qua", "biet", "tet", "cao cap", "hop qua", "qua tang", "sang trong", "doanh nghiep", "doi tac",
  // món nhậu / đặc sản khô: khô mực 960k/kg là hàng biếu, không phải hàng chợ (2026-10-31)
  "nhau", "mon nhau", "dac san", "kho muc", "kho ca", "qua bieu", "hang khô", "do kho",
];
const FRESH_WORDS = ["van phong", "chung cu", "tien loi", "tien dung", "healthy", "an sang", "meal prep", "gym", "gọn", "sach se", "tre trung", "ban ron"];

/** First price in the text, normalised to VND ("960.000" / "960k" / "960 nghìn" → 960000). */
function priceOf(text) {
  const m = /(\d{1,3}(?:[.,]\d{3})+|\d{2,6})\s*(k|nghin|ngan|trieu)?/.exec(text);
  if (!m) return 0;
  const n = Number(m[1].replace(/[.,]/g, ""));
  if (!Number.isFinite(n)) return 0;
  if (m[2] === "trieu") return n * 1_000_000;
  return m[2] ? n * 1_000 : n;
}
const WHITEBOARD_WORDS = ["code", "so lieu", "data", "benchmark", "kien truc", "thuat toan", "so sanh thong so", "bieu do", "bang so lieu", "cau truc"];

const VOICES = {
  farm: { default: "Ngọc Huyền", male: "Thanh Bình", southern: "Thùy Dung" },
  tech: { default: "Hải Đăng", female: "Ngọc Huyền", southern: "Thùy Dung" },
  comic: { default: "Thanh Bình", female: "Ngọc Huyền", southern: "Thùy Dung" },
  "option-compare": { default: "Hải Đăng", female: "Ngọc Huyền", southern: "Thùy Dung" },
  explainer: { default: null }, // music-only: no voice
  "product-promo": { default: null }, // music-only: no voice
  "profile-intro": { default: null }, // music-only: no voice
  "english-learning": { default: null }, // music-only: no voice
  flow: { default: "post-production" },
};

function extractSeconds(text) {
  const m = /(\d{2,3})\s*(s|giay|giây)\b/.exec(text);
  if (m) return Number(m[1]);
  const m2 = /(\d{1,2})\s*(phut|phút)\b/.exec(text);
  if (m2) return Number(m2[1]) * 60;
  return null;
}

function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

export function decideStyle(mode, text) {
  const n = norm(text);
  if (mode === "farm") {
    // Giá ≥ 500k/đơn vị là hàng đặc sản/quà biếu — look kraft (chợ quê, giá bình dân) sai hoàn toàn.
    const price = priceOf(n);
    if (includesAny(n, GIFT_WORDS).length || price >= 500000) {
      return { id: "gift", why: price >= 500000 ? "giá ≥ 500k/đơn vị → đặc sản/quà biếu" : "có tín hiệu quà biếu/Tết/cao cấp" };
    }
    if (includesAny(n, FRESH_WORDS).length) return { id: "fresh", why: "có tín hiệu văn phòng/chung cư/sạch-tiện" };
    return { id: "kraft", why: "mặc định nhà vườn/hàng làm tay" };
  }
  if (mode === "tech") {
    if (includesAny(n, WHITEBOARD_WORDS).length) return { id: "grid-whiteboard", why: "nội dung thiên data/code/so sánh thông số" };
    return { id: "night-teal", why: "mặc định tin/tool công nghệ" };
  }
  if (mode === "comic") return { id: "comic-halftone", why: "kit comic hype chỉ có một look halftone" };
  if (mode === "option-compare") return { id: "crt-signal-hud", why: "kit option-compare Basic chỉ có một look CRT signal" };
  if (mode === "explainer") return { id: "pencil-notebook", why: "kit explainer chỉ có một look robot phác chì" };
  if (mode === "profile-intro") {
    if (n.includes("linen")) return { id: "linen-editorial", why: "tín hiệu linen/biên tập" };
    if (n.includes("swiss") || n.includes("grid")) return { id: "swiss-grid", why: "tín hiệu grid/tối giản Thuỵ Sĩ" };
    if (n.includes("sage")) return { id: "sage-ink-press", why: "tín hiệu giấy kem/mực navy" };
    return { id: "showreel-ink", why: "mặc định showreel-ink (navy ink, film grain)" };
  }
  if (mode === "english-learning") return { id: "sticky-doodle", why: "kit english-learning khoá một look sticky-doodle" };
  if (mode === "big-canvas") return { id: "sketch-mindmap-canvas", why: "kit big-canvas khoá một look bút-mực vẽ tay" };
  if (mode === "product-promo") {
    if (n.includes("pastel") || n.includes("tre em") || n.includes("van phong pham")) return { id: "pastel-band", why: "tín hiệu pastel/trẻ em/quà tặng" };
    if (n.includes("luxe") || n.includes("trang suc") || n.includes("my pham") || n.includes("cao cap")) return { id: "soft-luxe", why: "tín hiệu cao cấp/nội thất/mỹ phẩm" };
    if (n.includes("sticker") || n.includes("pop") || n.includes("an vat")) return { id: "pop-sticker", why: "tín hiệu tươi vui/pop/ăn vặt" };
    if (n.includes("editorial") || n.includes("mono") || n.includes("thoi trang")) return { id: "editorial-mono", why: "tín hiệu thời trang/tạp chí đen trắng" };
    return { id: "night-block", why: "mặc định night-block (nền đen, brand colour)" };
  }
  return { id: "veo", why: "Flow tự chọn look; khoá bằng styleSuffix trong brief" };
}

export const LOCALISED_LABELS = {
  farm: "🌾 Farm market",
  tech: "🖥️ Tech brief",
  comic: "🦸 Comic hype",
  "option-compare": "🆚 Option compare",
  explainer: "🧑‍🏫 Explainer AI",
  "product-promo": "🛍️ Product promo",
  "profile-intro": "Profile intro (16:9)",
  "english-learning": "English lesson",
  "big-canvas": "🧠 Big canvas mind map",
  flow: "🎬 Flow (AI footage)",
};

export const MUSIC_BY_KIT = {
  farm: "bed có license, xếp lại theo beat grid (arrange-music)",
  tech: "synth bed tự soạn CC0 (compose-synth-music)",
  comic: "CC0 hip-hop 110 BPM + 9 SFX (app tự chép bộ CC0)",
  "option-compare": "bed 116 BPM bundled, xếp theo beat grid (arrange-music)",
  explainer: "nhạc nền bundled (music-only, không voice)",
  "product-promo": "nhạc điện tử 120 BPM bundled/tự soạn (music-only, không voice)",
  "profile-intro": "nhạc nền bundled 120 BPM, drop khớp câu philosophy (music-only, không voice)",
  "english-learning": "nhạc lo-fi bundled (music-only, không voice)",
  "big-canvas": "lo-fi bed có license, xếp theo beat grid (arrange-music)",
  flow: "thêm ở post (nhạc/VO không generate cùng clip)",
};

export function parseOutputLength(str) {
  if (!str) return null;
  const m = String(str).match(/(\d+)\s*[–-]\s*(\d+)/);
  if (m) return { min: Number(m[1]), max: Number(m[2]) };
  return null;
}

export function getMissingAndNext(mode, opts = {}) {
  const hasFiles = !!opts.hasFiles;
  const missing = [];
  const nextActions = [];
  if (mode === "farm") {
    if (!hasFiles) missing.push("3–8 ảnh sản phẩm (và tối đa 1 clip 5–15s)");
    missing.push("mô tả sản phẩm + giá + kênh nhận đơn (Zalo/phone/page)");
    nextActions.push("Tạo project Farm với style đã chọn", "Đưa ảnh/clip vào assets/raw → Ingest", "Viết facts.md từ mô tả người bán", "Build → Gate A/B → Render");
  } else if (mode === "tech") {
    missing.push("1 nguồn cho mỗi con số (link hoặc ảnh chụp công khai)");
    missing.push("facts.md: claim | nguồn + ngày | verified/derived/illustrative");
    nextActions.push("Tạo project Tech với style đã chọn", "Chụp screenshot nguồn (capture-shot)", "Viết facts/script/storyboard", "Build → Gate A/B → Render");
  } else if (mode === "comic") {
    missing.push("chủ thể + 3–5 ý 'power' (tính năng/kho tài nguyên) cần hype");
    missing.push("ảnh chụp sản phẩm/tính năng công khai (nếu có) + nguồn cho mọi con số");
    nextActions.push("Tạo project Comic", "Viết data/script.json + storyboard.json (+ music-arrangement.json)", "Gate A/B → Render");
  } else if (mode === "option-compare") {
    missing.push("3–4 lựa chọn thật sự dễ lẫn + 1 nguồn cho mỗi định nghĩa");
    missing.push("facts.md: điều kiện riêng của từng option, option cuối là 'chỉ khi…'");
    nextActions.push("Tạo project Option compare", "Viết facts + script + storyboard", "Gate A/B → Render");
  } else if (mode === "explainer") {
    missing.push("một quy trình thủ công cụ thể + số liệu trước/sau có nguồn");
    missing.push("script.json (root) theo schema explainer 60–90s, không voice/caption");
    nextActions.push("Tạo project Explainer", "Viết script.json + data/facts.md", "Validate → Gate A/B → Render (review-gate)");
  } else if (mode === "product-promo") {
    missing.push("URL sản phẩm hoặc ảnh + tên + giá của 1–6 sản phẩm thuộc 1 shop");
    missing.push("data/product.json (tên, giá, kicker, logo, slam words, liên hệ)");
    nextActions.push("Tạo project Product promo với style đã chọn", "Trích xuất hoặc điền data/product.json", "Review-product → Build → QA → Gate B → Render");
  } else if (mode === "profile-intro") {
    missing.push("website của chính người đó (hoặc data/profile.json đã điền: hook, vai trò, cột mốc, số liệu)");
    missing.push("ảnh chân dung + ảnh sự kiện của chính họ (≥ 8 ảnh nếu muốn photo wall)");
    nextActions.push("Tạo project Profile intro (16:9)", "Điền data/profile.json + data/facts.md", "Review-profile → Build → QA → Render");
  } else if (mode === "english-learning") {
    missing.push("2–3 lỗi tiếng Anh cụ thể cần dạy (câu sai → câu đúng)");
    missing.push("IPA/trọng âm đã tra Cambridge/Oxford Learner's (ghi nguồn ở outro.credit)");
    nextActions.push("Tạo project English lesson", "Viết script.json ở thư mục gốc (5–7 cảnh)", "Validate → Gate A → Sync → Gate B → Render");
  } else if (mode === "big-canvas") {
    missing.push("chủ đề có 6–10 phần/nhánh (hệ sinh thái, dòng sản phẩm, stack công nghệ…)");
    missing.push("mỗi nhánh 1 câu chốt + facts có nguồn (data/facts.md)");
    nextActions.push("Tạo project Big canvas mind map", "Viết data/facts.md + data/script.json + storyboard", "Gate A/B → Render");
  } else {
    missing.push("1–3 ảnh ref (product/character/location)");
    missing.push("budget credit (mặc định 0 = chỉ xuất prompt pack)");
    nextActions.push("Mở SoKinL AI · Flow → tạo Flow project", "Cài Agent brief (0 credit)", "Storyboard ảnh → duyệt", "Hero clip → duyệt → batch");
  }
  return { missing, nextActions };
}

export function routeForKit(kitId, prompt = "", opts = {}) {
  const text = String(prompt || "").trim();
  const mode = String(kitId || "").trim();
  const kit = KITS[mode] || null;
  if (!kit && mode !== "flow") {
    throw new Error(`unknown kit "${mode}"`);
  }

  const secondsAsked = extractSeconds(text);
  const defaultRuntimes = {
    farm: 35,
    tech: 80,
    comic: 35,
    "option-compare": 48,
    explainer: 75,
    "product-promo": 20,
    "profile-intro": 38,
    "english-learning": 75,
    flow: 30,
  };

  const lenRange = parseOutputLength(kit?.outputLength);
  const minSec = lenRange ? lenRange.min : 15;
  const maxSec = lenRange ? lenRange.max : 120;
  const baseRuntime = secondsAsked || opts.runtime || opts.defaultRuntime || defaultRuntimes[mode] || Math.round((minSec + maxSec) / 2);
  const runtime = clamp(baseRuntime, minSec, maxSec);

  let style;
  if (opts.style && kit?.styles?.some((s) => s.id === opts.style)) {
    style = { id: opts.style, why: `chọn theo yêu cầu: ${opts.style}` };
  } else {
    style = decideStyle(mode === "flow" ? "flow" : mode, text);
    if (kit && !kit.styles?.some((s) => s.id === style.id)) {
      style = { id: kit.styleDefault, why: `mặc định của kit ${kit.name}` };
    }
  }

  const aspect = kit ? (kit.aspect || "9:16") : (mode === "profile-intro" ? "16:9" : "9:16");
  const language = opts.language || (mode === "english-learning" ? "vi" : /tieng anh|english/i.test(text) ? "en" : (kit?.languageDefault || "vi"));
  const voice = opts.voice !== undefined ? opts.voice : (kit ? (kit.voiceDefault ?? null) : (VOICES[mode]?.default || null));

  const hasFiles = !!opts.hasFiles;
  const hasLinks = !!opts.hasLinks;
  const { missing, nextActions } = getMissingAndNext(mode, { hasFiles, hasLinks });

  const label = LOCALISED_LABELS[mode] || kit?.name || mode;
  const reason = `Chọn kit thủ công: ${kit?.name || mode}`;
  const reasons = [reason];
  if (style.why) reasons.push(style.why);

  return {
    request: text,
    mode,
    selected_kit: mode,
    reason,
    app: mode === "flow" ? "sokinl-flow" : "sokinl-ai",
    kit: mode === "flow" ? null : mode,
    style: style.id,
    styleWhy: style.why,
    runtime,
    aspect,
    language,
    voice,
    music: MUSIC_BY_KIT[mode] || "",
    confidence: 100,
    ambiguous: false,
    scores: { [mode]: 100 },
    reasons,
    missing,
    nextActions,
    label,
    ask: null,
  };
}

export function preFilterKits(requestedAspect = "9:16", hasPhotos = false) {
  const passed = [];
  const rejected = {};
  for (const [id, kit] of Object.entries(KITS)) {
    // 1. Hard filter on Aspect Ratio
    if (requestedAspect && kit.aspect !== requestedAspect) {
      rejected[id] = `Không khớp tỷ lệ khung hình ${requestedAspect} (kit yêu cầu ${kit.aspect})`;
      continue;
    }
    // 2. Hard filter on Required Assets
    if (kit.requiredAssets?.includes("photos") && !hasPhotos) {
      rejected[id] = `Kit yêu cầu ảnh sản phẩm/ảnh chân dung nhưng người dùng chưa cung cấp ảnh`;
      continue;
    }
    passed.push(id);
  }
  return { passed, rejected };
}

const RISK_WORDS = [
  "lai phat", "mat trang", "cam bay", "sai lam", "canh bao", "rui ro", "no xau", "lai suat",
  "bi phat", "an dai", "sap bay", "mat tien", "tien phat", "vay nong",
];

export function detectIntent(text = "") {
  const n = norm(text);
  const compScore = includesAny(n, OPTION_STRONG).length * 4 + includesAny(n, OPTION_WEAK).length * 2;
  // "giá 280k" / "280k một cuộn" is a sales signal even without farm keywords.
  const priceSignal = /(?:^|[^\p{L}\p{N}])(?:giá\s+)?\d{1,4}\s*(?:k|nghìn|ngàn)(?![\p{L}\p{N}])/iu.test(text) ? 3 : 0;
  const salesScore = includesAny(n, FARM_STRONG).length * 3 + includesAny(n, FARM_WEAK).length + includesAny(n, PROMO_STRONG).length * 3 + includesAny(n, PROMO_WEAK).length + priceSignal;
  const knowScore = includesAny(n, TECH_STRONG).length * 2 + includesAny(n, TECH_WEAK).length + includesAny(n, EXPLAINER_STRONG).length * 3 + includesAny(n, ENGLISH_STRONG).length * 3;
  const storyScore = includesAny(n, COMIC_STRONG).length * 3 + includesAny(n, PROFILE_STRONG).length * 3 + (n.includes("cau chuyen") || n.includes("hanh trinh") || n.includes("tieu su") ? 3 : 0);

  // "Tại sao/Vì sao/Giải thích … lãi phạt/mất trắng/cạm bẫy/sai lầm": an explanation of a risk
  // is a knowledge video. Money words ("tiền", "trả") must not drag it into sales.
  const isRiskExplanation = /^(?:tai sao|vi sao|giai thich|ly do|why)\b/.test(n) && includesAny(n, RISK_WORDS).length > 0;

  if (compScore > 0 && compScore >= salesScore && compScore >= knowScore) return "comparison";
  if (isRiskExplanation) return "knowledge";
  if (salesScore > 0 && salesScore >= knowScore && salesScore >= compScore) return "sales";
  if (knowScore > 0 && knowScore >= storyScore) return "knowledge";
  if (storyScore > 0) return "story";
  return "knowledge";
}

export function routeRequest(request, opts = {}) {
  if (opts.forcedKit) {
    return routeForKit(opts.forcedKit, request, opts);
  }
  const text = String(request || "").trim();
  const n = norm(text);
  const hasFiles = Boolean(opts.hasFiles || (Array.isArray(opts.files) && opts.files.length > 0) || opts.photos === true || Boolean(opts.driveLinks?.length));
  const hasLinks = !!opts.hasLinks;
  const secondsAsked = extractSeconds(text);

  // Aspect ratio detection (default 9:16 unless user requested 16:9)
  let requestedAspect = opts.aspect || (/(\b16[:/]9\b|ngang\b|landscape\b)/i.test(text) ? "16:9" : "9:16");

  // Step 1: Pre-filter kits with hard constraints (Aspect ratio + Required assets)
  let { passed, rejected } = preFilterKits(requestedAspect, hasFiles);
  if (!passed.length) {
    // Fallback aspect if no kit matched requested aspect
    requestedAspect = "9:16";
    const retry = preFilterKits("9:16", hasFiles);
    passed = retry.passed;
    rejected = { ...rejected, ...retry.rejected };
  }

  // AI footage / Flow detection
  const flowStrong = includesAny(n, FLOW_STRONG);
  const flowWeak = includesAny(n, FLOW_WEAK);
  const flowScore = flowStrong.length * 4 + flowWeak.length + (opts.refs ? 1 : 0);
  const isFlow = flowStrong.length >= 1 || (flowScore >= 5 && !hasFiles);

  if (isFlow) {
    const runtime = clamp(secondsAsked || (opts.defaultRuntime || 30), 15, 120);
    const style = decideStyle("flow", text);
    const reason = "Khớp mục tiêu tạo video AI footage (Google Flow / Veo).";
    return {
      request: text,
      mode: "flow",
      selected_kit: "flow",
      reason,
      app: "sokinl-flow",
      kit: null,
      style: style.id,
      styleWhy: style.why,
      runtime,
      aspect: requestedAspect,
      language: /tieng anh|english/i.test(text) ? "en" : "vi",
      voice: "post-production",
      music: MUSIC_BY_KIT.flow,
      confidence: 90,
      ambiguous: false,
      scores: { flow: 100 },
      reasons: [reason],
      missing: ["1–3 ảnh ref (product/character/location)"],
      nextActions: ["Mở SoKinL AI · Flow → tạo Flow project"],
      label: LOCALISED_LABELS.flow,
      ask: null,
      intent: "story",
      prefilter: { passed, rejected },
    };
  }

  // Step 2: Intent classification
  const intent = detectIntent(text);
  const words = text.split(/\s+/).filter(Boolean);
  const isPromptTooShort = words.length < 3 || text.length < 10;

  let selected_kit = "tech";
  let reason = "";
  let confidence = 85;

  if (isPromptTooShort) {
    // Default safe fallback kit when prompt is too short or empty
    selected_kit = passed.includes("tech") ? "tech" : (passed[0] || "tech");
    reason = "Yêu cầu quá ngắn hoặc thiếu thông tin, chọn kit mặc định an toàn Tech brief (hỗ trợ text-only đồ hoạ chuyển động, không cần ảnh).";
    confidence = 50;
  } else if (intent === "comparison") {
    if (passed.includes("option-compare")) {
      selected_kit = "option-compare";
      reason = "Khớp mục tiêu So sánh lựa chọn, sử dụng kit Option compare (9:16 CRT HUD, không cần ảnh).";
      confidence = 92;
    } else {
      selected_kit = passed.includes("tech") ? "tech" : passed[0];
      reason = "Mục tiêu So sánh nhưng kit Option compare không khớp điều kiện lọc, chuyển sang kit Tech brief.";
      confidence = 75;
    }
  } else if (intent === "sales") {
    const isFarmTopic = includesAny(n, FARM_STRONG).length > 0;
    if (passed.includes("farm") && isFarmTopic) {
      selected_kit = "farm";
      reason = "Khớp mục tiêu Bán hàng + đã có ảnh sản phẩm nông sản/đặc sản (kit Farm market).";
      confidence = 95;
    } else if (passed.includes("product-promo")) {
      selected_kit = "product-promo";
      reason = "Khớp mục tiêu Quảng cáo sản phẩm + đã có ảnh sản phẩm (kit Product promo).";
      confidence = 92;
    } else if (passed.includes("farm")) {
      selected_kit = "farm";
      reason = "Khớp mục tiêu Bán hàng + đã có ảnh sản phẩm (kit Farm market).";
      confidence = 90;
    } else {
      // User wants sales but NO PHOTOS provided!
      // Hard filter locked out farm and product-promo. Safely fallback to text-motion kit!
      selected_kit = passed.includes("comic") ? "comic" : (passed.includes("tech") ? "tech" : passed[0]);
      const photoLock = rejected.farm || rejected["product-promo"];
      reason = "Mục tiêu Bán hàng nhưng không tải lên ảnh sản phẩm: tự động khóa kit Farm/Product promo, chuyển sang kit Comic hype/Tech brief dạng chuyển động chữ để không lỗi render.";
      if (photoLock) reason += ` Lý do khóa: ${photoLock}.`;
      confidence = 80;
    }
  } else if (intent === "story") {
    if (requestedAspect === "16:9" && passed.includes("profile-intro")) {
      selected_kit = "profile-intro";
      reason = "Khớp mục tiêu Hồ sơ cá nhân / Showreel khổ ngang 16:9 (kit Profile intro).";
      confidence = 94;
    } else if (passed.includes("comic")) {
      selected_kit = "comic";
      reason = "Khớp mục tiêu Kể chuyện / Ra mắt tính năng kiểu truyện tranh (kit Comic hype).";
      confidence = 88;
    } else {
      selected_kit = passed.includes("tech") ? "tech" : passed[0];
      reason = "Khớp mục tiêu Kể chuyện / Truyền tải thông điệp, dùng kit Tech brief.";
      confidence = 80;
    }
  } else {
    // Knowledge / Explainer / News
    if (passed.includes("english-learning") && includesAny(n, ENGLISH_STRONG).length > 0) {
      selected_kit = "english-learning";
      reason = "Khớp mục tiêu Học / Dạy tiếng Anh, chọn kit English lesson.";
      confidence = 95;
    } else if (passed.includes("explainer") && includesAny(n, EXPLAINER_STRONG).length > 0) {
      selected_kit = "explainer";
      reason = "Khớp mục tiêu Giải thích quy trình tự động hoá / doanh nghiệp (kit Explainer AI).";
      confidence = 92;
    } else if (passed.includes("tech")) {
      selected_kit = "tech";
      reason = "Khớp mục tiêu Kiến thức / Tin tức công nghệ, chọn kit Tech brief (bảng vẽ đồ hoạ 9:16).";
      confidence = 90;
    } else {
      selected_kit = passed[0] || "tech";
      reason = `Chọn kit an toàn ${selected_kit} từ danh sách vượt qua vòng lọc cứng.`;
      confidence = 70;
    }
  }

  const kit = KITS[selected_kit] || KITS.tech;
  const lenRange = parseOutputLength(kit?.outputLength);
  const minSec = lenRange ? lenRange.min : 15;
  const maxSec = lenRange ? lenRange.max : 120;
  const defaultRuntimes = {
    farm: 35,
    tech: 80,
    comic: 35,
    "option-compare": 48,
    explainer: 75,
    "product-promo": 20,
    "profile-intro": 38,
    "english-learning": 75,
  };
  const baseRuntime = secondsAsked || opts.runtime || opts.defaultRuntime || defaultRuntimes[selected_kit] || Math.round((minSec + maxSec) / 2);
  const runtime = clamp(baseRuntime, minSec, maxSec);

  const style = decideStyle(selected_kit, text);
  const reasons = [reason];
  if (style.why) reasons.push(style.why);

  const { missing, nextActions } = getMissingAndNext(selected_kit, { hasFiles, hasLinks });

  return {
    request: text,
    mode: selected_kit,
    selected_kit,
    reason,
    intent,
    app: "sokinl-ai",
    kit: selected_kit,
    style: style.id,
    styleWhy: style.why,
    runtime,
    aspect: kit.aspect || "9:16",
    language: selected_kit === "english-learning" ? "vi" : /tieng anh|english/i.test(text) ? "en" : (kit.languageDefault || "vi"),
    voice: VOICES[selected_kit]?.default || null,
    music: MUSIC_BY_KIT[selected_kit] || "",
    confidence,
    ambiguous: confidence < 55,
    scores: { [selected_kit]: confidence },
    reasons,
    missing,
    nextActions,
    label: LOCALISED_LABELS[selected_kit] || kit.name,
    ask: null,
    prefilter: { passed, rejected },
  };
}

/* ------------------------------------------------------- brief for SoKinL AI · Flow */

export function toFlowBrief(request, route) {
  const text = String(request || "").trim();
  const title = text.split(/[.\n!?]/)[0].slice(0, 90) || "Flow project";
  const format = /quang cao|san pham|packshot|ban hang/i.test(norm(text)) ? "product"
    : /mood/i.test(norm(text)) ? "mood"
      : /fashion|lookbook/i.test(norm(text)) ? "fashion"
        : /ugc|selfie|review/i.test(norm(text)) ? "ugc"
          : "film";
  return {
    title,
    slug: title,
    brief: {
      title,
      subject: text,
      format,
      runtime: route.runtime,
      aspect: route.aspect,
      language: route.language,
      tone: /hoai niem|1993|ky uc|xua/i.test(norm(text)) ? "hoài niệm" : "ấm",
      model: "veo-fast",
      budgetCredits: 0,
      notes: `Auto-routed from: ${text}`,
    },
  };
}

/* ---------------------------------------------------------------------- CLI */
if (process.argv[1] && process.argv[1].endsWith("router.mjs")) {
  const args = [...process.argv.slice(2)];
  let forcedKit = null;
  const kitIdx = args.indexOf("--kit");
  if (kitIdx !== -1 && args[kitIdx + 1]) {
    forcedKit = args[kitIdx + 1];
    args.splice(kitIdx, 2);
  }
  const hasFiles = args.includes("--files");
  const hasLinks = args.includes("--links");
  const isJson = args.includes("--json");
  const text = args.filter((a) => !a.startsWith("--")).join(" ");
  if (!text && !forcedKit) {
    console.log('usage: node app/router.mjs "mô tả yêu cầu" [--kit <id>] [--files] [--links] [--json]');
    process.exit(1);
  }
  const route = forcedKit
    ? routeForKit(forcedKit, text, { hasFiles, hasLinks })
    : routeRequest(text, { hasFiles, hasLinks });
  if (isJson) console.log(JSON.stringify(route, null, 2));
  else {
    console.log(`→ ${route.label}  (${Math.round(route.confidence)}%)`);
    console.log(`  kit=${route.kit ?? "flow"}  style=${route.style}  runtime=${route.runtime}s  voice=${route.voice ?? "post"}`);
    console.log(`  app=${route.app}`);
    console.log(`  vì: ${route.reasons.join(" · ")}`);
    console.log(`  music: ${route.music}`);
    if (route.missing.length) console.log(`  thiếu: ${route.missing.join(" · ")}`);
    if (route.ask) console.log(`  ${route.ask}`);
  }
}
