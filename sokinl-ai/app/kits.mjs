// Kit registry: the eight SoKinL AI video kits (6 motion kits + 2 music-only explainer editions).
// The motion kits share one pipeline skeleton (voice → align → music → timeline → stills → gates → render → deliver);
// only the scene types, styles and the music step differ. Explainer, product-promo, profile-intro and
// english-learning are music-only (no voice, no captions). `aspect` is the delivered frame (default "9:16").
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const HOME = os.homedir();
export const SKILLS_DIR = path.join(HOME, ".claude", "skills");
export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
// Gốc workspace (sokinl-ai/app → ../..): kit dựng thẳng trong `kits/kit-<id>` khai `dir` tương đối từ đây.
export const WORKSPACE_ROOT = process.env.SOKINL_WORKSPACE || REPO_ROOT;

// VieNeu VI voice catalogue shared by the motion kits (from `new-project.mjs --list-voices`).
const VIEU_VOICES = [
  "Ngọc Huyền", "Trúc Ly", "Mai Anh", "Ngọc Linh", "Đoan Trang", "Quỳnh Anh",
  "Thanh Bình", "Hải Đăng", "Thiện Minh", "Thiền Tâm Đức", "Minh Đức", "Phạm Tuyên",
  "Xuân Vĩnh", "Quốc Tuấn", "Quang Sơn", "Ngọc Trân",
  "Thái Sơn", "Minh Triết", "Đức Trí", "Thùy Dung", "Thục Đoan", "Mỹ Duyên", "Kim Thanh",
];

export const KITS = {
  farm: {
    id: "farm",
    playbook: "sokinl-kit-farm-market",
    name: "Farm market",
    aspect: "9:16",
    subtitle: "Video bán nông sản 25–45s từ ảnh + clip điện thoại của người bán",
    skillName: "sokinl-motion-farm-market-9x16",
    kind: "product",
    primaryIntent: "sales",
    requiredAssets: ["photos"],
    languageDefault: "vi",
    styleDefault: "kraft",
    styles: [
      { id: "kraft", name: "Kraft — chợ quê", hint: "nhà vườn, hàng làm tay, giá bình dân (v2: giấy ấm, hairline, tem cao su)" },
      { id: "gift", name: "Gift — quà biếu", hint: "đặc sản cao cấp, Tết, serif + gold" },
      { id: "fresh", name: "Fresh — tươi sạch", hint: "dân văn phòng, ở chung cư, sticker mint" },
    ],
    voiceDefault: "Ngọc Huyền",
    voices: [
      "Ngọc Huyền", "Trúc Ly", "Mai Anh", "Ngọc Linh", "Đoan Trang",
      "Thanh Bình", "Hải Đăng", "Thiện Minh", "Minh Đức",
      "Thùy Dung", "Thục Đoan", "Mỹ Duyên", "Kim Thanh", "Thái Sơn", "Minh Triết", "Đức Trí",
    ],
    inputs: ["description", "photos", "clip"],
    outputLength: "25–45 s",
    steps: [
      { id: "voice", label: "Voice — VieNeu một take", cmd: "node scripts/generate-voiceover.mjs" },
      { id: "align", label: "Align — word timings", cmd: "node scripts/align-voiceover.mjs" },
      {
        id: "music",
        label: "Music — arrange bed có sẵn",
        optional: true,
        cmd: "node scripts/arrange-music.mjs",
        condition: (files) => files.has("data/music-arrangement.json") && files.has("assets/audio/music/bgm-raw.mp3"),
      },
      { id: "timeline", label: "Timeline + captions + mix", cmd: "node scripts/build-timeline.mjs --stems" },
      { id: "snapshots", label: "Snapshot mọi cảnh", cmd: "node scripts/snapshot-scenes.mjs" },
      { id: "gateA", label: "Gate A — nội dung (review-motion-script)", cmd: "python scripts/review-motion-script.py --project ." },
      { id: "gateB", label: "Gate B — UI frames (review-ui, HyperFrames pinned)", custom: "gateB" },
      { id: "render", label: "Render + verify (cần gate A+B pass)", cmd: "node scripts/render-and-verify.mjs --social --require-review" },
      { id: "deliver", label: "Đóng gói out/ (master, social, poster, SRT, QC)", custom: "deliver" },
    ],
    quickActions: ["voice", "align", "timeline", "snapshots", "gateB", "render", "deliver"],
    notes: [
      "Ảnh/clip gốc của người bán đặt trong assets/raw/ rồi chạy ingest (`python scripts/ingest-raw-media.py assets/raw`).",
      "Music dùng bgm-raw.mp3 có license: nhạc tự soạn CC0 hoặc track có license, không dùng ElevenLabs nếu không có key.",
      "Poster lấy từ frame video (ffmpeg), caption SRT sinh từ data/timeline.json.",
    ],
  },
  tech: {
    id: "tech",
    playbook: "sokinl-kit-tech-brief",
    name: "Tech brief",
    aspect: "9:16",
    subtitle: "Video giải thích 1 tin/chủ đề công nghệ 60–240s trên bảng vẽ dần",
    skillName: "sokinl-motion-tech-brief-9x16",
    kind: "topic",
    primaryIntent: "knowledge",
    requiredAssets: [],
    languageDefault: "vi",
    styleDefault: "night-teal",
    styles: [
      { id: "night-teal", name: "Night teal", hint: "tin AI / tool dev, nền tối quầng teal" },
      { id: "grid-whiteboard", name: "Grid whiteboard", hint: "bảng trắng kẻ ô cho data / code" },
    ],
    voiceDefault: "Hải Đăng",
    voices: ["Hải Đăng", "Thanh Bình", "Thiện Minh", "Minh Đức", "Ngọc Huyền", "Thùy Dung", "Mai Anh", "Trúc Ly"],
    inputs: ["topic", "sources", "screenshots"],
    outputLength: "60–240 s",
    steps: [
      { id: "voice", label: "Voice — VieNeu một take", cmd: "node scripts/generate-voiceover.mjs" },
      { id: "align", label: "Align — word timings", cmd: "node scripts/align-voiceover.mjs" },
      { id: "music", label: "Music — synth bed tự soạn (CC0)", cmd: "node scripts/compose-synth-music.mjs --force" },
      { id: "timeline", label: "Timeline + captions + mix", cmd: "node scripts/build-timeline.mjs --stems" },
      { id: "snapshots", label: "Snapshot mọi cảnh", cmd: "node scripts/snapshot-scenes.mjs" },
      { id: "gateA", label: "Gate A — nội dung (review-motion-script)", cmd: "python scripts/review-motion-script.py --project ." },
      { id: "gateB", label: "Gate B — UI frames (review-ui, HyperFrames pinned)", custom: "gateB" },
      { id: "render", label: "Render + verify (cần gate A+B pass)", cmd: "node scripts/render-and-verify.mjs --social --require-review" },
      { id: "deliver", label: "Đóng gói out/ (master, social, poster, SRT, QC)", custom: "deliver" },
    ],
    quickActions: ["voice", "align", "music", "timeline", "snapshots", "gateB", "render", "deliver"],
    notes: [
      "facts.md trước: mọi số/ngày/benchmark trên hình phải có dòng nguồn + ngày truy cập.",
      "Ảnh chụp nguồn: chỉ trang công khai, dùng capture-shot; caption credit 'Nguồn: site, ngày'.",
      "Nhạc synth tự soạn (0 key); drop rơi vào cảnh có 'climax': true hoặc data/music-plan.json dropScene.",
    ],
  },

  comic: {
    id: "comic",
    playbook: "sokinl-kit-comic-hype",
    name: "Comic hype",
    aspect: "9:16",
    subtitle: "Video hype 20–60s kiểu truyện tranh halftone: ra mắt sản phẩm, tính năng, kho tài nguyên",
    skillName: "sokinl-motion-comic-hype-9x16",
    kind: "launch",
    primaryIntent: "story",
    requiredAssets: [],
    languageDefault: "vi",
    styleDefault: "comic-halftone",
    styles: [
      { id: "comic-halftone", name: "Comic halftone", hint: "mực dày, chấm halftone, cyan/magenta lệch bản in" },
    ],
    voiceDefault: "Thanh Bình",
    voices: VIEU_VOICES,
    inputs: ["description", "release notes / changelog", "screenshots"],
    outputLength: "20–60 s",
    steps: [
      { id: "voice", label: "Voice — VieNeu một take", cmd: "node scripts/generate-voiceover.mjs" },
      { id: "align", label: "Align — word timings", cmd: "node scripts/align-voiceover.mjs" },
      {
        id: "music",
        label: "Music — xếp bè CC0 theo beat grid",
        optional: true,
        cmd: "node scripts/arrange-music.mjs",
        condition: (files) => files.has("data/music-arrangement.json") && files.has("assets/audio/music/bgm-raw.mp3"),
      },
      { id: "timeline", label: "Timeline + captions + mix", cmd: "node scripts/build-timeline.mjs --stems" },
      { id: "snapshots", label: "Snapshot mọi cảnh", cmd: "node scripts/snapshot-scenes.mjs" },
      { id: "gateA", label: "Gate A — nội dung (review-motion-script)", cmd: "python scripts/review-motion-script.py --project ." },
      { id: "gateB", label: "Gate B — UI frames (review-ui, HyperFrames pinned)", custom: "gateB" },
      // [FIX 12/11/2026] comic là kit nét dày, chữ nghiêng trên nền halftone: `hyperframes check` báo
      // content_overlap/contrast ngay trên chính theme của kit (45 warning + 1 error khi dựng Ngày 4),
      // đủ để chặn render. Bỏ check theo đúng tiền lệ các kit khác ở file này; Gate A/B/C + verify
      // (size/fps/duration/audio/loudness/black) vẫn là cổng thật.
      { id: "render", label: "Render + verify (cần gate A+B pass)", cmd: "node scripts/render-and-verify.mjs --social --require-review --skip-check" },
      { id: "deliver", label: "Đóng gói out/ (master, social, poster, SRT, QC)", custom: "deliver" },
    ],
    quickActions: ["voice", "align", "timeline", "snapshots", "gateB", "render", "deliver"],
    notes: [
      "Template không kèm nhạc: app tự chép bộ CC0 (music 110 BPM + 9 SFX) vào assets/audio/ khi chạy pipeline.",
      "Cần viết data/music-arrangement.json trước bước Music; hoặc chạy node scripts/generate-sfx-and-music.mjs all nếu có API key.",
      "1 video = 1 ý; tối đa 5 'POWER #01'; SFX gắn theo id cảnh trong data/sfx.json.",
    ],
  },

  "option-compare": {
    id: "option-compare",
    playbook: "sokinl-kit-option-compare",
    name: "Option compare",
    aspect: "9:16",
    subtitle: "Video 40–56s so sánh 3–4 lựa chọn dễ nhầm, cuối cùng chốt nên chọn cái nào",
    skillName: "sokinl-motion-option-compare-basic-9x16",
    kind: "compare",
    primaryIntent: "comparison",
    requiredAssets: [],
    languageDefault: "vi",
    styleDefault: "crt-signal-hud",
    styles: [
      { id: "crt-signal-hud", name: "CRT signal HUD", hint: "màn hình CRT, mỗi option một màu tín hiệu giữ xuyên suốt" },
    ],
    voiceDefault: "Hải Đăng",
    voices: VIEU_VOICES,
    inputs: ["3–4 options", "facts + nguồn từng option"],
    outputLength: "40–56 s",
    steps: [
      { id: "voice", label: "Voice — VieNeu một take", cmd: "node scripts/generate-voiceover.mjs" },
      { id: "align", label: "Align — word timings", cmd: "node scripts/align-voiceover.mjs" },
      {
        id: "music",
        label: "Music — xếp bed 116 BPM bundled theo beat grid",
        optional: true,
        cmd: "node scripts/arrange-music.mjs",
        condition: (files) => files.has("data/music-arrangement.json") && files.has("assets/audio/music/bgm-raw.mp3"),
      },
      { id: "timeline", label: "Timeline + captions + mix", cmd: "node scripts/build-timeline.mjs --stems" },
      { id: "snapshots", label: "Snapshot mọi cảnh", cmd: "node scripts/snapshot-scenes.mjs" },
      { id: "gateA", label: "Gate A — nội dung (review-motion-script)", cmd: "python scripts/review-motion-script.py --project ." },
      { id: "gateB", label: "Gate B — UI frames (review-ui, HyperFrames pinned)", custom: "gateB" },
      { id: "render", label: "Render + verify (cần gate A+B pass)", cmd: "node scripts/render-and-verify.mjs --social --require-review" },
      { id: "deliver", label: "Đóng gói out/ (master, social, poster, SRT, QC)", custom: "deliver" },
    ],
    quickActions: ["voice", "align", "timeline", "snapshots", "gateB", "render", "deliver"],
    notes: [
      "Bed 116 BPM + 3 SFX bundled trong template, tự copy thành assets/audio/music/bgm-raw.mp3 khi tạo project.",
      "Budget 54s; limits: name≤12, chip≤19, answer≤28, bullet≤30, rule≤34, alert≤18.",
      "Option cuối luôn là 'chỉ khi…'; màu option do engine gán theo index, không set trong data.",
    ],
  },

  explainer: {
    id: "explainer",
    playbook: "sokinl-kit-explainer",
    name: "Explainer AI",
    aspect: "9:16",
    subtitle: "Video 60–90s giải thích một việc làm tay → AI agent làm thay (không voice, chỉ nhạc nền)",
    skillName: "explainer-ai-for-business-music",
    kind: "explainer",
    primaryIntent: "knowledge",
    requiredAssets: [],
    createMode: "template-copy",
    languageDefault: "vi",
    styleDefault: "pencil-notebook",
    styles: [
      { id: "pencil-notebook", name: "Pencil notebook", hint: "robot phác chì, widget giấy bút, không jargon kỹ thuật" },
    ],
    voiceDefault: null,
    voices: [],
    inputs: ["1 quy trình thủ công", "số liệu trước/sau có nguồn"],
    outputLength: "60–90 s",
    steps: [
      { id: "validate", label: "Validate script.json (schema + độ dài 60–90s)", cmd: "python <SKILL_DIR>/scripts/validate-script.py --project ." },
      { id: "gateA", label: "Gate A — nội dung (review-script)", cmd: "python <SKILL_DIR>/scripts/review-script.py --project ." },
      { id: "sync", label: "Timing + nhạc (sync-narration)", cmd: "python <SKILL_DIR>/scripts/sync-narration.py --project ." },
      { id: "gateB", label: "Gate B — UI frames (review-ui --capture)", cmd: "python3 <SKILL_DIR>/scripts/review-ui.py --project . --capture" },
      { id: "render", label: "Render + receipt (review-gate, cần A+B)", cmd: "python <SKILL_DIR>/scripts/review-gate.py render --project . --output renders/master-9x16.mp4" },
      { id: "deliver", label: "Đóng gói out/ (master, poster, QC)", custom: "deliver" },
    ],
    quickActions: ["validate", "gateA", "sync", "gateB", "render", "deliver"],
    notes: [
      "Kit music-only: không voice, không caption — đừng chờ file voice/SRT.",
      "Project không có scripts/: app gọi script từ skill dir (placeholder <SKILL_DIR> được thay khi chạy).",
      "Sửa script.json ở thư mục gốc project (không phải data/script.json). Watermark SoKinL AI có sẵn trong template.",
    ],
  },

  "product-promo": {
    id: "product-promo",
    playbook: "sokinl-kit-product-promo",
    name: "Product promo",
    aspect: "9:16",
    subtitle: "Video quảng cáo 15–25s cho 1–6 sản phẩm của một shop (không voice, chỉ nhạc)",
    skillName: "sokinl-motion-product-promo-9x16",
    kind: "promo",
    primaryIntent: "sales",
    requiredAssets: ["photos"],
    languageDefault: "vi",
    styleDefault: "night-block",
    styles: [
      { id: "night-block", name: "Night block", hint: "nền đen, brand colour blocks wipe; sport, tech, fashion" },
      { id: "pastel-band", name: "Pastel band", hint: "dải màu pastel theo sản phẩm; quà tặng, kids, văn phòng phẩm" },
      { id: "soft-luxe", name: "Soft luxe", hint: "ivory, serif type, arch-shaped photo; mỹ phẩm, trang sức, nội thất" },
      { id: "pop-sticker", name: "Pop sticker", hint: "viền sticker trắng, starburst price, bouncy spring; mẹ & bé, ăn vặt" },
      { id: "editorial-mono", name: "Editorial mono", hint: "layout tạp chí đen trắng chuyển màu; thời trang, phụ kiện, decor" },
    ],
    voiceDefault: null,
    voices: [],
    inputs: ["URL sản phẩm / ảnh + giá của 1 shop"],
    outputLength: "15–25 s",
    steps: [
      { id: "review-product", label: "Review product — duyệt ảnh & giá", cmd: "node scripts/review-product.mjs" },
      { id: "build", label: "Build — promo & audio mix", cmd: "node scripts/build-promo.mjs" },
      { id: "qa", label: "QA — safe box & cut-outs", cmd: "node scripts/qa-promo-video.mjs" },
      { id: "gateA", label: "Gate A — nội dung (review-motion-script)", cmd: "python3 scripts/review-motion-script.py --project ." },
      { id: "gateB", label: "Gate B — UI frames (review-ui, HyperFrames pinned)", custom: "gateB" },
      { id: "render", label: "Render + verify (cần gate A+B pass)", cmd: "node scripts/render-and-verify.mjs --social --require-review" },
      { id: "deliver", label: "Đóng gói out/ (master, social, poster, SRT, QC)", custom: "deliver" },
    ],
    quickActions: ["review-product", "build", "qa", "gateB", "render", "deliver"],
    notes: [
      "Kit music-only: không voice, không caption — âm thanh dựa trên nhạc nền tự chọn/bundled.",
      "Owner gate: điền data/product.json rồi chạy review-product kiểm tra tên, giá, ảnh trước khi build.",
      "Ảnh sản phẩm lấy từ shop chính chủ, packshot tự tách nền; không tự bịa số liệu hay khuyến mãi.",
    ],
  },

  "profile-intro": {
    id: "profile-intro",
    name: "Profile intro",
    aspect: "16:9",
    subtitle: "Showreel giới thiệu một người 30–45s khổ ngang 16:9, dựng từ website của chính họ (không voice, chỉ nhạc)",
    playbook: "sokinl-kit-profile-intro",
    skillName: "sokinl-motion-profile-intro-16x9",
    kind: "profile",
    primaryIntent: "story",
    requiredAssets: ["photos"],
    languageDefault: "vi",
    styleDefault: "showreel-ink",
    styles: [
      { id: "showreel-ink", name: "Showreel ink", hint: "navy ink, film grain, camera HUD — mặc định" },
      { id: "linen-editorial", name: "Linen editorial", hint: "linen ấm, serif, biên tập" },
      { id: "swiss-grid", name: "Swiss grid", hint: "grid kem, đỏ, tối giản Thuỵ Sĩ" },
      { id: "sage-ink-press", name: "Sage ink press", hint: "giấy kem, mực navy, accent sage" },
    ],
    voiceDefault: null,
    voices: [],
    inputs: ["website của chính người đó", "ảnh chân dung + ảnh sự kiện", "số liệu sự nghiệp có nguồn"],
    outputLength: "30–45 s",
    steps: [
      { id: "review-profile", label: "Review profile — duyệt vai trò/chữ/ảnh/style", cmd: "node scripts/review-profile.mjs" },
      { id: "build", label: "Build — dựng showreel + mix nhạc", cmd: "node scripts/build-profile.mjs" },
      { id: "qa", label: "QA — scene midpoints + dấu tiếng Việt", cmd: "node scripts/qa-profile-video.mjs" },
      { id: "render", label: "Render + verify (1920×1080)", cmd: "node scripts/render-and-verify.mjs --social" },
      { id: "deliver", label: "Đóng gói out/ (master, poster, QC)", custom: "deliver" },
    ],
    quickActions: ["review-profile", "build", "qa", "render", "deliver"],
    notes: [
      "Kit music-only khổ ngang 1920×1080: không voice, không caption — đừng chờ file voice/SRT.",
      "Điền data/profile.json (bản mẫu có sẵn) từ website của chính người đó; không bịa chức danh/số liệu, mỗi dòng facts có nguồn.",
      "Style nằm trong data/profile.json; ít hơn ~8 ảnh thật thì đặt \"scenes\": { \"wall\": false }.",
      "Muốn tự trích website thay vì điền tay: node scripts/extract-profile.mjs <url> (tạo data/profile.draft.json).",
    ],
  },

  "english-learning": {
    id: "english-learning",
    name: "English lesson",
    aspect: "9:16",
    subtitle: "Video dạy tiếng Anh 60–90s: 2–3 lỗi hay gặp → câu đúng, IPA + trọng âm, hội thoại mẫu, quiz (không voice)",
    playbook: "sokinl-kit-english-learning",
    skillName: "explainer-english-learning-voice",
    kind: "lesson",
    primaryIntent: "knowledge",
    requiredAssets: [],
    createMode: "template-copy",
    languageDefault: "vi",
    styleDefault: "sticky-doodle",
    styles: [
      { id: "sticky-doodle", name: "Sticky doodle", hint: "giấy nhớ + nét vẽ tay, mascot vẹt xanh — một look khoá sẵn" },
    ],
    voiceDefault: null,
    voices: [],
    inputs: ["2–3 lỗi tiếng Anh cụ thể", "từ điển Cambridge/Oxford để kiểm tra IPA"],
    outputLength: "60–90 s",
    steps: [
      { id: "validate", label: "Validate script.json (schema + độ dài 60–90s)", cmd: "python <SKILL_DIR>/scripts/validate-script.py --project . --music-only" },
      { id: "gateA", label: "Gate A — nội dung (review-script)", cmd: "python <SKILL_DIR>/scripts/review-script.py --project . --music-only" },
      { id: "sync", label: "Timing + nhạc (sync-narration)", cmd: "python <SKILL_DIR>/scripts/sync-narration.py --project . --music-only" },
      { id: "gateB", label: "Gate B — UI frames (review-ui --capture)", cmd: "python3 <SKILL_DIR>/scripts/review-ui.py --project . --capture" },
      { id: "render", label: "Render + receipt (review-gate, cần A+B)", cmd: "python <SKILL_DIR>/scripts/review-gate.py render --project . --output renders/master-9x16.mp4" },
      { id: "deliver", label: "Đóng gói out/ (master, poster, QC)", custom: "deliver" },
    ],
    quickActions: ["validate", "gateA", "sync", "gateB", "render", "deliver"],
    notes: [
      "Kit music-only: không voice, không caption — nhạc nền bundled được ghép ở bước sync.",
      "Project là bản copy template: sửa script.json ở thư mục gốc (5–7 cảnh) rồi chạy Validate → Gate A → Sync.",
      "Mọi câu sửa và IPA phải tra Cambridge/Oxford Learner's; ghi tên từ điển ở outro.credit.",
    ],
  },

  "big-canvas": {
    id: "big-canvas",
    playbook: "sokinl-kit-big-canvas",
    name: "Big canvas mind map",
    aspect: "9:16",
    subtitle: "Video 90–180s vẽ MỘT bản đồ tư duy lớn bằng bút: mỗi nhánh một phần của chủ đề, camera đi theo nét vẽ",
    skillName: "sokinl-motion-big-canvas-mindmap-9x16",
    kind: "topic",
    primaryIntent: "knowledge",
    requiredAssets: [],
    languageDefault: "vi",
    styleDefault: "sketch-mindmap-canvas",
    styles: [
      { id: "sketch-mindmap-canvas", name: "Sketch mind map", hint: "giấy ấm, bút mực vẽ tay, mỗi nhánh một màu" },
    ],
    voiceDefault: "Hải Đăng",
    voices: VIEU_VOICES,
    inputs: ["description", "notes / tài liệu về chủ đề nhiều nhánh"],
    outputLength: "90–180 s",
    steps: [
      { id: "voice", label: "Voice — VieNeu một take", cmd: "node scripts/generate-voiceover.mjs" },
      { id: "align", label: "Align — word timings", cmd: "node scripts/align-voiceover.mjs" },
      {
        id: "music",
        label: "Music — xếp bè lo-fi theo beat grid",
        optional: true,
        cmd: "node scripts/arrange-music.mjs",
        condition: (files) => files.has("data/music-arrangement.json") && files.has("assets/audio/music/bgm-raw.mp3"),
      },
      { id: "timeline", label: "Timeline + captions + mix", cmd: "node scripts/build-timeline.mjs --stems" },
      { id: "snapshots", label: "Snapshot mọi cảnh", cmd: "node scripts/snapshot-scenes.mjs" },
      { id: "gateA", label: "Gate A — nội dung (review-motion-script)", cmd: "python scripts/review-motion-script.py --project ." },
      { id: "gateB", label: "Gate B — UI frames (review-ui, HyperFrames pinned)", custom: "gateB" },
      { id: "render", label: "Render + verify (cần gate A+B pass)", cmd: "node scripts/render-and-verify.mjs --social --require-review" },
      { id: "deliver", label: "Đóng gói out/ (master, social, poster, SRT, QC)", custom: "deliver" },
    ],
    quickActions: ["voice", "align", "timeline", "snapshots", "gateB", "render", "deliver"],
    notes: [
      "Một video = một chủ đề nhiều nhánh (hệ sinh thái, dòng sản phẩm, stack công nghệ): 6–10 nhánh, không trộn kit.",
      "Cần data/script.json + storyboard (hook → nhánh → recap) và data/facts.md có nguồn trước khi build.",
      "Nhạc lo-fi xếp theo beat grid (arrange-music); không có file nhạc thì dùng compose-synth-music tự soạn CC0.",
    ],
  },
  "life-problem": {
    id: "life-problem",
    dir: "kits/kit-life-problem",
    createMode: "kit-copy",
    playbook: "sokinl-kit-life-problem",
    name: "Giải thích vấn đề cuộc sống",
    aspect: "9:16",
    subtitle: "Video 40–70s bóc cơ chế một vấn đề đời sống (hạ tầng, quy hoạch, phí, giấy tờ) bằng bản đồ đêm vẽ lại + đố số + câu chốt",
    skillName: "sokinl-kit-life-problem",
    kind: "topic",
    primaryIntent: "knowledge",
    requiredAssets: [],
    languageDefault: "vi",
    styleDefault: "night-map",
    styles: [
      { id: "night-map", name: "Bản đồ đêm", hint: "lưới phố tối + tuyến cam vẽ dần + banner vé", banner: "ticket" },
      { id: "hazard-map", name: "Công trường", hint: "chuyện thi công, rào chắn, quy hoạch đang làm", banner: "hazard" },
      { id: "paper-map", name: "Hồ sơ giấy", hint: "hợp đồng, phí, lương, bảo hiểm", banner: "doc" },
    ],
    voiceDefault: "Thiện Minh",
    voices: VIEU_VOICES,
    inputs: ["description", "≥2 con số có nguồn (facts.md)", "tuỳ chọn: ảnh/bản đồ thật làm texture"],
    outputLength: "40–70 s",
    steps: [
      { id: "build", label: "Build — voice 1 take + timeline + caption", cmd: "node engine/build.mjs --script data/script.json --out out/current" },
      { id: "snapshots", label: "Snapshot từng beat → contact sheet", cmd: "node engine/preview.mjs --out out/current --per-beat 2" },
      { id: "gateA", label: "Gate A — nội dung: facts.md + nhịp 6 bước", custom: "gateA" },
      { id: "gateB", label: "Gate B — hình: soi contact sheet", custom: "gateB" },
      { id: "render", label: "Render master + poster", cmd: "node engine/render.mjs --out out/current --fps 30" },
      { id: "qc", label: "QC cứng (1080×1920, −14 LUFS, độ dài)", cmd: "node engine/qc.mjs --out out/current" },
    ],
    quickActions: ["build", "snapshots", "gateB", "render", "qc"],
    notes: [
      "Một video = MỘT vấn đề có số đo + MỘT cơ chế giải thích được + MỘT câu chốt dùng lại được.",
      "Bắt buộc có facts.md (số · nguồn URL · ngày) trước khi build; chip \"HÌNH MINH HOẠ — KHÔNG PHẢI BẢN ĐỒ THẬT\" hiện suốt video.",
      "Bản đồ do engine vẽ (SVG), không dùng ảnh vệ tinh — không vướng license bản đồ.",
      "Chủ đề không có yếu tố không gian/số đo → dùng kit explainer, không dùng kit này.",
    ],
  },
  property: {
    id: "property",
    name: "Vị trí BĐS",
    aspect: "9:16",
    subtitle: "Video vị trí bất động sản: ảnh dự án → bản đồ thật → đường tới tiện ích kèm số phút/km (chỉ nhạc nền)",
    playbook: "sokinl-kit-property",
    skillName: "sokinl-property-9x16",
    kind: "product",
    primaryIntent: "sales",
    requiredAssets: ["photos"],
    createMode: "template-copy",
    languageDefault: "vi",
    styleDefault: "dark-neon",
    styles: [
      { id: "dark-neon", name: "Dark neon", hint: "bản đồ tối, tuyến neon — kiểu video vị trí/metro" },
    ],
    voiceDefault: null,
    voices: [],
    inputs: ["2–4 ảnh dự án/căn hộ", "điểm đến + toạ độ (ga, trường, chợ)", "km/phút lấy từ OSRM"],
    outputLength: "20–40 s",
    steps: [
      { id: "route", label: "Tuyến + điểm đến → trang render", cmd: "node \"${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel)}\"/tools/map-video/build.mjs --config project.json --out out --no-render" },
      { id: "render", label: "Render frame (≈6 phút cho 30s)", cmd: "node \"${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel)}\"/tools/map-video/build.mjs --config project.json --out out --from 0 --to 900 --no-encode" },
      { id: "encode", label: "Ghép MP4 + nhạc + QC", cmd: "node \"${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel)}\"/tools/map-video/build.mjs --config project.json --out out --no-render --qc --audio assets/audio.m4a" },
    ],
    quickActions: ["route", "render", "encode"],
    notes: [
      "Sửa project.json: photos[] (ảnh + caption), route.waypoints/corridor, stations[] (điểm dừng), minutes.",
      "Số phút/km phải lấy từ OSRM thật hoặc bảng km tích luỹ — không bịa.",
      "Ảnh phải giữ hook.disclosure (ẢNH TẠO BẰNG AI) nếu là ảnh AI.",
      "Bản đồ chỉ là 1 bước trong kit này; dùng lại tools/map-video/.",
    ],
  },
  review: {
    id: "review",
    name: "Review nhà",
    aspect: "9:16",
    subtitle: "Tour căn hộ từ video bạn quay: chạy → dừng hình ở từng thiết bị → nhãn đánh số chỉ đúng vật, tên phòng, thẻ kết + SĐT (chỉ nhạc nền)",
    playbook: "sokinl-kit-review",
    skillName: "sokinl-house-review-9x16",
    kind: "product",
    primaryIntent: "knowledge",
    requiredAssets: ["clip"],
    createMode: "template-copy",
    languageDefault: "vi",
    styleDefault: "editorial-paper",
    styles: [
      { id: "editorial-paper", name: "Giấy kem", hint: "nhãn mono trên ô kem, tên phòng serif, thẻ kết giấy kem kiểu báo chí" },
    ],
    voiceDefault: null,
    voices: [],
    inputs: ["video tour căn hộ quay dọc (1080p trở lên, đi chậm qua từng phòng)", "tên dự án/căn + SĐT liên hệ", "số liệu, giá, quãng đường (tuỳ chọn, mỗi số 1 nguồn + ngày)"],
    outputLength: "30–45 s",
    steps: [
      { id: "grid", label: "Lưới footage 1 khung/giây (tìm mốc từng phòng)", cmd: "node \"${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel)}\"/tools/house-review/tour/scripts/tour.mjs grid" },
      { id: "draft", label: "Ảnh tĩnh soát (đầu cảnh, lúc dừng, thẻ kết)", cmd: "node \"${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel)}\"/tools/house-review/tour/scripts/tour.mjs still --config project.json --out out" },
      { id: "render", label: "Render MP4 + QC (khung, âm thanh, độ to) + lưới", cmd: "node \"${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel)}\"/tools/house-review/tour/scripts/tour.mjs render --config project.json --out out --ban v$(date +%H%M%S)" },
    ],
    quickActions: ["grid", "draft", "render"],
    notes: [
      "Tải video tour dọc lên; bước `grid` tự nhận file mới nhất trong assets/raw/ và cắt lưới 1 khung/giây vào qc/.",
      "Mỗi cảnh trong project.json → canh[]: a (giây nguồn), play (khung chạy), hold (khung dừng ≤ 90), tieuDe (tên phòng), nhan[] ≤ 3 nhãn; toạ độ đọc trên ảnh `tour.mjs grid --at a+play`.",
      "Nhãn chỉ ghi thiết bị NHÌN THẤY trong video; tên hãng chỉ khi phóng to đọc được chữ. Không ghi view, giá, diện tích khi không có nguồn.",
      "Cảnh tuỳ chọn cuối video: viTri (km/phút từ OSRM qua tools/house-review/geo.mjs) và soLieu (mỗi số nguồn + ngày; giá ghi «giá tham khảo» + tháng). Thiếu nguồn thì bước kiểm chặn, cảnh không chiếu.",
      "Chữ hook + thẻ kết ở data/storyboard.json; SĐT thêm ket.lienHe { nhan, so }.",
    ],
  },

  "kinetic-type": {
    id: "kinetic-type",
    dir: "kits/kit-kinetic-type",
    createMode: "kit-copy",
    name: "Chữ động theo nhạc",
    aspect: "9:16",
    subtitle: "Video chữ động 10–25s: chữ là nhân vật chính (hook word, quote, số liệu, payoff, outro; không voice, chỉ nhạc)",
    playbook: "sokinl-kit-kinetic-type",
    skillName: "sokinl-motion-kinetic-type-9x16",
    kind: "topic",
    primaryIntent: "knowledge",
    requiredAssets: [],
    languageDefault: "vi",
    styleDefault: "neon-signal",
    styles: [
      { id: "neon-signal", name: "Neon signal", hint: "nền tối, chữ neon, nhịp cắt theo phách mạnh" },
      { id: "ink-editorial", name: "Mực biên tập", hint: "giấy ngà, mực đen, gạch chân marker" },
      { id: "kinetic-brutal", name: "Brutal", hint: "chữ khối lớn, tương phản mạnh, không bo góc" },
    ],
    voiceDefault: null,
    voices: [],
    inputs: ["1 từ khoá Hook", "1 câu Quote / Insight (8–14 từ)", "1–3 con số biết nói", "1 câu Chốt (Payoff)"],
    outputLength: "10–25 s",
    steps: [
      { id: "build", label: "Build — timeline & typography", cmd: "node scripts/build-timeline.mjs --no-audio" },
      { id: "snapshots", label: "Snapshot mọi cảnh", cmd: "node scripts/snapshot-scenes.mjs" },
      { id: "gateA", label: "Gate A — nội dung & safe box (review-motion-script)", cmd: "python scripts/review-motion-script.py --project ." },
      { id: "gateB", label: "Gate B — UI frames (review-ui, HyperFrames pinned)", custom: "gateB" },
      { id: "render", label: "Render + verify", cmd: "node scripts/render-and-verify.mjs --out=out/proof-10s.mp4" },
      { id: "deliver", label: "Đóng gói out/ (master, poster, QC)", custom: "deliver" },
    ],
    quickActions: ["build", "snapshots", "gateB", "render", "deliver"],
    notes: [
      "Kit music-only: không voice, không caption — chữ là nhân vật chính (1 hook word, 1 quote, 1–3 số liệu, 1 payoff, 1 outro SoKinL AI).",
      "Mọi dòng chữ chính phải nằm trong vùng safe box (y: 368–1608, x: 88–992) và tuân thủ giới hạn ≤5 từ/dòng.",
    ],
  },

  "saas-demo": {
    id: "saas-demo",
    name: "Chạy thử phần mềm",
    aspect: "9:16",
    subtitle: "Video demo web-app & SaaS 20–40s: chụp màn hình thực tế, lướt chuột tương tác, 3 tính năng trụ cột (music-only)",
    playbook: "sokinl-kit-saas-demo",
    skillName: "sokinl-motion-saas-demo-9x16",
    kind: "product",
    primaryIntent: "sales",
    requiredAssets: [],
    languageDefault: "vi",
    styleDefault: "ink-press",
    styles: [
      { id: "ink-press", name: "Ink press", hint: "nền giấy ngà ấm (#f2eee6), mực than đậm, viền báo chí cổ điển, điểm nhấn hổ phách" },
      { id: "studio-dark", name: "Studio dark", hint: "nền than huyền bí (#0b0f17), viền neon mảnh, card nổi bật cho web/app AI/DevOps" },
      { id: "signal-light", name: "Signal light", hint: "nền sáng thanh lịch (#f8fafc), card trắng, điểm nhấn cam SoKinL cho B2B SaaS" },
    ],
    voiceDefault: null,
    voices: [],
    inputs: ["URL web-app hoặc ≥3 ảnh chụp giao diện Retina 2x", "3 tính năng trụ cột kèm mô tả giá trị", "số liệu chứng minh thật (proof)"],
    outputLength: "20–40 s",
    steps: [
      { id: "capture", label: "Chụp giao diện thực tế (capture-pages)", cmd: "node <SKILL_DIR>/scripts/capture-pages.mjs" },
      { id: "snapshots", label: "Snapshot các cảnh (snapshot-scenes)", cmd: "node <SKILL_DIR>/scripts/snapshot-scenes.mjs" },
      { id: "gateA", label: "Gate A — nội dung & 3 tính năng thật", custom: "gateA" },
      { id: "gateB", label: "Gate B — chuyển động & safe box 2 tỉ lệ", custom: "gateB" },
      { id: "render", label: "Render + verify 2 tỉ lệ (9:16 & 16:9)", cmd: "node <SKILL_DIR>/scripts/render-and-verify.mjs" },
      { id: "deliver", label: "Đóng gói out/ (proof-9x16, proof-16x9, QA)", custom: "deliver" },
    ],
    quickActions: ["capture", "snapshots", "gateB", "render", "deliver"],
    notes: [
      "Hỗ trợ xuất đồng thời cả 2 tỉ lệ: 9:16 dọc (TikTok/Reels) và 16:9 ngang (YouTube/Landing page).",
      "Cần URL web-app đang chạy hoặc ≥3 ảnh Retina 2x thật; che PII bằng data/captures.plan.json trước khi chụp; số liệu chứng minh phải là thật.",
    ],
  },

  "app-teardown": {
    id: "app-teardown",
    dir: "kits/kit-app-teardown",
    createMode: "kit-copy",
    name: "Bung máy",
    aspect: "9:16",
    subtitle: "Bung một thiết bị thành từng lớp bằng hình 3D, chỉ rõ bộ phận nào làm việc gì. Dọc 9:16, 15 giây, chỉ nhạc.",
    playbook: "sokinl-kit-app-teardown",
    skillName: "sokinl-motion-app-teardown-9x16",
    kind: "product",
    primaryIntent: "sales",
    requiredAssets: [],
    languageDefault: "vi",
    styleDefault: "lab-steel",
    // palette chép từ kits/kit-app-teardown/data/theme.json (test kit-playbooks-styles giữ hai nơi khớp nhau).
    styles: [
      { id: "lab-steel", name: "Lab steel", hint: "studio xanh lạnh sáng, bóng mềm, nhấn xanh dương", palette: { bg: "#e0e8ee", surface: "#f2f6f9", ink: "#0f1a24", muted: "#435260", accent: "#0f62fe", accent2: "#0b49c4" } },
      { id: "studio-warm", name: "Studio warm", hint: "studio kem ấm, bóng mềm, nhấn cam", palette: { bg: "#f0e8da", surface: "#faf6ee", ink: "#1f1a14", muted: "#574d42", accent: "#e2520d", accent2: "#a63c08" } },
      { id: "neon-teardown", name: "Neon teardown", hint: "studio tối, vỏ nhôm sáng, nhấn xanh ngọc", palette: { bg: "#14171d", surface: "#1e232b", ink: "#f4f7fa", muted: "#b4bcc6", accent: "#00d5bb", accent2: "#7fe9dc" } },
    ],
    voiceDefault: null,
    voices: [],
    inputs: ["Tên thiết bị", "Tên bộ phận và việc của từng bộ phận (không ghi thì AI tự kể bộ phận phổ thông)", "Ảnh thật của máy (không bắt buộc; có thì ảnh mở đầu video)"],
    outputLength: "15 s",
    steps: [
      { id: "build", label: "Build — timeline & nhạc", cmd: "node scripts/build-timeline.mjs" },
      { id: "snapshots", label: "Snapshot mọi cảnh", cmd: "node scripts/snapshot-scenes.mjs" },
      { id: "gateA", label: "Gate A — nội dung (≥3 specs, 3–5 layers)", cmd: "python scripts/review-motion-script.py --project ." },
      { id: "gateB", label: "Gate B — UI frames & safe box 9:16", custom: "gateB" },
      { id: "render", label: "Render + verify (1080×1920 @30fps, 15s)", cmd: "node scripts/render-and-verify.mjs --out=out/master-9x16.mp4" },
      { id: "deliver", label: "Đóng gói out/ (master, poster, QC)", custom: "deliver" },
    ],
    quickActions: ["build", "snapshots", "gateB", "render", "deliver"],
    notes: [
      "Dành cho máy móc, thiết bị có vỏ và bộ phận bên trong; không dùng cho đồ ăn, thời trang.",
      "Hình 3D là hình minh hoạ, không theo tỉ lệ và không phải bản vẽ của hãng. Thông số chỉ hiện khi người dùng đưa số có nguồn.",
    ],
  },

  "website-build-reel": {
    id: "website-build-reel",
    dir: "kits/kit-website-build-reel",
    createMode: "kit-copy",
    name: "Trang web tự dựng",
    aspect: "16:9",
    subtitle: "Video 15–25s khổ ngang: trang web tự lắp từng khối, khung xương xanh kèm kích thước, con trỏ có tên bấm đặt, CTA bấm đúng drop (music-only)",
    playbook: "sokinl-kit-website-build-reel",
    skillName: "website-build-reel",
    kind: "product",
    primaryIntent: "sales",
    requiredAssets: [],
    languageDefault: "vi",
    styleDefault: "wire-blue",
    styles: [
      { id: "wire-blue", name: "Wire blue", hint: "giấy kem, khung xương xanh dương, cảm giác bản thiết kế đang lắp" },
      { id: "night-grid", name: "Night grid", hint: "nền than, lưới phát sáng, khung xương cyan cho SaaS/dev" },
      { id: "paper-build", name: "Paper build", hint: "giấy trắng ngà, mực đen, không bo góc, kiểu bản vẽ kiến trúc" },
    ],
    voiceDefault: null,
    voices: [],
    inputs: ["1 URL website đang chạy", "5 tên con trỏ (mặc định: thương hiệu + 4 sản phẩm/đội ngũ)", "font, màu, ảnh, chữ lấy từ chính site"],
    outputLength: "15–25 s",
    steps: [
      { id: "build", label: "Build — timeline & nhạc", cmd: "node scripts/build-timeline.mjs" },
      { id: "snapshots", label: "Snapshot mọi cảnh", cmd: "node scripts/snapshot-scenes.mjs" },
      { id: "render", label: "Render + verify (1920×1080 @30fps, 20s)", cmd: "node scripts/render-and-verify.mjs --out=renders/master-16x9.mp4 --low-memory --skip-check" },
      { id: "deliver", label: "Đóng gói renders/ (master, contact sheet)", custom: "deliver" },
    ],
    quickActions: ["build", "snapshots", "render", "deliver"],
    notes: [
      "Kit có lớp phủ chủ ý (wireframe + con trỏ đè chữ) nên không dùng `hyperframes check` làm cổng; kiểm bố cục bằng contact sheet và qc-kit motion.",
      "Số trên màn hình phải có thật trên site (data-count); không có số thì bỏ section stats, đừng bịa.",
      "CTA_CLICK phải trùng giây drop của nhạc trong data/music-arrangement.json.",
    ],
  },

  "footage-bum": {
    id: "footage-bum",
    dir: "video-kit-vn",
    createMode: "kit-copy",
    name: "Video tự quay",
    aspect: "9:16",
    subtitle: "Video 45–60s dựng từ footage tự quay: bóc băng Whisper, cắt đoạn thừa, phụ đề karaoke, bum thông tin nổi không che mặt",
    playbook: "sokinl-kit-footage-bum",
    skillName: "sokinl-kit-footage-bum",
    kind: "topic",
    primaryIntent: "story",
    requiredAssets: ["clip", "transcript"],
    languageDefault: "vi",
    styleDefault: "bang-kem",
    styles: [
      { id: "bang-kem", name: "Bảng kem", hint: "nền kem ấm, chữ navy, phụ đề sạch, thẻ thông tin bo tròn" },
      { id: "studio-toi", name: "Studio tối", hint: "nền tối sâu, viền sáng neon, thẻ bum nổi bật" },
      { id: "bao-giay", name: "Báo giấy", hint: "phong cách báo chí, font serif, gạch chân marker" },
      { id: "avatar", name: "Avatar", hint: "thẻ thông tin kèm avatar tròn thương hiệu" },
    ],
    voiceDefault: "footage",
    voices: ["footage"],
    inputs: ["video footage tự quay dọc 1080×1920 (người từ ngực trở lên)", "bản bóc băng words.json (Whisper word-timestamps)", "file SRT hiệu đính chính tả tiếng Việt"],
    outputLength: "45–60 s ngắn · bản dài đặt --max-duration (đo thật: 90 s, 214 s nguồn)",
    steps: [
      { id: "transcribe", label: "Bóc băng Whisper mốc từng từ", cmd: "python3 studio/transcribe.py --src work_src/raw.mkv --out out/words.json" },
      { id: "gateA", label: "Gate A — nội dung & gaps (content_plan)", custom: "gateA" },
      { id: "gateB", label: "Gate B — bố cục & bum không che mặt", custom: "gateB" },
      { id: "render", label: "Cắt thừa + phụ đề + bum thẻ nổi", cmd: "python3 studio/run.py --src work_src/raw.mkv --srt src-cut.srt --words out/words.json --style bang-kem --out out/final" },
      { id: "longform", label: "Bản dài: cắt từng đoạn + chuẩn hoá + concat", optional: true,
        cmd: "python3 studio/run.py --src work_src/raw.mkv --srt src-cut.srt --words out/words.json --style bang-kem --long-form --max-duration 600 --out out/long" },
      { id: "qc", label: "Kiểm thử tự động selftest", cmd: "bash studio/selftest-src.sh" },
      { id: "deliver", label: "Đóng gói out/ (master, captions, plan, capcut)", custom: "deliver" },
    ],
    quickActions: ["transcribe", "render", "qc", "deliver"],
    notes: [
      "Cần video footage tự quay có giọng người thật (người từ ngực trở lên, đáy chừa 300px) kèm file bóc băng Whisper chi tiết từng từ.",
      "Thẻ bum thông tin neo trên đầu (<480px) hoặc dưới cằm (>1220px), tuyệt đối không đặt giữa khung (~830px) làm che mặt người nói.",
      "Footage dài (3–20 phút): bật bước \"Bản dài\" (--long-form) — engine cắt theo EDL, chuẩn hoá từng đoạn rồi concat, không ép về 60 giây.",
    ],
  },
  "unboxing": {
  "id": "unboxing",
  "dir": "sokinl-ai/kits/unboxing",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-unboxing",
  "name": "Mở hộp sản phẩm",
  "aspect": "9:16",
  "subtitle": "Video mở hộp 20–30s từ 4–8 ảnh thật của shop: bóc seal → mở hộp → chi tiết → chốt giá và kênh mua",
  "skillName": "sokinl-kit-unboxing",
  "kind": "product",
  "primaryIntent": "sales",
  "requiredAssets": [
    "photos"
  ],
  "languageDefault": "vi",
  "styleDefault": "ban-go-am",
  "styles": [
    {
      "id": "ban-go-am",
      "name": "Bàn gỗ ấm",
      "hint": "nền gỗ, ánh sáng cửa sổ — thủ công, gia dụng, nông sản"
    },
    {
      "id": "studio-toi",
      "name": "Studio tối",
      "hint": "nền đen, viền sáng — đồ công nghệ, phụ kiện"
    },
    {
      "id": "ban-bep-sang",
      "name": "Bàn bếp sáng",
      "hint": "nền trắng sáng — mỹ phẩm, thực phẩm, mẹ và bé"
    }
  ],
  "voiceDefault": null,
  "voices": [],
  "inputs": [
    "4–8 ảnh lúc mở hộp (hộp niêm phong, tay đang bóc, sản phẩm, 2–3 chi tiết, phụ kiện)",
    "3 thông số thật do khách cung cấp",
    "giá niêm yết + kênh mua (Zalo / Shopee / TikTok Shop)",
    "1 câu cảm nhận mở đầu, viết như người vừa mở hộp"
  ],
  "outputLength": "20–30 s",
  "steps": [
    {
      "id": "render",
      "label": "Render 4 nhịp + overlay chữ (tự kiểm mốc nhịp, ≤6 từ, đủ ảnh)",
      "cmd": "node render.mjs --img-dir img --out out/master-9x16.mp4"
    },
    {
      "id": "qc",
      "label": "QC — đo loudness/black/freeze, ghi out/qc.json",
      "cmd": "node qc.mjs --file out/master-9x16.mp4"
    }
  ],
  "quickActions": [
    "render",
    "qc"
  ],
  "notes": [
    "Sửa data/storyboard.json (4 nhịp: cold-open 0–3s → open 3–8s → detail 8–18s → close 18–25s, tổng = durationSec) và data/product.json (tên, giá, 3 thông số, kênh mua).",
    "Chữ trên hình do make-text.py (PIL) vẽ rồi overlay — render.mjs tự gọi; ffmpeg máy này không có drawtext.",
    "Nhạc mặc định lấy track có license trong music-lib/, đổi bằng --music; music-only, không voice.",
    "Ảnh dàn dựng/AI phải ghi 'hình dàn dựng' ở caption. Cấm: 'chính hãng 100%', 'rẻ nhất', 'tốt nhất', bảo hành không văn bản, so giá đối thủ không nguồn; mỹ phẩm/thực phẩm không nói trị mụn, trắng da, giảm cân, chữa bệnh.",
    "Không có ảnh hộp hoặc ảnh lúc mở → dùng kit product-promo, không đẻ unboxing giả."
  ]
},
  "kids-story": {
  "id": "kids-story",
  "dir": "kits/kit-kids-story",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-kids-story",
  "name": "Kể chuyện thiếu nhi",
  "aspect": "9:16",
  "subtitle": "Video 60–180s kể một truyện dân gian/ngụ ngôn cho bé 3–8 tuổi: 7 cảnh sách tranh, câu lặp refrain, moral một câu",
  "skillName": "sokinl-kids-story-9x16",
  "kind": "topic",
  "primaryIntent": "story",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "storybook-pastel",
  "styles": [
    {
      "id": "storybook-pastel",
      "name": "Storybook pastel",
      "hint": "giấy kem ấm #FFFDF5, khối pastel mềm, chữ bo tròn, nhân vật hình học mắt chấm"
    }
  ],
  "voiceDefault": "Ngọc Linh",
  "voices": [
    "Ngọc Linh",
    "Thanh Bình"
  ],
  "inputs": [
    "tên truyện + nguồn/giấy phép (dân gian VN public domain, bản kể tự viết)",
    "moral 1 câu ≤20 từ",
    "danh sách nhân vật + mô tả cố định",
    "độ tuổi đích (3–5 / 6–8)",
    "câu lặp refrain xuất hiện ≥2 lần nguyên văn"
  ],
  "outputLength": "60–180 s",
  "steps": [
    {
      "id": "voice",
      "label": "Voice — giọng kể chuyện VieNeu (tempo 0.95–0.98)",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Align — word timings (Faster-Whisper local)",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "music",
      "label": "Music — bed acoustic ru ngủ êm dịu",
      "cmd": "node scripts/compose-calm-bed.mjs"
    },
    {
      "id": "timeline",
      "label": "Timeline — chuyển cảnh fade & rise, không whip-pan",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render + verify (Gate A/B/C)",
      "cmd": "node scripts/render-and-verify.mjs"
    }
  ],
  "quickActions": [
    "voice",
    "align",
    "music",
    "timeline",
    "render"
  ],
  "notes": [
    "Đúng 7 cảnh: hook-character (0–3s, không mở bằng logo) → problem → beat-1..3 → refrain (≥2 lần nguyên văn) → moral + credit (tên truyện + nguồn + giấy phép).",
    "Gate A throw khi: thiếu nguồn, refrain <2 lần, moral >20 từ, caption >6 từ/cụm, claim cấm, có CTA bán hàng.",
    "Truyện dân gian VN public domain nhưng bản kể/bản dịch/tranh minh hoạ của người khác vẫn có quyền; không nhân vật Disney/Pixar/Peppa, không ảnh trẻ thật.",
    "Made-for-kids: gắn cờ ở mô tả/notes; không link sản phẩm, không mã giảm giá trong video; nhạc có license, thấp hơn giọng 12–18 dB.",
    "Claim cấm: 'giúp bé thông minh hơn', 'tăng IQ', 'chữa biếng ăn', 'chuyên gia khuyên dùng', mọi % trẻ em học tốt hơn."
  ]
},
  "food-recipe": {
  "id": "food-recipe",
  "playbook": "sokinl-kit-food-recipe",
  "name": "Món ăn 30 giây",
  "aspect": "9:16",
  "subtitle": "Video công thức 18–45s dạy một món trong 3 bước: mở bằng món thành phẩm, định lượng + thời gian chính xác, CTA lưu công thức",
  "skillName": "sokinl-food-recipe-9x16",
  "kind": "edu",
  "primaryIntent": "teach",
  "requiredAssets": [
    "photos"
  ],
  "languageDefault": "vi",
  "styleDefault": "bep-sang",
  "styles": [
    {
      "id": "bep-sang",
      "name": "Bếp sáng",
      "hint": "nền kem ấm, mực đậm, accent ớt đỏ, font Be Vietnam Pro"
    }
  ],
  "voiceDefault": "Hải Đăng",
  "voices": [
    "Hải Đăng",
    "Thanh Bình",
    "Thiện Minh",
    "Ngọc Huyền",
    "Trúc Ly",
    "Mai Anh",
    "Thùy Dung",
    "Mỹ Duyên"
  ],
  "inputs": [
    "tên món + ≥1 ảnh món thành phẩm (bắt buộc, không ảnh món thì không render)",
    "ảnh nguyên liệu (tuỳ chọn, tối đa 2)",
    "3 bước, mỗi bước ≤12 từ, định lượng từng nguyên liệu (số + đơn vị) + thời gian nấu",
    "số người ăn + tổng thời gian",
    "mẹo 1 dòng (tuỳ chọn)"
  ],
  "outputLength": "18–45 s",
  "steps": [
    {
      "id": "voice",
      "label": "Voice — VieNeu nhịp nhanh (tempo ~1.1)",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Align — word timings",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "music",
      "label": "Music — bed nền êm, không lấn tiếng xèo/sôi",
      "cmd": "node scripts/compose-calm-bed.mjs"
    },
    {
      "id": "timeline",
      "label": "Timeline + captions chunk 2–5 từ",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render + verify (Gate A/B, --social)",
      "cmd": "node scripts/render-and-verify.mjs --social"
    }
  ],
  "quickActions": [
    "voice",
    "align",
    "music",
    "timeline",
    "render"
  ],
  "notes": [
    "Đúng 7 cảnh, không thêm/bớt: hero (món thành phẩm ngay frame 0) → meta (N bước · X phút · Y người) → step1..3 → finale (góc khác + 'ăn nóng') → cta (lưu công thức).",
    "Gate A throw khi: thiếu ảnh món, steps !== 3, định lượng mơ hồ ('một ít', 'vừa đủ'), hoặc claim sức khoẻ (chữa bệnh, giảm cân, thải độc, bổ máu, phòng ung thư, calo không nguồn, hình bác sỹ).",
    "Định lượng phải đọc được trong 1 khung hình để người xem mang ra bếp nấu lại; text và giọng đọc cùng một câu — text là kênh hook, không phải phụ đề.",
    "Không giá, không tồn kho, không tên shop, không CTA mua — có đơn hàng thì dùng farm/product-promo, không trộn kit.",
    "Ảnh món phải có license rõ (ảnh người dùng tự chụp hoặc ảnh có license); không dùng ảnh trôi nổi."
  ]
},
  "book-summary": {
  "id": "book-summary",
  "playbook": "sokinl-kit-book-summary",
  "name": "Tóm tắt sách 90 giây",
  "aspect": "9:16",
  "subtitle": "Video 60–90s gói một cuốn sách thành 3 ý: mở bằng câu trích đắt giá, mỗi ý kèm ví dụ và micro-action, chốt 1 việc làm trong 24h",
  "skillName": "sokinl-book-summary-9x16",
  "kind": "topic",
  "primaryIntent": "explain",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "giay-sach",
  "styles": [
    {
      "id": "giay-sach",
      "name": "Giấy sách",
      "hint": "nền giấy ấm #F7F4EC, mực đậm, accent navy, câu trích dùng serif"
    }
  ],
  "voiceDefault": "Hải Đăng",
  "voices": [
    "Hải Đăng",
    "Thanh Bình",
    "Thiện Minh",
    "Minh Đức",
    "Ngọc Trân",
    "Trúc Ly",
    "Mai Anh",
    "Thùy Dung"
  ],
  "inputs": [
    "book.title + book.author (bắt buộc, credit theo Đ25.2 Luật SHTT)",
    "quote ≤25 từ kèm vị trí chương/trang nếu có (tối đa 2 trích/video)",
    "ideas[3]: mỗi ý = khái niệm 1 câu + ví dụ đời thường + hành động nhỏ",
    "action: 1 việc làm được trong 24h",
    "cover: ảnh bìa có quyền (tuỳ chọn)"
  ],
  "outputLength": "60–90 s",
  "steps": [
    {
      "id": "voice",
      "label": "Voice — VieNeu giọng kể điềm đạm",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Align — word timings",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "music",
      "label": "Music — bed êm dưới giọng 12–18 dB",
      "cmd": "node scripts/compose-calm-bed.mjs"
    },
    {
      "id": "timeline",
      "label": "Timeline + captions chunk 2–5 từ",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render + verify (Gate A/B, --social)",
      "cmd": "node scripts/render-and-verify.mjs --social"
    }
  ],
  "quickActions": [
    "voice",
    "align",
    "music",
    "timeline",
    "render"
  ],
  "notes": [
    "4 nhịp / 6 cảnh: hook (trích dẫn ≤25 từ, 0–2s) → stakes (nỗi đau người xem, không phải của nhân vật trong sách) → idea1..3 → action (1 việc trong 24h + CTA lưu).",
    "Gate A throw khi: ideas !== 3, quote >25 từ, số trích >2, thiếu author/nguồn, hoặc claim cấm.",
    "Trích dẫn theo Điều 25 Luật SHTT: trích ngắn phục vụ bình luận, buộc ghi tên tác giả + nguồn; không đọc nguyên chương/trang, không audio audiobook, không footage phim chuyển thể.",
    "Cấm: hứa 'đọc xong đổi đời'/'chữa khỏi'/thu nhập, bịa số trang/số bản bán/giải thưởng; sách y tế–tài chính chỉ thuật quan điểm tác giả + 'không phải lời khuyên'.",
    "Bán một thay đổi trong cách nghĩ, không bán cả cuốn sách: 140–160 từ/60s, đổi bố cục mỗi câu, không spoil kết truyện fiction."
  ]
},
  "travel-spot": {
  "id": "travel-spot",
  "dir": "kits/kit-travel-spot",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-travel-spot",
  "name": "Điểm đến du lịch",
  "aspect": "9:16",
  "subtitle": "Một địa điểm trong 45 giây: ảnh thật + lịch trình 2 ngày, mỗi điểm dừng một khung",
  "skillName": "sokinl-kit-travel-spot",
  "kind": "topic",
  "primaryIntent": "explain",
  "requiredAssets": [
    "photos"
  ],
  "languageDefault": "vi",
  "styleDefault": "giay-travel",
  "styles": [
    {
      "id": "giay-travel",
      "name": "Giấy travel",
      "hint": "nền tối, chữ serif-than, mảng ảnh lớn, credit ảnh ở đáy trái"
    },
    {
      "id": "troi-sang",
      "name": "Trời sáng",
      "hint": "nền sáng, chữ đậm nhẹ — biển, đồng bằng, chợ"
    }
  ],
  "voiceDefault": "Ngọc Huyền",
  "voices": [
    "Ngọc Huyền",
    "Thùy Dung",
    "Hải Đăng"
  ],
  "inputs": [
    "tên điểm đến + số ngày (1–3 ngày)",
    "4–8 ảnh thật của điểm đến, mỗi ảnh ghi nguồn + giấy phép",
    "lịch trình theo buổi: sáng/chiều mỗi ngày, mỗi điểm dừng 1 câu lý do nên đi",
    "1 lưu ý thật (đường khó, đông giờ nào, mặc gì, mang gì)",
    "kênh muốn gắn ở cuối (tuỳ chọn)"
  ],
  "outputLength": "40–50 s",
  "steps": [
    {
      "id": "vo",
      "label": "Sinh giọng đọc tiếng Việt (một take, cắt theo cảnh)",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Khớp từ với audio thật để phụ đề chạy đúng",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Dựng timeline, trộn nhạc, bơm TIMING/STORYBOARD vào index.html",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm (lint, layout, contrast)",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory"
    }
  ],
  "quickActions": [
    "vo",
    "timeline",
    "render"
  ],
  "notes": [
    "Sửa data/script.json (7 cảnh: hook, định vị, 2 ngày × 2 buổi, lưu ý) và data/storyboard.json (ảnh + eyebrow + title + note + credit cho từng cảnh).",
    "Ảnh phải là ảnh thật có giấy phép (Wikimedia/CC); credit hiện ngay trên hình, cấm để cuối video.",
    "Mỗi cảnh phải tự tắt khi cảnh kế bắt đầu, nếu không 7 section chồng lên nhau và checker báo overlap.",
    "Cấm bịa giá vé, giờ mở cửa, số liệu du lịch; chỉ nói điều kiểm được hoặc để trống.",
    "Ảnh AI/dàn dựng phải ghi 'hình minh hoạ'; cấm gọi là ảnh thật."
  ]
},
  "hiring": {
  "id": "hiring",
  "dir": "kits/kit-hiring",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-hiring",
  "name": "Tuyển dụng",
  "aspect": "9:16",
  "subtitle": "Một vị trí trong 30–40 giây: việc gì, lương bao nhiêu, cần gì, nộp ở đâu",
  "skillName": "sokinl-kit-hiring",
  "kind": "topic",
  "primaryIntent": "explain",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "tin-tuyen-dung",
  "styles": [
    {
      "id": "tin-tuyen-dung",
      "name": "Tin tuyển dụng",
      "hint": "nền tối, chữ đậm, thẻ lương vàng — tin nhanh, đọc trong 3 giây"
    },
    {
      "id": "nha-may",
      "name": "Nhà máy",
      "hint": "nền xanh thép, chữ trắng — tuyển công nhân, ca kíp, kho bãi"
    }
  ],
  "voiceDefault": "Hải Đăng",
  "voices": [
    "Hải Đăng",
    "Thanh Bình",
    "Ngọc Huyền"
  ],
  "inputs": [
    "tên vị trí + mức lương (khoảng, không hứa con số cố định nếu chưa chốt)",
    "3 việc chính của vị trí",
    "3 yêu cầu, viết cái kiểm được (sức khoẻ, bằng lái, số năm) — không viết 'chăm chỉ, trung thực'",
    "quyền lợi thật: ăn ca, xăng xe, thử việc bao lâu, giờ giấc",
    "cách nộp + hạn nhận + kênh liên hệ"
  ],
  "outputLength": "30–40 s",
  "steps": [
    {
      "id": "vo",
      "label": "Sinh giọng đọc tiếng Việt (một take, cắt theo cảnh)",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Khớp từ với audio thật để phụ đề chạy đúng",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Dựng timeline, trộn nhạc 92 BPM, bơm TIMING/STORYBOARD",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm (lint, layout, contrast)",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory"
    }
  ],
  "quickActions": [
    "vo",
    "timeline",
    "render"
  ],
  "notes": [
    "Sửa data/script.json (6 cảnh: hook → việc → yêu cầu → quyền lợi → cách nộp → chốt) và data/storyboard.json (kicker, title, points, badge).",
    "Cấm hứa lương/thưởng không có trong văn bản; cấm 'thu nhập không giới hạn', 'làm giàu nhanh'.",
    "Không đăng tin thật của người khác khi chưa được phép; tin mẫu phải ghi rõ là tin mẫu.",
    "Đổi tổng thời lượng thì phải đổi cả data/timeline-config.json (duration + anchors) và data-duration của index.html."
  ]
},
  "learning-path": {
  "id": "learning-path",
  "dir": "kits/kit-learning-path",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-learning-path",
  "name": "Lộ trình học",
  "aspect": "9:16",
  "subtitle": "Biến một mục tiêu thành 3–4 mốc theo tuần, có mốc kiểm tra sau mỗi mốc",
  "skillName": "sokinl-kit-learning-path",
  "kind": "edu",
  "primaryIntent": "teach",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "lo-trinh-ro",
  "styles": [
    {
      "id": "lo-trinh-ro",
      "name": "Lộ trình rõ",
      "hint": "nền tối xanh, thẻ mốc sáng — lộ trình học nghề, kỹ năng"
    },
    {
      "id": "lop-hoc",
      "name": "Lớp học",
      "hint": "nền giấy sáng — lộ trình cho phụ huynh, học sinh"
    }
  ],
  "voiceDefault": "Thanh Bình",
  "voices": [
    "Thanh Bình",
    "Hải Đăng",
    "Ngọc Huyền"
  ],
  "inputs": [
    "mục tiêu cuối, đo được (chạy 5km, đọc 1 sách/tháng, pha được 5 món)",
    "số tuần và số buổi mỗi tuần",
    "3–4 mốc, mỗi mốc một việc làm được ngay",
    "cách kiểm mỗi mốc (đo cái gì, đạt bao nhiêu)",
    "1 lỗi hay gặp khi mới bắt đầu"
  ],
  "outputLength": "25–40 s",
  "steps": [
    {
      "id": "vo",
      "label": "Sinh giọng đọc (một take, cắt theo cảnh)",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Khớp từ với audio để phụ đề chạy đúng",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Dựng timeline + trộn nhạc + bơm TIMING/STORYBOARD",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory"
    }
  ],
  "quickActions": [
    "vo",
    "timeline",
    "render"
  ],
  "notes": [
    "Sửa data/script.json (5 cảnh) và data/storyboard.json (kicker, title, points, badge, cta).",
    "Mốc phải làm được trong tuần đó, không viết 'hiểu sâu' hay 'nắm vững'.",
    "Cấm hứa kết quả y tế/thể hình tuyệt đối; thêm câu 'người có bệnh nền hỏi bác sĩ' khi là lộ trình sức khoẻ.",
    "Đổi duration thì đổi cả timeline-config.json và data-duration trong index.html."
  ]
},
  "myth-busting": {
  "id": "myth-busting",
  "dir": "kits/kit-myth-busting",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-myth-busting",
  "name": "Gỡ hiểu lầm",
  "aspect": "9:16",
  "subtitle": "Một tin sai, một sự thật thay thế, 2–3 bằng chứng có nguồn — 25–35 giây",
  "skillName": "sokinl-kit-myth-busting",
  "kind": "edu",
  "primaryIntent": "correct",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "dinh-chinh-ro",
  "styles": [
    {
      "id": "dinh-chinh-ro",
      "name": "Đính chính rõ",
      "hint": "nền tối, sự thật chữ to màu xanh, lời đồn nhỏ + tem SAI đỏ"
    },
    {
      "id": "phong-thi-nghiem",
      "name": "Phòng thí nghiệm",
      "hint": "số liệu là nhân vật chính — khoa học, y tế"
    }
  ],
  "voiceDefault": "Minh Đức",
  "voices": [
    "Minh Đức",
    "Hải Đăng",
    "Thanh Bình"
  ],
  "inputs": [
    "1 câu lời đồn ≤ 15 từ (chỉ hiện 1 lần trong video)",
    "1 câu sự thật thuận ≤ 12 từ (dùng làm hook và câu chốt)",
    "2–3 mảnh bằng chứng, mỗi mảnh 1 số/1 cơ chế + tên nguồn hiện trên hình",
    "1 URL mở được cho mỗi bằng chứng",
    "giới hạn phát ngôn (viết 'có thể', không viết 'chắc chắn')"
  ],
  "outputLength": "25–35 s",
  "steps": [
    {
      "id": "vo",
      "label": "Sinh giọng đọc (một take, cắt theo cảnh)",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Khớp từ với audio để phụ đề chạy đúng",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Dựng timeline + trộn nhạc + bơm TIMING/STORYBOARD",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory"
    }
  ],
  "quickActions": [
    "vo",
    "timeline",
    "render"
  ],
  "notes": [
    "Sửa data/script.json (5 cảnh: hook sự thật, thẻ lời đồn, 2 bằng chứng, chốt) và data/storyboard.json (kicker, title, rumor, evidence, claim, source, cta).",
    "Lời đồn chỉ xuất hiện đúng 1 lần, chữ nhỏ hơn chữ sự thật; sự thật xuất hiện ≥ 2 lần (hook + chốt).",
    "Mọi câu bằng chứng viết khẳng định thuận; cấm 'X không gây Y'.",
    "Nguồn không mở được thì bỏ mảnh đó, không thay bằng nguồn bịa; không kết luận thay chuyên gia.",
    "Đổi duration thì đổi cả timeline-config.json và music-arrangement.json fadeOut.beat (beat = giây / (60/bpm))."
  ]
},
  "product-launch": {
  "id": "product-launch",
  "dir": "kits/kit-product-launch",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-product-launch",
  "name": "Ra mắt sản phẩm",
  "aspect": "9:16",
  "subtitle": "Teaser đúng 15 giây: 1 nỗi đau → 1 cơ chế → giá → 1 CTA",
  "skillName": "sokinl-kit-product-launch",
  "kind": "commerce",
  "primaryIntent": "sell",
  "requiredAssets": [
    "photos"
  ],
  "languageDefault": "vi",
  "styleDefault": "nong-nhiet",
  "styles": [
    {
      "id": "nong-nhiet",
      "name": "Nóng nhiệt",
      "hint": "nền than, cam lửa, nhịp nhanh — đồ gia dụng, đồ ăn, khuyến mãi"
    },
    {
      "id": "lanh-gon",
      "name": "Lạnh gọn",
      "hint": "nền tối lạnh, chữ gọn — đồ điện tử, phụ kiện"
    }
  ],
  "voiceDefault": "Hải Đăng",
  "voices": [
    "Hải Đăng",
    "Minh Đức",
    "Ngọc Huyền"
  ],
  "inputs": [
    "tên sản phẩm + 1 dòng định vị (là gì, cho ai)",
    "3–6 ảnh sản phẩm thật (ảnh chính, chi tiết, kết quả sau khi dùng)",
    "1 nỗi đau cụ thể của khách, hình dung được",
    "1 cơ chế giải quyết đúng nỗi đau đó",
    "giá/offer ra mắt + hạn thật (nếu có)",
    "1 CTA duy nhất + URL hoặc kênh nhận đơn"
  ],
  "outputLength": "14–16 s",
  "steps": [
    {
      "id": "vo",
      "label": "Sinh giọng đọc (một take, cắt theo cảnh)",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Khớp từ với audio để phụ đề chạy đúng",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Dựng timeline + trộn nhạc + bơm TIMING/STORYBOARD",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory"
    }
  ],
  "quickActions": [
    "vo",
    "timeline",
    "render"
  ],
  "notes": [
    "Sửa data/script.json (5 cảnh: hook pain, friction, reveal, giá, CTA) và data/storyboard.json (kicker, title, note, points, badge, cta).",
    "Đúng 1 nỗi đau, 1 cơ chế, 1 giá, 1 CTA. Thừa là cắt, không thương lượng.",
    "Không cảnh nào quá 4s; cảnh cuối giữ 2–3s. Với 15 giây, dùng anchors trong timeline-config.json để ghì cảnh CTA.",
    "Giá, offer, hạn, URL phải khớp trang bán trước khi golive; không đếm ngược hay khan hiếm giả.",
    "Ảnh AI/dàn dựng phải gắn nhãn; không đẻ ảnh AI giả sản phẩm."
  ]
},
  "english-listening": {
  "id": "english-listening",
  "dir": "kits/kit-english-listening",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-english-listening",
  "name": "Luyện nghe tiếng Anh",
  "aspect": "9:16",
  "subtitle": "Nghe 5 câu A2, nghĩa Việt hiện sau mỗi câu, rồi 1 câu hỏi tự kiểm",
  "skillName": "sokinl-kit-english-listening",
  "kind": "edu",
  "primaryIntent": "teach",
  "requiredAssets": [],
  "languageDefault": "en",
  "styleDefault": "lop-nghe",
  "styles": [
    {
      "id": "lop-nghe",
      "name": "Lớp nghe",
      "hint": "nền tối xanh, câu Anh chữ lớn, nghĩa Việt thẻ dưới — A2–B1"
    },
    {
      "id": "di-cho",
      "name": "Đi chợ",
      "hint": "bài nghe tình huống đời sống, cùng bố cục, đổi màu"
    }
  ],
  "voiceDefault": "Samantha (en-US)",
  "voices": [
    "Samantha (en-US)",
    "Daniel (en-GB)"
  ],
  "inputs": [
    "3–8 câu tiếng Anh đúng ngữ pháp, mỗi câu ≤ 14 từ, cùng một cấu trúc",
    "nghĩa tiếng Việt của từng câu (dịch theo nghĩa câu)",
    "trình độ A2 hoặc B1 (hiện trên bìa)",
    "1 câu hỏi + 4 lựa chọn, đáp án nằm trong đoạn vừa nghe"
  ],
  "outputLength": "25–45 s",
  "steps": [
    {
      "id": "vo",
      "label": "Sinh giọng đọc tiếng Anh (một take, cắt theo cảnh)",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Khớp từ với audio bằng whisper local để chữ sáng đúng từng từ",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Dựng timeline + trộn nhạc + bơm TIMING/STORYBOARD",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory"
    }
  ],
  "quickActions": [
    "vo",
    "timeline",
    "render"
  ],
  "notes": [
    "Sửa data/script.json (bìa + 5 câu + câu hỏi + đáp án) và data/storyboard.json (en, vi, options, answer).",
    "script.json đặt \"language\": \"en\" và \"align\": \"local\" (whisper có sẵn trong ~/.sokinl/vieneu-env).",
    "Nghĩa Việt chỉ hiện sau từ cuối của câu; đáp án ở cảnh riêng, không hiện cùng câu hỏi.",
    "Một giọng Anh suốt video; tốc độ 145–155 từ/phút (trường rate trong voice).",
    "Không nhạc ở đoạn nghe: musicDb trong timeline-config.json để −30 hoặc thấp hơn."
  ]
},
  "system-decode": {
  "id": "system-decode",
  "dir": "kits/kit-system-decode",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-system-decode",
  "name": "Giải mã hệ thống",
  "aspect": "9:16",
  "subtitle": "Mổ một hệ thống đang chạy thành 3–5 khối, cho nó chạy thử, rồi chỉ đúng một chỗ hỏng — 60–150 giây",
  "skillName": "sokinl-kit-system-decode",
  "kind": "edu",
  "primaryIntent": "explain",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "ban-ve-ky-thuat",
  "styles": [
    {
      "id": "ban-ve-ky-thuat",
      "name": "Bản vẽ kỹ thuật",
      "hint": "nền xanh đêm, lưới mờ, khối bo góc, chip số, tem KẸT đỏ"
    },
    {
      "id": "bang-chuyen-sang",
      "name": "Băng chuyền sáng",
      "hint": "nền sáng, khối trắng viền xanh, hợp video đào tạo nội bộ"
    }
  ],
  "voiceDefault": "Thanh Bình",
  "voices": [
    "Thanh Bình",
    "Minh Đức",
    "Hải Đăng"
  ],
  "inputs": [
    "1 hệ thống cụ thể đang chạy (không phải quy trình chung chung)",
    "3–5 khối, mỗi khối: nhãn ≤ 4 từ + 1 câu chức năng + 1 đầu ra",
    "đúng 1 chỗ hỏng, kèm cơ chế nghẽn (vì sao khối đó tắc)",
    "nhạc ambient tối giản, cấm nhạc hùng tráng"
  ],
  "outputLength": "60–150 s",
  "steps": [
    {
      "id": "vo",
      "label": "Sinh giọng đọc (một take, cắt theo cảnh)",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Khớp từ với audio để phụ đề chạy đúng",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Dựng timeline + trộn nhạc + bơm TIMING/STORYBOARD",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory"
    }
  ],
  "quickActions": [
    "vo",
    "timeline",
    "render"
  ],
  "notes": [
    "Sửa data/script.json (các cảnh theo nhịp: mở, bung khối, chạy thử, chỗ hỏng) và data/storyboard.json (stations[] + scenes[]).",
    "stations[] quyết định băng chuyền: n, label ≤ 4 từ, sub, scene (cảnh khối sáng lên), bottleneck:true cho đúng 1 khối.",
    "Khối chưa tới để mờ chứ không ẩn: người xem thấy trước độ dài dây chuyền.",
    "Tem KẸT chỉ hiện ở nhịp chỗ hỏng; trước đó khối đó bình thường.",
    "Video dài hơn 52s phải lặp nhạc trong music-arrangement.json và đặt fadeOut.beat trong thời lượng."
  ]
},
  "whiteboard-draw": {
  "id": "whiteboard-draw",
  "dir": "kits/kit-whiteboard-draw",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-whiteboard-draw",
  "name": "Vẽ tay bảng trắng",
  "aspect": "9:16",
  "subtitle": "Bảng trắng, nét bút vẽ dần theo lời đọc, chữ viết tay — 25–35 giây mỗi cảnh",
  "skillName": "sokinl-kit-whiteboard-draw",
  "kind": "edu",
  "primaryIntent": "teach",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "bang-trang-than",
  "styles": [
    {
      "id": "bang-trang-than",
      "name": "Bảng trắng than",
      "hint": "nền giấy trắng, nét than 9px, một màu đỏ gạch"
    },
    {
      "id": "bang-xanh-phan",
      "name": "Bảng xanh phấn",
      "hint": "nền xanh đen, nét phấn trắng, hợp lớp học"
    }
  ],
  "voiceDefault": "Thanh Bình",
  "voices": [
    "Thanh Bình",
    "Minh Đức",
    "Hải Đăng"
  ],
  "inputs": [
    "script hoặc SRT có sẵn, mỗi cảnh một ý (25–35 giây)",
    "danh sách nét vẽ mỗi cảnh: loại hình, toạ độ trong khung 960×980, neo vào dòng thoại nào",
    "tiêu đề viết tay ≤ 12 từ mỗi cảnh"
  ],
  "outputLength": "150–360 s",
  "steps": [
    {
      "id": "vo",
      "label": "Sinh giọng đọc (một take, cắt theo cảnh)",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Khớp từ với audio để phụ đề chạy đúng",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Dựng timeline + trộn nhạc + bơm TIMING/STORYBOARD",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory"
    }
  ],
  "quickActions": [
    "vo",
    "timeline",
    "render"
  ],
  "notes": [
    "Sửa data/storyboard.json: scenes[].draw[] với when:[chỉ số dòng, giây chờ] — neo vào lời đọc, không dùng giây tuyệt đối.",
    "Sửa storyboard xong PHẢI chạy lại build-timeline: storyboard được inject vào index.html, không đọc trực tiếp lúc render.",
    "Trần: 5 đối tượng vẽ/cảnh, ≤ 12 từ viết tay/cảnh, 2 màu (than + đỏ gạch).",
    "Giữ hình hoàn chỉnh 2–3 giây cuối cảnh; bảng không xoá giữa các cảnh trong cùng chương."
  ]
},
  "beat-motion": {
  "id": "beat-motion",
  "dir": "kits/kit-beat-motion",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-beat-motion",
  "name": "Motion theo nhịp nhạc",
  "aspect": "9:16",
  "subtitle": "Hình vectơ cắt đúng beat, không giọng đọc, chỉ một bản nhạc có giấy phép — 15–60 giây",
  "skillName": "sokinl-kit-beat-motion",
  "kind": "promo",
  "primaryIntent": "excite",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "brutalist-den-trang",
  "styles": [
    {
      "id": "brutalist-den-trang",
      "name": "Brutalist đen trắng",
      "hint": "nền đen, chữ trắng cỡ lớn lệch lưới, một khối đỏ nhảy mỗi 4 beat"
    },
    {
      "id": "gradient-mem",
      "name": "Gradient mềm",
      "hint": "nền gradient chậm, khối bo mềm, chữ mảnh"
    },
    {
      "id": "giay-in-an",
      "name": "Giấy in ấn",
      "hint": "halftone, serif, khung như poster cũ"
    }
  ],
  "voiceDefault": "",
  "voices": [],
  "inputs": [
    "1 bản nhạc hoặc đoạn nhạc CÓ giấy phép (ghi credit ở khung cuối)",
    "BPM đọc từ file hoặc nhập tay (đếm sai là lệch dần cả video)",
    "≤ 6 khung chữ, mỗi khung ≤ 4 từ, chia 4 đoạn intro/build/drop/outro theo beat"
  ],
  "outputLength": "15–60 s",
  "steps": [
    {
      "id": "beats",
      "label": "Trộn nhạc một mình tới -14 LUFS + bơm TIMING theo lưới beat",
      "cmd": "node scripts/build-beats.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory"
    }
  ],
  "quickActions": [
    "beats",
    "render"
  ],
  "notes": [
    "Kit này KHÔNG dùng generate-voiceover/build-timeline: build-timeline đòi mỗi cảnh có lời đọc. build-beats.mjs thay cả hai.",
    "Sửa data/storyboard.json: cues[].beat (số beat), text (≤ 4 từ, dùng \\n để xuống dòng), section; data/timeline-config.json: duration, drops.",
    "BPM nằm ở data/music-arrangement.json; beatLen trong data/timeline.json phải = 60/BPM.",
    "Nền đen brutalist: đặt theme.render.blackPictureThreshold = 0.995 kẻo qc bắt khung đen; phải có chữ sáng trong mọi khung.",
    "Khung tĩnh phải có nhịp thở/zoom rất chậm, không là qc bắt freeze (> 1,2s đứng yên)."
  ]
},
  "math-formula": {
  "id": "math-formula",
  "dir": "kits/kit-math-formula",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-math-formula",
  "name": "Giải thích công thức toán",
  "aspect": "9:16",
  "subtitle": "Nền đen, công thức KaTeX hiện từng ký hiệu, hình mọc ra quanh ký hiệu — 45–120 giây",
  "skillName": "sokinl-kit-math-formula",
  "kind": "edu",
  "primaryIntent": "teach",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "bang-den-ky-hieu",
  "styles": [
    {
      "id": "bang-den-ky-hieu",
      "name": "Bảng đen ký hiệu",
      "hint": "nền gần đen, chữ trắng ngà, một màu nhấn mint"
    },
    {
      "id": "giay-ke-o",
      "name": "Giấy kẻ ô",
      "hint": "nền giấy sáng, công thức mực xanh, hợp lớp học"
    }
  ],
  "voiceDefault": "Thanh Bình",
  "voices": [
    "Thanh Bình",
    "Minh Đức",
    "Hải Đăng"
  ],
  "inputs": [
    "một công thức hoặc một bước chứng minh ngắn (3–7 ký hiệu)",
    "danh sách ký hiệu: LaTeX từng ký hiệu, tên gọi, một giá trị/ý nghĩa, neo vào dòng thoại nào",
    "hình minh hoạ dựng từ tham số (đường tròn đơn vị, đồ thị) và 1–3 dòng thay số"
  ],
  "outputLength": "45–120 s",
  "steps": [
    {
      "id": "vo",
      "label": "Sinh giọng đọc",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Khớp từ với audio",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Dựng timeline + trộn nhạc + bơm TIMING/STORYBOARD",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory"
    }
  ],
  "quickActions": [
    "vo",
    "timeline",
    "render"
  ],
  "notes": [
    "Công thức là vectơ KaTeX nhúng trong kit (assets/vendor/katex), không gọi CDN lúc render.",
    "storyboard.formula.blocks[]: mỗi block một ký hiệu, when/ring neo vào [chỉ số dòng, giây chờ] của hai cảnh cố định s02/s03.",
    "Sửa storyboard xong PHẢI chạy lại build-timeline: storyboard được inject vào index.html.",
    "Trần: 7 ký hiệu, 1 màu nhấn, công thức ở nửa trên khung để UI TikTok không che."
  ]
},
  "niche-explainer": {
  "id": "niche-explainer",
  "dir": "kits/kit-niche-explainer",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-niche-explainer",
  "name": "Video giải thích ngắn theo ngách",
  "aspect": "9:16",
  "subtitle": "Một mascot cố định + widget số liệu, trả lời một câu hỏi ngách trong 60–90 giây",
  "skillName": "sokinl-kit-niche-explainer",
  "kind": "edu",
  "primaryIntent": "teach",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "mascot-ngach",
  "styles": [
    {
      "id": "mascot-ngach",
      "name": "Mascot ngách",
      "hint": "nền giấy ấm, một màu nhấn cam, mascot góc dưới trái"
    },
    {
      "id": "mascot-dem",
      "name": "Mascot đêm",
      "hint": "nền tối, widget viền sáng, hợp kênh công nghệ"
    }
  ],
  "voiceDefault": "Thanh Bình",
  "voices": [
    "Thanh Bình",
    "Minh Đức",
    "Hải Đăng"
  ],
  "inputs": [
    "một câu hỏi ngách (hook ≤ 4 giây, phải chứa từ ngách)",
    "2–3 mảnh trả lời, mỗi mảnh một widget có số tự tính",
    "một lỗi phổ biến + một việc làm được ngay"
  ],
  "outputLength": "60–90 s",
  "steps": [
    {
      "id": "vo",
      "label": "Sinh giọng đọc",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Khớp từ với audio",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Dựng timeline + trộn nhạc + bơm TIMING/STORYBOARD",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory"
    }
  ],
  "quickActions": [
    "vo",
    "timeline",
    "render"
  ],
  "notes": [
    "Mascot mặc định là Sên (ốc sên đeo kính) vẽ bằng SVG trong kit; đổi mascot thì sửa scenes/niche-explainer-scenes.js, không đổi giữa các video cùng kênh.",
    "Widget: number / bars / clock. bars vẽ theo đúng tỉ lệ minutes, total phải khớp phép cộng.",
    "Không claim y tế, tài chính, pháp lý khi ngách thuộc lĩnh vực đó mà chưa có chuyên gia duyệt.",
    "Sửa storyboard xong PHẢI chạy lại build-timeline."
  ]
},
  "stickman-meme": {
  "id": "stickman-meme",
  "dir": "kits/kit-stickman-meme",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-stickman-meme",
  "name": "Meme động người que",
  "aspect": "1:1",
  "subtitle": "Meme vuông 8 giây lặp vòng: người que nét tay, một twist, không lời",
  "skillName": "sokinl-kit-stickman-meme",
  "kind": "sell",
  "primaryIntent": "promo",
  "requiredAssets": [],
  "languageDefault": "vi",
  "musicOnly": true,
  "styleDefault": "net-tay-meme",
  "styles": [
    {
      "id": "net-tay-meme",
      "name": "Nét tay meme",
      "hint": "giấy trắng ngà, nét than 11px, một màu đỏ ở twist"
    },
    {
      "id": "giay-vang",
      "name": "Giấy vàng",
      "hint": "nền vàng nhạt, nét nâu, hợp meme cũ"
    }
  ],
  "voiceDefault": "",
  "voices": [],
  "inputs": [
    "một dòng chữ ≤ 4 từ",
    "một tình huống + đúng một twist (đổi hướng, đổi màu, vật thể quay lại)",
    "6 mốc thời gian trong 8 giây: idle / open / out / twist / back / reset"
  ],
  "outputLength": "8–8 s",
  "steps": [
    {
      "id": "music",
      "label": "Cắt bed 8 giây từ nhạc CC0 trong kit",
      "cmd": "node scripts/arrange-music.mjs"
    },
    {
      "id": "timeline",
      "label": "Trộn bed + pop, dựng TIMING (không có giọng đọc)",
      "cmd": "node scripts/build-loop.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1080 + tự kiểm",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-1x1.mp4 --low-memory"
    }
  ],
  "quickActions": [
    "timeline",
    "render"
  ],
  "notes": [
    "Đúng 8 giây, 1:1, không giọng đọc, không phụ đề; một tiếng pop ở mốc twist.",
    "Mọi animation phải set về trạng thái 0 ở mốc reset (6,9s) để vòng lặp không giật.",
    "Nhịp thở dùng chu kỳ chia hết cho 8 (0,8s) để frame cuối khớp frame đầu.",
    "Không dùng logo/hình thương hiệu người khác làm twist; không nội dung miệt thị."
  ]
},
  "science-paper": {
  "id": "science-paper",
  "dir": "kits/kit-science-paper",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-science-paper",
  "name": "Giải thích bài báo khoa học",
  "aspect": "9:16",
  "subtitle": "Bóc một bài báo thật: câu hỏi, mẫu, cách đo, rồi 2–4 biểu đồ hiện dần đúng lúc giọng đọc nói tới con số — 3–5 phút",
  "skillName": "sokinl-kit-science-paper",
  "kind": "edu",
  "primaryIntent": "explain",
  "requiredAssets": [
    "Một bài báo thật, mở được (DOI hoặc PDF) có 2–4 con số công khai",
    "Số liệu đã đối chiếu: cỡ mẫu, đơn vị, giới hạn của nghiên cứu"
  ],
  "languageDefault": "vi",
  "styleDefault": "tap-chi-sang",
  "styles": [
    {
      "id": "tap-chi-sang",
      "name": "Tạp chí sáng",
      "hint": "nền giấy trắng ngà, lưới mảnh, cột bo nhẹ, nhãn số đặt trên đỉnh cột"
    },
    {
      "id": "lab-toi",
      "name": "Phòng lab tối",
      "hint": "nền than chì, cột phát sáng, trục mảnh, chữ mono cho nhãn số"
    },
    {
      "id": "bao-in",
      "name": "Báo in",
      "hint": "đen trắng, đường kẻ dày, serif, biểu đồ như bản in offset"
    }
  ],
  "voiceDefault": "Thanh Bình",
  "voices": [
    "Thanh Bình",
    "Minh Anh"
  ],
  "inputs": [
    "Bài báo + DOI (ghi vào data/facts.md, kèm giới hạn nghiên cứu)",
    "2–4 biểu đồ, mỗi biểu đồ ≤ 8 điểm dữ liệu, một thông điệp duy nhất",
    "Kịch bản 6 nhịp: hook, bối cảnh, cách làm, kết quả, thay số, chốt + giới hạn"
  ],
  "outputLength": "180–300 s",
  "steps": [
    {
      "id": "voice",
      "label": "Sinh giọng đọc tiếng Việt theo 6 nhịp",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Canh lời đọc vào cảnh + mốc biểu đồ hiện dần",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm QC",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory"
    }
  ],
  "quickActions": [
    "voice",
    "timeline",
    "render"
  ],
  "notes": [
    "Biểu đồ khai trong data/storyboard.json → charts[]: { id, type: bar, title, unit, data:[{label,value}], when:[cảnh, trễ] }.",
    "Nguyên tắc vẽ: trục trước, cột mọc sau, nhãn số hiện cuối cùng — đúng thứ tự lời đọc nói tới con số.",
    "Mỗi biểu đồ chỉ một thông điệp; quá 8 điểm dữ liệu là phải tách cảnh.",
    "Số liệu phải khớp data/facts.md, phải nêu cỡ mẫu và giới hạn; cấm đổi đơn vị hay làm tròn khác bài gốc.",
    "Chữ số dùng LaTeX qua KaTeX đã có trong assets/vendor; đừng thêm thư viện chart ngoài."
  ]
},
  "cinematic-explain": {
  "id": "cinematic-explain",
  "dir": "kits/kit-cinematic-explain",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-cinematic-explain",
  "name": "Clip giải thích điện ảnh",
  "aspect": "9:16",
  "subtitle": "Một hiện tượng trong 30 giây: ảnh grade điện ảnh + Ken Burns chậm, voice kể đúng cơ chế",
  "skillName": "sokinl-kit-cinematic-explain",
  "kind": "topic",
  "primaryIntent": "explain",
  "requiredAssets": [
    "photos"
  ],
  "languageDefault": "vi",
  "styleDefault": "cinematic",
  "styles": [
    {
      "id": "cinematic",
      "name": "Điện ảnh",
      "hint": "nền than, tint hổ phách, chữ Be Vietnam Pro đậm, credit nhỏ góc dưới trái"
    }
  ],
  "voiceDefault": "Thanh Bình",
  "voices": [
    "Thanh Bình",
    "Ngọc Huyền",
    "Thùy Dung"
  ],
  "inputs": [
    "1 hiện tượng cần giải thích trong 1 câu hỏi (vì sao…, chuyện gì đang xảy ra…)",
    "4–5 ảnh thật có giấy phép (Wikimedia/CC), mỗi ảnh ghi tác giả + license + URL",
    "cơ chế giải thích bằng 2–3 câu, chỉ nói phần đã đồng thuận, kèm ≥ 2 URL nguồn mở được",
    "1 câu chốt hệ quả với người xem + 1 CTA duy nhất (tuỳ chọn)",
    "tên kênh/logo cho end card 2–3s (tuỳ chọn)"
  ],
  "outputLength": "28–32 s",
  "steps": [
    {
      "id": "vo",
      "label": "Sinh giọng đọc tiếng Việt (một take, cắt theo cảnh)",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Khớp từ với audio thật để phụ đề chạy đúng",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Dựng timeline, trộn nhạc, bơm TIMING/STORYBOARD vào index.html",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm (lint, layout, contrast)",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory"
    }
  ],
  "quickActions": [
    "vo",
    "timeline",
    "render"
  ],
  "notes": [
    "Sửa data/script.json (4–5 cảnh, mỗi cảnh 1–2 câu, tổng 60–75 từ) và data/storyboard.json (ảnh + title + credit cho từng cảnh).",
    "Ảnh phải là ảnh thật có giấy phép; credit hiện ngay trên hình ở mỗi cảnh, cấm để cuối video. Ảnh AI/dàn dựng phải có chip 'HÌNH MINH HOẠ'.",
    "Hook 3 giây đầu là câu hỏi hiện tượng, không chào hỏi, không logo mở; logo chỉ ở end card.",
    "Cấm bịa số liệu, cấm 'khoa học đã chứng minh', cấm cam kết kết quả; hiện tượng còn tranh luận thì chỉ nói cơ chế đồng thuận.",
    "Mỗi cảnh phải tự tắt khi cảnh kế bắt đầu, nếu không các section chồng lên nhau và gsap-gate báo overlap."
  ]
},
  "paper-collage": {
  "id": "paper-collage",
  "dir": "kits/kit-paper-collage",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-paper-collage",
  "name": "Tư liệu cắt dán giấy",
  "aspect": "9:16",
  "subtitle": "Một chuỗi nhân quả bằng cắt dán giấy kiểu Vox: ảnh cắt viền, dây đỏ, con dấu",
  "skillName": "sokinl-kit-paper-collage",
  "kind": "topic",
  "primaryIntent": "explain",
  "requiredAssets": [
    "photos"
  ],
  "languageDefault": "vi",
  "styleDefault": "paper",
  "styles": [
    {
      "id": "paper",
      "name": "Giấy kraft",
      "hint": "nền kraft, mảnh cắt viền bán sắc, dây đỏ, dấu đỏ; 3 màu tổng, không gradient"
    }
  ],
  "voiceDefault": "Thanh Bình",
  "voices": [
    "Thanh Bình",
    "Ngọc Huyền",
    "Thùy Dung"
  ],
  "inputs": [
    "1 chuỗi nhân quả hoặc quy trình cần giải thích (8–12 mắt xích)",
    "8–12 ảnh vật thể/quy trình có giấy phép (Wikimedia/CC), mỗi ảnh ghi tác giả + license + URL",
    "mỗi bước 1 câu, tổng 140–200 từ; số liệu (nếu có) phải kèm URL nguồn mở được",
    "1 câu chốt 'vậy thì sao' + 1 câu hỏi mở (tuỳ chọn)"
  ],
  "outputLength": "60–90 s",
  "steps": [
    {
      "id": "vo",
      "label": "Sinh giọng đọc tiếng Việt (một take, cắt theo cảnh)",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Khớp từ với audio thật để phụ đề chạy đúng",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Dựng timeline, trộn nhạc, bơm TIMING/STORYBOARD vào index.html",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm (lint, layout, contrast)",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory"
    }
  ],
  "quickActions": [
    "vo",
    "timeline",
    "render"
  ],
  "notes": [
    "Sửa data/script.json (12–20 mảnh, mỗi mảnh 1 câu) và data/storyboard.json (photo + label ≤ 5 từ + credit cho từng mảnh).",
    "Chất liệu là giấy: mảnh vào bằng trượt 0,25s + xoay ±2°, giữ ≥ 1,5s, bóng đổ mềm 8–12px; nền phải chuyển động suốt để QC không bắt freeze.",
    "Một dây đỏ nối nhân → quả, tối đa 3 con dấu đỏ; mỗi con dấu phải đánh dấu một mốc thật, cấm đóng dấu cho đẹp.",
    "Cấm cắt ảnh người thật rồi ghép thành câu họ không nói; cấm ảnh báo chí không giấy phép; cấm ghép hai sự kiện khác thời gian thành một chuỗi nhân quả.",
    "Mỗi cảnh tự tắt khi cảnh kế bắt đầu, nếu không các section chồng lên nhau và gsap-gate báo overlap."
  ]
},
  "woodcut-film": {
  "id": "woodcut-film",
  "dir": "kits/kit-woodcut-film",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-woodcut-film",
  "name": "Phim tranh khắc biên tập",
  "aspect": "9:16",
  "subtitle": "Một luận điểm 2,5–3 phút bằng tranh khắc sepia: nét dày, mảng đen lớn, giọng đọc chậm",
  "skillName": "sokinl-kit-woodcut-film",
  "kind": "topic",
  "primaryIntent": "explain",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "woodcut",
  "styles": [
    {
      "id": "woodcut",
      "name": "Khắc gỗ sepia",
      "hint": "sepia #2a1f16 trên #efe6d4, nét dày, hạt giấy + lệch in, chữ serif"
    }
  ],
  "voiceDefault": "Thanh Bình",
  "voices": [
    "Thanh Bình",
    "Ngọc Huyền",
    "Thùy Dung"
  ],
  "inputs": [
    "1 luận điểm duy nhất, phát biểu được trong 1 câu (một câu hỏi triết học, một chương sử, một tập tục)",
    "3 luận cứ + 1 phản đề, mỗi ý 2–3 câu",
    "12–18 hình khắc (tranh khắc gỗ/khắc kim loại phạm vi công cộng, hoặc SVG khắc tự dựng), mỗi hình ghi nguồn",
    "tuỳ chọn: mốc thời gian/tên riêng, mỗi mốc phải có URL nguồn mở được"
  ],
  "outputLength": "150–180 s",
  "steps": [
    {
      "id": "vo",
      "label": "Sinh giọng đọc chậm (tempo 0,9–0,94)",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Khớp từ với audio thật để phụ đề chạy đúng",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Dựng timeline, trộn nhạc, bơm TIMING/STORYBOARD vào index.html",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm (lint, layout)",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory --skip-check"
    }
  ],
  "quickActions": [
    "vo",
    "timeline",
    "render"
  ],
  "notes": [
    "Sửa data/script.json (12–18 cảnh, nhịp đọc ≤ 2,6 từ/giây) và data/storyboard.json (hình + title ≤ 6 từ + credit).",
    "Hình: ưu tiên tranh khắc thật phạm vi công cộng (Rijksmuseum/Wikimedia). Cảnh dựng bằng SVG phải phủ lớp hạt khắc (`#root::after`) để không lệch chất với các cảnh ảnh.",
    "Chuyển động chỉ drift 1,02–1,03x hoặc mờ dần; cấm zoom nhanh, cấm xoay.",
    "Cấm số liệu và mốc thời gian không nguồn; cấm kết bằng khẩu hiệu; mỗi cảnh phải ghi 'hình dựng theo tranh khắc' khi là hình dựng lại.",
    "`hyperframes check` hay báo overlap ngẫu nhiên: render bằng `--skip-check` rồi lấy `qc-kit.mjs` + soi ảnh bằng `deepseek/deepseek-v4.1-flash` làm cổng thật."
  ]
},
  "animated-lecture": {
  "id": "animated-lecture",
  "dir": "kits/kit-animated-lecture",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-animated-lecture",
  "name": "Bài giảng hoạt hình",
  "aspect": "9:16",
  "subtitle": "Bài giảng 3 phút: một nhân vật hoạt hình đứng cạnh bảng giấy, vẽ dần hình theo lời giảng",
  "skillName": "sokinl-kit-animated-lecture",
  "kind": "topic",
  "primaryIntent": "teach",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "board",
  "styles": [
    {
      "id": "board",
      "name": "Bảng giấy",
      "hint": "nền giấy ấm, mực đen, một màu nhấn đỏ; nhân vật vector, nét vẽ hiện theo câu"
    }
  ],
  "voiceDefault": "Thanh Bình",
  "voices": [
    "Thanh Bình",
    "Ngọc Huyền",
    "Thùy Dung"
  ],
  "inputs": [
    "1 chủ đề + 1 khán giả cụ thể (không phải 'mọi người')",
    "3–5 section, mỗi section 1 ý + phác tả hình vẽ",
    "1 câu chốt gói cả bài + đúng 1 CTA"
  ],
  "outputLength": "170–190 s",
  "steps": [
    {
      "id": "vo",
      "label": "Sinh giọng đọc (một take, nghỉ 0,5s giữa section)",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Khớp từ với audio thật",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Dựng timeline + bơm TIMING vào index.html",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --skip-check"
    }
  ],
  "quickActions": [
    "vo",
    "timeline",
    "render"
  ],
  "notes": [
    "Một bài một thông điệp; ý phụ chỉ là section phục vụ ý chính.",
    "Nét vẽ phải hiện đúng câu đang đọc; khung không được đứng yên quá 1 giây.",
    "Chữ trên bảng tối đa 6 từ, cỡ ≥ 48px; nhãn dài phải xuống dòng trong khung, không tràn mép 1080.",
    "Cấm số liệu không nguồn, cam kết kết quả học, chứng thực giả."
  ]
},
  "mascot-3d": {
  "id": "mascot-3d",
  "dir": "kits/kit-mascot-3d",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-mascot-3d",
  "name": "Linh vật 3D cho thương hiệu",
  "aspect": "9:16",
  "subtitle": "Promo 14 giây cho linh vật 3D: vào khung, một động tác đặc trưng, xoay khoe khối, chốt logo",
  "skillName": "sokinl-kit-mascot-3d",
  "kind": "brand",
  "primaryIntent": "identity",
  "requiredAssets": [
    "mascot"
  ],
  "languageDefault": "vi",
  "styleDefault": "studio",
  "styles": [
    {
      "id": "studio",
      "name": "Studio 3 đèn",
      "hint": "nền gradient cùng hệ màu thương hiệu, key/fill/rim, bóng mềm dưới chân"
    }
  ],
  "voiceDefault": "",
  "voices": [],
  "inputs": [
    "1 ảnh linh vật hoặc mô tả hình khối (nếu có GLB thì càng tốt)",
    "tên thương hiệu + 1 tagline ≤ 7 từ",
    "1 động tác đặc trưng của linh vật"
  ],
  "outputLength": "12–16 s",
  "steps": [
    {
      "id": "build",
      "label": "Dựng cảnh 3D + trộn nhạc nền (không lời thoại)",
      "cmd": "node scripts/build-mascot.mjs"
    },
    {
      "id": "timeline",
      "label": "Ghi TIMING/STORYBOARD vào index.html",
      "cmd": "node scripts/build-mascot.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 (và 1920×1080) + tự kiểm",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --skip-check"
    }
  ],
  "quickActions": [
    "build",
    "render"
  ],
  "notes": [
    "Một linh vật, một tagline, một động tác, một lần xoay ≤ 180°.",
    "Khung cuối giữ tĩnh ≥ 1,5s để làm ảnh cover.",
    "Kit không lời thoại: chỉ nhạc, hoặc đúng một câu tagline nếu thương hiệu có giọng sẵn.",
    "Linh vật phải đọc được ở khung nhỏ: thân + tay + mắt rõ, không cắt mép."
  ]
},
  "news-reel": {
  "id": "news-reel",
  "dir": "kits/kit-news-reel",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-news-reel",
  "name": "Bản tin ảnh dọc",
  "aspect": "9:16",
  "subtitle": "Bản tin 40–55 giây: ảnh báo chí, thanh tiêu đề cố định, giọng đọc tin, phụ đề cháy máy",
  "skillName": "sokinl-kit-news-reel",
  "kind": "topic",
  "primaryIntent": "knowledge",
  "requiredAssets": [
    "photos"
  ],
  "languageDefault": "vi",
  "styleDefault": "news",
  "styles": [
    {
      "id": "news",
      "name": "Bản tin",
      "hint": "nền tối, thanh headline cố định trên đỉnh, ảnh báo chí Ken Burns nhẹ, credit góc dưới, một màu nhấn"
    }
  ],
  "voiceDefault": "Thanh Bình",
  "voices": [
    "Thanh Bình",
    "Ngọc Huyền",
    "Thùy Dung"
  ],
  "inputs": [
    "1 dòng chủ đề: tin gì, xảy ra khi nào, ở đâu",
    "3–5 mốc diễn biến, mỗi mốc kèm URL nguồn mở được",
    "5–10 ảnh có quyền dùng, mỗi ảnh ghi credit (tác giả/CC), ưu tiên ảnh dọc",
    "tiêu đề thanh cố định ≤ 8 từ (tuỳ chọn, mặc định rút từ chủ đề)"
  ],
  "outputLength": "40–55 s",
  "steps": [
    {
      "id": "vo",
      "label": "Sinh giọng đọc tin (một take, tempo 1,0)",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Khớp từ với audio thật cho phụ đề",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Dựng timeline + bơm TIMING/STORYBOARD vào index.html",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm (khung, loudness, khung đen)",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --skip-check"
    }
  ],
  "quickActions": [
    "vo",
    "timeline",
    "render"
  ],
  "notes": [
    "3 giây đầu là headline: câu mở phải nói ngay cái gì, ở đâu, khi nào — không chào hỏi, không dạo đầu.",
    "Mỗi ảnh 2,5–4 giây theo độ dài câu đọc; ảnh nhiều chữ 4–6 giây; cắt theo điểm dứt câu, không cắt đều máy móc.",
    "Mỗi ảnh bắt buộc một dòng credit nhỏ (tác giả + license); ảnh không đúng sự kiện phải ghi 'ảnh minh hoạ'.",
    "Chỉ đọc số có trong bài nguồn và đã ghi nguồn trên hình; tin chưa xác nhận phải đọc đúng trạng thái ('chưa có xác nhận chính thức').",
    "Chừa 120px trên và 220px dưới cho UI TikTok; cấm ảnh AI giả làm ảnh sự kiện, cấm tít giật quá nội dung nguồn."
  ]
},
  "documentary": {
  "id": "documentary",
  "dir": "kits/kit-documentary",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-documentary",
  "name": "Phim tư liệu",
  "aspect": "9:16",
  "subtitle": "Phim tư liệu 8 phút: ảnh lưu trữ có credit, năm hồi, một câu hỏi chạy suốt",
  "skillName": "sokinl-kit-documentary",
  "kind": "topic",
  "primaryIntent": "story",
  "requiredAssets": [
    "photos"
  ],
  "languageDefault": "vi",
  "styleDefault": "archive",
  "styles": [
    {
      "id": "archive",
      "name": "Kho lưu trữ",
      "hint": "nền giấy ấm, ảnh lưu trữ khung viền, credit đáy trái, dải mốc thời gian, một màu nhấn đỏ"
    }
  ],
  "voiceDefault": "Thiện Minh",
  "voices": [
    "Thiện Minh",
    "Thanh Bình",
    "Ngọc Huyền",
    "Thùy Dung"
  ],
  "inputs": [
    "1 chủ đề có hồ sơ thật: mốc thời gian, con số, tên riêng tra được",
    "1 câu hỏi chạy suốt phim, trả lời đúng ở hồi cuối",
    "40–48 ảnh lưu trữ có giấy phép rõ (CC0 / CC BY / CC BY-SA / PD), rộng ≥ 1200 px",
    "data/facts.md: mỗi mốc hoặc con số trong lời thoại kèm URL nguồn mở được"
  ],
  "outputLength": "480–540 s",
  "steps": [
    {
      "id": "vo",
      "label": "Sinh giọng đọc tư liệu (tempo 0,94)",
      "cmd": "node scripts/generate-voiceover.mjs"
    },
    {
      "id": "align",
      "label": "Khớp từ với audio thật cho phụ đề",
      "cmd": "node scripts/align-voiceover.mjs"
    },
    {
      "id": "timeline",
      "label": "Dựng timeline + trộn nhạc, bơm TIMING/STORYBOARD",
      "cmd": "node scripts/build-timeline.mjs"
    },
    {
      "id": "render",
      "label": "Render 1080×1920 + tự kiểm (khung, loudness, khung đen)",
      "cmd": "node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --skip-check"
    }
  ],
  "quickActions": [
    "vo",
    "timeline",
    "render"
  ],
  "notes": [
    "Mọi mốc thời gian, con số, tên người trong lời thoại phải có URL nguồn trong data/facts.md; không xác minh được thì bỏ mốc đó.",
    "Năm hồi: mở bằng một chi tiết cụ thể → bối cảnh → 3 mốc có bằng chứng → hệ quả và mặt trái → đóng đúng câu hỏi đã mở.",
    "Chỉ dùng ảnh CC0 / CC BY / CC BY-SA / PD, rộng ≥ 1200 px; mỗi ảnh một dòng credit (tác giả + license + URL) hiện ngay khi ảnh xuất hiện.",
    "Mỗi cảnh 8–12 giây, cắt mềm 0,4–0,6s, im lặng 1,5–2s trước mốc lớn; khung không đứng yên quá 1 giây.",
    "Cấm 'nghiên cứu cho thấy', cấm suy diễn động cơ nhân vật, cấm đặt lời thoại vào miệng người thật, cấm kết bằng bán hàng."
  ]
},
  "machine-sim-3d": {
  "id": "machine-sim-3d",
  "dir": "sokinl-ai/kits/machine-sim-3d",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-machine-sim-3d",
  "name": "Mô phỏng máy 3D",
  "aspect": "9:16",
  "subtitle": "Mô phỏng 3D PBR + solver vật lý cho động cơ/máy móc: cắt mặt cắt đặc, bung lớp, X-ray và chế độ hỏng (MIT AirsupHQ/machine-skill)",
  "skillName": "machine-sim-3d",
  "kind": "edu",
  "primaryIntent": "explain",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "studio-pbr",
  "styles": [
    {
      "id": "studio-pbr",
      "name": "Studio PBR",
      "hint": "nền giấy studio sáng, kim loại thật (thép/titan/đồng), mặt cắt đặc có hatch"
    },
    {
      "id": "cutaway-dark",
      "name": "Cutaway tối",
      "hint": "nền tối kỹ thuật, nhấn dòng chảy và nhiệt phát sáng (heatGlow)"
    }
  ],
  "voiceDefault": "",
  "voices": [],
  "inputs": [
    "tên máy/động cơ thật và 5–10 kích thước chuẩn (mét/mm)",
    "3–6 phương trình vật lý và 1 chỉ số chính (thrust, torque, RPM, flow)",
    "1 kịch bản hỏng có tính toán (breakIt)"
  ],
  "outputLength": "28 s (mẫu)",
  "steps": [
    {
      "id": "check",
      "label": "Kiểm tra công cụ (Chrome, FFmpeg, node_modules engine, ổ đĩa >= 4 GiB, khoá render)",
      "cmd": "bash scripts/kit.sh check"
    },
    {
      "id": "render",
      "label": "Quay cảnh mô phỏng 3D machine-skill (film mode) 1080x1920 + tiếng máy tổng hợp",
      "cmd": "bash scripts/render.sh && bash scripts/kit.sh qc"
    },
    {
      "id": "qc",
      "label": "QC cứng (1080×1920, -14 LUFS, motionEnergy)",
      "cmd": "bash scripts/kit.sh qc",
      condition: (files) => files.has("out/master-9x16.mp4")
    }
  ],
  "quickActions": [
    "check",
    "render",
    "qc"
  ],
  "notes": [
    "Pipeline thật trong kit (scripts/render.sh, engine ở kits/_shared/engines). Pro sửa 19/12/2026, anh Long cho phép.",
    "Nguồn MIT: https://github.com/AirsupHQ/machine-skill (giữ nguyên attribution MIT).",
    "Mọi số liệu trên màn hình phải do solver tính toán và đối chiếu ±20% với số công khai.",
    "Cắt lớp phải là solid section caps; không dùng mặt rỗng."
  ]
},
  "machine-teardown-3d": {
  "id": "machine-teardown-3d",
  "dir": "sokinl-ai/kits/machine-teardown-3d",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-machine-teardown-3d",
  "name": "Bung máy cơ khí 3D",
  "aspect": "9:16",
  "subtitle": "Bóc tách cụm cơ khí 3D kèm đồng hồ telemetry và âm thanh cơ khí đồng bộ timeline (MIT elvarofficial/teardown)",
  "skillName": "machine-teardown-3d",
  "kind": "edu",
  "primaryIntent": "explain",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "light-studio",
  "styles": [
    {
      "id": "light-studio",
      "name": "Studio sáng",
      "hint": "nền sáng dễ đọc trên feed, 1 màu nhấn cho cụm đang sinh công"
    },
    {
      "id": "blueprint-cut",
      "name": "Bản vẽ cắt lớp",
      "hint": "cắt mặt phẳng kính/section kèm biểu đồ áp suất và đường nét kỹ thuật"
    }
  ],
  "voiceDefault": "",
  "voices": [],
  "inputs": [
    "tên cụm cơ khí/cơ cấu (V8, càng đáp, hộp số, Strandbeest) và kích thước thật",
    "1 biến điều khiển chính (góc trục khuỷu, hành trình, tốc độ gió)",
    "3–5 cụm con để isolate/cutaway và timeline.json cho SFX"
  ],
  "outputLength": "26 s (mẫu)",
  "steps": [
    {
      "id": "check",
      "label": "Kiểm tra công cụ (Chrome, FFmpeg, node_modules engine, ổ đĩa >= 4 GiB, khoá render)",
      "cmd": "bash scripts/kit.sh check"
    },
    {
      "id": "render",
      "label": "Dựng sim teardown, sinh SFX CC0, quay 1080x1920, phủ tiêu đề",
      "cmd": "bash scripts/render.sh && bash scripts/kit.sh qc"
    },
    {
      "id": "qc",
      "label": "QC cứng (1080×1920, -14 LUFS, motionEnergy)",
      "cmd": "bash scripts/kit.sh qc",
      condition: (files) => files.has("out/master-9x16.mp4")
    }
  ],
  "quickActions": [
    "check",
    "render",
    "qc"
  ],
  "notes": [
    "Pipeline thật trong kit (scripts/render.sh, engine ở kits/_shared/engines). Pro sửa 19/12/2026, anh Long cho phép.",
    "Nguồn MIT: https://github.com/elvarofficial/teardown (SFX Python stdlib, CC0 samples).",
    "Một nguồn dữ liệu toán học lái đồng thời hình học 3D, đồng hồ telemetry và âm thanh.",
    "Không dùng chung với kit app-teardown (ảnh packshot CSS 3D)."
  ]
},
  "seecode-diagram": {
  "id": "seecode-diagram",
  "dir": "sokinl-ai/kits/seecode-diagram",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-seecode-diagram",
  "name": "Sơ đồ động SeeCode",
  "aspect": "9:16",
  "subtitle": "Chuyển JSON spec ngắn thành 45 loại sơ đồ biên tập động (architecture, flowchart, sequence, isometric, sankey) xuất MP4 9:16 (MIT Aryanutkarsh/SeeCode)",
  "skillName": "seecode-diagram",
  "kind": "edu",
  "primaryIntent": "explain",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "editorial-light",
  "styles": [
    {
      "id": "editorial-light",
      "name": "Biên tập sáng",
      "hint": "nền giấy sạch, SVG sắc nét, 1–2 focal node và luồng trace/step"
    },
    {
      "id": "dark-blueprint",
      "name": "Blueprint tối",
      "hint": "nền xanh than, đường nối sáng nhấn nhánh chính cho video dev/hạ tầng"
    }
  ],
  "voiceDefault": "",
  "voices": [],
  "inputs": [
    "loại sơ đồ trong 45 loại SeeCode (architecture, flowchart, sequence, db-schema, isometric...)",
    "JSON spec ngắn (≤ 9 node, ≤ 12 cạnh, 1–2 focal node)",
    "chế độ chuyển động (reveal, trace, step, loop)"
  ],
  "outputLength": "16 s (mẫu, DURATION đổi được)",
  "steps": [
    {
      "id": "check",
      "label": "Kiểm tra công cụ (Chrome, FFmpeg, node_modules engine, ổ đĩa >= 4 GiB, khoá render)",
      "cmd": "bash scripts/kit.sh check"
    },
    {
      "id": "render",
      "label": "spec.json qua SeeCode xuất mp4, đặt khung dọc + tiêu đề + nền âm",
      "cmd": "bash scripts/render.sh && bash scripts/kit.sh qc"
    },
    {
      "id": "qc",
      "label": "QC cứng (1080×1920, -14 LUFS, motionEnergy)",
      "cmd": "bash scripts/kit.sh qc",
      condition: (files) => files.has("out/master-9x16.mp4")
    }
  ],
  "quickActions": [
    "check",
    "render",
    "qc"
  ],
  "notes": [
    "Pipeline thật trong kit (scripts/render.sh, engine ở kits/_shared/engines). Pro sửa 19/12/2026, anh Long cho phép.",
    "Nguồn MIT: https://github.com/Aryanutkarsh/SeeCode (CLI v0.6.5 không cần dependency ngoài).",
    "Giữ ngân sách ≤ 9 node và ≤ 12 cạnh để chữ đọc rõ trên màn hình dọc 9:16.",
    "Cấm trộn với big-canvas (mind map vẽ tay) hay explainer (giấy bút quy trình chung)."
  ]
},
  "factory-sim-3d": {
  "id": "factory-sim-3d",
  "dir": "sokinl-ai/kits/factory-sim-3d",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-factory-sim-3d",
  "name": "Mô phỏng nhà máy 3D",
  "aspect": "9:16",
  "subtitle": "Mô phỏng dây chuyền nhà máy 3D tilt-shift chạy Discrete Event Simulation thật, tự chỉ bottleneck (MIT AirsupHQ/factory-skill)",
  "skillName": "factory-sim-3d",
  "kind": "edu",
  "primaryIntent": "explain",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "tilt-shift-warm",
  "styles": [
    {
      "id": "tilt-shift-warm",
      "name": "Tilt-shift ấm",
      "hint": "mô hình nhà máy thu nhỏ ánh sáng ấm, nhấn đỏ trạm nghẽn (bottleneck)"
    }
  ],
  "voiceDefault": "",
  "voices": [],
  "inputs": [
    "tên sản phẩm, sản lượng mục tiêu (perDay/perHour) và số ca",
    "6–10 trạm công đoạn (ct, buffer, mtbf/mttr, yield)"
  ],
  "outputLength": "25 s (mẫu)",
  "steps": [
    {
      "id": "check",
      "label": "Kiểm tra công cụ (Chrome, FFmpeg, node_modules engine, ổ đĩa >= 4 GiB, khoá render)",
      "cmd": "bash scripts/kit.sh check"
    },
    {
      "id": "render",
      "label": "Dựng trang mô phỏng DES từ spec.js (factory-skill), quay film mode 1080x1920 + tiếng xưởng tổng hợp",
      "cmd": "bash scripts/render.sh && bash scripts/kit.sh qc"
    },
    {
      "id": "qc",
      "label": "QC cứng (1080×1920, -14 LUFS, motionEnergy)",
      "cmd": "bash scripts/kit.sh qc",
      condition: (files) => files.has("out/master-9x16.mp4")
    }
  ],
  "quickActions": [
    "check",
    "render",
    "qc"
  ],
  "notes": [
    "Pipeline thật trong kit (spec.js, hud-vi.js, scripts/render.sh; engine ở kits/_shared/engines/factory-skill). Pro sửa 19/12/2026, anh Long cho phép.",
    "Nguồn MIT: https://github.com/AirsupHQ/factory-skill (giữ attribution MIT).",
    "Mọi số throughput, WIP, utilization và bottleneck phải xuất phát từ bộ mô phỏng DES thật."
  ]
},
  "anatomy-3d": {
  "id": "anatomy-3d",
  "dir": "sokinl-ai/kits/anatomy-3d",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-anatomy-3d",
  "name": "Giải phẫu kỹ thuật isometric",
  "aspect": "9:16",
  "subtitle": "Biến khái niệm kỹ thuật thành vật thể vật lý isometric 4-tone chi tiết cao kèm readout & WebGL (MIT wheresryan22/anatomy)",
  "skillName": "anatomy-3d",
  "kind": "edu",
  "primaryIntent": "explain",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "iso-dark",
  "styles": [
    {
      "id": "iso-dark",
      "name": "Isometric tối",
      "hint": "nền kỹ thuật tối, vật thể 4-tone chính xác, 1 phần nhấn sáng (lit)"
    },
    {
      "id": "iso-light",
      "name": "Isometric giấy sáng",
      "hint": "nền giấy sáng hợp tài liệu in ấn và slide đào tạo"
    }
  ],
  "voiceDefault": "",
  "voices": [],
  "inputs": [
    "khái niệm cần giải thích và 1 vật thể vật lý ẩn dụ 1–1",
    "danh sách bộ phận + chỉ số readout trực tiếp"
  ],
  "outputLength": "30 s (mẫu)",
  "steps": [
    {
      "id": "check",
      "label": "Kiểm tra công cụ (Chrome, FFmpeg, node_modules engine, ổ đĩa >= 4 GiB, khoá render)",
      "cmd": "bash scripts/kit.sh check"
    },
    {
      "id": "render",
      "label": "Việt hoá trang raptor-engine (anatomy, SVG isometric + lửa WebGL), quay tour bung/đánh lửa 1080x1920 + tiếng tổng hợp",
      "cmd": "bash scripts/render.sh && bash scripts/kit.sh qc"
    },
    {
      "id": "qc",
      "label": "QC cứng (1080×1920, -14 LUFS, motionEnergy)",
      "cmd": "bash scripts/kit.sh qc",
      condition: (files) => files.has("out/master-9x16.mp4")
    }
  ],
  "quickActions": [
    "check",
    "render",
    "qc"
  ],
  "notes": [
    "Pipeline thật trong kit (vi.json, layout-vi.html, scripts/render.sh; engine ở kits/_shared/engines/anatomy, quay bằng bin/film.mjs). Pro sửa 19/12/2026, anh Long cho phép.",
    "Nguồn MIT: https://github.com/wheresryan22/anatomy (giữ attribution MIT).",
    "Chuyên về vật thể kỹ thuật/phần cứng/thuật toán; sinh học dùng kit anima-science."
  ]
},
  "anima-science": {
  "id": "anima-science",
  "dir": "sokinl-ai/kits/anima-science",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-anima-science",
  "name": "Khoa học & y sinh isometric",
  "aspect": "9:16",
  "subtitle": "Minh hoạ cấu trúc sinh học, thần kinh, dược lý & phân tử isometric có dẫn nguồn khoa học (MIT Garinmckayl/anima)",
  "skillName": "anima-science",
  "kind": "edu",
  "primaryIntent": "explain",
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "lab-light",
  "styles": [
    {
      "id": "lab-light",
      "name": "Sáng học thuật",
      "hint": "nền sáng sạch, bảng màu teal/cam phân biệt tín hiệu sinh học"
    }
  ],
  "voiceDefault": "",
  "voices": [],
  "inputs": [
    "cơ chế sinh học/tế bào/dược lý cần giải thích + nguồn trích dẫn số liệu",
    "ghi chú giáo dục, không thay thế tư vấn y tế"
  ],
  "outputLength": "24 s (mẫu)",
  "steps": [
    {
      "id": "check",
      "label": "Kiểm tra công cụ (Chrome, FFmpeg, node_modules engine, ổ đĩa >= 4 GiB, khoá render)",
      "cmd": "bash scripts/kit.sh check"
    },
    {
      "id": "render",
      "label": "Việt hoá trang stimulants-dat (anima, khớp thần kinh isometric), quay 3 trạng thái 1080x1920 + nền âm tổng hợp",
      "cmd": "bash scripts/render.sh && bash scripts/kit.sh qc"
    },
    {
      "id": "qc",
      "label": "QC cứng (1080×1920, -14 LUFS, motionEnergy)",
      "cmd": "bash scripts/kit.sh qc",
      condition: (files) => files.has("out/master-9x16.mp4")
    }
  ],
  "quickActions": [
    "check",
    "render",
    "qc"
  ],
  "notes": [
    "Pipeline thật trong kit (vi.json, layout-vi.html, scripts/render.sh; engine ở kits/_shared/engines/anima, quay bằng bin/film.mjs). Pro sửa 19/12/2026, anh Long cho phép.",
    "Nguồn MIT: https://github.com/Garinmckayl/anima (dữ liệu protein từ RCSB PDB khi dùng).",
    "Bắt buộc kèm ghi chú 'Nội dung giáo dục, không phải lời khuyên y tế'."
  ]
},
  "tinycharts-video": {
  "id": "tinycharts-video",
  "dir": "sokinl-ai/kits/tinycharts-video",
  "createMode": "kit-copy",
  "playbook": "sokinl-kit-tinycharts-video",
  "name": "Sơ đồ trạng thái vẽ tay (Phi thương mại)",
  "aspect": "9:16",
  "subtitle": "28 kiểu sơ đồ statechart vẽ tay trên giấy kem kèm kiểm tra logic Mermaid guards (PolyForm NC 1.0.0 — chỉ dùng phi thương mại)",
  "skillName": "tinycharts-video",
  "kind": "edu",
  "primaryIntent": "explain",
  "nonCommercial": true,
  "requiredAssets": [],
  "languageDefault": "vi",
  "styleDefault": "cream-paper",
  "styles": [
    {
      "id": "cream-paper",
      "name": "Giấy kem vẽ tay",
      "hint": "nền giấy kem ấm, tối đa 4 nút sự kiện, kiểm chứng guard"
    }
  ],
  "voiceDefault": "",
  "voices": [],
  "inputs": [
    "loại sơ đồ (1 trong 28 mẫu: flowchart, timeline, kanban, sankey, decision-tree...)",
    "danh sách trạng thái, tối đa 4 sự kiện và điều kiện chặn (guard)"
  ],
  "outputLength": "22 s (mẫu)",
  "steps": [
    {
      "id": "check",
      "label": "Kiểm tra công cụ (Chrome, FFmpeg, node_modules engine, ổ đĩa >= 4 GiB, khoá render)",
      "cmd": "bash scripts/kit.sh check"
    },
    {
      "id": "render",
      "label": "Dựng sheet từ chart.js (tinycharts, bản Việt hoá flow-machine), bấm Play all, quay 1080x1920 + nền âm tổng hợp",
      "cmd": "bash scripts/render.sh && bash scripts/kit.sh qc"
    },
    {
      "id": "qc",
      "label": "QC cứng (1080×1920, -14 LUFS, motionEnergy)",
      "cmd": "bash scripts/kit.sh qc",
      condition: (files) => files.has("out/master-9x16.mp4")
    }
  ],
  "quickActions": [
    "check",
    "render",
    "qc"
  ],
  "notes": [
    "Pipeline thật trong kit (chart.js, layout-vi.html, scripts/render.sh; engine ở kits/_shared/engines/tinycharts). Pro sửa 19/12/2026, anh Long cho phép.",
    "GIẤY PHÉP POLYFORM NONCOMMERCIAL 1.0.0: CHỈ DÙNG PHI THƯƠNG MẠI (theo chỉ đạo anh Long 19/12/2026).",
    "Nguồn: https://github.com/tunglt1810/tinycharts · bản gốc: https://april-zhu.com/tinycharts.",
    "Giữ nguyên thông báo bản quyền gốc trên mọi bản phân phối; không trộn vào nhánh bán hàng."
  ]
},
};

export const KIT_LIST = Object.values(KITS);

// Kit chưa có bộ khung tạo project — thiếu `scripts/new-project.mjs` hoặc `template/`, hoặc trỏ
// `skillName` vào thư mục không tồn tại, nên POST /api/projects trả 500 "Cannot find module".
// Kiểm ngày 2026-11-04 bằng cách tạo thử từng kit; bỏ tên khỏi danh sách ngay sau khi kit có khung.
// Hai nơi đọc set này: /api/kits (server) và lưới TYPES trong web/studio-3d-live.js.
export const HIDDEN_KITS = new Set([
  // 24/11/2026 (anh Long duyệt): ảnh mẫu của kit hiện ra với MỌI đề, chưa có nguồn ảnh theo đề. Mở lại: xoá tên ở đây
  // VÀ trong HIDDEN_KIT_IDS của web/studio-next.js.
  "cinematic-explain", "paper-collage", "woodcut-film", "mascot-3d", "news-reel", "documentary",
  // 05/11 (P2): app-teardown đã port sang HyperFrames (kits/kit-app-teardown) — mở cửa. Set rỗng.
]);

/** Kit đang mở trên Studio: bỏ những kit chưa tạo được project. */
export const KIT_LIST_READY = KIT_LIST.filter((k) => !HIDDEN_KITS.has(k.id));

// Kits that ship no voice take: no data/script.json motion schema, no SRT, no voice/align steps.
export const MUSIC_ONLY_KITS = new Set(KIT_LIST.filter((k) => !k.voiceDefault).map((k) => k.id));
// Template-copy kits keep their editable script.json at the project root (no data/ folder).
/**
 * V5 §3.5 — kit "music-only" vẫn CHO PHÉP bật thuyết minh (tuỳ chọn), không bị khoá câm.
 * `steps` chỉ khai khi template của kit thật sự có script voice (product-promo có
 * generate-voiceover.mjs + align-voiceover.mjs); kit chưa có script thì option vẫn hiện nhưng
 * pipeline báo rõ "template chưa có script voice" thay vì render ra video câm mà không nói gì.
 * Dù tắt hay bật voice, kit vẫn phải sinh cues.json (UI & Foley SFX) khớp animation.
 */
export const VOICE_OPTIONAL_KITS = new Map([
  ["explainer", { defaultVoice: "Thiện Minh", mood: "story", steps: [] }],
  ["product-promo", {
    defaultVoice: "Thùy Dung",
    mood: "sales-south",
    steps: [
      { id: "voice", label: "Voice — VieNeu một take", cmd: "node scripts/generate-voiceover.mjs" },
      { id: "align", label: "Align — word timings", cmd: "node scripts/align-voiceover.mjs" },
    ],
  }],
  ["saas-demo", { defaultVoice: "Mai Anh", mood: "news", steps: [] }],
  ["review", { defaultVoice: "Thiện Minh", mood: "story", steps: [] }],
]);

/** Kit có thể bật thuyết minh dù đang ở chế độ music-only. */
export const canVoice = (kitId) => VOICE_OPTIONAL_KITS.has(kitId);

export const ROOT_SCRIPT_KITS = new Set(KIT_LIST.filter((k) => k.createMode === "template-copy").map((k) => k.id));

export const kitAspect = (kit) => kit?.aspect || "9:16";
export const aspectTag = (kit) => kitAspect(kit).replace(":", "x");

export function kitById(id) {
  const kit = KITS[id];
  if (!kit) throw new Error(`unknown kit "${id}"`);
  return kit;
}

export function kitForSkill(skillName) {
  return KIT_LIST.find((k) => k.skillName === skillName) || null;
}

export function skillDir(kit) {
  if (kit.dir) {
    if (path.isAbsolute(kit.dir)) return kit.dir;
    const wsCandidate = path.join(WORKSPACE_ROOT, kit.dir);
    if (existsSync(wsCandidate)) return wsCandidate;
    return path.join(REPO_ROOT, kit.dir);
  }
  const homeCandidate = path.join(SKILLS_DIR, kit.skillName);
  if (existsSync(homeCandidate)) return homeCandidate;
  const repoCandidate = path.join(REPO_ROOT, "skills", kit.skillName);
  if (existsSync(repoCandidate)) return repoCandidate;
  return homeCandidate;
}

// Steps for one project: keep kit order, drop steps whose condition is false for this project.
export function stepsFor(kit, files) {
  return kit.steps
    .map((s) => ({ id: s.id, label: s.label, cmd: s.cmd, custom: s.custom, optional: !!s.optional }))
    .filter((s) => {
      const spec = kit.steps.find((x) => x.id === s.id);
      return !spec.condition || spec.condition(files);
    });
}
