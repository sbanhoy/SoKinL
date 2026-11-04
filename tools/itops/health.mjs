#!/usr/bin/env node
// tools/itops/health.mjs — Comprehensive IT Operations Health Check
// Read-only inspection of SoKinL AI Studio, Flow App, Tunnel, and System Health.
// Always exits with code 0 (report only).

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, "../..");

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

export async function checkService4318() {
  try {
    const res = await fetch("http://127.0.0.1:4318/login", { signal: AbortSignal.timeout(4000) });
    if (res.status === 200 || res.status === 302) {
      return { id: "service_flow_4318", label: "Flow App Port 4318", status: "pass", detail: `HTTP ${res.status} OK` };
    }
    return { id: "service_flow_4318", label: "Flow App Port 4318", status: "warn", detail: `Phản hồi HTTP ${res.status}` };
  } catch (err) {
    return { id: "service_flow_4318", label: "Flow App Port 4318", status: "fail", detail: `Không phản hồi: ${err.message}` };
  }
}

export async function checkPublicEditor() {
  try {
    const res = await fetch("https://editor.kimminso.com/login", { signal: AbortSignal.timeout(6000) });
    if (res.status === 200 || res.status === 302) {
      return { id: "public_editor", label: "Public Editor Domain", status: "pass", detail: `https://editor.kimminso.com/login -> HTTP ${res.status}` };
    }
    return { id: "public_editor", label: "Public Editor Domain", status: "warn", detail: `HTTP ${res.status}` };
  } catch (err) {
    return { id: "public_editor", label: "Public Editor Domain", status: "fail", detail: `Không kết nối được: ${err.message}` };
  }
}

export async function checkPublicFlow() {
  try {
    const res = await fetch("https://flow.kimminso.com/login", { signal: AbortSignal.timeout(6000) });
    if (res.status === 200 || res.status === 302) {
      return { id: "public_flow", label: "Public Flow Domain", status: "pass", detail: `https://flow.kimminso.com/login -> HTTP ${res.status}` };
    }
    return { id: "public_flow", label: "Public Flow Domain", status: "warn", detail: `HTTP ${res.status}` };
  } catch (err) {
    return { id: "public_flow", label: "Public Flow Domain", status: "fail", detail: `Không kết nối được: ${err.message}` };
  }
}

export async function checkProcessTunnel() {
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
  try {
    const stdout = execSync("df -k /", { encoding: "utf8", timeout: 3000 });
    const lines = stdout.trim().split("\n");
    if (lines.length >= 2) {
      const parts = lines[1].trim().split(/\s+/);
      const pctStr = parts[4] || "";
      const pct = parseInt(pctStr.replace("%", ""), 10);
      if (!isNaN(pct)) {
        let status = "pass";
        if (pct >= 92) status = "fail";
        else if (pct >= 85) status = "warn";
        return { id: "disk_usage", label: "Dung lượng ổ đĩa SSD", status, detail: `Đang dùng ${pct}% (<85% pass, 85-92% warn, ≥92% fail)` };
      }
    }
    return { id: "disk_usage", label: "Dung lượng ổ đĩa SSD", status: "warn", detail: "Không đọc được % dung lượng đĩa" };
  } catch (err) {
    return { id: "disk_usage", label: "Dung lượng ổ đĩa SSD", status: "fail", detail: err.message };
  }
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

export async function checkLogSizes() {
  const logPaths = [
    "/tmp/sokinl-main.log",
    "/tmp/sokinl-flow.log",
    "/tmp/tunnel-named.log"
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
      } else {
        summaries.push(`${path.basename(lp)}: (chưa có)`);
      }
    } catch {
      summaries.push(`${path.basename(lp)}: (lỗi đọc)`);
    }
  }
  let status = "pass";
  if (maxBytes > 200 * 1024 * 1024) status = "fail";
  else if (maxBytes > 50 * 1024 * 1024) status = "warn";
  return {
    id: "log_sizes",
    label: "Kích thước log file",
    status,
    detail: summaries.join(" | ")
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

export async function checkGflowAuth() {
  const cookiePath = path.join(
    os.homedir(),
    "Library/Application Support/gflow-cli/profile_default/Default/Cookies"
  );
  try {
    if (!fs.existsSync(cookiePath)) {
      return { id: "gflow_auth", label: "Trạng thái xác thực Flow", status: "warn", detail: "Flow chưa đăng nhập (không thấy file cookie)" };
    }
    const st = fs.statSync(cookiePath);
    if (st.size < 100) {
      return { id: "gflow_auth", label: "Trạng thái xác thực Flow", status: "warn", detail: "Flow chưa đăng nhập (file cookie rỗng)" };
    }
    return { id: "gflow_auth", label: "Trạng thái xác thực Flow", status: "pass", detail: `Cookie profile hiện diện (${(st.size / 1024).toFixed(1)} KB)` };
  } catch (err) {
    return { id: "gflow_auth", label: "Trạng thái xác thực Flow", status: "warn", detail: `Lỗi đọc auth: ${err.message}` };
  }
}

export async function runAllChecks(workspaceRoot = WORKSPACE_ROOT) {
  const results = await Promise.all([
    checkService4317(),
    checkService4318(),
    checkPublicEditor(),
    checkPublicFlow(),
    checkProcessTunnel(),
    checkDiskUsage(),
    checkSystemResources(),
    checkLogSizes(),
    checkBackupFreshness(workspaceRoot),
    checkGitDirty(workspaceRoot),
    checkGflowAuth()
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
  const colWidths = { id: 20, label: 26, status: 8, detail: 54 };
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
      console.log(`\n=== SO KIN L AI — HỆ THỐNG GIÁM SÁT IT OPERATIONS ===`);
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
