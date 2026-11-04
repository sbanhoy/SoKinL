// Calibration helper: readback table for spoken-vietnamese.mjs on the trap tokens.
// usage: node normalize-report.mjs <out.json>
import { writeFileSync, readFileSync } from "node:fs";
import { normalizeSpokenNumbers, countWords } from "../../app/tools/spoken-vietnamese.mjs";

const P1 = "So sánh củ sạc nhanh GaN 65W 3 cổng giá 350k và sạc thường 20W 1 cổng giá 180k khi đi công tác";
const P2 = "Cuộn nhựa in 3D PETG tốc độ cao 300mm/s trọng lượng 1kg sai số 0.02mm không kéo sợi, giá 280k một cuộn";

const cases = [
  "Sạc GaN 65W 3 cổng giá 350k",
  "Sạc thường 20W 1 cổng giá 180k",
  "tốc độ 300mm/s",
  "sai số 0.02mm",
  "trọng lượng 1kg",
  "giá 280k một cuộn",
  "0.02mm",
  "0.2mm",
  "1.5kg",
  "15,7mg",
  "0933.522.175",
  "100%",
];

const out = { cases: [], prompts: {}, shippedP1: [] };
for (const c of cases) {
  const after = normalizeSpokenNumbers(c);
  out.cases.push({ before: c, after, changed: c !== after, wordsBefore: countWords(c), wordsAfter: countWords(after) });
  console.log(`${c.padEnd(30)} -> ${after}`);
}
for (const [k, v] of Object.entries({ P1, P2 })) {
  const after = normalizeSpokenNumbers(v);
  out.prompts[k] = { before: v, after, wordsBefore: countWords(v), wordsAfter: countWords(after) };
  console.log(`\n${k} raw (${countWords(v)}w): ${v}\n${k} norm(${countWords(after)}w): ${after}`);
}
const script = JSON.parse(readFileSync("p1-draft/data/script.json", "utf8"));
for (const sc of script.scenes) {
  const after = normalizeSpokenNumbers(sc.voiceover);
  out.shippedP1.push({ id: sc.id, before: sc.voiceover, after, changed: after !== sc.voiceover });
  console.log(`${sc.id}: ${after === sc.voiceover ? "[unchanged]" : "[changed]"} ${after}`);
}
if (process.argv[2]) {
  writeFileSync(process.argv[2], JSON.stringify(out, null, 2) + "\n");
  console.log(`\n[saved] ${process.argv[2]}`);
}
