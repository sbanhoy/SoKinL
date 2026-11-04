// SoKinL AI · Flow v4 — local web app on top of Google Flow (gflow CLI).
//   node app/server.mjs   →  http://127.0.0.1:4318
// Storyboard-first: everything up to the prompt pack works with zero credits and no Flow login.
// Generation is gated: auth → storyboard approval → budget → hero first.
import http from "node:http";
import path from "node:path";
import { createReadStream, existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, renameSync } from "node:fs";
import { execFile, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import * as gflow from "./gflow.mjs";
import * as store from "./projects.mjs";
import { WORKSPACE, FLOW_ROOT } from "./projects.mjs";
import { makeAccessGate } from "./access.mjs";
import { APP_NAME, APP_VERSION, EDITOR_URL, IMAGE_MODEL, VIDEO_MODELS, MAX_CLIP_COUNT, guardBudget } from "./config.mjs";
import { evaluateAuthGate, blockedPayload, AUTH_REQUIRED_ACTIONS, NEED_LOGIN_COMMAND, OFFLINE_CAPABILITIES } from "./auth-gate.mjs";

const APP_DIR = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_DIR = path.resolve(APP_DIR, "..");
const WEB_DIR = path.join(STUDIO_DIR, "web");
const PORT = Number(process.env.PORT || 4318);
const HOST = process.env.HOST || "127.0.0.1";
const ACCESS_TOKEN = process.env.SOKINL_ACCESS_TOKEN || "";
const accessGate = makeAccessGate({ token: ACCESS_TOKEN, brand: "SoKinL AI · Flow" });

/* ------------------------------------------------------------- jobs/SSE */
const jobs = new Map();
const streams = new Map();

function jobCreate(projectId, action, runner) {
  const job = { id: randomUUID(), projectId, action, state: "running", logs: [], error: null, startedAt: new Date().toISOString(), endedAt: null };
  jobs.set(job.id, job);
  const log = (line, stream = "out") => {
    const entry = { t: Date.now(), stream, line: gflow.scrub(line) };
    job.logs.push(entry);
    if (job.logs.length > 3000) job.logs.splice(0, job.logs.length - 3000);
    for (const res of streams.get(job.id) || []) {
      try {
        res.write(`event: log\ndata: ${JSON.stringify(entry)}\n\n`);
      } catch {}
    }
  };
  const done = (err) => {
    job.state = err ? "failed" : "done";
    job.error = err ? gflow.scrub(err.message || err) : null;
    job.endedAt = new Date().toISOString();
    log(err ? `✖ ${job.error}` : "— job done", err ? "error" : "system");
    for (const res of streams.get(job.id) || []) {
      try {
        res.write(`event: done\ndata: ${JSON.stringify({ id: job.id, state: job.state, error: job.error })}\n\n`);
      } catch {}
    }
  };
  runner({ log, exec: (cmd, args, opts) => runCli(cmd, args, { cwd: opts?.cwd || path.join(FLOW_ROOT, projectId), timeout: opts?.timeout || 20 * 60 * 1000, log }) })
    .then(() => done(null))
    .catch((err) => done(err));
  return job;
}

function runCli(bin, args, { cwd, timeout, log }) {
  return new Promise((resolve, reject) => {
    const cmd = bin === "gflow" ? gflow.toShell(args) : `${bin} ${args.map((a) => gflow.shellQuote(a)).join(" ")}`;
    log(`$ ${cmd}`, "system");
    const child = spawn(bin, args, { cwd, env: process.env, stdio: ["ignore", "pipe", "pipe"] });
    const timer = setTimeout(() => {
      try {
        child.kill("SIGTERM");
      } catch {}
      reject(new Error(`timeout sau ${timeout / 1000}s (có thể do chưa đăng nhập Flow hoặc mạng chậm)`));
    }, timeout);
    child.stdout.on("data", (b) => String(b).split(/\r?\n/).forEach((l) => l && log(l)));
    child.stderr.on("data", (b) => String(b).split(/\r?\n/).forEach((l) => l && log(l, "err")));
    child.on("error", (e) => {
      clearTimeout(timer);
      reject(e);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`${bin} exit ${code}`));
    });
  });
}

/* ---------------------------------------------------------------- helpers */
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".mp4": "video/mp4", ".md": "text/plain; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".toml": "text/plain; charset=utf-8", ".sh": "text/plain; charset=utf-8", ".srt": "text/plain; charset=utf-8", ".jsonl": "application/x-ndjson; charset=utf-8" };
function json(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
}
function readBody(req, limit = 200 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) {
        reject(Object.assign(new Error("body quá lớn"), { status: 413 }));
        req.destroy();
      } else chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}
async function readJsonBody(req) {
  const b = await readBody(req, 4 * 1024 * 1024);
  if (!b.length) return {};
  try {
    return JSON.parse(b.toString("utf8"));
  } catch {
    throw Object.assign(new Error("JSON không hợp lệ"), { status: 400 });
  }
}
function execFileAsync(bin, args, opts = {}) {
  return new Promise((resolve) =>
    execFile(bin, args, { timeout: 10 * 60 * 1000, maxBuffer: 30 * 1024 * 1024, ...opts }, (err, stdout, stderr) =>
      resolve({ ok: !err, code: err?.code ?? 0, stdout: String(stdout || ""), stderr: String(stderr || "") }),
    ),
  );
}
const safeStat = (p) => {
  try {
    return statSync(p);
  } catch {
    return null;
  }
};
const API = (msg, code = "error", status = 400, extra = {}) => Object.assign(new Error(msg), { status, code, ...extra });

function projectContext(id) {
  const project = store.getProject(id);
  return {
    project,
    dir: project.dir,
    flowProjectId: project.state.flowProjectId || "",
    brief: project.brief,
    plan: project.plan,
    state: project.state,
    handoff: project.handoff,
  };
}

// Public shape of the Flow status: no cookies, no home dir, no token-shaped strings.
function flowStatus(pf) {
  if (!pf) return { installed: false, ok: false, auth: { checked: false, needsLogin: true }, checkedAt: null, needLoginCommand: NEED_LOGIN_COMMAND };
  return {
    installed: pf.installed,
    version: pf.version,
    ok: pf.ok,
    auth: { checked: pf.auth?.checked, needsLogin: pf.auth?.needsLogin, reason: pf.auth?.reason, message: pf.auth?.message, statusCodes: pf.auth?.statusCodes || [] },
    credits: pf.credits?.balance ?? null,
    projects: Array.isArray(pf.projects) ? pf.projects.length : 0,
    chromeExists: pf.chromeExists,
    checkedAt: pf.checkedAt,
    needLoginCommand: pf.needLoginCommand || NEED_LOGIN_COMMAND,
  };
}

/* ---------------------------------------------------------- login flow */
// Login is account-level, not project-level: one in-memory record shared by the UI header,
// the project banner and GET /api/flow/status. Never stores cookies or tokens.
const LOGIN_TIMEOUT_MS = Number(process.env.LOGIN_TIMEOUT_MS || 5 * 60 * 1000);
const LOGIN_POLL_MS = Number(process.env.LOGIN_POLL_MS || 2500);
const loginFlow = { state: "idle", method: null, message: "", command: NEED_LOGIN_COMMAND, startedAt: null, endedAt: null, probes: 0 };

function publicLogin() {
  return { state: loginFlow.state, method: loginFlow.method, message: loginFlow.message, command: loginFlow.command, startedAt: loginFlow.startedAt, endedAt: loginFlow.endedAt, probes: loginFlow.probes };
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ------------------------------------------------------------- actions */
async function actionAuthLogin(ctx, log) {
  if (loginFlow.state === "opening" || loginFlow.state === "waiting") {
    throw new Error("Đang có một lượt đăng nhập chờ hoàn tất — làm xong trong cửa sổ Terminal/Chrome vừa mở, hoặc đợi hết thời gian chờ rồi thử lại.");
  }

  gflow.invalidate();
  const before = await gflow.preflight({ force: true });
  if (before.ok) {
    Object.assign(loginFlow, {
      state: "success",
      method: "already",
      message: `Flow đã đăng nhập sẵn${before.credits?.balance != null ? ` · ${before.credits.balance} credit` : ""}.`,
      startedAt: new Date().toISOString(),
      endedAt: new Date().toISOString(),
      probes: 0,
    });
    log(`✓ ${loginFlow.message} Không cần mở Terminal.`, "system");
    return;
  }

  Object.assign(loginFlow, {
    state: "opening",
    method: "terminal",
    message: "Đang mở Terminal…",
    command: NEED_LOGIN_COMMAND,
    startedAt: new Date().toISOString(),
    endedAt: null,
    probes: 0,
  });
  log("App sẽ mở một cửa sổ Terminal chạy lệnh đăng nhập; Chrome mở trang Google để chọn tài khoản có Flow/Veo credits.", "system");
  log("Lệnh tay (nếu Terminal không mở): " + NEED_LOGIN_COMMAND, "system");

  const term = await gflow.openTerminalLogin(NEED_LOGIN_COMMAND, { cwd: ctx.dir });
  if (!term.ok) {
    Object.assign(loginFlow, { state: "manual", message: term.message, endedAt: new Date().toISOString() });
    log(`⚠ ${term.message}`, "err");
    log("Mở Terminal, dán lệnh sau, đăng nhập Google Flow, rồi bấm “Kiểm tra lại”: " + NEED_LOGIN_COMMAND, "system");
    throw new Error(`Không tự mở được Terminal. Mở Terminal và chạy: ${NEED_LOGIN_COMMAND} — đăng nhập xong bấm ↻ để kiểm tra.`);
  }

  log("✓ Đã mở Terminal + Chrome. Đăng nhập trong cửa sổ Chrome; app tự kiểm tra lại mỗi 2,5 giây.", "system");
  loginFlow.state = "waiting";
  loginFlow.message = "Đã mở Terminal + Chrome — đang chờ bạn đăng nhập Google Flow.";

  const deadline = Date.now() + LOGIN_TIMEOUT_MS;
  let lastNote = "";
  while (Date.now() < deadline) {
    await sleep(LOGIN_POLL_MS);
    loginFlow.probes += 1;
    const st = await gflow.authStatusNow({ timeout: 120000 });
    if (!st.needsLogin) {
      gflow.invalidate();
      const pf = await gflow.preflight({ force: true });
      const gate = evaluateAuthGate(pf);
      if (gate.ok) {
        Object.assign(loginFlow, {
          state: "success",
          message: `Đăng nhập thành công${pf.credits?.balance != null ? ` · ${pf.credits.balance} credit` : ""}.`,
          endedAt: new Date().toISOString(),
        });
        log(`✓ ${loginFlow.message} Generate đã mở khoá.`, "system");
        return;
      }
      loginFlow.message = `Đã đăng nhập nhưng chưa xác thực lại được: ${gate.message}`;
      if (loginFlow.message !== lastNote) log(`⚠ ${loginFlow.message}`, "system");
      lastNote = loginFlow.message;
      continue;
    }
    const note = st.reason === "locked" ? "Chrome/gflow đang giữ profile — tiếp tục chờ..." : st.message;
    loginFlow.message = `Đang chờ đăng nhập — ${note}`;
    if (st.reason !== "locked" && note !== lastNote) log(`· ${note}`, "system");
    lastNote = note;
  }

  const waitLabel = LOGIN_TIMEOUT_MS < 60000 ? `${Math.round(LOGIN_TIMEOUT_MS / 1000)} giây` : `${Math.round(LOGIN_TIMEOUT_MS / 60000)} phút`;
  Object.assign(loginFlow, { state: "failed", message: `Hết ${waitLabel} mà Flow chưa xác nhận đăng nhập.`, endedAt: new Date().toISOString() });
  log(`⚠ ${loginFlow.message}`, "err");
  throw new Error(`Hết ${waitLabel} chưa thấy Flow đăng nhập. Kiểm tra cửa sổ Terminal/Chrome: nếu Chrome báo profile bị khoá, đóng cửa sổ Chrome do gflow mở rồi bấm “Đăng nhập Google Flow” lần nữa. Lệnh tay: ${NEED_LOGIN_COMMAND}.`);
}

async function actionCreateFlowProject(ctx, log) {
  const name = ctx.brief.title || ctx.project.id;
  const r = await execFileAsync("gflow", gflow.cmdProjectCreate(name), { cwd: ctx.dir });
  log(r.stdout.trim() || r.stderr.trim(), "system");
  const m = /"projectId"\s*:\s*"([0-9a-f-]{36})"/.exec(r.stdout) || /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/.exec(r.stdout);
  if (m) {
    store.setFlowProjectId(ctx.project.id, m[1]);
    log(`✓ Flow project id: ${m[1]} (0 credit)`, "system");
  } else if (!r.ok) {
    const cls = gflow.classifyExit(r.code);
    throw new Error(`${cls.message} — tạo Flow project thất bại (cần đăng nhập Flow).`);
  } else {
    throw new Error("Không đọc được projectId từ output gflow — mở log kiểm tra.");
  }
}

async function applyInstructions(ctx, log) {
  if (!ctx.flowProjectId) throw new Error("chưa có Flow project id — chạy 'Tạo Flow project' trước");
  const r = await execFileAsync("gflow", gflow.cmdInstructionsApply(ctx.flowProjectId, "flow-pack/agent-brief.toml"), { cwd: ctx.dir, timeout: 5 * 60 * 1000 });
  log(r.stdout.trim() || r.stderr.trim(), "system");
  if (!r.ok) {
    const cls = gflow.classifyExit(r.code);
    throw new Error(`instructions apply lỗi (${cls.message})`);
  }
  const check = await execFileAsync("gflow", gflow.cmdInstructionsList(ctx.flowProjectId), { cwd: ctx.dir, timeout: 5 * 60 * 1000 });
  const payloads = gflow.parseJsonPayloads(`${check.stdout}\n${check.stderr}`);
  const cards = payloads.flatMap((p) => (Array.isArray(p?.cards) ? p.cards : Array.isArray(p?.card) ? p.card : Array.isArray(p) ? p : []));
  if (check.ok) {
    const count = cards.length || (Array.isArray(payloads) ? payloads.length : 0);
    log(`✓ Agent brief đã sync vào project Flow (0 credit) — verify list: ${count} card${count === 1 ? "" : "s"}.`, "system");
  } else {
    log("⚠ Đã apply nhưng không đọc lại được danh sách card (mở Flow → Agent brief để kiểm tra tay).", "system");
  }
}

async function actionStoryboardImages(ctx, log, { force = false } = {}) {
  const plan = ctx.plan;
  const aspect = ctx.brief.aspect || "9:16";
  mkdirSync(path.join(ctx.dir, "storyboard"), { recursive: true });
  let made = 0;
  let skipped = 0;
  for (const seg of plan.segments) {
    const out = `storyboard/${seg.id}.png`;
    if (!force && existsSync(path.join(ctx.dir, out))) {
      skipped += 1;
      log(`↷ bỏ qua ${seg.id} — đã có ${out}`);
      continue;
    }
    log(`▶ still ${seg.id} (${seg.beat}, ${aspect}, ${IMAGE_MODEL}, 0 video credit)`);
    const args = gflow.cmdStill({ prompt: seg.imagePrompt, out, aspect, model: IMAGE_MODEL, projectId: ctx.flowProjectId || undefined });
    const r = await execFileAsync("gflow", args, { cwd: ctx.dir, timeout: 6 * 60 * 1000 });
    r.stdout.split(/\r?\n/).filter(Boolean).forEach((l) => log(l));
    if (!r.ok) {
      r.stderr.split(/\r?\n/).filter(Boolean).forEach((l) => log(l, "err"));
      const cls = gflow.classifyExit(r.code);
      store.appendCreditLog(ctx.project.id, { action: "still", segment: seg.id, credits: 0, ok: false, reason: cls.reason });
      throw new Error(`still ${seg.id} lỗi: ${cls.message}`);
    }
    const res = gflow.parseGflowResult(`${r.stdout}\n${r.stderr}`);
    store.appendCreditLog(ctx.project.id, { action: "still", segment: seg.id, credits: 0, remainingCredits: res.remainingCredits, mediaId: res.mediaId });
    made += 1;
    log(`✓ ${out}${res.remainingCredits != null ? ` · remainingCredits ${res.remainingCredits}` : ""}`, "system");
  }
  log(`✓ storyboard: ${made} ảnh mới, ${skipped} bỏ qua → storyboard/`, "system");
  log("Bước tiếp theo: mở tab Storyboard, duyệt ảnh (nút Duyệt storyboard), rồi mới Generate hero clip.", "system");
}

function creditsForAction(action, plan) {
  const credits = plan.credits;
  if (!credits) return null;
  if (action === "clips-hero") {
    const hero = credits.perSegment?.[plan.heroIndex];
    return { ...credits, perSegment: hero ? [hero] : [], videoCredits: hero?.credits ?? credits.perClip, total: hero?.credits ?? credits.perClip, clips: 1 };
  }
  return credits;
}

function adoptClip(dir, fromPath, id) {
  const target = path.join(dir, "clips", `${id}.mp4`);
  try {
    const abs = fromPath ? path.resolve(dir, fromPath) : "";
    if (abs && existsSync(abs) && abs !== target) {
      mkdirSync(path.dirname(target), { recursive: true });
      renameSync(abs, target);
      return `clips/${id}.mp4`;
    }
    if (abs && existsSync(abs)) return `clips/${id}.mp4`;
  } catch {}
  return null;
}

function newestClip(dir, sinceMs) {
  const clipsDir = path.join(dir, "clips");
  if (!existsSync(clipsDir)) return null;
  const found = readdirSync(clipsDir)
    .filter((n) => /\.(mp4|mov|webm)$/i.test(n))
    .map((n) => ({ n, st: safeStat(path.join(clipsDir, n)) }))
    .filter((f) => f.st && f.st.mtimeMs >= sinceMs - 2000)
    .sort((a, b) => b.st.mtimeMs - a.st.mtimeMs);
  return found[0] ? `clips/${found[0].n}` : null;
}

async function actionClips(ctx, log, { only = "hero" } = {}) {
  const plan = ctx.plan;
  const meta = VIDEO_MODELS[plan.model];
  const aspect = ctx.brief.aspect || "9:16";
  const indexes = only === "all" ? plan.segments.map((_, i) => i) : [plan.heroIndex];
  const manifestPath = path.join(ctx.dir, "clips", "manifest.json");
  const manifest = (() => {
    try {
      return JSON.parse(readFileSync(manifestPath, "utf8"));
    } catch {
      return [];
    }
  })();
  const made = [];
  for (const i of indexes) {
    const seg = plan.segments[i];
    const still = `storyboard/${seg.id}.png`;
    const hasStill = existsSync(path.join(ctx.dir, still));
    let mode = hasStill && meta.i2v ? "i2v" : meta.r2v && seg.refPaths.length ? "r2v" : "t2v";
    const refs = seg.refPaths.filter((p) => p && existsSync(path.join(ctx.dir, p))).slice(0, meta.refCap);
    if (mode === "r2v" && !refs.length) mode = "t2v";
    const startMs = Date.now();
    log(`▶ clip ${seg.id} (${seg.beat}, ${seg.duration}s, ${mode}, ${plan.model}, count ${MAX_CLIP_COUNT})`);
    if (!hasStill) log(`  ⚠ không có ${still} — đang ${mode}; storyboard-first khuyến nghị i2v để giữ identity.`, "system");
    let args;
    try {
      args = gflow.cmdVideoClip({
        mode,
        prompt: seg.videoPrompt,
        refs,
        model: plan.model,
        duration: seg.duration,
        aspect,
        out: "clips/",
        projectId: ctx.flowProjectId || undefined,
        initialFrame: hasStill ? still : undefined,
      });
    } catch (err) {
      throw new Error(`${seg.id}: ${err.message}`);
    }
    const r = await execFileAsync("gflow", args, { cwd: ctx.dir, timeout: 15 * 60 * 1000 });
    r.stdout.split(/\r?\n/).filter(Boolean).forEach((l) => log(l));
    if (!r.ok) r.stderr.split(/\r?\n/).filter(Boolean).forEach((l) => log(l, "err"));
    const res = gflow.parseGflowResult(`${r.stdout}\n${r.stderr}`);
    const cls = gflow.classifyExit(r.code);
    const file = r.ok ? adoptClip(ctx.dir, res.outputPath, seg.id) || newestClip(ctx.dir, startMs) : null;
    store.appendCreditLog(ctx.project.id, {
      action: only === "all" ? "clip-batch" : "clip-hero",
      segment: seg.id,
      model: plan.model,
      duration: seg.duration,
      mode,
      estimatedCredits: plan.credits?.perSegment?.[i]?.credits ?? null,
      remainingCredits: res.remainingCredits,
      mediaId: res.mediaId,
      workflowId: res.workflowId,
      ok: r.ok,
      reason: cls.reason,
    });
    const entry = {
      segment: seg.id,
      beat: seg.beat,
      mode,
      model: plan.model,
      duration: seg.duration,
      estimatedCredits: plan.credits?.perSegment?.[i]?.credits ?? null,
      remainingCredits: res.remainingCredits,
      mediaId: res.mediaId,
      workflowId: res.workflowId,
      output: file,
      at: new Date().toISOString(),
      ok: r.ok,
    };
    made.push(entry);
    const existing = manifest.findIndex((m) => m.segment === seg.id);
    if (existing >= 0) manifest[existing] = entry;
    else manifest.push(entry);
    writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
    if (!r.ok) {
      throw new Error(`clip ${seg.id} lỗi (${cls.message}). Credit có thể đã bị trừ — xem credit-log.jsonl trước khi chạy lại.`);
    }
    log(`✓ clip ${seg.id}${file ? ` → ${file}` : ""}${res.remainingCredits != null ? ` · remainingCredits ${res.remainingCredits}` : ""}`, "system");
  }
  log(`✓ xong ${made.length} clip → clips/ (manifest.json đã cập nhật)`, "system");
  if (only === "hero") log("Xem hero clip trước. Đạt rồi mới chạy Batch.", "system");
}

async function actionAssemble(ctx, log) {
  const clipsDir = path.join(ctx.dir, "clips");
  const clips = existsSync(clipsDir) ? readdirSync(clipsDir).filter((n) => /\.(mp4|mov|webm)$/i.test(n)).sort() : [];
  if (!clips.length) throw new Error("chưa có clip nào trong clips/ — chạy Generate hoặc copy clip đã tải về đây");
  mkdirSync(path.join(ctx.dir, "out"), { recursive: true });
  const listFile = path.join(ctx.dir, "out", "concat.txt");
  writeFileSync(listFile, clips.map((n) => `file '../clips/${n}'`).join("\n") + "\n");
  const master = path.join(ctx.dir, "out", "master-9x16.mp4");
  const music = path.join(ctx.dir, "assets", "audio", "music.mp3");
  const aspect = ctx.brief.aspect || "9:16";
  const [w, h] = aspect === "16:9" ? [1920, 1080] : aspect === "1:1" ? [1080, 1080] : [1080, 1920];
  const args = ["-y", "-f", "concat", "-safe", "0", "-i", listFile];
  if (existsSync(music)) args.push("-i", music);
  const filter = existsSync(music)
    ? `[0:v]scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},fps=30,setsar=1[v];[1:a]volume=0.18[m]`
    : `[0:v]scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},fps=30,setsar=1[v]`;
  args.push("-filter_complex", filter, "-map", "[v]", ...(existsSync(music) ? ["-map", "[m]", "-shortest"] : []), "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", master);
  await runCli("ffmpeg", args, { cwd: ctx.dir, log });
  await execFileAsync("ffmpeg", ["-v", "error", "-y", "-ss", "1.2", "-i", master, "-frames:v", "1", "-q:v", "2", path.join(ctx.dir, "out", "poster.jpg")], { cwd: ctx.dir });
  const probe = await execFileAsync("ffprobe", ["-v", "error", "-show_entries", "format=duration,size:stream=codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels", "-of", "default=nw=1", master]);
  const loud = await execFileAsync("ffmpeg", ["-hide_banner", "-nostats", "-i", master, "-af", "ebur128=peak=true", "-f", "null", "-"]);
  const I = loud.stderr.match(/Integrated loudness:\s*\n\s*I:\s*([-0-9.]+) LUFS/)?.[1];
  const TP = loud.stderr.match(/True peak:\s*\n\s*Peak:\s*([-0-9.]+) dBFS/)?.[1];
  writeFileSync(
    path.join(ctx.dir, "out", "qc-report.txt"),
    [
      `QC REPORT — ${ctx.brief.title || ctx.project.id}`,
      `Generated: ${new Date().toISOString()}`,
      `App: ${APP_NAME} ${APP_VERSION} · plan ${ctx.plan.planVersion} · model ${ctx.plan.model}`,
      "",
      "## Probe — out/master-9x16.mp4",
      probe.stdout.trim(),
      "",
      "## Loudness",
      `Integrated: ${I ?? "?"} LUFS | True peak: ${TP ?? "?"} dBTP`,
      "",
      `## Source clips (${clips.length})`,
      ...clips.map((c) => `- clips/${c}`),
      "",
      "## Finish in post",
      "VO (VieNeu/TTS or real), music bed under voice 4–6 dB, SFX, captions, logo, end card.",
      "Target: 1080×1920 30fps H.264 yuv420p, AAC 48k, −14 LUFS, TP ≤ −1 dBTP.",
      "",
    ].join("\n"),
  );
  log(`✓ out/master-9x16.mp4 + poster.jpg + qc-report.txt (${((safeStat(master)?.size || 0) / 1048576).toFixed(1)} MB)`, "system");
  log(`→ editor: ${EDITOR_URL}`, "system");
}

async function actionQc(ctx, log) {
  const clipsDir = path.join(ctx.dir, "clips");
  const clips = existsSync(clipsDir) ? readdirSync(clipsDir).filter((n) => /\.(mp4|mov|webm)$/i.test(n)).sort() : [];
  if (!clips.length) throw new Error("chưa có clip để QC");
  const lines = ["# Clip QC", ""];
  for (const c of clips) {
    const r = await execFileAsync("ffprobe", ["-v", "error", "-show_entries", "format=duration:stream=width,height,r_frame_rate", "-of", "default=nw=1", path.join("clips", c)], { cwd: ctx.dir });
    lines.push(`## clips/${c}`, "```", r.stdout.trim(), "```", "");
    log(`- clips/${c}: ${r.stdout.trim().split("\n").join(" ")}`);
  }
  mkdirSync(path.join(ctx.dir, "out"), { recursive: true });
  writeFileSync(path.join(ctx.dir, "out", "clips-qc.md"), lines.join("\n"));
  const r = await execFileAsync("magick", [...clips.map((c) => path.join("clips", c)), "-tile", "3x", "-geometry", "300x534+4+4", "-background", "#111", path.join("out", "clip-sheet.jpg")], { cwd: ctx.dir });
  if (!r.ok) log("(không tạo được contact sheet — cần ImageMagick)", "system");
  log("✓ out/clips-qc.md" + (existsSync(path.join(ctx.dir, "out", "clip-sheet.jpg")) ? " + out/clip-sheet.jpg" : ""), "system");
}

/* ---------------------------------------------------------------- routes */
const routes = [];
const route = (method, pattern, handler) => routes.push({ method, pattern, handler });

route("GET", /^\/api\/version$/, async (req, res) => json(res, 200, { app: "sokinl-ai-flow", name: APP_NAME, version: APP_VERSION, editorUrl: EDITOR_URL, imageModel: IMAGE_MODEL, maxClipCount: MAX_CLIP_COUNT }));

route("GET", /^\/api\/flow\/status$/, async (req, res) => {
  const pf = await gflow.preflight({ force: /force=1/.test(req.url) });
  json(res, 200, { version: APP_VERSION, flow: flowStatus(pf), gate: evaluateAuthGate(pf), login: publicLogin(), offlineCapabilities: OFFLINE_CAPABILITIES, loginCommand: NEED_LOGIN_COMMAND, editorUrl: EDITOR_URL });
});

// Account-level login trigger: works before any project exists (the header button uses this).
route("POST", /^\/api\/auth\/login$/, async (req, res) => {
  await readJsonBody(req);
  const job = jobCreate("(global)", "auth-login", ({ log }) => actionAuthLogin({ dir: FLOW_ROOT }, log));
  json(res, 201, { job: { id: job.id, action: job.action, state: job.state }, login: publicLogin() });
});
route("GET", /^\/api\/auth\/login\/status$/, async (req, res) => json(res, 200, { login: publicLogin() }));

route("GET", /^\/api\/preflight$/, async (req, res) => {
  const pf = await gflow.preflight({ force: /force=1/.test(req.url) });
  const { home, ...safe } = pf || {};
  json(res, 200, {
    ...safe,
    credits: pf?.credits ? { balance: pf.credits.balance ?? null } : null,
    gate: evaluateAuthGate(pf),
    login: publicLogin(),
    loginCommand: NEED_LOGIN_COMMAND,
  });
});

route("GET", /^\/api\/projects$/, async (req, res) => json(res, 200, { projects: store.listProjects(), root: FLOW_ROOT }));
route("POST", /^\/api\/projects$/, async (req, res) => {
  const body = await readJsonBody(req);
  json(res, 201, { project: store.createProject({ title: body.title, brief: body.brief, slug: body.slug }) });
});
route("GET", /^\/api\/projects\/([a-z0-9-]+)$/, async (req, res, [id]) => {
  const project = store.getProject(id);
  json(res, 200, { project, preflight: gflow.peekPreflight() ? flowStatus(gflow.peekPreflight()) : null });
});
route("PUT", /^\/api\/projects\/([a-z0-9-]+)\/brief$/, async (req, res, [id]) => {
  const body = await readJsonBody(req);
  json(res, 200, { project: store.updateBrief(id, body.brief || body) });
});
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/plan$/, async (req, res, [id]) => json(res, 200, { project: store.materialize(id) }));
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/approve$/, async (req, res, [id]) => {
  const body = await readJsonBody(req);
  if ((body.target || "storyboard") !== "storyboard") throw API('chỉ hỗ trợ target "storyboard"', "bad_target", 400);
  json(res, 200, { project: store.approveStoryboard(id) });
});
route("GET", /^\/api\/projects\/([a-z0-9-]+)\/storyboard$/, async (req, res, [id]) => {
  const project = store.getProject(id);
  json(res, 200, { storyboard: project.storyboard, credits: project.credits, handoff: project.handoff });
});
route("GET", /^\/api\/projects\/([a-z0-9-]+)\/credits$/, async (req, res, [id]) => {
  const project = store.getProject(id);
  json(res, 200, {
    credits: project.credits,
    planned: project.plan?.credits || null,
    guard: guardBudget(project.plan?.credits, project.brief?.budgetCredits ?? 0, { action: "generate" }),
    imageModel: IMAGE_MODEL,
  });
});
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/refs\/([a-z]+)\/(.+)$/, async (req, res, [id, role, filename]) => {
  const buf = await readBody(req);
  json(res, 201, { project: store.saveRef(id, role, decodeURIComponent(filename), buf) });
});
route("PUT", /^\/api\/projects\/([a-z0-9-]+)\/refs$/, async (req, res, [id]) => {
  const body = await readJsonBody(req);
  json(res, 200, { project: store.updateRef(id, { path: body.path, role: body.role, name: body.name }) });
});
route("DELETE", /^\/api\/projects\/([a-z0-9-]+)\/refs$/, async (req, res, [id]) => {
  const url = new URL(req.url, "http://local");
  json(res, 200, { project: store.removeRef(id, url.searchParams.get("path") || "") });
});
route("GET", /^\/api\/projects\/([a-z0-9-]+)\/file$/, async (req, res, [id]) => {
  const url = new URL(req.url, "http://local");
  const file = store.filePath(id, url.searchParams.get("path") || "");
  res.writeHead(200, { "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
  createReadStream(file).pipe(res);
});
route("GET", /^\/api\/projects\/([a-z0-9-]+)\/video$/, async (req, res, [id]) => {
  const project = store.getProject(id);
  const file = path.join(project.dir, "out", "master-9x16.mp4");
  if (!existsSync(file)) throw API("chưa có out/master-9x16.mp4", "no_master", 404);
  const st = statSync(file);
  const range = req.headers.range;
  if (!range) {
    res.writeHead(200, { "Content-Type": "video/mp4", "Content-Length": st.size, "Accept-Ranges": "bytes" });
    createReadStream(file).pipe(res);
    return;
  }
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  const start = m?.[1] ? parseInt(m[1], 10) : 0;
  const end = m?.[2] ? parseInt(m[2], 10) : st.size - 1;
  res.writeHead(206, { "Content-Range": `bytes ${start}-${end}/${st.size}`, "Accept-Ranges": "bytes", "Content-Length": end - start + 1, "Content-Type": "video/mp4" });
  createReadStream(file, { start, end }).pipe(res);
});

route("POST", /^\/api\/projects\/([a-z0-9-]+)\/run$/, async (req, res, [id]) => {
  const body = await readJsonBody(req);
  const requested = body.action || "dry-pack";
  const action = requested === "storyboard" ? "storyboard-images" : requested; // v3 alias
  const ctx = projectContext(id);

  if (AUTH_REQUIRED_ACTIONS.has(action)) {
    const gate = evaluateAuthGate(await gflow.preflight());
    if (!gate.ok) {
      json(res, 409, blockedPayload(gate, action));
      return;
    }
  }

  if (action === "clips-hero" || action === "clips-all") {
    if (!ctx.state.storyboardApprovedAt) {
      json(res, 409, {
        error: "Storyboard chưa được duyệt — generate video lúc này là đốt credit mù.",
        code: "storyboard_not_approved",
        action,
        guidance: "Mở tab Storyboard: tạo ảnh still (0 credit video), soát nhãn/tay/địa hình, rồi bấm “Duyệt storyboard”.",
      });
      return;
    }
    const estimate = creditsForAction(action, ctx.plan);
    const guard = guardBudget(estimate, ctx.brief.budgetCredits ?? 0, { action });
    if (!guard.ok) {
      json(res, 409, { error: guard.message, code: guard.code, action, estimate: guard.estimate, budget: guard.budget, guidance: "Đặt budget trong tab Brief (mặc định 0 = chỉ prompt pack)." });
      return;
    }
    if (action === "clips-all" && ctx.handoff.steps.find((s) => s.id === "hero")?.status !== "done") {
      json(res, 409, {
        error: "Chưa có hero clip — batch lúc này sẽ đốt credit cho cả bộ khi prompt chưa được chứng minh.",
        code: "hero_first",
        action,
        guidance: "Chạy “Generate hero clip”, xem clip, rồi mới Batch.",
      });
      return;
    }
  }

  let job;
  if (action === "auth-login") job = jobCreate(id, action, ({ log }) => actionAuthLogin(ctx, log));
  else if (action === "create-flow-project") job = jobCreate(id, action, ({ log }) => actionCreateFlowProject(ctx, log));
  else if (action === "apply-brief") job = jobCreate(id, action, ({ log }) => applyInstructions(ctx, log));
  else if (action === "storyboard-images") job = jobCreate(id, action, ({ log }) => actionStoryboardImages(ctx, log, { force: Boolean(body.force) }));
  else if (action === "clips-hero") job = jobCreate(id, action, ({ log }) => actionClips(ctx, log, { only: "hero" }));
  else if (action === "clips-all") job = jobCreate(id, action, ({ log }) => actionClips(ctx, log, { only: "all" }));
  else if (action === "assemble") job = jobCreate(id, action, ({ log }) => actionAssemble(ctx, log));
  else if (action === "qc") job = jobCreate(id, action, ({ log }) => actionQc(ctx, log));
  else if (action === "dry-pack")
    job = jobCreate(id, action, async ({ log }) => {
      log("— dry run: prompt pack + Agent brief + gflow commands (0 credit, không gọi gflow).", "system");
      log(`flow-pack/prompt-pack.md · storyboard.txt · gflow-commands.sh · agent-brief.toml`, "system");
      log(`Credit estimate: ${ctx.plan.creditsEstimate} · budget ${ctx.brief.budgetCredits ?? 0} (${ctx.plan.budgetGuard?.code || "?"})`, "system");
    });
  else throw API(`action "${requested}" không có`, "unknown_action", 400);
  json(res, 201, {
    job: { id: job.id, action: job.action, state: job.state },
    ...(action === "clips-hero" || action === "clips-all"
      ? { credits: creditsForAction(action, ctx.plan), budget: ctx.brief.budgetCredits ?? 0 }
      : {}),
  });
});
route("GET", /^\/api\/jobs\/([0-9a-f-]+)$/, async (req, res, [id]) => {
  const job = jobs.get(id);
  if (!job) throw API("không thấy job", "no_job", 404);
  json(res, 200, { job });
});
route("GET", /^\/api\/jobs\/([0-9a-f-]+)\/stream$/, async (req, res, [id]) => {
  const job = jobs.get(id);
  if (!job) throw API("không thấy job", "no_job", 404);
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
  if (!streams.has(id)) streams.set(id, new Set());
  streams.get(id).add(res);
  res.write(`event: snapshot\ndata: ${JSON.stringify(job)}\n\n`);
  for (const e of job.logs.slice(-400)) res.write(`event: log\ndata: ${JSON.stringify(e)}\n\n`);
  if (job.state !== "running") res.write(`event: done\ndata: ${JSON.stringify({ id: job.id, state: job.state, error: job.error })}\n\n`);
  req.on("close", () => streams.get(id)?.delete(res));
});

/* ---------------------------------------------------------------- server */
const server = http.createServer(async (req, res) => {
  // Baseline security headers (áp cho mọi response, kể cả /login và 404)
  res.setHeader("Strict-Transport-Security", "max-age=15552000; includeSubDomains");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  try {
    if (await accessGate(req, res)) return;
    const url = new URL(req.url, "http://local");
    for (const r of routes) {
      if (r.method !== req.method) continue;
      const m = r.pattern.exec(url.pathname);
      if (!m) continue;
      await r.handler(req, res, m.slice(1).map(decodeURIComponent));
      return;
    }
    let rel = decodeURIComponent(url.pathname);
    if (rel === "/" || rel === "") rel = "/index.html";
    const file = path.join(WEB_DIR, path.normalize(rel).replace(/^[/\\]+/, ""));
    if (!file.startsWith(WEB_DIR + path.sep) || !existsSync(file)) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("not found");
      return;
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    createReadStream(file).pipe(res);
  } catch (err) {
    const status = err?.status || 500;
    if (!res.headersSent) json(res, status, { error: err?.message || String(err), code: err?.code || "error", ...(err?.guidance ? { guidance: err.guidance } : {}) });
  }
});

mkdirSync(FLOW_ROOT, { recursive: true });
const seeded = store.seedDemoProject();
server.listen(PORT, HOST, () => {
  console.log(`\n  ${APP_NAME} ${APP_VERSION} → http://${HOST}:${PORT}  (access: ${ACCESS_TOKEN ? "passcode on" : "open"})`);
  console.log(`  editor: ${EDITOR_URL}`);
  console.log(`  flow-projects: ${FLOW_ROOT}`);
  console.log(`  login (một lần): ${NEED_LOGIN_COMMAND}`);
  if (seeded) console.log(`  seeded demo project: ${seeded.id}`);
  console.log("");
});
