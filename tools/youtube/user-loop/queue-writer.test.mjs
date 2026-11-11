// Test queue-writer (offline): chỉ đụng queue giả trong thư mục tạm, không đụng queue thật.
// Chạy: node --test tools/youtube/user-loop/queue-writer.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { writeCandidate, pickWinner, alreadyDone, titleFor, recordTopicUse } from "./queue-writer.mjs";

const TODAY = "2026-11-10";

function makeQueue(over = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "userloop-queue-"));
  const file = path.join(dir, ".agents/state/daily-publish-queue.json");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const queue = {
    currentDate: TODAY,
    dayIndex: 2,
    kitId: "farm",
    kitTitle: "Bán nông sản",
    status: "AWAITING_17H_PRO_AND_AB_SELECTION",
    candidates: {
      candidate_6h: {
        version: "v1_6h_Basic",
        videoPath: "tmp/Ngay02_farm_v1_6h_Basic.mp4",
        durationSec: 17.5,
        status: "READY_FOR_17H_COMPARISON",
        rubricThamMyV1_1: { diem: 70 },
      },
      candidate_17h: null,
    },
    selectedWinner: null,
    ...over,
  };
  fs.writeFileSync(file, JSON.stringify(queue, null, 2) + "\n");
  return { dir, file, queue };
}

const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

test("1. writeCandidate thêm candidate_17h và đổi status", () => {
  const q = makeQueue();
  try {
    const entry = {
      version: "v2_17h_Pro",
      videoPath: "tmp/Ngay02_farm_v2_17h_Pro.mp4",
      filePath: "tmp/Ngay02_farm_v2_17h_Pro.mp4",
      durationSec: 33.2,
      topic: "Bán nông sản: lợi ích rõ ràng khách nhận được",
      projectId: "abc-123",
      builtBy: "user-loop",
      builtDate: TODAY,
    };
    const res = writeCandidate({ queueFile: q.file, shift: "17h", entry, root: q.dir });
    assert.equal(res.ok, true);
    const after = readJson(q.file);
    assert.equal(after.candidates.candidate_17h.projectId, "abc-123");
    assert.equal(after.candidates.candidate_17h.durationSec, 33.2);
    assert.equal(after.status, "AWAITING_AB_SELECTION");
    assert.equal(after.candidates.candidate_6h.rubricThamMyV1_1.diem, 70, "không được mất candidate_6h");
  } finally {
    fs.rmSync(q.dir, { recursive: true, force: true });
  }
});

test("2. writeCandidate tạo file .bak TRƯỚC khi ghi", () => {
  const q = makeQueue();
  try {
    const res = writeCandidate({
      queueFile: q.file,
      shift: "17h",
      entry: { version: "v2_17h_Pro", videoPath: "tmp/x.mp4", builtBy: "user-loop", builtDate: TODAY },
      root: q.dir,
    });
    assert.match(res.backup, /queue\.bak-\d{4}/);
    assert.equal(fs.existsSync(res.backup), true);
    const bak = JSON.parse(fs.readFileSync(res.backup, "utf8"));
    assert.equal(bak.candidates.candidate_17h, null, "bản .bak phải là trạng thái trước khi ghi");
  } finally {
    fs.rmSync(q.dir, { recursive: true, force: true });
  }
});

test("3. alreadyDone: gọi lần 2 cùng ngày (do user-loop ghi) là true", () => {
  const q = makeQueue();
  try {
    writeCandidate({
      queueFile: q.file,
      shift: "17h",
      entry: { version: "v2_17h_Pro", videoPath: "tmp/x.mp4", builtBy: "user-loop", builtDate: TODAY },
      root: q.dir,
    });
    const after = readJson(q.file);
    assert.equal(alreadyDone({ queue: after, shift: "17h", date: TODAY }), true);
    assert.equal(alreadyDone({ queue: after, shift: "17h", date: "2026-11-11" }), false, "sang ngày mới phải dựng lại");
    assert.equal(alreadyDone({ queue: after, shift: "06h", date: TODAY }), false, "ca 06h chưa có bản của user-loop");
  } finally {
    fs.rmSync(q.dir, { recursive: true, force: true });
  }
});

test("4. alreadyDone: bản của Gemini (không có builtBy) KHÔNG bị coi là đã xong", () => {
  const q = makeQueue({
    candidates: {
      candidate_6h: { status: "REJECTED" },
      candidate_17h: { videoPath: "tmp/gemini.mp4", status: "WINNER", rubricThamMyV1_1: { diem: 86 } },
    },
  });
  try {
    assert.equal(alreadyDone({ queue: readJson(q.file), shift: "17h", date: TODAY }), false);
  } finally {
    fs.rmSync(q.dir, { recursive: true, force: true });
  }
});

test("5. pickWinner: 17h >= 6h thì 17h thắng, ghi selectedWinner READY_FOR_20H_UPLOAD", () => {
  const q = makeQueue({
    candidates: {
      candidate_6h: { version: "v1_6h_Basic", videoPath: "tmp/a.mp4", durationSec: 17.5, status: "READY_FOR_17H_COMPARISON", rubricThamMyV1_1: { diem: 70 } },
      candidate_17h: {
        version: "v2_17h_Pro",
        videoPath: "tmp/b.mp4",
        durationSec: 33.2,
        status: "READY_FOR_COMPARISON",
        topic: "Bán nông sản: lợi ích rõ ràng khách nhận được hôm nay",
        rubricThamMyV1_1: { diem: 80 },
      },
    },
  });
  try {
    const res = pickWinner({ queueFile: q.file, root: q.dir, rubric: (c) => c?.rubricThamMyV1_1?.diem || 0 });
    assert.equal(res.ok, true);
    assert.equal(res.winner, "candidate_17h");
    const after = readJson(q.file);
    assert.equal(after.status, "READY_FOR_20H_UPLOAD");
    assert.equal(after.selectedWinner.status, "READY_FOR_20H_UPLOAD");
    assert.equal(after.selectedWinner.videoPath, "tmp/b.mp4");
    assert.equal(after.selectedWinner.rubricScore100, 80);
    assert.equal(after.candidates.candidate_17h.status, "WINNER");
    assert.equal(after.candidates.candidate_6h.status, "REJECTED");
    assert.match(after.selectedWinner.title, /Bán nông sản — .* \| SoKinL Studio$/);
    assert.ok(after.selectedWinner.description.length > 20);
  } finally {
    fs.rmSync(q.dir, { recursive: true, force: true });
  }
});

test("6. pickWinner: 6h điểm cao hơn thì 6h thắng", () => {
  const q = makeQueue({
    candidates: {
      candidate_6h: { version: "v1_6h_Basic", videoPath: "tmp/a.mp4", durationSec: 17.5, rubic: 1, rubricThamMyV1_1: { diem: 90 } },
      candidate_17h: { version: "v2_17h_Pro", videoPath: "tmp/b.mp4", durationSec: 33, rubricThamMyV1_1: { diem: 60 } },
    },
  });
  try {
    const res = pickWinner({ queueFile: q.file, root: q.dir, rubric: (c) => c?.rubricThamMyV1_1?.diem || 0 });
    assert.equal(res.winner, "candidate_6h");
    const after = readJson(q.file);
    assert.equal(after.selectedWinner.videoPath, "tmp/a.mp4");
    assert.equal(after.candidates.candidate_17h.status, "REJECTED");
  } finally {
    fs.rmSync(q.dir, { recursive: true, force: true });
  }
});

test("7. pickWinner không có ứng viên nào -> ok:false, không ghi bừa", () => {
  const q = makeQueue({ candidates: { candidate_6h: null, candidate_17h: null } });
  try {
    const res = pickWinner({ queueFile: q.file, root: q.dir, rubric: () => 0 });
    assert.equal(res.ok, false);
    assert.equal(readJson(q.file).selectedWinner, null);
  } finally {
    fs.rmSync(q.dir, { recursive: true, force: true });
  }
});

test("8. titleFor: tiêu đề 6–10 từ, không còn chữ 'video mẫu'", () => {
  const title = titleFor({ topic: "Bán nông sản: lợi ích rõ ràng khách nhận được hôm nay, kèm một lời mời chốt đơn cụ thể ở cuối video." }, "Bán nông sản");
  assert.match(title, /^Bán nông sản — /);
  assert.match(title, /\| SoKinL Studio$/);
  assert.equal(/video mẫu/i.test(title), false);
  const core = title.replace(/^Bán nông sản — /, "").replace(/ \| SoKinL Studio$/, "");
  assert.ok(core.split(/\s+/).length >= 3 && core.split(/\s+/).length <= 10, `core="${core}"`);
});

test("9. writeCandidate từ chối ca lạ", () => {
  const q = makeQueue();
  try {
    assert.throws(() => writeCandidate({ queueFile: q.file, shift: "20h", entry: {} }), /ca/i);
  } finally {
    fs.rmSync(q.dir, { recursive: true, force: true });
  }
});

test("titleFor: ưu tiên tiêu đề Studio viết (scriptTitle), cắt tối đa 10 từ", async () => {
  const { titleFor } = await import("./queue-writer.mjs");
  const t = titleFor({ scriptTitle: "Mẻ Vườn Vừa Hái Sáng Nay Rất Tươi Ngon Và Đậm Vị Khó Quên", topic: "Bán nông sản: lợi ích" }, "Bán nông sản");
  assert.ok(t.startsWith("Bán nông sản — Mẻ Vườn Vừa Hái"), t);
  assert.ok(t.endsWith("| SoKinL Studio"), t);
  const core = t.slice(t.indexOf("—") + 1, t.indexOf("| SoKinL Studio")).trim();
  assert.ok(core.split(/\s+/).filter(Boolean).length <= 10, "phần ý chính không quá 10 từ: " + core);
  assert.ok(!/Bán nông sản — Bán nông sản/.test(t), "không được lặp tên kit");
});

test("titleFor: không có scriptTitle thì vẫn cắt từ topic như cũ", async () => {
  const { titleFor } = await import("./queue-writer.mjs");
  const t = titleFor({ topic: "Bán nông sản: lợi ích rõ ràng" }, "Bán nông sản");
  assert.equal(t, "Bán nông sản — Bán nông sản | SoKinL Studio");
});

// --- topicHistory: ghi lần dùng góc, giữ 3/kit, nâng schema 1.4.0 ---
test("recordTopicUse ghi topicHistory, giữ 3/kit, schema 1.4.0, có backup", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qw-topic-"));
  const file = path.join(dir, ".agents", "state", "queue.json");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ schemaVersion: "1.3.0", kitId: "tech", candidates: {} }));
  for (const d of ["2026-11-11", "2026-11-12", "2026-11-13", "2026-11-14"]) {
    const r = recordTopicUse({ queueFile: file, kitId: "tech", angle: `g-${d}`, shift: "06h", date: d, root: dir });
    assert.ok(r.backup);
  }
  const q = JSON.parse(fs.readFileSync(file, "utf8"));
  assert.equal(q.schemaVersion, "1.4.0");
  assert.equal(q.topicHistory.tech.length, 3);
  assert.deepEqual(q.topicHistory.tech.map((x) => x.angle), ["g-2026-11-12", "g-2026-11-13", "g-2026-11-14"]);
});

test("recordTopicUse dryRun không ghi file", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qw-topic-dry-"));
  const file = path.join(dir, "queue.json");
  fs.writeFileSync(file, JSON.stringify({ kitId: "tech" }));
  const before = fs.readFileSync(file, "utf8");
  recordTopicUse({ queueFile: file, kitId: "tech", angle: "x", shift: "06h", date: "2026-11-11", root: dir, dryRun: true });
  assert.equal(fs.readFileSync(file, "utf8"), before);
});
