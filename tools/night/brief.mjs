#!/usr/bin/env node
// tools/night/brief.mjs [--date YYYY-MM-DD] [--out <file>]
// Báo cáo sáng cho anh Long: việc chạy 24h, QC đỏ, sức khoẻ studio, đĩa, LaunchAgent, CI, việc chờ duyệt.
// Không gọi LLM, không gửi Telegram, không in bí mật.

import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "../..");
const MAX_LINES = 60;

function parseArgs(argv) {
  const out = { date: null, out: null };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--date") out.date = argv[++i] ?? null;
    else if (a === "--out") out.out = argv[++i] ?? null;
    else if (a === "-h" || a === "--help") {
      console.log("usage: brief.mjs [--date YYYY-MM-DD] [--out <file>]");
      process.exit(0);
    } else {
      console.error(`brief: tham số lạ: ${a}`);
      process.exit(2);
    }
  }
  return out;
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function localDate(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function fmtTime(d) {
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

function readJson(file) {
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

function readLedger() {
  const file = path.join(ROOT, ".agents/state/run-ledger.csv");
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

function sectionLedger(now) {
  const since = new Date(now.getTime() - 24 * 3600 * 1000);
  const rows = readLedger().filter((r) => {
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
  for (const r of rows.slice(-8)) {
    const bits = [r.id, statusOf(r)];
    if (r.sec) bits.push(`${r.sec}s`);
    if (r.exit !== "") bits.push(`exit ${r.exit}`);
    if (r.qcTotal !== "") bits.push(`QC ${r.qcPass}/${r.qcTotal}`);
    lines.push(`- ${bits.join(" · ")}`);
  }
  if (rows.length > 8) lines.push(`- … và ${rows.length - 8} run nữa (xem run-ledger.csv)`);
  return lines;
}

function sectionQcRed(now) {
  const since = now.getTime() - 24 * 3600 * 1000;
  const runsDir = path.join(ROOT, ".agents/runs");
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
  for (const r of red.slice(0, 8)) lines.push(`- ${r}`);
  if (red.length > 8) lines.push(`- … và ${red.length - 8} run nữa`);
  return lines;
}

async function sectionHealth() {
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

  const jobsDir = path.join(ROOT, ".studio/jobs");
  const now = Date.now();
  const windows = [
    ["24h", now - 24 * 3600 * 1000],
    ["7 ngày", now - 7 * 24 * 3600 * 1000],
  ];
  const stats = {};
  for (const [label] of windows) stats[label] = { done: 0, total: 0 };
  for (const file of listFiles(jobsDir, ".json")) {
    const job = readJson(file);
    if (!job) continue;
    const state = String(job.state || "");
    if (!["done", "failed", "interrupted", "cancelled"].includes(state)) continue;
    const t = Date.parse(job.endedAt || job.startedAt || "");
    const ts = Number.isNaN(t) ? fs.statSync(file).mtimeMs : t;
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

function sectionDisk() {
  const lines = ["## 4. Đĩa"];
  try {
    const out = execFileSync("df", ["-k", ROOT], { encoding: "utf8", timeout: 5000 });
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

function sectionLaunchAgents() {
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
    for (const b of bad.slice(0, 8)) lines.push(`- ${b}`);
    if (bad.length > 8) lines.push(`- … và ${bad.length - 8} label nữa`);
  }
  return lines;
}

function sectionCi() {
  const lines = ["## 6. CI gần nhất"];
  const file = path.join(ROOT, "tmp/ci/ci-report.json");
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
  for (const g of red.slice(0, 3)) lines.push(`- đỏ: ${g.name || "?"} — ${String(g.detail || "").slice(0, 90)}`);
  return lines;
}

function sectionApproval() {
  const lines = ["## 7. Chờ anh duyệt"];
  const blocked = listFiles(path.join(ROOT, ".agents/night-queue/.blocked"), ".md");
  const proposals = listFiles(path.join(ROOT, ".agents/proposals"), ".md");
  if (blocked.length === 0 && proposals.length === 0) lines.push("- không có");
  for (const f of blocked.slice(0, 6)) lines.push(`- task bị chặn: ${path.basename(f)}`);
  for (const f of proposals.slice(0, 6)) lines.push(`- đề xuất: ${path.basename(f)}`);
  if (blocked.length > 6) lines.push(`- … và ${blocked.length - 6} task bị chặn nữa`);
  if (proposals.length > 6) lines.push(`- … và ${proposals.length - 6} đề xuất nữa`);
  return lines;
}

async function main() {
  const args = parseArgs(process.argv);
  const now = new Date();
  const dateLabel = args.date && /^\d{4}-\d{2}-\d{2}$/.test(args.date) ? args.date : localDate(now);
  const outFile = args.out
    ? path.resolve(ROOT, args.out)
    : path.join(ROOT, ".agents/reports", `brief-${dateLabel}.md`);

  const body = [];
  body.push(`# Báo cáo sáng ${dateLabel}`);
  body.push(
    `Sinh lúc ${localDate(now)} ${fmtTime(now)} · không gọi LLM, không gửi Telegram · nguồn: run-ledger, QC.json, /api/health, .studio/jobs, df, launchctl, tmp/ci.`,
  );
  body.push("");
  body.push(...sectionLedger(now));
  body.push("");
  body.push(...sectionQcRed(now));
  body.push("");
  body.push(...(await sectionHealth()));
  body.push("");
  body.push(...sectionDisk());
  body.push("");
  body.push(...sectionLaunchAgents());
  body.push("");
  body.push(...sectionCi());
  body.push("");
  body.push(...sectionApproval());

  const content = body.slice(0, MAX_LINES).join("\n") + "\n";
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, content);
  const rel = path.relative(ROOT, outFile);
  console.log(`brief: ${rel} (${content.split("\n").length - 1} dòng, trần ${MAX_LINES})`);
}

main().catch((err) => {
  console.error(`brief: lỗi ${err.message}`);
  process.exit(1);
});
