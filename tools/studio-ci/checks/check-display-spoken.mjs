#!/usr/bin/env node
// check-display-spoken.mjs — Bộ kiểm của Claude (DSH KHÔNG được sửa): phụ đề/chữ hiển thị giữ chính tả chuẩn, phiên âm chỉ
// nằm trong bảng phát âm (script.json "pronounce" → applyPronounce → line.say) cho giọng đọc.
// Ca thật 14/11 17:26 (tech "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu"): lời đọc + phụ đề ghi "oai phai 7", "chín phẩy sáu Gbps".
//   node tools/studio-ci/checks/check-display-spoken.mjs
import { spawnSync } from "node:child_process";
import { readFileSync, mkdirSync, mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SD = path.join(WS, "sokinl-ai/app/tools/simple-draft.mjs");
const PIO = await import(pathToFileURL(path.join(WS, "sokinl-core/pipeline/scripts/project-io.mjs")).href);
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
const PHON = /oai[\s-]?phai|ây[\s-]?ai|cáp[\s-]?cắt|pờ[\s-]?rê|chát[\s-]?gi[\s-]?pi[\s-]?ti/i;
const runs = [
  { kit: "tech", runtime: 45, prompt: "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu", must: /Wi-?Fi/, key: /^wi-?fi/i, say: /oai/i },
  { kit: "option-compare", runtime: 45, prompt: "CapCut, Premiere hay AI editor cho người mới?", must: /\bAI\b|CapCut/, key: /^(ai|capcut)$/i, say: /ây|cáp|cắp/i },
];
for (const r of runs) {
  const dir = tmpDir(`ds-${r.kit}-`);
  mkdirSync(path.join(dir, "data"));
  const p = spawnSync(process.execPath, [SD, "--project", dir, "--kit", r.kit, "--prompt", r.prompt, "--runtime", String(r.runtime)], { encoding: "utf8", timeout: 400000, env: { ...process.env, LLM_USAGE_LOG: path.join(dir, "u.jsonl") } });
  let script = {};
  try {
    script = JSON.parse(readFileSync(path.join(dir, "data/script.json"), "utf8"));
  } catch {}
  const scenes = Array.isArray(script.scenes) ? script.scenes : [];
  const shown = scenes.flatMap((s) => [s.voiceover, s.on_screen_text, ...(Array.isArray(s.lines) ? s.lines.map((l) => l.text) : [])]).filter(Boolean).join(" \n ");
  rec(`${r.kit}: viet xong (exit 0, ${scenes.length} canh)`, p.status === 0 && scenes.length >= 3, String(p.stderr).slice(-150));
  const ph = shown.match(PHON);
  rec(`${r.kit}: chu hien thi/loi doc KHONG co phien am`, !ph, ph ? `thay "${ph[0]}" trong: ${shown.slice(Math.max(0, shown.indexOf(ph[0]) - 30), shown.indexOf(ph[0]) + 40)}` : "");
  rec(`${r.kit}: giu chinh ta chuan (${r.must})`, r.must.test(shown));
  const pron = script.pronounce && typeof script.pronounce === "object" ? script.pronounce : {};
  const keys = Object.keys(pron).filter((k) => r.key.test(k));
  rec(`${r.kit}: script.json co bang "pronounce" cho thuat ngu ngoai`, keys.length >= 1, JSON.stringify(pron).slice(0, 160));
  let said = [];
  try {
    const applied = PIO.applyPronounce(script);
    said = applied.scenes.flatMap((s) => (s.lines || []).map((l) => PIO.spokenText(l)));
  } catch (e) {
    said = ["LOI: " + e.message];
  }
  rec(`${r.kit}: qua applyPronounce, giong doc nhan ban phien am`, said.some((t) => r.say.test(t)), said.slice(0, 2).join(" | ").slice(0, 160));
  const lineText = scenes.every((s) => Array.isArray(s.lines) && s.lines.every((l) => typeof l.text === "string" && !PHON.test(l.text)));
  rec(`${r.kit}: lines[].text (nguon phu de) giu chinh ta chuan`, lineText);
}
console.log(`check-display-spoken: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
