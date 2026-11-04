// Post-hardening benchmark runner: 5 topics through the real draftProject() with the new
// multi-tier engine (cloud-llm first). Same topics as run-benchmark.mjs, separate output dir
// (bench-after) so the "before" artifacts stay reproducible.
// usage: node run-benchmark-after.mjs [--only=1,2] [--timeout=180000]
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { routeRequest } from "../../app/router.mjs";
import { draftProject } from "../../app/tools/simple-draft.mjs";
import { normalizeSpokenNumbers, countWords } from "../../app/tools/spoken-vietnamese.mjs";
import { extractMandatorySpecs, findFabricatedNumbers } from "../../app/tools/preflight-sync-gate.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const benchRoot = path.join(here, "bench-after");
mkdirSync(benchRoot, { recursive: true });

const TOPICS = [
  { id: "d1", label: "So sánh sạc GaN 65W vs 20W", prompt: "So sánh củ sạc nhanh GaN 65W 3 cổng giá 350k và sạc thường 20W 1 cổng giá 180k khi đi công tác" },
  { id: "d2", label: "Bán nhựa in 3D PETG", prompt: "Cuộn nhựa in 3D PETG tốc độ cao 300mm/s trọng lượng 1kg sai số 0.02mm không kéo sợi, giá 280k một cuộn" },
  { id: "d3", label: "Tài chính: trả tối thiểu thẻ tín dụng 5%", prompt: "Tại sao trả tối thiểu thẻ tín dụng 5% mỗi tháng lại khiến bạn mất trắng cả đống tiền lãi phạt" },
  { id: "d4", label: "Mac Mini M4 16GB vs PC 14 triệu", prompt: "Vì sao Mac Mini M4 bản 16GB RAM dựng video 4K mượt và tiết kiệm điện hơn PC truyền thống cùng tầm giá 14 triệu" },
  { id: "d5", label: "Mật ong bạc hà Hà Giang", prompt: "Mật ong hoa bạc hà Hà Giang nguyên chất khai thác trên cao nguyên đá Đồng Văn, sánh đặc, thơm dịu, giá 450k một lít" },
];

const argv = process.argv.slice(2);
const only = (argv.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
const timeoutMs = Number((argv.find((a) => a.startsWith("--timeout=")) || "").split("=")[1] || 180000);

const spokenOf = (raw) => normalizeSpokenNumbers(raw).toLowerCase();
// A tail word that proves the sentence was chopped mid-phrase ("…dùng lần", "…để").
const DANGLING_TAIL = /\b(lần|để|với|cho|và|của|khi|trong|ở|tại|là|các|những|một|không|như|nếu|thì|mà|vì|nên|sẽ|đang|rất)$/iu;

const results = [];
for (const topic of TOPICS) {
  if (only.length && !only.includes(topic.id.replace("d", ""))) continue;
  const dir = path.join(benchRoot, topic.id);
  mkdirSync(path.join(dir, "data"), { recursive: true });
  const route = routeRequest(topic.prompt, { hasFiles: false });
  const specs = extractMandatorySpecs(topic.prompt);
  console.log(`\n=== ${topic.id} · ${topic.label} ===`);
  console.log(`route: kit=${route.selected_kit} intent=${route.intent} voice=${route.voice} runtime=${route.runtime}s specs=${JSON.stringify(specs.map((s) => s.raw))}`);
  const entry = { id: topic.id, label: topic.label, prompt: topic.prompt, route: { kit: route.selected_kit, intent: route.intent, voice: route.voice, runtime: route.runtime }, specs: specs.map((s) => s.raw), ok: false };
  try {
    const t0 = Date.now();
    const res = await draftProject({ dir, kit: route.selected_kit, prompt: topic.prompt, runtime: route.runtime, timeoutMs });
    const elapsed = (Date.now() - t0) / 1000;
    const script = JSON.parse(readFileSync(path.join(dir, "data/script.json"), "utf8"));
    const storyboard = JSON.parse(readFileSync(path.join(dir, "data/storyboard.json"), "utf8"));
    const quality = JSON.parse(readFileSync(path.join(dir, "data/quality.json"), "utf8"));
    const fullText = (script.scenes || []).map((s) => s.voiceover || s.lines?.[0]?.text || "").join(" ");
    const normText = spokenOf(fullText);
    const kept = specs.filter((sp) => normText.includes(spokenOf(sp.raw)) || normText.includes(sp.raw.toLowerCase()));
    const fabricated = findFabricatedNumbers(
      { scenes: script.scenes || [] },
      specs,
      { prompt: topic.prompt },
    );
    const sceneList = (script.scenes || []).map((s) => {
      const vo = s.voiceover || s.lines?.[0]?.text || "";
      return {
        id: s.id,
        voiceover: vo,
        on_screen_text: s.on_screen_text,
        words: countWords(vo),
        truncatedTail: DANGLING_TAIL.test(vo.trim()),
      };
    });
    entry.ok = true;
    entry.elapsedSec = Number(elapsed.toFixed(1));
    entry.usedLlm = res.usedLlm;
    entry.engine = quality.engine;
    entry.title = script.title;
    entry.voice = script.voice;
    entry.scenes = sceneList;
    entry.storyboardTypes = (storyboard.scenes || []).map((s) => `${s.id}:${s.type || "?"}`);
    entry.metrics = {
      totalWords: countWords(fullText),
      avgWordsPerScene: Number((countWords(fullText) / Math.max(1, entry.scenes.length)).toFixed(1)),
      maxWordsPerScene: Math.max(...sceneList.map((s) => s.words)),
      specsTotal: specs.length,
      specsKept: kept.length,
      specsKeptRaw: kept.map((k) => k.raw),
      specsMissing: specs.filter((s) => !kept.includes(s)).map((s) => s.raw),
      fabricated,
      truncatedTails: sceneList.filter((s) => s.truncatedTail).map((s) => s.voiceover),
    };
    console.log(`engine=${quality.engine} scenes=${entry.scenes.length} kept=${kept.length}/${specs.length} fabricated=${fabricated.length ? fabricated.join("; ") : "none"} truncated=${entry.metrics.truncatedTails.length} (${elapsed.toFixed(0)}s)`);
    entry.scenes.forEach((s) => console.log(`  ${s.id} (${s.words}w): ${s.voiceover}${s.truncatedTail ? "   <-- CỤT ĐUÔI" : ""}`));
  } catch (err) {
    entry.error = String(err?.message || err);
    console.log(`FAILED: ${entry.error}`);
  }
  results.push(entry);
  writeFileSync(path.join(benchRoot, "results.json"), JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2) + "\n");
}
console.log(`\n[saved] ${path.join(benchRoot, "results.json")}`);
