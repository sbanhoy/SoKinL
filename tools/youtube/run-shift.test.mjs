// Test CLI cho tools/youtube/run-shift.mjs bản 420 dòng (khoá + guard), không mock module.
// Chỉ kiểm thứ hermetic: cú pháp, khoá sống chặn ca, tham số sai. Không gọi YouTube/Drive.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { approve } from "./publish-gate.mjs";

const SCRIPT = path.resolve("tools/youtube/run-shift.mjs");

function runScript(args, extraEnv = {}) {
  return spawnSync(process.execPath, [SCRIPT, ...args], {
    encoding: "utf8",
    timeout: 30000,
    env: { ...process.env, ...extraEnv },
  });
}

test("1. node --check cú pháp pass", () => {
  execFileSync(process.execPath, ["--check", SCRIPT]);
});

test('2. ca 20h · khoá sống thì bỏ qua, in {"skipped":"locked"}, exit 0', () => {
  const lockDir = fs.mkdtempSync(path.join(os.tmpdir(), "run-shift-lock-"));
  fs.writeFileSync(
    path.join(lockDir, "shift-20h.lock"),
    JSON.stringify({ pid: process.pid, at: new Date().toISOString(), shift: "20h" }),
  );
  try {
    const res = runScript(["--shift", "20h"], { RUN_SHIFT_LOCK_DIR: lockDir });
    assert.equal(res.status, 0, res.stderr);
    const lastLine = res.stdout.trim().split("\n").pop();
    const summary = JSON.parse(lastLine);
    assert.equal(summary.ok, true);
    assert.equal(summary.skipped, "locked");
    assert.equal(summary.lock.pid, process.pid);
  } finally {
    fs.rmSync(lockDir, { recursive: true, force: true });
  }
});

test("3. ca không hợp lệ thì exit 2, không đụng khoá", () => {
  const res = runScript(["--shift", "abc"]);
  assert.equal(res.status, 2);
  assert.match(res.stderr, /Cú pháp/);
});

// ─────────────────────────────────────────────────────────────────────────────
// Test bằng workspace giả (RUN_SHIFT_ROOT): không đụng queue thật, không gọi mạng.
// ─────────────────────────────────────────────────────────────────────────────
const vn = (d = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
const TODAY = vn();
const YESTERDAY = vn(new Date(Date.now() - 86400000));

function makeRoot(queue) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "run-shift-root-"));
  fs.mkdirSync(path.join(root, ".agents/state"), { recursive: true });
  fs.writeFileSync(path.join(root, ".agents/state/daily-publish-queue.json"), JSON.stringify(queue, null, 2));
  fs.writeFileSync(
    path.join(root, ".agents/state/sokinl-intelligence-ledger.json"),
    JSON.stringify({ kitOrder: ["a", "b", "farm", "tech"] }),
  );
  return root;
}

function runFixture(root, args) {
  const lockDir = fs.mkdtempSync(path.join(os.tmpdir(), "run-shift-lock-"));
  const res = spawnSync(process.execPath, [SCRIPT, ...args], {
    encoding: "utf8",
    timeout: 60000,
    env: { ...process.env, RUN_SHIFT_ROOT: root, RUN_SHIFT_LOCK_DIR: lockDir },
  });
  const last = res.stdout.trim().split("\n").pop();
  let summary = null;
  try {
    summary = JSON.parse(last);
  } catch {
    summary = null;
  }
  return { res, summary, root, lockDir };
}

function cleanup(t) {
  fs.rmSync(t.root, { recursive: true, force: true });
  fs.rmSync(t.lockDir, { recursive: true, force: true });
}

function queueBase(over = {}) {
  return {
    currentDate: YESTERDAY,
    dayIndex: 2,
    kitId: "farm",
    kitTitle: "farm",
    status: "UPLOADED_PUBLIC",
    round: 1,
    candidates: { candidate_6h: { status: "REJECTED" }, candidate_17h: { status: "WINNER" } },
    selectedWinner: {
      kitId: "farm",
      status: "UPLOADED_PUBLIC",
      youtubeId: "9KBSdCDFRlE",
      uploadedAt: new Date().toISOString(),
    },
    nextDay: { date: TODAY, dayIndex: 3, round: 1, kitId: "tech", kitTitle: "tech", candidate_6h: null, candidate_17h: null },
    ...over,
  };
}

const readQueue = (root) => JSON.parse(fs.readFileSync(path.join(root, ".agents/state/daily-publish-queue.json"), "utf8"));

test("4. ca 00h xoay bình thường khi hôm qua đã đăng xong (UPLOADED_PUBLIC)", () => {
  const t = runFixture(makeRoot(queueBase()), ["--shift", "00h"]);
  try {
    assert.equal(t.res.status, 0, t.res.stderr);
    assert.equal(t.summary.action, "rotate");
    const q = readQueue(t.root);
    assert.equal(q.currentDate, TODAY, "currentDate phải là ngày của nextDay");
    assert.equal(q.status, "AWAITING_06H_BASIC");
    assert.equal(q.selectedWinner, null);
    assert.equal(q.previousDayWinner.youtubeId, "9KBSdCDFRlE");
    assert.equal(q.skippedDays, undefined, "ngày thành công không được ghi vào skippedDays");
  } finally {
    cleanup(t);
  }
});

test("5. ca 00h không xoay lần 2 trong cùng ngày", () => {
  const t = runFixture(makeRoot(queueBase({ currentDate: TODAY })), ["--shift", "00h"]);
  try {
    assert.equal(t.summary.action, "keep");
    assert.equal(t.summary.reason, "already-rotated-today");
    assert.equal(readQueue(t.root).currentDate, TODAY);
  } finally {
    cleanup(t);
  }
});

test("6. ca 00h xoay qua ngày hỏng nguồn để vòng quay không chết (missing_source_render)", () => {
  const q0 = queueBase({
    status: "AWAITING_06H_BASIC",
    selectedWinner: null,
    candidates: { candidate_6h: null, candidate_17h: null },
    failedRenderKits: [{ kitId: "farm", shift: "06h", reason: "missing_source_render", at: new Date().toISOString() }],
  });
  const t = runFixture(makeRoot(q0), ["--shift", "00h"]);
  try {
    assert.equal(t.summary.action, "rotate", "phải xoay tiếp, không kẹt ngày hỏng");
    assert.equal(t.summary.skippedPrevious, "farm");
    assert.equal(t.summary.reason, "missing_source_render");
    const q = readQueue(t.root);
    assert.equal(q.currentDate, TODAY);
    assert.equal(q.kitId, "tech");
    assert.equal(q.skippedDays.length, 1);
    assert.equal(q.skippedDays[0].kitId, "farm");
    assert.equal(q.skippedDays[0].reason, "missing_source_render");
  } finally {
    cleanup(t);
  }
});

test("7. ca 00h không tự xoay qua ngày lỗi cũ (không phải hôm nay) khi chưa đăng", () => {
  const q0 = queueBase({
    status: "AWAITING_17H_PRO_AND_AB_SELECTION",
    selectedWinner: null,
    failedRenderKits: [{ kitId: "farm", shift: "06h", reason: "missing_source_render", at: "2026-01-01T00:00:00.000Z" }],
  });
  const t = runFixture(makeRoot(q0), ["--shift", "00h"]);
  try {
    assert.equal(t.summary.action, "keep");
    assert.equal(readQueue(t.root).status, "AWAITING_17H_PRO_AND_AB_SELECTION");
  } finally {
    cleanup(t);
  }
});

test("8. ca 06h thiếu mẫu 9:16 thì ghi failedRenderKits (không lấy bừa bản 16:9)", () => {
  const root = makeRoot(
    queueBase({
      status: "AWAITING_06H_BASIC",
      kitId: "profile-intro",
      selectedWinner: null,
      nextDay: { date: TODAY, dayIndex: 3, round: 1, kitId: "tech", kitTitle: "tech" },
    }),
  );
  // Có bản 16:9 trong thư mục kit, nhưng KHÔNG có bản dọc 9:16 -> phải coi là hỏng nguồn
  fs.mkdirSync(path.join(root, "out/g3-samples/profile-intro"), { recursive: true });
  fs.writeFileSync(path.join(root, "out/g3-samples/profile-intro/master-16x9.mp4"), "not-a-real-video");
  const t = runFixture(root, ["--shift", "06h"]);
  try {
    assert.equal(t.res.status, 0, t.res.stderr);
    assert.equal(t.summary.action, "failed");
    assert.equal(t.summary.reason, "missing_source_render");
    const q = readQueue(t.root);
    assert.equal(q.failedRenderKits.length, 1);
    assert.equal(q.failedRenderKits[0].kitId, "profile-intro");
  } finally {
    cleanup(t);
  }
});

test("9. ca 00h KHÔNG tự xoay qua ngày khi lỗi do Gemini/Studio ghi (không phải hỏng nguồn ffmpeg)", () => {
  const q0 = queueBase({
    status: "AWAITING_17H_PRO_AND_AB_SELECTION",
    selectedWinner: null,
    failedRenderKits: [{ kitId: "farm", shift: "gemini-web", reason: "studio_render_error", at: new Date().toISOString() }],
  });
  const t = runFixture(makeRoot(q0), ["--shift", "00h"]);
  try {
    assert.equal(t.summary.action, "keep", "lỗi của người dựng khác thì để người xử lý, không bỏ ngày");
    assert.equal(readQueue(t.root).currentDate, YESTERDAY);
  } finally {
    cleanup(t);
  }
});

test("10. ca 00h vẫn xoay khi failedRenderKits do ca 06h ffmpeg ghi hôm nay", () => {
  const q0 = queueBase({
    status: "AWAITING_06H_BASIC",
    selectedWinner: null,
    failedRenderKits: [{ kitId: "farm", shift: "06h", reason: "missing_source_render", at: new Date().toISOString() }],
  });
  const t = runFixture(makeRoot(q0), ["--shift", "00h"]);
  try {
    assert.equal(t.summary.action, "rotate");
  } finally {
    cleanup(t);
  }
});

// ─── Cổng duyệt + unlisted (14/11/2026): ca 20h chỉ đăng khi video đã được anh duyệt ───
const uploadRecorder = (root) => path.join(root, "upload-called.json");
const uploadCalled = (root) =>
  fs.existsSync(uploadRecorder(root)) ? JSON.parse(fs.readFileSync(uploadRecorder(root), "utf8")) : null;

/** Workspace giả cho ca 20h: có video thật, upload.mjs/metrics.mjs/drive.mjs GIẢ (không gọi mạng). */
function make20hFixture(winnerOver = {}) {
  const root = makeRoot(
    queueBase({
      status: "READY_FOR_20H_UPLOAD",
      selectedWinner: {
        kitId: "farm",
        status: "READY_FOR_20H_UPLOAD",
        version: "v2",
        videoPath: "tmp/w.mp4",
        driveFileId: "x",
        ...winnerOver,
      },
      nextDay: { date: TODAY, dayIndex: 3, round: 1, kitId: "tech", kitTitle: "tech" },
    }),
  );
  fs.mkdirSync(path.join(root, "tmp"), { recursive: true });
  fs.writeFileSync(path.join(root, "tmp/w.mp4"), "VIDEO-BYTES-1");
  fs.mkdirSync(path.join(root, "tools/youtube"), { recursive: true });
  fs.mkdirSync(path.join(root, "tools/gdrive"), { recursive: true });
  fs.writeFileSync(
    path.join(root, "tools/youtube/upload.mjs"),
    'import fs from "node:fs";\n' +
      'fs.writeFileSync("upload-called.json", JSON.stringify(process.argv.slice(2)));\n' +
      'console.log(JSON.stringify({ ok: true }));\n',
  );
  fs.writeFileSync(path.join(root, "tools/youtube/metrics.mjs"), 'console.log("{}");\n');
  fs.writeFileSync(path.join(root, "tools/gdrive/drive.mjs"), "process.exit(1);\n");
  return root;
}

test("11. ca 20h chưa duyệt: action=awaiting-approval, KHÔNG gọi upload.mjs, queue giữ READY", () => {
  const root = make20hFixture();
  const t = runFixture(root, ["--shift", "20h"]);
  try {
    assert.equal(t.res.status, 0, t.res.stderr);
    assert.equal(t.summary.action, "awaiting-approval", JSON.stringify(t.summary));
    assert.equal(t.summary.reason, "no-approval");
    assert.equal(t.summary.videoPath, "tmp/w.mp4");
    assert.equal(uploadCalled(root), null, "chưa duyệt thì không được gọi upload.mjs");
    assert.match(t.res.stdout, /Chờ anh duyệt: node tools\/youtube\/publish-gate\.mjs approve --video tmp\/w\.mp4/);
    const q = readQueue(root);
    assert.equal(q.status, "READY_FOR_20H_UPLOAD");
    assert.equal(q.selectedWinner.status, "READY_FOR_20H_UPLOAD");
  } finally {
    cleanup(t);
  }
});

test("12. ca 20h đã duyệt đúng bản: đăng unlisted, queue=UPLOADED_UNLISTED, lần 2 không đăng lại", () => {
  const root = make20hFixture();
  const t = runFixture(root, ["--shift", "20h"]);
  try {
    const a = approve({ videoPath: "tmp/w.mp4", root, by: "anh" });
    assert.equal(a.ok, true);
    const r = runFixture(root, ["--shift", "20h"]);
    assert.equal(r.res.status, 0, r.res.stderr);
    assert.equal(r.summary.action, "uploaded", JSON.stringify(r.summary));
    const called = uploadCalled(root);
    assert.ok(Array.isArray(called), "đã duyệt thì phải gọi upload.mjs");
    assert.ok(!called.includes("--public"), JSON.stringify(called));
    assert.equal(called[called.indexOf("--privacy") + 1], "unlisted");
    const q = readQueue(root);
    assert.equal(q.status, "UPLOADED_UNLISTED");
    assert.equal(q.selectedWinner.status, "UPLOADED_UNLISTED");
    assert.equal(q.selectedWinner.youtubeUploadStatus, "UPLOADED_UNLISTED");

    fs.rmSync(uploadRecorder(root));
    const again = runFixture(root, ["--shift", "20h"]);
    assert.equal(uploadCalled(root), null, "chạy lại sau khi đã đăng thì không đăng lần 2");
    assert.equal(again.summary.action, "skip-upload");
  } finally {
    cleanup(t);
  }
});

test("13. video bị đổi sau khi duyệt: chờ duyệt lại, không đăng", () => {
  const root = make20hFixture();
  const t = runFixture(root, ["--shift", "20h"]);
  try {
    approve({ videoPath: "tmp/w.mp4", root });
    fs.writeFileSync(path.join(root, "tmp/w.mp4"), "VIDEO-BYTES-2-DA-DOI");
    const r = runFixture(root, ["--shift", "20h"]);
    assert.equal(r.summary.action, "awaiting-approval");
    assert.equal(r.summary.reason, "no-approval");
    assert.equal(uploadCalled(root), null);
  } finally {
    cleanup(t);
  }
});

test("14. ca 00h xoay khi hôm qua đã đăng unlisted (UPLOADED_UNLISTED)", () => {
  const q0 = queueBase({
    status: "UPLOADED_UNLISTED",
    selectedWinner: {
      kitId: "farm",
      status: "UPLOADED_UNLISTED",
      youtubeId: "9KBSdCDFRlE",
      uploadedAt: new Date().toISOString(),
    },
  });
  const t = runFixture(makeRoot(q0), ["--shift", "00h"]);
  try {
    assert.equal(t.res.status, 0, t.res.stderr);
    assert.equal(t.summary.action, "rotate", JSON.stringify(t.summary));
    const q = readQueue(t.root);
    assert.equal(q.currentDate, TODAY);
    assert.equal(q.status, "AWAITING_06H_BASIC");
    assert.equal(q.previousDayWinner.status, "UPLOADED_UNLISTED");
  } finally {
    cleanup(t);
  }
});

// ─── P01c (24/11/2026): ca 00h có lối ra khi anh bỏ hoặc chờ duyệt quá hạn ───
function writeLedger(root, extra) {
  fs.writeFileSync(
    path.join(root, ".agents/state/sokinl-intelligence-ledger.json"),
    JSON.stringify({ kitOrder: ["a", "b", "farm", "tech"], ...extra }),
  );
}

/** Ngày VN cách hôm nay `n` ngày. */
const daysAgo = (n) => vn(new Date(Date.now() - n * 86400000));

function awaitingQueue(over = {}) {
  return queueBase({
    status: "READY_FOR_20H_UPLOAD",
    selectedWinner: {
      kitId: "farm",
      status: "READY_FOR_20H_UPLOAD",
      version: "v2",
      videoPath: "tmp/Ngay02_farm_v2.mp4",
      rubricScore100: 72.5,
      baselineDiem: 61,
    },
    ...over,
  });
}

test("15. ca 00h xoay khi anh đã bỏ ngày (owner-skip), giữ previousDayWinner", () => {
  const q0 = awaitingQueue({
    ownerDecision: { action: "skip", dayIndex: 2, kitId: "farm", at: new Date().toISOString(), by: "anh", note: "bỏ Ngày 2" },
    previousDayWinner: { kitId: "old", status: "UPLOADED_PUBLIC" },
  });
  const t = runFixture(makeRoot(q0), ["--shift", "00h"]);
  try {
    assert.equal(t.res.status, 0, t.res.stderr);
    assert.equal(t.summary.action, "rotate", JSON.stringify(t.summary));
    assert.equal(t.summary.reason, "owner-skip");
    const q = readQueue(t.root);
    assert.equal(q.currentDate, TODAY);
    assert.equal(q.dayIndex, 3);
    assert.equal(q.kitId, "tech");
    assert.equal(q.skippedDays.length, 1);
    assert.equal(q.skippedDays[0].reason, "owner-skip");
    assert.equal(q.skippedDays[0].videoPath, "tmp/Ngay02_farm_v2.mp4");
    assert.equal(q.ownerDecision, undefined, "xoay xong phải xoá quyết định bỏ của ngày cũ");
    assert.equal(q.previousDayWinner.kitId, "old", "ngày bị bỏ không được ghi đè previousDayWinner");
  } finally {
    cleanup(t);
  }
});

test("16. ca 00h xoay khi chờ duyệt quá hạn (approval-expired)", () => {
  const q0 = awaitingQueue({
    awaitingApprovalSince: `${daysAgo(3)}T10:00:00.000Z`,
    awaitingApprovalDayIndex: 2,
    previousDayWinner: { kitId: "old", status: "UPLOADED_PUBLIC" },
  });
  const t = runFixture(makeRoot(q0), ["--shift", "00h"]);
  try {
    assert.equal(t.res.status, 0, t.res.stderr);
    assert.equal(t.summary.action, "rotate", JSON.stringify(t.summary));
    assert.equal(t.summary.reason, "approval-expired");
    const q = readQueue(t.root);
    assert.equal(q.currentDate, TODAY);
    assert.equal(q.kitId, "tech");
    assert.equal(q.skippedDays.length, 1);
    assert.equal(q.skippedDays[0].reason, "approval-expired");
    assert.equal(q.skippedDays[0].kitId, "farm");
    assert.equal(q.awaitingApprovalSince, undefined);
    assert.equal(q.awaitingApprovalDayIndex, undefined);
    assert.equal(q.previousDayWinner.kitId, "old");
  } finally {
    cleanup(t);
  }
});

test("17. ca 00h giữ nguyên khi mới chờ duyệt 1 ngày (chưa quá hạn)", () => {
  const q0 = awaitingQueue({
    awaitingApprovalSince: `${daysAgo(1)}T10:00:00.000Z`,
    awaitingApprovalDayIndex: 2,
  });
  const t = runFixture(makeRoot(q0), ["--shift", "00h"]);
  try {
    assert.equal(t.summary.action, "keep", JSON.stringify(t.summary));
    assert.equal(q0.awaitingApprovalSince, readQueue(t.root).awaitingApprovalSince);
    assert.equal(readQueue(t.root).currentDate, YESTERDAY);
  } finally {
    cleanup(t);
  }
});

test("18. approvalMaxDays=0 thì ca 00h không xoay vì quá hạn duyệt", () => {
  const root = makeRoot(
    awaitingQueue({
      awaitingApprovalSince: `${daysAgo(9)}T10:00:00.000Z`,
      awaitingApprovalDayIndex: 2,
    }),
  );
  writeLedger(root, { loopConfig: { approvalMaxDays: 0 } });
  const t = runFixture(root, ["--shift", "00h"]);
  try {
    assert.equal(t.summary.action, "keep", JSON.stringify(t.summary));
    assert.equal(readQueue(root).currentDate, YESTERDAY);
    assert.equal(readQueue(root).skippedDays, undefined);
  } finally {
    cleanup(t);
  }
});

test("19. ca 20h đặt awaitingApprovalSince một lần, chạy lại không đổi", () => {
  const root = make20hFixture({ title: "Nông sản sạch", rubricScore100: 72.5, baselineDiem: 61 });
  const t = runFixture(root, ["--shift", "20h"]);
  try {
    assert.equal(t.res.status, 0, t.res.stderr);
    assert.equal(t.summary.action, "awaiting-approval");
    assert.equal(t.summary.dayIndex, 2);
    assert.equal(t.summary.title, "Nông sản sạch");
    assert.equal(t.summary.score, 72.5);
    assert.equal(t.summary.baseline, 61);
    assert.equal(t.summary.waitingDays, 0);
    assert.equal(t.summary.approvalMaxDays, 2);
    assert.equal(t.summary.approveCmd, "node tools/youtube/publish-gate.mjs approve --current");
    const first = readQueue(root);
    assert.ok(!Number.isNaN(Date.parse(first.awaitingApprovalSince)), "since phải là ISO parse được");
    assert.equal(first.awaitingApprovalDayIndex, 2);

    const again = runFixture(root, ["--shift", "20h"]);
    assert.equal(again.summary.action, "awaiting-approval");
    assert.equal(readQueue(root).awaitingApprovalSince, first.awaitingApprovalSince, "chạy lại không được đổi mốc chờ");
  } finally {
    cleanup(t);
  }
});

test("20. metrics giả exit 1: in 'Metrics LỖI', metricsOk=false, che token", () => {
  const root = make20hFixture();
  fs.writeFileSync(
    path.join(root, "tools/youtube/metrics.mjs"),
    'process.stderr.write("boom sk-abcdefghijklmnop\\n"); process.exit(1);\n',
  );
  const t = runFixture(root, ["--shift", "20h"]);
  try {
    assert.equal(t.res.status, 0, t.res.stderr);
    assert.equal(t.summary.metricsOk, false, JSON.stringify(t.summary));
    assert.match(t.res.stdout, /\[20h\] Metrics LỖI rc=1/);
    assert.ok(!t.res.stdout.includes("sk-abcdefghijklmnop"), "không được in token thô");
  } finally {
    cleanup(t);
  }
});

