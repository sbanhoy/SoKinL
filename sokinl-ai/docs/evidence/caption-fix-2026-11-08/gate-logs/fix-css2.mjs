// Vá bước 2: đổi scrim hook từ tấm nền trên .hook-line (bị lộ khi cảnh hook đã qua) sang veil của
// chính cảnh hook (.scene-hook .shade) — veil này ẩn/hiện theo cảnh nên không bleed sang cảnh khác.
import fs from "node:fs";
import path from "node:path";

const WORKSPACE = "/Users/luongthanhvanlong/VScode/Content Creater";
const report = [];
function patch(rel, edits) {
  const file = path.join(WORKSPACE, rel);
  const before = fs.readFileSync(file, "utf8");
  let after = before;
  for (const e of edits) {
    if (!after.includes(e.from)) {
      if (e.optional) { report.push({ ok: true, rel, note: `bỏ qua (không có): ${e.label}` }); continue; }
      report.push({ ok: false, rel, note: `KHÔNG THẤY: ${e.label}` });
      continue;
    }
    after = after.replace(e.from, e.to);
    report.push({ ok: true, rel, note: `vá: ${e.label}` });
  }
  if (after !== before) fs.writeFileSync(file, after);
}

const KITS = [
  "chom-chom-vuon-quang-ngai-chi",
  "dau-lac-nguyen-chat-duoc-khep",
  "day-la-minh-nhot-1-dop",
  "demo-nha-vuon-chanh-mat-ong",
  "nha-toi-ban-dau-dau-phong",
];

const HOOK_LINE_PATCHED = ".hook-line { font: 700 112px/1.12 var(--display); color: var(--on-photo); text-shadow: 0 6px 26px rgba(0, 0, 0, 0.55);\n  padding: 10px 18px; margin: -10px -18px;\n  background: linear-gradient(to bottom, rgba(14, 8, 4, 0) 0, rgba(14, 8, 4, 0.62) 15px, rgba(14, 8, 4, 0.62) calc(100% - 15px), rgba(14, 8, 4, 0) 100%); }";
const HOOK_LINE_ORIGINAL = ".hook-line { font: 700 112px/1.12 var(--display); color: var(--on-photo); text-shadow: 0 6px 26px rgba(0, 0, 0, 0.55); }";
const HOOK_SHADE_COMMENT = `/* Hook chạy trên CLIP THẬT (.scene-hook). Veil gốc chỉ đạt 0.10–0.25 đúng dải chữ (40–55% khung) nên
   chữ --on-photo trên footage sáng chỉ còn ~1.1:1. Veil riêng cho cảnh hook: đậm 0.66 suốt dải chữ,
   trên/đáy khung vẫn trong để không che nội dung chính (veil nằm trong cảnh nên ẩn theo cảnh). */
.scene-hook .shade { background: linear-gradient(180deg, rgba(25, 18, 8, 0.2) 0%, rgba(25, 18, 8, 0.46) 26%, rgba(25, 18, 8, 0.66) 40%, rgba(25, 18, 8, 0.66) 58%, rgba(25, 18, 8, 0.38) 76%, rgba(25, 18, 8, 0.18) 100%); }`;

for (const kit of KITS) {
  patch(`kits/${kit}/farm.css`, [
    { label: "hook-line: trả lại rule gốc (bỏ tấm nền bleed)", from: HOOK_LINE_PATCHED, to: HOOK_LINE_ORIGINAL },
    {
      label: "scene-hook: veil đậm đúng dải chữ",
      from: ".shade.top { background: linear-gradient(180deg, rgba(25, 18, 8, 0.45) 0%, rgba(25, 18, 8, 0) 28%, rgba(25, 18, 8, 0) 50%, rgba(25, 18, 8, 0.45) 100%); }",
      to: ".shade.top { background: linear-gradient(180deg, rgba(25, 18, 8, 0.45) 0%, rgba(25, 18, 8, 0) 28%, rgba(25, 18, 8, 0) 50%, rgba(25, 18, 8, 0.45) 100%); }\n" + HOOK_SHADE_COMMENT,
    },
  ]);
  patch(`kits/${kit}/styles/gift.css`, [
    {
      label: "gift look: veil cảnh hook khớp bản mới",
      from: ".scene-hook .shade { background: linear-gradient(180deg, rgba(30, 12, 8, 0.25) 0%, rgba(30, 12, 8, 0.35) 35%, rgba(30, 12, 8, 0.6) 55%, rgba(30, 12, 8, 0.8) 100%); }",
      to: ".scene-hook .shade { background: linear-gradient(180deg, rgba(25, 18, 8, 0.2) 0%, rgba(25, 18, 8, 0.46) 26%, rgba(25, 18, 8, 0.66) 40%, rgba(25, 18, 8, 0.66) 58%, rgba(25, 18, 8, 0.38) 76%, rgba(25, 18, 8, 0.18) 100%); }",
    },
  ]);
}

for (const r of report) console.log(`${r.ok ? "ok  " : "FAIL"} ${r.rel} — ${r.note}`);
const fails = report.filter((r) => !r.ok);
console.log(`\n${report.length - fails.length}/${report.length} vá xong`);
process.exit(fails.length ? 1 : 0);
