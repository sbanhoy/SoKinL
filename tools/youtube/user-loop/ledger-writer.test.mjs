import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildLessonEntry, appendLesson, writeOwnerDecision, ensureOwnerDecision } from "./ledger-writer.mjs";

const sc = (d, a1 = 3) => ({
  diem: d, muc: { A1: a1 }, ly_do: {}, flaws: ["lỗi 1"],
  noi_luc: { inspiration: 2, clarity: 1.5, dna: 1 }, luat_cho_luot_sau: ["luật A"], unstable: false, spread: 1,
});

const mkQueue = (winnerVersion = "v1_6h_Basic") => ({
  dayIndex: 3, round: 1, kitId: "tech", kitTitle: "Giải thích công nghệ",
  candidates: {
    candidate_6h: { version: "v1_6h_Basic", filePath: "tmp/Ngay03_tech_v1_6h_Basic.mp4", rubricThamMyV1_1: sc(78) },
    candidate_17h: { version: "v2_17h_Pro", filePath: "tmp/Ngay03_tech_v2_17h_Pro.mp4", rubricThamMyV1_1: sc(68.5, 2) },
  },
  selectedWinner: { version: winnerVersion },
});

test("entry đúng shape: winner/loser, internalScore60, luật, cluster", () => {
  const e = buildLessonEntry({
    queue: mkQueue(),
    scores: { candidate_6h: sc(78), candidate_17h: sc(68.5, 2) },
    date: "2026-11-11", round: 1, day: 3, angleId: "chi-phi-that", shift: "06h",
  });
  assert.equal(e.kitId, "tech");
  assert.equal(e.abEvaluation.winner.rubricScore100, 78);
  assert.equal(e.abEvaluation.winner.internalScore60, 5.67);
  assert.ok(e.abEvaluation.loser.id.includes("17h"));
  assert.deepEqual(e.aiEvolutionRuleForNextRun, ["luật A"]);
  assert.equal(e.topicCluster, "chi-phi-that");
  assert.equal(e.abEvaluation.margin, 9.5);
  assert.equal(e.abEvaluation.hoa, false);
  assert.equal(e.writtenBy, "user-loop/rubric-llm");
});

test("chưa chấm điểm: vẫn ghi entry, margin null, rules null", () => {
  const q = mkQueue();
  q.candidates.candidate_6h = { version: "v1_6h_Basic", filePath: "tmp/Ngay03_tech_v1_6h_Basic.mp4" };
  q.candidates.candidate_17h = { version: "v2_17h_Pro", filePath: "tmp/Ngay03_tech_v2_17h_Pro.mp4" };
  const e = buildLessonEntry({ queue: q, scores: {}, date: "2026-11-11", shift: "06h" });
  assert.equal(e.abEvaluation.winner.rubricScore100, null);
  assert.equal(e.abEvaluation.winner.internalScore60, null);
  assert.equal(e.abEvaluation.margin, null);
  assert.equal(e.aiEvolutionRuleForNextRun, null);
});

test("appendLesson thêm mới, có backup, trùng ngày+kit thì cập nhật (không nhân đôi)", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lw-"));
  const f = path.join(dir, ".agents", "state", "ledger.json");
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify({ dailyLessonsLearned: [] }));
  const e1 = buildLessonEntry({ queue: mkQueue(), scores: { candidate_6h: sc(78), candidate_17h: sc(68.5, 2) }, date: "2026-11-11", shift: "06h" });
  const r1 = appendLesson({ ledgerFile: f, entry: e1, root: dir });
  assert.equal(r1.replaced, false);
  assert.ok(fs.existsSync(r1.backup));
  const e2 = { ...e1, aiEvolutionRuleForNextRun: ["luật mới"] };
  const r2 = appendLesson({ ledgerFile: f, entry: e2, root: dir });
  assert.equal(r2.replaced, true);
  const led = JSON.parse(fs.readFileSync(f, "utf8"));
  assert.equal(led.dailyLessonsLearned.length, 1);
  assert.deepEqual(led.dailyLessonsLearned[0].aiEvolutionRuleForNextRun, ["luật mới"]);
});

test("appendLesson dryRun không ghi file", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lw-dry-"));
  const f = path.join(dir, "ledger.json");
  fs.writeFileSync(f, JSON.stringify({ dailyLessonsLearned: [] }));
  const before = fs.readFileSync(f, "utf8");
  appendLesson({ ledgerFile: f, entry: { date: "d", kitId: "k" }, root: dir, dryRun: true });
  assert.equal(fs.readFileSync(f, "utf8"), before);
});

test("writeOwnerDecision thêm internalComposition, giữ locked=true, không xoá quyết định cũ", () => {
  const l = { ownerDecisionsLocked: { scoringRubricLocked: true, approvedBy: "anh Long", approvedAt: "2026-11-09" } };
  const out = writeOwnerDecision(l, { approvedAt: "2026-11-11" });
  assert.equal(out.ownerDecisionsLocked.scoringRubricLocked, true);
  assert.equal(out.ownerDecisionsLocked.approvedBy, "anh Long");
  assert.equal(out.ownerDecisionsLocked.scoringRubric.internalComposition.approvedBy, "anh Long");
  assert.equal(out.ownerDecisionsLocked.scoringRubric.internalComposition.approvedAt, "2026-11-11");
});

test("ensureOwnerDecision ghi 1 lần, lần sau không ghi lại", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lw-own-"));
  const f = path.join(dir, "ledger.json");
  fs.writeFileSync(f, JSON.stringify({ ownerDecisionsLocked: { scoringRubricLocked: true } }));
  const r1 = ensureOwnerDecision({ ledgerFile: f, root: dir, approvedAt: "2026-11-11" });
  assert.equal(r1.written, true);
  const r2 = ensureOwnerDecision({ ledgerFile: f, root: dir, approvedAt: "2026-11-11" });
  assert.equal(r2.written, false);
  assert.equal(r2.reason, "already_present");
});
