#!/usr/bin/env node
// tools/itops/audit.mjs — Cryptographically Verified Append-Only Audit Trail
// Uses SHA-256 hash-chaining to ensure audit logs cannot be modified or deleted without detection.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, "../..");
export const DEFAULT_AUDIT_LOG = path.join(WORKSPACE_ROOT, ".agents", "state", "itops-audit.log");

export function computeEntryHash(entryWithoutHash) {
  const canonical = JSON.stringify({
    index: entryWithoutHash.index,
    timestamp: entryWithoutHash.timestamp,
    actor: entryWithoutHash.actor,
    action: entryWithoutHash.action,
    result: entryWithoutHash.result,
    evidence: entryWithoutHash.evidence ?? null,
    prev_hash: entryWithoutHash.prev_hash
  });
  return crypto.createHash("sha256").update(canonical).digest("hex");
}

export function appendAuditLog({
  action,
  result,
  actor = "it-ops-agent",
  evidence = null,
  logPath = DEFAULT_AUDIT_LOG
}) {
  if (!action || !result) {
    throw new Error("Cần cung cấp action và result");
  }
  fs.mkdirSync(path.dirname(logPath), { recursive: true });

  let index = 0;
  let prev_hash = "GENESIS";

  if (fs.existsSync(logPath)) {
    const content = fs.readFileSync(logPath, "utf8").trim();
    if (content.length > 0) {
      const lines = content.split("\n");
      const lastLine = lines[lines.length - 1];
      try {
        const parsed = JSON.parse(lastLine);
        index = (parsed.index ?? lines.length - 1) + 1;
        prev_hash = parsed.hash || "UNKNOWN";
      } catch (err) {
        throw new Error(`Dòng cuối trong file audit bị hỏng, không thể append an toàn: ${err.message}`);
      }
    }
  }

  const timestamp = new Date().toISOString();
  const entryWithoutHash = {
    index,
    timestamp,
    actor,
    action,
    result,
    evidence,
    prev_hash
  };

  const hash = computeEntryHash(entryWithoutHash);
  const fullRecord = { ...entryWithoutHash, hash };

  fs.appendFileSync(logPath, JSON.stringify(fullRecord) + "\n", "utf8");
  return fullRecord;
}

export function verifyAuditLog(logPath = DEFAULT_AUDIT_LOG) {
  if (!fs.existsSync(logPath)) {
    return { ok: true, count: 0, message: "File audit log chưa tồn tại (0 bản ghi)." };
  }

  const content = fs.readFileSync(logPath, "utf8").trim();
  if (content.length === 0) {
    return { ok: true, count: 0, message: "File audit log rỗng (0 bản ghi)." };
  }

  const lines = content.split("\n");
  let expectedPrevHash = "GENESIS";

  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1;
    let record;
    try {
      record = JSON.parse(lines[i]);
    } catch {
      return {
        ok: false,
        errorLine: lineNum,
        reason: `Dòng ${lineNum} không phải JSON hợp lệ.`
      };
    }

    if (record.index !== i) {
      return {
        ok: false,
        errorLine: lineNum,
        reason: `Dòng ${lineNum} có index sai: kỳ vọng ${i}, nhận được ${record.index} (nghi ngờ bị xoá hoặc chèn dòng).`
      };
    }

    if (record.prev_hash !== expectedPrevHash) {
      return {
        ok: false,
        errorLine: lineNum,
        reason: `Dòng ${lineNum} có prev_hash không khớp: kỳ vọng '${expectedPrevHash}', nhận được '${record.prev_hash}' (chuỗi hash-chain bị đứt gãy).`
      };
    }

    const calculatedHash = computeEntryHash(record);
    if (calculatedHash !== record.hash) {
      return {
        ok: false,
        errorLine: lineNum,
        reason: `Dòng ${lineNum} có mã băm sai lệch: nội dung đã bị sửa đổi! (Kỳ vọng '${calculatedHash}', trong file '${record.hash}')`
      };
    }

    expectedPrevHash = record.hash;
  }

  return {
    ok: true,
    count: lines.length,
    message: `Xác minh thành công: Toàn bộ ${lines.length} bản ghi nguyên vẹn, hash-chain hợp lệ.`
  };
}

export function listAuditLog(logPath = DEFAULT_AUDIT_LOG, limit = 20) {
  if (!fs.existsSync(logPath)) return [];
  const lines = fs.readFileSync(logPath, "utf8").trim().split("\n").filter(Boolean);
  const slice = lines.slice(-limit);
  return slice.map((l) => JSON.parse(l));
}

// CLI Handling
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const command = process.argv[2];

  if (command === "append") {
    const action = process.argv[3];
    const result = process.argv[4];
    const actor = process.argv[5] || "it-ops-agent";
    const evidence = process.argv[6] || null;

    if (!action || !result) {
      console.error("Cách dùng: node tools/itops/audit.mjs append <action> <result> [actor] [evidence]");
      process.exit(1);
    }

    try {
      const rec = appendAuditLog({ action, result, actor, evidence });
      console.log(`Đã ghi nhận audit entry #${rec.index}: [${rec.actor}] ${rec.action} -> ${rec.result} (hash: ${rec.hash.slice(0, 16)}...)`);
      process.exit(0);
    } catch (err) {
      console.error("Lỗi append audit log:", err.message);
      process.exit(1);
    }
  } else if (command === "verify") {
    const targetFile = process.argv[3] || DEFAULT_AUDIT_LOG;
    const res = verifyAuditLog(targetFile);
    if (res.ok) {
      console.log(`PASS: ${res.message}`);
      process.exit(0);
    } else {
      console.error(`FAIL: Phát hiện bất thường tại dòng ${res.errorLine}: ${res.reason}`);
      process.exit(1);
    }
  } else if (command === "list") {
    const limit = parseInt(process.argv[3] || "10", 10);
    const records = listAuditLog(DEFAULT_AUDIT_LOG, limit);
    console.log(`=== ${records.length} BẢN GHI AUDIT GẦN NHẤT ===`);
    records.forEach((r) => {
      console.log(`[#${r.index} | ${r.timestamp}] ${r.actor}: ${r.action} -> ${r.result} (prev: ${r.prev_hash.slice(0, 8)}..., hash: ${r.hash.slice(0, 8)}...)`);
    });
    process.exit(0);
  } else {
    console.log("Cách dùng:");
    console.log("  node tools/itops/audit.mjs append <action> <result> [actor] [evidence]");
    console.log("  node tools/itops/audit.mjs verify [log_file]");
    console.log("  node tools/itops/audit.mjs list [limit]");
    process.exit(0);
  }
}
