// ledger-writer.mjs — ghi bài học hằng ngày vào sổ não, thay chỗ Gemini đã chết.
//
// Người ghi cũ là phiên Gemini (`tmp/merge-ledger.mjs:43`: "Gemini append bài học"); từ 09/11/2026
// Gemini không còn hoạt động nên `dailyLessonsLearned` đứng yên ở 2 entry. File này ghi đúng shape
// mà `sokinl-ai/app/tools/intelligence-ledger.mjs` đang đọc (`pickLessons`/`lessonLine`), để
// `injectLearning()` bơm được bài học mới vào lần sinh kịch bản sau mà không phải sửa tầng Studio.
//
// Luật ghi: backup TRƯỚC, ghi atomic (file tạm + rename), trùng `date + kitId` thì cập nhật thay vì
// thêm — chạy lại ca trong ngày không được nhân đôi bài học.

import fs from "node:fs";
import path from "node:path";
import { internal60From } from "./rubric-score.mjs";

export const WRITTEN_BY = "user-loop/rubric-llm";

function readJson(file, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

/** Ghi atomic: ghi file tạm cùng thư mục rồi rename, tránh nửa file khi máy tắt giữa chừng. */
function writeJsonAtomic(file, data) {
  const dir = path.dirname(file);
  fs.mkdirSync(dir, { recursive: true });
  const tmp = path.join(dir, `.${path.basename(file)}.${process.pid}.tmp`);
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + "\n", "utf8");
  fs.renameSync(tmp, file);
}

function backupFile(file, root) {
  const base = root || path.dirname(path.dirname(path.dirname(file)));
  const dir = path.join(base, "tmp");
  fs.mkdirSync(dir, { recursive: true });
  const hhmm = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(new Date())
    .replace(":", "");
  let out = path.join(dir, `ledger.bak-${hhmm}.json`);
  let n = 2;
  while (fs.existsSync(out)) out = path.join(dir, `ledger.bak-${hhmm}-${n++}.json`);
  fs.copyFileSync(file, out);
  return out;
}

/** Bản ghi phía A/B của một candidate: điểm, mức, lỗi, nội lực. */
function sideOf(candidate, score) {
  if (!candidate) return null;
  const s = score || candidate.rubricThamMyV1_1 || null;
  const diem = Number.isFinite(Number(s?.diem)) ? Number(s.diem) : null;
  const noiLuc = s?.noi_luc || null;
  return {
    id: String(candidate.filePath || candidate.videoPath || candidate.version || "?")
      .split("/")
      .pop()
      .replace(/\.mp4$/i, ""),
    version: candidate.version || null,
    internalScore60: diem !== null && noiLuc ? internal60From({ noi_luc: noiLuc, diem }) : null,
    rubricScore100: diem,
    muc: s?.muc || null,
    flaws: Array.isArray(s?.flaws) ? s.flaws.slice(0, 3) : [],
    unstable: Boolean(s?.unstable),
  };
}

/** Xác định bản thắng theo `selectedWinner.version`; không có thì lấy candidate của ca đang chạy. */
function splitWinner(queue, scores, shift) {
  const c6 = queue?.candidates?.candidate_6h || null;
  const c17 = queue?.candidates?.candidate_17h || null;
  const winVersion = queue?.selectedWinner?.version || null;
  let winKey = null;
  if (winVersion && c17 && c17.version === winVersion) winKey = "candidate_17h";
  else if (winVersion && c6 && c6.version === winVersion) winKey = "candidate_6h";
  else winKey = shift === "17h" ? "candidate_17h" : "candidate_6h";
  const loserKey = winKey === "candidate_6h" ? "candidate_17h" : "candidate_6h";
  return {
    win: sideOf(queue?.candidates?.[winKey], scores?.[winKey]),
    lose: sideOf(queue?.candidates?.[loserKey], scores?.[loserKey]),
    winKey,
  };
}

/**
 * Dựng entry đúng shape `dailyLessonsLearned` mà `intelligence-ledger.mjs` đang đọc.
 * @returns {object}
 */
export function buildLessonEntry({
  queue,
  scores = {},
  baselineDiem = null,
  unstable = false,
  date,
  round = queue?.round ?? 1,
  day = queue?.dayIndex ?? null,
  angleId = null,
  shift = "06h",
}) {
  const { win, lose } = splitWinner(queue, scores, shift);
  // Cẩn thận: Number(null) === 0, nên phải chặn null TRƯỚC khi đổi sang số, không thì
  // "chưa chấm" bị ghi thành "0 điểm" và margin thành 0.
  const num = (x) => (x === null || x === undefined || x === "" ? null : Number.isFinite(Number(x)) ? Number(x) : null);
  const s6 = num(win?.rubricScore100);
  const s17 = num(lose?.rubricScore100);
  const margin = s6 !== null && s17 !== null ? Number(Math.abs(s6 - s17).toFixed(1)) : null;
  const winScore = scores?.[shift === "17h" ? "candidate_17h" : "candidate_6h"] || win || null;
  const rules = Array.isArray(winScore?.luat_cho_luot_sau)
    ? winScore.luat_cho_luot_sau.map((r) => String(r).slice(0, 200)).filter(Boolean).slice(0, 2)
    : null;

  return {
    date: date || new Date().toISOString().slice(0, 10),
    round,
    day,
    kitId: queue?.kitId || null,
    kitTitle: queue?.kitTitle || null,
    shift,
    abEvaluation: {
      winner: win,
      loser: lose,
      margin,
      hoa: margin !== null && margin < 2,
      unstable: Boolean(unstable || win?.unstable || lose?.unstable),
    },
    aiEvolutionRuleForNextRun: rules,
    topicCluster: angleId,
    baselineDiem: Number.isFinite(Number(baselineDiem)) ? Number(baselineDiem) : null,
    writtenBy: WRITTEN_BY,
  };
}

/**
 * Ghi bài học vào ledger. Trùng `date + kitId` thì thay thế (chạy lại ca không nhân đôi).
 * @returns {{ok:boolean, backup:string|null, replaced:boolean}}
 */
export function appendLesson({ ledgerFile, entry, root = null, dryRun = false }) {
  const ledger = readJson(ledgerFile, {}) || {};
  const lessons = Array.isArray(ledger.dailyLessonsLearned) ? ledger.dailyLessonsLearned.slice() : [];
  const idx = lessons.findIndex((l) => l && l.date === entry.date && (l.kitId || null) === (entry.kitId || null));
  const replaced = idx >= 0;
  if (replaced) lessons[idx] = entry;
  else lessons.push(entry);
  ledger.dailyLessonsLearned = lessons;

  if (dryRun) return { ok: true, backup: null, replaced };
  const backup = fs.existsSync(ledgerFile) ? backupFile(ledgerFile, root) : null;
  writeJsonAtomic(ledgerFile, ledger);
  return { ok: true, backup, replaced };
}

/**
 * Thêm quyết định của anh Long về cách ghép nội lực 6.0 (giữ `scoringRubricLocked = true`).
 * Không xoá quyết định cũ; chỉ thêm nhánh `internalComposition` nếu chưa có.
 */
export function writeOwnerDecision(ledger, { approvedAt = "2026-11-11" } = {}) {
  const next = JSON.parse(JSON.stringify(ledger || {}));
  next.ownerDecisionsLocked = next.ownerDecisionsLocked || {};
  next.ownerDecisionsLocked.scoringRubricLocked = true;
  next.ownerDecisionsLocked.scoringRubric = next.ownerDecisionsLocked.scoringRubric || {};
  next.ownerDecisionsLocked.scoringRubric.internalComposition = {
    visualAudioPacing: "diem_tham_my_v1_1 / 100 * 1.5",
    others: "llm/user-loop",
    formula: "internal60 = inspiration + clarity + dna + diem_tham_my/100*1.5",
    approvedBy: "anh Long",
    approvedAt,
    // Ngưỡng hoà A/B: anh Long chốt 11/11/2026 GIỮ 2 điểm dù nhiễu chấm đo được 0-7,5 điểm.
    // video bất ổn thì đánh cờ `unstable` để báo cáo, không tự nới ngưỡng.
    abTieThreshold: 2,
    abTieThresholdNote: "giữ 2 điểm (anh Long chốt 2026-11-11), nhiễu được ghi bằng cờ unstable",
  };
  return next;
}

/** Đọc ledger, thêm quyết định nếu thiếu, ghi atomic. */
export function ensureOwnerDecision({ ledgerFile, root = null, approvedAt = "2026-11-11", dryRun = false }) {
  const ledger = readJson(ledgerFile, null);
  if (!ledger) return { ok: false, reason: "ledger_not_found", written: false };
  if (ledger?.ownerDecisionsLocked?.scoringRubric?.internalComposition) {
    return { ok: true, written: false, reason: "already_present" };
  }
  const next = writeOwnerDecision(ledger, { approvedAt });
  if (!dryRun) {
    const backup = backupFile(ledgerFile, root);
    writeJsonAtomic(ledgerFile, next);
    return { ok: true, written: true, backup };
  }
  return { ok: true, written: false, dryRun: true };
}

export { readJson, writeJsonAtomic, backupFile };
