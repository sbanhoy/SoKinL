#!/usr/bin/env node
// Load test cho studio: N client cùng dựng video (dry-run) và kiểm chống nghẽn + sống sót restart.
// Chạy: node tools/studio-loadtest.mjs --clients 10 --report .agents/state/LOADTEST-REPORT.md --dry
// Không render thật, không gọi LLM: server chạy SOKINL_JOB_DRYRUN=1 nên mỗi bước chỉ `sleep 2`.
import { spawn, execSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const arg = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : def;
};
const CLIENTS = Number(arg("clients", 10));
const PORT = Number(arg("port", 4399));
const REPORT = arg("report", ".agents/state/LOADTEST-REPORT.md");
const DRY = !args.includes("--live");
const KEEP = args.includes("--keep");
const MAX_HEAVY = Number(process.env.SOKINL_MAX_HEAVY || 2);
const ROOT = path.resolve(import.meta.dirname, "..");
const WS = arg("workspace", mkdtempSync(path.join(os.tmpdir(), "sk-loadtest-")));
const BASE = `http://127.0.0.1:${PORT}`;
const KITS = ["tech", "farm", "comic"];

let server = null;
let serverPid = null;
const errors5xx = [];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function req(p, { method = "GET", body, cookie } = {}) {
  const r = await fetch(BASE + p, {
    method,
    headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (r.status >= 500) errors5xx.push(`${method} ${p} → ${r.status}`);
  const text = await r.text();
  try { return { status: r.status, data: JSON.parse(text) }; } catch { return { status: r.status, data: text }; }
}

async function startServer() {
  server = spawn(process.execPath, [path.join(ROOT, "sokinl-ai/app/server.mjs")], {
    cwd: WS,
    env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1", SOKINL_WORKSPACE: WS, SOKINL_JOB_DRYRUN: DRY ? "1" : "0" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  serverPid = server.pid;
  let log = "";
  server.stdout.on("data", (b) => (log += b.toString()));
  server.stderr.on("data", (b) => (log += b.toString()));
  for (let i = 0; i < 100; i++) {
    await sleep(200);
    try {
      const r = await req("/health");
      if (r.status === 200) return log;
    } catch {}
    if (server.exitCode !== null) throw new Error(`server chết khi khởi động:\n${log.slice(-800)}`);
  }
  throw new Error(`server không lên sau 20s:\n${log.slice(-800)}`);
}

async function stopServer(signal = "SIGTERM") {
  if (!server) return;
  try { process.kill(serverPid, signal); } catch {}
  await sleep(signal === "SIGKILL" ? 300 : 600);
  server = null;
}

function descendents(pid) {
  try {
    const out = execSync(`ps -Ao pid,ppid`, { encoding: "utf8" });
    const kids = new Map();
    for (const line of out.trim().split("\n").slice(1)) {
      const [p, pp] = line.trim().split(/\s+/).map(Number);
      if (!kids.has(pp)) kids.set(pp, []);
      kids.get(pp).push(p);
    }
    const acc = [];
    const walk = (p) => (kids.get(p) || []).forEach((c) => { acc.push(c); walk(c); });
    walk(pid);
    return acc;
  } catch { return []; }
}

const rows = [];

async function phase1() {
  console.log(`\n[1/2] ${CLIENTS} client cùng dựng (dry-run=${DRY}, workspace=${WS})`);
  for (let i = 1; i <= CLIENTS; i++) {
    const kit = KITS[(i - 1) % KITS.length];
    await req("/api/projects", { method: "POST", body: { kit, slug: `zz-loadtest-${i}` }, cookie: `sokinl_client=c${i}` });
  }
  const jobs = [];
  for (let i = 1; i <= CLIENTS; i++) {
    const r = await req(`/api/projects/zz-loadtest-${i}/run`, { method: "POST", body: { action: "pipeline" }, cookie: `sokinl_client=c${i}` });
    if (!r.data?.job) { console.log("  ! không tạo được job cho client", i, JSON.stringify(r.data).slice(0, 120)); continue; }
    jobs.push({ i, id: r.data.job.id, t0: Date.now(), started: null, firstQueue: null });
  }
  let maxHeavy = 0, peakQueue = 0;
  let sampling = true;
  const sampler = (async () => {
    while (sampling) {
      try {
        const q = await req("/api/queue");
        const h = q.data?.heavy;
        const l = q.data?.light;
        if (h) maxHeavy = Math.max(maxHeavy, h.running.length);
        // "Có xếp hàng thật" tính cả hai lớp: job nặng thường chờ ở lớp light trước (voice/timeline),
        // nên chỉ đếm heavy.queued sẽ ra 0 oan.
        if (h) peakQueue = Math.max(peakQueue, h.queued.length);
        if (l) peakQueue = Math.max(peakQueue, l.queued.length);
      } catch {}
      await sleep(300);
    }
  })();
  for (const j of jobs) {
    for (let k = 0; k < 600; k++) {
      const d = await req("/api/jobs/" + j.id);
      const s = d.data?.job;
      if (!s) break;
      if (s.queue && j.firstQueue == null) j.firstQueue = s.queue.position ?? null;
      if (!j.started && s.state === "running" && !s.queue) j.started = Date.now();
      if (["done", "failed", "cancelled"].includes(s.state)) { j.state = s.state; j.error = s.error; break; }
      await sleep(400);
    }
    j.total = Math.round((Date.now() - j.t0) / 100);
    j.wait = j.started ? Math.round((j.started - j.t0) / 1000) : null;
    rows.push(`| c${j.i} | ${j.firstQueue ?? "-"} | ${j.wait ?? "-"} | ${(j.total / 10).toFixed(1)} | ${j.state} |`);
  }
  sampling = false;
  await sampler;
  const done = jobs.filter((j) => j.state === "done").length;
  const waits = jobs.map((j) => j.wait).filter((v) => v != null).sort((a, b) => a - b);
  const med = waits.length ? waits[Math.floor(waits.length / 2)] : 0;
  const maxWait = waits.length ? waits[waits.length - 1] : 0;
  const checks = {
    a_all_done: done === CLIENTS,
    b_heavy_cap: maxHeavy <= MAX_HEAVY,
    c_fair: maxWait <= Math.max(med * 3, 15),
    d_no_5xx: errors5xx.length === 0,
    e_queue_real: peakQueue > 0 || CLIENTS <= MAX_HEAVY,
  };
  return { checks, done, maxHeavy, peakQueue, maxWait, med, jobs };
}

async function phase2() {
  console.log("[2/2] restart giữa lúc chạy");
  await req("/api/projects", { method: "POST", body: { kit: "tech", slug: "zz-loadtest-r" }, cookie: "sokinl_client=cr" });
  const r = await req("/api/projects/zz-loadtest-r/run", { method: "POST", body: { action: "pipeline" }, cookie: "sokinl_client=cr" });
  const jobId = r.data?.job?.id;
  await sleep(1500);
  const kids = descendents(serverPid);
  await stopServer("SIGKILL");
  await sleep(500);
  const kidsAlive = kids.filter((p) => { try { process.kill(p, 0); return true; } catch { return false; } });
  await startServer();
  const list = await req("/api/jobs?limit=20");
  const jobsList = list.data?.jobs || [];
  const rec = jobsList.find((x) => x.id === jobId);
  return {
    jobId,
    recovered: !!rec && rec.state === "interrupted",
    state: rec?.state || "(không thấy)",
    orphans: kidsAlive.length,
    kids: kids.length,
  };
}

function report(p1, p2) {
  const ok = (b) => (b ? "PASS" : "FAIL");
  const lines = [
    "# LOADTEST — studio chống nghẽn",
    "",
    `- lúc: ${new Date().toISOString()}`,
    `- client: ${CLIENTS} · kit xoay vòng ${KITS.join("/")} · dry-run: ${DRY}`,
    `- ngân sách: heavy ${MAX_HEAVY} · máy 10 core / 16 GB`,
    "",
    "| client | xếp hàng # | chờ (s) | tổng (s) | kết quả |",
    "|---|---|---|---|---|",
    ...rows,
    "",
    "## Kiểm",
    `- a) ${CLIENTS}/${CLIENTS} xong: **${ok(p1.checks.a_all_done)}** (${p1.done}/${CLIENTS})`,
    `- b) heavy song song ≤ ${MAX_HEAVY}: **${ok(p1.checks.b_heavy_cap)}** (đo được ${p1.maxHeavy})`,
    `- c) công bằng (chờ max ≤ 3× trung vị): **${ok(p1.checks.c_fair)}** (max ${p1.maxWait}s / trung vị ${p1.med}s)`,
    `- d) không 5xx: **${ok(p1.checks.d_no_5xx)}**${errors5xx.length ? ` (${errors5xx.slice(0, 3).join("; ")})` : ""}`,
    `- e) có xếp hàng thật: **${ok(p1.checks.e_queue_real)}** (đỉnh ${p1.peakQueue} job chờ)`,
    `- f) restart: job ${p2.jobId?.slice(0, 8)} → **${p2.state}** ${ok(p2.recovered)} · tiến trình mồ côi: ${p2.orphans}/${p2.kids}`,
    "",
    "## Chạy lại",
    "```bash",
    `node tools/studio-loadtest.mjs --clients ${CLIENTS} --report ${REPORT}`,
    "```",
    "",
  ];
  writeFileSync(REPORT, lines.join("\n"));
  return lines.join("\n");
}

(async () => {
  mkdirSync(path.dirname(REPORT), { recursive: true });
  let exit = 1;
  try {
    await startServer();
    const p1 = await phase1();
    const p2 = await phase2();
    const text = report(p1, p2);
    const allOk = Object.values(p1.checks).every(Boolean) && p2.recovered && p2.orphans === 0;
    console.log("\n" + text.split("\n").filter((l) => l.startsWith("- ")).join("\n"));
    console.log(allOk ? "\n✓ PASS — báo cáo: " + REPORT : "\n✗ FAIL — xem " + REPORT);
    exit = allOk ? 0 : 1;
  } catch (err) {
    console.error("✗ lỗi:", err.message);
  } finally {
    await stopServer("SIGTERM");
    if (!KEEP) { try { rmSync(WS, { recursive: true, force: true }); } catch {} }
    else console.log("giữ workspace:", WS);
    process.exit(exit);
  }
})();
