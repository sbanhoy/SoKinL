// captions.srt from data/timeline.json — one cue per spoken line, text taken from data/script.json
// (so the subtitle keeps its capitals and punctuation while the cue times come from the schedule).
// Usage: node scripts/make-srt.mjs [--out=out/woodcut-film/captions.srt]
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parseArgs, projectRoot, readJson, spokenText } from "./lib/project-io.mjs";

const root = projectRoot(import.meta.url);
const args = parseArgs();
const out = join(root, args.value("out") || "out/woodcut-film/captions.srt");
const { scenes } = readJson(root, "data/timeline.json");
const script = readJson(root, "data/script.json");

const textOf = new Map();
for (const scene of script.scenes) {
  scene.lines.forEach((line, i) => textOf.set(`${scene.id}#${i}`, spokenText(line)));
}

const pad = (n, w = 2) => String(n).padStart(w, "0");
const stamp = (t) => {
  const ms = Math.round(Math.max(0, t) * 1000);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms % 1000, 3)}`;
};

let n = 0;
const blocks = [];
for (const [id, scene] of Object.entries(scenes)) {
  scene.lines.forEach((line, i) => {
    const text = textOf.get(`${id}#${i}`) || line.words.map((w) => w[0]).join(" ");
    if (!text) return;
    n += 1;
    blocks.push(`${n}\n${stamp(line.on)} --> ${stamp(line.off)}\n${text}\n`);
  });
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${blocks.join("\n")}\n`);
console.log(`${n} cues -> ${out}`);
