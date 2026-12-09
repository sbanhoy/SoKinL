// Test queue-writer (offline): chỉ đụng queue giả trong thư mục tạm, không đụng queue thật.
// Chạy: node --test tools/youtube/user-loop/queue-writer.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { writeCandidate, pickWinner, alreadyDone, awaitingUpload, titleFor, recordTopicUse, setDayTopic, pushTopicUse } from "./queue-writer.mjs";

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

test("8. titleFor: ý chính lấy từ topic, tối đa 10 từ, không còn chữ 'video mẫu'", () => {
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

test("titleFor đường cũ: scriptTitle 20 từ vẫn không vượt 100 ký tự", async () => {
  const { titleFor } = await import("./queue-writer.mjs");
  const t = titleFor(
    { scriptTitle: "Mẻ Vườn Vừa Hái Sáng Nay Rất Tươi Ngon Và Đậm Vị Khó Quên Cho Mẹ Đi Chợ Sớm Mỗi Ngày" },
    "Bán nông sản",
  );
  assert.ok(t.length <= 100, `dài ${t.length}: "${t}"`);
  assert.ok(t.endsWith(" | SoKinL Studio"), t);
  assert.ok(!t.endsWith("  | SoKinL Studio"), t);
  // Không cắt giữa từ: phần ý chính phải là tiền tố nguyên từ của scriptTitle.
  const core = t.replace(/^Bán nông sản — /, "").replace(/ \| SoKinL Studio$/, "");
  assert.ok("Mẻ Vườn Vừa Hái Sáng Nay Rất Tươi Ngon Và Đậm Vị Khó Quên Cho Mẹ Đi Chợ Sớm Mỗi Ngày".startsWith(core), core);
  assert.ok(!/[ ,;:.!?-]$/.test(core), `dấu câu lơ lửng: "${core}"`);
});

test("titleFor đường cũ: topic 200 ký tự vẫn không vượt 100 ký tự", async () => {
  const { titleFor } = await import("./queue-writer.mjs");
  const topic = "Bán nông sản sạch trồng tại Đà Lạt thu hoạch sáng nay giao tận nhà cho khách ở thành phố kèm bảng giá mới nhất".repeat(2);
  const t = titleFor({ topic }, "Bán nông sản");
  assert.ok(t.length <= 100, `dài ${t.length}: "${t}"`);
  assert.ok(t.endsWith(" | SoKinL Studio"), t);
});

test("titleFor đường cũ: tên kit quá dài thì bỏ tên kit, vẫn giữ hậu tố brand và trần ký tự", async () => {
  const { titleFor } = await import("./queue-writer.mjs");
  const t = titleFor({ scriptTitle: "Mẻ vườn vừa hái sáng nay" }, "Bộ kit bán nông sản nông trại sạch Đà Lạt cao cấp");
  assert.ok(t.length <= 100, `dài ${t.length}: "${t}"`);
  assert.ok(t.endsWith(" | SoKinL Studio"), t);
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

// --- dayTopic: một chủ đề dùng cho cả 2 ca trong ngày (hàm thuần, không đụng file) ---
const DAY_ENTRY = {
  title: "Ba mẹ chọn sữa hạt cho con mùa lạnh",
  demo: { sanPham: "Sữa hạt", chiTiet: ["không đường", "hộp 180ml"] },
  beats: ["nỗi lo mùa lạnh", "cách chọn", "cách dùng"],
  keywords: ["sữa hạt", "mùa lạnh", "cho con"],
  index: 1,
  generation: 2,
};

test("setDayTopic: giữ queue gốc, trả bản sao có dayTopic đủ trường, setAt theo tham số", () => {
  const queue = { kitId: "farm", dayIndex: 2, candidates: {} };
  const before = JSON.parse(JSON.stringify(queue));
  const next = setDayTopic(queue, DAY_ENTRY, { at: "2026-11-12T06:00:00+07:00" });
  assert.notEqual(next, queue);
  assert.deepEqual(queue, before);
  assert.equal(next.dayTopic.kitId, "farm");
  assert.equal(next.dayTopic.index, 1);
  assert.equal(next.dayTopic.generation, 2);
  assert.equal(next.dayTopic.title, DAY_ENTRY.title);
  assert.deepEqual(next.dayTopic.entry, DAY_ENTRY);
  assert.notEqual(next.dayTopic.entry, DAY_ENTRY);
  assert.equal(next.dayTopic.setAt, "2026-11-12T06:00:00+07:00");
});

test("pushTopicUse: append đúng một mục, gọi hai lần thì 2 mục theo thứ tự", () => {
  const q1 = setDayTopic({ kitId: "farm" }, DAY_ENTRY, { at: "2026-11-12T06:00:00+07:00" });
  const before = JSON.parse(JSON.stringify(q1));
  const q2 = pushTopicUse(q1, { shift: "06h", videoPath: "tmp/a.mp4", at: "2026-11-12T06:30:00+07:00" });
  const q3 = pushTopicUse(q2, { shift: "17h", videoPath: "tmp/b.mp4", at: "2026-11-12T17:30:00+07:00" });
  assert.deepEqual(q1, before);
  assert.equal(q2.dayTopic.uses.length, 1);
  assert.deepEqual(q2.dayTopic.uses[0], {
    shift: "06h",
    videoPath: "tmp/a.mp4",
    at: "2026-11-12T06:30:00+07:00",
  });
  assert.equal(q3.dayTopic.uses.length, 2);
  assert.deepEqual(q3.dayTopic.uses.map((u) => u.shift), ["06h", "17h"]);
  assert.equal(q3.dayTopic.uses[1].videoPath, "tmp/b.mp4");
});

test("pushTopicUse: thiếu videoPath/at thì ghi null, không ném", () => {
  const q = setDayTopic({ kitId: "farm" }, DAY_ENTRY);
  const next = pushTopicUse(q, { shift: "17h" });
  assert.deepEqual(next.dayTopic.uses[0], { shift: "17h", videoPath: null, at: null });
});

test("pushTopicUse: queue chưa có dayTopic -> bản sao y nguyên, không có uses, không ném", () => {
  const queue = { kitId: "tech", candidates: { candidate_6h: null } };
  const before = JSON.parse(JSON.stringify(queue));
  const next = pushTopicUse(queue, { shift: "06h" });
  assert.notEqual(next, queue);
  assert.deepEqual(queue, before);
  assert.deepEqual(next, before);
  assert.equal("dayTopic" in next, false);
});

// --- Luật chọn thắng theo rubric v1.1 + điểm nội lực kết hợp ---
const mkScore = (d, a1) => ({ diem: d, muc: { A1: a1 }, noi_luc: { inspiration: 2, clarity: 1.5, dna: 1 }, unstable: false, at: "2026-11-11T00:00:00Z" });
function runPick({ c6, c17 }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qw-pick-"));
  const file = path.join(dir, "queue.json");
  const wrap = (s, version) =>
    s ? { version, filePath: `tmp/${version}.mp4`, ...(s === "unscored" ? {} : { rubricThamMyV1_1: s }) } : null;
  fs.writeFileSync(file, JSON.stringify({ kitId: "tech", kitTitle: "Giải thích công nghệ", candidates: { candidate_6h: wrap(c6, "v1_6h_Basic"), candidate_17h: wrap(c17, "v2_17h_Pro") } }));
  const r = pickWinner({ queueFile: file, root: dir });
  return { ...r, selectedWinner: JSON.parse(fs.readFileSync(file, "utf8")).selectedWinner };
}

test("hoà <2 điểm thì so A1; A1 cao hơn thắng", () => {
  assert.equal(runPick({ c6: mkScore(78, 2), c17: mkScore(79, 3) }).winner, "candidate_17h");
  assert.equal(runPick({ c6: mkScore(79, 4), c17: mkScore(78, 2) }).winner, "candidate_6h");
});

test("hoà và A1 bằng nhau thì 17h thắng, cờ hoa = true", () => {
  const r = runPick({ c6: mkScore(78, 3), c17: mkScore(79, 3) });
  assert.equal(r.winner, "candidate_17h");
  assert.equal(r.hoa, true);
});

test("biên ngưỡng hoà: 1,9 điểm là hoà, đúng 2,0 điểm KHÔNG phải hoà", () => {
  // 1,9 điểm: hoà -> xét A1 (6h A1 cao hơn nên 6h thắng dù điểm thấp hơn)
  const hoa = runPick({ c6: mkScore(78, 4), c17: mkScore(79.9, 2) });
  assert.equal(hoa.hoa, true);
  assert.equal(hoa.winner, "candidate_6h");
  // đúng 2,0: không hoà -> điểm cao thắng
  const khongHoa = runPick({ c6: mkScore(78, 4), c17: mkScore(80, 2) });
  assert.equal(khongHoa.hoa, false);
  assert.equal(khongHoa.winner, "candidate_17h");
});

test("chênh >=2 điểm: điểm cao thắng, không xét A1", () => {
  assert.equal(runPick({ c6: mkScore(70, 4), c17: mkScore(72.5, 0) }).winner, "candidate_17h");
  assert.equal(runPick({ c6: mkScore(80, 0), c17: mkScore(70, 4) }).winner, "candidate_6h");
});

test("một bên chưa chấm thì bên kia thắng", () => {
  assert.equal(runPick({ c6: "unscored", c17: mkScore(70, 2) }).winner, "candidate_17h");
  assert.equal(runPick({ c6: mkScore(70, 2), c17: "unscored" }).winner, "candidate_6h");
});

test("không có candidate nào thì no_candidates", () => {
  assert.equal(runPick({ c6: null, c17: null }).ok, false);
});

test("cả hai chưa chấm: giữ 17h, pickFallback true", () => {
  const r = runPick({ c6: "unscored", c17: "unscored" });
  assert.equal(r.winner, "candidate_17h");
  assert.equal(r.pickFallback, true);
});

test("internalScore = noi_luc + diem/100*1.5, ghi baseline/delta khi có mốc", () => {
  const r = runPick({ c6: mkScore(80, 3), c17: null });
  assert.equal(r.selectedWinner.internalScore, 5.7);
  assert.equal(r.selectedWinner.rubricScore100, 80);
  assert.equal(r.selectedWinner.mucA1, 3);
  assert.equal(r.selectedWinner.deltaVsBaseline, null);
});

test("có baseline: deltaVsBaseline tính đúng", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qw-pick-base-"));
  const file = path.join(dir, "queue.json");
  fs.writeFileSync(file, JSON.stringify({ kitId: "tech", candidates: { candidate_6h: { version: "v1_6h_Basic", filePath: "tmp/a.mp4", rubricThamMyV1_1: mkScore(80, 3) }, candidate_17h: null } }));
  pickWinner({ queueFile: file, root: dir, baseline: { tech: { diem: 76 } } });
  const w = JSON.parse(fs.readFileSync(file, "utf8")).selectedWinner;
  assert.equal(w.baselineDiem, 76);
  assert.equal(w.deltaVsBaseline, 4);
});

test("titleFor: ưu tiên tên chủ đề của ngày + hậu tố brand, ≤100 ký tự", () => {
  const topic = "Stanley Quencher H2.0 cho nhân viên văn phòng cần mang nước cả ngày";
  const t = titleFor({ scriptTitle: "Tiêu đề Studio viết" }, "Bán nông sản", { dayTopicTitle: topic });
  assert.equal(t, `${topic} | SoKinL Studio`);
  assert.ok(t.length <= 100);
});

test("titleFor: tên chủ đề dài bị cắt ở ranh giới từ, vẫn đúng hậu tố", () => {
  const long =
    "Nhân viên văn phòng Hà Nội chọn ứng dụng giao cơm trưa nhanh và rẻ cho cả tuần làm việc kéo dài";
  const t = titleFor({}, "Kit", { dayTopicTitle: long.repeat(3) });
  assert.ok(t.length <= 100, t);
  assert.ok(t.endsWith(" | SoKinL Studio"), t);
  const base = t.slice(0, t.length - " | SoKinL Studio".length);
  assert.ok(base.length > 0, t);
  assert.ok(!/\s$/.test(base), "không để khoảng trắng cuối");
  assert.ok(long.startsWith(base), `phần giữ lại phải là đầu câu: ${base}`);
  assert.ok(/\S$/.test(base), "không cắt giữa từ");
});

test("titleFor: dayTopicTitle dùng luôn, không còn tiền tố tên kit", () => {
  const t = titleFor({}, "Bán nông sản", { dayTopicTitle: "Mẻ vườn vừa hái sáng nay" });
  assert.ok(!t.startsWith("Bán nông sản — "), t);
});

test("titleFor: dayTopicTitle rỗng hoặc toàn khoảng trắng thì giữ đường cũ", () => {
  const a = titleFor({ scriptTitle: "Mẻ vườn vừa hái sáng nay" }, "Bán nông sản", { dayTopicTitle: "" });
  const b = titleFor({ scriptTitle: "Mẻ vườn vừa hái sáng nay" }, "Bán nông sản", { dayTopicTitle: "   " });
  assert.equal(a, b);
  assert.ok(a.startsWith("Bán nông sản — "), a);
});

test("pickWinner: tiêu đề lấy đúng chủ đề đã ghim trong queue.dayTopic", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qw-days-"));
  try {
    const queueFile = path.join(dir, "queue.json");
    const queue = {
      kitId: "farm",
      kitTitle: "Bán nông sản",
      dayIndex: 3,
      dayTopic: { kitId: "farm", index: 1, generation: 1, title: "Mẻ vườn vừa hái sáng nay cho mẹ đi chợ sớm", entry: {}, setAt: "2026-11-12T00:00:00.000Z" },
      candidates: {
        candidate_6h: { version: "v1", videoPath: "/tmp/a.mp4", status: "READY", scriptTitle: "Tiêu đề Studio viết" },
        candidate_17h: { version: "v2", videoPath: "/tmp/b.mp4", status: "READY" },
      },
    };
    fs.writeFileSync(queueFile, JSON.stringify(queue, null, 2) + "\n");

    // `rubric` là tham số pickWinner thật sự dùng; điểm 6h 70 > 17h 60 nên 6h thắng (spec §7.3).
    const res = pickWinner({ queueFile, rubric: { v1: 70, v2: 60 } });
    assert.equal(res.ok, true, JSON.stringify(res));
    assert.equal(res.winner, "candidate_6h", JSON.stringify(res));

    const after = JSON.parse(fs.readFileSync(queueFile, "utf8"));
    assert.equal(after.selectedWinner.title, "Mẻ vườn vừa hái sáng nay cho mẹ đi chợ sớm | SoKinL Studio");
    assert.ok(after.selectedWinner.title.length <= 100);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// --- P01a: đóng băng khi đang chờ duyệt / anh đã bỏ ngày (hàm thuần, không đụng đĩa) ---

const freezeBase = () => ({
  dayIndex: 5,
  kitId: "option-compare",
  status: "READY_FOR_20H_UPLOAD",
  selectedWinner: {
    status: "READY_FOR_20H_UPLOAD",
    videoPath: "tmp/Ngay05_option-compare.mp4",
    decidedAt: "2026-11-20T23:43:00Z",
  },
});

test("awaitingUpload: chờ duyệt từ hôm trước -> frozen awaiting_approval kèm videoPath", () => {
  const r = awaitingUpload({ queue: freezeBase(), date: "2026-11-24" });
  assert.deepEqual(r, { frozen: true, reason: "awaiting_approval", videoPath: "tmp/Ngay05_option-compare.mp4" });
});

test("awaitingUpload: quyết định cùng ngày thì không đóng băng, để 17h làm A/B", () => {
  const q = freezeBase();
  q.selectedWinner.decidedAt = "2026-11-24T01:00:00Z"; // 08:00 giờ VN cùng ngày
  const r = awaitingUpload({ queue: q, date: "2026-11-24" });
  assert.equal(r.frozen, false);
  assert.equal(r.reason, null);
});

test("awaitingUpload: anh bỏ đúng ngày -> frozen owner_skip", () => {
  const q = freezeBase();
  q.status = "BUILDING";
  q.ownerDecision = { action: "skip", dayIndex: 5 };
  const r = awaitingUpload({ queue: q, date: "2026-11-24" });
  assert.equal(r.frozen, true);
  assert.equal(r.reason, "owner_skip");
  assert.equal(r.videoPath, "tmp/Ngay05_option-compare.mp4");
});

test("awaitingUpload: bỏ ngày khác hoặc đã đăng thì không đóng băng", () => {
  const other = freezeBase();
  other.selectedWinner.decidedAt = "2026-11-24T01:00:00Z";
  other.ownerDecision = { action: "skip", dayIndex: 4 };
  assert.equal(awaitingUpload({ queue: other, date: "2026-11-24" }).frozen, false);

  const uploaded = freezeBase();
  uploaded.status = "UPLOADED_UNLISTED";
  assert.equal(awaitingUpload({ queue: uploaded, date: "2026-11-24" }).frozen, false);
});

test("awaitingUpload: không có videoPath hoặc queue rỗng -> không đóng băng, không ném", () => {
  const q = freezeBase();
  delete q.selectedWinner.videoPath;
  const r = awaitingUpload({ queue: q, date: "2026-11-24" });
  assert.equal(r.frozen, false);
  assert.equal(r.videoPath, null);
  assert.equal(awaitingUpload({ queue: null, date: "2026-11-24" }).frozen, false);
});

// --- P10: lý do thắng trung thực (scored + winReason), không cần rubric ---

function pickWith(s6, s17) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qw-p10-"));
  const queueFile = path.join(dir, "queue.json");
  const cand = (d) => (d === null
    ? { videoPath: "tmp/x.mp4", status: "READY" }
    : { videoPath: "tmp/x.mp4", status: "READY", rubricThamMyV1_1: { diem: d } });
  fs.writeFileSync(queueFile, JSON.stringify({
    dayIndex: 6,
    kitId: "explainer",
    status: "AWAITING_AB_SELECTION",
    candidates: { candidate_6h: cand(s6), candidate_17h: cand(s17) },
  }, null, 2));
  try {
    const res = pickWinner({ queueFile, rubric: null });
    const after = JSON.parse(fs.readFileSync(queueFile, "utf8"));
    return { res, win: after.selectedWinner };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test("P10: cả hai chưa có điểm -> no_scores, scored false", () => {
  const { res, win } = pickWith(null, null);
  assert.equal(res.ok, true);
  assert.equal(win.winReason, "no_scores");
  assert.equal(win.scored, false);
  assert.equal(res.winReason, "no_scores");
  assert.equal(res.scored, false);
});

test("P10: chỉ một bản có điểm -> one_scored, scored true", () => {
  const { win } = pickWith(null, 60);
  assert.equal(win.winReason, "one_scored");
  assert.equal(win.scored, true);
});

test("P10: chênh < 5 điểm -> within_noise, không kể là thắng theo điểm", () => {
  const { win } = pickWith(60, 62);
  assert.equal(win.winReason, "within_noise");
  assert.equal(win.scored, true);
});

test("P10: chênh >= 5 điểm -> score", () => {
  const { win } = pickWith(50, 70);
  assert.equal(win.winReason, "score");
  assert.equal(win.scored, true);
});
