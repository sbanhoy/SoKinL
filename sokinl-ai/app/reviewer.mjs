// Reviewer backends. The builder never reviews its own work: this module can hand the
// review packet to a DIFFERENT process/model and only stamps when that reviewer says pass.
//
// Backends, in order:
//   1. REVIEW_CMD   shell command template; {file} is replaced with the packet path (best for DSH/claude/codex CLIs).
//   2. Command-Code Cloud (`deepseek/deepseek-v4.1-flash` via `tools/review-llm.mjs`) — 1M context, Thinking + Vision, 0% Mac mini CPU/RAM load.
//
// Không còn backend dự phòng nào khác (luật anh Long 13/11/2026: chỉ một model qua cổng chung).
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const shellQuote = (s) => `'${String(s).replace(/'/g, `'\\''`)}'`;

const LOCAL_REVIEWER = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "tools", "review-llm.mjs");
const CMD_KEY_FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", ".agents", "state", "cmdcode.env");

// Danh sách backend theo thứ tự thử: REVIEW_CMD (nếu có) → Command-Code Cloud
// (`deepseek/deepseek-v4.1-flash` có đủ Thinking + Vision 1M, giảm tải 100% cho Mac mini).
export function resolveBackends(env = process.env) {
  const list = [];
  if (env.REVIEW_CMD) list.push({ kind: "command", label: `command: ${env.REVIEW_CMD}`, cmd: env.REVIEW_CMD, timeout: 15 * 60 * 1000 });
  if (existsSync(LOCAL_REVIEWER) && (env.CMD_API_KEY || existsSync(CMD_KEY_FILE))) {
    list.push({
      kind: "command",
      label: "cloud-offload: deepseek/deepseek-v4.1-flash (vision+thinking)",
      cmd: `node ${shellQuote(LOCAL_REVIEWER)} {file}`,
      timeout: 4 * 60 * 1000,
    });
  }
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

export async function runReview({ projectDir, gate, packet, backend, env = process.env, log = () => {} }) {
  const chain = backend ? [backend, ...resolveBackends(env).filter((b) => b.label !== backend.label)] : resolveBackends(env);
  if (!chain.length) return { mode: "packet", ok: false, message: "chưa có backend reviewer AI" };
  const tried = [];
  let last = null;
  for (const b of chain) {
    let r;
    try {
      if (b.kind === "command") r = await reviewWithCommand(b, path.join(projectDir, packet.path), { cwd: projectDir, env, log });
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
