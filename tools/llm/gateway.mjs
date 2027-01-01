#!/usr/bin/env node
// tools/llm/gateway.mjs — cổng LLM duy nhất của workspace, đi qua Command Code.
//
// Luật anh Long (13/11/2026): chỉ `deepseek/deepseek-v4.1-flash`. Không model nào khác,
// không đọc model từ biến môi trường, không có chuỗi dự phòng.
//
// Vì sao phải có cổng: model có phần suy nghĩ (reasoning) ăn token, nên `max_tokens` dưới
// 6000 hay trả `content` rỗng với finish_reason "length"; hạn giờ 6 s thì cắt giữa lúc nghĩ.
// Cổng gộp đúng một chỗ: sàn 6000 token, deadline TỔNG cho mọi lần thử, sổ ghi token
// (không ghi khoá, không ghi nội dung tin nhắn hay câu trả lời).
//
// API: chat({ caller, messages, tools, json, maxTokens, timeoutMs, temperature, attempts, model })
//   `tools` (mảng tool OpenAI) có thì gửi kèm `tool_choice:"auto"` và trả `toolCalls`.
//   Không có thì gửi y như trước, `toolCalls` là mảng rỗng.
//   `reasoning` ("off"|"low"|"medium"|"high"|"xhigh"|"max") gửi thành `reasoning_effort`; không truyền
//   thì không gửi. Đo 22/12/2026, prompt kit tech 80 s: "off" ~60 s, "low" 196 s; `thinking:disabled` bị bỏ qua.
// CLI: node tools/llm/gateway.mjs --caller <tên> --system "..." --user "..." [--json]

import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const MODEL = "deepseek/deepseek-v4.1-flash";

const WORKSPACE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const ENV_FILE = path.join(WORKSPACE, ".agents", "state", "cmdcode.env");
const DEFAULT_BASE = "https://api.commandcode.ai/provider/v1";
const DEFAULT_LOG = path.join(WORKSPACE, ".agents", "state", "llm-usage.jsonl");
const MIN_MAX_TOKENS = 6000;
const DEFAULT_MAX_TOKENS = 8000;
const DEFAULT_TIMEOUT_MS = 60000;
const RETRY_DELAY_MS = 400;
const MIN_ATTEMPT_MS = 250;
const REASONING_LEVELS = new Set(["off", "low", "medium", "high", "xhigh", "max"]);

function numOrNull(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function emptyUsage() {
  return { prompt_tokens: null, completion_tokens: null, reasoning_tokens: null };
}

function extractUsage(data) {
  const usage = data && typeof data === "object" ? data.usage : null;
  if (!usage || typeof usage !== "object") return emptyUsage();
  return {
    prompt_tokens: numOrNull(usage.prompt_tokens),
    completion_tokens: numOrNull(usage.completion_tokens),
    reasoning_tokens: numOrNull(usage.completion_tokens_details?.reasoning_tokens),
  };
}

function messageText(out) {
  if (Array.isArray(out)) {
    return out
      .map((part) => (typeof part === "string" ? part : String(part?.text || "")))
      .join("\n")
      .trim();
  }
  return String(out ?? "").trim();
}

function readKey() {
  const fromEnv = String(process.env.CMD_API_KEY || "").trim();
  if (fromEnv) return fromEnv;
  try {
    for (const line of readFileSync(ENV_FILE, "utf8").split("\n")) {
      const m = line.match(/^\s*CMD_API_KEY\s*=\s*(.+?)\s*$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  } catch {}
  return "";
}

function baseUrl() {
  const raw = String(process.env.CMD_BASE_URL || DEFAULT_BASE).trim();
  return raw.replace(/\/+$/, "");
}

function logPath() {
  return String(process.env.LLM_USAGE_LOG || DEFAULT_LOG);
}

function errorText(err) {
  const name = String(err?.name || "");
  if (name === "AbortError" || name === "TimeoutError") return "timeout";
  const msg = String(err?.message || err || "network error").replace(/\s+/g, " ").trim();
  return msg.slice(0, 200) || "network error";
}

function writeUsage(line) {
  try {
    const file = logPath();
    mkdirSync(path.dirname(file), { recursive: true });
    appendFileSync(file, JSON.stringify(line) + "\n");
  } catch {}
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
}

function normalizeToolCalls(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const call of raw) {
    if (!call || typeof call !== "object") continue;
    const fn = call.function && typeof call.function === "object" ? call.function : {};
    out.push({
      id: String(call.id || ""),
      type: String(call.type || "function"),
      function: {
        name: String(fn.name || ""),
        arguments: typeof fn.arguments === "string" ? fn.arguments : JSON.stringify(fn.arguments ?? {}),
      },
    });
  }
  return out;
}

async function attemptOnce({ base, key, messages, json, maxTokens, temperature, tools, reasoning, sessionId, signal }) {
  const body = { model: MODEL, temperature, max_tokens: maxTokens, messages };
  if (json) body.response_format = { type: "json_object" };
  if (reasoning) body.reasoning_effort = reasoning;
  if (Array.isArray(tools) && tools.length) {
    body.tools = tools;
    body.tool_choice = "auto";
  }
  let res;
  try {
    res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
        "CommandCode-Session-Id": sessionId,
      },
      body: JSON.stringify(body),
      signal,
    });
  } catch (err) {
    return { ok: false, status: 0, empty: false, retryable: true, error: errorText(err), usage: emptyUsage() };
  }
  let raw = "";
  try {
    raw = await res.text();
  } catch (err) {
    return { ok: false, status: res.status || 0, empty: false, retryable: true, error: errorText(err), usage: emptyUsage() };
  }
  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      empty: false,
      retryable: res.status === 429 || res.status >= 500,
      error: `HTTP ${res.status}`,
      usage: emptyUsage(),
    };
  }
  let data = null;
  try {
    data = JSON.parse(raw);
  } catch {}
  const text = messageText(data?.choices?.[0]?.message?.content);
  const toolCalls = normalizeToolCalls(data?.choices?.[0]?.message?.tool_calls);
  const usage = extractUsage(data);
  // Model gọi tool thì `content` thường rỗng: có tool_calls là có kết quả, không thử lại.
  if (!text && !toolCalls.length) {
    return { ok: false, status: res.status, empty: true, retryable: true, error: "empty content", usage };
  }
  return { ok: true, text, toolCalls, status: res.status, empty: false, retryable: false, error: null, usage };
}

export async function chat({
  caller,
  messages,
  tools,
  json = false,
  maxTokens = DEFAULT_MAX_TOKENS,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  temperature = 0.2,
  attempts = 3,
  model,
  reasoning,
  sessionId,
} = {}) {
  if (model !== undefined && model !== null && model !== MODEL) {
    throw new Error(`gateway: chỉ dùng ${MODEL}, nhận ${String(model)}`);
  }
  if (reasoning !== undefined && !REASONING_LEVELS.has(reasoning)) {
    throw new Error(`gateway: reasoning không hợp lệ: ${String(reasoning)}`);
  }
  const who = String(caller || "").trim();
  if (!who) throw new Error("gateway: thiếu caller");
  if (!Array.isArray(messages) || messages.length === 0) throw new Error("gateway: messages rỗng");

  const startedAt = Date.now();
  const budget = (() => {
    const n = Number(timeoutMs);
    return Number.isFinite(n) && n > 0 ? n : DEFAULT_TIMEOUT_MS;
  })();
  const deadline = startedAt + budget;
  const nAttempts = (() => {
    const n = Number(attempts);
    return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 3;
  })();
  const sendMaxTokens = Math.max(MIN_MAX_TOKENS, numOrNull(maxTokens) ?? DEFAULT_MAX_TOKENS);
  const sendTemperature = Number.isFinite(Number(temperature)) ? Number(temperature) : 0.2;
  // Command Code bắt buộc từ 23/12/2026: một mã cho mỗi cuộc gọi, thử lại vẫn giữ mã cũ.
  const session = String(sessionId || "").trim() || randomUUID();
  const key = readKey();
  const usage = emptyUsage();

  if (!key) {
    return {
      ok: false,
      text: "",
      status: 0,
      ms: Date.now() - startedAt,
      attempts: 0,
      usage,
      toolCalls: [],
      error: "missing CMD_API_KEY",
    };
  }

  const base = baseUrl();
  let status = 0;
  let tries = 0;
  let called = false;
  let ok = false;
  let text = "";
  let toolCalls = [];
  let empty = false;
  let error = "";

  for (let i = 0; i < nAttempts; i++) {
    const left = deadline - Date.now();
    if (left < MIN_ATTEMPT_MS) break;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), left);
    if (typeof timer.unref === "function") timer.unref();
    called = true;
    tries += 1;
    let result;
    try {
      result = await attemptOnce({
        base,
        key,
        messages,
        json,
        maxTokens: sendMaxTokens,
        temperature: sendTemperature,
        tools,
        reasoning,
        sessionId: session,
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
    status = result.status;
    Object.assign(usage, result.usage || emptyUsage());
    if (result.ok) {
      ok = true;
      text = result.text;
      toolCalls = result.toolCalls || [];
      break;
    }
    empty = Boolean(result.empty);
    error = result.error || "unknown error";
    if (!result.retryable) break;
    if (i === nAttempts - 1) break;
    const rest = deadline - Date.now();
    if (rest <= MIN_ATTEMPT_MS) break;
    await sleep(Math.min(RETRY_DELAY_MS, rest - MIN_ATTEMPT_MS));
  }

  const ms = Date.now() - startedAt;
  if (called) {
    writeUsage({
      at: new Date(startedAt).toISOString(),
      caller: who,
      model: MODEL,
      ok,
      status,
      ms,
      attempts: tries,
      empty: ok ? false : empty,
      prompt_tokens: usage.prompt_tokens,
      completion_tokens: usage.completion_tokens,
      reasoning_tokens: usage.reasoning_tokens,
      error: ok ? null : error || null,
    });
  }

  return { ok, text, toolCalls, status, ms, attempts: tries, usage, error: ok ? null : error || null };
}

function parseCliArgs(argv) {
  const out = { json: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = String(argv[i]);
    const eq = arg.indexOf("=");
    const flag = eq > 0 ? arg.slice(0, eq) : arg;
    const inline = eq > 0 ? arg.slice(eq + 1) : undefined;
    const take = () => (inline !== undefined ? inline : argv[++i]);
    if (flag === "--caller") out.caller = take();
    else if (flag === "--system") out.system = take();
    else if (flag === "--user") out.user = take();
    else if (flag === "--json") out.json = true;
    else if (flag === "--timeout-ms") out.timeoutMs = Number(take());
    else if (flag === "--max-tokens") out.maxTokens = Number(take());
    else if (flag === "--help" || flag === "-h") out.help = true;
    else throw new Error(`tham số lạ: ${arg}`);
  }
  return out;
}

async function cli() {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.help) {
    process.stderr.write(
      'usage: node tools/llm/gateway.mjs --caller <tên> --system "<...>" --user "<...|->" [--json] [--timeout-ms N] [--max-tokens N]\n',
    );
    return 0;
  }
  const caller = String(args.caller || "").trim();
  if (!caller) throw new Error("thiếu --caller");
  let user = args.user;
  if (user === "-") user = readFileSync(0, "utf8");
  if (user === undefined || user === null || String(user) === "") throw new Error("thiếu --user");
  const messages = [];
  if (args.system !== undefined && args.system !== "") messages.push({ role: "system", content: String(args.system) });
  messages.push({ role: "user", content: String(user) });

  const result = await chat({
    caller,
    messages,
    json: Boolean(args.json),
    timeoutMs: args.timeoutMs,
    maxTokens: args.maxTokens,
  });
  if (!result.ok) {
    process.stderr.write(`gateway: ${result.error || "lỗi"} (status ${result.status}, ${result.attempts} lần)\n`);
    return 1;
  }
  process.stdout.write(`${result.text}\n`);
  return 0;
}

const invokedDirectly = (() => {
  const arg = process.argv[1];
  if (!arg) return false;
  try {
    return pathToFileURL(path.resolve(arg)).href === import.meta.url;
  } catch {
    return false;
  }
})();

if (invokedDirectly) {
  cli()
    .then((code) => process.exit(code))
    .catch((err) => {
      process.stderr.write(`gateway: ${err?.message || err}\n`);
      process.exit(1);
    });
}
