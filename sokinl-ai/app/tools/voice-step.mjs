#!/usr/bin/env node
// voice-step.mjs — sinh voiceover cho các kit music-only khi người dùng bật "Có giọng thuyết minh".
//
// Vì sao có file này: explainer / saas-demo / review / product-promo là kit music-only, template
// không có scripts/generate-voiceover.mjs. Trước đây bật voice chỉ đổi cờ mà không có gì chạy.
// Ở đây dùng đúng engine VieNeu mà các motion kit đang dùng (tts-vieneu-batch.py), đọc text từ
// chính project, ghi assets/audio/vo/<id>.wav rồi (nếu là explainer) cập nhật timings.
//
// Dùng:
//   node sokinl-ai/app/tools/voice-step.mjs <projectDir> [--voice "Thiện Minh"] [--shape auto|explainer|scenes]
//        [--force] [--dry-run]
//
// Exit 0 = có ít nhất 1 file voice; 2 = không đọc được script; 3 = thiếu VieNeu/không tổng hợp được.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const argv = process.argv.slice(2);
const flag = (n, d = null) => {
  const i = argv.indexOf(`--${n}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : d;
};
const has = (n) => argv.includes(`--${n}`);
const root = path.resolve(argv.find((a) => !a.startsWith("--")) || ".");
const voice = flag("voice", "Thiện Minh");
const dry = has("dry-run");
const force = has("force");

const readJson = (p, d) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return d; } };
const script = readJson(path.join(root, "data", "script.json"), null) || readJson(path.join(root, "script.json"), null);
if (!script) {
  console.error(`không thấy script.json trong ${root}`);
  process.exit(2);
}

const shapeArg = flag("shape", "auto");
const isExplainer = shapeArg === "explainer" || (shapeArg === "auto" && (script.intro || script.labels));

/** Chia text thành job {id, text}: explainer theo section, kit khác theo cảnh. */
function planJobs() {
  const jobs = [];
  if (isExplainer) {
    const i = script.intro || {};
    jobs.push({ id: "intro", text: [i.prompt, i.line1, i.line2a, i.line2b].filter(Boolean).join(". ") });
    (script.scenes || []).forEach((sc, k) => {
      jobs.push({ id: `scene-${k + 1}`, text: [sc.before, sc.after, sc.title].filter(Boolean).join(". ") });
    });
    const o = script.outro || {};
    jobs.push({ id: "outro", text: [o.line1, o.line2, o.cta].filter(Boolean).join(". ") });
  } else {
    for (const sc of script.scenes || []) {
      const text = String(sc.voiceover || sc.lines?.[0]?.text || sc.text || "").trim();
      if (sc.id && text) jobs.push({ id: sc.id, text });
    }
  }
  return jobs.filter((j) => j.text && j.text.trim().length > 2);
}

const jobs = planJobs();
if (!jobs.length) {
  console.error("script.json không có câu nào để đọc");
  process.exit(2);
}

const voDir = path.join(root, "assets", "audio", "vo");
fs.mkdirSync(voDir, { recursive: true });
const todo = jobs
  .map((j) => ({ ...j, out: path.join(voDir, `${j.id}.wav`) }))
  .filter((j) => force || !fs.existsSync(j.out) || fs.statSync(j.out).size < 2048);

if (!todo.length) {
  console.log(`đã có đủ ${jobs.length} file voice, không cần tổng hợp lại (dùng --force để đọc lại)`);
} else if (dry) {
  console.log(`[dry-run] sẽ đọc ${todo.length}/${jobs.length} câu bằng ${voice}:`);
  for (const j of todo) console.log(`  ${j.id}: ${j.text.slice(0, 70)}`);
} else {
  // Tìm VieNeu: venv của ~/.sokinl trước, sau đó python3 hệ thống.
  const venv = path.join(os.homedir(), ".sokinl", "vieneu-env", "bin", "python");
  const py = fs.existsSync(venv) ? venv : "python3";
  const repoSkills = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "..", "..", "skills");
  const runners = [
    path.join(os.homedir(), ".claude", "skills", "sokinl-motion-farm-market-9x16", "scripts", "tts-vieneu-batch.py"),
    path.join(os.homedir(), ".claude", "skills", "ds-tao-video", "scripts", "tts-vieneu-batch.py"),
    path.join(repoSkills, "sokinl-motion-farm-market-9x16", "scripts", "tts-vieneu-batch.py"),
    path.join(repoSkills, "ds-tao-video", "scripts", "tts-vieneu-batch.py"),
  ];
  const runner = runners.find((p) => fs.existsSync(p));
  if (!runner) {
    console.error("không tìm thấy tts-vieneu-batch.py (tầng skill đã đóng băng) — cài skill farm-market hoặc trỏ VOICE_RUNNER");
    process.exit(3);
  }
  const listFile = path.join(os.tmpdir(), `voice-step-${process.pid}.json`);
  fs.writeFileSync(listFile, JSON.stringify(todo.map(({ text, out }) => ({ text, out }))));
  console.log(`> VieNeu ${voice}: ${todo.length} câu (model nạp ~12s)`);
  const r = spawnSync(py, [process.env.VOICE_RUNNER || runner, listFile, "--voice", voice], {
    stdio: "inherit",
    env: { ...process.env, PYTHONIOENCODING: "utf-8", HF_HUB_DISABLE_SYMLINKS_WARNING: "1" },
  });
  try { fs.rmSync(listFile, { force: true }); } catch {}
  if (r.status !== 0) {
    console.error("VieNeu tổng hợp lỗi — xem log phía trên");
    process.exit(3);
  }
}

const made = jobs.filter((j) => fs.existsSync(path.join(voDir, `${j.id}.wav`)));
console.log(`${made.length}/${jobs.length} file voice trong assets/audio/vo/`);

// Explainer: đo lại timings ngay sau khi có voice, để PLAN khớp độ dài thật.
if (isExplainer && made.length && !dry) {
  const bt = path.join(root, "build-timings.mjs");
  if (fs.existsSync(bt)) {
    const r = spawnSync("node", [bt, "--dir", root, "--voice", voice], { stdio: "inherit" });
    if (r.status !== 0) console.warn("build-timings lỗi — chạy tay: node build-timings.mjs --dir .");
  }
}
process.exit(made.length ? 0 : 1);
