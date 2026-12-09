// tools/youtube/publish-gate.test.mjs — test cổng duyệt đăng YouTube (hermetic: chỉ thư mục tạm).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { approvalsDirFor, sha256File, approve, checkApproval, queueFileFor, readQueueAt, pendingInfo, skipCurrent } from "./publish-gate.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.join(HERE, "publish-gate.mjs");
const WS = path.resolve(HERE, "..", "..");

function makeRoot(bytes = "VIDEO-BYTES-1") {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pubgate-test-"));
  fs.mkdirSync(path.join(root, "tmp"), { recursive: true });
  fs.writeFileSync(path.join(root, "tmp/w.mp4"), bytes);
  return root;
}

function cleanup(root) {
  fs.rmSync(root, { recursive: true, force: true });
}

test("1. approvalsDirFor trỏ đúng .agents/state/approvals/youtube", () => {
  assert.equal(approvalsDirFor("/x"), path.join("/x", ".agents/state/approvals/youtube"));
});

test("2. sha256File: hex 64 ký tự, cùng nội dung cùng mã, đổi nội dung đổi mã", () => {
  const root = makeRoot();
  try {
    const a = sha256File(path.join(root, "tmp/w.mp4"));
    assert.match(a, /^[0-9a-f]{64}$/);
    assert.equal(sha256File(path.join(root, "tmp/w.mp4")), a);
    fs.writeFileSync(path.join(root, "tmp/w.mp4"), "KHAC");
    assert.notEqual(sha256File(path.join(root, "tmp/w.mp4")), a);
  } finally {
    cleanup(root);
  }
});

test("3. chưa duyệt: no-approval, không tạo thư mục duyệt", () => {
  const root = makeRoot();
  try {
    const r = checkApproval({ videoPath: "tmp/w.mp4", root });
    assert.deepEqual(
      { ok: r.ok, reason: r.reason, len: r.sha256.length },
      { ok: false, reason: "no-approval", len: 64 },
    );
    assert.equal(fs.existsSync(approvalsDirFor(root)), false);
  } finally {
    cleanup(root);
  }
});

test("4. video không có: video-missing, không throw kể cả tham số rỗng", () => {
  const root = makeRoot();
  try {
    assert.equal(checkApproval({ videoPath: "tmp/khong-co.mp4", root }).reason, "video-missing");
    assert.equal(checkApproval({ videoPath: "", root }).reason, "video-missing");
    assert.equal(checkApproval({}).reason, "video-missing");
    assert.equal(checkApproval({ videoPath: "tmp/w.mp4", root: path.join(root, "khong-co-root") }).reason, "video-missing");
  } finally {
    cleanup(root);
  }
});

test("5. approve ghi <sha256>.json đủ trường và check duyệt được", () => {
  const root = makeRoot();
  try {
    const a = approve({ videoPath: "tmp/w.mp4", root, by: "anh Long", note: "duyệt tay" });
    assert.equal(a.ok, true);
    assert.equal(a.file, path.join(approvalsDirFor(root), `${a.sha256}.json`));
    const rec = JSON.parse(fs.readFileSync(a.file, "utf8"));
    assert.equal(rec.sha256, a.sha256);
    assert.equal(rec.videoPath, "tmp/w.mp4");
    assert.equal(rec.by, "anh Long");
    assert.equal(rec.note, "duyệt tay");
    assert.ok(!Number.isNaN(Date.parse(rec.approvedAt)), "approvedAt phải là ISO parse được");
    const r = checkApproval({ videoPath: "tmp/w.mp4", root });
    assert.deepEqual({ ok: r.ok, reason: r.reason }, { ok: true, reason: "approved" });
    assert.equal(r.sha256, a.sha256);
  } finally {
    cleanup(root);
  }
});

test("6. mặc định by=anh, note rỗng", () => {
  const root = makeRoot();
  try {
    const a = approve({ videoPath: "tmp/w.mp4", root });
    const rec = JSON.parse(fs.readFileSync(a.file, "utf8"));
    assert.equal(rec.by, "anh");
    assert.equal(rec.note, "");
  } finally {
    cleanup(root);
  }
});

test("7. video đổi nội dung sau khi duyệt: không còn duyệt", () => {
  const root = makeRoot();
  try {
    approve({ videoPath: "tmp/w.mp4", root });
    fs.writeFileSync(path.join(root, "tmp/w.mp4"), "BAN-DA-DOI");
    const r = checkApproval({ videoPath: "tmp/w.mp4", root });
    assert.equal(r.ok, false);
    assert.equal(r.reason, "no-approval");
  } finally {
    cleanup(root);
  }
});

test("8. phiếu duyệt hỏng JSON hoặc sha bên trong lệch: bad-approval, không throw", () => {
  const root = makeRoot();
  try {
    const sha = sha256File(path.join(root, "tmp/w.mp4"));
    const file = path.join(approvalsDirFor(root), `${sha}.json`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, "{hong");
    assert.equal(checkApproval({ videoPath: "tmp/w.mp4", root }).reason, "bad-approval");
    fs.writeFileSync(file, JSON.stringify({ sha256: "0".repeat(64), by: "anh" }));
    assert.equal(checkApproval({ videoPath: "tmp/w.mp4", root }).reason, "bad-approval");
    fs.writeFileSync(file, "null");
    assert.equal(checkApproval({ videoPath: "tmp/w.mp4", root }).reason, "bad-approval");
  } finally {
    cleanup(root);
  }
});

test("9. đường dẫn tuyệt đối và root tuyệt đối đều nhận", () => {
  const root = makeRoot();
  try {
    approve({ videoPath: "tmp/w.mp4", root });
    const r = checkApproval({ videoPath: path.join(root, "tmp/w.mp4"), root: path.resolve(root) });
    assert.equal(r.ok, true);
  } finally {
    cleanup(root);
  }
});

test("10. approve video thiếu: video-missing, không ghi gì", () => {
  const root = makeRoot();
  try {
    const r = approve({ videoPath: "tmp/khong-co.mp4", root });
    assert.deepEqual(r, { ok: false, reason: "video-missing" });
    assert.equal(fs.existsSync(approvalsDirFor(root)), false);
  } finally {
    cleanup(root);
  }
});

test("11. CLI trên workspace giả: status 1 -> approve 0 -> status 0, chỉ ghi trong RUN_SHIFT_ROOT", () => {
  const root = makeRoot();
  const realDir = path.join(WS, ".agents/state/approvals/youtube");
  const before = fs.existsSync(realDir) ? fs.readdirSync(realDir).sort() : null;
  const cli = (args) =>
    spawnSync(process.execPath, [CLI, ...args], {
      encoding: "utf8",
      timeout: 20000,
      env: { ...process.env, RUN_SHIFT_ROOT: root },
    });
  try {
    let r = cli(["status", "--video", "tmp/w.mp4"]);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.equal(JSON.parse(r.stdout.trim()).reason, "no-approval");

    r = cli(["approve", "--video", "tmp/w.mp4", "--by", "anh", "--note", "duyệt ca đêm"]);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const a = JSON.parse(r.stdout.trim());
    assert.equal(a.ok, true);

    r = cli(["status", "--video", "tmp/w.mp4"]);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.equal(JSON.parse(r.stdout.trim()).reason, "approved");

    r = cli(["approve", "--video", "tmp/khong-co.mp4"]);
    assert.notEqual(r.status, 0);
    assert.equal(JSON.parse(r.stdout.trim()).reason, "video-missing");

    assert.equal(fs.readdirSync(approvalsDirFor(root)).length, 1);
    const after = fs.existsSync(realDir) ? fs.readdirSync(realDir).sort() : null;
    assert.deepEqual(after, before, "CLI không được ghi vào thư mục duyệt thật");
  } finally {
    cleanup(root);
  }
});

function makeQueue(root, patch = {}) {
  const queueFile = queueFileFor(root);
  fs.mkdirSync(path.dirname(queueFile), { recursive: true });
  const queue = {
    currentDate: "2026-11-12",
    dayIndex: 5,
    kitId: "option-compare",
    status: "READY_FOR_20H_UPLOAD",
    dayTopic: { title: "Ba dụng cụ pha cà phê" },
    selectedWinner: {
      status: "READY_FOR_20H_UPLOAD",
      videoPath: "tmp/w.mp4",
      rubricScore100: 55.5,
      baselineDiem: 69.3,
      deltaVsBaseline: -13.8,
    },
    ...patch,
  };
  fs.writeFileSync(queueFile, JSON.stringify(queue, null, 2) + "\n");
  return queue;
}

test("12. readQueueAt: đọc queue; thiếu file, JSON hỏng, shape lạ -> null, không throw", () => {
  const root = makeRoot();
  try {
    assert.equal(readQueueAt(root), null);
    fs.mkdirSync(path.join(root, ".agents/state"), { recursive: true });
    const file = queueFileFor(root);
    fs.writeFileSync(file, "{hong");
    assert.equal(readQueueAt(root), null);
    fs.writeFileSync(file, "[]");
    assert.equal(readQueueAt(root), null);
    makeQueue(root);
    assert.equal(readQueueAt(root).dayIndex, 5);
  } finally {
    cleanup(root);
  }
});

test("13. pendingInfo: bản chờ đăng trả đủ trường; approved bám phiếu duyệt", () => {
  const root = makeRoot();
  try {
    makeQueue(root);
    const info = pendingInfo({ root });
    assert.deepEqual(
      {
        pending: info.pending,
        dayIndex: info.dayIndex,
        kitId: info.kitId,
        title: info.title,
        rubricScore100: info.rubricScore100,
        baselineDiem: info.baselineDiem,
        deltaVsBaseline: info.deltaVsBaseline,
        videoPath: info.videoPath,
        approved: info.approved,
        decision: info.ownerDecision,
      },
      {
        pending: true,
        dayIndex: 5,
        kitId: "option-compare",
        title: "Ba dụng cụ pha cà phê",
        rubricScore100: 55.5,
        baselineDiem: 69.3,
        deltaVsBaseline: -13.8,
        videoPath: "tmp/w.mp4",
        approved: false,
        decision: null,
      },
    );
    assert.match(info.sha256, /^[0-9a-f]{64}$/);
    approve({ videoPath: "tmp/w.mp4", root, by: "anh" });
    assert.equal(pendingInfo({ root }).approved, true);
    assert.equal(pendingInfo({ root }).sha256, info.sha256);
  } finally {
    cleanup(root);
  }
});

test("14. pendingInfo: không queue, đã đăng, đã skip -> pending=false, không throw", () => {
  const root = makeRoot();
  try {
    assert.deepEqual(pendingInfo({ root }), {
      pending: false, dayIndex: null, kitId: null, title: null, rubricScore100: null,
      baselineDiem: null, deltaVsBaseline: null, videoPath: null, sha256: null,
      approved: false, ownerDecision: null,
    });
    makeQueue(root, { status: "UPLOADED_UNLISTED" });
    assert.equal(pendingInfo({ root }).pending, false);
    makeQueue(root);
    assert.equal(skipCurrent({ root, by: "anh", note: "bỏ Ngày 5" }).ok, true);
    assert.equal(pendingInfo({ root }).pending, false);
    assert.equal(pendingInfo({ root }).ownerDecision.action, "skip");
  } finally {
    cleanup(root);
  }
});

test("15. skipCurrent ghi ownerDecision qua saveQueue: đủ trường, giữ status, có bản sao lưu", () => {
  const root = makeRoot();
  const before = readQueueAt(root);
  try {
    makeQueue(root);
    const r = skipCurrent({ root, by: "anh", note: "bỏ Ngày 5" });
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.ok(r.backup && fs.existsSync(r.backup), "phải có file sao lưu queue");
    assert.match(path.basename(r.backup), /^queue\.bak-/);
    const q = readQueueAt(root);
    assert.equal(q.status, "READY_FOR_20H_UPLOAD", "skip không được tự đổi status");
    assert.equal(q.dayIndex, 5);
    assert.equal(q.ownerDecision.action, "skip");
    assert.equal(q.ownerDecision.dayIndex, 5);
    assert.equal(q.ownerDecision.kitId, "option-compare");
    assert.equal(q.ownerDecision.by, "anh");
    assert.equal(q.ownerDecision.note, "bỏ Ngày 5");
    assert.ok(!Number.isNaN(Date.parse(q.ownerDecision.at)), "at phải là ISO parse được");
    assert.equal(before, null, "chưa ghi queue trước khi gọi skip");
  } finally {
    cleanup(root);
  }
});

test("16. skipCurrent từ chối đã đăng/không queue; CLI pending + skip --current đi đúng đường", () => {
  const root = makeRoot();
  try {
    const none = skipCurrent({ root });
    assert.deepEqual(none, { ok: false, reason: "no-queue" });
    assert.equal(fs.existsSync(queueFileFor(root)), false, "không được tạo queue khi chưa có");

    makeQueue(root, { status: "UPLOADED_UNLISTED" });
    const refused = skipCurrent({ root, by: "anh" });
    assert.equal(refused.ok, false);
    assert.equal(refused.reason, "already-uploaded");
    assert.equal(readQueueAt(root).ownerDecision, undefined);

    makeQueue(root);
    const cli = (args) =>
      spawnSync(process.execPath, [CLI, ...args], {
        encoding: "utf8",
        timeout: 20000,
        env: { ...process.env, RUN_SHIFT_ROOT: root },
      });
    let out = cli(["pending"]);
    assert.equal(out.status, 0, out.stdout + out.stderr);
    assert.equal(JSON.parse(out.stdout.trim()).pending, true);

    out = cli(["skip", "--current", "--by", "anh", "--note", "bỏ Ngày 5"]);
    assert.equal(out.status, 0, out.stdout + out.stderr);
    assert.equal(JSON.parse(out.stdout.trim()).ok, true);
    assert.equal(readQueueAt(root).ownerDecision.dayIndex, 5);

    out = cli(["pending"]);
    assert.equal(out.status, 0, out.stdout + out.stderr);
    assert.equal(JSON.parse(out.stdout.trim()).pending, false);
  } finally {
    cleanup(root);
  }
});
