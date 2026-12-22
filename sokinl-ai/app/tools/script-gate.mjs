/**
 * script-gate.mjs — ghi dấu duyệt do SCRIPT kiểm (kit có reviewer riêng, vd Review nhà). Tách khỏi server.mjs 22/12/2026.
 *
 * Kit có `review-gate.py` (trong project hoặc trong skill) chỉ nhận người duyệt là model, subagent hoặc human, và đòi khác
 * người dựng: script chạy xanh không phải là đã duyệt. Trước đây Studio vẫn tự ghi gates.json «pass» thiếu scriptSha nên
 * `review-gate.py render` chết KeyError. Gặp kit như vậy thì trả null, KHÔNG đóng dấu.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

/** Đường dẫn review-gate.py của kit, hoặc null khi kit không có cổng riêng. */
export function kitGateScript(dir, skillDir) {
  return [dir, skillDir].filter(Boolean).map((d) => path.join(d, "scripts", "review-gate.py")).find((p) => existsSync(p)) || null;
}

/** Ghi dấu «pass» của script vào review/gates.json. Trả mục vừa ghi, hoặc null khi kit đòi người duyệt thật. */
export function stampScriptGate({ dir, skillDir, gate, scriptName, reportFile, notes }) {
  if (kitGateScript(dir, skillDir)) return null;
  const reviewDir = path.join(dir, "review");
  const gatesPath = path.join(reviewDir, "gates.json");
  let gates = {};
  try { gates = JSON.parse(readFileSync(gatesPath, "utf8")); } catch {}
  let sha = "";
  try { sha = createHash("sha256").update(readFileSync(path.join(reviewDir, reportFile))).digest("hex").slice(0, 16); } catch {}
  mkdirSync(reviewDir, { recursive: true });
  const entry = {
    verdict: "pass", reviewer: scriptName, reviewerKind: "script", author: "studio",
    at: new Date().toISOString().slice(0, 19),
    notes: notes || `Script kiểm tự động pass; chi tiết review/${reportFile}`,
    report: `review/${reportFile}`, reportSha: sha,
  };
  writeFileSync(gatesPath, JSON.stringify({ ...gates, [gate]: entry }, null, 1));
  return entry;
}
