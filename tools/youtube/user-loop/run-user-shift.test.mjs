// Test hermetic cho bộ điều phối ca (không mở Chrome, không gọi Studio).
// Chạy: node --test tools/youtube/user-loop/run-user-shift.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";
import {
  parseArgs,
  chooseMode,
  expectedOutPath,
  parseProbe,
  checkOutput,
  buildTopic,
  listSamplePhotos,
  recordShiftOutcome,
  progressDoneForShift,
  ensureDayTopic,
  pinDayTopic,
  applyPostRenderTopicUse,
  withNeedsNextGeneration,
  readShiftHistory,
} from "./run-user-shift.mjs";
import { saveQueue } from "./queue-writer.mjs";
import { readBank, writeBank } from "../topic-bank/store.mjs";
import { dateVN } from "./evidence.mjs";

const SCRIPT = path.resolve("tools/youtube/user-loop/run-user-shift.mjs");

test("1. parseArgs: ca 17h + --dry-write, mọi mặc định đúng", () => {
  const a = parseArgs(["--shift", "17h", "--dry-write"]);
  assert.equal(a.shift, "17h");
  assert.equal(a.dryWrite, true);
  assert.equal(a.url, "http://127.0.0.1:4317");
  assert.equal(a.timeoutMin, 20);
  assert.equal(a.kit, null);
  assert.equal(a.day, null);
  assert.match(a.queueFile, /\.agents\/state\/daily-publish-queue\.json$/);
});

test("2. parseArgs: --url/--queue-file/--kit/--day/--timeout-min ghi đè được", () => {
  const a = parseArgs([
    "--shift", "06h",
    "--url", "http://127.0.0.1:9999",
    "--queue-file", "/tmp/q.json",
    "--kit", "farm",
    "--day", "2",
    "--timeout-min", "3",
  ]);
  assert.equal(a.shift, "06h");
  assert.equal(a.dryWrite, false);
  assert.equal(a.url, "http://127.0.0.1:9999");
  assert.equal(a.queueFile, "/tmp/q.json");
  assert.equal(a.kit, "farm");
  assert.equal(a.day, 2);
  assert.equal(a.timeoutMin, 3);
});

test("3. parseArgs: thiếu/sai --shift thì ném lỗi cú pháp", () => {
  assert.throws(() => parseArgs(["--dry-write"]), /Cú pháp/);
  assert.throws(() => parseArgs(["--shift", "20h"]), /Cú pháp/);
  assert.throws(() => parseArgs([]), /Cú pháp/);
});

test("4. chooseMode: 17h là marketer, 06h là casual", () => {
  assert.equal(chooseMode("17h"), "marketer");
  assert.equal(chooseMode("06h"), "casual");
  assert.throws(() => chooseMode("20h"), /ca/i);
});

test("5. expectedOutPath: đúng khuôn tên file đích của từng ca", () => {
  assert.equal(expectedOutPath("17h", 2, "tech"), "tmp/Ngay02_tech_v2_17h_Pro.mp4");
  assert.equal(expectedOutPath("17h", 2, "farm"), "tmp/Ngay02_farm_v2_17h_Pro.mp4");
  assert.equal(expectedOutPath("06h", 2, "farm"), "tmp/Ngay02_farm_v1_6h_Basic.mp4");
  assert.equal(expectedOutPath("06h", 12, "tech"), "tmp/Ngay12_tech_v1_6h_Basic.mp4");
});

test("6. parseProbe: bản 1080x1920 có tiếng -> aspect 9:16, duration, hasAudio", () => {
  const probe = parseProbe({
    streams: [
      { codec_type: "video", codec_name: "h264", width: 1080, height: 1920 },
      { codec_type: "audio", codec_name: "aac" },
    ],
    format: { duration: "35.24" },
  });
  assert.equal(probe.width, 1080);
  assert.equal(probe.height, 1920);
  assert.equal(probe.aspect, "9:16");
  assert.equal(probe.durationSec, 35.24);
  assert.equal(probe.hasAudio, true);
  assert.equal(probe.videoCodec, "h264");
  assert.equal(probe.audioCodec, "aac");
});

test("7. parseProbe: bản ngang 1920x1080 -> aspect 16:9 (để cổng bắt được)", () => {
  const probe = parseProbe({
    streams: [{ codec_type: "video", width: 1920, height: 1080 }],
    format: { duration: "20" },
  });
  assert.equal(probe.aspect, "16:9");
  assert.equal(probe.hasAudio, false);
});

test("8. checkOutput: dọc + có tiếng + 8–90s thì ok", () => {
  const probe = parseProbe({
    streams: [
      { codec_type: "video", codec_name: "h264", width: 1080, height: 1920 },
      { codec_type: "audio", codec_name: "aac" },
    ],
    format: { duration: "35" },
  });
  const r = checkOutput({ probe, contract: { aspect: "9:16", needAudio: true } });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.deepEqual(r.errors, []);
});

test("9. checkOutput: sai aspect bị chặn (không bao giờ nhận bản 16:9 cho vòng dọc)", () => {
  const probe = parseProbe({
    streams: [{ codec_type: "video", width: 1920, height: 1080 }, { codec_type: "audio" }],
    format: { duration: "35" },
  });
  const r = checkOutput({ probe, contract: { aspect: "9:16", needAudio: true } });
  assert.equal(r.ok, false);
  assert.match(r.errors.join(","), /aspect/);
});

test("10. checkOutput: kit cần tiếng mà MP4 không có audio -> lỗi", () => {
  const probe = parseProbe({
    streams: [{ codec_type: "video", width: 1080, height: 1920 }],
    format: { duration: "35" },
  });
  const r = checkOutput({ probe, contract: { aspect: "9:16", needAudio: true } });
  assert.equal(r.ok, false);
  assert.match(r.errors.join(","), /audio/);
});

test("11. checkOutput: kit không cần tiếng (explainer) thì thiếu audio vẫn ok", () => {
  const probe = parseProbe({
    streams: [{ codec_type: "video", width: 1080, height: 1920 }],
    format: { duration: "35" },
  });
  const r = checkOutput({ probe, contract: { aspect: "9:16", needAudio: false } });
  assert.equal(r.ok, true, JSON.stringify(r));
});

test("12. checkOutput: quá ngắn (<8s) hoặc quá dài (>90s) đều bị chặn", () => {
  const short = checkOutput({
    probe: parseProbe({ streams: [{ codec_type: "video", width: 1080, height: 1920 }, { codec_type: "audio" }], format: { duration: "4.2" } }),
    contract: { aspect: "9:16", needAudio: true },
  });
  assert.equal(short.ok, false);
  assert.match(short.errors.join(","), /duration/);

  const long = checkOutput({
    probe: parseProbe({ streams: [{ codec_type: "video", width: 1080, height: 1920 }, { codec_type: "audio" }], format: { duration: "120" } }),
    contract: { aspect: "9:16", needAudio: true },
  });
  assert.equal(long.ok, false);
  assert.match(long.errors.join(","), /duration/);
});

test("13. buildTopic: 17h khác 06h, cả hai đều có tên kit và không rỗng", () => {
  const kit = { kitId: "farm", kitTitle: "Bán nông sản" };
  const t6 = buildTopic("06h", kit, 2);
  const t17 = buildTopic("17h", kit, 2);
  assert.ok(t6.length > 10 && t17.length > 10);
  assert.notEqual(t6, t17, "hai ca phải ra hai chủ đề khác nhau");
  assert.match(t17, /Bán nông sản/);
  assert.match(t6, /Bán nông sản/);
});

test("14. CLI: thiếu --shift thì exit 2 và in cú pháp", () => {
  const res = spawnSync(process.execPath, [SCRIPT], { encoding: "utf8", timeout: 20000 });
  assert.equal(res.status, 2);
  assert.match(res.stderr, /Cú pháp/);
});

test("15. CLI: ca không hỗ trợ -> exit 2, không mở Chrome", () => {
  const res = spawnSync(process.execPath, [SCRIPT, "--shift", "20h"], { encoding: "utf8", timeout: 20000 });
  assert.equal(res.status, 2);
  assert.match(res.stderr, /Cú pháp/);
});

test("16. listSamplePhotos: chỉ lấy ảnh, sắp theo tên, tôn trọng giới hạn", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "userloop-photos-"));
  try {
    for (const f of ["b.png", "a.jpg", "c.mp4", "d.txt", "sub/e.webp"]) {
      const p = path.join(dir, f);
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, "x");
    }
    const got = listSamplePhotos(dir, 2).map((p) => path.basename(p));
    assert.deepEqual(got, ["a.jpg", "b.png"]);
    assert.equal(listSamplePhotos(dir).length, 3, "bỏ clip .mp4 và file .txt");
    assert.deepEqual(listSamplePhotos("/tmp/khong-co-thu-muc-nay"), []);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("17. buildTopic: có subject thì chủ đề ghim đúng sản phẩm trong ảnh", () => {
  const kit = { kitId: "farm", kitTitle: "Bán nông sản" };
  const subject = { sanPham: "mít Thái", chiTiet: ["múi vàng", "vỏ gai", "bày mâm"] };
  const t17 = buildTopic("17h", kit, 2, subject);
  assert.match(t17, /mít Thái/, "phải nêu đúng sản phẩm nhìn thấy trong ảnh");
  assert.match(t17, /múi vàng/);
  assert.match(t17, /không được nói về thứ khác/);
});

test("18. buildTopic: không có subject thì giữ nguyên câu cũ (không phá hành vi)", () => {
  const kit = { kitId: "farm", kitTitle: "Bán nông sản" };
  assert.equal(buildTopic("17h", kit, 2), buildTopic("17h", kit, 2, null));
});

test("19. buildTopic: subject rỗng/không có sanPham thì không thêm câu ground", () => {
  const kit = { kitId: "farm", kitTitle: "Bán nông sản" };
  const plain = buildTopic("06h", kit, 2);
  assert.equal(buildTopic("06h", kit, 2, {}), plain);
  assert.equal(buildTopic("06h", kit, 2, { chiTiet: ["a"] }), plain);
});

// --- Góc kể: chủ đề phải đổi giữa các vòng, giữ nguyên khung ca + phần ground ---
test("buildTopic có angle: 2 góc khác nhau ra 2 chủ đề khác nhau, giữ ground và khung 06h", () => {
  const kit = { kitTitle: "Giải thích công nghệ" };
  const subject = { sanPham: "SSD NVMe", chiTiet: ["hàng đợi 64.000"] };
  const a = buildTopic("06h", kit, 3, subject, { id: "chi-phi-that", text: "chi phí thật" });
  const b = buildTopic("06h", kit, 3, subject, { id: "quy-trinh-3-buoc", text: "quy trình 3 bước" });
  assert.notEqual(a, b);
  assert.match(a, /chi phí thật/);
  assert.match(a, /một chi tiết đáng tin/);
  assert.match(a, /SSD NVMe/);
});

test("buildTopic 17h giữ suffix chốt đơn + góc kể", () => {
  const s = buildTopic("17h", { kitTitle: "X" }, 1, null, { id: "a", text: "lợi ích" });
  assert.match(s, /lời mời chốt đơn/);
  assert.match(s, /lợi ích rõ ràng khách nhận được hôm nay: lợi ích/);
});

test("buildTopic không có angle thì giữ đúng câu cũ (tương thích)", () => {
  const kit = { kitTitle: "Bán nông sản" };
  assert.match(buildTopic("06h", kit, 2), /một câu chuyện thật của người làm nghề/);
  assert.match(buildTopic("17h", kit, 2), /lợi ích rõ ràng khách nhận được hôm nay/);
});


// --- Cờ --no-score + ghi bài học (Task 7) ---
test("parseArgs nhận --no-score, mặc định false", () => {
  assert.equal(parseArgs(["--shift", "06h", "--no-score"]).noScore, true);
  assert.equal(parseArgs(["--shift", "17h"]).noScore, false);
});

test("recordShiftOutcome ghi 1 bài học, thêm quyết định nội lực, chạy lại không nhân đôi", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rso-"));
  const stateDir = path.join(dir, ".agents", "state");
  fs.mkdirSync(stateDir, { recursive: true });
  const queueFile = path.join(stateDir, "daily-publish-queue.json");
  const ledgerFile = path.join(stateDir, "sokinl-intelligence-ledger.json");
  const score = { diem: 78, muc: { A1: 3 }, ly_do: {}, flaws: ["x"], noi_luc: { inspiration: 2, clarity: 1.5, dna: 1 }, luat_cho_luot_sau: ["luật A"], unstable: false, spread: 1, at: "2026-11-11T00:00:00Z" };
  fs.writeFileSync(queueFile, JSON.stringify({
    dayIndex: 3, round: 1, kitId: "tech", kitTitle: "Giải thích công nghệ", status: "AWAITING_17H_PRO_AND_AB_SELECTION",
    candidates: { candidate_6h: { version: "v1_6h_Basic", filePath: "tmp/a.mp4", rubricThamMyV1_1: score }, candidate_17h: null },
    selectedWinner: { version: "v1_6h_Basic" },
  }));
  fs.writeFileSync(ledgerFile, JSON.stringify({ dailyLessonsLearned: [], ownerDecisionsLocked: { scoringRubricLocked: true } }));

  const args = { root: dir, queueFile, ledgerFile, shift: "06h", kitId: "tech", today: "2026-11-11", dayIndex: 3, round: 1, angleId: "chi-phi-that", score, baseline: { tech: { diem: 76 } } };
  const r1 = recordShiftOutcome(args);
  assert.equal(r1.lesson.replaced, false);
  assert.equal(r1.owner.written, true);
  const r2 = recordShiftOutcome(args);
  assert.equal(r2.lesson.replaced, true);
  assert.equal(r2.owner.written, false);

  const led = JSON.parse(fs.readFileSync(ledgerFile, "utf8"));
  assert.equal(led.dailyLessonsLearned.length, 1);
  assert.equal(led.dailyLessonsLearned[0].topicCluster, "chi-phi-that");
  assert.equal(led.dailyLessonsLearned[0].baselineDiem, 76);
  assert.equal(led.ownerDecisionsLocked.scoringRubric.internalComposition.approvedBy, "anh Long");
});

test("31. progressDoneForShift: chỉ coi là xong khi file đích đúng của ca/kit hôm nay", () => {
  // Lỗi 11/11: ca 17h của ngày kit tech đọc hồ sơ progress ghi bởi lượt chạy tay cho farm
  // (tmp/Ngay02_farm_v2_17h_Pro.mp4) rồi skip, nên bản 17h cho tech không được dựng.
  const expected = "tmp/Ngay03_tech_v2_17h_Pro.mp4";
  assert.equal(progressDoneForShift({ status: "done", mp4Path: expected }, expected), true);
  assert.equal(progressDoneForShift({ status: "done", mp4Path: "tmp/Ngay02_farm_v2_17h_Pro.mp4" }, expected), false);
  assert.equal(progressDoneForShift({ status: "failed", mp4Path: expected }, expected), false);
  assert.equal(progressDoneForShift({ status: "done", mp4Path: "./tmp/Ngay03_tech_v2_17h_Pro.mp4" }, expected), true);
  assert.equal(progressDoneForShift(null, expected), false);
});

// --- Task 5b: nối kho chủ đề vào ca (ensureDayTopic) + cửa ghi queue (saveQueue) ---

function bankFixture() {
  return {
    schemaVersion: 1,
    updatedAt: "2026-11-12T00:00:00.000Z",
    kits: {
      farm: {
        kitId: "farm",
        generation: 1,
        topics: [
          {
            title: "Chanh mật ong",
            demo: { sanPham: "Mật ong rừng", chiTiet: ["500ml"] },
            beats: ["mở bằng cảnh vắt chanh", "thân: pha nước ấm", "chốt: mời thử"],
            keywords: ["mật ong", "chanh"],
            status: "fresh",
          },
          {
            title: "Gạo ST25",
            demo: { sanPham: "Gạo ST25", chiTiet: [] },
            beats: ["mở bằng nồi cơm", "thân: hạt cơm", "chốt: mời mua"],
            keywords: ["gạo"],
            status: "fresh",
          },
        ],
      },
    },
  };
}

test("ensureDayTopic: queue chưa có dayTopic -> bốc mục đầu, fresh true, index đúng", () => {
  const r = ensureDayTopic(
    { kitId: "farm", dayIndex: 2 },
    { kitId: "farm", bank: bankFixture(), shift: "06h", dayIndex: 2 },
  );
  assert.equal(r.fresh, true);
  assert.equal(r.index, 0);
  assert.equal(r.entry.title, "Chanh mật ong");
  assert.match(r.topic, /Chanh mật ong/);
  assert.match(r.topic, /Mật ong rừng/);
  // GEM-15 (2945502, đã nghiệm thu): đề bài bỏ tiền tố "Ngày N:" vì làm vỡ intake Studio.
  assert.doesNotMatch(r.topic, /^Ngày \d+:/);
});

test("ensureDayTopic: gọi lần 2 cùng kit dùng đúng mục cũ, không bốc mục mới", () => {
  const bank = bankFixture();
  // Ca 06h đã ghim mục index 1 (Gạo ST25); ca 17h phải dựng lại đúng mục đó,
  // dù mục 0 (Chanh mật ong) vẫn đang "fresh".
  const queue = {
    dayTopic: { kitId: "farm", index: 1, title: "Gạo ST25", entry: { title: "Gạo ST25" }, setAt: "2026-11-12T01:00:00.000Z" },
  };
  const r = ensureDayTopic(queue, { kitId: "farm", bank, shift: "17h", dayIndex: 2 });
  assert.equal(r.fresh, false);
  assert.equal(r.index, 1);
  assert.equal(r.entry.title, "Gạo ST25");
  assert.match(r.topic, /Gạo ST25/);
  assert.doesNotMatch(r.topic, /Chanh mật ong/);
});

test("ensureDayTopic: dayTopic lệch kho (index ra ngoài) -> dựng lại đề từ entry đã ghim", () => {
  const queue = {
    dayTopic: { kitId: "farm", index: 9, title: "Mục đã mất", entry: { title: "Mục đã mất", demo: { sanPham: "Mật ong rừng" } } },
  };
  const r = ensureDayTopic(queue, { kitId: "farm", bank: bankFixture(), shift: "06h", dayIndex: 2 });
  // Fix round 1: kho mất mục thì KHÔNG rơi về buildTopic, vẫn dùng đúng đề đã ghim trong queue.
  assert.notEqual(r.topic, null);
  assert.match(r.topic, /Mục đã mất/);
  assert.equal(r.entry.title, "Mục đã mất");
  assert.equal(r.index, 9);
  assert.equal(r.fresh, false);
  assert.equal(r.reused, true);
  assert.equal(r.mismatch, true);
});

test("ensureDayTopic: dayTopic mất mục + không có entry đã lưu -> topic null (rơi về buildTopic)", () => {
  const queue = { dayTopic: { kitId: "farm", index: 9 } };
  const r = ensureDayTopic(queue, { kitId: "farm", bank: bankFixture(), shift: "06h", dayIndex: 2 });
  assert.equal(r.topic, null);
  assert.equal(r.entry, null);
  assert.equal(r.index, 9);
  assert.equal(r.fresh, false);
});

test("ensureDayTopic: kho thiếu kit -> topic null để ca rơi về buildTopic cũ", () => {
  const r = ensureDayTopic({}, { kitId: "tech", bank: bankFixture(), shift: "06h", dayIndex: 1 });
  assert.equal(r.topic, null);
  assert.equal(r.entry, null);
  assert.equal(r.index, null);
  assert.equal(r.fresh, false);
});

test("ensureDayTopic: mọi chủ đề đã dùng -> exhausted true, lấy mục cũ nhất", () => {
  const bank = bankFixture();
  bank.kits.farm.topics[0].status = "used";
  bank.kits.farm.topics[0].usedAt = "2026-11-01T00:00:00.000Z";
  bank.kits.farm.topics[1].status = "used";
  bank.kits.farm.topics[1].usedAt = "2026-11-05T00:00:00.000Z";

  const r = ensureDayTopic({}, { kitId: "farm", bank, shift: "06h", dayIndex: 2 });
  assert.equal(r.exhausted, true);
  assert.equal(r.fresh, true);
  assert.equal(r.index, 0);
  assert.equal(r.entry.title, "Chanh mật ong");
});

test("saveQueue: ghi file + sao lưu như writeCandidate, không để lại file tạm", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sq-"));
  const stateDir = path.join(dir, ".agents", "state");
  fs.mkdirSync(stateDir, { recursive: true });
  const queueFile = path.join(stateDir, "daily-publish-queue.json");
  fs.writeFileSync(queueFile, JSON.stringify({ dayIndex: 1, status: "OLD" }) + "\n");

  const queue = { dayIndex: 2, status: "NEW", dayTopic: { kitId: "farm", index: 0 } };
  const r = saveQueue({ queueFile, queue, root: dir });
  assert.equal(r.ok, true);
  assert.equal(r.dryRun, false);
  assert.ok(r.backup && fs.existsSync(r.backup));
  assert.match(r.backup, /tmp\/queue\.bak-\d{4}\.json$/);
  assert.equal(fs.existsSync(`${queueFile}.tmp`), false);

  const out = JSON.parse(fs.readFileSync(queueFile, "utf8"));
  assert.equal(out.dayIndex, 2);
  assert.equal(out.status, "NEW");
  assert.equal(out.dayTopic.index, 0);
});

test("saveQueue: dryRun không ghi file, không sao lưu", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sq-"));
  const stateDir = path.join(dir, ".agents", "state");
  fs.mkdirSync(stateDir, { recursive: true });
  const queueFile = path.join(stateDir, "daily-publish-queue.json");
  const before = JSON.stringify({ dayIndex: 1, status: "OLD" }) + "\n";
  fs.writeFileSync(queueFile, before);

  const r = saveQueue({ queueFile, queue: { dayIndex: 9 }, root: dir, dryRun: true });
  assert.equal(r.ok, true);
  assert.equal(r.dryRun, true);
  assert.equal(r.backup, null);
  assert.equal(fs.readFileSync(queueFile, "utf8"), before);
  assert.equal(fs.existsSync(path.join(dir, "tmp")), false);
});

// --- Fix round 1: seam hậu-render + ghim dayTopic (khoá đúng chỗ bug Critical 1) ---

test("pinDayTopic: queue mới có dayTopic đủ kitId/index/generation, không sửa queue vào", () => {
  const queue = { kitId: "farm", generation: 3, dayTopic: { kitId: "farm", index: 0 } };
  const next = pinDayTopic(queue, {
    kitId: "farm",
    entry: { title: "Gạo ST25", demo: { sanPham: "Gạo ST25" } },
    index: 1,
    generation: 4,
    at: "2026-11-12T01:00:00.000Z",
  });
  assert.notEqual(next, queue);
  assert.equal(next.dayTopic.kitId, "farm");
  assert.equal(next.dayTopic.index, 1);
  assert.equal(next.dayTopic.generation, 4);
  assert.equal(next.dayTopic.title, "Gạo ST25");
  assert.equal(next.dayTopic.setAt, "2026-11-12T01:00:00.000Z");
  assert.equal(next.dayTopic.entry.title, "Gạo ST25");
  // queue vào giữ nguyên (hàm thuần)
  assert.equal(queue.dayTopic.index, 0);
  assert.equal(queue.generation, 3);
});

test("pinDayTopic: thiếu generation thì lấy generation của queue", () => {
  const next = pinDayTopic({ kitId: "farm", generation: 3 }, { kitId: "farm", entry: { title: "X" }, index: 0 });
  assert.equal(next.dayTopic.generation, 3);
  assert.equal(next.dayTopic.index, 0);
});

test("applyPostRenderTopicUse: giữ needsNextGeneration + đánh dấu used/usedShifts", () => {
  const bank = bankFixture();
  bank.kits.farm.needsNextGeneration = true;
  const next = applyPostRenderTopicUse({
    bank,
    kitId: "farm",
    index: 1,
    shift: "06h",
    videoPath: "/tmp/a.mp4",
    at: "2026-11-12",
  });
  assert.equal(next.kits.farm.needsNextGeneration, true);
  assert.equal(next.kits.farm.topics[1].status, "used");
  assert.deepEqual(next.kits.farm.topics[1].usedShifts, ["06h"]);
  assert.deepEqual(next.kits.farm.topics[1].videoPaths, ["/tmp/a.mp4"]);
  // bank vào không bị đánh dấu (hàm thuần)
  assert.equal(bank.kits.farm.topics[1].status, "fresh");
});

test("applyPostRenderTopicUse: exhausted + render xong thì kho trên đĩa vẫn còn needsNextGeneration", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bank-"));
  const bankFile = path.join(dir, ".agents", "state", "kit-topic-bank.json");
  // Ảnh chụp ca đọc lúc đầu (17h/06h): kho chưa có cờ.
  writeBank(bankFile, bankFixture());
  const staleBank = readBank(bankFile);

  // Ca cạn đề -> bật cờ rồi ghi kho.
  writeBank(bankFile, {
    ...staleBank,
    kits: { ...staleBank.kits, farm: { ...staleBank.kits.farm, needsNextGeneration: true } },
  });

  // Sau render: runLocked phải đọc LẠI kho rồi mới ghi lần dùng.
  const latest = readBank(bankFile);
  const next = applyPostRenderTopicUse({ bank: latest, kitId: "farm", index: 0, shift: "06h", videoPath: "/tmp/a.mp4", at: "2026-11-12" });
  writeBank(bankFile, next);

  const after = readBank(bankFile);
  assert.equal(after.kits.farm.needsNextGeneration, true);
  assert.equal(after.kits.farm.topics[0].status, "used");

  // Đúng cơ chế hỏng cũ: ghi bằng ảnh chụp đọc trước khi bật cờ thì cờ biến mất.
  const wrong = applyPostRenderTopicUse({ bank: staleBank, kitId: "farm", index: 0, shift: "06h" });
  assert.equal(wrong.kits.farm.needsNextGeneration, undefined);
});

test("withNeedsNextGeneration + applyPostRenderTopicUse: ảnh chụp cũ vẫn giữ cờ sau lần ghi dùng chủ đề", () => {
  const stale = bankFixture();
  const flagged = withNeedsNextGeneration(stale, "farm");
  assert.equal(flagged.kits.farm.needsNextGeneration, true);
  // bank vào không bị sửa (hàm thuần)
  assert.equal(stale.kits.farm.needsNextGeneration, undefined);
  // Cùng một object vừa bật cờ vừa ghi lần dùng -> cờ còn nguyên, đây là hình dạng runLocked.
  const next = applyPostRenderTopicUse({ bank: flagged, kitId: "farm", index: 0, shift: "17h", at: "2026-11-12" });
  assert.equal(next.kits.farm.needsNextGeneration, true);
  assert.equal(next.kits.farm.topics[0].status, "used");
});

test("CLI: đang chờ duyệt từ hôm trước -> skipped=awaiting-upload, không giành khoá/mở Chrome", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "userloop-freeze-"));
  try {
    const queueFile = path.join(root, ".agents", "state", "daily-publish-queue.json");
    fs.mkdirSync(path.dirname(queueFile), { recursive: true });
    const videoPath = "tmp/Ngay05_option-compare.mp4";
    fs.mkdirSync(path.join(root, "tmp"), { recursive: true });
    fs.writeFileSync(path.join(root, videoPath), "mp4-gia");
    fs.writeFileSync(queueFile, JSON.stringify({
      dayIndex: 5,
      kitId: "option-compare",
      status: "READY_FOR_20H_UPLOAD",
      selectedWinner: { status: "READY_FOR_20H_UPLOAD", videoPath, decidedAt: "2026-11-20T23:43:00Z" },
      candidates: {},
    }, null, 2) + "\n");

    const res = spawnSync(
      process.execPath,
      [SCRIPT, "--shift", "06h", "--root", root, "--queue-file", queueFile],
      { encoding: "utf8", timeout: 30000 },
    );
    assert.equal(res.status, 0, res.stderr);
    const lines = res.stdout.trim().split("\n").filter(Boolean);
    const summary = JSON.parse(lines[lines.length - 1]);
    assert.equal(summary.skipped, "awaiting-upload");
    assert.equal(summary.action, "skip");
    assert.equal(summary.reason, "awaiting_approval");
    assert.equal(summary.kitId, "option-compare");
    assert.equal(
      fs.existsSync(path.join(root, ".agents", "state", "locks", "user-shift-06h.lock")),
      false,
      "đóng băng phải thoát trước acquireLock, không mở Chrome",
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

// ── Vá 08/12: kẹt Ngày 6 — cùng Project fail ≥ 2 ca liên tiếp thì dừng, không mở Chrome ──
// Chuỗi lỗi thật: tmp/logs/user-shift-17h.log 2026-12-07 (`le: 36 chars > 22`) và
// 2026-12-08 (`bước "cho-render": dựng video hỏng trên giao diện`, errorCode JOB_FAILED).
const REAL_CHARS_FAIL =
  'bước "resume-project": job dựng dot failed: le: 36 chars > 22  "11 phút chờ: điều người mua nên biết"\n  x estimated 91 s vs target 60-90 s: remove a scene or shorten/lengthen screen text\n2 problem(s): fix script.json and run this again';

function writeProgressFixture(root, date, shift, data) {
  const file = path.join(root, "tmp", `user-loop-${shift}-${date}.json`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ shift, date, at: `${date}T11:00:00.000Z`, ...data }, null, 2) + "\n");
}

test("readShiftHistory: chỉ đọc hồ sơ user-loop, bỏ file hỏng và bản ghi không có projectId", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "userloop-hist-"));
  try {
    writeProgressFixture(root, "2026-12-07", "17h", { projectId: "p-1", status: "failed", reason: REAL_CHARS_FAIL });
    writeProgressFixture(root, "2026-12-08", "06h", { projectId: "p-1", status: "failed", reason: "x" });
    writeProgressFixture(root, "2026-12-08", "17h", { status: "failed" }); // không có projectId -> bỏ
    fs.writeFileSync(path.join(root, "tmp", "user-loop-17h-2026-12-09.json"), "{hỏng");
    fs.writeFileSync(path.join(root, "tmp", "user-loop-x.json"), "{}");

    const hist = readShiftHistory(root);
    assert.equal(hist.length, 2);
    assert.deepEqual(hist.map((r) => `${r.date} ${r.shift}`).sort(), ["2026-12-07 17h", "2026-12-08 06h"]);
    assert.equal(hist.every((r) => r.projectId === "p-1"), true);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("CLI: cùng Project fail ≥ 2 ca liên tiếp -> blocked-repeat, exit 0, không giành khoá/mở Chrome", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "userloop-repeat-"));
  try {
    const queueFile = path.join(root, ".agents", "state", "daily-publish-queue.json");
    fs.mkdirSync(path.dirname(queueFile), { recursive: true });
    fs.writeFileSync(queueFile, JSON.stringify({
      dayIndex: 6,
      kitId: "explainer",
      status: "AWAITING_06H_BASIC",
      candidates: {},
    }, null, 2) + "\n");

    // Lỗi KHÔNG phải kịch bản (timeout): chính sách cũ vẫn resume, nên đây mới là ca cần lưới chặn.
    // Hồ sơ ca HÔM NAY bắt buộc phải có `projectId` thì mới có đường resume để chặn
    // (resume-policy: không có hồ sơ hôm nay thì ca tự dựng Project mới, không chặn).
    // Ngày ghi động để test không phụ thuộc ngày chạy; hôm qua + hôm nay = đúng 2 ca liền.
    const today = dateVN(new Date());
    const yesterday = dateVN(new Date(Date.now() - 24 * 60 * 60 * 1000));
    writeProgressFixture(root, yesterday, "17h", {
      projectId: "ngay-6-chu-de-11-phut-2", status: "failed", reason: "browser: timeout 30000ms",
    });
    writeProgressFixture(root, today, "17h", {
      projectId: "ngay-6-chu-de-11-phut-2", status: "failed", reason: "browser: timeout 30000ms",
    });

    // --no-browser: lưới an toàn của chính test. Nếu cổng chặn hết hiệu lực thì CLI thoát ngay
    // (action="plan-only") và assert đỏ trong ~0,3 s, thay vì mở Chrome thật rồi treo tới 600 s.
    const res = spawnSync(
      process.execPath,
      [SCRIPT, "--shift", "17h", "--root", root, "--queue-file", queueFile, "--no-browser"],
      { encoding: "utf8", timeout: 30000 },
    );
    assert.equal(res.status, 0, res.stderr);
    const lines = res.stdout.trim().split("\n").filter(Boolean);
    const summary = JSON.parse(lines[lines.length - 1]);
    assert.equal(summary.action, "blocked-repeat");
    assert.equal(summary.skipped, "blocked-repeat");
    assert.equal(summary.consecutiveFailures, 2);
    assert.equal(summary.projectId, "ngay-6-chu-de-11-phut-2");
    assert.match(String(summary.reason), /fail 2 ca liên tiếp/);
    assert.equal(
      fs.existsSync(path.join(root, ".agents", "state", "locks", "user-shift-17h.lock")),
      false,
      "blocked-repeat phải thoát trước acquireLock, không mở Chrome, không gọi dựng",
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
