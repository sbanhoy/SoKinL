// write-srt.mjs — xuất phụ đề .srt (chuẩn bàn giao) từ data/timeline.json.
// Mỗi caption = một câu trong TIMING.captions, thời gian lấy từ chính từ đã canh (seek-safe, khớp hình).
// Usage: node scripts/write-srt.mjs [--out=../../out/documentary/captions.srt]
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parseArgs, projectRoot, readJson } from "./lib/project-io.mjs";

const root = projectRoot(import.meta.url);
const args = parseArgs();
const src = readJson(root, "data/timeline.json");
const out = join(root, args.value("out") || "../../out/documentary/captions.srt");

const pad = (n, w = 2) => String(Math.floor(n)).padStart(w, "0");
const stamp = (value) => {
  const t = Math.max(0, value); // caption đầu có thể bắt đầu sớm hơn từ đầu tiên vài chục ms
  const ms = Math.round((t - Math.floor(t)) * 1000);
  return `${pad(t / 3600)}:${pad((t % 3600) / 60)}:${pad(t % 60)},${pad(ms, 3)}`;
};

const lines = [];
(src.captions || []).forEach((c, i) => {
  const text = c.words.map(([w]) => w).join(" ");
  lines.push(String(i + 1), `${stamp(c.start)} --> ${stamp(c.end)}`, text, "");
});
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${lines.join("\n")}\n`);
console.log(`${src.captions.length} dòng phụ đề -> ${out}`);
