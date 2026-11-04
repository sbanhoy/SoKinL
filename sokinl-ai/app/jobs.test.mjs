// Test suite cho jobs.mjs: Hàng đợi Scheduler + Watchdog + Process Tree Kill + Journal + Error Map + Resume.
// Tuân thủ thiết kế STUDIO-RESILIENCE-2026-11-01 và task spec studio-jobs-queue-1101.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { JobRunner } from "./jobs.mjs";

function getTempDir(prefix = "jobs-test") {
  const dir = path.join(os.tmpdir(), `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function waitFor(predicate, timeoutMs = 6000, intervalMs = 20) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const timer = setInterval(() => {
      try {
        if (predicate()) {
          clearInterval(timer);
          return resolve();
        }
      } catch (err) {
        clearInterval(timer);
        return reject(err);
      }
      if (Date.now() - start > timeoutMs) {
        clearInterval(timer);
        return reject(new Error(`waitFor timeout sau ${timeoutMs}ms`));
      }
    }, intervalMs);
    if (timer.unref) timer.unref();
  });
}

function createTestRunner(opts = {}) {
  return new JobRunner({
    freemem: () => 16 * 1024 * 1024 * 1024,
    ...opts,
  });
}

test("1. 3 job heavy → chỉ 2 chạy song song, job thứ 3 có queue.position === 0", async () => {
  const journalDir = getTempDir("journal-1");
  const runner = createTestRunner({
    dryRun: true,
    journalDir,
    maxHeavy: 2,
  });

  const job1 = runner.create({
    projectId: "p1",
    action: "render",
    steps: [{ id: "render", label: "Render 1", cmd: "node scripts/render.mjs" }],
  });
  const job2 = runner.create({
    projectId: "p2",
    action: "render",
    steps: [{ id: "render", label: "Render 2", cmd: "node scripts/render.mjs" }],
  });
  const job3 = runner.create({
    projectId: "p3",
    action: "render",
    steps: [{ id: "render", label: "Render 3", cmd: "node scripts/render.mjs" }],
  });

  // Job 1 và 2 nhận slot ngay, Job 3 phải xếp hàng ở position 0
  assert.equal(job1.queue, null, "Job 1 không phải xếp hàng");
  assert.equal(job2.queue, null, "Job 2 không phải xếp hàng");
  assert.ok(job3.queue, "Job 3 phải có thông tin hàng đợi");
  assert.equal(job3.queue.klass, "heavy", "Phân lớp của Job 3 phải là heavy");
  assert.equal(job3.queue.position, 0, "Job 3 phải đứng đầu hàng đợi (position 0)");

  // Dọn dẹp
  runner.cancel(job1.id);
  runner.cancel(job2.id);
  runner.cancel(job3.id);
  await waitFor(() => job1.state !== "running" && job2.state !== "running" && job3.state !== "running");
  fs.rmSync(journalDir, { recursive: true, force: true });
});

test("2. cancel job đang chờ → state 'cancelled', không chiếm slot", async () => {
  const journalDir = getTempDir("journal-2");
  const runner = createTestRunner({
    dryRun: true,
    journalDir,
    maxHeavy: 2,
  });

  const job1 = runner.create({
    projectId: "p-wait-1",
    action: "render",
    steps: [{ id: "render", label: "Render 1", cmd: "node scripts/render.mjs" }],
  });
  const job2 = runner.create({
    projectId: "p-wait-2",
    action: "render",
    steps: [{ id: "render", label: "Render 2", cmd: "node scripts/render.mjs" }],
  });
  const job3 = runner.create({
    projectId: "p-wait-3",
    action: "render",
    steps: [{ id: "render", label: "Render 3", cmd: "node scripts/render.mjs" }],
  });

  assert.equal(job3.queue?.position, 0, "Job 3 đang chờ slot");

  // Huỷ job 3 khi đang chờ
  const ok = runner.cancel(job3.id);
  assert.equal(ok, true, "cancel() phải trả về true khi huỷ job đang chờ");

  await waitFor(() => job3.state === "cancelled");
  assert.equal(job3.state, "cancelled", "Job 3 phải có state là cancelled");
  assert.equal(job3.queue, null, "Job 3 phải bị gỡ khỏi hàng đợi");

  // Tạo job 4: job 4 sẽ đứng ở vị trí 0 (thay thế job 3 đã huỷ)
  const job4 = runner.create({
    projectId: "p-wait-4",
    action: "render",
    steps: [{ id: "render", label: "Render 4", cmd: "node scripts/render.mjs" }],
  });
  assert.equal(job4.queue?.position, 0, "Job 4 đứng ở đầu hàng đợi thay thế job 3");

  // Giải phóng job 1 -> job 4 sẽ lập tức nhận slot
  runner.cancel(job1.id);
  await waitFor(() => job4.queue === null, 4000);
  assert.equal(job4.queue, null, "Job 4 đã nhận slot khi job 1 được giải phóng");

  // Dọn dẹp
  runner.cancel(job2.id);
  runner.cancel(job4.id);
  await waitFor(() => job1.state !== "running" && job2.state !== "running" && job4.state !== "running");
  fs.rmSync(journalDir, { recursive: true, force: true });
});

test("3. cancel job đang chạy → tiến trình con chết (kiểm process.kill(-pgid,0) ném ESRCH)", async () => {
  const journalDir = getTempDir("journal-3");
  const runner = createTestRunner({
    dryRun: false,
    journalDir,
  });

  const job = runner.create({
    projectId: "p-cancel-run",
    action: "render",
    steps: [{ id: "render", label: "Render Long", cmd: "sleep 20" }],
  });

  // Chờ tiến trình con khởi tạo xong pgid
  await waitFor(() => typeof job.pgid === "number" && job.pgid > 0);
  const pgid = job.pgid;

  // Xác nhận process group đang sống
  let isAliveBefore = false;
  try {
    process.kill(-pgid, 0);
    isAliveBefore = true;
  } catch {}
  assert.equal(isAliveBefore, true, "Tiến trình con phải đang sống trước khi cancel");

  // Huỷ job đang chạy
  runner.cancel(job.id);
  await waitFor(() => job.state === "cancelled");

  // Kiểm tra tiến trình con đã bị tiêu diệt: process.kill(-pgid, 0) phải ném ESRCH
  assert.throws(
    () => {
      process.kill(-pgid, 0);
    },
    (err) => err.code === "ESRCH",
    "Tiến trình con phải chết hoàn toàn sau khi cancel (ESRCH)"
  );

  fs.rmSync(journalDir, { recursive: true, force: true });
});

test("4. timeout 1 s → error.code === 'timeout'", async () => {
  const journalDir = getTempDir("journal-4");
  const runner = createTestRunner({
    dryRun: false,
    journalDir,
    stepTimeoutMs: 1000, // 1 giây
  });

  const job = runner.create({
    projectId: "p-timeout",
    action: "render",
    steps: [{ id: "render", label: "Render Timeout Test", cmd: "sleep 10" }],
  });

  await waitFor(() => job.state !== "running", 5000);

  assert.equal(job.state, "failed", "Job phải chuyển sang failed sau timeout");
  assert.ok(job.error, "Job phải có thông tin lỗi");
  assert.equal(job.errorCode, "timeout", "Mã lỗi job.errorCode phải là timeout");
  assert.equal(typeof job.error, "string", "job.error phải là string cho UI cũ");

  const failedStep = job.steps.find((s) => s.id === "render");
  assert.ok(failedStep, "Phải tìm thấy step render");
  assert.equal(failedStep.state, "failed", "Step phải ở trạng thái failed");
  assert.equal(failedStep.errorCode, "timeout", "Step errorCode phải là timeout");

  fs.rmSync(journalDir, { recursive: true, force: true });
});

test("5. journal có file cho job (.json và .log)", async () => {
  const journalDir = getTempDir("journal-5");
  const runner = createTestRunner({
    dryRun: false,
    journalDir,
  });

  const job = runner.create({
    projectId: "p-journal",
    action: "test-action",
    steps: [{ id: "step-1", label: "Echo Hello", cmd: "echo 'hello journal line'" }],
  });

  await waitFor(() => job.state === "done", 5000);

  const jsonFile = path.join(journalDir, `${job.id}.json`);
  const logFile = path.join(journalDir, `${job.id}.log`);

  assert.equal(fs.existsSync(jsonFile), true, "Phải tồn tại tệp JSON của job trong journal");
  assert.equal(fs.existsSync(logFile), true, "Phải tồn tại tệp .log của job trong journal");

  const parsed = JSON.parse(fs.readFileSync(jsonFile, "utf8"));
  assert.equal(parsed.id, job.id);
  assert.equal(parsed.projectId, "p-journal");
  assert.equal(parsed.state, "done");

  const logContent = fs.readFileSync(logFile, "utf8");
  assert.ok(logContent.includes("hello journal line"), "Tệp log phải ghi lại output của tiến trình");

  fs.rmSync(journalDir, { recursive: true, force: true });
});

test("6. explain có code khác rỗng khi job gặp lỗi", async () => {
  const journalDir = getTempDir("journal-6");
  const runner = createTestRunner({
    dryRun: false,
    journalDir,
  });

  const job = runner.create({
    projectId: "p-explain",
    action: "render",
    steps: [{ id: "render", label: "Render Fail", cmd: "echo 'exit 1: node scripts/snapshot-scenes.mjs' >&2; exit 1" }],
  });

  await waitFor(() => job.state === "failed", 5000);

  assert.ok(job.explain, "Job fail phải có trường explain");
  assert.ok(typeof job.explain.code === "string" && job.explain.code.length > 0, "explain.code phải là chuỗi khác rỗng");
  assert.ok(Array.isArray(job.explain.actions), "explain.actions phải là một mảng");

  const pub = runner.publicJob(job);
  assert.ok(pub.explain, "publicJob() phải trả về trường explain");
  assert.equal(pub.explain.code, job.explain.code);

  fs.rmSync(journalDir, { recursive: true, force: true });
});

test("7. resume bỏ qua step đã done", async () => {
  const journalDir = getTempDir("journal-7");
  const runner = createTestRunner({
    dryRun: false,
    journalDir,
  });

  let step1Ran = false;
  let step2Ran = false;

  runner.registerCustom("custom-1", () => {
    step1Ran = true;
  });
  runner.registerCustom("custom-2", () => {
    step2Ran = true;
  });

  const job = runner.create({
    projectId: "p-resume",
    action: "pipeline",
    steps: [
      { id: "step-1", label: "Bước 1 đã làm", custom: "custom-1" },
      { id: "step-2", label: "Bước 2 cần chạy", custom: "custom-2" },
    ],
    skipStepIds: ["step-1"],
  });

  // Ngay sau create: step-1 phải ở trạng thái done + skipped: true
  assert.equal(job.steps[0].state, "done");
  assert.equal(job.steps[0].skipped, true);
  assert.equal(job.steps[1].state, "pending");

  await waitFor(() => job.state === "done", 5000);

  assert.equal(job.state, "done");
  assert.equal(step1Ran, false, "Bước 1 trong skipStepIds không được chạy");
  assert.equal(step2Ran, true, "Bước 2 phải được chạy bình thường");

  const hasSkipLog = job.logs.some((l) => l.line.includes("bỏ qua bước đã xong"));
  assert.equal(hasSkipLog, true, "Phải ghi log thông báo bỏ qua bước");

  fs.rmSync(journalDir, { recursive: true, force: true });
});

test("8. Không xoá job cũ khỏi RAM: giữ tối đa 200 job gần nhất và get() đọc tiếp từ journal", () => {
  const journalDir = getTempDir("journal-8");
  const runner = createTestRunner({
    dryRun: true,
    journalDir,
    maxJobsInMemory: 3, // Giới hạn nhỏ để kiểm tra
  });

  const j1 = runner.create({ projectId: "p-ram-1", action: "a1", steps: [] });
  const j2 = runner.create({ projectId: "p-ram-2", action: "a2", steps: [] });
  const j3 = runner.create({ projectId: "p-ram-3", action: "a3", steps: [] });
  const j4 = runner.create({ projectId: "p-ram-4", action: "a4", steps: [] });

  assert.equal(runner.jobs.size, 3, "RAM chỉ giữ tối đa maxJobsInMemory (3)");
  assert.equal(runner.jobs.has(j1.id), false, "Job 1 cũ nhất đã bị đẩy khỏi bộ nhớ RAM");
  assert.equal(runner.jobs.has(j4.id), true, "Job 4 mới nhất vẫn còn trong RAM");

  // get(j1.id) vẫn phải tìm thấy qua journal đĩa
  const retrievedJ1 = runner.get(j1.id);
  assert.ok(retrievedJ1, "runner.get() phải đọc được job cũ từ journal đĩa");
  assert.equal(retrievedJ1.id, j1.id);

  fs.rmSync(journalDir, { recursive: true, force: true });
});

test("9. Watchdog stuck: không có log mới quá hạn → kill và step failed với error.code === 'stuck'", async () => {
  const journalDir = getTempDir("journal-9");
  const runner = createTestRunner({
    dryRun: false,
    journalDir,
    stuckTimeoutMs: 600, // 600ms không có log coi là treo
  });

  const job = runner.create({
    projectId: "p-stuck",
    action: "render",
    steps: [{ id: "render", label: "Render Treo", cmd: "sleep 10" }],
  });

  await waitFor(() => job.state !== "running", 5000);

  assert.equal(job.state, "failed", "Job treo phải chuyển sang trạng thái failed");
  assert.equal(job.errorCode, "stuck", "Mã lỗi job phải là stuck");
  assert.equal(job.steps[0].errorCode, "stuck", "Mã lỗi step phải là stuck");

  fs.rmSync(journalDir, { recursive: true, force: true });
});

test("10. Boot recovery: khôi phục các job dang dở thành interrupted", () => {
  const journalDir = getTempDir("journal-10");
  const journalFile = path.join(journalDir, "job-interrupted.json");

  // Giả lập một job đang running trước khi server crash
  const savedJob = {
    id: "job-interrupted",
    projectId: "p-boot",
    action: "render",
    state: "running",
    startedAt: new Date().toISOString(),
    steps: [{ id: "render", label: "Render", state: "running" }],
  };
  fs.writeFileSync(journalFile, JSON.stringify(savedJob), "utf8");

  // Khởi động lại JobRunner mới
  const runner = createTestRunner({
    journalDir,
  });

  const job = runner.get("job-interrupted");
  assert.ok(job, "JobRunner khởi động phải load được job phục hồi");
  assert.equal(job.state, "interrupted", "Trạng thái job dở dang phải là interrupted");
  assert.equal(job.meta?.note || job.note, "server restart", "Ghi chú note phải là server restart");

  fs.rmSync(journalDir, { recursive: true, force: true });
});
