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
//
// CLI:
//   node tools/youtube/publish-gate.mjs approve --video <p> [--by anh] [--note "..."]
//   node tools/youtube/publish-gate.mjs status  --video <p>
// Gốc = $RUN_SHIFT_ROOT nếu có, không thì gốc repo (giống run-shift.mjs). In 1 dòng JSON.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));

/** Gốc repo (hoặc workspace giả qua RUN_SHIFT_ROOT) — cùng quy tắc với run-shift.mjs. */
function defaultRoot() {
  return process.env.RUN_SHIFT_ROOT ? path.resolve(process.env.RUN_SHIFT_ROOT) : path.resolve(HERE, "..", "..");
}

/** Nơi lưu phiếu duyệt: <root>/.agents/state/approvals/youtube. */
export function approvalsDirFor(root) {
  return path.join(root, ".agents/state/approvals/youtube");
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

/* ------------------------------------ CLI ------------------------------------ */

function parseArgs(argv) {
  const out = { cmd: null, video: null, by: "anh", note: "" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "approve" || a === "status") out.cmd = a;
    else if (a === "--video") out.video = argv[++i];
    else if (a.startsWith("--video=")) out.video = a.slice("--video=".length);
    else if (a === "--by") out.by = argv[++i];
    else if (a === "--note") out.note = argv[++i];
  }
  return out;
}

function main(argv) {
  const opts = parseArgs(argv);
  if (!opts.cmd || !opts.video) {
    console.log(JSON.stringify({ ok: false, reason: "usage", usage: "approve|status --video <p> [--by anh] [--note \"...\"]" }));
    process.exit(2);
  }
  const root = defaultRoot();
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
