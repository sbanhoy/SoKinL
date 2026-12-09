#!/usr/bin/env node
// check-llm-direct.mjs — Cổng CI của Claude (DSH KHÔNG được sửa file này).
// Luật: mọi lời gọi LLM đi qua tools/llm/gateway.mjs. File nằm trong MUST_CLEAN không được gọi thẳng;
// file trong DEBT (chưa chuyển) chỉ cảnh báo; file MỚI gọi thẳng → FAIL.
//   node tools/studio-ci/checks/check-llm-direct.mjs [--stage a|c]
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const DS = "deepseek/deepseek-v4.1-flash";
const stage = (process.argv[process.argv.indexOf("--stage") + 1] || "a").toLowerCase();
const PAT = /chat\/completions|api\.commandcode\.ai|codex\.fosta\.app|generativelanguage\.googleapis\.com|127\.0\.0\.1:9788|Helpers\/agy/;
const PAT_STRICT = /review-proxy\.mjs|review-gemini\.py|fosta|FOSTA|gemini-provider\.env/;
const MUST_CLEAN = [
  "sokinl-ai/app/auto-rescue.mjs",
  "sokinl-ai/app/preflight.mjs",
  "sokinl-ai/app/reviewer.mjs",
  "sokinl-ai/app/route-llm.mjs",
  "tools/review-llm.mjs",
  ...(stage === "c" ? ["sokinl-ai/app/tools/simple-draft.mjs"] : []),
];
// Nợ đã biết 14/11/2026 (chưa chuyển sang cổng chung). Không thêm file mới vào đây nếu chưa có anh/Claude duyệt.
const DEBT = new Set([
  "sokinl-ai/app/tools/media-vision.mjs",
  "sokinl-ai/app/tools/qc-criteria/f-pipeline.mjs",
  "tools/anh-fosta/gen-anh.sh",
  "tools/anh-fosta/test/e2e.sh",
  "tools/anh-fosta/test/unit.sh",
  "tools/env-doctor.sh",
  // Báo nhầm: chỉ grep chuỗi 'chat/completions' để KIỂM rubric-score không gọi thẳng (chỉ huy thêm 09/12).
  "tools/night/checks/check-p10-p11b.sh",
  "tools/harness2/proposer_llm.py",
  "tools/itops/ask.sh",
  "tools/itops/sre-daemon.mjs",
  "tools/review-gemini.py",
  "tools/review-proxy.mjs",
  "tools/vfx/_ocr.py",
  "tools/vfx/score.py",
  "tools/vision-ask.py",
  "tools/vision.mjs",
  "tools/youtube/topic-bank/codex.mjs",
  "tools/youtube/user-loop/brain.mjs",
  "tools/youtube/user-loop/rubric-score.mjs",
  "tools/youtube/user-loop/subject.mjs",
]);
const SKIP = /(^|\/)(node_modules|_archive|tests?|fixtures)(\/|$)|\.test\.|^tools\/studio-ci\/|^tools\/llm\//;

let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
function walk(dir, out = []) {
  for (const e of readdirSync(path.join(WS, dir), { withFileTypes: true })) {
    const rel = path.posix.join(dir, e.name);
    if (SKIP.test(rel)) continue;
    if (e.isDirectory()) walk(rel, out);
    else if (/\.(mjs|js|py|sh)$/.test(e.name)) out.push(rel);
  }
  return out;
}
const files = [...walk("sokinl-ai/app"), ...walk("tools")];
const offenders = files.filter((f) => {
  try {
    return statSync(path.join(WS, f)).size < 3e6 && PAT.test(readFileSync(path.join(WS, f), "utf8"));
  } catch {
    return false;
  }
});
for (const f of MUST_CLEAN) {
  const s = readFileSync(path.join(WS, f), "utf8");
  const hit = [s.match(PAT)?.[0], s.match(PAT_STRICT)?.[0]].filter(Boolean);
  rec(`phai sach: ${f}`, hit.length === 0, hit.join(", "));
}
const fresh = offenders.filter((f) => !DEBT.has(f) && !MUST_CLEAN.includes(f));
rec("khong co file MOI goi LLM truc tiep", fresh.length === 0, fresh.join(", "));
const debtLeft = offenders.filter((f) => DEBT.has(f));
console.log(`WARN  no cu chua chuyen sang cong: ${debtLeft.length} file`);

// ---------- hành vi ----------
const reviewer = await import(pathToFileURL(path.join(WS, "sokinl-ai/app/reviewer.mjs")).href);
const b1 = reviewer.resolveBackends({ CMD_API_KEY: "x" }) || [];
const bad1 = b1.filter((b) => !/deepseek/i.test(b.label) || /gemini|agy|proxy|dsh/i.test(b.label));
rec("reviewer: chi con backend DeepSeek", b1.length >= 1 && bad1.length === 0, b1.map((b) => b.label).join(" | "));
const b2 = reviewer.resolveBackends({ CMD_API_KEY: "x", REVIEW_CMD: "echo test", GEMINI_API_KEY: "g", DEEPSEEK_API_KEY: "d" }) || [];
rec("reviewer: REVIEW_CMD van dung duoc; GEMINI_API_KEY/DEEPSEEK_API_KEY khong them backend", b2[0]?.kind === "command" && /echo test/.test(b2[0]?.cmd || "") && !b2.some((b) => /gemini|dsh/i.test(b.label || "")), b2.map((b) => b.label).join(" | "));
const pf = await import(pathToFileURL(path.join(WS, "sokinl-ai/app/preflight.mjs")).href);
const env = pf.envFor({ id: "tech" });
const llmVals = Object.entries(env).filter(([k]) => /CLOUD_LLM|REVIEW_VISION_MODEL|COMMAND_CODE_MODEL/.test(k));
const badEnv = llmVals.filter(([k, v]) => /MODEL/.test(k) ? v !== DS : /BASE_URL/.test(k) ? !/commandcode\.ai/.test(v) : false);
rec("preflight.envFor: khong con FOSTA, model (neu co) = DS", badEnv.length === 0 && !JSON.stringify(llmVals).includes("fosta"), llmVals.filter(([k]) => !/KEY/.test(k)).map(([k, v]) => `${k}=${v}`).join(" "));
if (stage === "c") {
  // Sau khi simple-draft đi qua cổng: preflight không còn phát biến LLM nào, không còn địa chỉ Command Code
  // dưới bất kỳ dạng nào (kể cả ghép chuỗi — lần 1 đã bị lách bằng cách tách host thành 2 mảnh).
  const pfSrc = readFileSync(path.join(WS, "sokinl-ai/app/preflight.mjs"), "utf8");
  rec("stage c: preflight.envFor khong con bien CLOUD_LLM_*/COMMAND_CODE_MODEL/REVIEW_VISION_MODEL", llmVals.length === 0, llmVals.map(([k]) => k).join(","));
  rec("stage c: preflight.mjs khong con chu 'commandcode' / 'provider/v1' (ke ca tach chuoi)", !/commandcode|provider\/v1|["']api\.["']|command["']\s*\+\s*["']code/i.test(pfSrc));
}
console.log(`check-llm-direct (stage ${stage}): ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
