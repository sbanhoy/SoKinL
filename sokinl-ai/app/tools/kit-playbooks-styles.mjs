/**
 * SOKINL STUDIO — KIT-SPECIFIC PLAYBOOKS & STYLES ENGINE (SoKinL AI 100% Schema Compatible)
 * ----------------------------------------------------------------------------------------
 * Xây dựng hệ thống Playbook (Giáo trình kịch bản & nhịp dựng) và Style (Ngôn ngữ thị giác)
 * ĐẶC THÙ CHO TỪNG KIT trong bộ Kits của SoKinL Studio, đồng thời tương thích 100%
 * với chuẩn `playbook.json` (SKILL.md, bring, get, steps, qualityBar, featuredStyles)
 * và `style.json` (palette, fonts, easing, transitions, rhythm, guide) của SoKinL MCP!
 *
 * Hỗ trợ 2 nhóm người dùng rõ rệt:
 * 1. "casual" (Làm chơi chơi đăng MXH): Ý tưởng có sẵn 1-click, gợi ý thông minh, ra ngay video v1.
 * 2. "marketer" (Edit chuyên sâu để chạy Ads / Marketing): Cấu trúc Hook - Proof - Payoff - CTA chặt chẽ,
 *    đóng gói thành Project SoKinL AI riêng để ghim điểm (Pin), quét đoạn (Range), sửa chữ (Transcript) & nâng version v2, v3.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { KITS, KIT_LIST, kitAspect } from "../kits.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATALOG_BUNDLE_PATH = path.join(__dirname, "framejam-catalog-bundle.json");

let _framejamBundle = null;
function loadFramejamBundle() {
  if (_framejamBundle) return _framejamBundle;
  try {
    if (fs.existsSync(CATALOG_BUNDLE_PATH)) {
      _framejamBundle = JSON.parse(fs.readFileSync(CATALOG_BUNDLE_PATH, "utf8"));
      return _framejamBundle;
    }
  } catch {}
  _framejamBundle = { styles: [], playbooks: [] };
  return _framejamBundle;
}

function getKitSafe(kitId) {
  return KITS[kitId] || KITS.farm || KIT_LIST[0];
}

/**
 * DNA Kịch Bản & Ý Tưởng Tức Thì cho từng Kit (giúp người dùng vào Studio là có ngay ý tưởng, không bao giờ phải nghĩ bắt đầu từ đâu)
 */
const KIT_IDEATION_DNA = {
  farm: {
    hooks: [
      "Vừa hái tại vườn sáng nay — nhìn lớp mật sánh đặc là biết hàng thật!",
      "Tại sao khách sành ăn luôn đặt trước món này mỗi mùa thu hoạch?",
      "Đừng mua hàng trôi nổi trước khi xem cận cảnh mẻ hàng nhà làm này!"
    ],
    examples: [
      "Nhà tôi bán chôm chôm Long Khánh 45.000đ/kg, vừa hái sáng nay, nhắn Zalo giao tận nơi",
      "Mật ong rừng Tây Bắc nguyên chất 250.000đ/hũ 500ml, bao test tại nhà, đặt qua Zalo",
      "Xoài cát Hòa Lộc chín cây thơm lừng 65.000đ/kg, đóng thùng quà biếu sang trọng"
    ]
  },
  "english-learning": {
    hooks: [
      "90% người Việt hay nói nhầm câu tiếng Anh này mỗi ngày!",
      "Đừng nói 'I am agree' nữa — sửa ngay trong 15 giây để con phát âm chuẩn!",
      "3 lỗi ngữ pháp con hay mắc nhất trên lớp và cách nhớ siêu dễ!"
    ],
    examples: [
      "Con tôi nói I'm agree mỗi ngày → sửa thành I agree kèm phiên âm chuẩn",
      "Phân biệt Much và Many qua 3 ví dụ vui nhộn cho bé tiểu học",
      "Sửa lỗi phát âm từ Comfortable và Vegetable cho con nghe mỗi tối"
    ]
  },
  tech: {
    hooks: [
      "Thông số này quyết định 80% tốc độ thiết bị nhưng ít ai để ý!",
      "Đặt lên bàn cân công nghệ mới nhất: Có thực sự đáng nâng cấp?",
      "Giải mã 3 nâng cấp đắt giá nhất vừa được công bố chính thức!"
    ],
    examples: [
      "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu: nhanh hơn 2,4 lần, băng thông 320 MHz, nguồn Wi-Fi Alliance",
      "Chip 3nm tiết kiệm pin hơn 5nm bao nhiêu phần trăm trong thực tế?",
      "Bóc tách công nghệ sạc nhanh GaN 100W hoạt động thế nào mà không nóng máy"
    ]
  },
  "product-promo": {
    hooks: [
      "Mới về kệ hôm nay — ফর্ম dáng thực tế lên hình đẹp không góc chết!",
      "Top 3 mẫu bán chạy nhất tuần qua tại shop kèm giá ưu đãi mở bán!",
      "Cận cảnh chất liệu thật 100% trước khi đóng gói gửi tới tay khách!"
    ],
    examples: [
      "Shop mới về 3 mẫu túi da công sở khâu tay, giá mở bán 299.000đ, nhắn Zalo chốt đơn",
      "Bộ sưu tập 5 mẫu sơ mi linen thoáng mát cho mùa hè, đồng giá 240.000đ",
      "Combo 3 hũ nến thơm thiên nhiên thư giãn phòng ngủ, ưu đãi 199.000đ hôm nay"
    ]
  },
  "option-compare": {
    hooks: [
      "Đang phân vân giữa 3 lựa chọn này? Xem hết 40 giây để không mua nhầm!",
      "Đặt cạnh nhau mới thấy rõ: Đâu là lựa chọn đáng tiền nhất cho bạn?",
      "Đừng xuống tiền khi chưa so sánh 3 tiêu chí sống còn này!"
    ],
    examples: [
      "So sánh CapCut, Premiere và AI Studio cho người mới bắt đầu làm video",
      "Nên mua máy lọc không khí, máy hút ẩm hay điều hòa 2 chiều cho mùa nồm?",
      "So sánh 3 dòng tai nghe chống ồn dưới 2 triệu: Đâu là vua phân khúc?"
    ]
  },
  "kids-story": {
    hooks: [
      "Ngày xửa ngày xưa, trong khu rừng nhỏ có một bí mật vô cùng ấm áp...",
      "Trước khi đi ngủ tối nay, bé hãy cùng nghe câu chuyện nhỏ đầy phép màu này nhé!",
      "Chuyện gì sẽ xảy ra khi các bạn nhỏ trong rừng cùng nhau chia sẻ?"
    ],
    examples: [
      "Kể truyện dân gian Củ Cải Trắng cho bé 4 tuổi nghe trước giờ đi ngủ, bài học biết sẻ chia",
      "Truyện ngụ ngôn Kiến và Bồ Câu với điệp khúc vui nhộn giúp bé học lòng tốt",
      "Sự tích Bánh Chưng Bánh Dày kể bằng tranh màu ấm áp cho bé dịp Tết"
    ]
  }
};

/**
 * Bảng màu & nhịp điệu chuẩn cho từng nhóm thẩm mỹ của Kit (SoKinL Style Schema)
 */
const VISUAL_STYLE_PRESETS = {
  warm_organic: {
    palette: { bg: "#14110E", surface: "#211C17", ink: "#FBF7F0", muted: "#C2B5A3", accent: "#E07A2E", accent2: "#4A7C59" },
    fonts: { display: "Fraunces, Playfair Display, serif", body: "Be Vietnam Pro, Plus Jakarta Sans, sans-serif", mono: "JetBrains Mono, monospace" },
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    transitions: ["sweep", "zoomThrough", "lift"],
    rhythm: { bpm: 96, cutEverySec: 2.8, captionStyle: "pill-highlight-warm" }
  },
  kinetic_bold: {
    palette: { bg: "#090A0F", surface: "#141722", ink: "#FFFFFF", muted: "#94A3B8", accent: "#FF3B30", accent2: "#FACC15" },
    fonts: { display: "Syne, Be Vietnam Pro, sans-serif", body: "Be Vietnam Pro, Inter, sans-serif", mono: "JetBrains Mono, monospace" },
    easing: "cubic-bezier(0.16, 1, 0.3, 1)",
    transitions: ["whipPan", "zoomThrough", "splitWipe"],
    rhythm: { bpm: 124, cutEverySec: 1.9, captionStyle: "kinetic-word-pop" }
  },
  luxury_editorial: {
    palette: { bg: "#0B0B0C", surface: "#161618", ink: "#F5F2EB", muted: "#A39E93", accent: "#D4AF37", accent2: "#8C6D46" },
    fonts: { display: "Cormorant Garamond, Playfair Display, serif", body: "Be Vietnam Pro, Plus Jakarta Sans, sans-serif", mono: "JetBrains Mono, monospace" },
    easing: "cubic-bezier(0.25, 1, 0.5, 1)",
    transitions: ["sweep", "lift", "flipMorph"],
    rhythm: { bpm: 84, cutEverySec: 3.4, captionStyle: "editorial-serif-clean" }
  },
  storybook_magic: {
    palette: { bg: "#1A1528", surface: "#27203A", ink: "#FFFDF9", muted: "#C4B5FD", accent: "#F59E0B", accent2: "#EC4899" },
    fonts: { display: "Baloo 2, Quicksand, sans-serif", body: "Nunito, Be Vietnam Pro, sans-serif", mono: "JetBrains Mono, monospace" },
    easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    transitions: ["flipMorph", "lift", "sweep"],
    rhythm: { bpm: 92, cutEverySec: 3.5, captionStyle: "karaoke-bouncy-kids" }
  },
  cyber_tech: {
    palette: { bg: "#050811", surface: "#0E1526", ink: "#F8FAFC", muted: "#64748B", accent: "#06B6D4", accent2: "#6366F1" },
    fonts: { display: "Space Grotesk, Be Vietnam Pro, sans-serif", body: "Be Vietnam Pro, Inter, sans-serif", mono: "JetBrains Mono, monospace" },
    easing: "cubic-bezier(0.19, 1, 0.22, 1)",
    transitions: ["zoomThrough", "splitWipe", "whipPan"],
    rhythm: { bpm: 118, cutEverySec: 2.1, captionStyle: "hud-neon-box" }
  },
  clean_trust: {
    palette: { bg: "#0F172A", surface: "#1E293B", ink: "#F8FAFC", muted: "#94A3B8", accent: "#0EA5E9", accent2: "#10B981" },
    fonts: { display: "Be Vietnam Pro, Plus Jakarta Sans, sans-serif", body: "Be Vietnam Pro, Inter, sans-serif", mono: "JetBrains Mono, monospace" },
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    transitions: ["sweep", "lift", "splitWipe"],
    rhythm: { bpm: 102, cutEverySec: 2.5, captionStyle: "clean-trust-badge" }
  },
  // 22/12/2026: kit vẽ mực trên giấy kem (theme.css của skill). Nền tối làm giấy ghi chú vàng thành chữ trắng trên vàng
  // và hơn 98% khung là tối nên cổng khung đen của render chặn.
  paper_sketch: {
    palette: { bg: "#F7F5ED", surface: "#EFECE0", ink: "#26241F", muted: "#6E6B62", accent: "#D1332E", accent2: "#2A62B0" },
    fonts: { display: "Baloo 2, Be Vietnam Pro, sans-serif", body: "Baloo 2, Be Vietnam Pro, sans-serif", mono: "JetBrains Mono, monospace" },
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    transitions: ["sweep", "lift", "zoomThrough"],
    rhythm: { bpm: 92, cutEverySec: 3.4, captionStyle: "editorial-serif-clean" }
  },
  // 22/12/2026: kit Dạy tiếng Anh vẽ giấy ghi chú vàng cố định, chữ theo --ink; nền tối làm chữ trắng chìm trên giấy vàng.
  // Màu lấy đúng theme.css của skill. `accents` = màu nhấn của phong cách 2 và 3, đủ đậm để đọc trên thẻ trắng.
  sticky_notebook: {
    palette: { bg: "#FFFBE6", surface: "#FFFFFF", ink: "#1D3557", muted: "#4F5D73", accent: "#C73E3E", accent2: "#2F7D4F" },
    accents: [{ accent: "#9A4B06", accent2: "#2F7D4F" }, { accent: "#1F5F99", accent2: "#C73E3E" }],
    fonts: { display: "Pangolin, Be Vietnam Pro, sans-serif", body: "Nunito, Be Vietnam Pro, sans-serif", mono: "JetBrains Mono, monospace" },
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    transitions: ["sweep", "lift", "splitWipe"],
    rhythm: { bpm: 102, cutEverySec: 2.5, captionStyle: "clean-trust-badge" }
  }
};

function pickVisualPresetForKit(kit) {
  const id = String(kit?.id || "").toLowerCase();
  const kind = String(kit?.kind || "").toLowerCase();
  if (id === "big-canvas") return VISUAL_STYLE_PRESETS.paper_sketch;
  if (id === "english-learning") return VISUAL_STYLE_PRESETS.sticky_notebook;
  if (id.includes("kids") || id.includes("story") || id.includes("comic") || id.includes("stickman")) {
    return VISUAL_STYLE_PRESETS.storybook_magic;
  }
  if (id.includes("farm") || id.includes("food") || id.includes("travel") || id.includes("paper") || id.includes("woodcut") || id.includes("unboxing")) {
    return VISUAL_STYLE_PRESETS.warm_organic;
  }
  if (id.includes("profile") || id.includes("review") || id.includes("property") || id.includes("documentary") || id.includes("cinematic")) {
    return VISUAL_STYLE_PRESETS.luxury_editorial;
  }
  if (id.includes("tech") || id.includes("saas") || id.includes("teardown") || id.includes("system") || id.includes("math") || id.includes("science")) {
    return VISUAL_STYLE_PRESETS.cyber_tech;
  }
  if (kind.includes("edu") || kind.includes("lesson") || id.includes("english") || id.includes("book") || id.includes("learning") || id.includes("whiteboard") || id.includes("lecture")) {
    return VISUAL_STYLE_PRESETS.clean_trust;
  }
  return VISUAL_STYLE_PRESETS.kinetic_bold;
}

/**
 * Xây dựng danh sách Styles riêng cho từng Kit (Kết hợp Kit Native Styles + SoKinL Style Tokens)
 */
export function buildKitStyles(kitId) {
  const kit = getKitSafe(kitId);
  const basePreset = pickVisualPresetForKit(kit);
  const rawStyles = Array.isArray(kit.styles) && kit.styles.length ? kit.styles : [];

  // Đảm bảo mỗi Kit có ít nhất 3 lựa chọn Style rõ rệt cho cả người làm nhanh & Marketer
  const paddedStyles = [...rawStyles];
  if (paddedStyles.length < 2) {
    paddedStyles.push({
      id: "viral-social-pop",
      name: "Bắt Trend Nhanh (MXH)",
      hint: "Nhịp nhanh, chữ nổi bật, thu hút 3 giây đầu trên TikTok/Reels"
    });
  }
  if (paddedStyles.length < 3) {
    paddedStyles.push({
      id: "marketing-conversion-pro",
      name: "Marketing & Chốt Đơn Pro",
      hint: "Tập trung làm nổi bật bằng chứng thật, lợi ích cốt lõi & CTA chuyển đổi"
    });
  }

  // Kit giấy sáng giữ nền giấy ở mọi biến thể: mực tối trên nền tối thì không đọc được.
  const darkBg = (bg, surface) => (basePreset === VISUAL_STYLE_PRESETS.paper_sketch ? {} : { bg, surface });
  const paletteVariations = basePreset.accents ? [basePreset.palette, ...basePreset.accents.map((a) => ({ ...basePreset.palette, ...a }))] : [
    basePreset.palette,
    { ...basePreset.palette, accent: "#F59E0B", accent2: "#10B981" },
    { ...basePreset.palette, ...darkBg("#090D16", "#131B2E"), accent: "#38BDF8", accent2: "#F43F5E" },
    { ...basePreset.palette, ...darkBg("#18121E", "#261C30"), accent: "#EC4899", accent2: "#A855F7" }
  ];

  return paddedStyles.map((st, idx) => {
    // Kit khai màu riêng cho phong cách (kits.mjs) thì dùng đúng màu đó, không đè bảng màu theo nhóm.
    const pal = st.palette || paletteVariations[idx % paletteVariations.length];
    const shortId = st.id || `style-${idx + 1}`;
    const fullStyleId = `${kit.id}--style-${shortId}`;
    return {
      id: fullStyleId,
      shortId,
      kitId: kit.id,
      kitName: kit.name,
      name: st.name || `Phong cách ${idx + 1}`,
      title: `${st.name} (${kit.name})`,
      tagline: st.hint || kit.subtitle || "Thiết kế chuyên biệt cho bộ Kit này",
      description: st.hint || kit.subtitle || "",
      format: kitAspect(kit),
      pacing: idx === 0 ? "medium" : idx === 1 ? "fast" : "slow",
      mood: [kit.kind || "studio", shortId, idx === 0 ? "natural" : idx === 1 ? "bold" : "editorial"],
      personaFit: idx === 0 ? "both" : idx === 1 ? "casual" : "marketer",
      palette: pal,
      fonts: basePreset.fonts,
      easing: basePreset.easing,
      transitions: basePreset.transitions,
      rhythm: {
        ...basePreset.rhythm,
        cutEverySec: idx === 0 ? 2.5 : idx === 1 ? 2.0 : 3.2
      },
      guide: [
        `# Ngôn Ngữ Thị Giác: ${st.name} — Kit ${kit.name}`,
        `- **Mô tả**: ${st.hint || kit.subtitle}`,
        `- **Bảng màu chủ đạo**: Nền \`${pal.bg}\`, Bề mặt \`${pal.surface}\`, Điểm nhấn \`${pal.accent}\` & \`${pal.accent2}\`, Chữ \`${pal.ink}\`.`,
        `- **Typography**: Tiêu đề dùng \`${basePreset.fonts.display}\`, phụ đề dùng \`${basePreset.fonts.body}\` với độ tương phản cao trên di động.`,
        `- **Nhịp cắt cảnh (Pacing)**: Trung bình ${idx === 0 ? "2.5s" : idx === 1 ? "2.0s" : "3.2s"}/cảnh, hiệu ứng chuyển cảnh \`${basePreset.transitions.join(", ")}\`.`,
        `- **Quy tắc Vàng của Kit**: Giữ an toàn vùng chữ (safe-zone) cho ${kitAspect(kit)}, luôn làm nổi bật từ khóa lợi ích bằng màu \`${pal.accent}\`.`
      ].join("\n")
    };
  });
}

/**
 * Xây dựng 3 Playbook chuyên biệt cho từng Kit (chuẩn SoKinL AI Playbook Schema):
 * 1. Playbook "Làm Nhanh Đăng MXH (Instant Social)": Cho người dùng phổ thông — chọn ý tưởng 1 chạm, ra ngay video v1.
 * 2. Playbook "Marketing & Chuyển Đổi Cao (Conversion Pro)": Cho Marketer — cấu trúc Hook-Proof-Payoff-CTA chặt chẽ để mở trình dựng SoKinL AI chỉnh sửa sâu.
 * 3. Playbook "Kể Chuyện & Xây Kênh Uy Tín (Story & Authority)": Kể câu chuyện hậu trường/chuyên môn tạo niềm tin dài hạn.
 */
export function buildKitPlaybooks(kitId) {
  const kit = getKitSafe(kitId);
  const dna = KIT_IDEATION_DNA[kit.id] || {};
  const kitStyles = buildKitStyles(kit.id);
  const defaultStyleIds = kitStyles.map((s) => s.id);
  const aspect = kitAspect(kit);

  const hook1 = dna.hooks?.[0] || `Chạm đúng sự tò mò hoặc nhu cầu thực tế về ${kit.name} ngay trong 2 giây đầu.`;
  const hook2 = dna.hooks?.[1] || `So sánh trực diện trước/sau hoặc đưa con số thực tế đắt giá nhất của ${kit.name}.`;

  return [
    {
      id: `${kit.id}--pb-instant-social`,
      shortId: "instant-social",
      kitId: kit.id,
      kitName: kit.name,
      name: `⚡ Playbook 1: Làm Nhanh Đăng MXH (${kit.name})`,
      title: `Làm Nhanh Đăng MXH — ${kit.name}`,
      tagline: "Dành cho người muốn có ngay ý tưởng & video bắt mắt đăng TikTok/Reels/Shorts không cần suy nghĩ",
      description: `Giáo trình dựng nhanh bộ Kit ${kit.name}: gợi ý sẵn câu mở đầu, tự động chia cảnh, lồng giọng đọc và đóng gói Project riêng trong 1 lần bấm.`,
      persona: "casual",
      personaLabel: "🎉 Làm chơi chơi / Đăng MXH nhanh",
      format: aspect,
      durationRange: kit.outputLength || "20–45s",
      bring: kit.inputs?.length ? kit.inputs : [
        "1 câu mô tả ngắn hoặc chọn ngay 1 gợi ý có sẵn trong Kit",
        "Ảnh/clip thực tế (nếu có) hoặc để Studio tự tạo bố cục"
      ],
      get: `Video v1 hoàn chỉnh (${aspect}, ${kit.outputLength || "30s"}) có sẵn giọng đọc, phụ đề, nhạc nền — tải ngay MP4 hoặc mở trình dựng SoKinL AI để chỉnh thêm.`,
      featuredStyles: defaultStyleIds,
      steps: [
        { step: 1, name: "Hook 3 giây đầu", durationSec: 3.5, goal: hook1 },
        { step: 2, name: "Điểm nhấn trực quan", durationSec: 5.0, goal: `Trình bày sinh động điểm hấp dẫn nhất của ${kit.name} bằng hình ảnh/chữ động rõ nét.` },
        { step: 3, name: "Chi tiết thực tế", durationSec: 5.5, goal: "Cung cấp thông tin/số liệu ngắn gọn, dễ hiểu ngay cả khi người xem tắt tiếng." },
        { step: 4, name: "Câu chốt & Tương tác", durationSec: 4.0, goal: "Khép lại ấn tượng, gợi mở bình luận hoặc lưu video." }
      ],
      qualityBar: [
        "Câu mở đầu (Hook) không quá 12 từ, đánh thẳng vào thị giác và sự tò mò.",
        "Mỗi cảnh kéo dài 3–5 giây, chữ phụ đề tự động tô màu từ khóa quan trọng.",
        "Đóng gói thành Project riêng lưu ngay trên trình duyệt/máy cá nhân của bạn."
      ],
      skillMarkdown: [
        `# PLAYBOOK: Làm Nhanh Đăng MXH (${kit.name})`,
        `## Mục tiêu`,
        `Giúp người dùng không phải suy nghĩ bắt đầu từ đâu: chỉ cần chọn 1 ý tưởng gợi ý hoặc nhập 1 lần thông tin là Studio đóng gói thành Project riêng và xuất ngay video v1.`,
        `## Quy trình 4 nhịp`,
        `1. **Hook (0–3.5s)**: ${hook1}`,
        `2. **Điểm nhấn (3.5–8.5s)**: Hình ảnh chủ đạo + tiêu đề ngắn ≤ 6 từ.`,
        `3. **Chi tiết (8.5–14s)**: Minh chứng cụ thể, nhịp dựng gọn gàng.`,
        `4. **Kết thúc (14–18s)**: Câu chốt dễ nhớ, kêu gọi tương tác tự nhiên.`
      ].join("\n")
    },
    {
      id: `${kit.id}--pb-marketing-conversion`,
      shortId: "marketing-conversion",
      kitId: kit.id,
      kitName: kit.name,
      name: `🎯 Playbook 2: Marketing & Chốt Đơn Pro (${kit.name})`,
      title: `Marketing & Chuyển Đổi Cao — ${kit.name}`,
      tagline: "Dành cho Marketer / Chủ shop cần kịch bản chuyển đổi cao & mở trình dựng SoKinL AI tinh chỉnh từng khung hình",
      description: `Giáo trình chuẩn Performance Marketing cho Kit ${kit.name}: tối ưu tỷ lệ giữ chân 3 giây đầu (Thumbstop Ratio), làm nổi bật bằng chứng thực tế (Proof) và mở trình dựng SoKinL AI riêng để ghim sửa từng cảnh.`,
      persona: "marketer",
      personaLabel: "💼 Marketing / Edit chuyên sâu trên SoKinL Review",
      format: aspect,
      durationRange: kit.outputLength || "25–45s",
      bring: [
        "Tên sản phẩm/chủ đề, điểm mạnh độc quyền (USP), mức giá/ưu đãi và kênh nhận đơn (Zalo/Web/Hotline)",
        "Ảnh chụp/video thực tế sản phẩm hoặc số liệu kiểm chứng"
      ],
      get: `1 Project chuẩn SoKinL AI (gồm Video v1 + Storyboard + Transcript từng từ) kèm trình dựng SoKinL AI Editor riêng để ghim toạ độ (Pin), chọn vùng giây (Range), sửa câu chữ và xuất bản v2, v3.`,
      featuredStyles: defaultStyleIds,
      steps: [
        { step: 1, name: "Thumbstop Hook (Nỗi đau / Sự thật)", durationSec: 3.0, goal: `[HOOK CHUYỂN ĐỔI] ${hook2}` },
        { step: 2, name: "Cơ chế & Giải pháp cốt lõi", durationSec: 5.0, goal: "Chỉ rõ vì sao giải pháp/sản phẩm này giải quyết triệt để vấn đề của khách hàng." },
        { step: 3, name: "Bằng chứng thực tế (Proof / Specs)", durationSec: 6.0, goal: "Đưa cận cảnh chất liệu, con số đo lường thật hoặc kết quả thực tế có nguồn đối chiếu." },
        { step: 4, name: "Báo giá / Giá trị nhận được", durationSec: 4.0, goal: "Hiển thị rõ ràng mức giá, quy cách hoặc lợi ích định lượng trên khung hình." },
        { step: 5, name: "CTA Chốt đơn trực diện", durationSec: 3.5, goal: "Kêu gọi hành động duy nhất, rõ kênh liên hệ (Zalo/Link/Số điện thoại)." }
      ],
      qualityBar: [
        "Mỗi lời khẳng định chất lượng đều đi kèm hình ảnh hoặc số liệu cụ thể trên khung hình.",
        "Hỗ trợ mở trình dựng SoKinL AI riêng của Project để Marketer ghim sửa tọa độ (x, y), cắt khoảng giây và đổi câu thoại.",
        "Tự động xuất gói dự liệu (.sokinl.zip / IndexedDB) về máy cá nhân hoặc Cloud riêng của đội ngũ Marketing."
      ],
      skillMarkdown: [
        `# PLAYBOOK: Marketing & Chốt Đơn Pro (${kit.name})`,
        `## Mục tiêu`,
        `Thiết kế cho người làm Marketing cần biên tập video thực sự tốt: sau khi Studio tạo bản v1 từ thông tin đầu vào, mở ngay trình dựng SoKinL AI của Project đó để tinh chỉnh từng khung hình, từng chữ và từng nhịp cắt.`,
        `## Cấu trúc 5 cảnh chuyển đổi`,
        `1. **Cảnh 1 - Hook**: ${hook2}`,
        `2. **Cảnh 2 - Cơ chế**: Giải pháp trực diện, ngắn gọn.`,
        `3. **Cảnh 3 - Bằng chứng**: Số liệu thật, ảnh thật, nguồn rõ ràng.`,
        `4. **Cảnh 4 - Giá trị/Báo giá**: Minh bạch, dễ đọc trên điện thoại.`,
        `5. **Cảnh 5 - CTA**: Kêu gọi hành động dứt khoát.`
      ].join("\n")
    },
    {
      id: `${kit.id}--pb-story-authority`,
      shortId: "story-authority",
      kitId: kit.id,
      kitName: kit.name,
      name: `🎬 Playbook 3: Kể Chuyện & Xây Kênh Uy Tín (${kit.name})`,
      title: `Kể Chuyện & Hậu Trường — ${kit.name}`,
      tagline: "Xây dựng thương hiệu cá nhân & niềm tin bền vững qua câu chuyện hậu trường chân thực",
      description: `Giáo trình kể chuyện chiều sâu cho Kit ${kit.name}: dẫn dắt người xem từ chi tiết đời thường đến bài học/giá trị cốt lõi, rất hợp xây kênh lâu dài.`,
      persona: "both",
      personaLabel: "🌟 Kể chuyện / Xây kênh thương hiệu",
      format: aspect,
      durationRange: kit.outputLength || "35–60s",
      bring: [
        "Câu chuyện hậu trường, nguồn gốc sản phẩm hoặc góc nhìn chuyên môn của bạn",
        "Các bức ảnh hoặc đoạn clip tự nhiên, giàu cảm xúc"
      ],
      get: `Video kể chuyện giàu cảm xúc kèm gói dữ liệu Project lưu trữ an toàn trên thiết bị/Cloud cá nhân của bạn.`,
      featuredStyles: defaultStyleIds,
      steps: [
        { step: 1, name: "Chi tiết mở chuyện", durationSec: 4.0, goal: "Mở đầu bằng một khoảnh khắc hoặc câu hỏi đời thường chạm vào cảm xúc." },
        { step: 2, name: "Hành trình & Thử thách", durationSec: 6.0, goal: "Kể lại quá trình tỉ mỉ hoặc nguyên lý đằng sau ít người biết tới." },
        { step: 3, name: "Điểm sáng / Bước ngoặt", durationSec: 6.0, goal: "Làm nổi bật giá trị thật sự tạo nên sự khác biệt." },
        { step: 4, name: "Thông điệp đọng lại", durationSec: 4.5, goal: "Khép lại bằng một suy ngẫm hoặc lời nhắn chân thành." }
      ],
      qualityBar: [
        "Giọng kể tự nhiên, gần gũi như đang trò chuyện trực tiếp với người xem.",
        "Màu sắc và nhịp chuyển cảnh hài hòa, tôn vinh hình ảnh thực tế."
      ],
      skillMarkdown: [
        `# PLAYBOOK: Kể Chuyện & Xây Kênh Uy Tín (${kit.name})`,
        `## Mục tiêu`,
        `Biến những chất liệu thật của ${kit.name} thành câu chuyện có chiều sâu, giữ chân người xem đến giây cuối cùng.`
      ].join("\n")
    }
  ];
}

/**
 * Tạo danh sách "Ý tưởng làm video ngay lập tức" (Zero-Blank-Page Ideation Cards)
 * Giúp người dùng bước vào bất kỳ Kit nào cũng có ngay 3 phương án kịch bản hoàn chỉnh!
 */
export function buildIdeationCards(kitId, customTopic = "") {
  const kit = getKitSafe(kitId);
  const dna = KIT_IDEATION_DNA[kit.id] || {};
  const playbooks = buildKitPlaybooks(kit.id);
  const styles = buildKitStyles(kit.id);

  const topicLabel = String(customTopic || "").trim() || kit.name;
  const ex1 = dna.examples?.[0] || `Giới thiệu ${topicLabel} ngắn gọn, nêu bật 3 điểm đắt giá nhất và cách liên hệ nhanh`;
  const ex2 = dna.examples?.[1] || `Phân tích thực tế & bằng chứng chất lượng của ${topicLabel}, kèm báo giá và ưu đãi rõ ràng`;
  const ex3 = dna.examples?.[2] || `Câu chuyện hậu trường chân thực đằng sau quá trình làm ra ${topicLabel}`;

  return [
    {
      id: `${kit.id}-idea-1`,
      badge: "🎉 Làm chơi chơi · Đăng MXH ngay",
      persona: "casual",
      title: `Ý tưởng 1: Bắt nhanh điểm thu hút nhất của ${topicLabel}`,
      hook: dna.hooks?.[0] || `Đừng lướt qua nếu bạn đang quan tâm tới ${topicLabel}!`,
      prompt: customTopic
        ? `${customTopic} — Mở đầu gây tò mò trong 3 giây đầu, trình bày ngắn gọn điểm nổi bật nhất và kết thúc ấn tượng.`
        : ex1,
      recommendedPlaybookId: playbooks[0].id,
      recommendedStyleId: styles[0]?.id || "",
      recommendedStyleShortId: styles[0]?.shortId || ""
    },
    {
      id: `${kit.id}-idea-2`,
      badge: "💼 Marketing Pro · Chốt đơn & Edit sâu",
      persona: "marketer",
      title: `Ý tưởng 2: Kịch bản chuyển đổi & Bằng chứng thực tế cho ${topicLabel}`,
      hook: dna.hooks?.[1] || `Tại sao khách hàng kỹ tính luôn chọn ${topicLabel} sau khi xem 3 chi tiết này?`,
      prompt: customTopic
        ? `${customTopic} — Nêu rõ vấn đề của khách hàng, chứng minh bằng số liệu/hình ảnh thực tế, báo giá minh bạch và kêu gọi hành động rõ ràng.`
        : ex2,
      recommendedPlaybookId: playbooks[1].id,
      recommendedStyleId: styles[1]?.id || styles[0]?.id || "",
      recommendedStyleShortId: styles[1]?.shortId || styles[0]?.shortId || ""
    },
    {
      id: `${kit.id}-idea-3`,
      badge: "🌟 Kể chuyện hậu trường · Xây kênh uy tín",
      persona: "both",
      title: `Ý tưởng 3: Góc nhìn chiều sâu & Hậu trường làm nên ${topicLabel}`,
      hook: dna.hooks?.[2] || `Ít ai biết đằng sau ${topicLabel} là cả một quy trình tỉ mỉ như thế này...`,
      prompt: customTopic
        ? `Kể câu chuyện hậu trường chân thực về ${customTopic}: từ khâu chuẩn bị nguyên liệu/ý tưởng đến thành phẩm hoàn thiện.`
        : ex3,
      recommendedPlaybookId: playbooks[2].id,
      recommendedStyleId: styles[2]?.id || styles[0]?.id || "",
      recommendedStyleShortId: styles[2]?.shortId || styles[0]?.shortId || ""
    }
  ];
}

/**
 * Lấy trọn bộ Playbooks, Styles và Gợi ý Ý tưởng của 1 Kit
 */
export function getKitPlaybooksAndStylesBundle(kitId, customTopic = "") {
  const kit = getKitSafe(kitId);
  const playbooks = buildKitPlaybooks(kit.id);
  const styles = buildKitStyles(kit.id);
  const ideationCards = buildIdeationCards(kit.id, customTopic);
  return {
    ok: true,
    kitId: kit.id,
    kitName: kit.name,
    subtitle: kit.subtitle,
    kind: kit.kind,
    aspectRatio: kitAspect(kit),
    outputLength: kit.outputLength || "30s",
    mandatoryIntakeGate: {
      requiredAtLeastOnce: true,
      description: "Bước 1 bắt buộc cho mọi người dùng & mọi Kit: Nhập nội dung/ý tưởng, chọn Playbook & Style của Kit, thêm ảnh/clip (nếu có) rồi bấm Tạo Video để đóng gói thành 1 Project riêng giống 100% SoKinL AI.",
      fields: [
        { key: "prompt", label: "Nội dung / Ý tưởng video muốn làm", required: true },
        { key: "playbookId", label: "Playbook của Kit", required: true, default: playbooks[0]?.id },
        { key: "styleId", label: "Style của Kit", required: true, default: styles[0]?.id },
        { key: "files", label: "Hình ảnh / Video clip đính kèm", required: Boolean(kit.requiredAssets?.includes("photos")) }
      ]
    },
    playbooks,
    styles,
    ideationCards
  };
}

/**
 * Tổng hợp toàn bộ Playbooks & Styles của TẤT CẢ các Kit kết hợp với kho SoKinL AI bản đầy đủ
 */
export function listAllStudioAndFramejamCatalog(kitId = "") {
  const baseBundle = loadFramejamBundle();
  if (kitId && KITS[kitId]) {
    const kitBundle = getKitPlaybooksAndStylesBundle(kitId);
    return {
      kitId,
      kitPlaybooks: kitBundle.playbooks,
      kitStyles: kitBundle.styles,
      ideationCards: kitBundle.ideationCards,
      styles: [...kitBundle.styles, ...(baseBundle.styles || [])],
      playbooks: [...kitBundle.playbooks, ...(baseBundle.playbooks || [])]
    };
  }
  const allKitPlaybooks = [];
  const allKitStyles = [];
  for (const k of KIT_LIST) {
    allKitPlaybooks.push(...buildKitPlaybooks(k.id));
    allKitStyles.push(...buildKitStyles(k.id));
  }
  return {
    kitPlaybooks: allKitPlaybooks,
    kitStyles: allKitStyles,
    styles: [...allKitStyles, ...(baseBundle.styles || [])],
    playbooks: [...allKitPlaybooks, ...(baseBundle.playbooks || [])]
  };
}

export function resolvePlaybookById(playbookId, optionalStyleId = "") {
  const rawId = String(playbookId || "").trim();
  // Nhận cả 3 dạng id: `<kit>--pb-<short>` (chuẩn), `<kit>--<short>` (thiếu `pb-`, dạng server cũ
  // truyền) và shortId trần. Trước 08/11/2026 dạng thiếu `pb-` rơi về playbook kit farm.
  const looksKitScoped = rawId.includes("--");
  if (rawId.includes("--pb-") || looksKitScoped) {
    const kitId = rawId.split("--")[0];
    const shortFromId = rawId.includes("--pb-") ? rawId.split("--pb-")[1] : rawId.split("--").slice(1).join("--");
    const list = buildKitPlaybooks(kitId);
    const found =
      list.find((p) => p.id === rawId) ||
      list.find((p) => p.shortId === shortFromId) ||
      list.find((p) => p.shortId === rawId);
    if (found) {
      return {
        ...found,
        pairedStyle: optionalStyleId ? resolveStyleById(optionalStyleId) : null
      };
    }
    // Kit hợp lệ nhưng short id không thuộc kit: trả playbook mặc định CỦA CHÍNH KIT.
    if (KITS[kitId]) {
      const own = buildKitPlaybooks(kitId);
      if (own.length) {
        return { ...own[0], pairedStyle: optionalStyleId ? resolveStyleById(optionalStyleId) : null };
      }
    }
  }
  if (KITS[rawId]) {
    return buildKitPlaybooks(rawId)[0];
  }
  const bundle = loadFramejamBundle();
  const fjPb = (bundle.playbooks || []).find((p) => p.id === rawId);
  if (fjPb) return fjPb;
  return buildKitPlaybooks("farm")[0];
}

export function resolveStyleById(styleId) {
  const rawId = String(styleId || "").trim();
  // Nhận cả `<kit>--style-<short>` (chuẩn) và `<kit>--<short>` (thiếu `style-`, dạng server cũ
  // truyền). Trước 08/11/2026 dạng thiếu rơi về `farm--style-kraft` cho MỌI kit.
  if (rawId.includes("--style-") || rawId.includes("--")) {
    const kitId = rawId.split("--")[0];
    const shortFromId = rawId.includes("--style-") ? rawId.split("--style-")[1] : rawId.split("--").slice(1).join("--");
    const list = buildKitStyles(kitId);
    const found =
      list.find((s) => s.id === rawId) ||
      list.find((s) => s.shortId === shortFromId) ||
      list.find((s) => s.shortId === rawId);
    if (found) return found;
    // Kit hợp lệ nhưng short id không thuộc kit đó (vd `book-summary--kraft`): trả style mặc định
    // CỦA CHÍNH KIT, không rơi về kit farm.
    if (KITS[kitId]) {
      const own = buildKitStyles(kitId);
      if (own.length) return own[0];
    }
  }
  const bundle = loadFramejamBundle();
  const fjSt = (bundle.styles || []).find((s) => s.id === rawId);
  if (fjSt) return fjSt;
  return buildKitStyles("farm")[0];
}
