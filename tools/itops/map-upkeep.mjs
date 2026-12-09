// tools/itops/map-upkeep.mjs — việc bảo trì bản đồ hằng ngày (cổng bản đồ B, spec 2026-11-26).
//
// Mỗi 24h, khi sre-daemon rảnh (runIdleDeepPatrol mục 6e):
//   1. `map-gate.mjs stale --out .agents/state/map-stale.md` → danh sách ghi chú map/ đã cũ.
//   2. Nếu code đổi sau lần dựng graphify cuối (`map-gate.mjs graph-due`) → chạy `graph-build.sh`.
// Không gửi Telegram. Không throw. Timeout mỗi lệnh con 120 s (spec + Global Constraints).
//
// Thiếu `tools/map-gate.mjs` (task song song chưa xong) hoặc workspace hỏng: ghi action lỗi rồi đi tiếp.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

export const UPKEEP_INTERVAL_MS = 24 * 3600 * 1000;
export const CHILD_TIMEOUT_MS = 120 * 1000;

function defaultGraphBuild() {
  return process.env.GRAPH_BUILD || path.join(os.homedir(), "claude-bridge", "graph-build.sh");
}

function defaultGraphLog() {
  return process.env.GRAPH_LOG || path.join(os.homedir(), "BAN_DO", "graph", "build-log.txt");
}

function dueAt(state, now, intervalMs) {
  const at = Date.parse(state?.lastMapUpkeepAt || "");
  if (!Number.isFinite(at)) return true;
  return now - at >= intervalMs;
}

// Chạy 1 lệnh con, không bao giờ throw: trả {status, stdout, stderr, error}.
function run(spawn, cmd, args, cwd) {
  try {
    const r = spawn(cmd, args, {
      cwd,
      encoding: "utf8",
      timeout: CHILD_TIMEOUT_MS,
      stdio: ["ignore", "pipe", "pipe"],
    });
    return {
      status: typeof r?.status === "number" ? r.status : r?.status === 0 ? 0 : -1,
      stdout: String(r?.stdout || ""),
      stderr: String(r?.stderr || r?.error?.message || ""),
      error: r?.error || null,
    };
  } catch (e) {
    return { status: -1, stdout: "", stderr: e?.message || String(e), error: e };
  }
}

export function runMapUpkeep(state, workspaceRoot, opts = {}) {
  const actions = [];
  const st = state && typeof state === "object" ? state : {};
  const root = workspaceRoot || process.cwd();
  const spawn = typeof opts.spawn === "function" ? opts.spawn : spawnSync;
  const now = Number.isFinite(opts.now) ? opts.now : Date.now();
  const intervalMs = Number.isFinite(opts.intervalMs) ? opts.intervalMs : UPKEEP_INTERVAL_MS;

  try {
    if (!dueAt(st, now, intervalMs)) return { ran: false, actions };
  } catch {
    // state hỏng thì coi như tới hạn, không chặn
  }

  const mapGate = path.join(root, "tools", "map-gate.mjs");
  const staleOut = path.join(root, ".agents", "state", "map-stale.md");
  const graphBuild = opts.graphBuild || defaultGraphBuild();
  const graphLog = opts.graphLog || defaultGraphLog();
  // Chỉ tin phép kiểm file khi tự chạy thật; test truyền `spawn` stub nên không cần file.
  const realRun = spawn === spawnSync;
  const mapGateMissing = realRun && !fs.existsSync(mapGate);

  // 1. Quét ghi chú cũ
  if (mapGateMissing) {
    actions.push(`lỗi quét bản đồ cũ: không có ${mapGate}`);
  } else {
    try {
      fs.mkdirSync(path.dirname(staleOut), { recursive: true });
    } catch (e) {
      actions.push(`lỗi tạo thư mục ${path.dirname(staleOut)}: ${e?.message || e}`);
    }
    const r = run(spawn, process.execPath, [mapGate, "stale", "--root", root, "--out", staleOut], root);
    if (r.status === 0) {
      let head = "";
      try {
        head = String(fs.readFileSync(staleOut, "utf8")).split("\n")[0].replace(/^#\s*/, "");
      } catch {}
      actions.push(`cập nhật ${path.relative(root, staleOut)}${head ? ` (${head})` : ""}`);
    } else {
      actions.push(`lỗi quét bản đồ cũ (exit ${r.status}): ${(r.stderr || r.stdout || "").trim().slice(0, 160)}`);
    }
  }

  // 2. Dựng lại graphify nếu code đổi sau lần dựng cuối
  try {
    if (!fs.existsSync(graphBuild)) {
      actions.push(`bỏ qua graphify: không có ${graphBuild}`);
    } else if (mapGateMissing) {
      actions.push("bỏ qua graphify: thiếu map-gate.mjs để xét graph-due");
    } else {
      const d = run(spawn, process.execPath, [mapGate, "graph-due", "--root", root, "--log", graphLog], root);
      if (d.status === 0) {
        const g = run(spawn, "bash", [graphBuild], root);
        if (g.status === 0) actions.push("graphify: đã dựng lại đồ thị code");
        else actions.push(`lỗi graphify (exit ${g.status}): ${(g.stderr || g.stdout || "").trim().slice(0, 160)}`);
      } else if (d.status === 1) {
        actions.push("graphify: còn mới, bỏ qua");
      } else {
        actions.push(`lỗi graph-due (exit ${d.status}): ${(d.stderr || d.stdout || "").trim().slice(0, 160)}`);
      }
    }
  } catch (e) {
    actions.push(`lỗi graphify: ${e?.message || e}`);
  }

  st.lastMapUpkeepAt = new Date(now).toISOString();
  return { ran: true, actions };
}

export default runMapUpkeep;
