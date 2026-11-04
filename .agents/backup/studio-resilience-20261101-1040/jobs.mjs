// Job runner: executes pipeline steps in a project, streams logs over SSE.
// One job = one action (full pipeline or a single step). Only one job per project at a time.
import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { emitHouseActivity, deptForProject } from "./house-activity.mjs";

const MAX_LOG_LINES = 4000;

// --- Browser/render serialization + retry -------------------------------------
// hyperframes (snapshot/render/review-ui) mở Chrome riêng: chạy song song dễ chết GPU/lock
// (lỗi "exit code 1: node scripts/snapshot-scenes.mjs" ngẫu nhiên). Máy này chỉ 1 browser/render 1 lúc.
const BROWSERISH = /(snapshot-scenes|hyperframes|review-ui|\brender\b)/i;
const LOCK_PATH = path.join(process.env.TMPDIR || "/tmp", "sokinl-hyperframes.lock");
const LOCK_TIMEOUT_MS = 15 * 60 * 1000;
const LOCK_STALE_MS = 25 * 60 * 1000;

async function acquireBrowserLock() {
  const start = Date.now();
  for (;;) {
    try {
      const fd = fs.openSync(LOCK_PATH, "wx");
      try { fs.writeSync(fd, String(process.pid)); } catch {}
      return fd;
    } catch (err) {
      if (err.code !== "EEXIST") throw err;
      // Lock của tiến trình đã chết (server restart/kill giữa lúc snapshot) phải nhả ngay,
      // nếu không gate B treo tới LOCK_TIMEOUT_MS = 15 phút dù không có ai render.
      try {
        const pid = Number(fs.readFileSync(LOCK_PATH, "utf8").trim());
        let alive = false;
        if (Number.isInteger(pid) && pid > 0) {
          try { process.kill(pid, 0); alive = true; } catch (e) { alive = e.code === "EPERM"; }
        }
        if (!alive) { try { fs.unlinkSync(LOCK_PATH); } catch {} continue; }
      } catch {}
      try {
        const st = fs.statSync(LOCK_PATH);
        if (Date.now() - st.mtimeMs > LOCK_STALE_MS) { try { fs.unlinkSync(LOCK_PATH); } catch {} continue; }
      } catch {}
      if (Date.now() - start > LOCK_TIMEOUT_MS) throw new Error("timeout: chờ hyperframes lock quá lâu");
      await new Promise((r) => setTimeout(r, 700));
    }
  }
}

function releaseBrowserLock(fd) {
  try { fs.closeSync(fd); } catch {}
  try { fs.unlinkSync(LOCK_PATH); } catch {}
}


function throttleEmit(job, event, { force = false } = {}) {
  const now = Date.now();
  if (!force && job._lastEmit && now - job._lastEmit < 3000) {
    return;
  }
  job._lastEmit = now;
  emitHouseActivity(event);
}

/**
 * Kit voice dùng lock fail-closed (data/.generate-voiceover.lock) và không đòi được lock của tiến
 * trình đã chết: một job bị cancel/fail giữa lúc voice sẽ chặn mọi build sau đó. Trước mỗi bước,
 * nếu pid ghi trong lock không còn sống thì gỡ nó đi.
 */
function clearStaleVoiceLock(projectDir) {
  const lock = path.join(projectDir, "data", ".generate-voiceover.lock");
  try {
    const pid = Number(fs.readFileSync(lock, "utf8").split(":")[0]);
    let alive = false;
    if (Number.isInteger(pid) && pid > 0) {
      try { process.kill(pid, 0); alive = true; } catch (e) { alive = e.code === "EPERM"; }
    }
    if (!alive) { fs.unlinkSync(lock); return true; }
  } catch {}
  return false;
}

export class JobRunner {
  constructor({ env }) {
    this.baseEnv = env;
    this.jobs = new Map();
    this.streams = new Map(); // jobId -> Set(res)
    this.projectJobs = new Map(); // projectId -> jobId
    this.customHandlers = new Map();
  }

  registerCustom(name, fn) {
    this.customHandlers.set(name, fn);
  }

  get(id) {
    return this.jobs.get(id) || null;
  }

  forProject(projectId) {
    const id = this.projectJobs.get(projectId);
    return id ? this.jobs.get(id) || null : null;
  }

  publicJob(job, { logs = 0 } = {}) {
    if (!job) return null;
    return {
      id: job.id,
      projectId: job.projectId,
      action: job.action,
      state: job.state,
      startedAt: job.startedAt,
      endedAt: job.endedAt,
      error: job.error,
      currentStep: job.currentStep,
      steps: job.steps,
      logs: logs ? job.logs.slice(-logs) : undefined,
    };
  }

  create({ projectId, projectDir, action, steps, meta = null }) {
    const running = this.forProject(projectId);
    if (running && running.state === "running") {
      throw Object.assign(new Error(`project ${projectId} đang chạy job ${running.id} (${running.action}); chờ xong hoặc cancel`), { status: 409 });
    }
    const job = {
      id: randomUUID(),
      projectId,
      projectDir,
      action,
      state: "running",
      startedAt: new Date().toISOString(),
      endedAt: null,
      error: null,
      currentStep: null,
      steps: steps.map((s) => ({ id: s.id, label: s.label, state: "pending", startedAt: null, endedAt: null })),
      meta,
      logs: [],
      spec: steps,
      child: null,
      cancelled: false,
    };
    this.jobs.set(job.id, job);
    this.projectJobs.set(projectId, job.id);

    const pName = projectId || (projectDir ? path.basename(projectDir) : "unknown");
    const dept = deptForProject(projectDir);
    throttleEmit(job, {
      state: "working",
      task: `${pName} · ${action}`,
      phase: "khởi động",
      progress: 0,
      project: pName,
      dept,
    }, { force: true });

    this.run(job).catch(() => {});
    return job;
  }

  log(job, stream, line) {
    const entry = { t: Date.now(), stream, line };
    job.logs.push(entry);
    if (job.logs.length > MAX_LOG_LINES) job.logs.splice(0, job.logs.length - MAX_LOG_LINES);
    this.broadcast(job.id, "log", entry);
  }

  broadcast(jobId, event, data) {
    const clients = this.streams.get(jobId);
    if (!clients || !clients.size) return;
    const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const res of clients) {
      try {
        res.write(payload);
      } catch {
        clients.delete(res);
      }
    }
  }

  subscribe(jobId, res) {
    if (!this.streams.has(jobId)) this.streams.set(jobId, new Set());
    this.streams.get(jobId).add(res);
    const job = this.jobs.get(jobId);
    if (job) {
      res.write(`event: snapshot\ndata: ${JSON.stringify(this.publicJob(job))}\n\n`);
      for (const entry of job.logs.slice(-400)) res.write(`event: log\ndata: ${JSON.stringify(entry)}\n\n`);
      if (job.state !== "running") res.write(`event: done\ndata: ${JSON.stringify(this.publicJob(job))}\n\n`);
    }
    return () => this.streams.get(jobId)?.delete(res);
  }

  cancel(jobId) {
    const job = this.jobs.get(jobId);
    if (!job || job.state !== "running") return false;
    job.cancelled = true;
    this.log(job, "system", "… cancel requested, stopping the running process");
    if (job.child) {
      try {
        job.child.kill("SIGTERM");
      } catch {}
    }
    return true;
  }

  async run(job) {
    const ctx = {
      job,
      projectDir: job.projectDir,
      meta: job.meta,
      env: this.baseEnv,
      log: (line, stream = "out") => this.log(job, stream, line),
      cmd: (command) => this.runCmd(job, command),
      custom: (name) => {
        const fn = this.customHandlers.get(name);
        if (!fn) throw new Error(`no custom step "${name}"`);
        return fn({ ...ctx, stepId: name });
      },
    };
    const pName = job.projectId || (job.projectDir ? path.basename(job.projectDir) : "unknown");
    const dept = deptForProject(job.projectDir);
    try {
      for (let i = 0; i < job.spec.length; i++) {
        if (job.cancelled) throw new Error("cancelled");
        const spec = job.spec[i];
        const state = job.steps[i];
        job.currentStep = { id: spec.id, label: spec.label };
        if (clearStaleVoiceLock(job.projectDir)) this.log(job, "system", "… gỡ lock voice của tiến trình đã chết");
        state.state = "running";
        state.startedAt = new Date().toISOString();
        this.log(job, "system", `\n▶ ${spec.label}`);
        throttleEmit(job, {
          state: "working",
          task: `${pName} · ${job.action}`,
          phase: spec.label,
          progress: Math.round((i / Math.max(1, job.spec.length)) * 100),
          project: pName,
          dept,
        });
        // Caption budget before the timeline is built: a 30-character box cut sentences mid-clause
        // ("…phơi" | "thiếu nắng," / "…cho bàn" | "nhậu. Lưu video nhé.").
        if (spec.id === "timeline") {
          try {
            const { ensureCaptionProfile } = await import("./tools/timing-fixes.mjs");
            const cap = ensureCaptionProfile(job.projectDir);
            if (cap.changed) this.log(job, "system", `✓ Caption: ≤${cap.maxChars} ký tự/cụm, không để cụm cụt (noOrphan)`);
          } catch (err) {
            this.log(job, "system", `[captions] ${err.message}`);
          }
        }
        try {
          if (spec.cmd) await ctx.cmd(spec.cmd);
          else if (spec.custom) await ctx.custom(spec.custom);
        } catch (stepErr) {
          if (!spec.soft) throw stepErr;
          this.log(job, "err", `⚠ bước mềm "${spec.label}" lỗi, vẫn đi tiếp: ${String(stepErr.message || stepErr).slice(0, 200)}`);
          state.state = "warn";
        }

        // Audio-first sync hook: after voiceover is generated, sync real durations to timeline & storyboard
        if (spec.id === "voice" || spec.id === "align") {
          try {
            const { syncAudioDurations } = await import("./tools/preflight-sync-gate.mjs");
            const syncRes = syncAudioDurations(job.projectDir);
            if (syncRes.updatedTimeline || syncRes.updatedStoryboard) {
              this.log(job, "system", `✓ Audio-first Sync: Đã đồng bộ thời lượng âm thanh thực tế (${syncRes.totalAudioDuration}s) vào storyboard & timeline-config.json`);
            }
          } catch (err) {
            this.log(job, "system", `[AudioSync] Lưu ý đồng bộ âm thanh: ${err.message}`);
          }
        }

        // Dead-tail trim: the kit stretches the last scene to timeline-config.duration, so any padded
        // duration becomes seconds of silent, content-less video (17.0s rendered, voice ended 12.1s).
        if (spec.id === "timeline" && spec.cmd) {
          try {
            const { clampTimelineDuration, applyCaptionFix } = await import("./tools/timing-fixes.mjs");
            const trim = clampTimelineDuration(job.projectDir);
            if (trim.changed) {
              this.log(job, "system", `✓ Cắt đuôi: ${trim.from}s → ${trim.to}s (nội dung hết ở ${trim.contentEnd}s) — dựng lại timeline`);
              await ctx.cmd(spec.cmd);
            }
            // Bộ chia caption của kit (tầng đóng băng) chỉ biết maxWords/maxChars nên vẫn cắt giữa
            // cụm ("…giá chín" | "trăm sáu mươi nghìn"). Studio cắt lại theo câu + giữ nguyên cụm giá.
            const capFix = applyCaptionFix(job.projectDir);
            if (capFix.changed) this.log(job, "system", `✓ Caption: cắt lại theo câu, giữ nguyên cụm giá (${capFix.chunks} cụm)`);
          } catch (err) {
            this.log(job, "system", `[clamp] không cắt được đuôi: ${err.message}`);
          }
        }

        state.state = "done";
        state.endedAt = new Date().toISOString();
      }
      job.state = "done";
      let artifact = null;
      if (job.projectDir) {
        const candidates = [
          path.join(job.projectDir, "out", "master-9x16.mp4"),
          path.join(job.projectDir, "out", "master-16x9.mp4"),
          path.join(job.projectDir, "out", "master.mp4"),
        ];
        for (const c of candidates) {
          if (fs.existsSync(c)) {
            artifact = path.relative(process.cwd(), c);
            break;
          }
        }
      }
      throttleEmit(job, {
        state: "done",
        task: `${pName} · ${job.action}`,
        phase: "hoàn tất",
        progress: 100,
        project: pName,
        dept,
        artifact,
      }, { force: true });
    } catch (err) {
      job.state = job.cancelled ? "cancelled" : "failed";
      job.error = String(err?.message || err);
      const current = job.steps.find((s) => s.state === "running");
      if (current) {
        current.state = "failed";
        current.endedAt = new Date().toISOString();
      }
      this.log(job, "error", `✖ ${job.error}`);
      const errPhase = String(job.error || (job.cancelled ? "cancelled" : "failed")).slice(0, 120);
      throttleEmit(job, {
        state: job.cancelled ? "idle" : "failed",
        task: `${pName} · ${job.action}`,
        phase: errPhase,
        progress: 100,
        project: pName,
        dept,
      }, { force: true });
    } finally {
      job.endedAt = new Date().toISOString();
      job.currentStep = null;
      this.log(job, "system", `— job ${job.state} (${((Date.now() - Date.parse(job.startedAt)) / 1000).toFixed(1)}s)`);
      this.broadcast(job.id, "done", this.publicJob(job));
    }
  }

  runCmd(job, command) {
    const browserish = BROWSERISH.test(command);
    const attempts = browserish ? 2 : 1;
    return (async () => {
      for (let attempt = 1; attempt <= attempts; attempt++) {
        const lock = browserish ? await acquireBrowserLock() : null;
        try {
          // Workspace nằm trong iCloud: macOS evict file → magick/ffmpeg chết "Resource deadlock avoided".
          // Kéo lại file trước mỗi lần chụp/render (rẻ, ~1s) — hoặc nếu là lần thử lại.
          if (browserish) {
            try { spawnSync("brctl", ["download", "-r", job.projectDir], { timeout: 20000, stdio: "ignore" }); } catch {}
          }
          this.log(job, "system", `$ ${command}${attempt > 1 ? `   (thử lại lần ${attempt - 1})` : ""}`);
          await this.spawnOnce(job, command);
          return;
        } catch (err) {
          if (attempt >= attempts) {
            if (err.tail) for (const line of err.tail.split("\n").slice(-12)) this.log(job, "err", line);
            throw err;
          }
          this.log(job, "system", `↻ lỗi tạm thời (${err.exitCode ?? "?"}) — thử lại sau 3s (hyperframes/Chrome hay chết ngẫu nhiên)`);
          await new Promise((r) => setTimeout(r, 3000));
        } finally {
          if (lock) releaseBrowserLock(lock);
        }
      }
    })();
  }

  spawnOnce(job, command) {
    return new Promise((resolve, reject) => {
      const child = spawn("bash", ["-lc", command], {
        cwd: job.projectDir,
        env: this.baseEnv,
        stdio: ["ignore", "pipe", "pipe"],
      });
      job.child = child;
      const tail = [];
      const onLine = (stream) => (buf) => {
        const text = buf.toString();
        for (const line of text.split(/\r?\n/)) {
          if (!line.length) continue;
          this.log(job, stream, line);
          tail.push(line);
          if (tail.length > 60) tail.shift();
        }
      };
      child.stdout.on("data", onLine("out"));
      child.stderr.on("data", onLine("err"));
      child.on("error", (err) => reject(err));
      child.on("close", (code, signal) => {
        job.child = null;
        if (job.cancelled) return reject(new Error("cancelled"));
        if (code === 0) return resolve();
        const err = new Error(`exit code ${code}${signal ? ` (${signal})` : ""}: ${command}`);
        err.exitCode = code;
        err.tail = tail.join("\n");
        reject(err);
      });
    });
  }
}
