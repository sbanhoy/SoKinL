// job-journal.test.mjs: Bộ kiểm thử cho job-journal.mjs và resource-guard.mjs
// Sử dụng node:test và node:assert/strict chuẩn Node.js

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createJournal } from "./job-journal.mjs";
import { diskFreeMB, ramFreeMB, guard } from "./resource-guard.mjs";

function getTempDir() {
  const dir = path.join(os.tmpdir(), `test-journal-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

test("Journal: Lưu và đọc vòng (round-trip save and get)", () => {
  const dir = getTempDir();
  const journal = createJournal({ dir });

  const job = {
    id: "job-001",
    projectId: "proj-alpha",
    action: "render",
    state: "running",
    startedAt: new Date().toISOString(),
    steps: [
      { id: "step-1", label: "Voice", state: "done" },
      { id: "step-2", label: "Render", state: "running" },
    ],
  };

  const saved = journal.save(job);
  assert.equal(saved.id, "job-001");

  const read = journal.get("job-001");
  assert.ok(read);
  assert.equal(read.id, "job-001");
  assert.equal(read.projectId, "proj-alpha");
  assert.equal(read.state, "running");
  assert.equal(read.steps.length, 2);
  assert.equal(read.steps[0].label, "Voice");

  fs.rmSync(dir, { recursive: true, force: true });
});

test("Journal: Đảm bảo tính nguyên tử (atomic) - không để lại file .tmp sau khi save", () => {
  const dir = getTempDir();
  const journal = createJournal({ dir });

  journal.save({ id: "job-atomic", action: "export", state: "queued" });

  const files = fs.readdirSync(dir);
  assert.ok(files.includes("job-atomic.json"), "Phải có file đích job-atomic.json");

  const tmpFiles = files.filter((f) => f.includes(".tmp"));
  assert.equal(tmpFiles.length, 0, "Không được còn tệp tạm .tmp sau khi lưu");

  fs.rmSync(dir, { recursive: true, force: true });
});

test("Journal: Chỉ lưu các trường cho phép, loại bỏ logs[] và trường thừa", () => {
  const dir = getTempDir();
  const journal = createJournal({ dir });

  const job = {
    id: "job-clean",
    projectId: "proj-beta",
    action: "full-build",
    state: "running",
    logs: ["line 1", "line 2", "line 3"],
    unexpectedSecret: "shhh",
    steps: [
      { id: "s1", label: "Init", state: "done", internalDebug: "skip-me" },
    ],
  };

  journal.save(job);
  const rawContent = fs.readFileSync(path.join(dir, "job-clean.json"), "utf8");
  const parsed = JSON.parse(rawContent);

  assert.equal(parsed.logs, undefined, "Không được lưu logs[] trong file JSON");
  assert.equal(parsed.unexpectedSecret, undefined, "Không được lưu trường lạ");
  assert.equal(parsed.steps[0].internalDebug, undefined, "steps chỉ giữ id, label, state");
  assert.equal(parsed.steps[0].label, "Init");

  fs.rmSync(dir, { recursive: true, force: true });
});

test("Journal: recover() chuyển 2 job running và queued thành interrupted với note server restart", () => {
  const dir = getTempDir();
  const journal = createJournal({ dir });

  journal.save({ id: "job-run-1", state: "running", projectId: "p1" });
  journal.save({ id: "job-queue-2", state: "queued", projectId: "p2" });
  journal.save({ id: "job-done-3", state: "done", projectId: "p3" });

  const recovered = journal.recover();
  assert.equal(recovered.length, 2, "Phải khôi phục chính xác 2 job đang dở dang");

  const job1 = journal.get("job-run-1");
  assert.equal(job1.state, "interrupted");
  assert.equal(job1.note, "server restart");

  const job2 = journal.get("job-queue-2");
  assert.equal(job2.state, "interrupted");
  assert.equal(job2.note, "server restart");

  const job3 = journal.get("job-done-3");
  assert.equal(job3.state, "done", "Job đã hoàn thành không bị ảnh hưởng");

  fs.rmSync(dir, { recursive: true, force: true });
});

test("Journal: Chịu được file hỏng (JSON parse lỗi) - bỏ qua và không throw", () => {
  const dir = getTempDir();
  const journal = createJournal({ dir });

  // Ghi một file rác/hỏng
  fs.writeFileSync(path.join(dir, "broken.json"), "{ invalid json data ...", "utf8");
  fs.writeFileSync(path.join(dir, "corrupt.json"), "", "utf8");

  // get file hỏng trả về null
  assert.equal(journal.get("broken"), null);
  assert.equal(journal.get("corrupt"), null);

  // list bỏ qua file hỏng, không ném lỗi
  journal.save({ id: "valid-job", state: "done" });
  const list = journal.list();
  assert.equal(list.length, 1);
  assert.equal(list[0].id, "valid-job");

  // recover không bị gián đoạn bởi file hỏng
  assert.doesNotThrow(() => {
    journal.recover();
  });

  fs.rmSync(dir, { recursive: true, force: true });
});

test("Journal: appendLog ghi log vào file và xoay file khi > 2 MB", () => {
  const dir = getTempDir();
  const journal = createJournal({ dir });

  const jobId = "job-logger";
  journal.appendLog(jobId, "First log line");
  journal.appendLog(jobId, "Second log line");

  const logFile = path.join(dir, `${jobId}.log`);
  assert.ok(fs.existsSync(logFile), "Phải tạo file log");
  const content = fs.readFileSync(logFile, "utf8");
  assert.ok(content.includes("First log line"));
  assert.ok(content.includes("Second log line"));

  // Giả lập file log vượt quá 2 MB (2 * 1024 * 1024 bytes)
  const bigChunk = "A".repeat(2 * 1024 * 1024 + 10);
  fs.writeFileSync(logFile, bigChunk, "utf8");

  // Ghi tiếp -> phải kích hoạt xoay file sang .1
  journal.appendLog(jobId, "Line after rotation");

  const rotatedFile = path.join(dir, `${jobId}.log.1`);
  assert.ok(fs.existsSync(rotatedFile), "Phải tạo file xoay .1");
  assert.equal(fs.statSync(rotatedFile).size, bigChunk.length);

  const newLogContent = fs.readFileSync(logFile, "utf8");
  assert.ok(newLogContent.includes("Line after rotation"));

  fs.rmSync(dir, { recursive: true, force: true });
});

test("Journal: list() tôn trọng limit và sắp xếp theo thời gian mới nhất", () => {
  const dir = getTempDir();
  const journal = createJournal({ dir });

  journal.save({ id: "j1", startedAt: "2026-11-01T08:00:00Z", state: "done" });
  journal.save({ id: "j2", startedAt: "2026-11-01T10:00:00Z", state: "done" });
  journal.save({ id: "j3", startedAt: "2026-11-01T09:00:00Z", state: "done" });

  const all = journal.list({ limit: 2 });
  assert.equal(all.length, 2);
  assert.equal(all[0].id, "j2", "Mới nhất (10:00) phải ở đầu");
  assert.equal(all[1].id, "j3", "Thứ hai (09:00)");

  fs.rmSync(dir, { recursive: true, force: true });
});

test("Journal: prune() xoá tệp cũ hơn keepDays", () => {
  const dir = getTempDir();
  const journal = createJournal({ dir });

  const oldFile = path.join(dir, "old-job.json");
  fs.writeFileSync(oldFile, JSON.stringify({ id: "old-job" }), "utf8");

  // Giả lập thời gian sửa đổi cũ hơn 20 ngày
  const oldTime = (Date.now() - 20 * 24 * 60 * 60 * 1000) / 1000;
  fs.utimesSync(oldFile, oldTime, oldTime);

  const newFile = path.join(dir, "new-job.json");
  fs.writeFileSync(newFile, JSON.stringify({ id: "new-job" }), "utf8");

  const pruned = journal.prune({ keepDays: 14 });
  assert.equal(pruned, 1, "Chỉ xoá 1 file cũ hơn 14 ngày");
  assert.ok(!fs.existsSync(oldFile), "oldFile phải bị xoá");
  assert.ok(fs.existsSync(newFile), "newFile vẫn còn");

  fs.rmSync(dir, { recursive: true, force: true });
});

// --- Kiểm thử module Resource Guard ---
test("ResourceGuard: diskFreeMB() và ramFreeMB() trả về giá trị hợp lệ", () => {
  const freeDisk = diskFreeMB("/");
  assert.ok(typeof freeDisk === "number" && freeDisk >= 0, "diskFreeMB phải trả về số >= 0");

  const freeRam = ramFreeMB();
  assert.ok(typeof freeRam === "number" && freeRam > 0, "ramFreeMB phải trả về số MB RAM > 0");

  const invalidPathDisk = diskFreeMB("/non/existent/path/xyz-123456");
  assert.equal(invalidPathDisk, null, "Đường dẫn không tồn tại phải trả về null");
});

test("ResourceGuard: guard() kiểm soát ngưỡng đĩa và RAM chính xác", () => {
  // Trường hợp tài nguyên vượt ngưỡng an toàn (đủ tài nguyên)
  const resOk = guard({ ramFloorMB: 1, diskFloorMB: 1, path: "/" });
  assert.equal(resOk.ok, true);

  // Trường hợp đĩa dưới ngưỡng -> disk_full
  const resDiskFail = guard({ ramFloorMB: 1, diskFloorMB: 99999999, path: "/" });
  assert.equal(resDiskFail.ok, false);
  assert.equal(resDiskFail.code, "disk_full");
  assert.ok(resDiskFail.detail.includes("Dung lượng đĩa"));

  // Trường hợp RAM dưới ngưỡng -> low_ram với wait: true
  const resRamFail = guard({ ramFloorMB: 99999999, diskFloorMB: 1, path: "/" });
  assert.equal(resRamFail.ok, false);
  assert.equal(resRamFail.code, "low_ram");
  assert.equal(resRamFail.wait, true);
  assert.ok(resRamFail.detail.includes("Bộ nhớ RAM"));

  // Khi đường dẫn đĩa trả về null -> bỏ qua kiểm đĩa, chỉ kiểm RAM
  const resIgnoreDisk = guard({
    ramFloorMB: 1,
    diskFloorMB: 99999999,
    path: "/non/existent/path/for/guard/test",
  });
  assert.equal(resIgnoreDisk.ok, true, "Phải bỏ qua kiểm đĩa khi diskFreeMB trả về null");
});
