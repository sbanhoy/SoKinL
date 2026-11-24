#!/usr/bin/env node
// tools/night/fallback-result.mjs <runDir>
// Lớp chốt (P07): ghi RESULT.json + RESULT.md cho run mà DSH chết giữa chừng
// (timeout, maxTokens, crash) nên wrapper không kịp ghi kết quả.
// Bảo mật: chỉ đọc out.txt/err.txt để dò mẫu (tối đa 256 KB cuối mỗi file),
// KHÔNG chép chữ nào từ hai file đó vào RESULT hay stdout.
import fs from "node:fs";
import path from "node:path";
import { checkResult, ALLOWED_STATUS } from "./result-check.mjs";

const MAX_SCAN = 256 * 1024;
const MAX_TOKEN_RE = /(?:"stopReason"|"stop_reason")\s*:\s*"max_tokens"/;
const HINTS = {
  timeout: "tăng timeout_min hoặc chia nhỏ task",
  max_tokens: "chia nhỏ task (bớt phần phải viết trong 1 lượt)",
  crash: "xem err.txt bằng tay",
  no_result: "xem err.txt bằng tay",
  invalid_result: "xem RESULT.invalid.json, sửa cho đúng hợp đồng rồi chạy lại",
};

// Đuôi file, tối đa MAX_SCAN byte. Lỗi/không có file → "".
function readTail(file) {
  try {
    const st = fs.statSync(file);
    if (!st.isFile()) return "";
    const len = Math.min(st.size, MAX_SCAN);
    const buf = Buffer.alloc(len);
    const fd = fs.openSync(file, "r");
    try { fs.readSync(fd, buf, 0, len, st.size - len); } finally { fs.closeSync(fd); }
    return buf.toString("utf8");
  } catch { return ""; }
}
function readExit(dir) {
  try {
    const n = Number(fs.readFileSync(path.join(dir, "exit"), "utf8").trim());
    return Number.isInteger(n) ? n : null;
  } catch { return null; }
}

const isQcItem = (q) =>
  q !== null && typeof q === "object" && !Array.isArray(q) &&
  typeof q.cmd === "string" && q.cmd.trim() !== "" &&
  typeof q.status === "string" && q.status.trim() !== "";

// checkResult đòi qc ≥ 1 mục, còn bộ kiểm coi qc: [] là hợp lệ và cấm đụng vào
// (test 3) — nên ở đây kiểm khung hợp đồng, không kiểm độ dài qc.
function keepable(doc) {
  if (doc === null || typeof doc !== "object" || Array.isArray(doc)) return false;
  if (typeof doc.status !== "string" || !ALLOWED_STATUS.includes(doc.status)) return false;
  return Array.isArray(doc.files) && Array.isArray(doc.qc) && doc.qc.every(isQcItem);
}
const writeSafe = (file, text) => {
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, text);
  fs.renameSync(tmp, file);
};
// Đổi tên, không xoá: RESULT.invalid.json đã có thì thêm mốc thời gian.
function moveAside(dir) {
  const name = fs.existsSync(path.join(dir, "RESULT.invalid.json"))
    ? `RESULT.invalid-${new Date().toISOString().replace(/[:.]/g, "-")}.json`
    : "RESULT.invalid.json";
  fs.renameSync(path.join(dir, "RESULT.json"), path.join(dir, name));
}

function main(argv) {
  const arg = argv[2];
  if (!arg) {
    console.error("usage: node tools/night/fallback-result.mjs <runDir>");
    return 2;
  }
  const dir = path.resolve(arg);
  try {
    if (!fs.statSync(dir).isDirectory()) throw new Error("not dir");
  } catch {
    console.error(`fallback: ${arg} không phải thư mục run đọc được`);
    return 2;
  }
  // Chưa có file exit = run còn chạy: không đụng gì.
  if (!fs.existsSync(path.join(dir, "exit"))) {
    console.log(`fallback: ${arg} chưa có exit (run còn chạy?) — bỏ qua`);
    return 3;
  }

  const exitCode = readExit(dir);
  const resultPath = path.join(dir, "RESULT.json");
  const mdPath = path.join(dir, "RESULT.md");
  let reason;

  if (fs.existsSync(resultPath)) {
    let doc = null;
    try {
      doc = JSON.parse(fs.readFileSync(resultPath, "utf8"));
    } catch {
      doc = null;
    }
    if (doc !== null && keepable(doc)) {
      console.log(`fallback: ${arg} RESULT.json đã hợp lệ — giữ nguyên`);
      return 0;
    }
    moveAside(dir);
    reason = "invalid_result";
  } else if (exitCode === 142) {
    reason = "timeout";
  } else if (
    MAX_TOKEN_RE.test(readTail(path.join(dir, "out.txt"))) ||
    MAX_TOKEN_RE.test(readTail(path.join(dir, "err.txt")))
  ) {
    reason = "max_tokens";
  } else if (exitCode !== 0) {
    reason = "crash";
  } else {
    reason = "no_result";
  }

  const at = new Date().toISOString();
  const res = {
    status: "failed",
    source: "wrapper-fallback",
    reason,
    exit: exitCode,
    files: [],
    qc: [{ cmd: "wrapper-fallback (chết trước khi chạy qc)", status: "not-run" }],
    at,
  };
  const { ok, errors } = checkResult(res);
  if (!ok) {
    console.error(`fallback: RESULT tự sinh không qua checkResult: ${errors.join("; ")}`);
    return 1;
  }
  writeSafe(resultPath, JSON.stringify(res, null, 2) + "\n");
  if (!fs.existsSync(mdPath)) {
    const md = [
      "# RESULT — wrapper-fallback",
      "",
      "status=failed",
      "source=wrapper-fallback",
      `reason=${reason}`,
      `exit=${exitCode === null ? "null" : exitCode}`,
      `at=${at}`,
      `next: ${HINTS[reason]}.`,
    ].join("\n");
    writeSafe(mdPath, md + "\n");
  }
  console.log(`fallback: ${arg} reason=${reason}`);
  return 0;
}

process.exit(main(process.argv));
