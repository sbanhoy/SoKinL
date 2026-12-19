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
// This module decides deterministically and explains WHY, so a wrong route is debuggable.

import { KITS, HIDDEN_KITS } from "./kits.mjs";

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

const FOOTAGE_STRONG = [
  "video tu quay", "tu quay", "footage", "quay bang dien thoai", "dien thoai quay", "clip toi quay",
  "clip cua toi", "talking head", "noi truoc ong kinh", "vlog", "boc bang", "whisper", "karaoke",
  "quay man hinh", "screen recording", "b-roll", "broll", "hau truong", "behind the scenes",
  // Từ vựng của app Flow đã khai tử: không còn sinh clip AI, chuyển sang dựng từ clip thật
  "google flow", "veo", "phim ai", "quay bang ai", "tao clip bang ai", "ai tao video",
  "text to video", "image to video", "nano banana", "giu nguyen khuon mat", "nhan vat nhat quan",
];
const FOOTAGE_WEAK = ["phim ngan", "mood film", "lookbook", "treatment", "dien vien", "boi canh", "quay dung", "dung phim"];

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
  if (mode === "footage-bum") {
    if (n.includes("studio") || n.includes("nen toi") || n.includes("phong toi") || n.includes("nha xuong") || n.includes("cafe dem") || n.includes("neon")) return { id: "studio-toi", why: "tín hiệu không gian tối/studio" };
    if (n.includes("bao") || n.includes("tin tuc") || n.includes("su kien") || n.includes("phong van")) return { id: "bao-giay", why: "tín hiệu tin tức/báo chí" };
    if (n.includes("thuong hieu") || n.includes("avatar") || n.includes("ca nhan") || n.includes("kenh")) return { id: "avatar", why: "tín hiệu kênh cá nhân/thương hiệu" };
    return { id: "bang-kem", why: "mặc định bảng kem (phụ đề sạch, không che mặt)" };
  }
  if (mode === "product-promo") {
    if (n.includes("pastel") || n.includes("tre em") || n.includes("van phong pham")) return { id: "pastel-band", why: "tín hiệu pastel/trẻ em/quà tặng" };
    if (n.includes("luxe") || n.includes("trang suc") || n.includes("my pham") || n.includes("cao cap")) return { id: "soft-luxe", why: "tín hiệu cao cấp/nội thất/mỹ phẩm" };
    if (n.includes("sticker") || n.includes("pop") || n.includes("an vat")) return { id: "pop-sticker", why: "tín hiệu tươi vui/pop/ăn vặt" };
    if (n.includes("editorial") || n.includes("mono") || n.includes("thoi trang")) return { id: "editorial-mono", why: "tín hiệu thời trang/tạp chí đen trắng" };
    return { id: "night-block", why: "mặc định night-block (nền đen, brand colour)" };
  }
  return { id: "veo", why: "look trung tính; khoá bằng styleSuffix trong brief" };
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
  "footage-bum": "🎬 Video tự quay",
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
  "footage-bum": "nhạc nền thấp dưới giọng thật 12–18 dB, chỉ cần khi footage không có tiếng hiện trường",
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
  } else if (mode === "footage-bum") {
    missing.push("footage tự quay dọc 1080×1920 (người từ ngực trở lên, đáy chừa 300px, 3–5 phút thô)");
    missing.push("bản bóc băng words.json (Whisper word-timestamps) hoặc SRT đã hiệu đính tiếng Việt");
    nextActions.push("Tạo project Video tự quay", "Đưa clip gốc vào work_src/raw", "Bóc băng → Gate A → Gate B → Render → QC → đóng gói");
  } else if (mode === "big-canvas") {
    missing.push("chủ đề có 6–10 phần/nhánh (hệ sinh thái, dòng sản phẩm, stack công nghệ…)");
    missing.push("mỗi nhánh 1 câu chốt + facts có nguồn (data/facts.md)");
    nextActions.push("Tạo project Big canvas mind map", "Viết data/facts.md + data/script.json + storyboard", "Gate A/B → Render");
  } else {
    missing.push("mô tả mục tiêu video + đối tượng xem");
    nextActions.push("Chọn kit phù hợp ở bước 01", "Dán nội dung/brief vào ô mô tả", "Tạo bản nháp → viết script → Gate A/B → Render");
  }
  return { missing, nextActions };
}

export function routeForKit(kitId, prompt = "", opts = {}) {
  const text = String(prompt || "").trim();
  const mode = String(kitId || "").trim();
  const kit = KITS[mode] || null;
  if (!kit) {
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
    "footage-bum": 50,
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
    style = decideStyle(mode, text);
    if (kit && !kit.styles?.some((s) => s.id === style.id)) {
      style = { id: kit.styleDefault, why: `mặc định của kit ${kit.name}` };
    }
  }

  const aspect = kit ? (kit.aspect || "9:16") : "9:16";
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
    app: "sokinl-ai",
    kit: mode,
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
    if (HIDDEN_KITS.has(id)) {
      rejected[id] = "Kit đang tạm ẩn";
      continue;
    }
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

  // Footage tự quay: người dùng đã có clip thật (hoặc hỏi theo từ vựng footage/AI cũ của Flow)
  const footageStrong = includesAny(n, FOOTAGE_STRONG);
  const footageWeak = includesAny(n, FOOTAGE_WEAK);
  const footageScore = footageStrong.length * 4 + footageWeak.length + (opts.refs ? 1 : 0) + (hasFiles ? 1 : 0);
  const isFootage = footageStrong.length >= 1 || (footageScore >= 4 && !hasFiles);
  if (isFootage) {
    const r = routeForKit("footage-bum", text, opts);
    const reason = "Có footage tự quay (hoặc từ vựng dựng clip thật) → kit Video tự quay.";
    return {
      ...r,
      reason,
      confidence: footageStrong.length ? 92 : 80,
      scores: { "footage-bum": footageStrong.length ? 92 : 80 },
      reasons: [reason, ...(r.styleWhy ? [r.styleWhy] : [])],
      intent: "story",
      prefilter: { passed, rejected },
    };
  }

  // Step 2: Intent classification
  const intent = detectIntent(text);
  const words = text.split(/\s+/).filter(Boolean);
  const isPromptTooShort = words.length < 3 || text.length < 10;

  const SPECIAL_RULES = [
    { kit: "hiring", words: ["tuyen dung", "tuyen nhan su", "tim nguoi", "viec lam", "ung tuyen", "tuyen ky su", "tuyen sale", "tuyen ke toan"], reason: "Khớp nội dung tuyển dụng → kit Tuyển dụng." },
    { kit: "english-listening", words: ["luyen nghe", "nghe tieng anh", "listening", "shadowing"], reason: "Khớp mục tiêu luyện nghe tiếng Anh → kit Luyện nghe tiếng Anh." },
    { kit: "book-summary", words: ["tom tat sach", "review sach", "cuon sach", "doc sach", "sach hay"], reason: "Khớp nội dung sách → kit Tóm tắt sách." },
    { kit: "kids-story", words: ["thieu nhi", "ke chuyen be", "truyen co tich", "cho be", "truyen ngu ngon"], reason: "Khớp nội dung thiếu nhi → kit Kể chuyện thiếu nhi." },
    { kit: "math-formula", words: ["cong thuc toan", "toan hoc", "phuong trinh", "tich phan", "dao ham", "xac suat", "hinh hoc", "dai so"], reason: "Khớp nội dung toán học → kit Công thức toán." },
    { kit: "food-recipe", words: ["cong thuc", "nau an", "mon an", "cach lam mon", "huong dan nau", "pha che", "nuong banh"], reason: "Khớp nội dung ẩm thực/công thức → kit Món ăn 30 giây." },
    { kit: "travel-spot", words: ["du lich", "dia diem", "check in", "homestay", "resort", "khach san", "phuot", "review quan", "quan cafe", "nha hang"], reason: "Khớp nội dung du lịch/địa điểm → kit Điểm đến du lịch." },
    { kit: "myth-busting", words: ["hieu lam", "su that ve", "su that la", "lam tuong", "minh oan", "co that khong", "tin don"], reason: "Khớp nội dung đính chính/giải đáp hiểu lầm → kit Gỡ hiểu lầm." },
    { kit: "learning-path", words: ["lo trinh", "hoc tu dau", "bat dau tu dau", "tu con so 0", "roadmap"], reason: "Khớp nội dung lộ trình học → kit Lộ trình học." },
    { kit: "life-problem", words: ["tam ly", "stress", "mat ngu", "thoi quen", "ky nang song", "nuoi day con", "cham soc da", "suc khoe", "nha khoa", "tham my", "phong kham", "bat dong san", "noi that", "bao hiem", "tai chinh ca nhan"], reason: "Khớp chủ đề đời sống/dịch vụ → kit Giải quyết vấn đề đời sống." },
    { kit: "big-canvas", words: ["mindmap", "mind map", "ban do tu duy", "toan canh", "he sinh thai"], reason: "Khớp chủ đề tổng quan nhiều nhánh → kit Big canvas mind map." },
    { kit: "whiteboard-draw", words: ["bang trang", "whiteboard", "ve tay"], reason: "Khớp phong cách vẽ tay bảng trắng → kit Whiteboard." },
    { kit: "kinetic-type", words: ["kinetic", "chu chay", "trich dan", "tuyen ngon"], reason: "Khớp phong cách chữ chuyển động → kit Kinetic type." },
    { kit: "beat-motion", words: ["theo nhip nhac", "beat motion", "nhay theo nhac"], reason: "Khớp phong cách motion theo nhịp nhạc → kit Beat motion." },
  ];
  const matchedSpecial = !isPromptTooShort
    ? SPECIAL_RULES.find((r) => passed.includes(r.kit) && includesAny(n, r.words).length > 0)
    : null;

  let selected_kit = "tech";
  let reason = "";
  let confidence = 85;

  if (isPromptTooShort) {
    // Default safe fallback kit when prompt is too short or empty
    selected_kit = passed.includes("tech") ? "tech" : (passed[0] || "tech");
    reason = "Mô tả còn ngắn, tạm chọn kiểu «Giải thích công nghệ».";
    confidence = 50;
  } else if (intent === "comparison") {
    if (passed.includes("option-compare")) {
      selected_kit = "option-compare";
      reason = "Phù hợp kiểu «So sánh lựa chọn».";
      confidence = 92;
    } else {
      selected_kit = passed.includes("tech") ? "tech" : passed[0];
      reason = "Phù hợp kiểu «So sánh lựa chọn».";
      confidence = 75;
    }
  } else if (matchedSpecial && intent !== "sales") {
    selected_kit = matchedSpecial.kit;
    reason = matchedSpecial.reason;
    confidence = 90;
  } else if (intent === "sales") {
    const isFarmTopic = includesAny(n, FARM_STRONG).length > 0;
    if (passed.includes("farm") && isFarmTopic) {
      selected_kit = "farm";
      reason = "Có ảnh sản phẩm, phù hợp kiểu «Bán nông sản».";
      confidence = 95;
    } else if (passed.includes("product-promo")) {
      selected_kit = "product-promo";
      reason = "Có ảnh sản phẩm, phù hợp kiểu «Quảng cáo sản phẩm».";
      confidence = 92;
    } else if (passed.includes("farm")) {
      selected_kit = "farm";
      reason = "Có ảnh sản phẩm, phù hợp kiểu «Bán nông sản».";
      confidence = 90;
    } else if (matchedSpecial) {
      selected_kit = matchedSpecial.kit;
      reason = matchedSpecial.reason;
      confidence = 86;
    } else {
      // User wants sales but NO PHOTOS provided!
      // Hard filter locked out farm and product-promo. Safely fallback to text-motion kit!
      selected_kit = passed.includes("comic") ? "comic" : (passed.includes("tech") ? "tech" : passed[0]);
      const photoLock = rejected.farm || rejected["product-promo"];
      reason = "Chưa có ảnh sản phẩm, dùng kiểu «Truyện tranh» để video vẫn chạy đẹp.";
      if (photoLock) reason += ` Lý do khóa: ${photoLock}.`;
      confidence = 80;
    }
  } else if (intent === "story") {
    if (requestedAspect === "16:9" && passed.includes("profile-intro")) {
      selected_kit = "profile-intro";
      reason = "Phù hợp kiểu «Hồ sơ cá nhân» khổ ngang.";
      confidence = 94;
    } else if (passed.includes("comic")) {
      selected_kit = "comic";
      reason = "Phù hợp kiểu «Truyện tranh».";
      confidence = 88;
    } else {
      selected_kit = passed.includes("tech") ? "tech" : passed[0];
      reason = "Phù hợp kiểu «Giải thích công nghệ».";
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
      reason = "Phù hợp kiểu «Giải thích quy trình».";
      confidence = 92;
    } else if (passed.includes("tech")) {
      selected_kit = "tech";
      reason = "Phù hợp kiểu «Giải thích công nghệ».";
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
    console.log(`  kit=${route.kit ?? "-"}  style=${route.style}  runtime=${route.runtime}s  voice=${route.voice ?? "post"}`);
    console.log(`  app=${route.app}`);
    console.log(`  vì: ${route.reasons.join(" · ")}`);
    console.log(`  music: ${route.music}`);
    if (route.missing.length) console.log(`  thiếu: ${route.missing.join(" · ")}`);
    if (route.ask) console.log(`  ${route.ask}`);
  }
}
