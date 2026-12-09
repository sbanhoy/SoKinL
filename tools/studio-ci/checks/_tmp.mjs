// _tmp.mjs — thư mục tạm cho bộ kiểm của Claude: tự xoá khi tiến trình kết thúc.
// Đặt KEEP_TMP=1 để giữ lại xem (vd ảnh khung hình). Gốc: 14/11 các bộ kiểm chép project mẫu ra TMPDIR
// không dọn → 855 thư mục, 6,35 GB trong một ngày.
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const made = [];
let hooked = false;

function cleanup() {
  if (process.env.KEEP_TMP === "1") {
    if (made.length) console.error(`[tmp] giữ ${made.length} thư mục (KEEP_TMP=1), vd ${made[0]}`);
    return;
  }
  for (const d of made.splice(0)) {
    try {
      rmSync(d, { recursive: true, force: true });
    } catch {}
  }
}

export function tmpDir(prefix = "chk-") {
  const d = mkdtempSync(path.join(os.tmpdir(), prefix));
  made.push(d);
  if (!hooked) {
    hooked = true;
    process.on("exit", cleanup);
    for (const sig of ["SIGINT", "SIGTERM", "SIGHUP"]) {
      process.on(sig, () => {
        cleanup();
        process.exit(130);
      });
    }
  }
  return d;
}
