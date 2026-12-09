#!/usr/bin/env node
// tools/youtube/publish-gate.mjs — cổng duyệt theo từng video cho ca đăng YouTube 20h.
//
// Luật: ca 20h KHÔNG tự đăng khi chưa có anh duyệt. Duyệt = một file JSON trong
// <root>/.agents/state/approvals/youtube/<sha256-của-video>.json, do CHÍNH anh (qua Claude)
// tạo ra. Video đổi nội dung (render lại, cắt, nén) thì sha256 đổi → phải duyệt lại.
// Đăng mặc định là `unlisted`; anh tự bật public trên YouTube.
//
// API (dùng bởi run-shift.mjs + bộ kiểm tools/studio-ci/checks/check-publish-gate.mjs):
//   approvalsDirFor(root)
//   sha256File(absPath)
//   approve({ videoPath, root, by = "anh", note = "" })
//   checkApproval({ videoPath, root })  // không bao giờ throw
//   readQueueAt(root)                    // queue của ngày, null nếu chưa có/hỏng
//   pendingInfo({ root })                // bản đang chờ đăng, không bao giờ throw
//   skipCurrent({ root, by, note })      // anh bỏ ngày hiện tại (P01b)
//
// CLI:
//   node tools/youtube/publish-gate.mjs approve --video <p> [--by anh] [--note "..."]
//   node tools/youtube/publish-gate.mjs status  --video <p>
//   node tools/youtube/publish-gate.mjs pending
//   node tools/youtube/publish-gate.mjs skip --current [--by anh] [--note "..."]
// Gốc = $RUN_SHIFT_ROOT nếu có, không thì gốc repo (giống run-shift.mjs). In 1 dòng JSON.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { saveQueue } from "./user-loop/queue-writer.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));

/** Gốc repo (hoặc workspace giả qua RUN_SHIFT_ROOT) — cùng quy tắc với run-shift.mjs. */
function defaultRoot() {
  return process.env.RUN_SHIFT_ROOT ? path.resolve(process.env.RUN_SHIFT_ROOT) : path.resolve(HERE, "..", "..");
}

/** Nơi lưu phiếu duyệt: <root>/.agents/state/approvals/youtube. */
export function approvalsDirFor(root) {
  return path.join(root, ".agents/state/approvals/youtube");
}

/** File queue của ngày (nguồn sự thật của cả dây chuyền 4 ca). */
export function queueFileFor(root) {
  return path.join(root, ".agents/state/daily-publish-queue.json");
}

/**
 * Đọc queue của ngày. Không bao giờ throw: chưa có file, JSON hỏng hay shape lạ -> null.
 * @returns {object|null}
 */
export function readQueueAt(root) {
  try {
    const base = path.resolve(root || defaultRoot());
    const data = JSON.parse(fs.readFileSync(queueFileFor(base), "utf8"));
    return data && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

/** sha256 (hex) của nội dung file. */
export function sha256File(absPath) {
  return crypto.createHash("sha256").update(fs.readFileSync(absPath)).digest("hex");
}

function absVideoPath(videoPath, root) {
  return path.isAbsolute(videoPath) ? videoPath : path.join(root, videoPath);
}

function isFile(p) {
  try {
    return fs.statSync(p).isFile();
  } catch {
    return false;
  }
}

/**
 * Ghi phiếu duyệt cho đúng bản video hiện tại.
 * @returns {{ok: true, sha256: string, file: string} | {ok: false, reason: string}}
 */
export function approve({ videoPath, root, by = "anh", note = "" } = {}) {
  const base = path.resolve(root || defaultRoot());
  const abs = absVideoPath(String(videoPath ?? ""), base);
  if (!videoPath || !isFile(abs)) return { ok: false, reason: "video-missing" };
  const sha256 = sha256File(abs);
  const dir = approvalsDirFor(base);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${sha256}.json`);
  const record = { sha256, videoPath, approvedAt: new Date().toISOString(), by, note };
  fs.writeFileSync(file, JSON.stringify(record, null, 2) + "\n", "utf8");
  return { ok: true, sha256, file };
}

/**
 * Kiểm đã duyệt chưa. Không bao giờ throw.
 * ok=true CHỈ khi <sha256 của video hiện tại>.json tồn tại, parse được, và sha256 bên trong khớp.
 * @returns {{ok: boolean, reason: "approved"|"no-approval"|"video-missing"|"bad-approval", sha256: string|null}}
 */
export function checkApproval({ videoPath, root } = {}) {
  let sha256 = null;
  try {
    const base = path.resolve(root || defaultRoot());
    if (!videoPath) return { ok: false, reason: "video-missing", sha256: null };
    const abs = absVideoPath(String(videoPath), base);
    if (!isFile(abs)) return { ok: false, reason: "video-missing", sha256: null };
    sha256 = sha256File(abs);
    const file = path.join(approvalsDirFor(base), `${sha256}.json`);
    if (!isFile(file)) return { ok: false, reason: "no-approval", sha256 };
    let rec;
    try {
      rec = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {
      return { ok: false, reason: "bad-approval", sha256 };
    }
    if (!rec || typeof rec !== "object" || rec.sha256 !== sha256) {
      return { ok: false, reason: "bad-approval", sha256 };
    }
    return { ok: true, reason: "approved", sha256 };
  } catch {
    return { ok: false, reason: "bad-approval", sha256 };
  }
}

/* ------------------------------- Hàng chờ ngày ------------------------------- */

function emptyPending() {
  return {
    pending: false,
    dayIndex: null,
    kitId: null,
    title: null,
    rubricScore100: null,
    baselineDiem: null,
    deltaVsBaseline: null,
    videoPath: null,
    sha256: null,
    approved: false,
    ownerDecision: null,
  };
}

function finiteOrNull(v) {
  return v === null || v === undefined || v === "" ? null : Number.isFinite(Number(v)) ? Number(v) : null;
}

/**
 * Bản đang chờ ca 20h: đã có winner, chưa đăng, chưa bị anh bỏ cho đúng ngày này.
 * Không bao giờ throw; không có queue thì trả pending=false với các trường null.
 */
export function pendingInfo({ root } = {}) {
  const info = emptyPending();
  try {
    const base = path.resolve(root || defaultRoot());
    const queue = readQueueAt(base);
    if (!queue) return info;

    const dayIndex = finiteOrNull(queue.dayIndex);
    const decision = queue.ownerDecision && typeof queue.ownerDecision === "object" ? queue.ownerDecision : null;
    const decisionDay = decision ? finiteOrNull(decision.dayIndex) : null;
    const skippedToday = Boolean(decision && decision.action === "skip" && dayIndex !== null && decisionDay === dayIndex);
    const status = String(queue.status ?? "");
    const winner = queue.selectedWinner && typeof queue.selectedWinner === "object" ? queue.selectedWinner : null;
    const videoPath = typeof winner?.videoPath === "string" && winner.videoPath ? winner.videoPath : null;

    info.videoPath = videoPath;
    info.dayIndex = dayIndex;
    info.kitId = typeof queue.kitId === "string" ? queue.kitId : null;
    info.title = (typeof winner?.title === "string" && winner.title) ||
      (typeof queue.dayTopic?.title === "string" && queue.dayTopic.title) || null;
    info.rubricScore100 = finiteOrNull(winner?.rubricScore100);
    info.baselineDiem = finiteOrNull(winner?.baselineDiem);
    info.deltaVsBaseline = finiteOrNull(winner?.deltaVsBaseline);
    info.ownerDecision = decision;
    info.pending = !status.startsWith("UPLOADED_") && !skippedToday &&
      status === "READY_FOR_20H_UPLOAD" && Boolean(videoPath);

    if (videoPath) {
      const approval = checkApproval({ videoPath, root: base });
      info.sha256 = approval.sha256 ?? null;
      info.approved = approval.ok === true;
    }
    return info;
  } catch {
    return info;
  }
}

/**
 * Anh bỏ ngày đang chờ (P01b): ghi `ownerDecision` vào queue qua `saveQueue` (tự sao lưu
 * tmp/queue.bak-*) để ca sau xoay sang ngày mới. Từ chối khi đã đăng.
 * @returns {{ok: boolean, reason?: string, ownerDecision?: object, backup?: string}}
 */
export function skipCurrent({ root, by = "anh", note = "" } = {}) {
  try {
    const base = path.resolve(root || defaultRoot());
    const queue = readQueueAt(base);
    if (!queue) return { ok: false, reason: "no-queue" };
    const status = String(queue.status ?? "");
    if (status.startsWith("UPLOADED_")) return { ok: false, reason: "already-uploaded", status };

    const ownerDecision = {
      action: "skip",
      dayIndex: finiteOrNull(queue.dayIndex),
      kitId: typeof queue.kitId === "string" ? queue.kitId : null,
      at: new Date().toISOString(),
      by: String(by ?? "anh"),
      note: String(note ?? ""),
    };
    const next = { ...queue, ownerDecision, updatedAt: new Date().toISOString() };
    const saved = saveQueue({ queueFile: queueFileFor(base), queue: next, root: base });
    return { ok: true, ownerDecision, backup: saved.backup ?? null };
  } catch (e) {
    return { ok: false, reason: "write-failed", error: String(e?.message ?? e) };
  }
}

/* ------------------------------------ CLI ------------------------------------ */

const USAGE = 'approve|status --video <p> [--by anh] [--note "..."], pending, skip --current [--by anh] [--note "..."]';

function parseArgs(argv) {
  const out = { cmd: null, video: null, by: "anh", note: "", current: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "approve" || a === "status" || a === "pending" || a === "skip") out.cmd = a;
    else if (a === "--video") out.video = argv[++i];
    else if (a.startsWith("--video=")) out.video = a.slice("--video=".length);
    else if (a === "--current") out.current = true;
    else if (a === "--by") out.by = argv[++i];
    else if (a === "--note") out.note = argv[++i];
  }
  return out;
}

function main(argv) {
  const opts = parseArgs(argv);
  const root = defaultRoot();
  if (opts.cmd === "pending") {
    console.log(JSON.stringify(pendingInfo({ root })));
    process.exit(0);
  }
  if (opts.cmd === "skip") {
    if (!opts.current && !opts.video) {
      console.log(JSON.stringify({ ok: false, reason: "usage", usage: USAGE }));
      process.exit(2);
    }
    // --current: bản đang chờ chính là videoPath trong queue.selectedWinner.
    if (opts.current) {
      const current = readQueueAt(root)?.selectedWinner?.videoPath ?? null;
      if (current) opts.video = current;
    }
    const r = skipCurrent({ root, by: opts.by, note: opts.note });
    console.log(JSON.stringify(r));
    process.exit(r.ok ? 0 : 1);
  }
  if (!opts.cmd || !opts.video) {
    console.log(JSON.stringify({ ok: false, reason: "usage", usage: USAGE }));
    process.exit(2);
  }
  if (opts.cmd === "approve") {
    const r = approve({ videoPath: opts.video, root, by: opts.by, note: opts.note });
    console.log(JSON.stringify(r));
    process.exit(r.ok ? 0 : 1);
  }
  const r = checkApproval({ videoPath: opts.video, root });
  console.log(JSON.stringify(r));
  process.exit(r.ok ? 0 : 1);
}

const invokedDirectly =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (invokedDirectly) main(process.argv.slice(2));
