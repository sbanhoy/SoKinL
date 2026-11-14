#!/usr/bin/env node
// check-draft-speed.mjs — Bộ kiểm của Claude (DSH KHÔNG được sửa): viết kịch bản nhanh mà vẫn đủ dài, đúng khuôn.
// Đo 14/11: mỗi kịch bản gọi LLM 3–4 lần (40–105 s/lần) vì cổng "≤ 20 từ/cảnh" mâu thuẫn ngân sách mới
// và cổng viral ép khung vấn đề/nguyên nhân/lợi ích → bị viết lại 2 lần, vẫn chỉ 6/10. Có lần chạm trần 8000 token → rỗng.
//   node tools/studio-ci/checks/check-draft-speed.mjs
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SD = path.join(WS, "sokinl-ai/app/tools/simple-draft.mjs");
const { validateDraft } = await import(pathToFileURL(path.join(WS, "sokinl-ai/app/tools/draft-validate.mjs")).href);
const WPS = 3.4;
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
const words = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;
const sceneText = (sc) => sc.voiceover || (Array.isArray(sc.lines) ? sc.lines.map((l) => l.text || l.say || "").join(" ") : "") || "";
const URL1 = "https://vi.wikipedia.org/wiki/D%C5%A9ng_s%C4%A9_Hesman";
const hesman = {
  needed: true, subject: "Dũng sĩ Hesman", queries: [], unknown: false, ms: 1,
  sources: [{ url: URL1, title: "Dũng sĩ Hesman" }],
  facts: [
    "Dũng sĩ Hesman là bộ truyện tranh dài 160 tập, mỗi tập 72 trang.",
    "Họa sĩ Nguyễn Hùng Lân thiết kế bộ truyện từ năm 1992 đến năm 1997.",
    "Ban đầu họa sĩ Hùng Lân phóng tác 4 tập từ phim hoạt hình Voltron, sau đó tự sáng tác thêm 156 tập.",
    "Tên Hesman được mường tượng từ câu \"He is man\".",
    "Khi xuất bản, mỗi tuần ra một tập.",
  ].map((t) => ({ text: t, source: { url: URL1, title: "Dũng sĩ Hesman" } })),
};
const runs = [
  { kit: "comic", runtime: 35, prompt: "làm video về hesman", research: hesman },
  { kit: "option-compare", runtime: 45, prompt: "CapCut, Premiere hay AI editor cho người mới?" },
  { kit: "tech", runtime: 45, prompt: "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu" },
];
for (const r of runs) {
  const dir = tmpDir(`speed-${r.kit}-`);
  mkdirSync(path.join(dir, "data"));
  if (r.research) writeFileSync(path.join(dir, "data/research.json"), JSON.stringify(r.research));
  const usage = path.join(dir, "u.jsonl");
  const t0 = Date.now();
  const p = spawnSync(process.execPath, [SD, "--project", dir, "--kit", r.kit, "--prompt", r.prompt, "--runtime", String(r.runtime)], { encoding: "utf8", timeout: 400000, env: { ...process.env, LLM_USAGE_LOG: usage } });
  const sec = Math.round((Date.now() - t0) / 1000);
  const calls = existsSync(usage) ? readFileSync(usage, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
  let script = {};
  let sb = {};
  try {
    script = JSON.parse(readFileSync(path.join(dir, "data/script.json"), "utf8"));
    sb = JSON.parse(readFileSync(path.join(dir, "data/storyboard.json"), "utf8"));
  } catch {}
  const scenes = Array.isArray(script.scenes) ? script.scenes : [];
  const total = scenes.reduce((n, sc) => n + words(sceneText(sc)), 0);
  const want = r.runtime * WPS;
  const hook = words(sceneText(scenes[0] || {}).split(/[.!?…]/)[0]);
  const engine = (String(p.stdout).match(/engine: ([^·\n]+)/) || [])[1]?.trim() || "";
  const v = validateDraft(r.kit, script, sb);
  const empty = calls.filter((c) => c.empty || (c.completion_tokens && c.completion_tokens >= (c.max_tokens || 1e9))).length;
  const probs = [];
  if (p.status !== 0 || /fallback/.test(engine)) probs.push(`exit ${p.status} engine=${engine}`);
  if (calls.length > 2) probs.push(`${calls.length} lan goi LLM (> 2)`);
  if (sec > 180) probs.push(`${sec}s (> 180)`);
  if (total < want * 0.8 || total > want * 1.25) probs.push(`${total} tu (can ${Math.round(want * 0.8)}-${Math.round(want * 1.25)})`);
  if (hook > 14) probs.push(`cau hook ${hook} tu (> 14)`);
  if (!v.ok) probs.push("sai khuon: " + v.errors.join(";"));
  if (empty) probs.push(`${empty} lan tra rong/cham tran`);
  rec(`${r.kit} ${r.runtime}s: ${calls.length} lan goi, ${sec}s, ${scenes.length} canh, ${total} tu, hook ${hook} tu`, probs.length === 0, probs.join("; ") || `ms/lan: ${calls.map((c) => c.ms).join(",")}`);
}
console.log(`check-draft-speed: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
