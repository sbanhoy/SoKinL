// resource-guard.mjs: Kiểm tra tài nguyên đĩa và RAM trước khi cho phép tiến trình chạy.
// Thuần Node.js (ESM), chỉ dùng node:fs và node:os.

import fs from "node:fs";
import { execFileSync } from "node:child_process";
import os from "node:os";

/**
 * Trả về dung lượng đĩa trống theo MB tại đường dẫn được chỉ định (mặc định "/").
 * Dùng fs.statfsSync. Nếu có lỗi (không tìm thấy path, không hỗ trợ) -> trả về null.
 * @param {string} [targetPath="/"]
 * @returns {number|null}
 */
export function diskFreeMB(targetPath = "/") {
  try {
    const s = fs.statfsSync(targetPath);
    const bavail = BigInt(s.bavail ?? s.bfree ?? 0);
    const bsize = BigInt(s.bsize ?? 4096);
    const freeBytes = bavail * bsize;
    return Math.round(Number(freeBytes / (1024n * 1024n)));
  } catch {
    return null;
  }
}

/**
 * Trả về dung lượng RAM khả dụng theo MB, làm tròn.
 *
 * macOS: `os.freemem()` chỉ đếm "Pages free" (thường 100–300 MB vì hệ điều hành giữ cache),
 * nên ngưỡng 2,5 GB sẽ khoá mọi job render vĩnh viễn. Ở đây tính đúng "RAM còn dùng được"
 * = Pages free + inactive + speculative (đọc `vm_stat`, cache 3 giây để không spawn liên tục).
 * @returns {number}
 */
let _ramCache = { at: 0, mb: 0 };
export function ramFreeMB() {
  if (process.platform !== "darwin") return Math.round(os.freemem() / (1024 * 1024));
  const now = Date.now();
  if (now - _ramCache.at < 3000) return _ramCache.mb;
  try {
    const out = execFileSync("vm_stat", { encoding: "utf8", timeout: 2000 });
    const ps = /page size of (\d+) bytes/.exec(out);
    const pageSize = ps ? Number(ps[1]) : 4096;
    const pages = (label) => {
      const m = new RegExp(`${label}:\\s+(\\d+)\\.`).exec(out);
      return m ? Number(m[1]) : 0;
    };
    const freeable = pages("Pages free") + pages("Pages inactive") + pages("Pages speculative");
    const mb = Math.round((freeable * pageSize) / (1024 * 1024));
    if (mb > 0) {
      _ramCache = { at: now, mb };
      return mb;
    }
    return Math.round(os.freemem() / (1024 * 1024));
  } catch {
    return Math.round(os.freemem() / (1024 * 1024));
  }
}

/**
 * Kiểm tra tài nguyên đĩa và RAM theo ngưỡng an toàn.
 * - Đĩa dưới ngưỡng: { ok: false, code: "disk_full", detail: "..." }
 * - RAM dưới ngưỡng: { ok: false, code: "low_ram", wait: true, detail: "..." }
 * - Đủ tài nguyên (hoặc diskFreeMB trả null): { ok: true }
 * @param {object} [options={}]
 * @param {number} [options.ramFloorMB=2500]
 * @param {number} [options.diskFloorMB=5000]
 * @param {string} [options.path="/"]
 * @returns {{ok: boolean, code?: string, wait?: boolean, detail?: string}}
 */
export function guard({ ramFloorMB = 2500, diskFloorMB = 5000, path = "/" } = {}) {
  const disk = diskFreeMB(path);
  if (disk !== null && disk < diskFloorMB) {
    return {
      ok: false,
      code: "disk_full",
      detail: `Dung lượng đĩa khả dụng (${disk} MB) thấp hơn ngưỡng an toàn (${diskFloorMB} MB).`,
    };
  }

  const ram = ramFreeMB();
  if (ram < ramFloorMB) {
    return {
      ok: false,
      code: "low_ram",
      wait: true,
      detail: `Bộ nhớ RAM khả dụng (${ram} MB) thấp hơn ngưỡng yêu cầu (${ramFloorMB} MB).`,
    };
  }

  return { ok: true };
}

export default guard;
