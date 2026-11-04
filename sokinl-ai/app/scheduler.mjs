// Module scheduler.mjs: Hàng đợi công bằng + ngân sách tài nguyên cho Sokinl Studio.
// Tuân thủ thiết kế STUDIO-RESILIENCE-2026-11-01 (§2, §3, §4, §7).
import { EventEmitter } from "node:events";
import os from "node:os";

// Định nghĩa các bước nặng tài nguyên (GPU/Chrome/render)
const HEAVY_STEP_IDS = new Set(["snapshots", "gateB", "render", "deliver", "review-ui"]);
const BROWSERISH_CMD_REGEX = /(snapshot-scenes|hyperframes|review-ui|\brender\b)/i;

/**
 * Phân lớp bước thực thi: "heavy" hoặc "light".
 * Ưu tiên kiểm tra step.id trước, sau đó khớp regex trên step.cmd.
 * @param {object} step - Thông tin bước pipeline ({ id, cmd, ... })
 * @returns {"heavy" | "light"}
 */
export function classifyStep(step) {
  if (!step || typeof step !== "object") return "light";
  if (step.id && HEAVY_STEP_IDS.has(String(step.id))) {
    return "heavy";
  }
  if (step.cmd && BROWSERISH_CMD_REGEX.test(String(step.cmd))) {
    return "heavy";
  }
  return "light";
}

/**
 * Tạo đối tượng Error có gắn mã lỗi và thuộc tính bổ sung.
 */
function createError(code, message, extra = {}) {
  const err = new Error(message || code);
  err.code = code;
  Object.assign(err, extra);
  return err;
}

/**
 * Quản lý hàng đợi công bằng (fair queue) với giới hạn concurrency theo phân lớp
 * và cơ chế xoay vòng theo client (round-robin).
 */
export class Scheduler extends EventEmitter {
  constructor(options = {}) {
    super();

    this.maxHeavy = options.maxHeavy ?? 2;
    this.maxLight = options.maxLight ?? 3;
    this.clientRunning = options.clientRunning ?? 2;
    this.clientQueued = options.clientQueued ?? 3;
    this.queueMax = options.queueMax ?? 40;
    this.ramFloorMB = options.ramFloorMB ?? 2500;
    this.now = options.now ?? Date.now;
    this.freemem = options.freemem ?? os.freemem;

    this._ramRetryIntervalMs = options.ramRetryIntervalMs ?? 15000;
    this._ramMaxWaitMs = options.ramMaxWaitMs ?? (30 * 60 * 1000);
    this._clearTimeout = options.clearTimeoutFn || clearTimeout;
    this._scheduleTimer = options.setTimeoutFn || setTimeout;

    // Ước lượng EWMA theo lớp (heavy: 150s, light: 40s, alpha: 0.3)
    this._ewmaAlpha = options.alpha ?? 0.3;
    this._ewma = {
      heavy: options.initialEwmaHeavy ?? 150,
      light: options.initialEwmaLight ?? 40,
    };

    // Hàng đợi và danh sách job đang chạy
    this._queues = {
      heavy: [],
      light: [],
    };
    this._running = {
      heavy: [],
      light: [],
    };

    // Theo dõi client vừa được phục vụ cho vòng xoay round-robin
    this._lastServedClient = {
      heavy: null,
      light: null,
    };
    this.lastServedClient = null;

    // Timer thử lại khi thiếu RAM
    this._ramTimer = null;
  }

  /**
   * Tính số job đang chờ của 1 client.
   */
  _countClientQueued(clientId) {
    let count = 0;
    for (const j of this._queues.heavy) {
      if (j.clientId === clientId) count++;
    }
    for (const j of this._queues.light) {
      if (j.clientId === clientId) count++;
    }
    return count;
  }

  /**
   * Tính số job đang chạy của 1 client.
   */
  _countClientRunning(clientId) {
    let count = 0;
    for (const j of this._running.heavy) {
      if (j.clientId === clientId) count++;
    }
    for (const j of this._running.light) {
      if (j.clientId === clientId) count++;
    }
    return count;
  }

  /**
   * Tính ETA theo công thức: Math.ceil((position + 1) / maxForClass) * ewmaSec.
   */
  _calcEta(klass, position) {
    if (position < 0) return 0;
    const maxForClass = klass === "heavy" ? this.maxHeavy : this.maxLight;
    const ewmaSec = this._ewma[klass] || (klass === "heavy" ? 150 : 40);
    return Math.max(0, Math.round(Math.ceil((position + 1) / maxForClass) * ewmaSec));
  }

  /**
   * Cập nhật EWMA sau khi một slot hoàn thành.
   */
  _updateEwma(klass, durationSec) {
    const current = this._ewma[klass] ?? (klass === "heavy" ? 150 : 40);
    this._ewma[klass] = (1 - this._ewmaAlpha) * current + this._ewmaAlpha * durationSec;
  }

  /**
   * Kiểm tra điều kiện đủ để một job được nhận slot.
   */
  _isJobEligible(job) {
    // Giới hạn số lượng job chạy đồng thời của mỗi client
    if (this._countClientRunning(job.clientId) >= this.clientRunning) {
      return false;
    }
    // Đối với job heavy: kiểm tra RAM tối thiểu
    if (job.klass === "heavy") {
      const memMB = this.freemem() / (1024 * 1024);
      if (memMB < this.ramFloorMB) {
        job.reason = "low_ram";
        if (!job.lowRamSince) {
          job.lowRamSince = this.now();
        }
        return false;
      }
    }
    return true;
  }

  /**
   * Thiết lập hẹn giờ thử lại khi có job bị hoãn do thiếu RAM.
   */
  _ensureRamTimer() {
    if (this._ramTimer) return;
    this._ramTimer = this._scheduleTimer(() => {
      this._onRamRetry();
    }, this._ramRetryIntervalMs);
    if (this._ramTimer && typeof this._ramTimer.unref === "function") {
      this._ramTimer.unref();
    }
  }

  /**
   * Dọn dẹp timer RAM.
   */
  _clearRamTimer() {
    if (this._ramTimer) {
      this._clearTimeout(this._ramTimer);
      this._ramTimer = null;
    }
  }

  /**
   * Xử lý định kỳ kiểm tra RAM và gỡ bỏ job chờ quá hạn 30 phút.
   */
  _onRamRetry() {
    this._ramTimer = null;
    const currentTime = this.now();

    for (const k of ["heavy", "light"]) {
      const remaining = [];
      for (const job of this._queues[k]) {
        if (job.lowRamSince && (currentTime - job.lowRamSince > this._ramMaxWaitMs)) {
          const err = createError("low_ram", "Chờ RAM quá 30 phút", { code: "low_ram" });
          job.reject(err);
          this.emit("finished", {
            jobId: job.jobId,
            clientId: job.clientId,
            klass: job.klass,
            class: job.klass,
            position: 0,
            etaSec: 0,
            reason: "low_ram",
          });
        } else {
          remaining.push(job);
        }
      }
      this._queues[k] = remaining;
    }

    this._dispatch();
  }

  /**
   * Bộ điều phối chính: cấp slot cho các job đủ điều kiện theo vòng xoay round-robin.
   */
  _dispatch() {
    let hasLowRamWaiting = false;

    for (const k of ["heavy", "light"]) {
      const maxForClass = k === "heavy" ? this.maxHeavy : this.maxLight;

      while (this._running[k].length < maxForClass && this._queues[k].length > 0) {
        // Lọc danh sách job đủ điều kiện
        const eligibleJobs = this._queues[k].filter(j => this._isJobEligible(j));

        if (eligibleJobs.length === 0) {
          // Kiểm tra xem có job heavy nào đang kẹt vì RAM không
          if (k === "heavy") {
            const memMB = this.freemem() / (1024 * 1024);
            if (memMB < this.ramFloorMB && this._queues.heavy.length > 0) {
              hasLowRamWaiting = true;
            }
          }
          break;
        }

        // Lấy danh sách client có job đủ điều kiện
        const eligibleClients = [];
        for (const j of eligibleJobs) {
          if (!eligibleClients.includes(j.clientId)) {
            eligibleClients.push(j.clientId);
          }
        }

        // Chọn client theo cơ chế xoay vòng round-robin từ lastServedClient
        let chosenClient = eligibleClients[0];
        const lastClient = this._lastServedClient[k];
        if (lastClient && eligibleClients.includes(lastClient)) {
          const lastIdx = eligibleClients.indexOf(lastClient);
          chosenClient = eligibleClients[(lastIdx + 1) % eligibleClients.length];
        }

        // Lấy job đầu tiên của client được chọn
        const jobIndex = this._queues[k].findIndex(j => j.clientId === chosenClient && this._isJobEligible(j));
        if (jobIndex === -1) break;

        const [job] = this._queues[k].splice(jobIndex, 1);
        job.startedAt = this.now();
        job.reason = null;
        job.lowRamSince = null;

        this._running[k].push(job);
        this._lastServedClient[k] = chosenClient;
        this.lastServedClient = chosenClient;

        let released = false;
        const slot = {
          jobId: job.jobId,
          clientId: job.clientId,
          klass: job.klass,
          class: job.klass,
          startedAt: job.startedAt,
          release: () => {
            if (released) return;
            released = true;
            this.release(slot);
          },
        };

        this.emit("started", {
          jobId: job.jobId,
          clientId: job.clientId,
          klass: job.klass,
          class: job.klass,
          position: 0,
          etaSec: 0,
          reason: null,
        });

        job.resolve(slot);
      }
    }

    if (hasLowRamWaiting) {
      this._ensureRamTimer();
    } else {
      // Nếu không còn job nào chờ RAM, kiểm tra dọn timer
      const anyLowRam = this._queues.heavy.some(j => j.reason === "low_ram");
      if (!anyLowRam) {
        this._clearRamTimer();
      }
    }
  }

  /**
   * Xin cấp slot thực thi cho một job.
   * @param {object} params - { jobId, clientId, klass, meta }
   * @returns {Promise<object>} slot
   */
  acquire(params = {}) {
    const jobId = params.jobId || params.id;
    if (!jobId) {
      return Promise.reject(createError("invalid_params", "jobId là bắt buộc"));
    }

    const clientId = params.clientId || "default";

    // Xác định phân lớp bước
    let klass = params.klass || params.class;
    if (!klass && params.meta?.step) {
      klass = classifyStep(params.meta.step);
    }
    if (!klass && params.step) {
      klass = classifyStep(params.step);
    }
    klass = (klass || "heavy").toLowerCase();
    if (klass !== "heavy" && klass !== "light") {
      klass = "heavy";
    }

    // Kiểm tra giới hạn tổng hàng đợi (queueMax)
    const totalQueued = this._queues.heavy.length + this._queues.light.length;
    if (totalQueued >= this.queueMax) {
      const err = createError("queue_full", "Hàng đợi đã đầy", { retryAfterSec: 60 });
      return Promise.reject(err);
    }

    // Kiểm tra giới hạn số job chờ của một client (clientQueued)
    const clientQueuedCount = this._countClientQueued(clientId);
    if (clientQueuedCount >= this.clientQueued) {
      const err = createError("client_busy", "Client đã đạt giới hạn hàng đợi", { retryAfterSec: 30 });
      return Promise.reject(err);
    }

    const job = {
      jobId,
      clientId,
      klass,
      class: klass,
      meta: params.meta || {},
      queuedAt: this.now(),
      startedAt: null,
      reason: null,
      lowRamSince: null,
      resolve: null,
      reject: null,
    };

    // Kiểm tra trạng thái RAM ban đầu cho heavy job
    if (klass === "heavy") {
      const memMB = this.freemem() / (1024 * 1024);
      if (memMB < this.ramFloorMB) {
        job.reason = "low_ram";
        job.lowRamSince = this.now();
      }
    }

    this._queues[klass].push(job);
    const position = this._queues[klass].length - 1;
    const etaSec = this._calcEta(klass, position);

    this.emit("queued", {
      jobId,
      clientId,
      klass,
      class: klass,
      position,
      etaSec,
      reason: job.reason,
    });

    return new Promise((resolve, reject) => {
      job.resolve = resolve;
      job.reject = reject;
      // Kích hoạt phân phối slot đồng bộ
      this._dispatch();
    });
  }

  /**
   * Giải phóng slot đã thực thi xong và cấp slot cho job kế tiếp (đồng bộ).
   * @param {object} slot
   */
  release(slot) {
    if (!slot || !slot.jobId) return;
    const klass = slot.klass || slot.class;
    if (!klass || !this._running[klass]) return;

    const idx = this._running[klass].findIndex(j => j.jobId === slot.jobId);
    if (idx === -1) return;

    const [job] = this._running[klass].splice(idx, 1);
    const startedAt = slot.startedAt || job.startedAt || this.now();
    const durationSec = Math.max(1, (this.now() - startedAt) / 1000);

    // Cập nhật giá trị trung bình EWMA
    this._updateEwma(klass, durationSec);

    this.emit("finished", {
      jobId: slot.jobId,
      clientId: slot.clientId,
      klass,
      class: klass,
      position: 0,
      etaSec: 0,
      reason: null,
    });

    // Cấp slot cho job tiếp theo đồng bộ
    this._dispatch();
  }

  /**
   * Huỷ một job đang chờ trong hàng đợi.
   * @param {string} jobId
   * @returns {boolean}
   */
  cancelWaiting(jobId) {
    for (const k of ["heavy", "light"]) {
      const idx = this._queues[k].findIndex(j => j.jobId === jobId);
      if (idx !== -1) {
        const [job] = this._queues[k].splice(idx, 1);
        const err = createError("cancelled", "Job đã bị huỷ khi đang chờ", { code: "cancelled" });
        job.reject(err);

        this.emit("finished", {
          jobId: job.jobId,
          clientId: job.clientId,
          klass: job.klass,
          class: job.klass,
          position: 0,
          etaSec: 0,
          reason: "cancelled",
        });

        this._dispatch();
        return true;
      }
    }
    return false;
  }

  /**
   * Huỷ một job đang chạy và giải phóng slot ngay lập tức.
   * @param {string} jobId
   * @returns {boolean}
   */
  cancelRunning(jobId) {
    for (const k of ["heavy", "light"]) {
      const idx = this._running[k].findIndex(j => j.jobId === jobId);
      if (idx !== -1) {
        const [job] = this._running[k].splice(idx, 1);
        this.emit("finished", {
          jobId: job.jobId,
          clientId: job.clientId,
          klass: job.klass,
          class: job.klass,
          position: 0,
          etaSec: 0,
          reason: "cancelled",
        });

        this._dispatch();
        return true;
      }
    }
    return false;
  }

  /**
   * Huỷ job ở bất kỳ trạng thái nào (chờ hoặc đang chạy).
   * @param {string} jobId
   * @returns {boolean}
   */
  cancel(jobId) {
    return this.cancelWaiting(jobId) || this.cancelRunning(jobId);
  }

  /**
   * Xem trạng thái hiện tại của một job trong scheduler.
   * @param {string} jobId
   * @returns {object|null}
   */
  status(jobId) {
    // Kiểm tra xem job có đang chạy không
    for (const k of ["heavy", "light"]) {
      const runningJob = this._running[k].find(j => j.jobId === jobId);
      if (runningJob) {
        return {
          klass: runningJob.klass,
          class: runningJob.klass,
          position: 0,
          etaSec: 0,
          running: true,
          reason: null,
        };
      }
    }

    // Kiểm tra trong hàng đợi
    for (const k of ["heavy", "light"]) {
      const idx = this._queues[k].findIndex(j => j.jobId === jobId);
      if (idx !== -1) {
        const job = this._queues[k][idx];
        const position = idx;
        const etaSec = this._calcEta(k, position);
        let reason = job.reason || null;
        if (k === "heavy" && (this.freemem() / (1024 * 1024) < this.ramFloorMB)) {
          reason = "low_ram";
        }
        return {
          klass: job.klass,
          class: job.klass,
          position,
          etaSec,
          running: false,
          reason,
        };
      }
    }

    return null;
  }

  /**
   * Dự đoán thời gian hoàn thành (ETA) dựa trên vị trí và phân lớp.
   * @param {object} query - { klass, position }
   * @returns {number} etaSec
   */
  estimate(query = {}) {
    const k = (query.klass || query.class || "heavy").toLowerCase();
    const pos = query.position ?? 0;
    return this._calcEta(k, pos);
  }

  /**
   * Chụp ảnh nhanh trạng thái scheduler theo định dạng chuẩn §7.
   * @returns {object}
   */
  snapshot() {
    const buildClassSnapshot = (k) => {
      const running = this._running[k].map(j => ({
        jobId: j.jobId,
        clientId: j.clientId,
        projectId: j.meta?.projectId || null,
        klass: j.klass,
        class: j.klass,
        startedAt: j.startedAt,
      }));

      const queued = this._queues[k].map((j, idx) => ({
        jobId: j.jobId,
        clientId: j.clientId,
        projectId: j.meta?.projectId || null,
        klass: j.klass,
        class: j.klass,
        position: idx,
        etaSec: this._calcEta(k, idx),
        reason: (k === "heavy" && (this.freemem() / (1024 * 1024) < this.ramFloorMB)) ? "low_ram" : (j.reason || null),
      }));

      return { running, queued };
    };

    const freememMB = Math.round(this.freemem() / (1024 * 1024));

    return {
      budget: {
        heavy: this.maxHeavy,
        light: this.maxLight,
      },
      heavy: buildClassSnapshot("heavy"),
      light: buildClassSnapshot("light"),
      freememMB,
      diskFreeMB: null,
      now: this.now(),
    };
  }

  /**
   * Dọn dẹp tài nguyên và huỷ timer.
   */
  destroy() {
    this._clearRamTimer();
    this.removeAllListeners();
  }
}
