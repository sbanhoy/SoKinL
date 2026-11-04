// gflow CLI bridge v4: auth probe, safe command builders, result parsing.
// Flags below were verified against the installed gflow 0.86.0 (`gflow <cmd> --help`) on 2026-10-27.
// Live generation needs a signed-in Flow session (`gflow auth login --browser chrome`).
// Nothing here spends credits; only the server's explicit actions do.
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import os from "node:os";
import { IMAGE_MODEL } from "./config.mjs";
import { NEED_LOGIN_COMMAND } from "./auth-gate.mjs";

const GFLOW = process.env.GFLOW_BIN || "gflow";

export function execGflow(args, { timeout = 90000, cwd, env } = {}) {
  return new Promise((resolve) => {
    execFile(GFLOW, args, { timeout, cwd, env: env || process.env, maxBuffer: 30 * 1024 * 1024 }, (err, stdout, stderr) => {
      resolve({
        ok: !err,
        code: err?.code ?? 0,
        timedOut: Boolean(err?.killed),
        stdout: String(stdout || ""),
        stderr: String(stderr || ""),
      });
    });
  });
}

/* ------------------------------------------------------------- redaction */

// gflow output is logged to the browser and to job streams: strip anything token-shaped.
export function scrub(text) {
  return String(text ?? "")
    .replace(/(Bearer\s+)[A-Za-z0-9._~+/-]+/gi, "$1<redacted>")
    .replace(/\beyJ[A-Za-z0-9._-]{20,}\b/g, "<redacted-jwt>")
    .replace(/\b[A-Za-z0-9_-]{60,}\b/g, "<redacted-token>")
    .replace(/\bSAPISIDHASH[^\s]*/gi, "SAPISIDHASH <redacted>")
    .replace(/("?(?:cookie|set-cookie|authorization|access_token|refresh_token|x-goog-authuser)"?\s*[:=]\s*)("[^"]*"|[^\s,}]+)/gi, "$1<redacted>");
}

/* ---------------------------------------------------------- json handling */

export function parseJsonPayloads(...inputs) {
  const out = [];
  const parseChunk = (str) => {
    const s = String(str || "").trim();
    if (!s) return;
    try {
      const val = JSON.parse(s);
      if (Array.isArray(val)) out.push(...val);
      else out.push(val);
      return;
    } catch {
      /* not a single valid JSON document */
    }
    for (const line of s.split(/\r?\n/)) {
      const t = line.trim();
      if (!t.startsWith("{") && !t.startsWith("[")) continue;
      try {
        const val = JSON.parse(t);
        if (Array.isArray(val)) out.push(...val);
        else out.push(val);
      } catch {
        /* ignore invalid line */
      }
    }
    let depth = 0;
    let start = -1;
    let inString = false;
    let escape = false;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (escape) {
        escape = false;
        continue;
      }
      if (ch === "\\") {
        escape = true;
        continue;
      }
      if (ch === '"') {
        inString = !inString;
        continue;
      }
      if (inString) continue;
      if (ch === "{" || ch === "[") {
        if (depth === 0) start = i;
        depth++;
      } else if (ch === "}" || ch === "]") {
        depth--;
        if (depth === 0 && start !== -1) {
          const candidate = s.slice(start, i + 1);
          try {
            const val = JSON.parse(candidate);
            if (!out.some((o) => JSON.stringify(o) === JSON.stringify(val))) {
              if (Array.isArray(val)) out.push(...val);
              else out.push(val);
            }
          } catch {
            /* ignore invalid block */
          }
          start = -1;
        }
      }
    }
  };

  for (const input of inputs) {
    if (typeof input === "string") parseChunk(input);
  }
  return out;
}

function deepFind(value, keys, depth = 0) {
  if (depth > 6 || value == null || typeof value !== "object") return undefined;
  for (const [k, v] of Object.entries(value)) {
    if (keys.includes(k) && (typeof v === "string" || typeof v === "number")) return v;
  }
  for (const v of Object.values(value)) {
    const found = deepFind(v, keys, depth + 1);
    if (found !== undefined) return found;
  }
  return undefined;
}

export function parseGflowResult(text) {
  const payloads = parseJsonPayloads(text);
  const remaining = deepFind(payloads, ["remainingCredits", "remaining_credits", "creditsRemaining"]);
  const balance = deepFind(payloads, ["balance", "total", "credits"]);
  return {
    mediaId: deepFind(payloads, ["mediaId", "media_id"]) ?? null,
    workflowId: deepFind(payloads, ["workflowId", "workflow_id"]) ?? null,
    outputPath: deepFind(payloads, ["output_path", "outputPath", "file_path", "filePath", "path"]) ?? null,
    remainingCredits: Number.isFinite(Number(remaining)) ? Number(remaining) : null,
    creditBalance: Number.isFinite(Number(balance)) ? Number(balance) : null,
    payloads,
  };
}

/* ---------------------------------------------------------- auth status */

// Turns one `gflow auth status` run into the app's normalised auth state.
// The CLI prints structured JSON log lines even on failure, so classify on both text and exit code.
export function describeAuth(st) {
  const text = `${st.stdout}\n${st.stderr}`;
  const statusCodes = [...new Set(parseJsonPayloads(text).map((p) => Number(p.status_code ?? p.statusCode)).filter((n) => Number.isFinite(n) && n >= 400))].slice(-3);
  const locked = /ProfileLockedError|profile[_ ]locked|profile[_ ]lease|held by another|already in use/i.test(text);
  const expired = statusCodes.some((c) => c === 401 || c === 410) || /Authentication expired|UNAUTHORIZED|no access_token|not signed in|Signed in to Google, but not to the Flow/i.test(text);
  const sessionVerified = /Flow session verified/i.test(text);
  const network = !sessionVerified && /Check network connectivity|Could not verify the Flow session|ECONN|ETIMEDOUT|ENOTFOUND|network\s*(?:error|failure|timeout|down|unreachable)|connectivity\s*(?:error|issue)/i.test(text);
  const verified = Number(st.code) === 0 && (sessionVerified || (!locked && !expired && !network));
  const reason = verified ? "ok" : locked ? "locked" : expired ? "expired" : network ? "network" : "unverified";
  const message = verified
    ? "Flow session OK."
    : locked
      ? "gflow đang bận: một tiến trình khác (đăng nhập/Chrome) đang giữ profile — đợi xong hoặc đóng Chrome rồi kiểm tra lại."
      : expired
        ? "Flow session hết hạn hoặc thiếu quyền (401/410) — cần đăng nhập lại."
        : network
          ? "Không xác thực được session (mạng/endpoint). Kiểm tra mạng rồi thử lại."
          : "Không xác thực được Flow session.";
  return { checked: true, needsLogin: !verified, reason, message, statusCodes, exit: Number(st.code) };
}

// One fresh `gflow auth status` probe (no browser, no credits). Safe to poll.
export async function authStatusNow({ timeout = 120000 } = {}) {
  const st = await execGflow(["auth", "status"], { timeout });
  return describeAuth(st);
}

/* -------------------------------------------------------- terminal login */

const APPLE_TERMINAL_SCRIPT = [
  "on run argv",
  'tell application "Terminal"',
  "activate",
  "do script (item 1 of argv)",
  "end tell",
  "end run",
];

// `gflow auth login` is interactive (opens a browser). Running it from the headless server
// leaves it waiting forever, so we hand it to a real Terminal window instead.
export async function openTerminalLogin(command = NEED_LOGIN_COMMAND, { cwd = process.cwd() } = {}) {
  if (process.env.FLOW_LOGIN_MODE === "manual") {
    return { ok: false, code: "manual_mode", message: "Chế độ dán lệnh thủ công (FLOW_LOGIN_MODE=manual)." };
  }
  if (process.platform !== "darwin") {
    return { ok: false, code: "unsupported_os", message: "Tự mở Terminal chỉ hỗ trợ macOS — hãy chạy lệnh bằng tay." };
  }
  const shellCmd = `cd ${shellQuote(cwd)} && ${command}`;
  const args = APPLE_TERMINAL_SCRIPT.flatMap((line) => ["-e", line]).concat([shellCmd]);
  return new Promise((resolve) => {
    execFile("osascript", args, { timeout: 20000 }, (err, stdout, stderr) => {
      const detail = String(stderr || "").trim();
      resolve({
        ok: !err,
        code: err ? "osascript_failed" : "opened",
        message: err
          ? `Không mở được Terminal (${detail.split(/\r?\n/)[0] || err.message || "osascript lỗi"}).`
          : "Đã mở Terminal và chạy lệnh đăng nhập.",
        detail: detail.slice(0, 300),
        stdout: String(stdout || "").trim(),
      });
    });
  });
}

// Exit codes documented by gflow 0.86.0 (USAGE/AUTHENTICATION/USER_GUIDE).
export function classifyExit(code) {
  const n = Number(code);
  const table = {
    2: { needsLogin: false, creditsSafe: true, reason: "duration_unsupported", message: "Duration không hợp lệ cho model (10s chỉ với omni-flash) — fail trước khi submit." },
    3: { needsLogin: true, creditsSafe: true, reason: "auth_expired", message: "AuthExpiredError — Flow session hết hạn, fail trước khi submit." },
    11: { needsLogin: false, creditsSafe: true, reason: "ui_refused", message: "Flow từ chối trước khi submit (cohort/model không có control đó) — không mất credit." },
    22: { needsLogin: false, creditsSafe: true, reason: "upscale_unavailable", message: "Upscale 4K chỉ có trên Ultra — không mất credit." },
    23: { needsLogin: false, creditsSafe: true, reason: "count_control", message: "Không thấy count control — dừng trước khi submit (fail-closed)." },
    28: { needsLogin: false, creditsSafe: true, reason: "ui_unreachable", message: "Không vào được Flow editor (classic) — thử lại, không mất credit." },
    39: { needsLogin: true, creditsSafe: true, reason: "no_flow_access", message: "Account này không có quyền dùng Flow (/unavailable)." },
  };
  if (n === 0) return { code: 0, needsLogin: false, creditsSafe: true, reason: "ok", message: "ok" };
  return table[n] ? { code: n, ...table[n] } : { code: n, needsLogin: false, creditsSafe: false, reason: "unknown", message: `gflow exit ${n} — xem log; generation có thể đã bị tính credit.` };
}

/* ---------------------------------------------------------------- preflight */

let cache = null;
let cachedAt = 0;

export function invalidate() {
  cachedAt = 0;
}

export function peekPreflight() {
  return cache;
}

export async function preflight({ force = false } = {}) {
  if (!force && cache && Date.now() - cachedAt < 120000) return cache;
  const version = await execGflow(["--version"], { timeout: 15000 });
  const versionText = `${version.stdout}\n${version.stderr}`;
  const installed = version.ok || /gflow,?\s*version/i.test(versionText);
  const versionLine = (version.stdout || version.stderr).trim().split("\n")[0] || "không thấy gflow";

  let auth = {
    checked: false,
    needsLogin: true,
    reason: "unchecked",
    message: "Chưa kiểm tra được session Flow.",
    statusCodes: [],
  };
  if (installed) {
    const st = await execGflow(["auth", "status"], { timeout: 90000 });
    auth = describeAuth(st);
  }

  let credits = null;
  if (installed && !auth.needsLogin) {
    const c = await execGflow(["credits", "user", "--json"], { timeout: 90000 });
    const payloads = parseJsonPayloads(`${c.stdout}\n${c.stderr}`);
    const found = payloads.find((p) => deepFind([p], ["balance", "total", "credits"]) !== undefined) || null;
    if (found) {
      credits = {
        balance: Number(deepFind([found], ["balance", "total", "credits"])) || null,
        raw: found,
      };
    }
  }

  let projects = [];
  if (installed && !auth.needsLogin) {
    const pl = await execGflow(["project", "list"], { timeout: 60000 });
    projects = (pl.stdout || "")
      .split(/\r?\n/)
      .filter((l) => /^[│|]/.test(l.trim()))
      .map((l) => l.replace(/[│|]/g, " ").replace(/\s+/g, " ").trim())
      .filter((l) => /[0-9a-f]{8}-/.test(l));
  }

  const chromeExists = existsSync("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
  cache = {
    installed,
    version: versionLine,
    auth,
    credits,
    projects,
    chromeExists,
    needLoginCommand: NEED_LOGIN_COMMAND,
    checkedAt: new Date().toISOString(),
    ok: installed && !auth.needsLogin,
    home: os.homedir(),
  };
  cachedAt = Date.now();
  return cache;
}

/* ----------------------------------------------------------- commands */

export function cmdProjectCreate(name) {
  return ["project", "create", "--name", name, "--json"];
}
export function cmdInstructionsApply(projectId, file) {
  return ["instructions", "apply", file, "--project", projectId];
}
export function cmdInstructionsList(projectId) {
  return ["instructions", "list", "--project", projectId, "--json"];
}
export function cmdSceneCreate(projectId, output) {
  return ["scene", "create", "--project", projectId, "-o", output];
}
export function cmdDataDownload(mediaId, out = "clips/") {
  return ["data", "download", mediaId, "--out", out, "--json"];
}

// One still per call keeps storyboard/s01.png … stable, so i2v can reuse the approved frame.
export function cmdStill({ prompt, out, aspect = "9:16", model = IMAGE_MODEL, projectId }) {
  const args = ["image", "t2i", prompt, "--aspect", aspect, "--model", model, "-o", out, "--json"];
  if (projectId) args.push("--project", projectId);
  return args;
}

// Batch mode (manual/advanced use): one prompt per line, filenames not stable.
export function cmdStillBatch({ promptsFile = "flow-pack/storyboard.txt", out = "storyboard/", aspect = "9:16", model = IMAGE_MODEL, projectId }) {
  const args = ["image", "t2i", "--prompts-file", promptsFile, "--aspect", aspect, "--model", model, "--out", out, "--json"];
  if (projectId) args.push("--project", projectId);
  return args;
}

export function cmdVideoClip({ mode = "i2v", prompt, refs = [], model = "veo-fast", duration = 8, aspect = "9:16", out = "clips/", projectId, initialFrame, endFrame }) {
  const common = ["--model", model, "--duration", String(duration), "--aspect", aspect, "--count", "1", "--json"];
  if (projectId) common.push("--project", projectId);
  if (mode === "i2v") {
    const frame = initialFrame || refs[0];
    if (!frame) throw new Error("i2v cần ảnh initial-frame (storyboard still)");
    return ["video", "i2v", "-i", frame, ...(endFrame ? ["-e", endFrame] : []), prompt, ...common, "--out-dir", out];
  }
  if (mode === "r2v") {
    if (!refs.length) throw new Error("r2v cần ít nhất 1 --ref");
    const args = ["video", "r2v", prompt];
    for (const r of refs) args.push("--ref", r);
    return [...args, ...common, "--out-dir", out];
  }
  return ["video", "t2v", prompt, ...common, "--out-dir", out];
}

export function shellQuote(s) {
  return /^[\w@.,:=/\- ]+$/.test(s) ? `"${s.replace(/"/g, '\\"')}"` : `'${String(s).replace(/'/g, "'\\''")}'`;
}
export function toShell(args) {
  return "gflow " + args.map((a) => (/^[\w@.,:=/\-]+$/.test(a) ? a : shellQuote(a))).join(" ");
}
