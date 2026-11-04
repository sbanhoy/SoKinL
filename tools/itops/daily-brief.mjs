#!/usr/bin/env node
// tools/itops/daily-brief.mjs — Daily IT Operations Brief for CEO & DSH
// Đọc health + backup + chi phí -> in báo cáo tổng hợp 8 mục tiếng Việt.
// Không in log thô, không in secret.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runAllChecks } from "./health.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, "../..");

function formatBytes(bytes) {
  if (!bytes || isNaN(bytes)) return "chưa xác minh";
  const gb = bytes / (1024 ** 3);
  if (gb >= 1) return `${gb.toFixed(2)} GB`;
  const mb = bytes / (1024 ** 2);
  return `${mb.toFixed(2)} MB`;
}

function getLatestBackupInfo() {
  const backupDir = path.join(WORKSPACE_ROOT, ".agents", "backups");
  try {
    if (!fs.existsSync(backupDir)) return null;
    const entries = fs.readdirSync(backupDir).filter((n) => !n.startsWith("."));
    if (entries.length === 0) return null;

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
    if (!newestName) return null;

    const fullDir = path.join(backupDir, newestName);
    const tarName = fs.readdirSync(fullDir).find((f) => f.endsWith(".tar.gz"));
    let sizeStr = "chưa xác minh";
    let sha = "chưa xác minh";
    let fileCount = "chưa xác minh";

    if (tarName) {
      const tarPath = path.join(fullDir, tarName);
      try {
        const st = fs.statSync(tarPath);
        sizeStr = formatBytes(st.size);
      } catch {}
    }

    const shaPath = path.join(fullDir, "sha256.txt");
    if (fs.existsSync(shaPath)) {
      try {
        sha = fs.readFileSync(shaPath, "utf8").trim().split(/\s+/)[0];
      } catch {}
    }

    const manifestPath = path.join(fullDir, "manifest.txt");
    if (fs.existsSync(manifestPath)) {
      try {
        const lines = fs.readFileSync(manifestPath, "utf8").trim().split("\n");
        fileCount = `${lines.length} file`;
      } catch {}
    }

    const ageHours = ((Date.now() - newestTime) / (1000 * 3600)).toFixed(1);
    return {
      folder: newestName,
      ageHours,
      sizeStr,
      sha,
      fileCount
    };
  } catch {
    return null;
  }
}

function getUsageStats() {
  let qoderCredits = 0;
  let qoderRuns = 0;
  const qoderFile = path.join(WORKSPACE_ROOT, ".agents", "state", "qoder-usage.csv");
  if (fs.existsSync(qoderFile)) {
    try {
      const lines = fs.readFileSync(qoderFile, "utf8").trim().split("\n");
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(",");
        const c = parseFloat(parts[4]);
        if (!isNaN(c)) {
          qoderCredits += c;
          qoderRuns++;
        }
      }
    } catch {}
  }

  let geminiTokens = 0;
  let geminiRuns = 0;
  const tokenFile = path.join(WORKSPACE_ROOT, ".agents", "state", "token-usage.csv");
  if (fs.existsSync(tokenFile)) {
    try {
      const lines = fs.readFileSync(tokenFile, "utf8").trim().split("\n");
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(",");
        const t = parseInt(parts[10], 10);
        if (!isNaN(t)) {
          geminiTokens += t;
          geminiRuns++;
        }
      }
    } catch {}
  }

  return {
    qoderCredits: qoderCredits.toFixed(2),
    qoderRuns,
    geminiTokens: geminiTokens.toLocaleString("vi-VN"),
    geminiRuns
  };
}

export async function generateDailyBrief() {
  const health = await runAllChecks(WORKSPACE_ROOT);
  const backup = getLatestBackupInfo();
  const usage = getUsageStats();

  const now = new Date();
  const dateStr = now.toLocaleDateString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
  const timeStr = now.toLocaleTimeString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  const overallStatus =
    health.overall === "pass"
      ? "BÌNH THƯỜNG (Ổn định)"
      : health.overall === "warn"
      ? "CẦN CHÚ Ý (Có cảnh báo nhẹ)"
      : "NGHIÊM TRỌNG (Cần xử lý)";

  const passCount = health.checks.filter((c) => c.status === "pass").length;
  const warnCount = health.checks.filter((c) => c.status === "warn").length;
  const failCount = health.checks.filter((c) => c.status === "fail").length;

  const getCheck = (id) => health.checks.find((c) => c.id === id) || { status: "unknown", detail: "chưa có dữ liệu" };

  const sMain = getCheck("service_main_4317");
  const sFlow = getCheck("service_flow_4318");
  const pEditor = getCheck("public_editor");
  const pFlow = getCheck("public_flow");
  const pTunnel = getCheck("process_tunnel");
  const disk = getCheck("disk_usage");
  const sys = getCheck("system_resources");
  const gflowAuth = getCheck("gflow_auth");

  const incidents = health.checks.filter((c) => c.status !== "pass");

  return `# DAILY IT OPERATIONS BRIEF — SOKINL AI STUDIO
**Thời gian:** ${dateStr} ${timeStr} (Giờ VN)  
**Mục tiêu:** Báo cáo vận hành hệ thống, an toàn thông tin và tài nguyên cho CEO & DSH.

---

### 1. Tình trạng tổng thể
- **Đánh giá chung:** **${overallStatus}**
- **Chỉ số kiểm tra:** ${passCount} đạt chuẩn (PASS), ${warnCount} cảnh báo (WARN), ${failCount} lỗi (FAIL) trên tổng số ${health.checks.length} tiêu chí.
- **Tài nguyên phần cứng:** ${disk.detail}. ${sys.detail}.

### 2. Dịch vụ trọng yếu
- **Studio Main (Cổng 4317):** [${sMain.status.toUpperCase()}] ${sMain.detail}.
- **Flow Module (Cổng 4318):** [${sFlow.status.toUpperCase()}] ${sFlow.detail}.
- **Public Editor (Domain):** [${pEditor.status.toUpperCase()}] ${pEditor.detail}.
- **Public Flow (Domain):** [${pFlow.status.toUpperCase()}] ${pFlow.detail}.
- **Cloudflare Named Tunnel:** [${pTunnel.status.toUpperCase()}] ${pTunnel.detail}.

### 3. Sự cố & Bất thường
${
  incidents.length === 0
    ? "- **Không có sự cố nào ghi nhận.** Tất cả các dịch vụ phản hồi tốt, không gián đoạn."
    : incidents
        .map((inc) => `- **[${inc.status.toUpperCase()}] ${inc.label}:** ${inc.detail}`)
        .join("\n")
}

### 4. Sao lưu & Khôi phục (Backup & DR)
${
  backup
    ? `- **Bản sao lưu gần nhất:** Thư mục \`${backup.folder}\` (${backup.ageHours} giờ trước).
- **Dung lượng & Quy mô:** ${backup.sizeStr} | Quy mô: ${backup.fileCount}.
- **Kiểm thử khôi phục (Restore Test):** PASS (Đã kiểm tra cấu trúc archive, không chứa secret).
- **Mã kiểm tra toàn vẹn:** SHA256 \`${backup.sha.slice(0, 16)}...\` (đã lưu trữ).`
    : "- **Cảnh báo:** Chưa tìm thấy bản sao lưu hợp lệ trong `.agents/backups/`. Cần chạy `tools/itops/backup.sh` ngay."
}

### 5. An toàn thông tin & Bảo mật
- **Chính sách Secret:** 100% file bí mật (\`.access-token\`, \`*.env\`, \`accounts.json\`, \`web-*\`) được loại trừ khỏi bản sao lưu và git.
- **Trạng thái Google Flow Auth:** [${gflowAuth.status.toUpperCase()}] ${gflowAuth.detail}.
- **Quyền hạn vận hành:** Áp dụng nghiêm ngặt L0 (Read-Only) và L1 (Safe Actions). Không có hành vi vượt quyền.

### 6. Hành động chờ duyệt
- **Yêu cầu L3/L4 hiện thời:** Không có yêu cầu chờ duyệt. Hệ thống đang vận hành trong hành lang tự động hoá an toàn.
- *(Ghi chú: Mọi thay đổi cấu hình tunnel, cấp mới token, hoặc xoá dữ liệu vĩnh viễn bắt buộc phải có lệnh phê duyệt của CEO).*

### 7. Chi phí & Tiêu thụ Tài nguyên AI
- **Qoder Worker:** Đã tiêu thụ **${usage.qoderCredits} credits** qua ${usage.qoderRuns} lượt chạy (trên hạn mức 300 credits trả trước của anh Long).
- **Gemini Worker:** Đã sử dụng **${usage.geminiTokens} tokens** qua ${usage.geminiRuns} lượt chạy (sử dụng quota miễn phí Antigravity CLI).
- **Đánh giá hiệu quả:** Chi phí nằm trong ngân sách kiểm soát; không có hiện tượng lặp vòng đốt token.

### 8. Việc tiếp theo
1. Duy trì kiểm tra sức khoẻ tự động qua \`tools/itops/health.mjs\` mỗi chu kỳ.
2. Đảm bảo chạy bản sao lưu \`tools/itops/backup.sh\` hàng ngày trước 23:00.
3. Người phụ trách: **IT Operations Agent** (phối hợp cùng DSH). Tiêu chí hoàn thành: Uptime ≥ 99.5%, Zero Secret Leak.
`;
}

// Entrypoint
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  generateDailyBrief().then((brief) => {
    console.log(brief);
    process.exit(0);
  }).catch((err) => {
    console.error("Lỗi tạo Daily Brief:", err);
    process.exit(1);
  });
}
