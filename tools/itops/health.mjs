#!/usr/bin/env node
// tools/itops/health.mjs — Comprehensive IT Operations & Cloud Offload Health Check
// Read-only inspection of SoKinL AI Studio (4317), Tunnel,
// Command-Code (deepseek/deepseek-v4.1-flash), Google Flow Music Cache, and Mac mini Hardware.
// Always exits with code 0 (report only).

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, "../..");
process.env.PATH = `/opt/homebrew/bin:/usr/local/bin:${process.env.PATH || "/usr/bin:/bin:/usr/sbin:/sbin"}`;

export async function checkService4317() {
  try {
    const res = await fetch("http://127.0.0.1:4317/login", { signal: AbortSignal.timeout(4000) });
    if (res.status === 200 || res.status === 302) {
      return { id: "service_main_4317", label: "Studio Main Port 4317", status: "pass", detail: `HTTP ${res.status} OK` };
    }
    return { id: "service_main_4317", label: "Studio Main Port 4317", status: "warn", detail: `Phản hồi HTTP ${res.status}` };
  } catch (err) {
    return { id: "service_main_4317", label: "Studio Main Port 4317", status: "fail", detail: `Không phản hồi: ${err.message}` };
  }
}

export async function checkPublicEditor() {
  try {
    const res = await fetch("https://studio.sokinl.io.vn/api/health", { signal: AbortSignal.timeout(6000) });
    if (res.status === 200 || res.status === 302) {
      return { id: "public_editor", label: "Public Studio Domain", status: "pass", detail: `https://studio.sokinl.io.vn -> HTTP ${res.status}` };
    }
    const resFallback = await fetch("https://editor.kimminso.com/login", { signal: AbortSignal.timeout(6000) });
    if (resFallback.status === 200 || resFallback.status === 302 || resFallback.status === 301) {
      return { id: "public_editor", label: "Public Studio Domain", status: "pass", detail: `https://editor.kimminso.com -> HTTP ${resFallback.status}` };
    }
    return { id: "public_editor", label: "Public Studio Domain", status: "warn", detail: `HTTP ${res.status}` };
  } catch (err) {
    return { id: "public_editor", label: "Public Studio Domain", status: "fail", detail: `Không kết nối được: ${err.message}` };
  }
}

export async function checkProcessTunnel(workspaceRoot = WORKSPACE_ROOT) {
  // Studio công khai đã chuyển sang máy Oracle (22/12/2026): tunnel chạy ở đó, Mac không được bật lại.
  // Xoá file đánh dấu để quay về kiểm tunnel trên Mac.
  if (fs.existsSync(path.join(workspaceRoot, ".agents/state/studio-tren-vm"))) {
    return { id: "process_tunnel", label: "Cloudflare Named Tunnel", status: "pass", detail: "Tunnel chạy trên SoKinL-VMW; không kiểm trên Mac" };
  }
  try {
    const stdout = execSync("pgrep -fl 'cloudflared.*sokinl-ai' || true", { encoding: "utf8", timeout: 3000 }).trim();
    if (stdout.length > 0) {
      const pid = stdout.split(/\s+/)[0];
      return { id: "process_tunnel", label: "Cloudflare Named Tunnel", status: "pass", detail: `Đang chạy (PID ${pid})` };
    }
    return { id: "process_tunnel", label: "Cloudflare Named Tunnel", status: "fail", detail: "Tiến trình tunnel sokinl-ai không chạy" };
  } catch (err) {
    return { id: "process_tunnel", label: "Cloudflare Named Tunnel", status: "fail", detail: err.message };
  }
}

export async function checkDiskUsage() {
  // P09 (24/11/2026): trên macOS, "/" là volume hệ thống chỉ đọc (~15 GB) nên % của nó
  // luôn thấp (61%) trong khi volume dữ liệu đã 95%. Đo volume Data theo GB trống.
  // APFS dùng chung container: bavail = chỗ trống thật cho mọi volume.
  const label = "Dung lượng ổ đĩa SSD";
  const FAIL_GB = Number(process.env.SRE_DISK_FAIL_GB || 10);
  const WARN_GB = Number(process.env.SRE_DISK_WARN_GB || 25);
  const candidates = ["/System/Volumes/Data", process.env.WS || "", os.homedir(), "/"].filter(Boolean);
  for (const target of candidates) {
    try {
      const st = fs.statfsSync(target);
      const freeGB = (st.bavail * st.bsize) / 1024 ** 3;
      const totalGB = (st.blocks * st.bsize) / 1024 ** 3;
      if (!(totalGB > 0)) continue;
      const pct = Math.round((1 - st.bavail / st.blocks) * 100);
      let status = "pass";
      if (freeGB < FAIL_GB) status = "fail";
      else if (freeGB < WARN_GB) status = "warn";
      return {
        id: "disk_usage", label, status,
        detail: `Còn trống ${freeGB.toFixed(1)} GB / ${totalGB.toFixed(0)} GB (đã dùng ${pct}%, ${target}) — ≥${WARN_GB} GB pass, ${FAIL_GB}–${WARN_GB} GB warn, <${FAIL_GB} GB fail`,
        freeGB: Number(freeGB.toFixed(1)),
      };
    } catch {}
  }
  return { id: "disk_usage", label, status: "warn", detail: "Không đọc được dung lượng đĩa" };
}

export async function checkSystemResources() {
  try {
    const totalBytes = os.totalmem();
    let availBytes = os.freemem();
    if (process.platform === "darwin") {
      try {
        const vmOut = execSync("vm_stat", { encoding: "utf8", timeout: 2000 });
        const psMatch = vmOut.match(/page size of (\d+) bytes/);
        const pageSize = psMatch ? parseInt(psMatch[1], 10) : 16384;
        const getPages = (key) => {
          const m = vmOut.match(new RegExp(`${key}:\\s+(\\d+)`));
          return m ? parseInt(m[1], 10) : 0;
        };
        const freePages = getPages("Pages free");
        const inactivePages = getPages("Pages inactive");
        const purgeablePages = getPages("Pages purgeable");
        const speculativePages = getPages("Pages speculative");
        availBytes = (freePages + inactivePages + purgeablePages + speculativePages) * pageSize;
      } catch {}
    }
    const totalMemGB = (totalBytes / (1024 ** 3)).toFixed(1);
    const availMemGB = (availBytes / (1024 ** 3)).toFixed(1);
    const freePct = Math.min(100, Math.round((availBytes / totalBytes) * 100));
    const load = os.loadavg().map((n) => n.toFixed(2)).join(", ");
    const cpus = os.cpus().length;
    let status = "pass";
    if (freePct < 10) status = "fail";
    else if (freePct < 20) status = "warn";
    return {
      id: "system_resources",
      label: "Tài nguyên RAM & CPU",
      status,
      detail: `RAM khả dụng ${availMemGB}GB / ${totalMemGB}GB (${freePct}%), CPU load: [${load}], Cores: ${cpus}`
    };
  } catch (err) {
    return { id: "system_resources", label: "Tài nguyên RAM & CPU", status: "warn", detail: err.message };
  }
}

export async function checkLogSizes(workspaceRoot = WORKSPACE_ROOT) {
  const logPaths = [
    "/tmp/sokinl-main.log",
    "/tmp/tunnel-named.log",
    path.join(workspaceRoot, ".agents/logs/studio.log"),
    path.join(workspaceRoot, ".agents/logs/tunnel-studio.log"),
  ];
  let maxBytes = 0;
  const summaries = [];
  for (const lp of logPaths) {
    try {
      if (fs.existsSync(lp)) {
        const st = fs.statSync(lp);
        const mb = (st.size / (1024 * 1024)).toFixed(2);
        summaries.push(`${path.basename(lp)}: ${mb}MB`);
        if (st.size > maxBytes) maxBytes = st.size;
      }
    } catch {}
  }
  if (!summaries.length) summaries.push("(chưa có file log)");
  let status = "pass";
  if (maxBytes > 200 * 1024 * 1024) status = "fail";
  else if (maxBytes > 50 * 1024 * 1024) status = "warn";
  return {
    id: "log_sizes",
    label: "Kích thước log file",
    status,
    detail: summaries.slice(0, 4).join(" | ")
  };
}

export async function checkBackupFreshness(workspaceRoot = WORKSPACE_ROOT) {
  const backupDir = path.join(workspaceRoot, ".agents", "backups");
  try {
    if (!fs.existsSync(backupDir)) {
      return { id: "backup_freshness", label: "Độ mới bản sao lưu", status: "warn", detail: "Chưa có thư mục .agents/backups" };
    }
    const entries = fs.readdirSync(backupDir).filter((n) => !n.startsWith("."));
    if (entries.length === 0) {
      return { id: "backup_freshness", label: "Độ mới bản sao lưu", status: "warn", detail: "Chưa có bản sao lưu nào trong .agents/backups" };
    }
    let newestTime = 0;
    let newestName = "";
    for (const name of entries) {
      const full = path.join(backupDir, name);
      try {
        const st = fs.statSync(full);
        if (st.mtimeMs > newestTime) {
          newestTime = st.mtimeMs;
          newestName = name;
        }
      } catch {}
    }
    if (newestTime === 0) {
      return { id: "backup_freshness", label: "Độ mới bản sao lưu", status: "warn", detail: "Không đọc được mtime của các bản backup" };
    }
    const ageHours = ((Date.now() - newestTime) / (1000 * 3600)).toFixed(1);
    let status = "pass";
    if (Number(ageHours) > 48) status = "warn";
    return {
      id: "backup_freshness",
      label: "Độ mới bản sao lưu",
      status,
      detail: `Bản mới nhất: ${newestName} (${ageHours}h trước, cảnh báo nếu >48h)`
    };
  } catch (err) {
    return { id: "backup_freshness", label: "Độ mới bản sao lưu", status: "warn", detail: err.message };
  }
}

export async function checkGitDirty(workspaceRoot = WORKSPACE_ROOT) {
  try {
    const isGit = fs.existsSync(path.join(workspaceRoot, ".git"));
    if (!isGit) {
      return { id: "git_dirty", label: "Số file git chưa commit", status: "pass", detail: "Workspace không dùng git (0 dirty files)" };
    }
    const stdout = execSync("git status --porcelain", { cwd: workspaceRoot, encoding: "utf8", timeout: 4000 });
    const count = stdout.trim().split("\n").filter(Boolean).length;
    let status = "pass";
    if (count > 50) status = "warn";
    return {
      id: "git_dirty",
      label: "Số file git chưa commit",
      status,
      detail: `${count} file thay đổi (cảnh báo nếu >50)`
    };
  } catch (err) {
    return { id: "git_dirty", label: "Số file git chưa commit", status: "pass", detail: `Bỏ qua kiểm tra git: ${err.message}` };
  }
}

export async function checkGflowAuth(workspaceRoot = WORKSPACE_ROOT) {
  // Kiểm tra cả gflow multi-account trong workspace (.studio/gflow-profiles/acc-*) lẫn profile mặc định
  const acc1Cookie = path.join(workspaceRoot, ".studio/gflow-profiles/acc-1/profile_acc-1/Default/Cookies");
  const acc2Cookie = path.join(workspaceRoot, ".studio/gflow-profiles/acc-2/profile_acc-2/Default/Cookies");
  const defaultCookie = path.join(
    os.homedir(),
    "Library/Application Support/gflow-cli/profile_default/Default/Cookies"
  );
  try {
    const activeProfiles = [];
    for (const [label, p] of [["acc-1", acc1Cookie], ["acc-2", acc2Cookie], ["default", defaultCookie]]) {
      if (fs.existsSync(p) && fs.statSync(p).size >= 100) {
        activeProfiles.push(label);
      }
    }
    if (activeProfiles.length === 0) {
      return { id: "gflow_auth", label: "Trạng thái xác thực Flow", status: "warn", detail: "Flow chưa đăng nhập (không thấy file cookie)" };
    }
    return {
      id: "gflow_auth",
      label: "Trạng thái xác thực Flow",
      status: "pass",
      detail: `Đã kết nối (${activeProfiles.join(", ")})`
    };
  } catch (err) {
    return { id: "gflow_auth", label: "Trạng thái xác thực Flow", status: "warn", detail: `Lỗi đọc auth: ${err.message}` };
  }
}

export async function checkFlowMusicCache(workspaceRoot = WORKSPACE_ROOT) {
  const cacheDir = path.join(workspaceRoot, "assets", "music-cache");
  try {
    if (!fs.existsSync(cacheDir)) {
      return {
        id: "flow_music_cache",
        label: "Kho nhạc Flow Music Cache",
        status: "warn",
        detail: "Chưa có thư mục assets/music-cache (chạy node tools/seed-flow-music-cache.mjs)"
      };
    }
    const wavs = fs.readdirSync(cacheDir).filter((f) => f.endsWith(".wav"));
    if (wavs.length < 30) {
      return {
        id: "flow_music_cache",
        label: "Kho nhạc Flow Music Cache",
        status: "warn",
        detail: `Mới có ${wavs.length} file .wav (cần ≥35 stem cho 40 kit)`
      };
    }
    return {
      id: "flow_music_cache",
      label: "Kho nhạc Flow Music Cache",
      status: "pass",
      detail: `Sẵn sàng ${wavs.length} stem .wav (0% CPU/GPU Mac mini khi dựng)`
    };
  } catch (err) {
    return { id: "flow_music_cache", label: "Kho nhạc Flow Music Cache", status: "warn", detail: err.message };
  }
}

export async function checkCommandCodeOffload(workspaceRoot = WORKSPACE_ROOT) {
  const routingFile = path.join(workspaceRoot, ".agents", "config", "cc-routing.json");
  const keyFile = path.join(workspaceRoot, ".agents", "state", "cmdcode.env");
  try {
    const hasKey = Boolean(process.env.CMD_API_KEY) || (fs.existsSync(keyFile) && fs.statSync(keyFile).size > 10);
    let defaultModel = "unknown";
    if (fs.existsSync(routingFile)) {
      const routing = JSON.parse(fs.readFileSync(routingFile, "utf8"));
      defaultModel = routing.default || "unknown";
    }
    if (!hasKey) {
      return {
        id: "cloud_llm_offload",
        label: "Cloud Offload (DeepSeek V4.1)",
        status: "warn",
        detail: `Model: ${defaultModel} (thiếu CMD_API_KEY trong .agents/state/cmdcode.env)`
      };
    }
    return {
      id: "cloud_llm_offload",
      label: "Cloud Offload (DeepSeek V4.1)",
      status: "pass",
      detail: `Model: ${defaultModel} (Thinking + Vision 1M, giảm tải Mac mini)`
    };
  } catch (err) {
    return { id: "cloud_llm_offload", label: "Cloud Offload (DeepSeek V4.1)", status: "warn", detail: err.message };
  }
}

export async function runAllChecks(workspaceRoot = WORKSPACE_ROOT) {
  const results = await Promise.all([
    checkService4317(),
    checkPublicEditor(),
    checkProcessTunnel(),
    checkDiskUsage(),
    checkSystemResources(),
    checkLogSizes(workspaceRoot),
    checkBackupFreshness(workspaceRoot),
    checkGitDirty(workspaceRoot),
    checkGflowAuth(workspaceRoot),
    checkFlowMusicCache(workspaceRoot),
    checkCommandCodeOffload(workspaceRoot),
  ]);

  let overall = "pass";
  if (results.some((c) => c.status === "fail")) {
    overall = "fail";
  } else if (results.some((c) => c.status === "warn")) {
    overall = "warn";
  }

  return {
    generated_at: new Date().toISOString(),
    overall,
    checks: results
  };
}

function formatTable(checks) {
  const colWidths = { id: 22, label: 28, status: 8, detail: 54 };
  const pad = (str, len) => {
    const s = String(str || "");
    return s.length > len ? s.slice(0, len - 3) + "..." : s.padEnd(len, " ");
  };

  const line = `+${"-".repeat(colWidths.id + 2)}+${"-".repeat(colWidths.label + 2)}+${"-".repeat(colWidths.status + 2)}+${"-".repeat(colWidths.detail + 2)}+`;
  const header = `| ${pad("MÃ KIỂM TRA", colWidths.id)} | ${pad("TÊN TIÊU CHÍ", colWidths.label)} | ${pad("KẾT QUẢ", colWidths.status)} | ${pad("CHI TIẾT BẰNG CHỨNG", colWidths.detail)} |`;

  const rows = checks.map((c) => {
    const statusFormatted = c.status.toUpperCase();
    return `| ${pad(c.id, colWidths.id)} | ${pad(c.label, colWidths.label)} | ${pad(statusFormatted, colWidths.status)} | ${pad(c.detail, colWidths.detail)} |`;
  });

  return [line, header, line, ...rows, line].join("\n");
}

// Entrypoint
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const isJson = process.argv.includes("--json");
  runAllChecks().then((report) => {
    if (isJson) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`\n=== SO KIN L AI — HỆ THỐNG GIÁM SÁT IT OPERATIONS & CLOUD OFFLOAD ===`);
      console.log(`Thời gian: ${report.generated_at}`);
      console.log(formatTable(report.checks));
      console.log(`\n=> TÌNH TRẠNG TỔNG THỂ: ${report.overall.toUpperCase()} (${report.checks.length} tiêu chí đã kiểm tra)\n`);
    }
    process.exit(0);
  }).catch((err) => {
    console.error("Health check error:", err);
    process.exit(0); // Exit 0 always per contract
  });
}
