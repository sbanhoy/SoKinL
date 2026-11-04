// Một file hỏng trong danh sách nguyên liệu không được để lại project mồ côi.
// Trước 2026-11-04 lỗi ném ra sau khi project đã tạo nên người dùng bấm lại là
// sinh thêm một thư mục rác, và họ chỉ thấy chữ "tên file không hợp lệ".
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const sokinlDir = fileURLToPath(new URL("../../", import.meta.url));
const ws = mkdtempSync(join(tmpdir(), "rollback-ws-"));
const port = 4392;
const srv = spawn("node", ["app/server.mjs"], {
  cwd: sokinlDir,
  env: { ...process.env, PORT: String(port), SOKINL_WORKSPACE: ws, SOKINL_UPLOAD_DISK_FLOOR_MB: "0" },
  stdio: "ignore",
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  let up = false;
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(`http://127.0.0.1:${port}/health`)).ok) {
        up = true;
        break;
      }
    } catch {}
    await sleep(250);
  }
  assert.ok(up, "server tạm không lên trong 15 giây");

  assert.equal(readdirSync(ws).length, 0, "workspace phải rỗng trước khi test");

  const r = await fetch(`http://127.0.0.1:${port}/api/quickstart`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ prompt: "thử", kit: "farm-market", files: [{ name: "hỏng?.jpg", data: "eA==" }] }),
  });
  const body = await r.json().catch(() => ({}));

  assert.equal(r.status, 400, `phải từ chối tên file hỏng, nhận ${r.status}`);
  assert.match(String(body.error || ""), /Không nhận được file «hỏng\?\.jpg»/, "thông báo phải nêu đúng tên file");
  assert.deepEqual(readdirSync(ws), [], "không được để lại project mồ côi");
  console.log("test-quickstart-rollback: ok");
} finally {
  srv.kill();
  rmSync(ws, { recursive: true, force: true });
}
