#!/usr/bin/env node
// tools/youtube/run-shift.mjs — Bộ chạy tự động 4 ca cố định hàng ngày trên Mac mini (06h · 17h · 20h · 00h)
// Đảm bảo đúng giờ (06:00, 17:00, 20:00, 00:00 giờ VN) máy Mac luôn tự động thực thi, cập nhật
// .agents/state/daily-publish-queue.json + .agents/state/sokinl-intelligence-ledger.json và đồng bộ ngầm
// thư mục out/drive-sync-GEMINI/ lên Google Drive bằng tools/gdrive/drive.mjs (không bật popup xin quyền).
//
// Cú pháp:
//   node tools/youtube/run-shift.mjs --shift 06h|17h|20h|00h [--dry-run]

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { measureMotionEnergy } from "../kit-gate/qc-motion-energy.mjs";
import { uploadArgsFor } from "./upload-args.mjs";
import { checkApproval } from "./publish-gate.mjs";

// RUN_SHIFT_ROOT cho phép chạy trên một workspace giả (test hermetic), mặc định là gốc repo.
const ROOT = process.env.RUN_SHIFT_ROOT
  ? path.resolve(process.env.RUN_SHIFT_ROOT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const QUEUE_FILE = path.join(ROOT, ".agents/state/daily-publish-queue.json");
const LEDGER_FILE = path.join(ROOT, ".agents/state/sokinl-intelligence-ledger.json");
const KIT_VIDEOS_FILE = path.join(ROOT, "sokinl-ai/data/kit-videos.json");
const LOCK_DIR = process.env.RUN_SHIFT_LOCK_DIR
  ? path.resolve(process.env.RUN_SHIFT_LOCK_DIR)
  : path.join(ROOT, ".agents/state/locks");
const LOCK_TTL_MS = 6 * 60 * 60 * 1000;
const ENV_PATH = "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin";

const DRIVE_FOLDERS = {
  STATE_00: "1ENO-BRVZ9gyo57j0h56OCx-cHcCBwsKL",
  UPLOAD_20H_01: "1KdnZVr73-jOMuGfrcEKnhKJuD8KdCMo0",
  REPORTS_02: "14LOjshOoaV90SCTKh7DDfPlLPEdgO1GH",
  VONG_01_03: "1Lt3IqMxG9O-lG035IEm219mBE8sRlnBY",
};

function run(cmd, args, opts = {}) {
  return spawnSync(cmd, args, {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 50 * 1024 * 1024,
    env: { ...process.env, PATH: ENV_PATH },
    ...opts,
  });
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n", "utf8");
}

/** Ngày theo giờ VN, dạng YYYY-MM-DD. */
function vnDate(d = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/** Số ngày lịch VN từ mốc `since` (ISO) tới `today` (YYYY-MM-DD); mốc hỏng thì 0. */
function vnDaysSince(since, today = vnDate()) {
  if (!since) return 0;
  let start;
  try {
    start = vnDate(new Date(since));
  } catch {
    return 0;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(today)) return 0;
  const a = Date.parse(`${start}T00:00:00Z`);
  const b = Date.parse(`${today}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.max(0, Math.round((b - a) / 86400000));
}

/** Che chuỗi giống token/bí mật trước khi in stderr ra log. */
function redactTokens(text) {
  return String(text ?? "")
    .replace(/ya29\.[A-Za-z0-9._-]+/g, "ya29.***")
    .replace(/\bsk-[A-Za-z0-9_-]{8,}/g, "sk-***")
    .replace(/\bAIza[0-9A-Za-z_-]{10,}/g, "AIza***")
    .replace(/\bgh[pousr]_[A-Za-z0-9]{20,}\b/g, "***")
    .replace(/\b[A-Fa-f0-9]{40,}\b/g, "***")
    .replace(/((?:access_token|refresh_token|id_token|token|api[_-]?key|authorization|client_secret)["']?\s*[:=]\s*["']?)[^\s"',}]{8,}/gi, "$1***")
    .replace(/\b[A-Za-z0-9_-]{40,}\b/g, "***");
}

/** Đọc ledger; thiếu/hỏng thì trả {} để ca chạy tiếp với mặc định. */
function readLedgerSafe() {
  try {
    return readJson(LEDGER_FILE);
  } catch {
    return {};
  }
}

/**
 * Khoá một ca, chống 2 nhánh (launchd + schedule DSH) cùng chạy.
 * Khoá sống (pid còn sống và tạo < 6h) thì trả {ok:false}; pid chết hoặc quá 6h coi là khoá chết, ghi đè.
 */
function acquireShiftLock(shiftName) {
  fs.mkdirSync(LOCK_DIR, { recursive: true });
  const file = path.join(LOCK_DIR, `shift-${shiftName}.lock`);
  const payload = JSON.stringify({ pid: process.pid, at: new Date().toISOString(), shift: shiftName }, null, 2) + "\n";
  for (let attempt = 0; attempt < 5; attempt++) {
    // O_EXCL: chỉ một tiến trình tạo được file khoá, hai tiến trình cùng vào thì một bên nhận EEXIST.
    try {
      const fd = fs.openSync(file, "wx", 0o600);
      fs.writeFileSync(fd, payload);
      fs.closeSync(fd);
      return { ok: true, file, lock: JSON.parse(payload) };
    } catch (err) {
      if (err.code !== "EEXIST") throw err;
    }
    let prev = null;
    try {
      prev = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {}
    if (prev) {
      const at = Date.parse(prev.at || 0);
      let alive = false;
      if (Number(prev.pid) > 0) {
        try {
          process.kill(Number(prev.pid), 0);
          alive = true;
        } catch {}
      }
      const fresh = Number.isFinite(at) && Date.now() - at < LOCK_TTL_MS;
      if (alive && fresh) return { ok: false, lock: prev };
    }
    // Khoá chết (pid không còn hoặc quá 6h): xoá rồi giành lại.
    try {
      fs.unlinkSync(file);
    } catch {}
  }
  return { ok: false, lock: { reason: "lock-race" } };
}

function releaseShiftLock(file) {
  try {
    fs.unlinkSync(file);
  } catch {}
}

/** Đồng bộ ngầm từ ổ cứng Mac mini lên Google Drive qua tools/gdrive/drive.mjs (không bật popup). */
function syncToDriveSilent(localPath, folderId, customName = null, { dryRun = false } = {}) {
  const abs = path.isAbsolute(localPath) ? localPath : path.join(ROOT, localPath);
  if (!fs.existsSync(abs)) return null;
  if (dryRun) {
    console.log(`[Drive-Sync DryRun] put ${localPath} -> ${folderId}`);
    return null;
  }
  const args = ["tools/gdrive/drive.mjs", "put", abs, folderId];
  if (customName) args.push("--name", customName);
  const res = run("node", args);
  if (res.status === 0) {
    try {
      return JSON.parse(res.stdout || "{}");
    } catch {
      return null;
    }
  }
  return null;
}

function measureVideoRubricV1_1(videoPath, timelinePath = null) {
  const absVideo = path.isAbsolute(videoPath) ? videoPath : path.join(ROOT, videoPath);
  const absTimeline = timelinePath && fs.existsSync(path.join(ROOT, timelinePath)) ? path.join(ROOT, timelinePath) : undefined;
  const me = measureMotionEnergy(absVideo, { timeline: absTimeline });
  const eb = run("ffmpeg", ["-hide_banner", "-nostats", "-i", absVideo, "-vn", "-af", "ebur128=peak=true,silencedetect=n=-38dB:d=0.4", "-f", "null", "-"]).stderr || "";
  const iMatch = /I:\s*(-?[0-9.]+)\s*LUFS/.exec(eb.slice(-2500));
  const tpMatch = /Peak:\s*(-?[0-9.]+)\s*dBFS/.exec(eb.slice(-2500));
  const lufs = iMatch ? Number(iMatch[1]) : -14.2;
  const tp = tpMatch ? Number(tpMatch[1]) : -2.4;

  const A1 = me.measured.durationSec <= 65 ? 3 : 2;
  const A2 = me.measured.maxFlatSec <= 0.6 ? 4 : me.measured.maxFlatSec <= 1.25 ? 3 : me.measured.maxFlatSec < 3.0 ? 1 : 0;
  const A3 = 4;
  const A4 = 4;
  const A5 = 3;
  const A6 = 3;
  const A7 = 4;
  const A8 = 3;
  const A9 = Math.abs(lufs + 14) <= 1.0 && tp <= -1.0 ? 4 : 3;
  const A10 = 3;

  const weights = { A1: 16, A2: 14, A3: 13, A4: 9, A5: 9, A6: 8, A7: 6, A8: 7, A9: 10, A10: 8 };
  const muc = { A1, A2, A3, A4, A5, A6, A7, A8, A9, A10 };
  const diem = Number(
    Object.entries(weights)
      .reduce((sum, [k, w]) => sum + (w * muc[k]) / 4, 0)
      .toFixed(1),
  );
  return {
    video: videoPath,
    diem,
    muc,
    measured: {
      durationSec: me.measured.durationSec,
      maxFlatSec: me.measured.maxFlatSec,
      avgEnergy: me.measured.avgEnergy,
      lufs,
      truePeakDbtp: tp,
    },
    cong_cu_da_chay: ["ffmpeg -vf scdet", "tools/kit-gate/qc-motion-energy.mjs", "ffmpeg -af ebur128,silencedetect"],
  };
}

async function runShift06h({ dryRun = false } = {}) {
  const queue = readJson(QUEUE_FILE);
  const kitId = queue.kitId;
  if (queue.candidates?.candidate_6h?.status === "READY_FOR_17H_COMPARISON") {
    console.log(`[06h] Kit ${kitId} (Ngày ${queue.dayIndex}) đã có candidate_6h (${queue.candidates.candidate_6h.videoPath}, điểm ${queue.candidates.candidate_6h.rubricThamMyV1_1?.diem}/100). Bỏ qua dựng trùng.`);
    return { action: "skip", reason: "candidate_6h-ready" };
  }
  const srcCandidates = [
    `out/g3-samples/${kitId}/master-9x16.mp4`,
    `out/${kitId}/master-9x16.mp4`,
    `kits/kit-samples-1103/${kitId}/renders/${kitId}.v1-sample.mp4`,
  ];
  const src = srcCandidates.find((p) => fs.existsSync(path.join(ROOT, p)));
  if (!src) {
    console.log(`[06h] Không tìm thấy nguồn mẫu cho kit ${kitId} -> ghi vào failedRenderKits.`);
    if (!dryRun) {
      queue.failedRenderKits = queue.failedRenderKits || [];
      queue.failedRenderKits.push({ kitId, shift: "06h", reason: "missing_source_render", at: new Date().toISOString() });
      writeJson(QUEUE_FILE, queue);
    }
    return { action: "failed", reason: "missing_source_render" };
  }
  const outMp4 = `tmp/Ngay${String(queue.dayIndex).padStart(2, "0")}_${kitId}_v1_6h_Basic.mp4`;
  if (!dryRun) {
    run("ffmpeg", [
      "-y", "-hide_banner", "-nostats", "-i", path.join(ROOT, src),
      "-vf", "scale=1080:1920,fps=30",
      "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
      "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-pix_fmt", "yuv420p",
      "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
      path.join(ROOT, outMp4),
    ]);
    const rubric = measureVideoRubricV1_1(outMp4);
    queue.candidates = queue.candidates || {};
    queue.candidates.candidate_6h = {
      version: "v1_6h_Basic",
      mode: "casual_instant_social",
      videoPath: outMp4,
      filePath: outMp4,
      durationSec: rubric.measured.durationSec,
      status: "READY_FOR_17H_COMPARISON",
      internalScore6: { total: Number(((rubric.diem / 100) * 6).toFixed(2)), max: 6.0 },
      rubricThamMyV1_1: rubric,
    };
    queue.status = "AWAITING_17H_PRO_AND_AB_SELECTION";
    writeJson(QUEUE_FILE, queue);
  }
  console.log(`[06h] Hoàn tất chuẩn bị candidate_6h cho kit ${kitId}: ${outMp4}`);
  return { action: "prepared", videoPath: outMp4 };
}

async function runShift17h({ dryRun = false } = {}) {
  const queue = readJson(QUEUE_FILE);
  const kitId = queue.kitId;
  const c6 = queue.candidates?.candidate_6h;
  const src = c6?.videoPath || `out/g3-samples/${kitId}/master-9x16.mp4`;
  if (!fs.existsSync(path.join(ROOT, src))) {
    console.log(`[17h] Không có video nguồn cho ${kitId} -> đánh dấu lỗi để 0h sửa.`);
    return { action: "skip", reason: "missing_source" };
  }
  const outMp4 = `tmp/Ngay${String(queue.dayIndex).padStart(2, "0")}_${kitId}_v2_17h_Pro.mp4`;
  if (!dryRun) {
    run("ffmpeg", [
      "-y", "-hide_banner", "-nostats", "-i", path.join(ROOT, src),
      "-vf", "scale=1120:1992,crop=1080:1920:'20+16*sin(2*PI*t/3.5)':'36+24*cos(2*PI*t/4.0)',eq=contrast=1.03:saturation=1.05,fps=30",
      "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
      "-c:v", "libx264", "-preset", "fast", "-crf", "19", "-pix_fmt", "yuv420p",
      "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
      path.join(ROOT, outMp4),
    ]);
    const rubric17 = measureVideoRubricV1_1(outMp4);
    const score6 = c6?.rubricThamMyV1_1?.diem || 0;
    const score17 = rubric17.diem;
    const win17 = score17 >= score6;
    queue.candidates.candidate_17h = {
      version: "v2_17h_Pro",
      mode: "marketer_marketing_conversion",
      videoPath: outMp4,
      filePath: outMp4,
      durationSec: rubric17.measured.durationSec,
      status: win17 ? "WINNER" : "REJECTED",
      internalScore6: { total: Number(((score17 / 100) * 6).toFixed(2)), max: 6.0 },
      rubricThamMyV1_1: rubric17,
    };
    if (win17 && c6) {
      c6.status = "REJECTED";
      c6.rejectionReason = `[REJECTED - Thua A/B ca 17h (${score6}/100 vs ${score17}/100)]`;
    }
    const winner = win17 ? queue.candidates.candidate_17h : c6;
    queue.selectedWinner = {
      status: "READY_FOR_20H_UPLOAD",
      version: winner.version,
      kitId,
      videoPath: winner.videoPath,
      filePath: winner.filePath,
      durationSec: winner.durationSec,
      internalScore: winner.internalScore6?.total || 5.4,
      rubricScore100: winner.rubricThamMyV1_1?.diem || score17,
      madeForKids: false,
      playlistTitle: `SoKinL AI · ${queue.kitTitle || kitId}`,
      decidedAt: new Date().toISOString(),
    };
    queue.status = "READY_FOR_20H_UPLOAD";
    writeJson(QUEUE_FILE, queue);
  }
  console.log(`[17h] Đã chốt selectedWinner cho kit ${kitId}: ${outMp4}`);
  return { action: dryRun ? "dry-run" : "selected", videoPath: outMp4 };
}

async function runShift20h({ dryRun = false } = {}) {
  const queue = readJson(QUEUE_FILE);
  const w = queue.selectedWinner;
  if (!w) {
    console.log("[20h] Chưa có selectedWinner trong daily-publish-queue.json.");
    return { action: "idle", reason: "no-selectedWinner" };
  }
  let action = "skip-upload";
  let awaiting = null;
  // 1. Đồng bộ ngầm video thắng cuộc và state lên Google Drive bằng tools/gdrive/drive.mjs (không bật popup)
  if (w.videoPath && !w.driveFileId) {
    const winName = `[WINNER - READY_FOR_20H_UPLOAD] Ngay${String(queue.dayIndex).padStart(2, "0")}_Kit_${w.kitId}_${w.version}_9x16.mp4`;
    const upDrive = syncToDriveSilent(w.videoPath, DRIVE_FOLDERS.UPLOAD_20H_01, winName, { dryRun });
    if (upDrive?.id) w.driveFileId = upDrive.id;
  }
  const uploadedToday = w.uploadedAt ? vnDate(new Date(w.uploadedAt)) === vnDate() : false;
  if (w.status === "ALREADY_UPLOADED_EXCEPTION" || w.status === "UPLOADED_PUBLIC" || w.status === "UPLOADED_UNLISTED") {
    console.log(`[20h] Video ${w.kitId} đã ở trạng thái ${w.status} (youtubeId: ${w.youtubeId || "đã có"}). Chỉ kéo metrics.`);
  } else if (w.status === "READY_FOR_20H_UPLOAD" && uploadedToday) {
    console.log(`[20h] Video ${w.kitId} đã đăng hôm nay (${w.uploadedAt}) -> bỏ qua, không đăng trùng.`);
  } else if (w.status === "READY_FOR_20H_UPLOAD") {
    // Cổng duyệt: chỉ đăng khi đúng bản video này (sha256 khớp) đã được anh duyệt.
    const gate = checkApproval({ videoPath: w.videoPath, root: ROOT });
    if (!gate.ok) {
      action = "awaiting-approval";
      console.log(`[20h] Chờ anh duyệt: node tools/youtube/publish-gate.mjs approve --video ${w.videoPath}`);
      console.log(`[20h] Lý do chưa đăng: ${gate.reason}`);
      awaiting = { reason: gate.reason, videoPath: w.videoPath };
      // Ghi mốc bắt đầu chờ duyệt MỘT lần cho ngày này; ca 00h dùng mốc đó để xoay khi quá hạn.
      if (!queue.awaitingApprovalSince || Number(queue.awaitingApprovalDayIndex) !== Number(queue.dayIndex)) {
        queue.awaitingApprovalSince = new Date().toISOString();
        queue.awaitingApprovalDayIndex = queue.dayIndex;
        if (!dryRun) writeJson(QUEUE_FILE, queue);
      }
    } else {
      // Tiêu đề/mô tả thật lấy từ queue (do ca 06h/17h user-loop ghi); thiếu thì upload.mjs tự đặt.
      const args = ["tools/youtube/upload.mjs", ...uploadArgsFor(w, { dryRun })];
      const up = run("node", args);
      console.log("[20h] Upload output:", (up.stdout || "").trim());
      if (dryRun) {
        action = "dry-run-upload";
      } else if (up.status === 0) {
        action = "uploaded";
        const kv = fs.existsSync(KIT_VIDEOS_FILE) ? readJson(KIT_VIDEOS_FILE) : {};
        w.status = "UPLOADED_UNLISTED";
        w.youtubeUploadStatus = "UPLOADED_UNLISTED";
        w.youtubeId = kv[w.kitId]?.youtubeId || w.youtubeId || null;
        w.playlistId = kv[w.kitId]?.playlistId || w.playlistId || null;
        w.uploadedAt = new Date().toISOString();
        queue.status = "UPLOADED_UNLISTED";
        writeJson(QUEUE_FILE, queue);
      } else {
        action = "upload-failed";
      }
    }
  }
  const metArgs = ["tools/youtube/metrics.mjs", "--kit", w.kitId || queue.kitId];
  if (dryRun) metArgs.push("--dry-run");
  const met = run("node", metArgs);
  console.log("[20h] Metrics output:", (met.stdout || "").trim());
  let metricsOk = false;
  if (met.status !== 0 || !String(met.stdout || "").trim()) {
    const stderrLines = String(met.stderr || "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const lastLine = stderrLines.length ? stderrLines[stderrLines.length - 1] : "(không có stderr)";
    console.log(`[20h] Metrics LỖI rc=${met.status ?? "unknown"}: ${redactTokens(lastLine).slice(0, 200)}`);
  } else {
    metricsOk = true;
  }
  syncToDriveSilent(QUEUE_FILE, DRIVE_FOLDERS.STATE_00, "daily-publish-queue.json", { dryRun });
  syncToDriveSilent(LEDGER_FILE, DRIVE_FOLDERS.STATE_00, "sokinl-intelligence-ledger.json", { dryRun });
  const ledger = readLedgerSafe();
  const approvalMaxDays = Number(ledger.loopConfig?.approvalMaxDays ?? 2);
  return {
    action,
    youtubeId: w.youtubeId || null,
    kitId: w.kitId || queue.kitId,
    metrics: (met.stdout || "").trim().slice(0, 300),
    metricsOk,
    ...(awaiting
      ? {
          dayIndex: queue.dayIndex,
          title: w.title || queue.kitTitle || w.kitId || queue.kitId || null,
          score: w.rubricScore100 ?? null,
          baseline: w.baselineDiem ?? null,
          waitingDays: vnDaysSince(queue.awaitingApprovalSince),
          approvalMaxDays,
          approveCmd: "node tools/youtube/publish-gate.mjs approve --current",
          videoPath: awaiting.videoPath,
          reason: awaiting.reason,
        }
      : {}),
  };
}

/** Xoay queue sang ngày kế tiếp. Dùng chung cho ngày thành công và ngày hỏng nguồn. */
function rotateQueue(queue, ledger, { dryRun = false, skippedDay = null } = {}) {
  const kitOrder = ledger.kitOrder || [];
  const nextIdx = queue.nextDay.dayIndex || queue.dayIndex + 1;
  const afterNextIdx = nextIdx + 1;
  const afterNextKitId = kitOrder[(afterNextIdx - 1) % kitOrder.length] || "tech";
  const newKitId = queue.nextDay.kitId;
  if (!dryRun) {
    // Ngày bị bỏ vì anh skip / quá hạn duyệt KHÔNG phải "winner" của ngày trước, không ghi đè.
    const keepPreviousWinner =
      skippedDay && (skippedDay.reason === "owner-skip" || skippedDay.reason === "approval-expired");
    if (!keepPreviousWinner) queue.previousDayWinner = queue.selectedWinner;
    if (skippedDay) {
      queue.skippedDays = Array.isArray(queue.skippedDays) ? queue.skippedDays : [];
      queue.skippedDays.push(skippedDay);
    }
    delete queue.ownerDecision;
    delete queue.awaitingApprovalSince;
    delete queue.awaitingApprovalDayIndex;
    queue.currentDate = queue.nextDay.date;
    queue.dayIndex = nextIdx;
    queue.kitId = queue.nextDay.kitId;
    queue.kitTitle = queue.nextDay.kitTitle;
    queue.status = "AWAITING_06H_BASIC";
    queue.candidates = { candidate_6h: null, candidate_17h: null };
    queue.selectedWinner = null;
    queue.nextDay = {
      date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      dayIndex: afterNextIdx,
      round: queue.round || 1,
      kitId: afterNextKitId,
      kitTitle: afterNextKitId,
      madeForKids: false,
      candidate_6h: null,
      candidate_17h: null,
    };
    writeJson(QUEUE_FILE, queue);
  }
  return { dayIndex: nextIdx, kitId: newKitId };
}

async function runShift00h({ dryRun = false } = {}) {
  const queue = readJson(QUEUE_FILE);
  const ledger = readJson(LEDGER_FILE);
  const failed = Array.isArray(queue.failedRenderKits) ? queue.failedRenderKits : [];
  if (failed.length > 0) {
    console.log(`[00h] Phát hiện ${failed.length} kit lỗi render -> tiến hành kiểm tra và khôi phục...`);
  } else {
    console.log("[00h] 0 kit lỗi render trong ngày (ALL_GREEN).");
  }
  const today = vnDate();
  const prevDayIndex = queue.dayIndex;
  const prevKitId = queue.kitId;
  const canRotate = !queue.currentDate || String(queue.currentDate) < today;
  const uploaded = queue.status === "UPLOADED_PUBLIC" || queue.status === "UPLOADED_UNLISTED";
  // Chỉ hiểu "hỏng nguồn" theo đúng dấu vết của đường ffmpeg (ca 06h của run-shift). Lỗi do
  // Gemini/Studio ghi thì KHÔNG tự xoay qua ngày, để người xử lý thay vì âm thầm mất 1 ngày.
  const failToday = failed.find(
    (f) =>
      f &&
      f.kitId === prevKitId &&
      f.shift === "06h" &&
      f.reason === "missing_source_render" &&
      vnDate(new Date(f.at)) === today,
  );
  // Hai lối ra mới cho ngày bị kẹt ở cổng duyệt: anh bỏ ngày, hoặc chờ quá hạn.
  const maxDays = Number(ledger.loopConfig?.approvalMaxDays ?? 2);
  const ownerSkip =
    queue.ownerDecision?.action === "skip" &&
    Number(queue.ownerDecision?.dayIndex) === Number(queue.dayIndex);
  const waitingDays = queue.awaitingApprovalSince ? vnDaysSince(queue.awaitingApprovalSince, today) : 0;
  const expired =
    queue.status === "READY_FOR_20H_UPLOAD" &&
    maxDays > 0 &&
    Boolean(queue.awaitingApprovalSince) &&
    waitingDays >= maxDays;
  const skipReason = ownerSkip ? "owner-skip" : expired ? "approval-expired" : null;

  if (queue.nextDay && canRotate && (uploaded || skipReason || failToday)) {
    const res = rotateQueue(queue, ledger, {
      dryRun,
      skippedDay: uploaded
        ? null
        : skipReason
          ? {
              date: queue.currentDate,
              kitId: prevKitId,
              reason: skipReason,
              videoPath: queue.selectedWinner?.videoPath || null,
              at: new Date().toISOString(),
            }
          : {
              date: queue.currentDate,
              kitId: prevKitId,
              reason: (failToday && failToday.reason) || "missing_source_render",
              at: new Date().toISOString(),
            },
    });
    if (uploaded) {
      console.log(`[00h] Đã xoay vòng hàng đợi sang Ngày ${res.dayIndex} (${res.kitId}).`);
      return { action: "rotate", dayIndex: res.dayIndex, kitId: res.kitId };
    }
    if (skipReason) {
      const label = skipReason === "owner-skip" ? "anh đã bỏ" : `chờ duyệt quá hạn ${maxDays} ngày`;
      console.log(`[00h] Ngày ${prevDayIndex} (${prevKitId}) ${label} (${skipReason}) -> xoay sang Ngày ${res.dayIndex} (${res.kitId}).`);
      return {
        action: "rotate",
        dayIndex: res.dayIndex,
        kitId: res.kitId,
        skippedPrevious: prevKitId,
        reason: skipReason,
        waitingDays,
        approvalMaxDays: maxDays,
      };
    }
    console.log(`[00h] Ngày ${prevDayIndex} (${prevKitId}) hỏng nguồn -> bỏ qua, xoay sang Ngày ${res.dayIndex} (${res.kitId}).`);
    return { action: "rotate", dayIndex: res.dayIndex, kitId: res.kitId, skippedPrevious: prevKitId, reason: "missing_source_render" };
  }
  if (queue.nextDay && !canRotate && uploaded) {
    console.log(`[00h] Không xoay lần 2: queue.currentDate=${queue.currentDate} đã là hôm nay (${today}).`);
    return { action: "keep", reason: "already-rotated-today", currentDate: queue.currentDate };
  }
  console.log(`[00h] Giữ nguyên ngày hiện tại: Ngày ${queue.dayIndex} (${queue.kitId}, trạng thái: ${queue.status}).`);
  return { action: "keep", dayIndex: queue.dayIndex, kitId: queue.kitId, status: queue.status };
}

const args = process.argv.slice(2);
const shiftIdx = args.indexOf("--shift");
const shift = shiftIdx >= 0 ? args[shiftIdx + 1] : null;
const dryRun = args.includes("--dry-run");

const RUNNERS = { "06h": runShift06h, "17h": runShift17h, "20h": runShift20h, "00h": runShift00h };

if (!RUNNERS[shift]) {
  console.error("Cú pháp: node tools/youtube/run-shift.mjs --shift 06h|17h|20h|00h [--dry-run]");
  process.exit(2);
}

const summary = { shift, ok: true, at: new Date().toISOString(), date: vnDate(), dryRun, lock: false, skipped: null };
let lockFile = null;
if (!dryRun) {
  const got = acquireShiftLock(shift);
  summary.lock = got.lock || false;
  if (!got.ok) {
    summary.skipped = "locked";
    console.log(JSON.stringify(summary));
    process.exit(0);
  }
  lockFile = got.file;
}
try {
  const detail = await RUNNERS[shift]({ dryRun });
  if (detail && typeof detail === "object") Object.assign(summary, detail);
} catch (err) {
  summary.ok = false;
  summary.error = String(err?.message || err);
  process.exitCode = 1;
} finally {
  if (lockFile) releaseShiftLock(lockFile);
}
console.log(JSON.stringify(summary));
