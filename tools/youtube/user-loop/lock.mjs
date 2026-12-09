// lock.mjs — khoá liên tiến trình cho ca 06h/17h + hồ sơ retry trong ngày.
//
// Khoá: dùng ĐÚNG khuôn `acquireShiftLock` của `tools/youtube/run-shift.mjs` (tạo file bằng cờ
// `wx`, TTL 6 giờ, pid chết thì tiếp quản), chỉ khác tên file `user-shift-<ca>.lock` và thư mục
// mặc định `.agents/state/locks`. Không viết cơ chế khoá thứ hai (spec §7.4).
//
// Hồ sơ retry: `tmp/user-loop-<ca>-<ngày>.json` ghi `projectId` + bước đã xong. Lần chạy lại
// trong ngày sẽ RESUME đúng Project đó thay vì tạo Project mới — không đẻ project rác.

import fs from "node:fs";
import path from "node:path";

export const LOCK_TTL_MS = 6 * 60 * 60 * 1000;

export function lockDirFor(root, env = process.env) {
  return env.RUN_SHIFT_LOCK_DIR ? path.resolve(env.RUN_SHIFT_LOCK_DIR) : path.join(root, ".agents", "state", "locks");
}

export function lockPath({ shift, lockDir, root, env }) {
  const dir = lockDir || lockDirFor(root || process.cwd(), env);
  return path.join(dir, `user-shift-${shift}.lock`);
}

/**
 * Giành khoá cho ca. Khoá sống (pid còn sống VÀ tạo < 6h) -> {ok:false}.
 * @returns {{ ok:boolean, file:string, lock:object }}
 */
export function acquireLock({ shift, lockDir, root, env, ttlMs = LOCK_TTL_MS }) {
  const dir = lockDir || lockDirFor(root || process.cwd(), env);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `user-shift-${shift}.lock`);
  const payload = JSON.stringify({ pid: process.pid, at: new Date().toISOString(), shift }, null, 2) + "\n";
  for (let attempt = 0; attempt < 5; attempt++) {
    // O_EXCL: hai tiến trình cùng vào thì một bên nhận EEXIST.
    try {
      const fd = fs.openSync(file, "wx", 0o600);
      fs.writeFileSync(fd, payload);
      fs.closeSync(fd);
      return { ok: true, file, lock: JSON.parse(payload) };
    } catch (err) {
      if (err.code !== "EEXIST") throw err;
    }
    let prev = null;
    try {
      prev = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {}
    if (prev) {
      const at = Date.parse(prev.at || 0);
      let alive = false;
      if (Number(prev.pid) > 0) {
        try {
          process.kill(Number(prev.pid), 0);
          alive = true;
        } catch {}
      }
      const fresh = Number.isFinite(at) && Date.now() - at < ttlMs;
      if (alive && fresh) return { ok: false, file, lock: prev };
    }
    // Khoá chết (pid không còn hoặc quá 6h): xoá rồi giành lại.
    try {
      fs.unlinkSync(file);
    } catch {}
  }
  return { ok: false, file, lock: { reason: "lock-race" } };
}

export function releaseLock(file) {
  try {
    fs.unlinkSync(file);
  } catch {}
}

/** Đường dẫn hồ sơ retry của ca trong ngày. */
export function progressPath(root, shift, date) {
  return path.join(root, "tmp", `user-loop-${shift}-${date}.json`);
}

export function readProgress(root, shift, date) {
  try {
    return JSON.parse(fs.readFileSync(progressPath(root, shift, date), "utf8"));
  } catch {
    return null;
  }
}

export function writeProgress(root, shift, date, data) {
  const file = progressPath(root, shift, date);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const payload = { shift, date, at: new Date().toISOString(), ...data };
  fs.writeFileSync(file, JSON.stringify(payload, null, 2) + "\n", "utf8");
  return file;
}
