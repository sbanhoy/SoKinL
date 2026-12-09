// google-flow-router.mjs — Bộ Chỉ Huy Điều Phối Google Flow (Nano Banana Pro / Veo 3.1 / Flow Music)
// Giải quyết 3 bài toán cốt lõi của SoKinL Studio:
// 1. GIẢM TẢI MAC MINI: Đẩy toàn bộ khâu sinh tài nguyên nặng (ảnh minh hoạ 2K, clip cao trào 4-8s, nhạc nền không lời)
//    lên đám mây Google Flow qua 2 tài khoản Gemini Pro, để Mac mini chỉ làm việc nhẹ mà nó giỏi nhất:
//    dựng chữ/bảng biểu HTML/CSS/SVG + GSAP, căn chỉnh nhịp đọc VieNeu TTS và ghép FFmpeg.
// 2. GIỮ TRỌN BẢN SẮC ("CÁI CHẤT RIÊNG") & TRIỆT TIÊU "MÙI AI GIẢ" (ANTI-AI-SLOP):
//    - Chữ, số liệu, bảng so sánh, sơ đồ nhân quả, karaoke, thẻ giá: 100% vẽ bằng HTML/CSS/SVG + GSAP (cấm AI vẽ chữ).
//    - Phân loại 40 bộ kit thành 3 Tier rõ ràng:
//      + Tier 0 (PURE_CODE_IDENTITY - 15 kit): Cấm chèn ảnh/video AI làm đục bố cục đồ hoạ code/SVG; chỉ dùng Flow Music làm nhạc nền.
//      + Tier 1 (STYLIZED_CHARACTER_ART - 11 kit): Hoạt hình 2D/3D, đất sét, cắt giấy, khắc gỗ Đông Hồ, truyện tranh + khoá nhân vật (--ref character.png).
//      + Tier 2 (SENSORY_MACRO_BROLL - 14 kit): Cận cảnh cảm quan (nông sản ướt sương, món ăn bốc khói, bàn unbox, kiến trúc 24mm, phim tư liệu 16mm)
//        với luật CẤM MẶT NGƯỜI AI GIẢ & CẤM CHỮ AI, đặt làm lớp nền dưới thẻ thông tin HTML/CSS sắc nét.
// 3. QUẢN TRỊ NGÂN SÁCH 2 TÀI KHOẢN PRO THÔNG MINH:
//    - Ưu tiên tiêu 50 credit miễn phí mỗi ngày/tài khoản (100 credit/ngày cho 2 acc, không cộng dồn qua ngày hôm sau)
//      TRƯỚC KHI chạm vào quỹ 1.000 credit/tháng của mỗi tài khoản (tổng 2.000 credit dự trữ/tháng).
//    - Chia tải Round-Robin cho tác vụ sinh ảnh (0 credit) để tăng gấp đôi tốc độ và tránh chạm ngưỡng rate-limit.

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

export const FLOW_TIERS = {
  PURE_CODE_IDENTITY: "PURE_CODE_IDENTITY",         // Tier 0: 100% Code/SVG/GSAP (0 ảnh/video AI), chỉ dùng Nhạc nền Flow Music cache
  STYLIZED_CHARACTER_ART: "STYLIZED_CHARACTER_ART", // Tier 1: Hoạt hình 2D/3D, đất sét, cắt giấy, khắc gỗ Đông Hồ + khoá nhân vật (--ref)
  SENSORY_MACRO_BROLL: "SENSORY_MACRO_BROLL",       // Tier 2: Cận cảnh cảm quan / B-Roll điện ảnh (CẤM mặt người AI giả & CẤM chữ AI)
};

export const DEFAULT_FLOW_ACCOUNTS = [
  {
    id: "acc-1",
    email: process.env.GFLOW_ACC_1_EMAIL || "longkin93@gmail.com",
    // profileDir = GFLOW_CLI_HOME của riêng account này; profileName = GFLOW_CLI_PROFILE.
    // gflow 0.92.1 tạo session ở <home>/profile_<name>, nhờ vậy 2 acc không đè cookie nhau.
    profileDir: process.env.GFLOW_ACC_1_PROFILE || ".studio/gflow-profiles/acc-1",
    profileName: process.env.GFLOW_ACC_1_PROFILE_NAME || "acc-1",
    monthlyLimit: 1000,
    dailyFreeLimit: 50,
    role: "primary-art-and-climax-video",
  },
  {
    id: "acc-2",
    email: process.env.GFLOW_ACC_2_EMAIL || "pro-account-2@gmail.com",
    profileDir: process.env.GFLOW_ACC_2_PROFILE || ".studio/gflow-profiles/acc-2",
    profileName: process.env.GFLOW_ACC_2_PROFILE_NAME || "acc-2",
    monthlyLimit: 1000,
    dailyFreeLimit: 50,
    role: "secondary-video-and-music-stems",
  },
];

export const FLOW_CREDIT_COSTS = {
  "nano-pro-t2i": 0,       // Ảnh Nano Banana Pro (GEM_PIX_2 / Imagen 4) 9:16 + upscale 2K: 0 credit
  "nano-pro-i2i": 0,       // Ảnh giữ nhân vật đồng nhất (--ref character.png): 0 credit
  "veo-lite-i2v": 10,      // Clip Veo 3.1 Lite (4s/6s/8s từ ảnh tĩnh 2K đã duyệt): 10 credit
  "veo-fast-i2v": 20,      // Clip Veo 3.1 Fast (4s/6s/8s từ ảnh tĩnh 2K đã duyệt): 20 credit
  "omni-flash-360p": 7,    // Bản nháp chuyển động nhanh: ~7 credit
  "flow-music-stem": 0,    // Nhạc nền không lời 30-60s (quỹ Flow Music riêng + lưu cache dùng chung)
};

// Khoá chống "mùi AI giả" (Anti-AI-Slop Negative Lock)
export const ANTI_SLOP_NEGATIVE_LOCK =
  "no text, no letters, no words, no numbers, no Vietnamese signage, no watermark, no signature, no logo, no UI, no plastic skin, no uncanny human face, no extra fingers, no neon cyan magenta AI glow, no oversaturated HDR, no blurry background artifacts";

export const STYLE_LOCKS = {
  storybook_2d:
    "flat 2D children's picture book illustration, warm gouache and colored pencil texture on cream cotton paper, thick expressive outlines, cozy pastel palette, gentle storybook lighting",
  pixar_clay_3d:
    "tactile stop-motion claymation and felt miniature figurine, handcrafted studio lighting, soft matte vinyl and wool felt surface texture, shallow depth of field, warm playful character design",
  comic_ink:
    "bold graphic novel ink illustration, hand-drawn brush pen linework, halftone paper grain, dynamic expressive framing, warm editorial color wash",
  stickman_sketch:
    "minimalist expressive black marker stick-figure drawing on off-white notebook paper, witty editorial cartoon style, clean high-contrast lines",
  paper_collage:
    "hand-cut layered textured construction paper collage, visible torn paper edges, real drop shadows between paper layers, vintage risograph print grain",
  woodcut_folk:
    "traditional Vietnamese Dong Ho and Hang Trong woodblock print aesthetic, hand-carved relief linocut lines, natural mineral pigments on textured Do paper, earthy vermilion and indigo",
  whiteboard_marker:
    "hand-drawn dry-erase marker and charcoal sketch on warm matte drafting board, clean architectural diagram strokes, tactile ink texture",
  macro_harvest_film:
    "shot on 35mm Kodak Portra 400 film, 100mm f/2.8 macro lens, natural early morning golden side-lighting, authentic organic water droplets and raw botanical texture, no human faces",
  culinary_tabletop:
    "editorial food photography shot on Medium Format Hasselblad, 85mm f/4 lens, natural window side light, rustic wooden kitchen counter, authentic steam and crispy texture, no faces",
  product_studio_hero:
    "minimalist commercial tabletop product photography, soft diffused rim light on matte stone podium, natural contact shadows, crisp industrial design detail, no text or labels",
  architectural_daylight:
    "architectural digest editorial photography, 24mm tilt-shift lens, natural late-afternoon sunlight streaming through tropical foliage, warm wood and concrete textures, no people",
  archival_documentary:
    "authentic historical documentary still frame, 16mm Kodak Tri-X film grain, subtle halation, muted editorial color grading, dramatic chiaroscuro lighting, no faces looking at camera",
};

// Phân bổ chiến lược Google Flow cho toàn bộ 40/40 bộ kit Studio
export const KIT_FLOW_STRATEGY = {
  // === TIER 0: 100% CODE/SVG IDENTITY (15 KITS) ===
  "kinetic-type": {
    tier: FLOW_TIERS.PURE_CODE_IDENTITY,
    imageMode: "none",
    videoMode: "none",
    musicMood: "punchy minimal percussive bass beat, 120 BPM, crisp transient clicks, no vocals, modern editorial",
    maxCreditsPerProject: 0,
    reason: "Bản sắc nằm ở nhịp chữ đập theo phách bass bằng GSAP; chèn ảnh AI sẽ làm đục chữ.",
  },
  "beat-motion": {
    tier: FLOW_TIERS.PURE_CODE_IDENTITY,
    imageMode: "none",
    videoMode: "none",
    musicMood: "energetic electronic breakbeat and warm synth bass, 128 BPM, tight drum groove, instrumental only",
    maxCreditsPerProject: 0,
    reason: "100% chuyển động hình học và chữ khớp nhạc (Beat-Synced Typography).",
  },
  "math-formula": {
    tier: FLOW_TIERS.PURE_CODE_IDENTITY,
    imageMode: "none",
    videoMode: "none",
    musicMood: "3Blue1Brown style warm ambient piano and soft marimba pulse, 96 BPM, curious and meditative, no vocals",
    maxCreditsPerProject: 0,
    reason: "Đồ thị và công thức toán học bắt buộc phải chính xác tuyệt đối bằng SVG/Canvas.",
  },
  "system-decode": {
    tier: FLOW_TIERS.PURE_CODE_IDENTITY,
    imageMode: "none",
    videoMode: "none",
    musicMood: "dark investigative synth pulse, subtle ticking clock percussion, 100 BPM, tension building, instrumental",
    maxCreditsPerProject: 0,
    reason: "Sơ đồ luồng tiền và nút thắt hệ thống phải vẽ bằng vector node-graph sắc nét.",
  },
  "big-canvas": {
    tier: FLOW_TIERS.PURE_CODE_IDENTITY,
    imageMode: "none",
    videoMode: "none",
    musicMood: "expansive cinematic ambient pad with gentle acoustic guitar harmonics, 92 BPM, thoughtful, no vocals",
    maxCreditsPerProject: 0,
    reason: "Bản đồ tư duy liên kết toàn cảnh (Infinite Canvas Pan/Zoom) là đặc sản của code DOM/SVG.",
  },
  "option-compare": {
    tier: FLOW_TIERS.PURE_CODE_IDENTITY,
    imageMode: "none",
    videoMode: "none",
    musicMood: "clean modern lo-fi hip hop instrumental, warm Rhodes chords, 95 BPM, objective and calm",
    maxCreditsPerProject: 0,
    reason: "Đặt 2 lựa chọn lên bàn cân bằng bảng điểm và thẻ thông số trực quan.",
  },
  "saas-demo": {
    tier: FLOW_TIERS.PURE_CODE_IDENTITY,
    imageMode: "none",
    videoMode: "none",
    musicMood: "upbeat Silicon Valley product launch indie electronic, 112 BPM, clean pluck synth, no vocals",
    maxCreditsPerProject: 0,
    reason: "Quay giao diện phần mềm và thao tác UI thật bằng DOM/Code, không dùng UI giả của AI.",
  },
  "app-teardown": {
    tier: FLOW_TIERS.PURE_CODE_IDENTITY,
    imageMode: "none",
    videoMode: "none",
    musicMood: "clever detective jazz-hop instrumental, upright bass and Rhodes, 98 BPM, analytical mood",
    maxCreditsPerProject: 0,
    reason: "Mổ xẻ UX/UI bằng lớp kính lúp và chú thích vector trực tiếp trên màn hình.",
  },
  "english-learning": {
    tier: FLOW_TIERS.PURE_CODE_IDENTITY,
    imageMode: "none",
    videoMode: "none",
    musicMood: "light cheerful acoustic ukulele and soft shaker, 102 BPM, friendly classroom vibe, low volume bed",
    maxCreditsPerProject: 0,
    reason: "Tập trung 100% vào thẻ từ vựng, phiên âm IPA và gạch đỏ lỗi sai.",
  },
  "english-listening": {
    tier: FLOW_TIERS.PURE_CODE_IDENTITY,
    imageMode: "none",
    videoMode: "none",
    musicMood: "ultra-subtle warm room tone pad, 85 BPM, minimal distraction for listening test",
    maxCreditsPerProject: 0,
    reason: "Bài test luyện nghe cần độ rõ tuyệt đối của giọng đọc và sóng âm.",
  },
  "learning-path": {
    tier: FLOW_TIERS.PURE_CODE_IDENTITY,
    imageMode: "none",
    videoMode: "none",
    musicMood: "motivating lo-fi study beat, warm vinyl crackle and piano, 94 BPM, steady forward momentum",
    maxCreditsPerProject: 0,
    reason: "Lộ trình từng chặng (Roadmap Milestones) hiển thị rõ nhất bằng sơ đồ trạm SVG.",
  },
  "hiring": {
    tier: FLOW_TIERS.PURE_CODE_IDENTITY,
    imageMode: "none",
    videoMode: "none",
    musicMood: "confident modern corporate funk-lite instrumental, 108 BPM, crisp electric guitar mute",
    maxCreditsPerProject: 0,
    reason: "Tin tuyển dụng cần thẻ lương, quyền lợi và JD rõ nét, minh bạch.",
  },
  "profile-intro": {
    tier: FLOW_TIERS.PURE_CODE_IDENTITY,
    imageMode: "none",
    videoMode: "none",
    musicMood: "warm neo-soul instrumental groove, 96 BPM, authentic and trustworthy personal brand vibe",
    maxCreditsPerProject: 0,
    reason: "Hồ sơ năng lực cá nhân dùng ảnh thật của chủ kênh + thẻ số liệu thật, tuyệt đối không dùng mặt người AI.",
  },
  "science-paper": {
    tier: FLOW_TIERS.PURE_CODE_IDENTITY,
    imageMode: "none",
    videoMode: "none",
    musicMood: "intellectual minimal chamber strings and soft marimba, 100 BPM, BBC Horizon documentary tone",
    maxCreditsPerProject: 0,
    reason: "Trích dẫn nghiên cứu khoa học cần biểu đồ số liệu (N=...) và thẻ DOI chuẩn xác.",
  },
  "tech": {
    tier: FLOW_TIERS.PURE_CODE_IDENTITY,
    imageMode: "none",
    videoMode: "none",
    musicMood: "futuristic clean cyber-ambient synth arpeggio, 110 BPM, crisp and high-tech, no vocals",
    maxCreditsPerProject: 0,
    reason: "Bản tin công nghệ & kiến trúc kỹ thuật trình bày bằng sơ đồ hệ thống và thẻ benchmark.",
  },

  // === TIER 1: STYLIZED CHARACTER & HANDCRAFTED ART (11 KITS) ===
  "kids-story": {
    tier: FLOW_TIERS.STYLIZED_CHARACTER_ART,
    styleLock: STYLE_LOCKS.storybook_2d,
    useCharacterSheet: true,
    imageMode: "all-scenes-nano-pro-2k",
    videoMode: "climax-only-veo-i2v",
    maxClips: 2,
    maxCreditsPerProject: 40,
    musicMood: "gentle whimsical children's music box, warm acoustic guitar and celesta, 88 BPM, bedtime story lullaby",
    reason: "Chuẩn 2 template Sách lật trang (page-turn) & Điện ảnh (cinematic) với character-sheet giữ đồng nhất Bé Sò/Thỏ Trắng.",
  },
  "mascot-3d": {
    tier: FLOW_TIERS.STYLIZED_CHARACTER_ART,
    styleLock: STYLE_LOCKS.pixar_clay_3d,
    useCharacterSheet: true,
    imageMode: "all-scenes-nano-pro-2k",
    videoMode: "climax-only-veo-i2v",
    maxClips: 2,
    maxCreditsPerProject: 40,
    musicMood: "playful quirky pizzicato strings and marimba, 106 BPM, Pixar short film vibe, instrumental",
    reason: "Thay vì bắt Mac mini render Blender nặng nề, dùng Nano Banana Pro tạo nhân vật đất sét/vinyl 3D đồng nhất + 1 clip Veo i2v.",
  },
  "comic": {
    tier: FLOW_TIERS.STYLIZED_CHARACTER_ART,
    styleLock: STYLE_LOCKS.comic_ink,
    useCharacterSheet: true,
    imageMode: "all-scenes-nano-pro-2k",
    videoMode: "none",
    maxClips: 0,
    maxCreditsPerProject: 0,
    musicMood: "funky upbeat comic strip bassline and snappy drums, 114 BPM, playful twist mood",
    reason: "Ảnh khung truyện tranh vẽ bằng Nano Banana Pro (0 credit), còn bong bóng thoại tiếng Việt đặt bằng HTML/CSS sắc nét.",
  },
  "stickman-meme": {
    tier: FLOW_TIERS.STYLIZED_CHARACTER_ART,
    styleLock: STYLE_LOCKS.stickman_sketch,
    useCharacterSheet: true,
    imageMode: "hook-and-twist-nano-pro",
    videoMode: "none",
    maxClips: 0,
    maxCreditsPerProject: 0,
    musicMood: "quirky comedic ukulele and kazoo-style synth beat, 118 BPM, meme punchline timing",
    reason: "Kết hợp nét vẽ người que SVG với các đạo cụ/bối cảnh phác thảo tay hài hước (0 credit).",
  },
  "paper-collage": {
    tier: FLOW_TIERS.STYLIZED_CHARACTER_ART,
    styleLock: STYLE_LOCKS.paper_collage,
    useCharacterSheet: false,
    imageMode: "all-scenes-nano-pro-2k",
    videoMode: "none",
    maxClips: 0,
    maxCreditsPerProject: 0,
    musicMood: "indie folk acoustic guitar with warm tape saturation and brushed snare, 96 BPM, nostalgic",
    reason: "Nano Banana Pro tạo chất liệu giấy cắt thủ công (Risograph/Collage) cực đẹp, sau đó GSAP làm hiệu ứng lật/trượt lớp giấy.",
  },
  "woodcut-film": {
    tier: FLOW_TIERS.STYLIZED_CHARACTER_ART,
    styleLock: STYLE_LOCKS.woodcut_folk,
    useCharacterSheet: true,
    imageMode: "all-scenes-nano-pro-2k",
    videoMode: "climax-only-veo-i2v",
    maxClips: 1,
    maxCreditsPerProject: 20,
    musicMood: "cinematic Vietnamese traditional monochord Dan Bau and deep ambient frame drum, 84 BPM, epic folklore",
    reason: "Phong cách khắc gỗ/tranh Đông Hồ trên giấy Dó — không bao giờ bị lỗi mặt người AI và mang đậm bản sắc Việt.",
  },
  "whiteboard-draw": {
    tier: FLOW_TIERS.STYLIZED_CHARACTER_ART,
    styleLock: STYLE_LOCKS.whiteboard_marker,
    useCharacterSheet: false,
    imageMode: "all-scenes-nano-pro-2k",
    videoMode: "none",
    maxClips: 0,
    maxCreditsPerProject: 0,
    musicMood: "curious light acoustic guitar and soft finger snaps, 104 BPM, educational explainer",
    reason: "Sinh hình minh hoạ nét bút lông/phấn bảng (0 credit) kết hợp hiệu ứng vẽ nét GSAP DrawSVG.",
  },
  "animated-lecture": {
    tier: FLOW_TIERS.STYLIZED_CHARACTER_ART,
    styleLock: STYLE_LOCKS.storybook_2d,
    useCharacterSheet: true,
    imageMode: "all-scenes-nano-pro-2k",
    videoMode: "none",
    maxClips: 0,
    maxCreditsPerProject: 0,
    musicMood: "Kurzgesagt-inspired warm analog synth arpeggio and gentle bell tones, 100 BPM, wonder and clarity",
    reason: "Bài giảng hoạt hình minh hoạ phẳng kiểu Kurzgesagt/TED-Ed (0 credit ảnh) + thẻ khái niệm HTML/CSS.",
  },
  "explainer": {
    tier: FLOW_TIERS.STYLIZED_CHARACTER_ART,
    styleLock: STYLE_LOCKS.paper_collage,
    useCharacterSheet: false,
    imageMode: "key-scenes-nano-pro-2k",
    videoMode: "none",
    maxClips: 0,
    maxCreditsPerProject: 0,
    musicMood: "Vox-style editorial marimba and upright bass groove, 102 BPM, smart and engaging",
    reason: "Chèn các tấm minh hoạ ẩn dụ dạng Editorial Collage (kiểu Vox) bên dưới lớp sơ đồ và số liệu.",
  },
  "niche-explainer": {
    tier: FLOW_TIERS.STYLIZED_CHARACTER_ART,
    styleLock: STYLE_LOCKS.comic_ink,
    useCharacterSheet: false,
    imageMode: "key-scenes-nano-pro-2k",
    videoMode: "none",
    maxClips: 0,
    maxCreditsPerProject: 0,
    musicMood: "mysterious nocturnal lo-fi synth and dusty hip-hop beat, 92 BPM, deep-dive curiosity",
    reason: "Minh hoạ góc ngách thú vị bằng phong cách Editorial Ink Illustration + thẻ kiến thức.",
  },
  "book-summary": {
    tier: FLOW_TIERS.STYLIZED_CHARACTER_ART,
    styleLock: STYLE_LOCKS.paper_collage,
    useCharacterSheet: false,
    imageMode: "key-scenes-nano-pro-2k",
    videoMode: "none",
    maxClips: 0,
    maxCreditsPerProject: 0,
    musicMood: "warm coffeehouse acoustic piano and cello pad, 88 BPM, reflective reading atmosphere",
    reason: "Tranh minh hoạ ẩn dụ nghệ thuật cho từng bài học cốt lõi của cuốn sách (0 credit).",
  },

  // === TIER 2: SENSORY MACRO & ATMOSPHERIC B-ROLL HYBRID (14 KITS) ===
  "farm": {
    tier: FLOW_TIERS.SENSORY_MACRO_BROLL,
    styleLock: STYLE_LOCKS.macro_harvest_film,
    useCharacterSheet: false,
    imageMode: "all-scenes-nano-pro-2k",
    videoMode: "hero-hook-veo-i2v",
    maxClips: 1,
    maxCreditsPerProject: 20,
    musicMood: "warm Vietnamese countryside acoustic guitar and gentle bamboo flute aura, 90 BPM, honest and fresh",
    reason: "Cận cảnh macro nông sản tươi ướt sương sớm bằng màu phim Kodak Portra 400 (không mặt người) + thẻ giá Zalo HTML.",
  },
  "food-recipe": {
    tier: FLOW_TIERS.SENSORY_MACRO_BROLL,
    styleLock: STYLE_LOCKS.culinary_tabletop,
    useCharacterSheet: false,
    imageMode: "all-scenes-nano-pro-2k",
    videoMode: "hero-hook-veo-i2v",
    maxClips: 1,
    maxCreditsPerProject: 20,
    musicMood: "cozy kitchen jazz bossa nova guitar and light brush drums, 104 BPM, appetizing and warm",
    reason: "Góc máy cận cảnh mặt bàn bếp gỗ (tabletop macro) chụp nguyên liệu và món ăn bốc khói, không lộ mặt người AI.",
  },
  "product-promo": {
    tier: FLOW_TIERS.SENSORY_MACRO_BROLL,
    styleLock: STYLE_LOCKS.product_studio_hero,
    useCharacterSheet: false,
    imageMode: "key-scenes-nano-pro-2k",
    videoMode: "none",
    maxClips: 0,
    maxCreditsPerProject: 0,
    musicMood: "sleek modern commercial pop-house instrumental, 115 BPM, confident and crisp",
    reason: "Tạo phông nền bàn đá/gỗ studio ánh sáng Rim-light để tôn ảnh thật của sản phẩm và bảng giá HTML.",
  },
  "product-launch": {
    tier: FLOW_TIERS.SENSORY_MACRO_BROLL,
    styleLock: STYLE_LOCKS.product_studio_hero,
    useCharacterSheet: false,
    imageMode: "key-scenes-nano-pro-2k",
    videoMode: "hero-hook-veo-i2v",
    maxClips: 1,
    maxCreditsPerProject: 20,
    musicMood: "Apple-keynote style building electronic pulse and warm sub-bass drop, 118 BPM, reveal excitement",
    reason: "Ánh sáng sân khấu/studio mở màn cao cấp kết hợp bảng thông số ra mắt bằng GSAP.",
  },
  "unboxing": {
    tier: FLOW_TIERS.SENSORY_MACRO_BROLL,
    styleLock: STYLE_LOCKS.product_studio_hero,
    useCharacterSheet: false,
    imageMode: "key-scenes-nano-pro-2k",
    videoMode: "none",
    maxClips: 0,
    maxCreditsPerProject: 0,
    musicMood: "chill tactile lo-fi beat with crisp foley-friendly spacing, 96 BPM, honest review vibe",
    reason: "Góc máy Flat-lay từ trên xuống (overhead desk setup) làm nền cho các thẻ đánh giá ưu/nhược điểm.",
  },
  "property": {
    tier: FLOW_TIERS.SENSORY_MACRO_BROLL,
    styleLock: STYLE_LOCKS.architectural_daylight,
    useCharacterSheet: false,
    imageMode: "all-scenes-nano-pro-2k",
    videoMode: "hero-hook-veo-i2v",
    maxClips: 1,
    maxCreditsPerProject: 20,
    musicMood: "luxury lounge ambient house and warm electric piano, 100 BPM, sophisticated living",
    reason: "Góc máy kiến trúc 24mm tilt-shift ánh sáng tự nhiên (không người) làm nền cho bảng pháp lý & dòng tiền.",
  },
  "review": {
    tier: FLOW_TIERS.SENSORY_MACRO_BROLL,
    styleLock: STYLE_LOCKS.product_studio_hero,
    useCharacterSheet: false,
    imageMode: "key-scenes-nano-pro-2k",
    videoMode: "none",
    maxClips: 0,
    maxCreditsPerProject: 0,
    musicMood: "honest mid-tempo indie groove, clean bass and rimshot, 102 BPM, trustworthy reviewer tone",
    reason: "Tập trung vào cận cảnh chi tiết vật liệu/bề mặt kết hợp thẻ chấm điểm ưu/nhược điểm thật.",
  },
  "travel-spot": {
    tier: FLOW_TIERS.SENSORY_MACRO_BROLL,
    styleLock: STYLE_LOCKS.architectural_daylight,
    useCharacterSheet: false,
    imageMode: "all-scenes-nano-pro-2k",
    videoMode: "hero-hook-veo-i2v",
    maxClips: 1,
    maxCreditsPerProject: 20,
    musicMood: "breezy tropical acoustic guitar and soft chillhop beat, 98 BPM, wanderlust weekend trip",
    reason: "Khung cảnh thiên nhiên ánh sáng bình minh màu phim 35mm (không có đám đông AI) + lịch trình giờ/chi phí bằng HTML.",
  },
  "life-problem": {
    tier: FLOW_TIERS.SENSORY_MACRO_BROLL,
    styleLock: STYLE_LOCKS.product_studio_hero,
    useCharacterSheet: false,
    imageMode: "key-scenes-nano-pro-2k",
    videoMode: "none",
    maxClips: 0,
    maxCreditsPerProject: 0,
    musicMood: "relatable warm acoustic fingerstyle and soft percussion, 98 BPM, practical life hack",
    reason: "Cận cảnh đồ vật trong nhà (ổ cắm, bàn làm việc, góc bếp) gọn gàng + 3 bước xử lý bằng chữ lớn.",
  },
  "myth-busting": {
    tier: FLOW_TIERS.SENSORY_MACRO_BROLL,
    styleLock: STYLE_LOCKS.archival_documentary,
    useCharacterSheet: false,
    imageMode: "key-scenes-nano-pro-2k",
    videoMode: "none",
    maxClips: 0,
    maxCreditsPerProject: 0,
    musicMood: "tense investigative documentary pulse transitioning to clear resolution chord, 105 BPM",
    reason: "Tấm nền chất liệu 16mm tương phản cao làm nổi bật khung đối chất LỜI ĐỒN vs BẰNG CHỨNG THẬT.",
  },
  "cinematic-explain": {
    tier: FLOW_TIERS.SENSORY_MACRO_BROLL,
    styleLock: STYLE_LOCKS.archival_documentary,
    useCharacterSheet: false,
    imageMode: "all-scenes-nano-pro-2k",
    videoMode: "climax-only-veo-i2v",
    maxClips: 1,
    maxCreditsPerProject: 20,
    musicMood: "Hans Zimmer-lite warm analog synth swell and deep cello pulse, 90 BPM, cinematic depth",
    reason: "Bối cảnh điện ảnh chiaroscuro có hạt phim 16mm + camera 2.5D Ken Burns mượt mà.",
  },
  "news-reel": {
    tier: FLOW_TIERS.SENSORY_MACRO_BROLL,
    styleLock: STYLE_LOCKS.archival_documentary,
    useCharacterSheet: false,
    imageMode: "key-scenes-nano-pro-2k",
    videoMode: "none",
    maxClips: 0,
    maxCreditsPerProject: 0,
    musicMood: "urgent broadcast newsroom synth ticker pulse, 116 BPM, authoritative and fast-paced",
    reason: "Chỉ dùng hình nền biểu tượng kinh tế/hạ tầng trừu tượng (không bịa ảnh sự kiện có thật) + bảng tin số liệu.",
  },
  "documentary": {
    tier: FLOW_TIERS.SENSORY_MACRO_BROLL,
    styleLock: STYLE_LOCKS.archival_documentary,
    useCharacterSheet: false,
    imageMode: "all-scenes-nano-pro-2k",
    videoMode: "climax-only-veo-i2v",
    maxClips: 1,
    maxCreditsPerProject: 20,
    musicMood: "emotional cinematic piano and solo cello chamber score, 82 BPM, archival documentary",
    reason: "Tái hiện không gian đồ vật cổ, chất liệu thời gian bằng màu phim 16mm Kodak Tri-X.",
  },
  "footage-bum": {
    tier: FLOW_TIERS.SENSORY_MACRO_BROLL,
    styleLock: STYLE_LOCKS.archival_documentary,
    useCharacterSheet: false,
    imageMode: "key-scenes-nano-pro-2k",
    videoMode: "hero-hook-veo-i2v",
    maxClips: 1,
    maxCreditsPerProject: 20,
    musicMood: "gritty urban boom-bap instrumental beat, 94 BPM, raw street commentary vibe",
    reason: "Cung cấp các đoạn B-roll cận cảnh đồ vật/không gian khi người dùng thiếu footage quay thực tế.",
  },
};


/**
 * Khóa cứng Ngoại hình + Trang phục + Bảng màu bằng tiếng Anh (Wardrobe & Visual DNA Lock)
 * Giúp giữ đồng nhất 95%+ màu tóc/màu áo giữa các cảnh ngay cả khi gflow i2i (--ref) fallback về t2i (lỗi #799).
 */
export function buildStrictCharacterWardrobeLock(character = null) {
  if (!character) return "";
  if (character.visualLockEn && String(character.visualLockEn).trim()) {
    return String(character.visualLockEn).trim();
  }
  const name = String(character.name || "").trim();
  const desc = String(character.desc || "").trim();
  const lower = `${name} ${desc}`.toLowerCase();

  if (/bé sò|be so|kẹo bông/i.test(lower)) {
    return "STRICT CHARACTER & WARDROBE LOCK (must be the exact same child in every scene): 4-year-old Vietnamese boy named Be So, short fluffy dark-chestnut curly hair (#3E2723), big round dark eyes, chubby rosy cheeks, ALWAYS wearing a sky-blue long-sleeve cotton t-shirt (#4FC3F7) underneath warm oat-beige corduroy overalls (#D7CCC8) with two round wooden buttons, and clean white canvas sneakers";
  }
  if (/thỏ trắng|tho trang|củ cải/i.test(lower)) {
    return "STRICT CHARACTER & WARDROBE LOCK (identical animal protagonist in every scene): small chubby snow-white bunny with long pink-lined ears, round glossy dark eyes, ALWAYS wearing a knitted warm crimson-red wool scarf (#D32F2F) and a small woven rattan basket on the back";
  }
  if (/rùa|rua/i.test(lower)) {
    return "STRICT CHARACTER & WARDROBE LOCK (identical character in every scene): little mossy-green baby turtle with a warm amber-brown patterned shell, wearing a tiny yellow straw sun hat";
  }
  if (/sóc nâu|soc nau/i.test(lower)) {
    return "STRICT CHARACTER & WARDROBE LOCK (identical character in every scene): cheerful little cinnamon-brown squirrel with a big fluffy tail, wearing a forest-green vest (#2E7D32)";
  }
  return `STRICT CHARACTER & WARDROBE LOCK (identical protagonist in every scene, never change outfit or hair color): ${name}: ${desc}, consistent signature outfit colors (${character.color || "#FFF3E0"} primary, ${character.accent || "#FFB74D"} accent)`;
}


/**
 * KHÓA VẬT THỂ CHÍNH (HERO PROP PHYSICAL ANATOMY & NEGATIVE CONFUSION LOCK)
 * Giải quyết triệt để lỗi AI tự biến "kẹo bông gòn trên que gỗ" thành "kẹo mút" hoặc "kem ốc quế" khi tới cảnh cắn/bẻ đôi,
 * đồng thời áp dụng cho toàn bộ 40 bộ kit (nông sản, món ăn, sản phẩm unbox, đạo cụ).
 */
export function buildStrictHeroPropLock(kitId, title = "", storyboard = null, script = null, sceneText = "") {
  const explicitProp = storyboard?.heroProp || storyboard?.meta?.heroProp || script?.heroProp;
  if (explicitProp && typeof explicitProp === "string") return explicitProp;

  const combined = `${title} ${JSON.stringify(storyboard?.meta || {})} ${sceneText}`.toLowerCase();

  // 1. Kẹo bông gòn (Cotton Candy) — Cấm tuyệt đối kẹo mút (lollipop), kem ốc quế (ice cream cone/waffle cone), ly nhựa
  if (/kẹo bông gòn|keo bong gon|cotton candy|đám mây hồng/i.test(combined)) {
    const isSharingScene = /bẻ đôi|tách|chia|hai nửa|nửa to hơn/i.test(sceneText);
    const actionAnatomy = isSharingScene
      ? "The soft fluffy pink spun-sugar cloud is gently pulled apart by both hands into two soft fluffy pink cloud puffs (like tearing a piece of soft pink cotton wool)"
      : "A big fluffy pastel-pink spun-sugar cotton candy cloud (25cm wide, airy cotton-wool cloud texture, shaped like a soft pink cloud) mounted on a SINGLE thin plain wooden stick (4mm thin round birch wood stick)";
    return [
      `STRICT HERO OBJECT LOCK (must remain the exact same object): ${actionAnatomy}`,
      "FORBIDDEN OBJECTS (NEVER DRAW THESE): NO hard lollipop, NO flat swirl candy, NO ice cream cone, NO waffle cone, NO paper cone, NO scoop of ice cream, NO plastic cup, NO spoon",
    ].join(". ");
  }

  // 2. Củ cải trắng / đỏ (Turnip / Radish)
  if (/củ cải|cu cai/i.test(combined)) {
    return "STRICT HERO OBJECT LOCK: plump snow-white turnip root vegetable with fresh green leafy top, smooth white skin. FORBIDDEN OBJECTS: NO orange carrot, NO tomato, NO apple";
  }

  // 3. Chôm chôm nhãn (Rambutan)
  if (/chôm chôm|chom chom/i.test(combined)) {
    return "STRICT HERO OBJECT LOCK: fresh Vietnamese rambutan fruit clusters with red-yellow soft spines and translucent white crispy flesh inside. FORBIDDEN OBJECTS: NO strawberry, NO lychee with bumpy shell, NO cherry";
  }

  // 4. Mật ong rừng (Wild Honey)
  if (/mật ong|mat ong/i.test(combined)) {
    return "STRICT HERO OBJECT LOCK: thick golden-amber wild forest honey dripping slowly from a natural honeycomb into a clear glass jar. FORBIDDEN OBJECTS: NO beer mug, NO soda bottle, NO printed brand label";
  }

  return "";
}

export function compileFlowAssetPrompt(kitId, sceneDesc = "", characterDesc = "", isVideoMotion = false, propLock = "") {
  const strat = KIT_FLOW_STRATEGY[kitId] || KIT_FLOW_STRATEGY["explainer"];
  if (strat.tier === FLOW_TIERS.PURE_CODE_IDENTITY) {
    return null;
  }

  const cleanScene = String(sceneDesc || "")
    .replace(/chữ|tiêu đề|caption|text|title|logo|số liệu/gi, "")
    .trim();

  if (isVideoMotion) {
    return [
      "Subtle cinematic 2.5D camera push-in 3%, natural atmospheric motion only",
      cleanScene ? `(${cleanScene})` : "",
      "gentle wind or warm light shift, strict character and object consistency, zero morphing, no sudden camera cuts",
      ANTI_SLOP_NEGATIVE_LOCK,
    ]
      .filter(Boolean)
      .join(", ");
  }

  const parts = [
    strat.styleLock || STYLE_LOCKS.storybook_2d,
    characterDesc ? `Consistent character: ${characterDesc}` : "",
    propLock ? `${propLock}` : "",
    cleanScene ? `Scene action: ${cleanScene}` : "",
    "vertical 9:16 composition with 30% clean negative space at top and bottom for typography overlay",
    ANTI_SLOP_NEGATIVE_LOCK,
  ];
  return parts.filter(Boolean).join(". ");
}

export function loadFlowLedger(ledgerPath = path.resolve(process.cwd(), ".studio/flow-credits-ledger.json")) {
  const today = new Date().toISOString().slice(0, 10);
  const currentMonth = today.slice(0, 7);
  let data = null;
  try {
    if (fs.existsSync(ledgerPath)) {
      data = JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
    }
  } catch {}

  if (!data || data.month !== currentMonth) {
    data = {
      month: currentMonth,
      today,
      roundRobinIdx: 0,
      accounts: DEFAULT_FLOW_ACCOUNTS.map((a) => ({
        ...a,
        dailyUsed: 0,
        monthlyUsed: 0,
        imagesGenerated: 0,
        videosGenerated: 0,
        musicGenerated: 0,
      })),
      history: [],
    };
  } else if (data.today !== today) {
    data.today = today;
    for (const acc of data.accounts) {
      acc.dailyUsed = 0;
    }
  }
  return data;
}

export function saveFlowLedger(ledger, ledgerPath = path.resolve(process.cwd(), ".studio/flow-credits-ledger.json")) {
  fs.mkdirSync(path.dirname(ledgerPath), { recursive: true });
  fs.writeFileSync(ledgerPath, JSON.stringify(ledger, null, 2));
}

export function selectOptimalFlowAccount(ledger, taskType = "nano-pro-t2i") {
  const cost = FLOW_CREDIT_COSTS[taskType] ?? 0;
  const accounts = ledger.accounts || [];
  if (!accounts.length) throw new Error("Không có tài khoản Google Flow nào trong cấu hình.");

  if (cost === 0) {
    const idx = (ledger.roundRobinIdx || 0) % accounts.length;
    ledger.roundRobinIdx = idx + 1;
    return { account: accounts[idx], cost: 0, poolUsed: "free-zero-credit" };
  }

  const withDailyFree = accounts
    .filter((a) => (a.dailyFreeLimit - a.dailyUsed) >= cost)
    .sort((a, b) => (b.dailyFreeLimit - b.dailyUsed) - (a.dailyFreeLimit - a.dailyUsed));

  if (withDailyFree.length > 0) {
    return { account: withDailyFree[0], cost, poolUsed: "daily-free-50" };
  }

  const withMonthly = accounts
    .filter((a) => {
      const remDaily = Math.max(0, a.dailyFreeLimit - a.dailyUsed);
      const remMonthly = a.monthlyLimit - a.monthlyUsed;
      return (remDaily + remMonthly) >= cost;
    })
    .sort((a, b) => (b.monthlyLimit - b.monthlyUsed) - (a.monthlyLimit - a.monthlyUsed));

  if (withMonthly.length > 0) {
    return { account: withMonthly[0], cost, poolUsed: "monthly-1000-reserve" };
  }

  return { account: null, cost, poolUsed: "exhausted" };
}

export function recordFlowUsage(ledger, accountId, taskType, projectId = "unknown", meta = {}) {
  const cost = FLOW_CREDIT_COSTS[taskType] ?? 0;
  const acc = (ledger.accounts || []).find((a) => a.id === accountId);
  if (!acc) return ledger;

  if (cost > 0) {
    const remDaily = Math.max(0, acc.dailyFreeLimit - acc.dailyUsed);
    if (remDaily >= cost) {
      acc.dailyUsed += cost;
    } else {
      acc.dailyUsed = acc.dailyFreeLimit;
      acc.monthlyUsed += (cost - remDaily);
    }
  }

  if (taskType.startsWith("nano-pro")) acc.imagesGenerated = (acc.imagesGenerated || 0) + 1;
  else if (taskType.startsWith("veo") || taskType.startsWith("omni")) acc.videosGenerated = (acc.videosGenerated || 0) + 1;
  else if (taskType.startsWith("flow-music")) acc.musicGenerated = (acc.musicGenerated || 0) + 1;

  ledger.history = (ledger.history || []).slice(-199);
  ledger.history.push({
    ts: new Date().toISOString(),
    accountId,
    email: acc.email,
    taskType,
    cost,
    projectId,
    ...meta,
  });
  return ledger;
}

/**
 * Trích xuất mô tả hành động thị giác cụ thể của từng cảnh từ storyboard + script (Giải quyết Quyết định #2 của DSH)
 */
export function extractSceneVisualAction(sc = {}, scriptScene = {}, idx = 0) {
  if (sc?.art?.prompt && String(sc.art.prompt).trim()) {
    return String(sc.art.prompt).trim();
  }
  const caption = String(sc?.caption || sc?.title || scriptScene?.on_screen_text || "").trim();
  const linesArr = Array.isArray(sc?.lines)
    ? sc.lines.map((l) => (typeof l === "string" ? l : l?.text || "")).filter(Boolean)
    : Array.isArray(scriptScene?.lines)
      ? scriptScene.lines.map((l) => (typeof l === "string" ? l : l?.text || "")).filter(Boolean)
      : [];
  const vo = String(sc?.voiceover || sc?.text || scriptScene?.voiceover || scriptScene?.text || linesArr.join(" ")).trim();
  const combined = [caption, vo].filter(Boolean).join(" — ");
  return combined || `Scene ${idx + 1}`;
}

export function buildProjectFlowPlan(projectDir, kitId, storyboard = null, script = null, opts = {}) {
  const strat = KIT_FLOW_STRATEGY[kitId] || KIT_FLOW_STRATEGY["explainer"];
  const dirAbs = projectDir ? path.resolve(projectDir) : null;

  // Đọc data/character.json nếu có (đúng Spec §5.3), fallback về storyboard.character
  let charFileObj = null;
  if (dirAbs) {
    const charJsonPath = path.join(dirAbs, "data", "character.json");
    if (fs.existsSync(charJsonPath)) {
      try {
        charFileObj = JSON.parse(fs.readFileSync(charJsonPath, "utf8"));
      } catch {}
    }
  }

  const character = charFileObj || storyboard?.character || storyboard?.meta?.character || script?.character || null;
  const charDesc = character ? buildStrictCharacterWardrobeLock(character) : "";

  // Nếu dự án có thông tin nhân vật mà chưa có data/character.json thì ghi ra để giữ cố định 100% giữa các lần chạy
  if (dirAbs && character && !charFileObj) {
    try {
      const charJsonPath = path.join(dirAbs, "data", "character.json");
      fs.mkdirSync(path.dirname(charJsonPath), { recursive: true });
      fs.writeFileSync(charJsonPath, JSON.stringify(character, null, 2));
    } catch {}
  }

  const sbScenes = Array.isArray(storyboard?.scenes) ? storyboard.scenes : [];
  const scScenes = Array.isArray(script?.scenes) ? script.scenes : [];
  const scenes = sbScenes.length ? sbScenes : scScenes;

  const imageTasks = [];
  const videoTasks = [];

  if (strat.tier !== FLOW_TIERS.PURE_CODE_IDENTITY) {
    if (strat.useCharacterSheet && charDesc) {
      imageTasks.push({
        id: "character-sheet",
        type: "nano-pro-t2i",
        cost: 0,
        outputFile: "assets/illustrations/character.png",
        prompt: `${strat.styleLock}. Character turnaround reference sheet on clean solid warm cream paper background, three full-body views (front, three-quarter, side) of the exact same main character: ${charDesc}. Consistent clothing and proportions. ${ANTI_SLOP_NEGATIVE_LOCK}`,
      });
    }

    scenes.forEach((sc, idx) => {
      const scriptSc = scScenes[idx] || {};
      const scId = sc.id || scriptSc.id || `s0${idx + 1}`;
      const isHook = idx === 0;
      const isClimax = Boolean(sc.impressive) || idx === Math.max(1, scenes.length - 2);
      const shouldGenImg =
        strat.imageMode === "all-scenes-nano-pro-2k" ||
        (strat.imageMode === "key-scenes-nano-pro-2k" && (isHook || isClimax || idx === 1)) ||
        (strat.imageMode === "hook-and-twist-nano-pro" && (isHook || idx === scenes.length - 1));

      if (shouldGenImg) {
        const sceneActionText = extractSceneVisualAction(sc, scriptSc, idx);
        const imgFile = sc?.art?.file || `assets/illustrations/${scId}.png`;
        imageTasks.push({
          id: `img-${scId}`,
          sceneId: scId,
          sceneCaption: sc.caption || sc.title || "",
          sceneNarrative: sceneActionText,
          type: strat.useCharacterSheet && charDesc ? "nano-pro-i2i" : "nano-pro-t2i",
          refImage: strat.useCharacterSheet && charDesc ? "assets/illustrations/character.png" : null,
          cost: 0,
          outputFile: imgFile,
          prompt: compileFlowAssetPrompt(kitId, sceneActionText, charDesc, false, buildStrictHeroPropLock(kitId, storyboard?.title || script?.title || "", storyboard, script, sceneActionText)),
        });

        const allowClip =
          Boolean(sc?.motion?.clip) ||
          (strat.videoMode === "climax-only-veo-i2v" && isClimax && videoTasks.length < (strat.maxClips || 1)) ||
          (strat.videoMode === "hero-hook-veo-i2v" && isHook && videoTasks.length < (strat.maxClips || 1));

        if (allowClip && opts.enableVeoClips !== false) {
          const modelType = opts.preferLiteVeo ? "veo-lite-i2v" : "veo-fast-i2v";
          videoTasks.push({
            id: `clip-${scId}`,
            sceneId: scId,
            type: modelType,
            initialFrame: imgFile,
            durationSec: Math.min(8, Math.max(4, Math.floor((sc.duration || scriptSc.duration || 8) * 0.75) >= 6 ? 6 : 4)),
            cost: FLOW_CREDIT_COSTS[modelType],
            outputFile: sc?.motion?.clip || `assets/clips/${scId}.mp4`,
            prompt: compileFlowAssetPrompt(kitId, sceneActionText, charDesc, true, buildStrictHeroPropLock(kitId, storyboard?.title || script?.title || "", storyboard, script, sceneActionText)),
          });
        }
      }
    });
  }

  const totalCreditCost = videoTasks.reduce((sum, t) => sum + t.cost, 0);

  const plan = {
    kitId,
    tier: strat.tier,
    reason: strat.reason,
    styleLock: strat.styleLock || null,
    character: character || null,
    musicTask: {
      id: `bgm-${kitId}`,
      type: "flow-music-stem",
      cost: 0,
      cacheKey: `assets/music-cache/${kitId}-stem.wav`,
      prompt: strat.musicMood,
    },
    imageTasks,
    videoTasks,
    budget: {
      imageCount: imageTasks.length,
      videoCount: videoTasks.length,
      estimatedCredits: totalCreditCost,
      maxAllowedCredits: strat.maxCreditsPerProject ?? 40,
      withinBudget: totalCreditCost <= (strat.maxCreditsPerProject ?? 40),
    },
  };

  if (dirAbs) {
    const outPath = path.join(dirAbs, "data", "flow-plan.json");
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(plan, null, 2));
  }

  return plan;
}
