// Test suite cho scheduler.mjs: kiểm tra hàng đợi công bằng, giới hạn tài nguyên, ETA và phân lớp.
import assert from "node:assert/strict";
import test from "node:test";
import { Scheduler, classifyStep } from "./scheduler.mjs";

test("1. classifyStep phân loại chuẩn xác 6+ mẫu theo id và cmd regex", () => {
  // Nhóm 1: Nhận diện theo id nặng
  assert.equal(classifyStep({ id: "render" }), "heavy");
  assert.equal(classifyStep({ id: "snapshots" }), "heavy");
  assert.equal(classifyStep({ id: "gateB" }), "heavy");
  assert.equal(classifyStep({ id: "deliver" }), "heavy");
  assert.equal(classifyStep({ id: "review-ui" }), "heavy");

  // Nhóm 2: Nhận diện theo cmd regex khi id là bước nhẹ
  assert.equal(classifyStep({ id: "voice", cmd: "node scripts/snapshot-scenes.mjs" }), "heavy");
  assert.equal(classifyStep({ id: "custom", cmd: "npx hyperframes build" }), "heavy");
  assert.equal(classifyStep({ id: "custom", cmd: "node scripts/review-ui.mjs" }), "heavy");
  assert.equal(classifyStep({ id: "custom", cmd: "node scripts/render.mjs" }), "heavy");

  // Nhóm 3: Các bước nhẹ bình thường
  assert.equal(classifyStep({ id: "voice", cmd: "node scripts/generate-voiceover.mjs" }), "light");
  assert.equal(classifyStep({ id: "timeline" }), "light");
  assert.equal(classifyStep({ id: "align" }), "light");
  assert.equal(classifyStep({ id: "music" }), "light");
  assert.equal(classifyStep({ id: "qa", cmd: "echo surrender" }), "light"); // không khớp \brender\b

  // Nhóm 4: Trường hợp dữ liệu null/undefined/rỗng
  assert.equal(classifyStep(null), "light");
  assert.equal(classifyStep(undefined), "light");
  assert.equal(classifyStep({}), "light");
});

test("2. Đúng giới hạn concurrency độc lập cho heavy (2) và light (3)", async () => {
  const scheduler = new Scheduler({
    maxHeavy: 2,
    maxLight: 3,
    clientRunning: 10,
    freemem: () => 16 * 1024 * 1024 * 1024,
  });

  const heavySlots = [];
  const lightSlots = [];

  // Xin 3 slot heavy
  const pHeavy1 = scheduler.acquire({ jobId: "h1", clientId: "c1", klass: "heavy" }).then(s => heavySlots.push(s));
  const pHeavy2 = scheduler.acquire({ jobId: "h2", clientId: "c1", klass: "heavy" }).then(s => heavySlots.push(s));
  let h3Started = false;
  const pHeavy3 = scheduler.acquire({ jobId: "h3", clientId: "c1", klass: "heavy" }).then(s => {
    h3Started = true;
    heavySlots.push(s);
  });

  // Chờ microtasks để 2 job đầu nhận slot
  await Promise.resolve();
  await Promise.resolve();

  assert.equal(heavySlots.length, 2);
  assert.equal(h3Started, false);
  assert.equal(scheduler.snapshot().heavy.running.length, 2);
  assert.equal(scheduler.snapshot().heavy.queued.length, 1);

  // Xin 4 slot light
  const pLight1 = scheduler.acquire({ jobId: "l1", clientId: "c1", klass: "light" }).then(s => lightSlots.push(s));
  const pLight2 = scheduler.acquire({ jobId: "l2", clientId: "c1", klass: "light" }).then(s => lightSlots.push(s));
  const pLight3 = scheduler.acquire({ jobId: "l3", clientId: "c1", klass: "light" }).then(s => lightSlots.push(s));
  let l4Started = false;
  const pLight4 = scheduler.acquire({ jobId: "l4", clientId: "c1", klass: "light" }).then(s => {
    l4Started = true;
    lightSlots.push(s);
  });

  await Promise.resolve();
  await Promise.resolve();

  assert.equal(lightSlots.length, 3);
  assert.equal(l4Started, false);
  assert.equal(scheduler.snapshot().light.running.length, 3);
  assert.equal(scheduler.snapshot().light.queued.length, 1);

  // Giải phóng 1 heavy slot -> h3 phải được chạy ngay
  heavySlots[0].release();
  await Promise.resolve();
  assert.equal(h3Started, true);
  assert.equal(scheduler.snapshot().heavy.running.length, 2);
  assert.equal(scheduler.snapshot().heavy.queued.length, 0);

  // Giải phóng 1 light slot -> l4 phải được chạy ngay
  lightSlots[0].release();
  await Promise.resolve();
  assert.equal(l4Started, true);
  assert.equal(scheduler.snapshot().light.running.length, 3);
  assert.equal(scheduler.snapshot().light.queued.length, 0);

  scheduler.destroy();
});

test("3. Round-robin công bằng giữa 2 client khi giải phóng slot", async () => {
  const scheduler = new Scheduler({
    maxHeavy: 1,
    clientRunning: 5,
    freemem: () => 16 * 1024 * 1024 * 1024,
  });

  const executedOrder = [];

  // Client A gửi A1 -> nhận slot ngay
  const slotA1 = await scheduler.acquire({ jobId: "A1", clientId: "client-A", klass: "heavy" });
  executedOrder.push("A1");

  // Client A gửi tiếp A2
  scheduler.acquire({ jobId: "A2", clientId: "client-A", klass: "heavy" }).then(s => {
    executedOrder.push("A2");
    s.release();
  });

  // Client B gửi B1
  scheduler.acquire({ jobId: "B1", clientId: "client-B", klass: "heavy" }).then(s => {
    executedOrder.push("B1");
    s.release();
  });

  // Client A gửi thêm A3
  scheduler.acquire({ jobId: "A3", clientId: "client-A", klass: "heavy" }).then(s => {
    executedOrder.push("A3");
    s.release();
  });

  // Thứ tự trong hàng đợi hiện tại: A2 (Client A), B1 (Client B), A3 (Client A)
  // Khi A1 release: Client vừa phục vụ là Client A -> round-robin xoay sang Client B -> B1 chạy trước!
  slotA1.release();

  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();

  // Thứ tự thực thi phải là: A1 -> B1 -> A2 -> A3
  assert.deepEqual(executedOrder, ["A1", "B1", "A2", "A3"]);

  scheduler.destroy();
});

test("4. Client gửi 5 job không chặn client mới đến", async () => {
  const scheduler = new Scheduler({
    maxHeavy: 2,
    clientRunning: 2,
    clientQueued: 5,
    freemem: () => 16 * 1024 * 1024 * 1024,
  });

  const startedJobs = [];

  // Client A gửi 2 job -> cả 2 chạy vì maxHeavy=2, clientRunning=2
  const slotA1 = await scheduler.acquire({ jobId: "A1", clientId: "client-A", klass: "heavy" });
  startedJobs.push("A1");
  const slotA2 = await scheduler.acquire({ jobId: "A2", clientId: "client-A", klass: "heavy" });
  startedJobs.push("A2");

  // Client A gửi tiếp 3 job -> cả 3 phải đợi trong queue
  scheduler.acquire({ jobId: "A3", clientId: "client-A", klass: "heavy" }).then(() => startedJobs.push("A3"));
  scheduler.acquire({ jobId: "A4", clientId: "client-A", klass: "heavy" }).then(() => startedJobs.push("A4"));
  scheduler.acquire({ jobId: "A5", clientId: "client-A", klass: "heavy" }).then(() => startedJobs.push("A5"));

  // Client B mới xuất hiện và gửi job B1
  let b1Started = false;
  scheduler.acquire({ jobId: "B1", clientId: "client-B", klass: "heavy" }).then(() => {
    b1Started = true;
    startedJobs.push("B1");
  });

  // Lúc này A1 giải phóng.
  // Cả Client A (đang có 1 job chạy < clientRunning 2) và Client B (0 job chạy < 2) đều đủ điều kiện.
  // Vì lastServedClient là A, round-robin sẽ ưu tiên Client B trước các job A3, A4, A5!
  slotA1.release();

  await Promise.resolve();
  await Promise.resolve();

  assert.equal(b1Started, true);
  assert.equal(startedJobs.includes("B1"), true);
  // B1 chạy trước A3, A4, A5
  assert.equal(startedJobs[2], "B1");

  slotA2.release();
  scheduler.destroy();
});

test("5. Huỷ job khi đang chờ (cancelWaiting) gỡ khỏi hàng và reject với code cancelled", async () => {
  const scheduler = new Scheduler({
    maxHeavy: 1,
    freemem: () => 16 * 1024 * 1024 * 1024,
  });

  const slot1 = await scheduler.acquire({ jobId: "job-1", clientId: "c1", klass: "heavy" });

  let job2Rejected = false;
  let job2ErrorCode = null;

  const pJob2 = scheduler.acquire({ jobId: "job-2", clientId: "c1", klass: "heavy" }).catch(err => {
    job2Rejected = true;
    job2ErrorCode = err.code;
  });

  assert.equal(scheduler.snapshot().heavy.queued.length, 1);
  assert.equal(scheduler.status("job-2")?.running, false);

  const cancelled = scheduler.cancelWaiting("job-2");
  assert.equal(cancelled, true);

  await pJob2;

  assert.equal(job2Rejected, true);
  assert.equal(job2ErrorCode, "cancelled");
  assert.equal(scheduler.snapshot().heavy.queued.length, 0);
  assert.equal(scheduler.status("job-2"), null);

  slot1.release();
  scheduler.destroy();
});

test("6. Huỷ job khi đang chạy (cancel) giải phóng slot cho job kế tiếp", async () => {
  const scheduler = new Scheduler({
    maxHeavy: 1,
    freemem: () => 16 * 1024 * 1024 * 1024,
  });

  await scheduler.acquire({ jobId: "run-1", clientId: "c1", klass: "heavy" });

  let job2Started = false;
  scheduler.acquire({ jobId: "wait-2", clientId: "c2", klass: "heavy" }).then(() => {
    job2Started = true;
  });

  assert.equal(job2Started, false);
  assert.equal(scheduler.status("run-1")?.running, true);

  // Huỷ job đang chạy
  const cancelled = scheduler.cancel("run-1");
  assert.equal(cancelled, true);

  await Promise.resolve();
  await Promise.resolve();

  assert.equal(job2Started, true);
  assert.equal(scheduler.status("wait-2")?.running, true);

  scheduler.destroy();
});

test("7. Chặn khi tổng hàng đợi vượt queueMax (429 queue_full)", async () => {
  const scheduler = new Scheduler({
    queueMax: 2,
    maxHeavy: 1,
    clientQueued: 10,
    freemem: () => 16 * 1024 * 1024 * 1024,
  });

  // Slot 1: Đang chạy (không tính vào queued)
  await scheduler.acquire({ jobId: "j1", clientId: "c1", klass: "heavy" });

  // Job 2: Đang chờ (hàng đợi = 1)
  scheduler.acquire({ jobId: "j2", clientId: "c1", klass: "heavy" }).catch(() => {});

  // Job 3: Đang chờ (hàng đợi = 2)
  scheduler.acquire({ jobId: "j3", clientId: "c2", klass: "heavy" }).catch(() => {});

  // Job 4: Vượt queueMax (2) -> reject ngay lập tức với lỗi queue_full
  await assert.rejects(
    async () => {
      await scheduler.acquire({ jobId: "j4", clientId: "c3", klass: "heavy" });
    },
    (err) => {
      assert.equal(err.code, "queue_full");
      assert.equal(err.retryAfterSec, 60);
      return true;
    }
  );

  scheduler.destroy();
});

test("8. Chặn khi 1 client vượt clientQueued (client_busy)", async () => {
  const scheduler = new Scheduler({
    clientQueued: 2,
    maxHeavy: 1,
    clientRunning: 1,
    freemem: () => 16 * 1024 * 1024 * 1024,
  });

  // Client A xin 1 job chạy
  await scheduler.acquire({ jobId: "a1", clientId: "cA", klass: "heavy" });

  // Client A đưa vào hàng chờ 2 job (đạt clientQueued = 2)
  scheduler.acquire({ jobId: "a2", clientId: "cA", klass: "heavy" }).catch(() => {});
  scheduler.acquire({ jobId: "a3", clientId: "cA", klass: "heavy" }).catch(() => {});

  // Client A xin job thứ 4 -> vượt clientQueued -> reject với client_busy
  await assert.rejects(
    async () => {
      await scheduler.acquire({ jobId: "a4", clientId: "cA", klass: "heavy" });
    },
    (err) => {
      assert.equal(err.code, "client_busy");
      assert.equal(err.retryAfterSec, 30);
      return true;
    }
  );

  // Trong khi đó client B vẫn được xin job bình thường
  let bQueued = false;
  scheduler.acquire({ jobId: "b1", clientId: "cB", klass: "heavy" }).catch(() => {});
  const stB = scheduler.status("b1");
  assert.equal(stB?.running, false);
  assert.equal(stB?.position, 2);

  scheduler.destroy();
});

test("9. ETA tính đúng EWMA và giảm dần khi các job phía trước giải phóng slot", async () => {
  let currentTime = 100000;
  const scheduler = new Scheduler({
    maxHeavy: 2,
    initialEwmaHeavy: 150,
    now: () => currentTime,
    freemem: () => 16 * 1024 * 1024 * 1024,
  });

  // Chiếm hết 2 slot
  const slot1 = await scheduler.acquire({ jobId: "run1", clientId: "c1", klass: "heavy" });
  const slot2 = await scheduler.acquire({ jobId: "run2", clientId: "c2", klass: "heavy" });

  // Xếp hàng 3 job: Q0 (pos 0), Q1 (pos 1), Q2 (pos 2)
  scheduler.acquire({ jobId: "q0", clientId: "c3", klass: "heavy" }).catch(() => {});
  scheduler.acquire({ jobId: "q1", clientId: "c4", klass: "heavy" }).catch(() => {});
  scheduler.acquire({ jobId: "q2", clientId: "c5", klass: "heavy" }).catch(() => {});

  // Công thức: Math.ceil((position + 1) / maxHeavy) * ewma
  // pos 0: ceil(1/2) * 150 = 150s
  // pos 1: ceil(2/2) * 150 = 150s
  // pos 2: ceil(3/2) * 150 = 300s
  assert.equal(scheduler.status("q0")?.position, 0);
  assert.equal(scheduler.status("q0")?.etaSec, 150);

  assert.equal(scheduler.status("q1")?.position, 1);
  assert.equal(scheduler.status("q1")?.etaSec, 150);

  assert.equal(scheduler.status("q2")?.position, 2);
  assert.equal(scheduler.status("q2")?.etaSec, 300);

  // Tiến thời gian đúng 150 giây (bằng EWMA hiện tại) trước khi release slot 1
  currentTime += 150 * 1000;

  // Giải phóng slot 1 -> q0 nhận slot và chạy
  slot1.release();
  await Promise.resolve();

  // q0 chuyển sang running, etaSec = 0
  assert.equal(scheduler.status("q0")?.running, true);
  assert.equal(scheduler.status("q0")?.etaSec, 0);

  // q1 và q2 được đôn lên: q1 lên pos 0 (eta 150), q2 lên pos 1 (eta giảm từ 300 xuống 150)
  assert.equal(scheduler.status("q1")?.position, 0);
  assert.equal(scheduler.status("q1")?.etaSec, 150);

  assert.equal(scheduler.status("q2")?.position, 1);
  assert.equal(scheduler.status("q2")?.etaSec, 150);

  slot2.release();
  scheduler.destroy();
});

test("10. EWMA cập nhật theo duration thực tế sau release", async () => {
  let currentTime = 100000;
  const scheduler = new Scheduler({
    maxHeavy: 1,
    initialEwmaHeavy: 150,
    alpha: 0.3,
    now: () => currentTime,
    freemem: () => 16 * 1024 * 1024 * 1024,
  });

  const slot = await scheduler.acquire({ jobId: "j1", clientId: "c1", klass: "heavy" });

  // Mô phỏng job chạy trong 50 giây
  currentTime += 50 * 1000;
  slot.release();

  // EWMA mới = (1 - 0.3) * 150 + 0.3 * 50 = 105 + 15 = 120
  const estimated = scheduler.estimate({ klass: "heavy", position: 0 });
  assert.equal(estimated, 120);

  scheduler.destroy();
});

test("11. low_ram giữ hàng ở queued với reason low_ram rồi nhả khi RAM phục hồi", async () => {
  let freeBytes = 2000 * 1024 * 1024; // 2000 MB < 2500 MB (low ram)

  const scheduler = new Scheduler({
    maxHeavy: 2,
    ramFloorMB: 2500,
    freemem: () => freeBytes,
    ramRetryIntervalMs: 20, // Chu kỳ ngắn cho test (< 50ms)
  });

  let slotAcquired = false;
  const pJob = scheduler.acquire({ jobId: "mem-job", clientId: "c1", klass: "heavy" }).then(slot => {
    slotAcquired = true;
    return slot;
  });

  await Promise.resolve();

  // Job chưa nhận slot và lý do hoãn là low_ram
  assert.equal(slotAcquired, false);
  const st1 = scheduler.status("mem-job");
  assert.equal(st1?.running, false);
  assert.equal(st1?.reason, "low_ram");

  // RAM phục hồi lên 3200 MB
  freeBytes = 3200 * 1024 * 1024;

  // Chờ timer retry (< 50ms)
  await new Promise(r => setTimeout(r, 30));

  assert.equal(slotAcquired, true);
  const slot = await pJob;
  assert.equal(scheduler.status("mem-job")?.running, true);
  assert.equal(scheduler.status("mem-job")?.reason, null);

  slot.release();
  scheduler.destroy();
});

test("12. low_ram quá 30 phút thì reject với code low_ram", async () => {
  let simulatedTime = 1000000;
  const freeBytes = 1500 * 1024 * 1024; // Luôn thiếu RAM

  const scheduler = new Scheduler({
    maxHeavy: 2,
    ramFloorMB: 2500,
    freemem: () => freeBytes,
    now: () => simulatedTime,
    ramRetryIntervalMs: 20,
    ramMaxWaitMs: 30 * 60 * 1000,
  });

  let rejectedErr = null;
  scheduler.acquire({ jobId: "timeout-job", clientId: "c1", klass: "heavy" }).catch(err => {
    rejectedErr = err;
  });

  await Promise.resolve();
  assert.equal(scheduler.status("timeout-job")?.reason, "low_ram");

  // Mô phỏng thời gian trôi qua hơn 30 phút
  simulatedTime += (30 * 60 * 1000) + 5000;

  // Chờ timer retry
  await new Promise(r => setTimeout(r, 30));

  assert.ok(rejectedErr, "Phải reject sau 30 phút chờ RAM");
  assert.equal(rejectedErr.code, "low_ram");
  assert.equal(scheduler.status("timeout-job"), null);

  scheduler.destroy();
});

test("13. Phát đủ các sự kiện queued, started, finished với payload đúng chuẩn", async () => {
  const scheduler = new Scheduler({
    maxHeavy: 1,
    freemem: () => 16 * 1024 * 1024 * 1024,
  });

  const events = [];
  scheduler.on("queued", e => events.push({ type: "queued", ...e }));
  scheduler.on("started", e => events.push({ type: "started", ...e }));
  scheduler.on("finished", e => events.push({ type: "finished", ...e }));

  const slot1 = await scheduler.acquire({ jobId: "e1", clientId: "client-1", klass: "heavy" });
  slot1.release();

  assert.equal(events.length, 3);
  assert.equal(events[0].type, "queued");
  assert.equal(events[0].jobId, "e1");
  assert.equal(events[0].position, 0);

  assert.equal(events[1].type, "started");
  assert.equal(events[1].jobId, "e1");

  assert.equal(events[2].type, "finished");
  assert.equal(events[2].jobId, "e1");

  scheduler.destroy();
});

test("14. snapshot() trả về đúng định dạng hợp đồng §7", async () => {
  const scheduler = new Scheduler({
    maxHeavy: 2,
    maxLight: 3,
    freemem: () => 8 * 1024 * 1024 * 1024,
  });

  const slotH = await scheduler.acquire({ jobId: "sh-h", clientId: "cH", klass: "heavy", meta: { projectId: "proj-1" } });
  const slotL = await scheduler.acquire({ jobId: "sh-l", clientId: "cL", klass: "light", meta: { projectId: "proj-2" } });

  const snap = scheduler.snapshot();

  assert.deepEqual(snap.budget, { heavy: 2, light: 3 });
  assert.equal(snap.freememMB, 8192);
  assert.equal(snap.diskFreeMB, null);
  assert.ok(typeof snap.now === "number");

  assert.equal(snap.heavy.running.length, 1);
  assert.equal(snap.heavy.running[0].jobId, "sh-h");
  assert.equal(snap.heavy.running[0].projectId, "proj-1");

  assert.equal(snap.light.running.length, 1);
  assert.equal(snap.light.running[0].jobId, "sh-l");
  assert.equal(snap.light.running[0].projectId, "proj-2");

  // Không có khoá trùng "Queued": JSON của /api/queue phải sạch (chỉ một khoá queued)
  assert.deepEqual(Object.keys(snap.heavy).sort(), ["queued", "running"]);
  assert.ok(Array.isArray(snap.heavy.queued));

  slotH.release();
  slotL.release();
  scheduler.destroy();
});
