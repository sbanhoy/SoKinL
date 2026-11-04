// Calibration helper: capture the RAW voiceover the local Ollama model returns
// (before spoken-vietnamese normalization), then show what normalizeSpokenNumbers does to it.
// Runs the exact same system/user prompt + model as app/tools/simple-draft.mjs draftProject().
//
// usage: node capture-raw.mjs <p1|p2> "<prompt>" [outFile]
import { writeFileSync } from "node:fs";
import path from "node:path";
import { routeRequest, detectIntent } from "../../app/router.mjs";
import {
  buildDraftUserPrompt,
  getDraftSystemPrompt,
  callGemmaChat,
  parseGemmaJson,
  extractClauses,
  cleanSpokenLine,
} from "../../app/tools/simple-draft.mjs";
import { normalizeSpokenNumbers, countWords } from "../../app/tools/spoken-vietnamese.mjs";

const [, , tag, prompt, outArg] = process.argv;
if (!tag || !prompt) {
  console.error('usage: node capture-raw.mjs <p1|p2> "<prompt>" [out.json]');
  process.exit(1);
}

const route = routeRequest(prompt, { hasFiles: false });
const kit = route.selected_kit;
const intent = detectIntent(prompt);
const sceneCount = Math.max(3, extractClauses(prompt).length + 2);
const system = getDraftSystemPrompt(kit, intent);
const user = buildDraftUserPrompt({ kit, intent, sceneCount, prompt });

console.log(`[route] kit=${kit} intent=${intent} confidence=${route.confidence} style=${route.style} runtime=${route.runtime}s sceneCount=${sceneCount}`);

const t0 = Date.now();
const raw = await callGemmaChat([
  { role: "system", content: system },
  { role: "user", content: user },
], { timeoutMs: 300000 });
const ms = Date.now() - t0;
console.log(`[ollama] ${raw ? raw.length : 0} chars in ${(ms / 1000).toFixed(1)}s (model=${process.env.GEMMA_MODEL || "gemma4:e4b-it-qat"})`);

const parsed = parseGemmaJson(raw || "");
const out = {
  tag,
  prompt,
  route,
  sceneCount,
  elapsedSec: Number((ms / 1000).toFixed(2)),
  rawChars: raw ? raw.length : 0,
  parsed: Boolean(parsed),
  title: parsed?.title || null,
  scenes: [],
  tokens: {},
};

// Unit-level check of the four trap tokens on the raw user prompt itself.
for (const tok of ["65W", "20W", "350k", "180k", "300mm/s", "0.02mm", "1kg", "280k"]) {
  const s = `thử ${tok} nhé`;
  out.tokens[tok] = { before: s, after: normalizeSpokenNumbers(s) };
}

if (parsed && Array.isArray(parsed.scenes)) {
  for (const [i, sc] of parsed.scenes.entries()) {
    const vo = sc.voiceover || sc.lines?.[0]?.text || "";
    const normalized = normalizeSpokenNumbers(vo);
    const shipped = cleanSpokenLine(vo); // what draftProject actually writes
    out.scenes.push({
      idx: i + 1,
      id: sc.id || `s${String(i + 1).padStart(2, "0")}`,
      voiceoverRaw: vo,
      wordsRaw: countWords(vo),
      afterNormalize: normalized,
      wordsAfterNormalize: countWords(normalized),
      shippedVoiceover: shipped,
      wordsShipped: countWords(shipped),
      onScreenRaw: sc.on_screen_text || "",
    });
    console.log(`\n[scene ${i + 1}] raw   (${countWords(vo)}w): ${vo}`);
    console.log(`[scene ${i + 1}] norm  (${countWords(normalized)}w): ${normalized}`);
    console.log(`[scene ${i + 1}] ship  (${countWords(shipped)}w): ${shipped}`);
  }
} else {
  console.log("[warn] model did not return parsable scenes JSON; raw head:");
  console.log(String(raw || "").slice(0, 1200));
}

const outFile = outArg || path.resolve(`calibration-${tag}-raw.json`);
writeFileSync(outFile, JSON.stringify(out, null, 2) + "\n");
console.log(`\n[saved] ${outFile}`);
