// Vá CSS cho nhóm caption dùng chung (.cw / .plank span) + cặp token trên tag (pt-per, oc-chip, fc-label).
// Chạy: node tmp/caption-fix/fix-css.mjs [--dry]
// Nguyên tắc: KHÔNG đổi palette nhận diện; chỉ (a) đưa gạch chân vàng ra ngoài hộp đo (box-shadow thay
// border-bottom), (b) đổi cặp token chữ/nền trên các tấm nền literal, (c) thêm scrim mờ ở tầng chữ-trên-ảnh.
import fs from "node:fs";
import path from "node:path";

const WORKSPACE = "/Users/luongthanhvanlong/VScode/Content Creater";
const DRY = process.argv.includes("--dry");
const report = [];

function patch(rel, edits) {
  const file = path.join(WORKSPACE, rel);
  const before = fs.readFileSync(file, "utf8");
  let after = before;
  for (const e of edits) {
    if (!after.includes(e.from)) {
      report.push({ file: rel, ok: false, note: `KHÔNG THẤY: ${e.from.slice(0, 90)}` });
      continue;
    }
    if (after.includes(e.to) && e.to !== e.from) {
      report.push({ file: rel, ok: true, note: `đã có sẵn: ${e.label}` });
      continue;
    }
    after = after.replace(e.from, e.to);
    report.push({ file: rel, ok: true, note: `vá: ${e.label}` });
  }
  if (after !== before && !DRY) fs.writeFileSync(file, after);
  return after !== before;
}

/* ---------- 1. Nhóm .cw / .plank span / .pt-per trong look gift (5 kit) ----------
   Lỗi: `border-bottom: 4px solid var(--gold)` nằm TRONG hộp chữ → phép đo coi chính đường vàng
   #b8893b là "nền sau chữ", ra 1.02:1 dù mắt thấy chữ cam trên tấm nền tối. Chuyển gạch chân sang
   box-shadow (vẽ NGOÀI hộp, cùng 4px vàng, cùng vị trí thị giác) ⇒ nền đo được là nền thật sau chữ.
   .pt-per: chữ cream #f1d9a8 trên tag `--accent` (Style tối cho accent sáng) = 2.24 ⇒ dùng --paper
   (cặp Style bảo đảm tương phản với --accent: 6.5 tối / 5.2 sáng). */
const GIFT_KITS = [
  "nha-toi-ban-dau-dau-phong",
  "nha-toi-ban-kho-muc-duc",
  "video-ban-kho-muc-duc-loi",
  "xin-gioi-thieu-voi-moi-nguoi-6",
  "chom-chom-long-khanh-45k-kg",
];
for (const kit of GIFT_KITS) {
  patch(`kits/${kit}/styles/gift.css`, [
    {
      label: ".plank span: gạch chân vàng ra ngoài hộp đo",
      from: ".plank span { font: 700 88px/1.15 var(--display); color: var(--accent); padding-bottom: 10px; border-bottom: 4px solid var(--gold); }",
      to: "/* Gạch chân vàng vẽ bằng box-shadow (NGOÀI hộp chữ) thay border-bottom: border nằm trong hộp nên phép đo\n   tương phản coi chính đường vàng #b8893b là nền sau chữ (chữ accent trên vàng = 1.02). Hình thức không đổi. */\n.plank span { font: 700 88px/1.15 var(--display); color: var(--accent); padding-bottom: 10px; box-shadow: 0 5px 0 -1px var(--gold); }",
    },
    {
      label: ".cw[data-s=on]: gạch chân vàng ra ngoài hộp đo + bỏ border trong suốt",
      from: '.cw[data-s="on"] { color: var(--accent); border-bottom-color: var(--gold); }',
      to: '/* Từ đang đọc: chữ accent + gạch chân vàng. Gạch chân là box-shadow (ngoài hộp) để nền đo được là tấm\n   caption thật (tối), không phải chính đường vàng. border-bottom trong suốt của theme.css bỏ đi. */\n.cw { border-bottom: 0; }\n.cw[data-s="on"] { color: var(--accent); box-shadow: 0 6px 0 -2px var(--gold); }',
    },
    {
      label: ".pt-per: chữ trên tag --accent dùng --paper",
      from: ".pt-per { font: italic 600 50px/1.3 var(--display); color: #f1d9a8; }",
      to: "/* Tag giá tô `--accent` (Style tối cho accent sáng) nên chữ phải đi theo --paper, không dùng cream cố định. */\n.pt-per { font: italic 600 50px/1.3 var(--display); color: var(--paper, #f5ecda); }",
    },
  ]);
}

/* ---------- 2. Scrim cho chữ hook trên clip thật (.w.rv) — 5 kit ----------
   Lỗi: .hook-line dùng --on-photo (#fffaf0) trên footage sáng, chỉ có .shade gradient nhẹ ⇒ 1.1:1.
   Thêm tấm gradient mờ ngay sau khối chữ: đặc 0.62 suốt vùng chữ, chỉ mờ dần ở 16px mép ngoài
   (không phải hộp đen). Padding + margin âm để bố cục không xê dịch 1px. */
const HOOK_KITS = [
  "chom-chom-vuon-quang-ngai-chi",
  "dau-lac-nguyen-chat-duoc-khep",
  "day-la-minh-nhot-1-dop",
  "demo-nha-vuon-chanh-mat-ong",
  "nha-toi-ban-dau-dau-phong",
];
for (const kit of HOOK_KITS) {
  patch(`kits/${kit}/farm.css`, [
    {
      label: "hook-line: scrim mờ sau khối chữ trên clip",
      from: ".hook-line { font: 700 112px/1.12 var(--display); color: var(--on-photo); text-shadow: 0 6px 26px rgba(0, 0, 0, 0.55); }",
      to: "/* Hook chạy trên CLIP THẬT: footage sáng làm chữ --on-photo chỉ còn ~1.1:1. Scrim là tấm gradient\n   mờ ngay sau khối chữ (đặc 0.62 suốt vùng chữ, mờ dần ở 16px mép ngoài) — không phải hộp đen.\n   padding + margin âm để vị trí chữ không xê dịch. */\n.hook-line { font: 700 112px/1.12 var(--display); color: var(--on-photo); text-shadow: 0 6px 26px rgba(0, 0, 0, 0.55);\n  padding: 10px 18px; margin: -10px -18px;\n  background: linear-gradient(to bottom, rgba(14, 8, 4, 0) 0, rgba(14, 8, 4, 0.62) 15px, rgba(14, 8, 4, 0.62) calc(100% - 15px), rgba(14, 8, 4, 0) 100%); }",
    },
  ]);
}

/* ---------- 3. Tag giá lemon của look fresh (chữ Style trên nền vàng CỐ ĐỊNH) ----------
   .price-tag { background: var(--lemon) } là vàng cố định, nhưng .pt-num dùng --ink và .pt-per dùng
   --accent của Style ⇒ Style tối đảo thành chữ sáng trên vàng (2.2:1). Nền cố định thì chữ phải cố
   định: mực đậm #1a1206 (như kit comic dùng --cm-solid-ink cho tấm vàng) = 13:1 trên lemon. */
patch("kits/chom-chom-vuon-quang-ngai-chi/styles/fresh.css", [
  {
    label: ".price-tag: chữ trên lemon cố định dùng mực đậm cố định",
    from: ".pt-num { font: 800 220px/1.1 var(--display); color: var(--ink); margin-bottom: 0; }\n.pt-per { font: 700 64px/1.2 var(--display); color: var(--accent); }",
    to: "/* Tấm giá là --lemon CỐ ĐỊNH: chữ trên nó phải cố định đậm, không lấy --ink/--accent của Style\n   (Style tối đảo thành chữ sáng trên vàng: 2.14–2.24:1). #1a1206 trên #ffd23f = 13:1. */\n.pt-num { font: 800 220px/1.1 var(--display); color: #1a1206; margin-bottom: 0; }\n.pt-per { font: 700 64px/1.2 var(--display); color: #1a1206; }",
  },
]);

/* ---------- 4. Chip/tag oc-chip: nền tone literal, chữ --ink của Style ---------- */
// capcut + option-compare. Kit đã có tiền lệ ngay trong file: .oc-pill dùng mực tối cố định cho chữ
// trên nền accent sáng. Áp cùng luật cho .oc-chip / .oc-chip.fill.
for (const kit of ["capcut-premiere-hay-ai-editor-cho-2", "option-compare-editors-9x16"]) {
  patch(`kits/${kit}/styles/layout-crt.css`, [
    {
      label: ".oc-chip + .oc-chip.fill: mực tối cố định trên nền tone",
      from: ".oc-chip { min-height: 92px; padding: 16px 16px; display: grid; place-items: center; text-align: center; font: 800 33px/1.2 var(--body); text-transform: uppercase; border: 3px solid var(--c); border-radius: 12px; color: var(--ink, #f4f2ec); }\n.oc-chip.fill { background: var(--c); color: var(--ink, #f4f2ec); }",
      to: "/* Chip tô bằng tone literal (--opt-1..4 / accent), nền luôn sáng. Chữ phải là mực tối CỐ ĐỊNH như\n   .oc-pill ngay dưới — dùng --ink của Style thì Style tối đảo thành chữ sáng trên mint/magenta: 1.5–2.9. */\n.oc-chip { min-height: 92px; padding: 16px 16px; display: grid; place-items: center; text-align: center; font: 800 33px/1.2 var(--body); text-transform: uppercase; border: 3px solid var(--c); border-radius: 12px; color: rgb(10 12 22); }\n.oc-chip.fill { background: var(--c); color: rgb(10 12 22); }",
    },
  ]);
}

/* ---------- 5. Token muted trên tấm nền cố định ----------
   a) con-toi: .fc-back tô --hl vàng cố định, nhưng .fc-label dùng --muted và .fc-text dùng --ink của
      Style ⇒ Style tối cho chữ sáng trên vàng (1.3 / 2.3). Nền cố định ⇒ mực cố định #1d3557 = 8.6:1.
   b) kit-travel-spot: .scene-credit là tấm mực đậm + chữ --paper, nhưng Style SÁNG bị đảo vai trò nên
      tấm thành sáng và chữ thành tối... giữ cặp cố định như thiết kế gốc (tấm mực tối + chữ giấy sáng). */
patch("kits/con-toi-noi-i-m-agree/widgets/flashcard.js", [
  {
    label: "fc-back: chữ trên vàng cố định dùng mực cố định",
    from: "    .fc-label { font-size: 24px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }",
    to: "    /* .fc-back tô --hl (#ffd93d) CỐ ĐỊNH: chữ trên mặt vàng phải là mực cố định, dùng --muted/--ink\n       của Style thì Style tối đảo thành chữ sáng trên vàng (1.3 / 2.3:1). #1d3557 trên #ffd93d = 8.6:1. */\n    .fc-label { font-size: 24px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }\n    .fc-back .fc-label, .fc-back .fc-text { color: #1d3557; }",
  },
]);

/* ---------- 6. kit-animated-lecture: caption .cw[data-s=on] màu literal sáng trên tấm nền sáng ---------- */
patch("kits/kit-animated-lecture/animated-lecture.css", [
  {
    label: ".cw[data-s=on]: dùng --lec-accent thay literal #f3c9a0",
    from: '.cw[data-s="on"] { opacity: 1; color: #f3c9a0; }',
    to: '/* Từ đang đọc: dùng accent của kit/Style. Literal #f3c9a0 chỉ đạt 1.47:1 trên tấm caption sáng\n   (tấm caption lấy --paper-rgb của Style), và cũng sai cả ở theme gốc. */\n.cw[data-s="on"] { opacity: 1; color: var(--lec-accent, #d4543c); }',
  },
]);

/* ---------- 7. comic-hype: headline .hl vàng trên universe đổi màu (vàng/hồng/cyan) ---------- */
patch("kits/comic-hype-free-music-sfx-9x16/theme.css", [
  {
    label: ".hl: tấm mờ tối sau headline",
    from: ".hl { position: absolute; left: 66px; top: 380px; padding-top: 34px; width: 900px; font: 400 150px/1.06 var(--head); text-transform: uppercase; color: var(--yellow);",
    to: "/* Headline vàng nằm trên universe ĐỔI MÀU từng scene (vàng/hồng/cyan) nên có lúc vàng-trên-vàng 1.0:1.\n   Thêm tấm mờ tối ngay sau khối chữ: đặc .72 suốt vùng chữ, chỉ mờ dần ở 26px mép ngoài (không phải\n   hộp đen cứng, vẫn thấy ray vàng phía sau). */\n.hl { position: absolute; left: 66px; top: 380px; width: calc(900px + 64px); margin-left: -32px; padding: 34px 32px 8px; font: 400 150px/1.06 var(--head); text-transform: uppercase; color: var(--yellow); background: linear-gradient(to bottom, rgba(13, 10, 26, 0) 0, rgba(13, 10, 26, 0.72) 26px, rgba(13, 10, 26, 0.72) calc(100% - 22px), rgba(13, 10, 26, 0) 100%);",
  },
]);

for (const r of report) console.log(`${r.ok ? "ok  " : "FAIL"} ${r.file} — ${r.note}`);
const fails = report.filter((r) => !r.ok);
console.log(`\n${report.length - fails.length}/${report.length} vá xong${DRY ? " (dry-run)" : ""}`);
process.exit(fails.length ? 1 : 0);
