// Job runner: executes pipeline steps in a project, streams logs over SSE.
// One job = one action (full pipeline or a single step). Only one job per project at a time.
import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { emitHouseActivity, deptForProject } from "./house-activity.mjs";
import { Scheduler, classifyStep } from "./scheduler.mjs";
import { createJournal } from "./job-journal.mjs";
import { explainError } from "./error-map.mjs";
import { guard, ramFreeMB } from "./resource-guard.mjs";

const MAX_LOG_LINES = 4000;

// --- Browser/render serialization + retry -------------------------------------
// hyperframes (snapshot/render/review-ui) mở Chrome riêng: chạy song song dễ chết GPU/lock.
// BROWSERISH và các hàm acquireBrowserLock/releaseBrowserLock được giữ lại để agent render ngoài
// studio có thể dùng file lock làm lưới an toàn cross-process.
export const BROWSERISH = /(snapshot-scenes|hyperframes|review-ui|\brender\b)/i;
export const LOCK_PATH = path.join(process.env.TMPDIR || "/tmp", "sokinl-hyperframes.lock");
export const LOCK_TIMEOUT_MS = 15 * 60 * 1000;
export const LOCK_STALE_MS = 25 * 60 * 1000;

export async function acquireBrowserLock() {
  const start = Date.now();
  for (;;) {
    try {
      const fd = fs.openSync(LOCK_PATH, "wx");
      try { fs.writeSync(fd, String(process.pid)); } catch {}
      return fd;
    } catch (err) {
      if (err.code !== "EEXIST") throw err;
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

export function releaseBrowserLock(fd) {
  try { if (fd) fs.closeSync(fd); } catch {}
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
  if (!projectDir) return false;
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
  constructor(options = {}) {
    const baseEnv = options.env || process.env;
    this.baseEnv = baseEnv;
    this.options = options;

    this.maxJobsInMemory = options.maxJobsInMemory ?? 200;
    this.stepTimeoutMs = options.stepTimeoutMs ?? (Number(process.env.SOKINL_STEP_TIMEOUT_MIN || 20) * 60 * 1000);
    this.jobTimeoutMs = options.jobTimeoutMs ?? (Number(process.env.SOKINL_JOB_TIMEOUT_MIN || 40) * 60 * 1000);
    this.stuckTimeoutMs = options.stuckTimeoutMs ?? (Number(process.env.SOKINL_STUCK_TIMEOUT_MIN || 10) * 60 * 1000);
    this.gracePeriodMs = options.gracePeriodMs ?? 5000;
    this.dryRun = options.dryRun ?? (process.env.SOKINL_JOB_DRYRUN === "1");

    this.jobs = new Map();
    this.streams = new Map(); // jobId -> Set(res)
    this.projectJobs = new Map(); // projectId -> jobId
    this.customHandlers = new Map();

    // 1. Khởi tạo Journal lưu trữ trên đĩa (.studio/jobs dưới process.cwd())
    const journalDir = options.journalDir || path.join(process.cwd(), ".studio", "jobs");
    this.journal = options.journal || createJournal({ dir: journalDir });

    // 2. Khởi tạo Scheduler quản lý hàng đợi công bằng
    this.scheduler = options.scheduler || new Scheduler({
      maxHeavy: options.maxHeavy ?? Number(process.env.SOKINL_MAX_HEAVY || 2),
      maxLight: options.maxLight ?? Number(process.env.SOKINL_MAX_LIGHT || 3),
      clientRunning: options.clientRunning ?? Number(process.env.SOKINL_CLIENT_RUNNING || 2),
      clientQueued: options.clientQueued ?? Number(process.env.SOKINL_CLIENT_QUEUED || 3),
      queueMax: options.queueMax ?? Number(process.env.SOKINL_QUEUE_MAX || 40),
      ramFloorMB: options.ramFloorMB ?? Number(process.env.SOKINL_RAM_FLOOR_MB || 2500),
      // macOS: os.freemem() ~300 MB dù máy còn 5 GB ⇒ dùng ramFreeMB (đọc vm_stat) để khỏi khoá oan job nặng.
      freemem: options.freemem ?? (() => ramFreeMB() * 1024 * 1024),
    });

    // Lắng nghe sự kiện Scheduler để cập nhật trạng thái queue và broadcast
    this.scheduler.on("queued", (ev) => {
      const job = this.jobs.get(ev.jobId);
      if (job) {
        job.queue = {
          klass: ev.klass || ev.class,
          position: ev.position,
          etaSec: ev.etaSec,
          reason: ev.reason,
        };
        this.broadcast(job.id, "queue", job.queue);
        try { this.journal?.save(job); } catch {}

        const pName = job.projectId || (job.projectDir ? path.basename(job.projectDir) : "unknown");
        const dept = deptForProject(job.projectDir);
        throttleEmit(job, {
          state: "working",
          task: `${pName} · ${job.action}`,
          phase: `xếp hàng (${job.queue.klass})`,
          progress: 0,
          project: pName,
          dept,
        });
      }
    });

    this.scheduler.on("started", (ev) => {
      const job = this.jobs.get(ev.jobId);
      if (job) {
        job.queue = null;
        this.broadcast(job.id, "started", { id: job.id, jobId: job.id });
        try { this.journal?.save(job); } catch {}
      }
    });

    // 3. Khôi phục các job bị gián đoạn sau khi restart (recover)
    try {
      const recovered = this.journal?.recover() || [];
      for (const rec of recovered) {
        this.jobs.set(rec.id, rec);
        this.broadcast(rec.id, "done", this.publicJob(rec));
      }
    } catch {}
  }

  registerCustom(name, fn) {
    this.customHandlers.set(name, fn);
  }

  get(id) {
    let job = this.jobs.get(id);
    if (!job && this.journal) {
      const fromDisk = this.journal.get(id);
      if (fromDisk) {
        job = fromDisk;
        this.jobs.set(id, job);
      }
    }
    return job || null;
  }

  forProject(projectId) {
    const id = this.projectJobs.get(projectId);
    return id ? this.get(id) : null;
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
      errorCode: job.errorCode || null,
      currentStep: job.currentStep,
      steps: job.steps,
      logs: logs ? (job.logs ? job.logs.slice(-logs) : []) : undefined,
      queue: job.queue || null,
      explain: job.explain || null,
    };
  }

  create({ projectId, projectDir, action, steps, meta = null, skipStepIds = [] }) {
    const running = this.forProject(projectId);
    if (running && running.state === "running") {
      throw Object.assign(new Error(`project ${projectId} đang chạy job ${running.id} (${running.action}); chờ xong hoặc cancel`), { status: 409 });
    }

    const skipSet = new Set(Array.isArray(skipStepIds) ? skipStepIds : []);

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
      steps: steps.map((s) => {
        const isSkipped = skipSet.has(s.id);
        return {
          id: s.id,
          label: s.label,
          state: isSkipped ? "done" : "pending",
          skipped: isSkipped ? true : undefined,
          startedAt: null,
          endedAt: isSkipped ? new Date().toISOString() : null,
        };
      }),
      meta,
      logs: [],
      spec: steps,
      child: null,
      pgid: null,
      cancelled: false,
      queue: null,
      explain: null,
      lastLogAt: Date.now(),
    };

    this.jobs.set(job.id, job);
    this.projectJobs.set(projectId, job.id);

    // Không xoá job cũ khỏi RAM, giữ tối đa 200 job gần nhất (xoá cũ nhất)
    while (this.jobs.size > this.maxJobsInMemory) {
      const oldestId = this.jobs.keys().next().value;
      this.jobs.delete(oldestId);
    }

    try { this.journal?.save(job); } catch {}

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
    job.lastLogAt = Date.now();
    try {
      this.journal?.appendLog(job.id, line);
    } catch {}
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
      for (const entry of (job.logs ? job.logs.slice(-400) : [])) res.write(`event: log\ndata: ${JSON.stringify(entry)}\n\n`);
      if (job.queue) res.write(`event: queue\ndata: ${JSON.stringify(job.queue)}\n\n`);
      if (job.state !== "running") res.write(`event: done\ndata: ${JSON.stringify(this.publicJob(job))}\n\n`);
    }
    return () => this.streams.get(jobId)?.delete(res);
  }

  killTree(job) {
    const pgid = job.pgid;
    if (!pgid || typeof pgid !== "number") return;
    try {
      process.kill(-pgid, "SIGTERM");
    } catch (err) {
      if (err.code === "ESRCH") return;
    }
    const timer = setTimeout(() => {
      try {
        process.kill(-pgid, "SIGKILL");
      } catch {}
    }, this.gracePeriodMs);
    if (timer.unref) timer.unref();
  }

  cancel(jobId) {
    const job = this.jobs.get(jobId);
    if (!job || (job.state !== "running" && job.state !== "queued")) return false;
    job.cancelled = true;
    this.log(job, "system", "… cancel requested, stopping the running process");

    // Huỷ job đang chờ slot trong scheduler
    const wasWaiting = this.scheduler?.cancelWaiting(jobId);
    if (wasWaiting) {
      job.queue = null;
      return true;
    }

    // Huỷ cả nhóm tiến trình nếu đang chạy
    if (job.pgid) {
      this.killTree(job);
    } else if (job.child) {
      try { job.child.kill("SIGTERM"); } catch {}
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
      custom: async (name) => {
        // Dry-run (load test): không chạy handler thật (gate/QC cần file thật sẽ đỏ oan).
        if (this.dryRun) {
          ctx.log(`[dry-run] bỏ qua custom step "${name}"`);
          await new Promise((r) => setTimeout(r, 200));
          return;
        }
        const fn = this.customHandlers.get(name);
        if (!fn) throw new Error(`no custom step "${name}"`);
        return fn({ ...ctx, stepId: name });
      },
    };

    const pName = job.projectId || (job.projectDir ? path.basename(job.projectDir) : "unknown");
    const dept = deptForProject(job.projectDir);

    const jobTimeoutMs = job.meta?.jobTimeoutMs ?? this.jobTimeoutMs;
    const stepTimeoutMs = job.meta?.stepTimeoutMs ?? this.stepTimeoutMs;
    const stuckTimeoutMs = job.meta?.stuckTimeoutMs ?? this.stuckTimeoutMs;

    let jobTimer = setTimeout(() => {
      const err = Object.assign(new Error("job timeout: quá thời gian cho phép của cả job"), { code: "timeout" });
      job.currentStepError = err;
      this.log(job, "error", "✖ Job timeout: quá thời gian cho phép");
      this.scheduler?.cancelWaiting(job.id);
      this.killTree(job);
    }, jobTimeoutMs);
    if (jobTimer.unref) jobTimer.unref();

    try {
      for (let i = 0; i < job.spec.length; i++) {
        if (job.cancelled) {
          throw Object.assign(new Error("cancelled"), { code: "cancelled" });
        }
        const spec = job.spec[i];
        const state = job.steps[i];

        // Resume: bỏ qua các step đã done từ trước
        if (state.state === "done" && state.skipped) {
          this.log(job, "system", `⏭ bỏ qua bước đã xong: ${spec.label}`);
          continue;
        }

        const klass = classifyStep(spec);
        const clientId = job.meta?.clientId || "local";

        let slot = null;
        let stepTimer = null;
        let stuckInterval = null;

        try {
          // Xếp hàng qua scheduler
          slot = await this.scheduler.acquire({
            jobId: job.id,
            clientId,
            klass,
            meta: { step: spec, job },
          });

          if (job.cancelled) {
            throw Object.assign(new Error("cancelled"), { code: "cancelled" });
          }

          job.currentStep = { id: spec.id, label: spec.label };
          if (clearStaleVoiceLock(job.projectDir)) {
            this.log(job, "system", "… gỡ lock voice của tiến trình đã chết");
          }

          state.state = "running";
          state.startedAt = new Date().toISOString();
          try { this.journal?.save(job); } catch {}

          this.log(job, "system", `\n▶ ${spec.label}`);
          throttleEmit(job, {
            state: "working",
            task: `${pName} · ${job.action}`,
            phase: spec.label,
            progress: Math.round((i / Math.max(1, job.spec.length)) * 100),
            project: pName,
            dept,
          });

          // Watchdog: step timeout
          stepTimer = setTimeout(() => {
            const err = Object.assign(new Error(`step timeout: bước "${spec.label}" quá thời gian cho phép`), { code: "timeout" });
            job.currentStepError = err;
            this.log(job, "error", `✖ Step timeout: bước "${spec.label}" quá hạn (${Math.round(stepTimeoutMs / 1000)}s)`);
            this.killTree(job);
          }, stepTimeoutMs);
          if (stepTimer.unref) stepTimer.unref();

          // Watchdog: stuck (không có log mới)
          stuckInterval = setInterval(() => {
            const last = job.lastLogAt || Date.now();
            if (Date.now() - last > stuckTimeoutMs) {
              const err = Object.assign(new Error("stuck: không có log mới quá thời gian cho phép"), { code: "stuck" });
              job.currentStepError = err;
              this.log(job, "error", `✖ Stuck: không có log mới > ${Math.round(stuckTimeoutMs / 1000)}s`);
              this.killTree(job);
            }
          }, Math.min(stuckTimeoutMs, 1000));
          if (stuckInterval.unref) stuckInterval.unref();

          // Caption profile hook
          if (spec.id === "timeline" && job.projectDir) {
            try {
              const { ensureCaptionProfile } = await import("./tools/timing-fixes.mjs");
              const cap = ensureCaptionProfile(job.projectDir);
              if (cap.changed) this.log(job, "system", `✓ Caption: ≤${cap.maxChars} ký tự/cụm, không để cụm cụt (noOrphan)`);
            } catch (err) {
              this.log(job, "system", `[captions] ${err.message}`);
            }
          }

          // Thực thi bước (dry-run: chạy sleep 2 thay cho spec.cmd)
          const isDryRun = process.env.SOKINL_JOB_DRYRUN === "1" || Boolean(this.dryRun) || Boolean(job.meta?.dryRun);
          const dryRunCmd = process.env.SOKINL_JOB_DRYRUN_CMD || "sleep 2";
          try {
            if (isDryRun && spec.cmd) {
              await ctx.cmd(dryRunCmd);
            } else if (spec.cmd) {
              await ctx.cmd(spec.cmd);
            } else if (spec.custom) {
              await ctx.custom(spec.custom);
            }
          } catch (stepErr) {
            if (spec.soft && !stepErr.code && !job.cancelled) {
              this.log(job, "err", `⚠ bước mềm "${spec.label}" lỗi, vẫn đi tiếp: ${String(stepErr.message || stepErr).slice(0, 200)}`);
              state.state = "warn";
            } else {
              throw stepErr;
            }
          }

          // Audio-first sync hook
          if ((spec.id === "voice" || spec.id === "align") && job.projectDir) {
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

          // Dead-tail trim hook
          if (spec.id === "timeline" && spec.cmd && job.projectDir) {
            try {
              const { clampTimelineDuration, applyCaptionFix } = await import("./tools/timing-fixes.mjs");
              const trim = clampTimelineDuration(job.projectDir);
              if (trim.changed) {
                this.log(job, "system", `✓ Cắt đuôi: ${trim.from}s → ${trim.to}s (nội dung hết ở ${trim.contentEnd}s) — dựng lại timeline`);
                const trimCmd = isDryRun ? dryRunCmd : spec.cmd;
                await ctx.cmd(trimCmd);
              }
              const capFix = applyCaptionFix(job.projectDir);
              if (capFix.changed) this.log(job, "system", `✓ Caption: cắt lại theo câu, giữ nguyên cụm giá (${capFix.chunks} cụm)`);
            } catch (err) {
              this.log(job, "system", `[clamp] không cắt được đuôi: ${err.message}`);
            }
          }

          // [FIX 2026-11-05]: giữ trạng thái "warn" của bước mềm đã lỗi, không ghi đè thành "done"
          // (trước đây gate/aiReview lỗi vẫn hiện ✓ trên UI, người dùng tưởng video đã được duyệt).
          if (state.state !== "warn") state.state = "done";
          state.endedAt = new Date().toISOString();
          try { this.journal?.save(job); } catch {}
        } finally {
          if (stepTimer) clearTimeout(stepTimer);
          if (stuckInterval) clearInterval(stuckInterval);
          if (slot) {
            slot.release();
            slot = null;
          }
        }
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
      try { this.journal?.save(job); } catch {}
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
      const isCancelled = job.cancelled || err?.code === "cancelled" || err?.message === "cancelled";
      job.state = isCancelled ? "cancelled" : "failed";
      const errCode = isCancelled ? "cancelled" : (err?.code || "failed");
      const errMsg = String(err?.message || err);

      // UI cũ gọi job.error.slice(...) và toast(job.error) ⇒ phải là STRING.
      // Mã lỗi máy đọc nằm ở job.errorCode; bản dịch tiếng Việt nằm ở job.explain.
      job.error = errMsg;
      job.errorCode = errCode;

      const current = job.steps.find((s) => s.state === "running");
      if (current) {
        current.state = "failed";
        current.error = errMsg;
        current.errorCode = errCode;
        current.endedAt = new Date().toISOString();
      }

      this.log(job, "error", `✖ ${errMsg}`);
      const logTail = job.logs.slice(-20).map((l) => (typeof l === "string" ? l : l.line));
      job.explain = explainError(`${errMsg}\n${logTail.join("\n")}`, {
        logTail,
        projectDir: job.projectDir,
        error: { code: errCode, message: errMsg },
      });

      try { this.journal?.save(job); } catch {}

      const errPhase = String(errMsg || job.state).slice(0, 120);
      throttleEmit(job, {
        state: isCancelled ? "idle" : "failed",
        task: `${pName} · ${job.action}`,
        phase: errPhase,
        progress: 100,
        project: pName,
        dept,
      }, { force: true });
    } finally {
      clearTimeout(jobTimer);
      job.queue = null;
      job.endedAt = new Date().toISOString();
      job.currentStep = null;
      try { this.journal?.save(job); } catch {}
      this.log(job, "system", `— job ${job.state} (${((Date.now() - Date.parse(job.startedAt)) / 1000).toFixed(1)}s)`);
      this.broadcast(job.id, "done", this.publicJob(job));
    }
  }

  runCmd(job, command) {
    const browserish = BROWSERISH.test(command);
    const attempts = browserish ? 2 : 1;
    return (async () => {
      for (let attempt = 1; attempt <= attempts; attempt++) {
        try {
          if (browserish && job.projectDir) {
            try { spawnSync("brctl", ["download", "-r", job.projectDir], { timeout: 20000, stdio: "ignore" }); } catch {}
          }
          this.log(job, "system", `$ ${command}${attempt > 1 ? `   (thử lại lần ${attempt - 1})` : ""}`);
          await this.spawnOnce(job, command);
          return;
        } catch (err) {
          if (attempt >= attempts || job.cancelled || err.code === "timeout" || err.code === "stuck") {
            if (err.tail) for (const line of err.tail.split("\n").slice(-12)) this.log(job, "err", line);
            throw err;
          }
          this.log(job, "system", `↻ lỗi tạm thời (${err.exitCode ?? "?"}) — thử lại sau 3s (hyperframes/Chrome hay chết ngẫu nhiên)`);
          await new Promise((r) => setTimeout(r, 3000));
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
        detached: true,
      });
      job.child = child;
      job.pgid = child.pid;
      try { this.journal?.save(job); } catch {}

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
        if (job.cancelled) {
          return reject(Object.assign(new Error("cancelled"), { code: "cancelled" }));
        }
        if (job.currentStepError) {
          const err = job.currentStepError;
          job.currentStepError = null;
          return reject(err);
        }
        if (code === 0) return resolve();
        const err = new Error(`exit code ${code}${signal ? ` (${signal})` : ""}: ${command}`);
        err.exitCode = code;
        err.tail = tail.join("\n");
        reject(err);
      });
    });
  }
}
