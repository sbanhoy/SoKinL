// Tầng probe QC-1000: 6 kiểu http / cli / file / node / test / compose.
// Hợp đồng: runProbe KHÔNG BAO GIỜ ném ra ngoài. Mọi thứ trả về object thống nhất
// { id, ok, skipped, evidence, ms, error, attempts }. evidence ngắn <= 300 ký tự,
// toàn bộ output thô ghi vào <tmpDir>/logs/<id>.log.
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import { pathToFileURL } from "node:url";

export const PROBE_KINDS = ["http", "cli", "file", "node", "test", "compose"];

const EVIDENCE_LIMIT = 300;
const LOG_LIMIT = 200_000;
const MAX_DEPTH = 3;

// ---------------------------------------------------------------- helpers

function clip(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, EVIDENCE_LIMIT);
}

function show(value) {
  if (typeof value === "string") return JSON.stringify(value);
  if (value instanceof RegExp) return String(value);
  try {
    const text = JSON.stringify(value);
    if (text === undefined) return String(value);
    return text.length > 120 ? `${text.slice(0, 117)}...` : text;
  } catch {
    return String(value);
  }
}

function safeId(id) {
  return String(id || "probe").replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 80);
}

// Nhận cả "pattern", "/pattern/flag", hoặc RegExp. Không hợp lệ thì trả null.
function compile(pattern, { global = false } = {}) {
  if (pattern instanceof RegExp) {
    const flags = global && !pattern.flags.includes("g") ? `${pattern.flags}g` : pattern.flags;
    return new RegExp(pattern.source, flags);
  }
  if (typeof pattern !== "string" || pattern === "") return null;
  let source = pattern;
  let flags = "";
  const slashForm = /^\/([\s\S]+)\/([a-zA-Z]*)$/.exec(pattern);
  if (slashForm) {
    source = slashForm[1];
    flags = slashForm[2];
  }
  if (global && !flags.includes("g")) flags += "g";
  try {
    return new RegExp(source, flags);
  } catch {
    return null;
  }
}

function countMatches(pattern, text) {
  const re = compile(pattern, { global: true });
  if (!re) return -1;
  const hits = String(text).match(re);
  return hits ? hits.length : 0;
}

function pick(obj, selector) {
  if (!selector) return obj;
  return String(selector)
    .split(".")
    .filter((part) => part !== "")
    .reduce((acc, key) => (acc === null || acc === undefined ? acc : acc[key]), obj);
}

// So một giá trị thật với khối expect. Bỏ qua status/pick vì xử lý riêng.
function checkExpect(value, expect) {
  if (!expect || typeof expect !== "object") return [];
  const problems = [];
  for (const [key, want] of Object.entries(expect)) {
    if (key === "status" || key === "pick") continue;
    if (key === "len" || key === "length") {
      const got = value === null || value === undefined ? undefined : value.length;
      if (got !== Number(want)) problems.push(`len ${show(got)} != ${show(want)}`);
    } else if (key === "equals" || key === "equal" || key === "deepEquals") {
      if (!isDeepStrictEqual(value, want)) problems.push(`${show(value)} != ${show(want)}`);
    } else if (key === "includes") {
      const hit =
        typeof value === "string"
          ? value.includes(String(want))
          : Array.isArray(value)
            ? value.some((item) => isDeepStrictEqual(item, want) || (typeof item === "string" && item.includes(String(want))))
            : false;
      if (!hit) problems.push(`${show(value)} không chứa ${show(want)}`);
    } else if (key === "matches") {
      const re = compile(want);
      if (!re || !re.test(String(value))) problems.push(`${show(value)} không khớp ${show(want)}`);
    } else if (key === "gte") {
      if (!(typeof value === "number" && value >= Number(want))) problems.push(`${show(value)} < ${show(want)}`);
    } else if (key === "lte") {
      if (!(typeof value === "number" && value <= Number(want))) problems.push(`${show(value)} > ${show(want)}`);
    } else if (key === "gt") {
      if (!(typeof value === "number" && value > Number(want))) problems.push(`${show(value)} <= ${show(want)}`);
    } else if (key === "lt") {
      if (!(typeof value === "number" && value < Number(want))) problems.push(`${show(value)} >= ${show(want)}`);
    } else if (key === "truthy") {
      const wanted = want !== false;
      if (Boolean(value) !== wanted) problems.push(`${show(value)} không phải ${wanted ? "truthy" : "falsy"}`);
    } else if (key === "truthyProp") {
      if (!value) problems.push(`giá trị rỗng, cần object`);
    } else if (key === "type") {
      const got = Array.isArray(value) ? "array" : value === null ? "null" : typeof value;
      if (got !== String(want)) problems.push(`kiểu ${got} != ${show(want)}`);
    } else if (key === "minLen") {
      const got = value === null || value === undefined ? -1 : value.length;
      if (!(got >= Number(want))) problems.push(`độ dài ${show(got)} < ${show(want)}`);
    } else if (key === "maxLen") {
      const got = value === null || value === undefined ? -1 : value.length;
      if (!(got <= Number(want))) problems.push(`độ dài ${show(got)} > ${show(want)}`);
    } else if (key === "empty") {
      const got = value === null || value === undefined || value.length === 0;
      if (got !== (want !== false)) problems.push(`empty ${show(got)} != ${show(want)}`);
    }
    // khoá lạ: bỏ qua để tiêu chí thêm ràng buộc riêng không làm probe vỡ.
  }
  return problems;
}

// Tiêu chí tham chiếu đường dẫn tính từ gốc repo, nhưng test và runner có thể
// đứng ở thư mục app. Thử lần lượt workspace rồi đi ngược lên vài cấp.
function candidatePaths(ctx, raw) {
  const text = String(raw ?? "").trim();
  if (!text) return [];
  if (path.isAbsolute(text)) return [text];
  const out = [];
  let dir = ctx.workspace;
  for (let i = 0; i < 5 && dir; i += 1) {
    out.push(path.join(dir, text));
    const up = path.dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return out;
}

function resolveExisting(ctx, raw) {
  const tried = candidatePaths(ctx, raw);
  const hit = tried.find((candidate) => existsSync(candidate));
  return { abs: hit || tried[0] || String(raw ?? ""), tried, found: Boolean(hit) };
}

// ---------------------------------------------------------------- context

export function createProbeContext({
  baseUrl = "http://127.0.0.1:4317",
  workspace = process.cwd(),
  tmpDir = "tmp/qc-1000",
  slow = false,
  timeoutMs = 120_000,
} = {}) {
  const ws = path.resolve(String(workspace || process.cwd()));
  const tmpRaw = String(tmpDir || "tmp/qc-1000");
  return {
    baseUrl: String(baseUrl || "").replace(/\/+$/, ""),
    workspace: ws,
    tmpDir: path.isAbsolute(tmpRaw) ? tmpRaw : path.resolve(ws, tmpRaw),
    slow: slow === true,
    timeoutMs: Number(timeoutMs) > 0 ? Number(timeoutMs) : 120_000,
  };
}

async function writeLog(ctx, id, lines) {
  try {
    const dir = path.join(ctx.tmpDir, "logs");
    await fs.mkdir(dir, { recursive: true });
    const body = lines.join("\n");
    await fs.writeFile(path.join(dir, `${safeId(id)}.log`), body.slice(0, LOG_LIMIT), "utf8");
  } catch {
    // Ghi log hỏng không được phép làm probe hỏng.
  }
}

// ---------------------------------------------------------------- spawn

// Bỏ biến môi trường của test runner cha, nếu không `node --test` con sẽ tự bỏ qua
// ("node:test run() is being called recursively within a test file").
function cleanEnv(env) {
  const out = {};
  for (const [key, value] of Object.entries(env || process.env)) {
    if (key.startsWith("NODE_TEST")) continue;
    out[key] = value;
  }
  return out;
}

// Chạy lệnh với args array, KHÔNG qua shell. Timeout thì kill child.
function runSpawn(cmd, args, { cwd, env, timeoutMs }) {
  return new Promise((resolve) => {
    let child;
    try {
      child = spawn(String(cmd), args, { cwd, env: cleanEnv(env), shell: false, stdio: ["ignore", "pipe", "pipe"] });
    } catch (error) {
      resolve({ code: null, signal: null, stdout: "", stderr: "", timedOut: false, spawnError: error.message });
      return;
    }
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    let settled = false;
    const take = (chunk) => (chunk.length < LOG_LIMIT ? chunk : chunk.slice(0, LOG_LIMIT));
    const timer = setTimeout(() => {
      timedOut = true;
      try {
        child.kill("SIGKILL");
      } catch {
        // child có thể đã chết.
      }
    }, Math.max(1, Number(timeoutMs) || 120_000));

    const finish = (payload) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(payload);
    };

    child.stdout?.setEncoding("utf8");
    child.stderr?.setEncoding("utf8");
    child.stdout?.on("data", (chunk) => {
      stdout += take(String(chunk));
    });
    child.stderr?.on("data", (chunk) => {
      stderr += take(String(chunk));
    });
    child.on("error", (error) => {
      finish({ code: null, signal: null, stdout, stderr, timedOut: false, spawnError: error.message });
    });
    child.on("close", (code, signal) => {
      finish({ code, signal, stdout, stderr, timedOut, spawnError: null });
    });
  });
}

// ---------------------------------------------------------------- handlers

async function probeFile(probe, ctx, logs) {
  const raw = probe.path ?? probe.file;
  if (!raw) return { ok: false, evidence: "probe file thiếu path" };
  const resolved = resolveExisting(ctx, raw);
  logs.push(`# file ${raw} -> ${resolved.abs}`);
  if (resolved.tried.length > 1) logs.push(`# đã thử: ${resolved.tried.join(" , ")}`);
  let text;
  try {
    text = await fs.readFile(resolved.abs, "utf8");
  } catch (error) {
    logs.push(`# lỗi đọc ${resolved.abs}: ${error.message}`);
    return { ok: false, evidence: `không tìm thấy hoặc không mở được ${raw}` };
  }
  const pattern = probe.match ?? probe.matches;
  if (pattern === undefined || pattern === null || pattern === "") {
    logs.push(`# ${resolved.abs} đọc được ${text.length} ký tự`);
    return { ok: true, evidence: `${raw}: tồn tại (${text.length} ký tự)` };
  }
  const hits = countMatches(pattern, text);
  if (hits < 0) return { ok: false, evidence: `regex không hợp lệ: ${show(pattern)}` };
  const want = probe.count;
  const expected = want === undefined || want === null ? ">=1" : Number(want);
  const ok = want === undefined || want === null ? hits >= 1 : hits === Number(want);
  logs.push(`# regex ${show(pattern)} khớp ${hits} lượt, cần ${expected}`);
  return {
    ok,
    evidence: ok ? `${raw}: khớp ${hits} lượt` : `${raw}: không khớp ${show(pattern)} (${hits} lượt, cần ${show(expected)})`,
  };
}

async function probeCli(probe, ctx, logs) {
  const cmd = probe.cmd ?? probe.command;
  if (!cmd) return { ok: false, evidence: "probe cli thiếu cmd" };
  const args = Array.isArray(probe.args) ? probe.args.map((item) => String(item)) : [];
  const cwd = probe.cwd ? resolveExisting(ctx, probe.cwd).abs : ctx.workspace;
  const timeoutMs = Number(probe.timeoutMs) > 0 ? Number(probe.timeoutMs) : ctx.timeoutMs;
  const env = { ...process.env, ...(probe.env && typeof probe.env === "object" ? probe.env : {}) };
  const run = await runSpawn(cmd, args, { cwd, env, timeoutMs });
  logs.push(`# cli ${cmd} ${args.join(" ")}`);
  logs.push(`# cwd ${cwd} timeout ${timeoutMs}ms exit ${show(run.code)} signal ${show(run.signal)} timedOut ${run.timedOut}`);
  logs.push(`--- stdout (${run.stdout.length} ký tự) ---`, run.stdout);
  logs.push(`--- stderr (${run.stderr.length} ký tự) ---`, run.stderr);
  if (run.spawnError) {
    return { ok: false, evidence: `không chạy được ${cmd}: ${run.spawnError}`, error: run.spawnError };
  }
  if (run.timedOut) {
    const message = `timeout sau ${timeoutMs}ms`;
    return { ok: false, evidence: `${cmd}: ${message}`, error: message };
  }
  const want = probe.expectExit ?? probe.expectCode ?? 0;
  const exitOk = Array.isArray(want) ? want.map(Number).includes(Number(run.code)) : Number(run.code) === Number(want);
  const output = `${run.stdout}\n${run.stderr}`;
  const problems = [];
  if (!exitOk) problems.push(`exit ${show(run.code)} != ${show(want)}`);
  const patterns = [
    ["stdoutMatch", run.stdout],
    ["stderrMatch", run.stderr],
    ["outputMatch", output],
  ];
  for (const [field, source] of patterns) {
    if (probe[field] === undefined || probe[field] === null) continue;
    const re = compile(probe[field]);
    const hit = re ? re.test(source) : String(source).includes(String(probe[field]));
    if (!hit) problems.push(`${field} không khớp ${show(probe[field])}`);
  }
  for (const [field, source] of [["stdoutIncludes", run.stdout], ["stderrIncludes", run.stderr]]) {
    if (probe[field] === undefined || probe[field] === null) continue;
    if (!String(source).includes(String(probe[field]))) problems.push(`${field} không chứa ${show(probe[field])}`);
  }
  return {
    ok: problems.length === 0,
    evidence: problems.length === 0 ? `${cmd}: exit ${show(run.code)}` : `${cmd}: ${problems.join("; ")}`,
  };
}

async function probeHttp(probe, ctx, logs) {
  const rawPath = String(probe.path ?? probe.url ?? "/");
  const url = /^https?:\/\//i.test(rawPath)
    ? rawPath
    : `${ctx.baseUrl}${rawPath.startsWith("/") ? "" : "/"}${rawPath}`;
  const method = String(probe.method ?? "GET").toUpperCase();
  const headers = { ...(probe.headers && typeof probe.headers === "object" ? probe.headers : {}) };
  let body;
  if (probe.body !== undefined) {
    if (typeof probe.body === "string") {
      body = probe.body;
    } else {
      body = JSON.stringify(probe.body);
      if (!headers["content-type"] && !headers["Content-Type"]) headers["content-type"] = "application/json";
    }
  }
  const timeoutMs = Number(probe.timeoutMs) > 0 ? Number(probe.timeoutMs) : ctx.timeoutMs;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  let text;
  try {
    response = await fetch(url, { method, headers, body, signal: controller.signal });
    text = await response.text();
  } catch (error) {
    return {
      ok: false,
      evidence: `không gọi được ${method} ${url}: ${error.message}`,
      error: `HTTP ${method} ${url}: ${error.message}`,
    };
  } finally {
    clearTimeout(timer);
  }
  logs.push(`# http ${method} ${url} -> ${response.status}`);
  logs.push(`# headers ${JSON.stringify(Object.fromEntries(response.headers.entries()))}`);
  logs.push(`--- body (${text.length} ký tự) ---`, text.slice(0, LOG_LIMIT));

  let data = text;
  const contentType = response.headers.get("content-type") || "";
  const looksJson = contentType.includes("json") || /^\s*[[{]/.test(text);
  if (looksJson) {
    try {
      data = JSON.parse(text);
    } catch {
      logs.push("# body trông như JSON nhưng không parse được");
    }
  }

  const expect = probe.expect && typeof probe.expect === "object" ? probe.expect : {};
  const wantStatus = expect.status ?? probe.status ?? 200;
  const statusOk = Array.isArray(wantStatus) ? wantStatus.map(Number).includes(response.status) : response.status === Number(wantStatus);
  const selector = probe.pick ?? expect.pick;
  const value = selector ? pick(data, selector) : data;
  const problems = checkExpect(value, expect);
  if (!statusOk) problems.unshift(`status ${response.status} != ${show(wantStatus)}`);
  if (selector && value === undefined) problems.push(`pick "${selector}" không tồn tại`);
  return {
    ok: problems.length === 0,
    evidence:
      problems.length === 0
        ? `${method} ${url} -> ${response.status}`
        : `${method} ${url} -> ${response.status}: ${problems.join("; ")}`,
  };
}

async function probeNode(probe, ctx, logs) {
  const raw = probe.module ?? probe.path;
  if (!raw) return { ok: false, evidence: "probe node thiếu module" };
  const resolved = resolveExisting(ctx, raw);
  if (!resolved.found) return { ok: false, evidence: `không tìm thấy module ${raw}` };
  let mod;
  try {
    const href = pathToFileURL(resolved.abs).href;
    mod = await import(probe.bustCache === true ? `${href}?t=${Date.now()}` : href);
  } catch (error) {
    logs.push(`# import ${resolved.abs} lỗi: ${error.stack || error.message}`);
    return { ok: false, evidence: `import ${raw} lỗi: ${error.message}`, error: error.message };
  }
  const fnName = probe.fn;
  const fn = fnName ? mod[fnName] : (mod.default ?? mod);
  if (typeof fn !== "function") {
    return { ok: false, evidence: `module ${raw} không export hàm ${show(fnName ?? "default")}` };
  }
  const args = Array.isArray(probe.args) ? probe.args : [];
  let value;
  try {
    value = await fn(...args);
  } catch (error) {
    logs.push(`# hàm ${fnName || "default"} ném lỗi: ${error.stack || error.message}`);
    return { ok: false, evidence: `hàm ${show(fnName || "default")} ném lỗi: ${error.message}`, error: error.message };
  }
  logs.push(`# trả về: ${show(value)}`);

  let ok = true;
  let skipped = false;
  let evidence = "";
  if (value && typeof value === "object" && typeof value.ok === "boolean") {
    ok = value.ok;
    skipped = value.skipped === true;
    evidence = value.evidence ?? value.message ?? "";
  } else if (typeof value === "boolean") {
    ok = value;
  } else if (value === undefined || value === null) {
    ok = probe.expect === undefined;
    evidence = "hàm không trả giá trị";
  } else {
    evidence = `kết quả ${show(value)}`;
  }

  const problems = checkExpect(value, probe.expect);
  if (problems.length > 0) {
    ok = false;
    evidence = problems.join("; ");
  }
  return { ok, skipped, evidence: evidence || (ok ? "PASS" : "FAIL") };
}

async function probeTest(probe, ctx, logs) {
  const rawFile = probe.file ?? probe.path;
  if (!rawFile) return { ok: false, evidence: "probe test thiếu file" };
  const resolved = resolveExisting(ctx, rawFile);
  if (!resolved.found) return { ok: false, evidence: `không tìm thấy file test ${rawFile}` };
  const cmd = probe.cmd ?? process.execPath;
  const args = Array.isArray(probe.args) ? probe.args.map((item) => String(item)) : ["--test", resolved.abs];
  const timeoutMs = Number(probe.timeoutMs) > 0 ? Number(probe.timeoutMs) : ctx.timeoutMs;
  const run = await runSpawn(cmd, args, { cwd: probe.cwd ? resolveExisting(ctx, probe.cwd).abs : ctx.workspace, env: { ...process.env, ...(probe.env || {}) }, timeoutMs });
  const output = `${run.stdout}\n${run.stderr}`;
  logs.push(`# test ${cmd} ${args.join(" ")}`);
  logs.push(`# exit ${show(run.code)} timedOut ${run.timedOut}`);
  logs.push(`--- output (${output.length} ký tự) ---`, output);
  if (run.spawnError) return { ok: false, evidence: `không chạy được ${cmd}: ${run.spawnError}`, error: run.spawnError };
  if (run.timedOut) {
    const message = `timeout sau ${timeoutMs}ms`;
    return { ok: false, evidence: `${rawFile}: ${message}`, error: message };
  }
  const failZero = /(^|\n)[^\n]*fail\s*:?\s*0\b/.test(output);
  if (run.code !== 0) return { ok: false, evidence: `${rawFile}: exit ${show(run.code)}, cần 0` };
  if (!failZero) return { ok: false, evidence: `${rawFile}: exit 0 nhưng không thấy "fail 0" trong output` };
  return { ok: true, evidence: `${rawFile}: fail 0` };
}

async function probeCompose(probe, ctx, logs, depth) {
  const list = Array.isArray(probe.probes) ? probe.probes : [];
  if (list.length === 0) return { ok: false, evidence: "probe compose không có probes con" };
  if (depth >= MAX_DEPTH) return { ok: false, evidence: `compose lồng quá ${MAX_DEPTH} tầng` };
  const problems = [];
  let skipped = 0;
  let attempts = 0;
  for (let index = 0; index < list.length; index += 1) {
    const child = list[index];
    const outcome = await execute({ id: `compose-${index + 1}`, probe: child }, ctx, logs, depth + 1);
    attempts += Number(outcome.attempts) || 1;
    if (outcome.skipped) {
      skipped += 1;
      logs.push(`# compose con ${index + 1} skip: ${outcome.evidence}`);
      continue;
    }
    if (!outcome.ok) problems.push(`con ${index + 1} (${child?.kind ?? "?"}): ${outcome.evidence}`);
  }
  logs.push(`# compose ${list.length} probe con, ${problems.length} fail, ${skipped} skip`);
  if (problems.length > 0) return { ok: false, evidence: `compose fail: ${problems.join(" | ")}`, attempts };
  if (skipped > 0) return { ok: false, skipped: true, evidence: `compose thiếu đo: ${skipped}/${list.length} probe con bị skip`, attempts };
  return { ok: true, evidence: `compose ${list.length}/${list.length} PASS`, attempts };
}

const HANDLERS = {
  http: probeHttp,
  cli: probeCli,
  file: probeFile,
  node: probeNode,
  test: probeTest,
  compose: probeCompose,
};

async function execute(criterion, ctx, logs, depth) {
  const probe = criterion && typeof criterion === "object" ? criterion.probe : null;
  if (!probe || typeof probe !== "object") {
    return { ok: false, skipped: false, evidence: "tiêu chí thiếu probe", attempts: 0 };
  }
  if (probe.heavy === true && ctx.slow !== true) {
    logs.push("# bỏ qua: probe nặng nhưng ctx.slow = false");
    return { ok: false, skipped: true, evidence: "probe nặng, cần --slow", attempts: 0 };
  }
  const kind = String(probe.kind ?? "");
  const handler = HANDLERS[kind];
  if (!handler) return { ok: false, evidence: `kiểu probe không hỗ trợ: ${kind || "(rỗng)"}`, attempts: 0 };

  const retries = Math.max(0, Math.min(4, Number(probe.retries) || 0));
  let outcome = null;
  let attempts = 0;
  for (let index = 0; index <= retries; index += 1) {
    attempts = index + 1;
    if (index > 0) logs.push(`# thử lại lần ${attempts}/${retries + 1}`);
    outcome = await handler(probe, ctx, logs, depth);
    if (outcome.ok || outcome.skipped) break;
    if (outcome.error && /timeout/i.test(String(outcome.error))) break;
  }
  const total = kind === "compose" ? Number(outcome?.attempts) || attempts : attempts;
  return { ...outcome, attempts: total };
}

// ---------------------------------------------------------------- runProbe

export async function runProbe(criterion, ctx) {
  const startedAt = Date.now();
  const cc = ctx && typeof ctx === "object" ? ctx : createProbeContext();
  const id = criterion && criterion.id ? String(criterion.id) : "TC-unknown";
  const logs = [];
  let outcome;
  try {
    const probe = criterion && typeof criterion === "object" ? criterion.probe : null;
    logs.push(`# criterion ${id} probe ${probe && typeof probe === "object" ? JSON.stringify(probe).slice(0, 600) : "(rỗng)"}`);
    outcome = await execute(criterion, cc, logs, 0);
  } catch (error) {
    outcome = { ok: false, skipped: false, evidence: `lỗi probe: ${error?.message ?? error}`, error: String(error?.message ?? error), attempts: 1 };
    logs.push(`# lỗi không bắt trước: ${error?.stack ?? error}`);
  }
  const ms = Date.now() - startedAt;
  const result = {
    id,
    ok: outcome?.ok === true,
    skipped: outcome?.skipped === true,
    evidence: clip(outcome?.evidence || (outcome?.ok === true ? "PASS" : "FAIL")),
    ms,
    error: outcome?.error === undefined ? undefined : String(outcome.error),
    attempts: Number.isFinite(outcome?.attempts) ? Number(outcome.attempts) : 1,
  };
  await writeLog(cc, id, [
    `# probe ${id} -> ${result.ok ? "PASS" : result.skipped ? "SKIP" : "FAIL"} (${ms}ms, attempts ${result.attempts})`,
    result.error ? `# error ${result.error}` : "",
    ...logs,
  ].filter((line) => line !== ""));
  return result;
}
