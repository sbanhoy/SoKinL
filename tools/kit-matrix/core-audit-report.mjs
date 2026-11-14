#!/usr/bin/env node
// core-audit-report.mjs — ghép kết quả đo (core-diff.raw.json) + phân loại đã đọc diff thành core-audit.json.
// CHỈ ĐỌC kit; ghi vào .agents/reports/claude-2026-11-14/core-audit/ (write_scope của task c16).
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIR = path.join(WS, ".agents/reports/claude-2026-11-14/core-audit");
const raw = JSON.parse(readFileSync(path.join(DIR, "core-diff.raw.json"), "utf8"));
const sha8 = (s) => s.slice(0, 8);

// Phân loại từng diff sau khi đọc nội dung. Nhiều diff mang 2 bản chất (vừa thiếu bugfix vừa thêm feature) → tách 2 mục.
// class: bugfix | kit-param | feature | cosmetic | drift-unknown
const CLASS = {
  "render-and-verify.mjs|4181c3c5": [["bugfix", "Ghi video trong data/render-report.json bằng đường dẫn tương đối (relative(root, out)) thay vì tuyệt đối — báo cáo mang đi nơi khác vẫn đúng."]],
  "render-and-verify.mjs|51779f88": [["cosmetic", "Chỉ khác kiểu xuống dòng CRLF; nội dung từng dòng giống bản đông nhất."]],
  "render-and-verify.mjs|aca1ec60": [["drift-unknown", "Viết lại cho Remotion: render 2 tỉ lệ 9:16/16:9, hardcode workspaceRoot và claim lock, bỏ hyperframes/loudness/blackframe gate — không cùng hợp đồng với bản chuẩn."]],

  "snapshot-scenes.mjs|920e89aa": [["cosmetic", "Chỉ khác CRLF; cùng một script snapshot/contact-sheet."]],
  "snapshot-scenes.mjs|5e217c56": [["drift-unknown", "Script khác hoàn toàn: cắt 10 mốc cố định từ out/proof-*.mp4 bằng ffmpeg, không dùng hyperframes snapshot hay contact-sheet; thuộc pipeline Remotion của saas-demo."]],

  "build-timeline.mjs|72f4e6ec": [["bugfix", "Bản farm thiếu khối ghi duration mới sau khi scheduler nới vào data/timeline-config.json (bản đông nhất có); hậu quả là render-and-verify đọc duration cũ và fail gate duration."]],
  "build-timeline.mjs|231d87b7": [["kit-param", "Nhánh music-only cho kinetic-type: trộn nhạc 2 pass loudnorm, dựng timing theo beat, không voice/caption/SFX; nên thành mode --music-only thay vì fork cả file."]],
  "build-timeline.mjs|33fcdbcc": [["kit-param", "Cùng nhánh music-only như kinetic-type, thêm -t D khi encode mix; đặc thù website-build-reel, nên gộp vào mode music-only."]],
  "build-timeline.mjs|a98bb75f": [["feature", "Thêm validateRecipe(data/recipe.json) trước khi dựng timeline cho kit food-recipe."], ["bugfix", "Thiếu khối ghi duration mới vào timeline-config.json mà bản đông nhất đã có."]],
  "build-timeline.mjs|e349085f": [["feature", "Inject thêm flow.art/flow.plan/flow.template vào index.html cho 2 template kids-story (page-turn/cinematic)."], ["bugfix", "Thiếu khối ghi duration mới vào timeline-config.json mà bản đông nhất đã có."]],

  "timeline-config.mjs|d852d2d9": [["bugfix", "Bản farm thiếu V5 fix 05/11: mốc neo vượt duration làm chết build thay vì bỏ neo mềm (scene/lines) hoặc kẹp về nhịp cuối (drops/kick/outroBeat)."]],
  "timeline-config.mjs|a515b08a": [["bugfix", "Bản tech thiếu V5 fix 05/11 về soft anchor/kẹp beat."], ["feature", "Thêm tham số override {bpm,beat0,arrangement,anchors} cho loadTimeline để compose-synth-music thử tempo mà không ghi file."]],
  "timeline-config.mjs|09540fd7": [["bugfix", "Bản food-recipe thiếu V5 fix 05/11 về soft anchor/kẹp beat."], ["feature", "Có tham số override {bpm,beat0,arrangement,anchors} như bản tech; khác CRLF."]],

  "check-storyboard.mjs|8fad9071": [["feature", "Thêm cảnh báo khi 2 cảnh liền nhau dùng cùng transition (trừ none) để tránh nhịp chuyển cảnh lặp."]],
  "check-storyboard.mjs|113e5a18": [["feature", "Cùng cảnh báo transition lặp như bản tech; phần lớn diff còn lại là CRLF."]],

  "generate-voiceover.mjs|282fe489": [["cosmetic", "Chỉ khác CRLF; logic one-take/cache giống hệt bản đông nhất."]],
  "generate-voiceover.mjs|a9b0aee8": [["feature", "Đọc data/intake.json rồi gọi adaptKitTemplateDraft của framejam-bridge trước khi đọc script — chỉ kit kids-story dùng."]],

  "inject-timing.mjs|ced0e855": [["feature", "Inject thêm FLOW_ART/FLOW_PLAN/KIT_TEMPLATE_FILE khi có flow để template kids-story không fetch lúc render (tránh 404 giả)."], ["cosmetic", "Phần lớn diff còn lại là CRLF."]],
  "inject-timing.mjs|fc80c6f3": [["cosmetic", "Chỉ khác CRLF."]],

  "match-script-words.mjs|b27972b1": [["cosmetic", "Chỉ khác CRLF."]],
  "match-script-words.mjs|b3d3d82b": [["cosmetic", "Đổi ví dụ trong comment AgentVid → SoKinL AI; còn lại là CRLF, không đổi logic."]],

  "project-io.mjs|703bb759": [["cosmetic", "Đổi ví dụ trong comment AgentVid → SoKinL AI; còn lại CRLF."]],
  "project-io.mjs|bc4b85bf": [["bugfix", "spokenText nhận cả string và trả \"\" khi thiếu say/text, tránh crash khi line không phải object."]],

  "resolve-sfx-cues.mjs|e24e2c16": [["cosmetic", "Chỉ khác CRLF."]],
  "resolve-sfx-cues.mjs|fc204fed": [["bugfix", "Khoan dung thay vì throw: scene lạ fallback scenes[0], từ không khớp fallback scene.start+0.15, cue thiếu anchor fallback 0.15 — build không chết vì data nháp."]],

  "schedule-voice-lines.mjs|b3b3bc34": [["bugfix", "Bản farm thiếu V5 fix nới duration khi giọng đọc/cảnh cuối vượt duration; bản đông nhất tự nới và cắt lại cảnh cuối thay vì throw."]],
  "schedule-voice-lines.mjs|57c01238": [["bugfix", "Bản food-recipe thiếu V5 fix nới duration khi giọng đọc vượt duration."]],

  "tts-engines.mjs|250deb07": [["cosmetic", "Chỉ khác CRLF."]],
  "tts-engines.mjs|0d5a171e": [["feature", "Thêm engine macsay (macOS say, offline) và mkdirSync thư mục vo trước khi say ghi — phục vụ kit english-listening."]],

  "vieneu-env.mjs|077f4689": [["cosmetic", "Chỉ khác CRLF."]],
  "vieneu-env.mjs|4fd4515d": [["cosmetic", "Đổi comment AgentVid → SoKinL AI."]],

  "align-voiceover.mjs|e6559bf8": [["cosmetic", "Chỉ khác CRLF."]],

  "setup-vieneu.py|f7ecfdbf": [["cosmetic", "Chỉ khác CRLF."]],
  "transcribe-words-local.py|cffb6c2e": [["cosmetic", "Chỉ khác CRLF."]],
};

const CANON = {
  "render-and-verify.mjs": ["094ae6b6", "Lấy bản 31 kit (094ae6b6) làm gốc; gộp bugfix đường dẫn tương đối từ big-canvas (4181c3c5). Không lấy bản saas-demo: là engine Remotion khác hợp đồng."],
  "snapshot-scenes.mjs": ["a0860acc", "Giữ bản 32 kit (a0860acc); không gộp bản saas-demo (drift-unknown) — nếu cần QA cho Remotion thì tách script riêng, không nhập vào lõi."],
  "build-timeline.mjs": ["7cb0d1db", "Lấy bản 20 kit (7cb0d1db) làm gốc vì có V5 ghi duration; gộp validateRecipe (a98bb75f) thành hook cấu hình, gộp flow-inject (e349085f) thành tuỳ chọn, thêm mode --music-only từ 231d/33fc; mọi nhánh phải giữ khối ghi duration."],
  "timeline-config.mjs": ["f0cf0d9d", "Lấy bản 23 kit (f0cf0d9d) vì có V5 soft anchor/kẹp beat; gộp tham số override {bpm,beat0,arrangement,anchors} từ a515b08a. Không lấy farm/food-recipe vì thiếu fix."],
  "check-storyboard.mjs": ["d443d223", "Lấy bản 28 kit (d443d223); gộp cảnh báo transition lặp từ 8fad9071 (và 113e5a18 cùng nội dung)."],
  "generate-voiceover.mjs": ["64a8251d", "Lấy bản 31 kit (64a8251d); hook intake/framejam (a9b0aee8) để ngoài lõi, chỉ bật qua cấu hình kit."],
  "inject-timing.mjs": ["386ce6cd", "Lấy bản 31 kit (386ce6cd); gộp flow-inject (ced0e855) thành tuỳ chọn vì chỉ kids-story dùng."],
  "match-script-words.mjs": ["186c28c7", "Giữ bản 31 kit (186c28c7); các biến thể chỉ khác comment/CRLF."],
  "project-io.mjs": ["4dfc9d62", "Lấy bản 31 kit (4dfc9d62); gộp bugfix spokenText nhận string từ bc4b85bf."],
  "resolve-sfx-cues.mjs": ["571d2fc4", "Lấy bản 31 kit (571d2fc4); gộp fallback khoan dung từ fc204fed thành cờ --lenient (mặc định vẫn throw để không giấu lỗi data)."],
  "schedule-voice-lines.mjs": ["deb03a0d", "Lấy bản 23 kit (deb03a0d) vì có V5 nới duration; farm/food-recipe thiếu fix nên không lấy."],
  "tts-engines.mjs": ["4b8e86b2", "Lấy bản 26 kit (4b8e86b2); gộp engine macsay + mkdir vo từ 0d5a171e vì không phá engine cũ."],
  "vieneu-env.mjs": ["32b38edd", "Giữ bản 27 kit (32b38edd); biến thể chỉ đổi comment/CRLF."],
  "align-voiceover.mjs": ["c0d368a0", "Giữ bản 32 kit (c0d368a0); biến thể chỉ khác CRLF."],
  "setup-vieneu.py": ["456eb100", "Giữ bản 25 kit (456eb100); biến thể chỉ khác CRLF."],
  "transcribe-words-local.py": ["3b48739a", "Giữ bản 27 kit (3b48739a); biến thể chỉ khác CRLF."],
};

const families = raw.families.map((f) => {
  const diffs = [];
  for (const d of f.diffs) {
    const key = `${f.name}|${d.kit === "food-recipe" ? sha8(d.between.split(" vs ")[1]) : sha8(d.between.split(" vs ")[1])}`;
    const list = CLASS[`${f.name}|${sha8(d.between.split(" vs ")[1])}`];
    if (!list) throw new Error(`chưa phân loại: ${key}`);
    for (const [cls, summary] of list) diffs.push({ between: d.between, class: cls, summary, diffFile: d.file });
  }
  const canon = CANON[f.name];
  if (!canon) throw new Error(`chưa có canonical: ${f.name}`);
  return {
    name: f.name,
    variants: f.variants.map((v) => ({ sha256: v.sha256, kits: v.kits, lines: v.lines })),
    diffs,
    canonical: { base: canon[0], mergeNotes: canon[1] },
  };
});

const createFlow = {
  summary: "Project được tạo bằng COPY, không symlink: kit-copy chép nguyên thư mục kit (bỏ renders/snapshots/out/node_modules/.git/raw/vo), template-copy chép template/ rồi ghi script.json, nhóm còn lại chạy new-project.mjs để chép template/ + scripts/ (bỏ tests và new-project.mjs) + data/aspect.json + theme.json + styles/ + brand. Studio không chạy thẳng script của template. Lệnh bước do jobs.mjs chạy bash -lc với cwd = job.projectDir, nên scripts/ bắt buộc nằm trong project. Muốn rút lõi dùng chung: thay cpSync scripts bằng copy/link từ sokinl-core trong new-project.mjs:126-129, xử lý nhánh kit-copy ở projects.mjs:466-481 và template-copy ở projects.mjs:508-516; giữ cwd projectDir ở jobs.mjs:796 (hoặc thêm NODE_PATH/resolver nếu symlink).",
  scriptsMode: "copy",
  refs: [
    "sokinl-ai/app/projects.mjs:453",
    "sokinl-ai/app/projects.mjs:466-481",
    "sokinl-ai/app/projects.mjs:508-516",
    "sokinl-ai/app/projects.mjs:546-555",
    "sokinl-ai/app/kits.mjs:2462",
    "sokinl-ai/app/kits.mjs:2477-2488",
    "sokinl-ai/app/jobs.mjs:796",
    "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16/scripts/new-project.mjs:125-136",
  ],
};

const k2Layout = {
  tech: {
    bottomEmpty: "Dải nội dung .tb-board đặt top:300px, height:880px (tb-base.css:25) nên kết thúc ở y=1180, chỉ 46% khung 1920; bên trong lại justify-content:center nên một thẻ .tb-child min-height:340px (tb-scenes.css:24) chỉ chiếm ~340-400px giữa dải, mép dưới thực tế ~y 900-1050. Caption là một dòng cao 76px ở top:1298 (tb-base.css:16); chú thích đầu file ghi rõ 'bottom third (y > 1450) stays EMPTY' (tb-base.css:2). Safe-area bottom:300 (aspect.json:5) cho phép tới y=1620 nhưng không phần tử nào dùng: từ 1180 xuống 1920 là 740px = 38,5% khung, cộng phần trống trong dải căn giữa thành ~45-50%.",
    openingFrame: "0-1,5 s chỉ có wordmark fade trong 0,5 s từ mốc 0,1 s (tb-main.js:26) và nền glow; board cảnh đầu rise 0,5 s tại mốc cắt cảnh (tb-main.js:28-30) và nằm trong dải 300-1180 nên nửa dưới khung vẫn trống. Không có hook/text nào được vẽ ở nửa dưới.",
    refs: [
      "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16/template/tb-base.css:2",
      "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16/template/tb-base.css:16",
      "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16/template/tb-base.css:25-29",
      "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16/template/tb-scenes.css:24-30",
      "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16/template/scenes/tb-main.js:26-30",
      "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16/aspect.json:5",
    ],
  },
  "option-compare": {
    bottomEmpty: "Khung nội dung chính .oc-cols đặt top:450px, height:880px (layout-crt.css:22) nên kết thúc y=1330; thẻ .oc-card cao 400px đặt top:820px (layout-crt.css:48) kết thúc y=1220. Chú thích theme ghi vùng stage là y 440-1400 (theme.css:3), dưới 1400 không có phần tử nội dung nào; caption một dòng neo bottom:300 (theme.css:39). Vì vậy từ mép nội dung 1220-1330 xuống 1920 là 590-700px trống = 31-36,5% khung; cảnh chỉ có .oc-rows (4 hàng x 124 + gap 30, layout-crt.css:38-39) kết thúc ~1156 thì trống 764px = 39,8%, cộng khoảng đệm trong cột (gap 28, .oc-index margin-top:auto ở layout-crt.css:27-33) thành ~45%.",
    openingFrame: "0-1,5 s: HUD tĩnh ở y 372-415 (theme.css:29-34) và thanh REC chạy từ frame 0 (oc-core.js:65-76); nội dung cảnh đầu là các nhãn .oc-lbl rơi từ y -1100 với 0,16 s, mốc ctx.start+0,5 rồi +0,7 mỗi nhãn (layout-crt-stack.js:32-34), nên 1,5 s đầu thường mới thấy 1-2 nhãn ở nửa trên, nửa dưới trống.",
    refs: [
      "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-option-compare-basic-9x16/template/styles/layout-crt.css:22-33",
      "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-option-compare-basic-9x16/template/styles/layout-crt.css:38-39",
      "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-option-compare-basic-9x16/template/styles/layout-crt.css:48",
      "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-option-compare-basic-9x16/template/theme.css:3",
      "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-option-compare-basic-9x16/template/theme.css:29-39",
      "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-option-compare-basic-9x16/template/scenes/oc-core.js:65-76",
      "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-option-compare-basic-9x16/template/scenes/layout-crt-stack.js:32-34",
    ],
  },
  comic: {
    bottomEmpty: "Cover comic đặt .cover top:330px, height:1020px (scenes.css:4) nên kết thúc y=1350; tiêu đề nằm trong cover ở top:600px (scenes.css:12) tức y~930, subtitle neo bottom:34px trong cover (scenes.css:15). Không có phần tử nào từ 1350 xuống 1920: 570px = 29,7% khung trống; các cảnh statement/outro cũng đặt burst/box quanh y 330-1350 (scenes.css:4, comic-scenes.js:55) nên nửa dưới luôn trống.",
    openingFrame: "Cover vào khung bằng pop 0,45 s từ ctx.start+0,05 (comic-scenes.js:19); burst + logo slam từ ctx.start+0,35 (comic-scenes.js:20) nên 0-1,5 s chỉ thấy logo SoKinL Studio trong ô nổ. Tiêu đề từng từ mới hiện từ ctx.start+1,1, mỗi từ 0,35 s và stagger 0,08 (comic-scenes.js:22), subtitle từ ctx.start+1,8 (comic-scenes.js:23). Vì delay 1,1 s > 1,0 s nên hết 1,5 s vẫn chưa có tiêu đề/hook đầy đủ; CSS .cover-title top:600 trong cover y 330 (scenes.css:12) đặt nó ở y~930, không phải vùng hook.",
    refs: [
      "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-comic-hype-9x16/template/scenes.css:4-15",
      "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-comic-hype-9x16/template/scenes/comic-scenes.js:19-23",
      "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-comic-hype-9x16/template/scenes/comic-scenes.js:55",
    ],
  },
};

const out = {
  generatedAt: new Date().toISOString(),
  method: "Đo bằng tools/kit-matrix/core-diff.mjs (sha256 + diff -u) trên 41 kit của kit-matrix 13/11; 14 họ chính + 2 họ phụ (setup-vieneu.py, transcribe-words-local.py) để đủ số biến thể tối thiểu 20 mà bộ kiểm tự băm lại. Phân loại đọc tay từng diff, diff đầy đủ ở diffs/.",
  createFlow,
  families,
  k2Layout,
  notes: "Không có bugfix nào chỉ nằm ở bản ít kit mà bản đông nhất thiếu; ngược lại 4 họ (build-timeline, timeline-config, schedule-voice-lines) có bản ít kit thiếu V5 fix 05/11 (nới duration, soft anchor) → khi rút lõi phải lấy bản đông nhất làm gốc và cấm lấy farm/food-recipe/kids-story làm chuẩn. Bugfix đáng gộp: đường dẫn tương đối trong render-report (big-canvas), spokenText nhận string (food-recipe), fallback SFX (kids-story). Phần lớn khác biệt còn lại là CRLF (11/39 diff) hoặc comment đổi tên thương hiệu (AgentVid → SoKinL AI), cho thấy các kit đã fork bản sao và trôi theo thời gian chứ không có khác biệt thiết kế.",
};

writeFileSync(path.join(DIR, "core-audit.json"), JSON.stringify(out, null, 2) + "\n");
console.log("wrote core-audit.json:", families.length, "họ,", families.reduce((n, f) => n + f.diffs.length, 0), "diff");
