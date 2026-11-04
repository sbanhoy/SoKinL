// Reviewer backends. The builder never reviews its own work: this module can hand the
// review packet to a DIFFERENT process/model and only stamps when that reviewer says pass.
//
// Backends, in order:
//   1. REVIEW_CMD   shell command template; {file} is replaced with the packet path (best for DSH/claude/codex CLIs).
//   2. dsh CLI      `dsh headless "<packet>"` when DEEPSEEK_API_KEY is in the environment.
//   3. GEMINI_API_KEY  direct Gemini REST call with the packet text + evidence images (vision).
//   If none is available the caller gets mode "packet": reports + packet are produced, no stamp is written.
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const DSH_CANDIDATES = [
  "/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh",
  path.join(os.homedir(), ".local", "bin", "dsh"),
];

const shellQuote = (s) => `'${String(s).replace(/'/g, `'\\''`)}'`;

const LOCAL_REVIEWER = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "tools", "review-llm.mjs");
const LOCAL_PROXY_REVIEWER = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "tools", "review-proxy.mjs");
const CMD_KEY_FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", ".agents", "state", "cmdcode.env");
const PROXY_ENV_FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", ".agents", "state", "gemini-provider.env");
const PROXY_TIMEOUT_S = Number(process.env.REVIEW_TIMEOUT_S || 90);

// Danh sách backend theo thứ tự thử. Backend nhanh/nhẹ đứng trước; `runReview` tự rơi xuống
// backend kế nếu backend trước timeout, lỗi HTTP, hoặc không trả được JSON verdict.
export function resolveBackends(env = process.env) {
  const list = [];
  if (env.REVIEW_CMD) list.push({ kind: "command", label: `command: ${env.REVIEW_CMD}`, cmd: env.REVIEW_CMD, timeout: 15 * 60 * 1000 });
  // 1. Proxy Antigravity local (OpenAI-compatible, có vision): 10–20s/lần, không bật agent -> không treo.
  if (env.REVIEW_PROXY !== "0" && existsSync(LOCAL_PROXY_REVIEWER) && existsSync(PROXY_ENV_FILE)) {
    list.push({
      kind: "command",
      label: `gemini-3.8 proxy 9788 (vision, ${PROXY_TIMEOUT_S}s)`,
      cmd: `node ${shellQuote(LOCAL_PROXY_REVIEWER)} {file}`,
      timeout: PROXY_TIMEOUT_S * 1000 + 20000,
    });
  }
  // 2. Gemini 3.8 LOCAL qua `agy` (2 account xoay vòng) — chậm nhưng độc lập với proxy.
  const LOCAL_GEMINI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "tools", "review-gemini.py");
  const AGY = env.GEM_AGY_PATH || "/Applications/Gemini.app/Contents/Helpers/agy";
  if (!env.REVIEW_NO_AGY && existsSync(LOCAL_GEMINI) && existsSync(AGY)) {
    list.push({ kind: "command", label: "gemini-3.8 local (agy, 2 account)", cmd: `python3 ${shellQuote(LOCAL_GEMINI)} {file}`, timeout: 8 * 60 * 1000 });
  }
  // 3. Chuỗi model free qua CommandCode (beam) nếu máy không có agy.
  if (existsSync(LOCAL_REVIEWER) && (env.CMD_API_KEY || existsSync(CMD_KEY_FILE))) {
    list.push({ kind: "command", label: "llm chain: beam:free → gemini-3.8-flash", cmd: `node ${shellQuote(LOCAL_REVIEWER)} {file}`, timeout: 6 * 60 * 1000 });
  }
  const dsh = DSH_CANDIDATES.find((p) => existsSync(p));
  if (dsh && env.DEEPSEEK_API_KEY) list.push({ kind: "dsh", label: `dsh headless (${path.basename(dsh)})`, cmd: dsh, timeout: 15 * 60 * 1000 });
  if (env.GEMINI_API_KEY) list.push({ kind: "gemini", label: `gemini ${env.REVIEW_MODEL || "gemini-2.5-flash"}`, key: env.GEMINI_API_KEY, timeout: 120 * 1000 });
  return list;
}

export function resolveBackend(env = process.env) {
  return resolveBackends(env)[0] || null;
}

export function parseVerdict(text) {
  const raw = String(text || "");
  const candidates = [];
  // fenced json blocks first, then every {...} span, last one wins (the model may explain before it)
  for (const m of raw.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)) candidates.push(m[1]);
  for (const m of raw.matchAll(/\{[\s\S]*?\}/g)) candidates.push(m[0]);
  for (let i = candidates.length - 1; i >= 0; i--) {
    try {
      const obj = JSON.parse(candidates[i]);
      if (obj && (obj.verdict === "pass" || obj.verdict === "fail")) {
        return {
          verdict: obj.verdict,
          notes: String(obj.notes || "").slice(0, 4000),
          defects: Array.isArray(obj.defects) ? obj.defects.map(String).slice(0, 30) : [],
        };
      }
    } catch {}
  }
  return null;
}

function runCmd(cmd, { cwd, env, log, timeout = 15 * 60 * 1000 }) {
  return new Promise((resolve, reject) => {
    log(`$ ${cmd}`, "system");
    const child = spawn("bash", ["-lc", cmd], { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    const timer = setTimeout(() => {
      try { child.kill("SIGTERM"); } catch {}
      resolve({ ok: false, output: out + `\n[timeout ${timeout / 1000}s]`, timedOut: true });
    }, timeout);
    child.stdout.on("data", (b) => { out += b; String(b).split(/\r?\n/).forEach((l) => l && log(l)); });
    child.stderr.on("data", (b) => { out += b; String(b).split(/\r?\n/).forEach((l) => l && log(l, "err")); });
    child.on("error", (e) => { clearTimeout(timer); reject(e); });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ ok: code === 0, output: out, code });
    });
  });
}

async function reviewWithCommand(backend, packetPath, { cwd, env, log }) {
  const timeout = backend.timeout || 15 * 60 * 1000;
  const cmd = backend.cmd.replaceAll("{file}", shellQuote(packetPath));
  if (!cmd.includes(packetPath)) {
    // command without {file}: append the prompt path as last argument
    return runCmd(`${backend.cmd} ${shellQuote(packetPath)}`, { cwd, env, log, timeout });
  }
  return runCmd(cmd, { cwd, env, log, timeout });
}

async function reviewWithDsh(backend, packetText, { cwd, env, log }) {
  const tmp = path.join(os.tmpdir(), `agentvid-review-${Date.now()}.txt`);
  writeFileSync(tmp, packetText);
  // dsh headless takes the task as an argument; keep it bounded
  const prompt = packetText.length > 24000 ? packetText.slice(0, 24000) + "\n\n[…truncated…]" : packetText;
  const r = await runCmd(`${shellQuote(backend.cmd)} headless ${shellQuote(prompt)}`, { cwd, env, log });
  return r;
}

async function reviewWithGemini(backend, packetText, images, { cwd, log, timeout = 120 * 1000 }) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeout);
  const parts = [{ text: packetText }];
  for (const rel of images.slice(0, 4)) {
    try {
      const buf = readFileSync(path.join(cwd, rel));
      const mime = rel.endsWith(".png") ? "image/png" : "image/jpeg";
      if (buf.length < 4 * 1024 * 1024) parts.push({ inline_data: { mime_type: mime, data: buf.toString("base64") } });
    } catch {}
  }
  const model = process.env.REVIEW_MODEL || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${backend.key}`;
  log(`POST ${model}:generateContent (text + ${parts.length - 1} images)`, "system");
  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { temperature: 0.2, maxOutputTokens: 2048 } }),
      signal: ac.signal,
    });
  } catch (e) {
    clearTimeout(timer);
    return { ok: false, output: e?.name === "AbortError" ? `Gemini API timeout ${timeout / 1000}s` : `Gemini API lỗi: ${e?.message}` };
  }
  clearTimeout(timer);
  const text = await res.text();
  if (!res.ok) return { ok: false, output: `Gemini API ${res.status}: ${text.slice(0, 500)}` };
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {}
  const out = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("\n");
  log(out.slice(0, 1200), "system");
  return { ok: true, output: out || text };
}

export async function runReview({ projectDir, gate, packet, backend, env = process.env, log = () => {} }) {
  const chain = backend ? [backend, ...resolveBackends(env).filter((b) => b.label !== backend.label)] : resolveBackends(env);
  if (!chain.length) return { mode: "packet", ok: false, message: "chưa có backend reviewer AI" };
  const tried = [];
  let last = null;
  for (const b of chain) {
    let r;
    try {
      if (b.kind === "command") r = await reviewWithCommand(b, path.join(projectDir, packet.path), { cwd: projectDir, env, log });
      else if (b.kind === "dsh") r = await reviewWithDsh(b, packet.text, { cwd: projectDir, env, log });
      else if (b.kind === "gemini") r = await reviewWithGemini(b, packet.text, packet.images, { cwd: projectDir, log, timeout: b.timeout });
      else { tried.push(`${b.label}: backend lạ`); continue; }
    } catch (e) {
      tried.push(`${b.label}: lỗi ${e?.message || e}`);
      log(`reviewer ${b.label} lỗi: ${e?.message || e}`, "err");
      continue;
    }
    const verdict = parseVerdict(r.output);
    last = { mode: "ai", backend: b.label, ok: r.ok, verdict, raw: String(r.output || "").slice(-4000), tried };
    if (verdict) {
      if (tried.length) log(`reviewer rơi xuống backend dự phòng: ${tried.join(" · ")}`, "system");
      return last;
    }
    tried.push(`${b.label}: ${r.timedOut ? "timeout" : r.ok ? "không có JSON verdict" : `exit ${r.code}`}`);
    log(`reviewer ${b.label} không trả verdict (${r.timedOut ? "timeout" : `exit ${r.code}`}) — thử backend kế.`, "err");
  }
  return last ? { ...last, tried } : { mode: "ai", ok: false, verdict: null, raw: "", tried, message: `không backend nào trả verdict: ${tried.join(" · ")}` };
}

export function writePacket(projectDir, packet) {
  const full = path.join(projectDir, packet.path);
  mkdirSync(path.dirname(full), { recursive: true });
  writeFileSync(full, packet.text + "\n");
  return full;
}
