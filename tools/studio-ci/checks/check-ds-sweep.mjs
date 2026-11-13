#!/usr/bin/env node
// check-ds-sweep.mjs — Bộ kiểm của Claude (DSH KHÔNG được sửa file này).
// Luật anh Long 13/11/2026: mọi lời gọi qua Command Code chỉ dùng deepseek/deepseek-v4.1-flash.
// Kiểm tĩnh các file trong danh sách: mã (bỏ chú thích) không còn id model nào khác, không còn beam:free/laguna,
// và max_tokens (nếu có) không dưới 6000 (DeepSeek 4.1 Flash tính phần suy nghĩ vào max_tokens).
//   node tools/studio-ci/checks/check-ds-sweep.mjs
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const ALLOWED = "deepseek/deepseek-v4.1-flash";
const FILES = [
  "tools/itops/ask.sh",
  "tools/youtube/user-loop/rubric-score.mjs",
  "tools/voice-gen.py",
  "sokinl-ai/app/tools/simple-draft.mjs",
  "tools/review-llm.mjs",
];
// max_tokens chỉ kiểm ở các file chỉ gọi Command Code (simple-draft còn đường provider khác).
const MAXTOK_FILES = new Set(["tools/itops/ask.sh", "tools/youtube/user-loop/rubric-score.mjs", "tools/voice-gen.py", "tools/review-llm.mjs"]);
const VENDORS = "google|deepseek|reflection|poolside|xiaomi|qwen|moonshotai|z-ai|meta|xai|stepfun|minimax|inclusionai|nvidia|anthropic|openai|mistral|cohere";

function strip(file, src) {
  if (/\.(mjs|js)$/.test(file)) {
    return src
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .split("\n")
      .map((l) => (l.trim().startsWith("//") ? "" : l))
      .join("\n");
  }
  // .sh / .py: bỏ dòng chú thích bắt đầu bằng #, bỏ docstring """...""" của python
  let s = src;
  if (file.endsWith(".py")) s = s.replace(/"""[\s\S]*?"""/g, "");
  return s
    .split("\n")
    .map((l) => (l.trim().startsWith("#") ? "" : l))
    .join("\n");
}

let fail = 0;
for (const rel of FILES) {
  let src = "";
  try {
    src = readFileSync(path.join(WS, rel), "utf8");
  } catch (e) {
    console.log(`FAIL  ${rel} — khong doc duoc: ${e.message}`);
    fail++;
    continue;
  }
  const code = strip(rel, src);
  const problems = [];
  const re = new RegExp(`(?:^|[^A-Za-z0-9_-])((?:${VENDORS})\\/[A-Za-z0-9][A-Za-z0-9.:_-]*)`, "g");
  const ids = new Set();
  for (const m of code.matchAll(re)) {
    // bỏ cờ của regex literal kiểu /google|openai/gi (phần sau "/" chỉ gồm chữ cờ gimsuy)
    if (/^[a-z-]+\/[gimsuy]{1,6}$/.test(m[1])) continue;
    ids.add(m[1]);
  }
  const others = [...ids].filter((id) => id !== ALLOWED && !id.startsWith("deepseek/deepseek-v4.1-flash/"));
  if (others.length) problems.push("model la: " + others.join(", "));
  const dead = code.match(/beam:free|laguna/gi) || [];
  if (dead.length) problems.push(`con ${dead.length} cho beam:free/laguna`);
  if (MAXTOK_FILES.has(rel)) {
    for (const m of code.matchAll(/max_tokens["']?\s*[:=]\s*(\d+)/g)) {
      if (Number(m[1]) < 6000) problems.push(`max_tokens=${m[1]} < 6000`);
    }
  }
  if (problems.length) {
    fail++;
    console.log(`FAIL  ${rel} — ${problems.join("; ")}`);
  } else {
    console.log(`PASS  ${rel} — model trong ma: ${[...ids].join(", ") || "(khong nhac ten)"}`);
  }
}
console.log(`check-ds-sweep: ${FILES.length - fail}/${FILES.length} PASS`);
process.exit(fail ? 1 : 0);
