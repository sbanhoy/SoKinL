// tools/brain/sections.mjs — các section dùng chung cho brief (tools/night/brief.mjs)
// và NOW.md (tools/brain/now.mjs).
//
// Mỗi hàm nhận MỘT object { root, now, maxItems, net } (đều tuỳ chọn) và trả mảng chuỗi;
// phần tử 0 là dòng tiêu đề y hệt brief cũ. Mặc định: root = gốc workspace tính từ vị trí
// file này, now = new Date(), maxItems = đúng số brief đang dùng, net = true.
// Chỉ đọc. Không gọi LLM, không in bí mật.

import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.resolve(__dirname, "../..");

// Số mục mặc định của brief hiện tại, theo từng section.
const DEFAULT_MAX = {
  ledger: 8,
  qcRed: 8,
  launchAgents: 8,
  ci: 3,
  approval: 6,
};

function ctx(opts = {}, fallbackMax) {
  const o = opts && typeof opts === "object" ? opts : {};
  return {
    root: o.root ? path.resolve(String(o.root)) : DEFAULT_ROOT,
    now: o.now instanceof Date && !Number.isNaN(o.now.getTime()) ? o.now : new Date(),
    maxItems: Number.isInteger(o.maxItems) && o.maxItems >= 0 ? o.maxItems : fallbackMax,
    net: o.net === false ? false : true,
  };
}

function pad(n) {
  return String(n).padStart(2, "0");
}

export function localDate(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fmtTime(d) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fmtBytes(bytes) {
  const gb = bytes / 1024 ** 3;
  return gb >= 1 ? `${gb.toFixed(1)} GB` : `${(bytes / 1024 ** 2).toFixed(0)} MB`;
}

function httpGetJson(url, timeoutMs = 1500) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (c) => {
        body += c;
        if (body.length > 200_000) req.destroy();
      });
      res.on("end", () => {
        try {
          resolve({ ok: res.statusCode === 200, status: res.statusCode, json: JSON.parse(body) });
        } catch {
          resolve({ ok: false, status: res.statusCode, error: "JSON không hợp lệ" });
        }
      });
    });
    req.setTimeout(timeoutMs, () => {
      req.destroy();
      resolve({ ok: false, error: `timeout ${timeoutMs}ms` });
    });
    req.on("error", (err) => resolve({ ok: false, error: err.code || err.message }));
  });
}

export function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function listFiles(dir, ext) {
  try {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile() && (!ext || e.name.endsWith(ext)))
      .map((e) => path.join(dir, e.name))
      .sort();
  } catch {
    return [];
  }
}

export function readLedger(opts = {}) {
  const { root } = ctx(opts);
  const file = path.join(root, ".agents/state/run-ledger.csv");
  if (!fs.existsSync(file)) return [];
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean);
  return lines.slice(1).map((line, i) => {
    const parts = line.split(",");
    return {
      lineNo: i + 2,
      id: parts[0] || "",
      started: parts[1] || "",
      finished: parts[2] || "",
      sec: parts[3] || "",
      exit: parts[4] || "",
      result: parts[5] || "",
      qcPass: parts[6] || "",
      qcTotal: parts[7] || "",
      note: parts.slice(8).join(","),
    };
  });
}

export function sectionLedger(opts = {}) {
  const { root, now, maxItems } = ctx(opts, DEFAULT_MAX.ledger);
  const since = new Date(now.getTime() - 24 * 3600 * 1000);
  const rows = readLedger({ root, now }).filter((r) => {
    const t = new Date(r.started.replace(" ", "T"));
    return !Number.isNaN(t.getTime()) && t >= since;
  });
  const statusOf = (r) => {
    if (r.finished === "") return "đang chạy";
    if (r.result === "done" || r.result === "failed" || r.result === "blocked") return r.result;
    return "chưa rõ";
  };
  const counts = { done: 0, failed: 0, blocked: 0, running: 0, other: 0 };
  for (const r of rows) {
    const s = statusOf(r);
    if (s === "done") counts.done++;
    else if (s === "failed") counts.failed++;
    else if (s === "blocked") counts.blocked++;
    else if (s === "đang chạy") counts.running++;
    else counts.other++;
  }
  const lines = [
    `## 1. Việc chạy trong 24h — ${rows.length} run (done ${counts.done} · failed ${counts.failed} · blocked ${counts.blocked}${counts.running ? ` · đang chạy ${counts.running}` : ""}${counts.other ? ` · chưa rõ ${counts.other}` : ""})`,
  ];
  if (rows.length === 0) lines.push("- (không có dòng nào trong sổ chạy)");
  const tail = maxItems > 0 ? rows.slice(-maxItems) : [];
  for (const r of tail) {
    const bits = [r.id, statusOf(r)];
    if (r.sec) bits.push(`${r.sec}s`);
    if (r.exit !== "") bits.push(`exit ${r.exit}`);
    if (r.qcTotal !== "") bits.push(`QC ${r.qcPass}/${r.qcTotal}`);
    lines.push(`- ${bits.join(" · ")}`);
  }
  if (rows.length > tail.length) {
    lines.push(`- … và ${rows.length - tail.length} run nữa (xem run-ledger.csv)`);
  }
  return lines;
}

export function sectionQcRed(opts = {}) {
  const { root, now, maxItems } = ctx(opts, DEFAULT_MAX.qcRed);
  const since = now.getTime() - 24 * 3600 * 1000;
  const runsDir = path.join(root, ".agents/runs");
  const red = [];
  let entries = [];
  try {
    entries = fs.readdirSync(runsDir, { withFileTypes: true }).filter((e) => e.isDirectory());
  } catch {
    entries = [];
  }
  for (const e of entries) {
    const qcFile = path.join(runsDir, e.name, "QC.json");
    let st;
    try {
      st = fs.statSync(qcFile);
    } catch {
      continue;
    }
    if (st.mtimeMs < since) continue;
    const qc = readJson(qcFile);
    if (qc && Number(qc.failed) > 0) {
      red.push(`${e.name} ${qc.failed}/${qc.total} FAIL`);
    }
  }
  const lines = [`## 2. QC đỏ trong 24h — ${red.length}`];
  if (red.length === 0) lines.push("- không có");
  const shown = maxItems > 0 ? red.slice(0, maxItems) : [];
  for (const r of shown) lines.push(`- ${r}`);
  if (red.length > shown.length) lines.push(`- … và ${red.length - shown.length} run nữa`);
  return lines;
}

export async function sectionHealth(opts = {}) {
  const { root, net } = ctx(opts, DEFAULT_MAX.ledger);
  if (!net) {
    return ["## 3. Sức khoẻ studio (4317)", "- bỏ qua (không gọi mạng)"];
  }
  const health = await httpGetJson("http://127.0.0.1:4317/api/health");
  const queue = await httpGetJson("http://127.0.0.1:4317/api/queue");
  const lines = ["## 3. Sức khoẻ studio (4317)"];
  lines.push(
    health.ok
      ? `- /api/health: 200 ok=${health.json?.ok === true}${health.json?.version ? ` v${health.json.version}` : ""}`
      : `- /api/health: KHÔNG ĐỌC ĐƯỢC (${health.error || health.status || "?"})`,
  );
  if (queue.ok && queue.json) {
    const heavy = queue.json.heavy || {};
    const light = queue.json.light || {};
    lines.push(
      `- /api/queue: heavy chạy ${heavy.running?.length ?? "?"} chờ ${heavy.queued?.length ?? "?"} · light chạy ${light.running?.length ?? "?"} chờ ${light.queued?.length ?? "?"}`,
    );
  } else {
    lines.push(`- /api/queue: KHÔNG ĐỌC ĐƯỢC (${queue.error || queue.status || "?"})`);
  }

  const jobsDir = path.join(root, ".studio/jobs");
  const nowMs = Date.now();
  const windows = [
    ["24h", nowMs - 24 * 3600 * 1000],
    ["7 ngày", nowMs - 7 * 24 * 3600 * 1000],
  ];
  const stats = {};
  for (const [label] of windows) stats[label] = { done: 0, total: 0 };
  for (const file of listFiles(jobsDir, ".json")) {
    const job = readJson(file);
    if (!job) continue;
    const state = String(job.state || "");
    if (!["done", "failed", "interrupted", "cancelled"].includes(state)) continue;
    const t = Date.parse(job.endedAt || job.startedAt || "");
    let ts;
    if (Number.isNaN(t)) {
      try {
        ts = fs.statSync(file).mtimeMs;
      } catch {
        continue;
      }
    } else {
      ts = t;
    }
    for (const [label, since] of windows) {
      if (ts >= since) {
        stats[label].total++;
        if (state === "done") stats[label].done++;
      }
    }
  }
  const pct = (s) => (s.total ? `${Math.round((s.done / s.total) * 100)}%` : "chưa có dữ liệu");
  lines.push(
    `- Job dựng video: 24h ${stats["24h"].done}/${stats["24h"].total} (${pct(stats["24h"])}) · 7 ngày ${stats["7 ngày"].done}/${stats["7 ngày"].total} (${pct(stats["7 ngày"])})`,
  );
  if (queue.json && Number.isFinite(queue.json.diskFreeMB)) {
    lines.push(`- Studio báo đĩa trống ${(queue.json.diskFreeMB / 1024).toFixed(1)} GB`);
  }
  return lines;
}

export function sectionDisk(opts = {}) {
  const { root } = ctx(opts);
  const lines = ["## 4. Đĩa"];
  try {
    const out = execFileSync("df", ["-k", root], { encoding: "utf8", timeout: 5000 });
    const row = out.trim().split("\n")[1] || "";
    const cols = row.split(/\s+/);
    const freeKb = Number(cols[3]);
    if (Number.isFinite(freeKb)) {
      const gb = freeKb / 1024 / 1024;
      lines.push(`- trống ${gb.toFixed(1)} GB${gb < 10 ? " — CẢNH BÁO dưới 10 GB" : ""}`);
    } else {
      lines.push("- không đọc được số liệu df");
    }
  } catch (err) {
    lines.push(`- df lỗi: ${err.code || err.message}`);
  }
  return lines;
}

export function sectionLaunchAgents(opts = {}) {
  const { maxItems } = ctx(opts, DEFAULT_MAX.launchAgents);
  const lines = ["## 5. LaunchAgent com.sokinl.* có exit ≠ 0"];
  let out = "";
  try {
    out = execFileSync("launchctl", ["list"], { encoding: "utf8", timeout: 5000 });
  } catch {
    out = "";
  }
  const bad = [];
  for (const line of out.split(/\r?\n/)) {
    const m = line.match(/^(\S+)\t(-?\d+)\t(com\.sokinl\.\S+)/);
    if (!m) continue;
    const [, , status, label] = m;
    if (Number(status) !== 0) bad.push(`${label} exit ${status}`);
  }
  if (out.trim() === "") {
    lines.push("- chưa đọc được `launchctl list` trong môi trường này (không kết luận là khoẻ)");
  } else if (bad.length === 0) {
    lines.push("- không có (mọi label exit 0 hoặc đang chạy)");
  } else {
    const shown = maxItems > 0 ? bad.slice(0, maxItems) : [];
    for (const b of shown) lines.push(`- ${b}`);
    if (bad.length > shown.length) lines.push(`- … và ${bad.length - shown.length} label nữa`);
  }
  return lines;
}

export function sectionCi(opts = {}) {
  const { root, maxItems } = ctx(opts, DEFAULT_MAX.ci);
  const lines = ["## 6. CI gần nhất"];
  const file = path.join(root, "tmp/ci/ci-report.json");
  const ci = readJson(file);
  if (!ci) {
    lines.push("- chưa có tmp/ci/ci-report.json");
    return lines;
  }
  const when = ci.finishedAt || ci.at || ci.date || "?";
  const s = ci.summary || {};
  const gates = Array.isArray(ci.gates) ? ci.gates : [];
  let verdict;
  if (Number.isFinite(Number(s.fail))) {
    verdict = Number(s.fail) > 0 ? "ĐỎ" : Number(s.warn) > 0 ? "XANH (có cảnh báo)" : "XANH";
  } else if (ci.ok === true || ci.pass === true || ci.status === "pass" || ci.status === "green") {
    verdict = "XANH";
  } else if (ci.ok === false || ci.pass === false || ci.status === "fail") {
    verdict = "ĐỎ";
  } else {
    verdict = "chưa rõ";
  }
  const tally =
    Number.isFinite(Number(s.pass)) && Number.isFinite(Number(s.fail))
      ? ` · pass ${s.pass} warn ${s.warn ?? 0} fail ${s.fail} skip ${s.skip ?? 0}`
      : gates.length
        ? ` · ${gates.length} cổng`
        : "";
  lines.push(`- ${when} · ${verdict}${tally}${ci.totalMs ? ` · ${Math.round(ci.totalMs / 1000)}s` : ""}`);
  const red = gates.filter((g) => g && String(g.status).toUpperCase() === "FAIL");
  const shown = maxItems > 0 ? red.slice(0, maxItems) : [];
  for (const g of shown) lines.push(`- đỏ: ${g.name || "?"} — ${String(g.detail || "").slice(0, 90)}`);
  return lines;
}

export function sectionApproval(opts = {}) {
  const { root, maxItems } = ctx(opts, DEFAULT_MAX.approval);
  const lines = ["## 7. Chờ anh duyệt"];
  const blocked = listFiles(path.join(root, ".agents/night-queue/.blocked"), ".md");
  const proposals = listFiles(path.join(root, ".agents/proposals"), ".md");
  if (blocked.length === 0 && proposals.length === 0) lines.push("- không có");
  const shownBlocked = maxItems > 0 ? blocked.slice(0, maxItems) : [];
  const shownProposals = maxItems > 0 ? proposals.slice(0, maxItems) : [];
  for (const f of shownBlocked) lines.push(`- task bị chặn: ${path.basename(f)}`);
  for (const f of shownProposals) lines.push(`- đề xuất: ${path.basename(f)}`);
  if (blocked.length > shownBlocked.length) {
    lines.push(`- … và ${blocked.length - shownBlocked.length} task bị chặn nữa`);
  }
  if (proposals.length > shownProposals.length) {
    lines.push(`- … và ${proposals.length - shownProposals.length} đề xuất nữa`);
  }
  return lines;
}

export { DEFAULT_ROOT, fmtBytes };
