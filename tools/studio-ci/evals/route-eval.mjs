#!/usr/bin/env node
// Chấm bộ chọn kit của POST /api/route trên bộ câu thật (mặc định route-cases.json 24 ca),
// chạy CẢ hai đường: LLM (routeWithLlm, gọi thẳng hàm) và từ khoá (routeRequest).
//
//   node tools/studio-ci/evals/route-eval.mjs [--min 20] [--cases <file>]
//        [--max-null N] [--p95-ms N] [--rules-only] [--json <file>]
//
// Ca trong file: {"q":"...","accept":["kit",...]} hoặc {"q":"...","reject":["kit",...]} (hoặc cả hai).
//   - Có `accept`  → kit phải nằm trong `accept`.
//   - Có `reject`  → kit KHÔNG được nằm trong `reject`.
//   - Kit null luôn tính là sai (không có câu trả lời thì không thể gọi là đúng).
//
// exit 0 = điểm LLM ≥ --min, số ca null ≤ --max-null, p95 ≤ --p95-ms
// exit 1 = vi phạm một trong ba cổng trên
// exit 2 = LLM không gọi được (thiếu khoá) hoặc mọi ca đều null (không tính pass).
// Mỗi ca một lần gọi có trần 19 giây (p95 đo trên chính thời gian này nên không vượt 20 giây).
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const DEFAULT_CASES_FILE = path.join(HERE, "route-cases.json");

const { routeRequest } = await import(path.join(ROOT, "sokinl-ai/app/router.mjs"));
const { routeWithLlm, routeLlmConfigured, ROUTE_MODEL } = await import(path.join(ROOT, "sokinl-ai/app/route-llm.mjs"));

const argv = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = argv.indexOf(name);
  return i !== -1 && argv[i + 1] ? argv[i + 1] : dflt;
};
const MIN = Number(opt("--min", "20"));
const CASES_FILE = path.resolve(ROOT, opt("--cases", DEFAULT_CASES_FILE));
const MAX_NULL = argv.includes("--max-null") ? Number(opt("--max-null", String(Infinity))) : Infinity;
const P95_LIMIT = argv.includes("--p95-ms") ? Number(opt("--p95-ms", String(Infinity))) : Infinity;
const RULES_ONLY = argv.includes("--rules-only");
const JSON_OUT = opt("--json", "");
const CASE_TIMEOUT_MS = 19_000; // trần mỗi ca; p95 phải ≤ 20 giây

const pad = (s, n) => {
  const v = String(s ?? "");
  return v.length > n ? v.slice(0, n - 1) + "…" : v + " ".repeat(n - v.length);
};
const ms = (n) => `${Math.round(n)} ms`;

/** p50/p95 theo nearest-rank: chỉ số = ceil(p/100 × n) − 1. */
function percentile(values, p) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx];
}

function loadCases() {
  const rows = JSON.parse(readFileSync(CASES_FILE, "utf8"));
  if (!Array.isArray(rows) || !rows.length) throw new Error(`${path.basename(CASES_FILE)} rỗng hoặc sai định dạng`);
  for (const [i, r] of rows.entries()) {
    const hasAccept = Array.isArray(r?.accept) && r.accept.length > 0;
    const hasReject = Array.isArray(r?.reject);
    if (!r || typeof r.q !== "string" || (!hasAccept && !hasReject)) {
      throw new Error(`ca ${i + 1} thiếu q và accept/reject`);
    }
  }
  return rows;
}

/** Ca đúng khi kit không null, thoả `accept` (nếu có) và không nằm trong `reject` (nếu có). */
function caseOk(c, kit) {
  if (!kit) return false;
  if (Array.isArray(c.accept) && c.accept.length && !c.accept.includes(kit)) return false;
  if (Array.isArray(c.reject) && c.reject.includes(kit)) return false;
  return true;
}

function rulesKit(q) {
  try {
    return routeRequest(q, { hasFiles: false }).kit || null;
  } catch {
    return null;
  }
}

/** @returns {{kit: string|null, reason: string, confidence: string, ms: number, attempts: number, error: string}} */
async function askLlm(q) {
  const t0 = Date.now();
  try {
    const r = await routeWithLlm(q, { hasFiles: false, timeoutMs: CASE_TIMEOUT_MS });
    return {
      kit: r?.kit || null,
      reason: r?.reason || "",
      confidence: r?.confidence || "",
      ms: Date.now() - t0,
      attempts: 1,
      error: r ? "" : "không có JSON hợp lệ",
    };
  } catch (err) {
    return { kit: null, reason: "", confidence: "", ms: Date.now() - t0, attempts: 1, error: String(err?.message || err) };
  }
}

const cases = loadCases();

if (!RULES_ONLY && !routeLlmConfigured()) {
  console.error("LLM không gọi được: thiếu CMD_API_KEY/CLOUD_LLM_* (xem .agents/state/cmdcode.env).");
  console.error("Đây KHÔNG phải pass. Chạy --rules-only để chỉ đo đường từ khoá.");
  process.exit(2);
}

const rows = [];
let llmScore = 0;
let rulesScore = 0;
let llmMsTotal = 0;
let llmCalls = 0;
let llmNull = 0;
const llmTimes = [];

console.log(
  `Route eval · ${cases.length} ca · ${path.basename(CASES_FILE)} · min ${MIN}/${cases.length} · ` +
    `max-null ${Number.isFinite(MAX_NULL) ? MAX_NULL : "∞"} · p95 ≤ ${Number.isFinite(P95_LIMIT) ? `${P95_LIMIT} ms` : "∞"} · ` +
    `model ${RULES_ONLY ? "(bỏ qua LLM)" : ROUTE_MODEL}`
);
console.log(
  `${"#".padEnd(3)} ${pad("câu", 46)} ${pad("kit LLM", 17)} ${pad("LLM", 4)} ${pad("conf", 5)} ` +
    `${pad("kit từ khoá", 17)} ${pad("khoá", 4)}`
);
for (const [i, c] of cases.entries()) {
  const rKit = rulesKit(c.q);
  const rOk = caseOk(c, rKit);
  if (rOk) rulesScore += 1;
  let lKit = null;
  let lOk = false;
  let conf = "";
  let took = 0;
  if (!RULES_ONLY) {
    const r = await askLlm(c.q);
    lKit = r.kit;
    conf = r.confidence;
    took = r.ms;
    llmCalls += r.attempts;
    llmMsTotal += r.ms;
    llmTimes.push(r.ms);
    if (!r.kit) llmNull += 1;
    lOk = caseOk(c, lKit);
    if (lOk) llmScore += 1;
  }
  rows.push({ q: c.q, accept: c.accept, reject: c.reject, rulesKit: rKit, rulesOk: rOk, llmKit: lKit, llmOk: lOk, confidence: conf, ms: took });
  console.log(
    `${String(i + 1).padEnd(3)} ${pad(c.q, 46)} ${pad(lKit ?? "—", 17)} ${pad(lOk ? "ĐÚNG" : lKit ? "sai" : "null", 4)} ` +
      `${pad(conf || "—", 5)} ${pad(rKit ?? "—", 17)} ${pad(rOk ? "ĐÚNG" : "sai", 4)}${lKit ? `  ${ms(took)}` : ""}`
  );
}

const total = cases.length;
const p50 = percentile(llmTimes, 50);
const p95 = percentile(llmTimes, 95);
const avgMs = llmTimes.length ? llmMsTotal / llmTimes.length : 0;
console.log("--------------------------------------");
console.log(`LLM      : ${RULES_ONLY ? "bỏ qua" : `${llmScore}/${total}`}`);
console.log(`Từ khoá  : ${rulesScore}/${total}`);
if (!RULES_ONLY) {
  console.log(
    `Thời gian: p50 ${ms(p50)} · p95 ${ms(p95)} · trung bình ${ms(avgMs)} · ${llmCalls} lần gọi · ` +
      `${llmNull}/${total} ca null`
  );
}

if (JSON_OUT) {
  const out = {
    generatedAt: new Date().toISOString(),
    model: ROUTE_MODEL,
    casesFile: path.relative(ROOT, CASES_FILE),
    min: MIN,
    maxNull: Number.isFinite(MAX_NULL) ? MAX_NULL : null,
    p95LimitMs: Number.isFinite(P95_LIMIT) ? P95_LIMIT : null,
    rulesOnly: RULES_ONLY,
    llm: {
      score: llmScore,
      total,
      avgMs: Math.round(avgMs),
      p50Ms: Math.round(p50),
      p95Ms: Math.round(p95),
      calls: llmCalls,
      nulls: llmNull,
    },
    rules: { score: rulesScore, total },
    cases: rows,
  };
  mkdirSync(path.dirname(path.resolve(ROOT, JSON_OUT)), { recursive: true });
  writeFileSync(path.resolve(ROOT, JSON_OUT), JSON.stringify(out, null, 2) + "\n");
  console.log(`JSON: ${JSON_OUT}`);
}

if (RULES_ONLY) process.exit(0);
if (llmNull === total) {
  console.error("LLM không trả được kết quả nào (mất mạng/hết hạn mức/khoá sai) — không tính là pass.");
  process.exit(2);
}
const failures = [];
if (llmScore < MIN) failures.push(`LLM ${llmScore}/${total} < min ${MIN}`);
if (llmNull > MAX_NULL) failures.push(`có ${llmNull} ca null > max-null ${MAX_NULL}`);
if (p95 > P95_LIMIT) failures.push(`p95 ${Math.round(p95)} ms > ${P95_LIMIT} ms`);
if (failures.length) {
  console.error(`FAIL: ${failures.join(" · ")}.`);
  process.exit(1);
}
console.log(
  `PASS: LLM ${llmScore}/${total} ≥ min ${MIN} · null ${llmNull} ≤ ${Number.isFinite(MAX_NULL) ? MAX_NULL : "∞"} · ` +
    `p95 ${Math.round(p95)} ms ≤ ${Number.isFinite(P95_LIMIT) ? P95_LIMIT : "∞"} ms.`
);
