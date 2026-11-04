// job-journal.mjs: Ghi nhận và quản lý trạng thái các job ra đĩa, khôi phục sau sự cố khởi động lại.
// Thuần Node.js (ESM), chỉ dùng node:fs và node:path.

import fs from "node:fs";
import path from "node:path";

/**
 * Danh sách các trường được phép lưu trữ trong tệp JSON của job.
 * Không lưu trữ trường logs[] (log được ghi riêng vào file .log).
 */
const ALLOWED_FIELDS = new Set([
  "id",
  "projectId",
  "action",
  "state",
  "error",
  "step",
  "steps",
  "startedAt",
  "endedAt",
  "pgid",
  "meta",
  "queue",
  "note",
]);

/**
 * Khởi tạo bộ ghi nhật ký job (Job Journal).
 * @param {object} [options={}]
 * @param {string} [options.dir=".studio/jobs"] - Thư mục lưu trữ nhật ký job
 * @returns {object} Bộ điều khiển journal với các phương thức save, get, list, appendLog, recover, prune
 */
export function createJournal({ dir = ".studio/jobs" } = {}) {
  // Đảm bảo thư mục lưu trữ luôn tồn tại
  function ensureDir() {
    try {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    } catch {}
  }

  /**
   * Lưu job ra đĩa một cách nguyên tử (atomic: ghi file .<id>.json.tmp rồi đổi tên sang <id>.json).
   * Lọc chỉ giữ các trường cho phép, loại bỏ logs[] và các trường dư thừa.
   * @param {object} job
   * @returns {object} Job đã được làm sạch và lưu
   */
  function save(job) {
    if (!job || !job.id) {
      throw new Error("Job id is required to save");
    }

    ensureDir();

    const cleanJob = {};
    for (const key of Object.keys(job)) {
      if (ALLOWED_FIELDS.has(key)) {
        cleanJob[key] = job[key];
      }
    }

    // Chuẩn hoá currentStep thành step nếu thiếu step
    if (cleanJob.step === undefined && job.currentStep !== undefined) {
      cleanJob.step = job.currentStep;
    }

    // Chuẩn hoá steps: chỉ giữ id, label, state
    if (Array.isArray(cleanJob.steps)) {
      cleanJob.steps = cleanJob.steps.map((s) => ({
        id: s.id,
        label: s.label,
        state: s.state,
      }));
    }

    // Đảm bảo note nếu có thì đồng bộ vào meta
    if (cleanJob.note) {
      cleanJob.meta = typeof cleanJob.meta === "object" && cleanJob.meta !== null ? { ...cleanJob.meta } : {};
      cleanJob.meta.note = cleanJob.note;
    }

    const finalPath = path.join(dir, `${job.id}.json`);
    const tmpPath = path.join(dir, `.${job.id}.json.tmp`);

    const serialized = JSON.stringify(cleanJob, null, 2);
    fs.writeFileSync(tmpPath, serialized, "utf8");
    fs.renameSync(tmpPath, finalPath);

    return cleanJob;
  }

  /**
   * Đọc thông tin job theo id. Bỏ qua và trả về null nếu file hỏng hoặc không tồn tại.
   * @param {string} id
   * @returns {object|null}
   */
  function get(id) {
    if (!id) return null;
    const finalPath = path.join(dir, `${id}.json`);
    try {
      if (!fs.existsSync(finalPath)) return null;
      const raw = fs.readFileSync(finalPath, "utf8");
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  /**
   * Liệt kê các job gần nhất, sắp xếp theo thời gian mới nhất trước.
   * Chịu được file hỏng, không ném ngoại lệ.
   * @param {object} [options={}]
   * @param {number} [options.limit=50]
   * @returns {object[]}
   */
  function list({ limit = 50 } = {}) {
    ensureDir();
    let entries = [];
    try {
      entries = fs.readdirSync(dir);
    } catch {
      return [];
    }

    const jobs = [];
    for (const entry of entries) {
      if (entry.startsWith(".") || !entry.endsWith(".json")) continue;
      const fullPath = path.join(dir, entry);
      try {
        const raw = fs.readFileSync(fullPath, "utf8");
        const parsed = JSON.parse(raw);
        if (parsed && parsed.id) {
          jobs.push(parsed);
        }
      } catch {
        // Bỏ qua file lỗi/hỏng, không throw
      }
    }

    jobs.sort((a, b) => {
      const timeA = new Date(a.startedAt || 0).getTime();
      const timeB = new Date(b.startedAt || 0).getTime();
      return timeB - timeA;
    });

    return jobs.slice(0, limit);
  }

  /**
   * Ghi nối tiếp một dòng log vào file log riêng của job.
   * Xoay file sang .1 khi kích thước vượt quá 2 MB.
   * @param {string} id - Id của job
   * @param {string} line - Dòng log cần ghi
   */
  function appendLog(id, line) {
    if (!id) return;
    ensureDir();

    const logPath = path.join(dir, `${id}.log`);
    const rotatePath = path.join(dir, `${id}.log.1`);
    const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

    try {
      if (fs.existsSync(logPath)) {
        const st = fs.statSync(logPath);
        if (st.size > MAX_SIZE) {
          try {
            if (fs.existsSync(rotatePath)) {
              fs.unlinkSync(rotatePath);
            }
          } catch {}
          fs.renameSync(logPath, rotatePath);
        }
      }
    } catch {}

    const text = String(line ?? "");
    const toAppend = text.endsWith("\n") ? text : text + "\n";
    fs.appendFileSync(logPath, toAppend, "utf8");
  }

  /**
   * Khôi phục trạng thái khi server khởi động lại:
   * Chuyển các job đang running hoặc queued thành interrupted với note:"server restart".
   * Dọn tiến trình mồ côi nếu có pgid hợp lệ.
   * @returns {object[]} Danh sách các job đã được cập nhật
   */
  function recover() {
    ensureDir();
    let entries = [];
    try {
      entries = fs.readdirSync(dir);
    } catch {
      return [];
    }

    const recovered = [];
    for (const entry of entries) {
      if (entry.startsWith(".") || !entry.endsWith(".json")) continue;
      const fullPath = path.join(dir, entry);
      try {
        const raw = fs.readFileSync(fullPath, "utf8");
        const job = JSON.parse(raw);
        if (!job || !job.id) continue;

        if (job.state === "running" || job.state === "queued") {
          // Dọn tiến trình con mồ côi nếu có pgid
          if (typeof job.pgid === "number" && job.pgid > 0) {
            try {
              process.kill(-job.pgid, "SIGKILL");
            } catch {}
          }

          job.state = "interrupted";
          job.note = "server restart";
          if (!job.meta || typeof job.meta !== "object") {
            job.meta = {};
          }
          job.meta.note = "server restart";

          save(job);
          recovered.push(job);
        }
      } catch {
        // Bỏ qua file hỏng
      }
    }

    return recovered;
  }

  /**
   * Dọn dẹp các tệp nhật ký cũ hơn số ngày chỉ định (mặc định 14 ngày).
   * @param {object} [options={}]
   * @param {number} [options.keepDays=14]
   * @returns {number} Số lượng tệp đã xoá
   */
  function prune({ keepDays = 14 } = {}) {
    ensureDir();
    let entries = [];
    try {
      entries = fs.readdirSync(dir);
    } catch {
      return 0;
    }

    const cutoff = Date.now() - keepDays * 24 * 60 * 60 * 1000;
    let prunedCount = 0;

    for (const entry of entries) {
      if (entry === "." || entry === "..") continue;
      const fullPath = path.join(dir, entry);
      try {
        const st = fs.statSync(fullPath);
        if (st.mtimeMs < cutoff) {
          fs.unlinkSync(fullPath);
          prunedCount++;
        }
      } catch {}
    }

    return prunedCount;
  }

  return {
    save,
    get,
    list,
    appendLog,
    recover,
    prune,
  };
}

export default createJournal;
