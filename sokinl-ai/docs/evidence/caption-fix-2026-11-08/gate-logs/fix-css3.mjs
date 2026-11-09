// task-10 việc A: vá đồng bộ bug "gạch chân vàng nằm TRONG hộp chữ" ở mọi bản copy styles/gift.css
// (border-bottom 4px var(--gold) → box-shadow vẽ ngoài hộp), + cặp token .pt-per trên tag --accent
// (cùng file, cùng pattern đã duyệt ở task-9). KHÔNG đổi hình thức thị giác.
// Chạy: node tmp/caption-fix/fix-css3.mjs [--dry]
import fs from "node:fs";
import path from "node:path";

const WORKSPACE = "/Users/luongthanhvanlong/VScode/Content Creater";
const DRY = process.argv.includes("--dry");
const report = [];

const FILES = [
  "kits/demo-farm-market-v2-chanh-mat-ong/styles/gift.css",
  "kits/kit-hiring/styles/gift.css",
  "kits/kit-learning-path/styles/gift.css",
  "kits/nha-toi-ban-dua-luoi-hoang/styles/gift.css",
  "kits/nha-toi-ban-mat-ong-rung/styles/gift.css",
  "kits/vua-xoai-nha-toi-moi-hai/styles/gift.css",
  "kits/kit-travel-spot/styles/gift.css",
  "kits/kit-samples-1103/farm/styles/gift.css",
];

const EDITS = [
  {
    label: ".plank span: gạch chân vàng ra ngoài hộp đo (box-shadow)",
    from: ".plank span { font: 700 88px/1.15 var(--display); color: var(--accent); padding-bottom: 10px; border-bottom: 4px solid var(--gold); }",
    to: "/* Gạch chân vàng vẽ bằng box-shadow (NGOÀI hộp chữ) thay border-bottom: border nằm trong hộp nên phép đo\n   tương phản coi chính đường vàng #b8893b là nền sau chữ (chữ accent trên vàng = 1.02). Hình thức không đổi. */\n.plank span { font: 700 88px/1.15 var(--display); color: var(--accent); padding-bottom: 10px; box-shadow: 0 5px 0 -1px var(--gold); }",
  },
  {
    label: ".cw[data-s=on]: gạch chân vàng ra ngoài hộp đo + bỏ border trong suốt",
    from: '.cw[data-s="on"] { color: var(--accent); border-bottom-color: var(--gold); }',
    to: '/* Từ đang đọc: chữ accent + gạch chân vàng. Gạch chân là box-shadow (ngoài hộp) để nền đo được là tấm\n   caption thật (tối), không phải chính đường vàng. border-bottom trong suốt của theme.css bỏ đi. */\n.cw { border-bottom: 0; }\n.cw[data-s="on"] { color: var(--accent); box-shadow: 0 6px 0 -2px var(--gold); }',
  },
  {
    label: ".pt-per: chữ trên tag --accent dùng --paper (cùng file, cùng pattern task-9)",
    from: ".pt-per { font: italic 600 50px/1.3 var(--display); color: #f1d9a8; }",
    to: "/* Tag giá tô `--accent` (Style tối cho accent sáng) nên chữ phải đi theo --paper, không dùng cream cố định. */\n.pt-per { font: italic 600 50px/1.3 var(--display); color: var(--paper, #f5ecda); }",
  },
];

for (const rel of FILES) {
  const file = path.join(WORKSPACE, rel);
  const before = fs.readFileSync(file, "utf8");
  let after = before;
  for (const e of EDITS) {
    if (after.includes(e.to.split("\n").pop())) {
      report.push({ ok: true, rel, note: `đã có: ${e.label}` });
      continue;
    }
    if (!after.includes(e.from)) {
      report.push({ ok: false, rel, note: `KHÔNG THẤY: ${e.label}` });
      continue;
    }
    after = after.replace(e.from, e.to);
    report.push({ ok: true, rel, note: `vá: ${e.label}` });
  }
  if (after !== before && !DRY) fs.writeFileSync(file, after);
}

for (const r of report) console.log(`${r.ok ? "ok  " : "FAIL"} ${r.rel} — ${r.note}`);
const fails = report.filter((r) => !r.ok);
console.log(`\n${report.length - fails.length}/${report.length} vá xong${DRY ? " (dry-run)" : ""}`);
process.exit(fails.length ? 1 : 0);
