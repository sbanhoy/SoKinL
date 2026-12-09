#!/usr/bin/env node
// check-length.mjs — Bộ kiểm của Claude: kịch bản đủ dài theo thời lượng kit (DSH KHÔNG được sửa file này).
// Đo 14/11: giọng VieNeu đọc ~3,4 từ/giây (41 từ → 12,1 s). Video comic runtime 35 chỉ ra 12 s vì kịch bản 4 cảnh/41 từ.
//   node tools/studio-ci/checks/check-length.mjs [--live]
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SD = path.join(WS, "sokinl-ai/app/tools/simple-draft.mjs");
const WPS = 3.4;
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
const sd = await import(pathToFileURL(SD).href);
rec("export draftBudget()", typeof sd.draftBudget === "function");
if (typeof sd.draftBudget === "function") {
  const cases = [
    { kit: "comic", runtime: 35, scenes: [5, 7] },
    { kit: "tech", runtime: 45, scenes: [5, 8] },
    { kit: "option-compare", runtime: 45, scenes: [5, 6] },
    { kit: "farm", runtime: 30, sales: true, scenes: [5, 6] },
  ];
  for (const c of cases) {
    const b = sd.draftBudget({ kit: c.kit, runtime: c.runtime, sales: !!c.sales });
    const want = Math.round(c.runtime * WPS);
    const ok = b && b.sceneCount >= c.scenes[0] && b.sceneCount <= c.scenes[1] && Math.abs(b.wordsTotal - want) <= 6 && Array.isArray(b.wordsPerScene) && b.wordsPerScene[0] >= 8 && b.wordsPerScene[1] <= 40;
    rec(`draftBudget ${c.kit} ${c.runtime}s: ${c.scenes.join("-")} canh, ~${want} tu`, ok, JSON.stringify(b));
  }
  const long = sd.draftBudget({ kit: "tech", runtime: 80, sales: false });
  rec("draftBudget tech 80s (shortform) van ~272 tu", long && Math.abs(long.wordsTotal - Math.round(80 * WPS)) <= 6, JSON.stringify(long));
}

const words = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;
const sceneText = (sc) => sc.voiceover || (Array.isArray(sc.lines) ? sc.lines.map((l) => l.text || l.say || "").join(" ") : "") || "";

if (process.argv.includes("--live")) {
  const { validateDraft } = await import(pathToFileURL(path.join(WS, "sokinl-ai/app/tools/draft-validate.mjs")).href);
  const URL1 = "https://vi.wikipedia.org/wiki/D%C5%A9ng_s%C4%A9_Hesman";
  const research = {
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
    { kit: "comic", runtime: 35, prompt: "làm video về hesman", research },
    { kit: "option-compare", runtime: 45, prompt: "CapCut, Premiere hay AI editor cho người mới?" },
    { kit: "tech", runtime: 45, prompt: "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu" },
  ];
  for (const r of runs) {
    const dir = tmpDir(`len-${r.kit}-`);
    mkdirSync(path.join(dir, "data"));
    if (r.research) writeFileSync(path.join(dir, "data/research.json"), JSON.stringify(r.research));
    const t0 = Date.now();
    const p = spawnSync(process.execPath, [SD, "--project", dir, "--kit", r.kit, "--prompt", r.prompt, "--runtime", String(r.runtime)], { encoding: "utf8", timeout: 360000, env: { ...process.env, LLM_USAGE_LOG: path.join(dir, "u.jsonl") } });
    let script = {};
    let sb = {};
    try {
      script = JSON.parse(readFileSync(path.join(dir, "data/script.json"), "utf8"));
      sb = JSON.parse(readFileSync(path.join(dir, "data/storyboard.json"), "utf8"));
    } catch {}
    const scenes = Array.isArray(script.scenes) ? script.scenes : [];
    const total = scenes.reduce((n, sc) => n + words(sceneText(sc)), 0);
    const want = r.runtime * WPS;
    const sentences = scenes.flatMap((sc) => sceneText(sc).split(/[.!?…]+/).map((x) => x.trim()).filter(Boolean));
    const longest = Math.max(0, ...sentences.map(words));
    const engine = (String(p.stdout).match(/engine: ([^·\n]+)/) || [])[1]?.trim() || "";
    const v = validateDraft(r.kit, script, sb);
    rec(`THAT ${r.kit} ${r.runtime}s: ${scenes.length} canh, ${total} tu (can ${Math.round(want * 0.8)}-${Math.round(want * 1.25)}), cau dai nhat ${longest} tu`,
      p.status === 0 && !/fallback/.test(engine) && total >= want * 0.8 && total <= want * 1.25 && longest <= 20 && v.ok,
      `exit ${p.status} engine=${engine} schema=${v.ok ? "ok" : v.errors.join(";")} ${Math.round((Date.now() - t0) / 1000)}s`);
  }
}
console.log(`check-length: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
