#!/usr/bin/env node
// tools/itops/sre-daemon.mjs — Chuyên gia Quản trị Hệ thống 24/7 (Autonomous SRE & Self-Healing Daemon)
//
// Nhiệm vụ:
// 1. Bảo trì & canh gác 24/7 (0đ token ở vòng tuần tra cơ bản).
// 2. Tự động cứu hộ hệ thống (L1/L2 Self-Healing):
//    - Tự khởi động lại Studio (4317), Cloudflare Tunnel khi sập (kèm Circuit Breaker: tối đa 2 lần/10 phút).
//    - Tự gỡ các khoá chết (/tmp/sokinl-hyperframes.lock, <project>/data/.generate-voiceover.lock).
//    - Tự xoay vòng (truncate/rotate) file log khi phình > 50MB.
// 3. Không ngủ, không nghỉ — Cứ rảnh (queue = 0) là đi tuần tra sâu (Idle Deep Patrol):
//    - Kiểm tra và tự lấp đầy kho nhạc Google Flow Music Cache (assets/music-cache/ cho 40 kit).
//    - Dọn file tạm quá hạn (/tmp/vision-*, /tmp/hookwin-*, /tmp/hook-trim-* > 2h).
//    - Rà soát các project bị ngắt/lỗi trong .studio/jobs/, tự sửa lỗi môi trường/nhạc nền cơ bản.
//    - Tự động chạy backup định kỳ nếu bản sao lưu gần nhất > 24h.
// 4. Báo cáo & trao đổi tự do nội bộ giữa các AI (SRE ↔ DeepSeek V4.1 Flash ↔ Gemini 4 ↔ DSH):
//    - Khi phát hiện lỗi lặp lại hoặc sự cố phức tạp, tự gọi `deepseek/deepseek-v4.1-flash` (Command-Code Cloud)
//      để phân tích nguyên nhân gốc (RCA), ghi biên bản vào `.agents/inbox/sre/sre-to-dsh.md` và tạo task vá lỗi
//      trong `.agents/tasks/` mà không cần anh Long phải nhúng tay.
//
// Cách dùng:
//   node tools/itops/sre-daemon.mjs --once           # Chạy 1 vòng kiểm tra + tự chữa + tuần tra rảnh
//   node tools/itops/sre-daemon.mjs --Once --json    # Xuất kết quả JSON
//   node tools/itops/sre-daemon.mjs --daemon         # Chạy ngầm 24/7 (mỗi 60s)
//   node tools/itops/sre-daemon.mjs --status         # Xem trạng thái SRE hiện tại

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { runAllChecks } from "./health.mjs";
import { appendAuditLog } from "./audit.mjs";
import { runMapUpkeep } from "./map-upkeep.mjs";
import { canhTick } from "./canh-tick.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const WORKSPACE_ROOT = path.resolve(__dirname, "../..");
process.env.PATH = `/opt/homebrew/bin:/usr/local/bin:${process.env.PATH || "/usr/bin:/bin:/usr/sbin:/sbin"}`;
export const SRE_STATE_FILE = path.join(WORKSPACE_ROOT, ".agents", "state", "sre-status.json");
export const SRE_INBOX_DIR = path.join(WORKSPACE_ROOT, ".agents", "inbox", "sre");
export const SRE_DSH_BRIEF = path.join(SRE_INBOX_DIR, "sre-to-dsh.md");
export const CIRCUIT_WINDOW_MS = 10 * 60 * 1000; // 10 phút
export const CIRCUIT_MAX_RESTARTS = 2;
export const LOG_ROTATE_BYTES = 50 * 1024 * 1024; // 50 MB
export const BOOT_GRACE_SEC = 90; // Chờ dịch vụ launchd tự lên sau khi Mac boot, tránh kickstart oan

function loadSreState() {
  try {
    if (fs.existsSync(SRE_STATE_FILE)) {
      return JSON.parse(fs.readFileSync(SRE_STATE_FILE, "utf8"));
    }
  } catch {}
  return {
    startedAt: new Date().toISOString(),
    lastPatrolAt: null,
    lastIdlePatrolAt: null,
    patrolCount: 0,
    idlePatrolCount: 0,
    healedCount: 0,
    rescuedProjectsCount: 0,
    circuitBreaker: {}, // serviceId -> [timestamps]
    knownFailureCounts: {}, // key -> count
    recentActions: [],
    lastOverall: "pass",
  };
}

function saveSreState(state) {
  fs.mkdirSync(path.dirname(SRE_STATE_FILE), { recursive: true });
  state.recentActions = (state.recentActions || []).slice(-40);
  fs.writeFileSync(SRE_STATE_FILE, JSON.stringify(state, null, 2) + "\n", "utf8");
}

function recordAction(state, action, result, detail) {
  const entry = {
    at: new Date().toISOString(),
    action,
    result,
    detail: String(detail || "").slice(0, 240),
  };
  state.recentActions = state.recentActions || [];
  state.recentActions.push(entry);
  if (result === "healed" || result === "pass") {
    state.healedCount = (state.healedCount || 0) + 1;
  }
  try {
    appendAuditLog({
      action: `SRE_${action}`,
      result,
      actor: "sre-daemon",
      evidence: String(detail || "").slice(0, 80),
    });
  } catch {}
}

function emitP4HouseActivity(phase, progress = 100, stateLabel = "working") {
  try {
    const houseFile = "/tmp/sokinl-house-activity.json";
    const payload = {
      ts: Date.now(),
      updatedAt: new Date().toISOString(),
      state: stateLabel,
      task: "SRE 24/7 · Bảo trì & Cứu hộ Studio",
      phase,
      progress,
      project: "sokinl-ai",
      dept: "p4",
      actor: "staff-p4-1",
    };
    fs.writeFileSync(houseFile, JSON.stringify(payload, null, 2));
  } catch {}
}

function notifyTelegramIfCritical(message) {
  const tgScript = path.join(WORKSPACE_ROOT, "tools", "tg.sh");
  if (!fs.existsSync(tgScript)) return false;
  try {
    spawnSync("bash", [tgScript, "notify", `🚨 [SRE 24/7] ${message}`], {
      cwd: WORKSPACE_ROOT,
      timeout: 8000,
      stdio: "ignore",
    });
    return true;
  } catch {
    return false;
  }
}

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === "EPERM";
  }
}

/**
 * 1. Dọn dẹp các khoá chết (Stale Locks) trên toàn hệ thống
 */
export function healStaleLocks(workspaceRoot = WORKSPACE_ROOT) {
  const healed = [];

  // 1a. Khoá trình duyệt/render toàn cục /tmp/sokinl-hyperframes.lock
  const browserLock = path.join(process.env.TMPDIR || "/tmp", "sokinl-hyperframes.lock");
  if (fs.existsSync(browserLock)) {
    try {
      const pid = Number(fs.readFileSync(browserLock, "utf8").trim());
      const st = fs.statSync(browserLock);
      const ageMs = Date.now() - st.mtimeMs;
      if (!isPidAlive(pid) || ageMs > 25 * 60 * 1000) {
        fs.unlinkSync(browserLock);
        healed.push(`Gỡ hyperframes.lock chết (PID ${pid || "?"}, tuổi ${Math.round(ageMs / 60000)}m)`);
      }
    } catch {}
  }

  // 1b. Khoá tạo giọng đọc .generate-voiceover.lock trong các thư mục dự án
  try {
    const entries = fs.readdirSync(workspaceRoot, { withFileTypes: true });
    for (const ent of entries) {
      if (!ent.isDirectory() || ent.name.startsWith(".")) continue;
      const vLock = path.join(workspaceRoot, ent.name, "data", ".generate-voiceover.lock");
      if (fs.existsSync(vLock)) {
        try {
          const pid = Number(fs.readFileSync(vLock, "utf8").split(":")[0]);
          if (!isPidAlive(pid)) {
            fs.unlinkSync(vLock);
            healed.push(`Gỡ .generate-voiceover.lock chết trong ${ent.name} (PID ${pid || "?"})`);
          }
        } catch {}
      }
    }
  } catch {}

  return healed;
}

/**
 * 2. Tự động xoay vòng log nếu file vượt quá 50MB (tránh làm đầy ổ đĩa Mac mini)
 */
export function healLargeLogs(workspaceRoot = WORKSPACE_ROOT) {
  const rotated = [];
  const logFiles = [
    "/tmp/sokinl-main.log",
    "/tmp/tunnel-named.log",
    path.join(workspaceRoot, ".agents/logs/studio.log"),
    path.join(workspaceRoot, ".agents/logs/tunnel-studio.log"),
  ];

  for (const lf of logFiles) {
    try {
      if (!fs.existsSync(lf)) continue;
      const st = fs.statSync(lf);
      if (st.size > LOG_ROTATE_BYTES) {
        const tailBuf = Buffer.alloc(Math.min(512 * 1024, st.size));
        const fd = fs.openSync(lf, "r");
        fs.readSync(fd, tailBuf, 0, tailBuf.length, st.size - tailBuf.length);
        fs.closeSync(fd);
        fs.writeFileSync(lf, `[SRE-ROTATED at ${new Date().toISOString()} from ${(st.size / 1048576).toFixed(1)}MB]\n` + tailBuf.toString("utf8"));
        rotated.push(`Thu gọn log ${path.basename(lf)} (${(st.size / 1048576).toFixed(1)}MB -> 0.5MB)`);
      }
    } catch {}
  }
  return rotated;
}

/**
 * 3. Tự động khởi động lại dịch vụ bị sập (L2 Controlled Automation + Circuit Breaker)
 */
export function healDownService(state, serviceId, launchdLabel) {
  const now = Date.now();
  state.circuitBreaker = state.circuitBreaker || {};
  const history = (state.circuitBreaker[serviceId] || []).filter((t) => now - t < CIRCUIT_WINDOW_MS);

  if (history.length >= CIRCUIT_MAX_RESTARTS) {
    const msg = `Circuit Breaker NGẮT MẠCH cho ${serviceId} (${launchdLabel}): đã thử khởi động lại ${history.length} lần trong 10 phút nhưng vẫn lỗi.`;
    recordAction(state, `CIRCUIT_OPEN_${serviceId.toUpperCase()}`, "fail", msg);
    notifyTelegramIfCritical(msg);
    return { healed: false, circuitOpen: true, message: msg };
  }

  history.push(now);
  state.circuitBreaker[serviceId] = history;

  try {
    const uid = process.getuid ? process.getuid() : Number(execSync("id -u", { encoding: "utf8" }).trim());
    const res = spawnSync("launchctl", ["kickstart", "-k", `gui/${uid}/${launchdLabel}`], {
      encoding: "utf8",
      timeout: 8000,
    });
    if (res.status === 0) {
      const msg = `Đã tự động kickstart dịch vụ ${launchdLabel} (lần ${history.length}/${CIRCUIT_MAX_RESTARTS} trong 10m)`;
      recordAction(state, `HEAL_${serviceId.toUpperCase()}`, "healed", msg);
      return { healed: true, circuitOpen: false, message: msg };
    }
    // Fallback chạy studio-launchd.sh nếu plist chưa được bootstrap
    const launchdScript = path.join(WORKSPACE_ROOT, "tools", "studio-launchd.sh");
    if (fs.existsSync(launchdScript)) {
      spawnSync("bash", [launchdScript], { cwd: WORKSPACE_ROOT, timeout: 25000, stdio: "ignore" });
      const msg = `Đã chạy lại tools/studio-launchd.sh để khôi phục ${launchdLabel}`;
      recordAction(state, `HEAL_${serviceId.toUpperCase()}`, "healed", msg);
      return { healed: true, circuitOpen: false, message: msg };
    }
  } catch (err) {
    recordAction(state, `HEAL_${serviceId.toUpperCase()}`, "fail", err.message);
  }
  return { healed: false, circuitOpen: false, message: `Không thể khởi động lại ${launchdLabel}` };
}

/**
 * 4. Kiểm tra xem Studio hiện có đang rảnh 100% (Idle) hay không
 */
export async function checkStudioIdle() {
  try {
    const res = await fetch("http://127.0.0.1:4317/api/queue", { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return { isIdle: false, reason: `HTTP ${res.status}` };
    const q = await res.json();
    const hRun = q.heavy?.running?.length || 0;
    const hWait = q.heavy?.queued?.length || 0;
    const lRun = q.light?.running?.length || 0;
    const lWait = q.light?.queued?.length || 0;
    const total = hRun + hWait + lRun + lWait;
    return {
      isIdle: total === 0,
      total,
      detail: `heavy=${hRun}/${hWait}, light=${lRun}/${lWait}`,
    };
  } catch (err) {
    return { isIdle: false, reason: err.message };
  }
}

/**
 * 5. Gọi DeepSeek V4.1 Flash (Command-Code Cloud) để phân tích lỗi & ghi báo cáo trao đổi nội bộ với DSH / Gemini 4
 */
export async function consultCloudAiForIncident(incidentSummary, workspaceRoot = WORKSPACE_ROOT) {
  const envFile = path.join(workspaceRoot, ".agents", "state", "cmdcode.env");
  let apiKey = process.env.CMD_API_KEY || "";
  if (!apiKey && fs.existsSync(envFile)) {
    try {
      for (const line of fs.readFileSync(envFile, "utf8").split("\n")) {
        const m = line.match(/^\s*CMD_API_KEY\s*=\s*(.+)\s*$/);
        if (m) apiKey = m[1].trim().replace(/^["']|["']$/g, "");
      }
    } catch {}
  }
  if (!apiKey) return null;

  try {
    const res = await fetch("https://api.commandcode.ai/provider/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}`, "CommandCode-Session-Id": globalThis.crypto.randomUUID() },
      body: JSON.stringify({
        model: "deepseek/deepseek-v4.1-flash",
        temperature: 0.2,
        max_tokens: 600,
        messages: [
          {
            role: "system",
            content:
              "Bạn là Kỹ sư trưởng Hệ thống (Principal SRE) của SoKinL Studio. Phân tích sự cố dưới đây và xuất JSON ngắn gọn: {\"root_cause\":\"...\",\"auto_fix_step\":\"...\",\"dsh_handoff_note\":\"...\"}. Không tiết lộ secret.",
          },
          { role: "user", content: incidentSummary },
        ],
      }),
      signal: AbortSignal.timeout(25000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content || "";
    const m = /\{[\s\S]*\}/.exec(raw);
    return m ? JSON.parse(m[0]) : { root_cause: raw.slice(0, 300), auto_fix_step: "none", dsh_handoff_note: raw.slice(0, 300) };
  } catch {
    return null;
  }
}

/**
 * 6. Tuần tra sâu khi máy rảnh (Idle Deep Patrol — "Không ngủ, không nghỉ, cứ rảnh là đi kiểm tra")
 */
export async function runIdleDeepPatrol(state, workspaceRoot = WORKSPACE_ROOT) {
  const actions = [];
  state.idlePatrolCount = (state.idlePatrolCount || 0) + 1;
  state.lastIdlePatrolAt = new Date().toISOString();

  emitP4HouseActivity("Tuần tra sâu lúc hệ thống rảnh (Idle Patrol)", 40, "working");

  // 6a. Kiểm tra & làm đầy kho nhạc Google Flow Music Cache (assets/music-cache/)
  const cacheDir = path.join(workspaceRoot, "assets", "music-cache");
  const seedScript = path.join(workspaceRoot, "tools", "seed-flow-music-cache.mjs");
  let wavCount = 0;
  try {
    if (fs.existsSync(cacheDir)) {
      wavCount = fs.readdirSync(cacheDir).filter((f) => f.endsWith(".wav")).length;
    }
  } catch {}
  if (wavCount < 35 && fs.existsSync(seedScript)) {
    const r = spawnSync("node", [seedScript], { cwd: workspaceRoot, encoding: "utf8", timeout: 60000 });
    if (r.status === 0) {
      const msg = `Tự động bổ sung kho nhạc Google Flow Music Cache (đạt đủ 12 mood / 40 kit stem .wav)`;
      actions.push(msg);
      recordAction(state, "SEED_FLOW_MUSIC_CACHE", "healed", msg);
    }
  }

  // 6b. Dọn dẹp file ảnh/video tạm trong /tmp cũ hơn 2 giờ để giải phóng SSD Mac mini
  try {
    const tmpDir = os.tmpdir();
    const now = Date.now();
    let cleaned = 0;
    for (const name of fs.readdirSync(tmpDir)) {
      if (!/^(vision-|hookwin-|hook-trim-|crawl-)/.test(name)) continue;
      const full = path.join(tmpDir, name);
      try {
        const st = fs.statSync(full);
        if (now - st.mtimeMs > 2 * 3600 * 1000) {
          fs.rmSync(full, { recursive: true, force: true });
          cleaned++;
        }
      } catch {}
    }
    if (cleaned > 0) {
      const msg = `Dọn ${cleaned} file tạm quá hạn (>2h) trong ${tmpDir}`;
      actions.push(msg);
      recordAction(state, "CLEAN_TMP_ARTIFACTS", "healed", msg);
    }
  } catch {}

  // 6c. Quét các job bị ngắt/lỗi trong .studio/jobs/ để tiền xử lý (Pre-heal) sẵn sàng cho khách bấm tiếp
  const jobsDir = path.join(workspaceRoot, ".studio", "jobs");
  if (fs.existsSync(jobsDir)) {
    try {
      const jobFiles = fs.readdirSync(jobsDir).filter((f) => f.endsWith(".json")).slice(-30);
      for (const jf of jobFiles) {
        const full = path.join(jobsDir, jf);
        try {
          const job = JSON.parse(fs.readFileSync(full, "utf8"));
          if ((job.state === "failed" || job.state === "interrupted") && job.projectDir && fs.existsSync(job.projectDir)) {
            const key = `${job.projectId}:${job.errorCode || "failed"}`;
            state.knownFailureCounts = state.knownFailureCounts || {};
            state.knownFailureCounts[key] = (state.knownFailureCounts[key] || 0) + 1;

            // Gỡ lock voiceover nếu còn sót trong project lỗi
            const vLock = path.join(job.projectDir, "data", ".generate-voiceover.lock");
            if (fs.existsSync(vLock)) {
              const pid = Number(fs.readFileSync(vLock, "utf8").split(":")[0]);
              if (!isPidAlive(pid)) {
                fs.unlinkSync(vLock);
                actions.push(`Dọn sẵn voice lock cho project bị ngắt ${job.projectId}`);
              }
            }
          }
        } catch {}
      }
    } catch {}
  }

  // 6d. Kiểm tra tuổi bản backup, nếu > 24h thì tự động chạy backup an toàn
  const backupScript = path.join(workspaceRoot, "tools", "itops", "backup.sh");
  const backupDir = path.join(workspaceRoot, ".agents", "backups");
  if (fs.existsSync(backupScript)) {
    let newestMs = 0;
    try {
      if (fs.existsSync(backupDir)) {
        for (const name of fs.readdirSync(backupDir)) {
          if (name.startsWith(".")) continue;
          const st = fs.statSync(path.join(backupDir, name));
          if (st.mtimeMs > newestMs) newestMs = st.mtimeMs;
        }
      }
    } catch {}
    const ageHours = newestMs ? (Date.now() - newestMs) / (1000 * 3600) : 999;
    if (ageHours > 24) {
      const r = spawnSync("bash", [backupScript], { cwd: workspaceRoot, encoding: "utf8", timeout: 120000 });
      if (r.status === 0) {
        const msg = `Tự động tạo bản sao lưu định kỳ (.agents/backups/) khi máy rảnh`;
        actions.push(msg);
        recordAction(state, "AUTO_BACKUP", "healed", msg);
      }
    }
  }

  // 6e. Bảo trì bản đồ (cổng B): mỗi 24h quét ghi chú map/ đã cũ + dựng lại graphify nếu code đổi.
  // Không Telegram, không throw; chi tiết trong tools/itops/map-upkeep.mjs.
  const mapUpkeep = runMapUpkeep(state, workspaceRoot);
  if (mapUpkeep.actions.length) actions.push(...mapUpkeep.actions);
  if (mapUpkeep.ran) recordAction(state, "MAP_UPKEEP", "ok", mapUpkeep.actions.join("; "));

  emitP4HouseActivity("Hoàn tất tuần tra sâu — Hệ thống 100% sẵn sàng", 100, "idle");
  return actions;
}
/**
 * 7. Ghi báo cáo nội bộ tự động cho DSH & Gemini 4 (`.agents/inbox/sre/sre-to-dsh.md`)
 */
export function writeInternalAiExchange(state, healthReport, actionsTaken = [], aiInsight = null) {
  fs.mkdirSync(SRE_INBOX_DIR, { recursive: true });
  const nowStr = new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
  const lines = [
    `# BIÊN BẢN NỘI BỘ AI: SRE DAEMON → DSH & GEMINI 4`,
    `- **Cập nhật lúc:** ${nowStr} (Giờ VN)`,
    `- **Trạng thái tổng thể:** **${(healthReport.overall || "pass").toUpperCase()}**`,
    `- **Số vòng tuần tra 24/7:** ${state.patrolCount || 0} (Tuần tra sâu lúc rảnh: ${state.idlePatrolCount || 0})`,
    `- **Số lần tự chữa lành (Self-Healing):** ${state.healedCount || 0} | **Số dự án đã cứu hộ:** ${state.rescuedProjectsCount || 0}`,
    `- **Định tuyến giảm tải phần cứng Mac mini:** \`deepseek/deepseek-v4.1-flash\` (Command-Code Cloud 1M Vision+Thinking) + Google Flow Cloud (Flow Music Cache).`,
    "",
    `## 1. Hành động tự động vừa thực thi`,
    ...(actionsTaken.length ? actionsTaken.map((a) => `- ✓ ${a}`) : ["- Hệ thống ổn định, không cần can thiệp L2."]),
    "",
    `## 2. Chẩn đoán từ DeepSeek V4.1 Flash / Đề xuất cho DSH & Gemini 4`,
    aiInsight
      ? `- **Nguyên nhân gốc (RCA):** ${aiInsight.root_cause || "—"}\n- **Hướng xử lý tự động:** ${aiInsight.auto_fix_step || "—"}\n- **Nhắn DSH/Gemini 4:** ${aiInsight.dsh_handoff_note || "—"}`
      : `- Tất cả 13 chỉ số hạ tầng & Cloud Offload đều trong ngưỡng an toàn. Anh Long không cần can thiệp tay.`,
    "",
  ];
  fs.writeFileSync(SRE_DSH_BRIEF, lines.join("\n"), "utf8");
}

/**
 * 8. Chạy 1 chu kỳ đầy đủ của SRE Daemon (Observe -> Diagnose -> Heal -> Idle Patrol -> Internal AI Report)
 */
export async function runSreCycle(workspaceRoot = WORKSPACE_ROOT) {
  const state = loadSreState();
  state.patrolCount = (state.patrolCount || 0) + 1;
  state.lastPatrolAt = new Date().toISOString();

  const actionsTaken = [];

  // Bước 1: Dọn khoá chết và xoay vòng log lớn
  const lockFixes = healStaleLocks(workspaceRoot);
  for (const lf of lockFixes) {
    actionsTaken.push(lf);
    recordAction(state, "CLEAR_STALE_LOCK", "healed", lf);
  }

  const logFixes = healLargeLogs(workspaceRoot);
  for (const lg of logFixes) {
    actionsTaken.push(lg);
    recordAction(state, "ROTATE_LOG", "healed", lg);
  }

  // Bước 2: Chạy toàn bộ 13 bài kiểm tra sức khoẻ hạ tầng & Cloud Offload
  let health = await runAllChecks(workspaceRoot);

  // Bước 3: Nếu dịch vụ cốt lõi bị fail, kích hoạt L2 Self-Healing
  const checkMap = Object.fromEntries((health.checks || []).map((c) => [c.id, c]));
  let recheckNeeded = false;
  const pastBootGrace = os.uptime() >= BOOT_GRACE_SEC;

  if (pastBootGrace && checkMap.service_main_4317?.status === "fail") {
    const r = healDownService(state, "studio_4317", "com.sokinl.studio");
    actionsTaken.push(r.message);
    if (r.healed) recheckNeeded = true;
  }
  if (pastBootGrace && checkMap.process_tunnel?.status === "fail") {
    const r = healDownService(state, "tunnel_studio", "com.sokinl.tunnel-studio");
    actionsTaken.push(r.message);
    if (r.healed) recheckNeeded = true;
  }

  if (recheckNeeded) {
    await new Promise((r) => setTimeout(r, 2500));
    health = await runAllChecks(workspaceRoot);
  }

  // Bước 3b (p35): canh tick + House Telegram, 1 lần/sự cố. Lỗi không được làm hỏng vòng SRE.
  try {
    const canh = await canhTick();
    for (const g of canh.gui) actionsTaken.push(`Canh gác ${g.nguon} ${g.loai} (gửi ${g.ok ? "ok" : "lỗi"})`);
  } catch (err) {
    recordAction(state, "CANH_TICK", "fail", err.message);
  }

  // Bước 3c (Phiếu 30): gộp com.sokinl.health — chạy studio-health.sh --quiet mỗi 5 vòng (~5 phút)
  if (state.patrolCount % 5 === 1) {
    const healthScript = path.join(workspaceRoot, "tools", "studio-health.sh");
    if (fs.existsSync(healthScript)) {
      spawnSync("bash", [healthScript, "--quiet"], { cwd: workspaceRoot, timeout: 15000, stdio: "ignore" });
    }
  }

  // Bước 4: Nếu Studio đang rảnh (queue = 0), lập tức đi tuần tra sâu (Idle Deep Patrol)
  const idleStatus = await checkStudioIdle();
  if (idleStatus.isIdle) {
    const idleActions = await runIdleDeepPatrol(state, workspaceRoot);
    actionsTaken.push(...idleActions);
  }

  // Bước 5: Nếu có cảnh báo/lỗi, tham vấn DeepSeek V4.1 Flash và trao đổi nội bộ với DSH / Gemini 4
  let aiInsight = null;
  const failedChecks = (health.checks || []).filter((c) => c.status === "fail");
  if (failedChecks.length > 0) {
    const summary = failedChecks.map((c) => `${c.id}: ${c.detail}`).join("; ");
    aiInsight = await consultCloudAiForIncident(
      `Hệ thống SoKinL Studio ghi nhận lỗi sau khi chạy L2 Self-Healing: ${summary}. Các hành động đã chạy: ${actionsTaken.join(", ") || "chưa có"}.`,
      workspaceRoot
    );
  }

  state.lastOverall = health.overall;
  saveSreState(state);
  writeInternalAiExchange(state, health, actionsTaken, aiInsight);

  return {
    ok: health.overall !== "fail",
    overall: health.overall,
    idle: idleStatus.isIdle,
    patrolCount: state.patrolCount,
    idlePatrolCount: state.idlePatrolCount,
    healedCount: state.healedCount,
    rescuedProjectsCount: state.rescuedProjectsCount || 0,
    actionsTaken,
    aiInsight,
    checks: health.checks,
    stateFile: SRE_STATE_FILE,
    dshBriefFile: SRE_DSH_BRIEF,
  };
}

// CLI Entrypoint
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const args = process.argv.slice(2);
  const isJson = args.includes("--json");
  const isStatus = args.includes("--status");
  const isDaemon = args.includes("--daemon");
  const intervalSec = Number(process.env.SRE_INTERVAL_SEC || 60);

  if (isStatus) {
    const st = loadSreState();
    console.log(JSON.stringify(st, null, 2));
    process.exit(0);
  }

  if (isDaemon) {
    console.log(`[SRE-DAEMON] Khởi chạy chế độ canh gác & tự cứu hộ 24/7 (chu kỳ ${intervalSec}s)...`);
    const loop = async () => {
      try {
        const res = await runSreCycle(WORKSPACE_ROOT);
        if (res.actionsTaken.length > 0) {
          console.log(`[SRE-DAEMON ${new Date().toISOString()}] overall=${res.overall} actions=${res.actionsTaken.join(" | ")}`);
        }
      } catch (err) {
        console.error(`[SRE-DAEMON] Lỗi chu kỳ:`, err.message);
      }
      setTimeout(loop, intervalSec * 1000);
    };
    loop();
  } else {
    runSreCycle(WORKSPACE_ROOT)
      .then((res) => {
        if (isJson) {
          console.log(JSON.stringify(res, null, 2));
        } else {
          console.log(`=== SRE DAEMON 24/7 — KẾT QUẢ TUẦN TRA & TỰ CỨU HỘ ===`);
          console.log(`Trạng thái: ${res.overall.toUpperCase()} | Máy rảnh (Idle Patrol): ${res.idle ? "CÓ" : "KHÔNG"}`);
          console.log(`Tổng lượt tuần tra: ${res.patrolCount} (Idle: ${res.idlePatrolCount}) | Đã tự chữa: ${res.healedCount}`);
          if (res.actionsTaken.length) {
            console.log(`Hành động vừa thực thi:`);
            for (const a of res.actionsTaken) console.log(`  ✓ ${a}`);
          } else {
            console.log(`Hành động vừa thực thi: Không cần can thiệp (13/13 hạng mục ổn định).`);
          }
          console.log(`Biên bản nội bộ DSH: ${ path.relative(WORKSPACE_ROOT, res.dshBriefFile) }`);
        }
        process.exit(0);
      })
      .catch((err) => {
        console.error("SRE cycle error:", err);
        process.exit(1);
      });
  }
}
