#!/usr/bin/env node
// build-timings.mjs — mở đường voiceover cho kit explainer (đóng nợ F7: explainer vốn music-only,
// không voice, không caption).
//
// Đầu vào: script.json (tiêu đề + from/after từng cảnh) và các file voice đã sinh
//          assets/audio/vo/<section>.wav  (VieNeu, đặt tên theo id section: intro, scene-1…, outro)
// Đầu ra : data/timings.json  — mỗi section có start/dur/voStart/voDur + words [[w, t0, t1]]
//          và PLAN trong project-data.js được vá lại đúng các mốc đó.
//
// Dùng:
//   node demo/qd-1104/expl/build-timings.mjs [--dir demo/qd-1104/expl] [--voice "Thiện Minh"] [--dry-run]
//
// Không có file voice cho section nào thì section đó giữ nguyên mốc cũ (voDur: 0) — generator
// không bịa thời lượng, và engine vẫn chạy như bản music-only.

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const argv = process.argv.slice(2);
const flag = (n, d = null) => {
  const i = argv.indexOf(`--${n}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : d;
};
const dir = path.resolve(flag("dir", "demo/qd-1104/expl"));
const voiceName = flag("voice", "Thiện Minh");
const dry = argv.includes("--dry-run");
const readJson = (p, d) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return d; } };

const script = readJson(path.join(dir, "script.json"), null);
if (!script) {
  console.error(`không đọc được ${path.join(dir, "script.json")}`);
  process.exit(2);
}
const projectDataPath = path.join(dir, "project-data.js");
const projectData = fs.readFileSync(projectDataPath, "utf8");
const m = /window\.PLAN\s*=\s*(\{[\s\S]*?\});/.exec(projectData);
if (!m) {
  console.error("project-data.js không có window.PLAN = {...};");
  process.exit(2);
}
const plan = JSON.parse(m[1]);

/** Text đọc của 1 section, lấy từ script.json (intro: prompt + dòng chữ; cảnh: before/after). */
function sectionText(id, idx) {
  if (id === "intro") {
    const i = script.intro || {};
    return [i.prompt, i.line1, i.line2a, i.line2b].filter(Boolean).join(". ");
  }
  if (id === "outro") return [script.outro?.line1, script.outro?.line2, script.outro?.cta].filter(Boolean).join(". ");
  const sc = (script.scenes || [])[idx];
  if (!sc) return "";
  return [sc.before, sc.after, sc.title].filter(Boolean).join(". ");
}

const voDir = path.join(dir, "assets", "audio", "vo");
const candidates = (id) => [".wav", ".m4a", ".mp3"].map((ext) => path.join(voDir, `${id}${ext}`)).find((p) => fs.existsSync(p));

function audioDur(file) {
  try {
    const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" });
    return Number(String(out).trim()) || 0;
  } catch {
    return 0;
  }
}

let sceneIdx = 0;
const out = { voice: voiceName, engine: "vieneu", generatedAt: new Date().toISOString(), sections: [] };
for (const sec of plan.sections) {
  const idx = sec.id.startsWith("scene-") ? sceneIdx++ : -1;
  const file = candidates(sec.id);
  const text = sectionText(sec.id, idx);
  const dur = file ? audioDur(file) : 0;
  const entry = { ...sec, text, file: file ? path.relative(dir, file) : null, voDur: 0, words: [] };
  if (dur > 0) {
    const words = String(text).normalize("NFC").split(/\s+/).filter(Boolean);
    const step = dur / Math.max(1, words.length);
    entry.voStart = Number((sec.voStart ?? sec.start + 0.35).toFixed(2));
    entry.voDur = Number(dur.toFixed(2));
    entry.words = words.map((w, i) => [w.toLowerCase().replace(/[.,!?;:…"“”]/g, ""), Number((entry.voStart + i * step).toFixed(2)), Number((entry.voStart + (i + 1) * step).toFixed(2))]);
  }
  out.sections.push(entry);
}

const outPath = path.join(dir, "data", "timings.json");
if (!dry) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(out, null, 2)}\n`);
  // vá window.PLAN trong project-data.js đúng các mốc vừa đo (không đụng phần khác của file)
  const nextPlan = { ...plan, voice: voiceName, sections: out.sections };
  const patched = projectData.replace(/window\.PLAN\s*=\s*\{[\s\S]*?\};/, `window.PLAN = ${JSON.stringify(nextPlan)};`);
  fs.writeFileSync(projectDataPath, patched);

  // Có voice thì phải có thẻ <audio> để hyperframes phát đúng chỗ: engine chỉ vẽ caption theo
  // PLAN, không tự phát file. Thẻ cũ (nếu có) bị thay, nên chạy lại nhiều lần vẫn sạch.
  const htmlPath = path.join(dir, "index.html");
  if (fs.existsSync(htmlPath)) {
    let html = fs.readFileSync(htmlPath, "utf8");
    html = html.replace(/\n?\s*<!-- VO:BEGIN -->[\s\S]*?<!-- VO:END -->/g, "");
    const tags = out.sections
      .filter((sec) => sec.file && sec.voDur > 0)
      .map((sec) => `      <audio id="vo-${sec.id}" src="${sec.file}" data-start="${sec.voStart}" data-duration="${sec.voDur}" data-track-index="3" data-volume="1"></audio>`)
      .join("\n");
    if (tags) {
      const block = `\n      <!-- VO:BEGIN -->\n${tags}\n      <!-- VO:END -->`;
      // chèn ngay sau thẻ audio cuối cùng của composition
      html = html.replace(/(<audio[^>]*><\/audio>)(?!\s*<audio)(?!\s*<!-- VO:BEGIN -->)/, `$1${block}`);
    }
    fs.writeFileSync(htmlPath, html);
  }
}
const voiced = out.sections.filter((s) => s.voDur > 0).length;
console.log(`${dry ? "[dry-run] " : ""}${voiced}/${out.sections.length} section có voice · ${path.relative(process.cwd(), outPath)}`);
if (!voiced) console.log("Chưa có file voice: đặt assets/audio/vo/<section>.wav rồi chạy lại (script sinh voice của kit dùng VieNeu).");
