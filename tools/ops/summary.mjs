// summary.mjs — tổng hợp việc studio đang làm từ file, không gọi studio, không ghi file.
// Dùng bởi ops-server.mjs và brief.mjs.
import { readFileSync, readdirSync, existsSync, statfsSync } from "node:fs";
import path from "node:path";

const DAY_MS = 86400000;
const JOB_LIMIT = 200;
const LONG_JOB_MS = 20 * 60 * 1000;
const DUPLICATE_WINDOW_MS = 120 * 1000;
const DISK_LOW_GB = 10;

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function readJsonl(file) {
  if (!existsSync(file)) return [];
  let raw;
  try {
    raw = readFileSync(file, "utf8");
  } catch {
    return [];
  }
  const out = [];
  for (const line of raw.split("\n")) {
    const t = line.trim();
    if (!t) continue;
    try {
      const v = JSON.parse(t);
      if (v && typeof v === "object") out.push(v);
    } catch {
      // dòng hỏng: bỏ qua, không làm sập cả trang
    }
  }
  return out;
}

const toMs = (v) => {
  const t = Date.parse(String(v ?? ""));
  return Number.isFinite(t) ? t : null;
};
const toIso = (v) => {
  const t = Date.parse(String(v ?? ""));
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
};
const norm = (v) => String(v ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const short = (v, n = 110) => {
  const s = String(v ?? "").replace(/\s+/g, " ").trim();
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
};
const ratio = (n, d) => (d > 0 ? Math.round((n / d) * 10000) / 10000 : 0);
const median = (nums) => {
  if (!nums.length) return null;
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return Math.round(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2);
};

function lastVerdict(logFile) {
  if (!existsSync(logFile)) return null;
  let text;
  try {
    text = readFileSync(logFile, "utf8");
  } catch {
    return null;
  }
  const re = /^verdict: (pass|fail)/gm;
  let m;
  let last = null;
  while ((m = re.exec(text)) !== null) last = m[1];
  return last;
}

function freeGB(dataRoot) {
  try {
    const s = statfsSync(dataRoot);
    const bytes = Number(s.bavail) * Number(s.bsize);
    return Number.isFinite(bytes) ? Math.round((bytes / 1e9) * 10) / 10 : null;
  } catch {
    return null;
  }
}

export async function buildSummary({ dataRoot, days = 1, now = Date.now(), queue = null } = {}) {
  const root = path.resolve(String(dataRoot || "."));
  const span = Math.min(30, Math.max(1, Number(days) || 1));
  const fromMs = now - span * DAY_MS;
  const jobsDir = path.join(root, ".studio", "jobs");

  let files = [];
  try {
    files = readdirSync(jobsDir).filter((f) => f.endsWith(".json"));
  } catch {
    files = [];
  }

  const rawJobs = [];
  for (const f of files) {
    const j = readJson(path.join(jobsDir, f));
    if (!j || typeof j !== "object") continue;
    if (!j.id) j.id = f.replace(/\.json$/, "");
    rawJobs.push(j);
  }

  // Câu người dùng gõ: job quickstart giữ nguyên câu; job khác mượn job quickstart cùng projectId.
  const quickstartPrompt = new Map();
  const quickstartList = rawJobs
    .filter((j) => j.action === "quickstart")
    .sort((a, b) => (toMs(a.startedAt) ?? 0) - (toMs(b.startedAt) ?? 0));
  for (const j of quickstartList) {
    const p = j.meta?.intake?.prompt;
    if (j.projectId && p != null) quickstartPrompt.set(j.projectId, String(p));
  }

  const promptOf = (j) => {
    if (j.meta?.intake?.prompt != null) return String(j.meta.intake.prompt);
    if (j.action === "quickstart") return null;
    const fromQuickstart = j.projectId ? quickstartPrompt.get(j.projectId) : undefined;
    if (fromQuickstart != null) return fromQuickstart;
    return null;
  };
  const kitOf = (j) => {
    const v = j.meta?.kit ?? j.meta?.kitId ?? j.meta?.intake?.kit;
    return v == null || v === "" ? null : String(v);
  };
  const clientOf = (j) => {
    const v = j.meta?.intake?.clientId ?? j.meta?.clientId;
    return v == null || v === "" ? null : String(v);
  };

  const windowJobs = [];
  for (const j of rawJobs) {
    const startMs = toMs(j.startedAt);
    if (startMs === null || startMs < fromMs) continue;
    windowJobs.push({ job: j, startMs, prompt: promptOf(j), kit: kitOf(j), clientId: clientOf(j) });
  }
  windowJobs.sort((a, b) => b.startMs - a.startMs);

  const jobs = windowJobs.slice(0, JOB_LIMIT).map(({ job: j, startMs, prompt }) => {
    const endMs = toMs(j.endedAt);
    const logFile = path.join(jobsDir, `${j.id}.log`);
    return {
      id: String(j.id ?? ""),
      action: j.action ?? null,
      projectId: j.projectId ?? null,
      startedAt: new Date(startMs).toISOString(),
      endedAt: endMs !== null ? new Date(endMs).toISOString() : null,
      state: j.state ?? null,
      kit: kitOf(j),
      prompt,
      reviewVerdict: lastVerdict(logFile),
      error: j.error == null ? null : String(j.error),
      durationSec: endMs !== null ? Math.max(0, Math.round((endMs - startMs) / 1000)) : null,
    };
  });

  const totals = { jobs: windowJobs.length, done: 0, failed: 0, cancelled: 0, running: 0, medianBuildSec: null };
  for (const { job } of windowJobs) {
    if (job.state === "done") totals.done++;
    else if (job.state === "failed") totals.failed++;
    else if (job.state === "cancelled") totals.cancelled++;
    else if (job.state === "running" || job.state === "queued") totals.running++;
  }
  const buildDurations = windowJobs
    .filter(({ job }) => job.action === "auto-build" && job.state !== "running" && job.state !== "queued")
    .map(({ startMs, job }) => {
      const endMs = toMs(job.endedAt);
      return endMs !== null && endMs >= startMs ? (endMs - startMs) / 1000 : null;
    })
    .filter((v) => v !== null);
  totals.medianBuildSec = median(buildDurations);

  const routeLog = readJsonl(path.join(root, ".studio", "route-log.jsonl"));
  const llmLog = readJsonl(path.join(root, ".agents", "state", "llm-usage.jsonl"));

  const routeRows = [];
  for (const r of routeLog) {
    const ms = toMs(r.at);
    if (ms === null || ms < fromMs) continue;
    routeRows.push({ row: r, ms });
  }
  const route = { total: routeRows.length, llm: 0, rules: 0 };
  for (const { row } of routeRows) {
    if (row.source === "rules") route.rules++;
    else if (row.source === "llm") route.llm++;
  }

  const llmRows = [];
  for (const r of llmLog) {
    const ms = toMs(r.at);
    if (ms === null || ms < fromMs) continue;
    llmRows.push(r);
  }
  const byModel = {};
  let empty = 0;
  let ok = 0;
  for (const r of llmRows) {
    const model = String(r.model ?? "không rõ");
    byModel[model] = (byModel[model] || 0) + 1;
    if (r.empty === true) empty++;
    if (r.ok === true) ok++;
  }
  const llm = {
    calls: llmRows.length,
    byModel,
    emptyRate: ratio(empty, llmRows.length),
    okRate: ratio(ok, llmRows.length),
  };

  const kitMap = new Map();
  for (const { job } of windowJobs) {
    if (job.action !== "auto-build") continue;
    const kit = kitOf(job) ?? "không rõ";
    const k = kitMap.get(kit) || { kit, builds: 0, failed: 0 };
    k.builds++;
    if (job.state === "failed") k.failed++;
    kitMap.set(kit, k);
  }
  const kits = [...kitMap.values()].sort((a, b) => b.builds - a.builds || a.kit.localeCompare(b.kit));

  const alerts = [];

  for (const { row, ms } of routeRows) {
    if (row.source !== "rules") continue;
    alerts.push({
      kind: "route-rules-fallback",
      at: new Date(ms).toISOString(),
      projectId: null,
      message: `Chọn kit bằng bộ từ khoá: "${short(row.prompt, 80)}" → ${row.kit ?? "?"}`,
    });
  }

  for (const { job } of windowJobs) {
    if (job.action !== "auto-build" || job.state !== "done") continue;
    if (lastVerdict(path.join(jobsDir, `${job.id}.log`)) !== "fail") continue;
    alerts.push({
      kind: "review-fail-delivered",
      at: toIso(job.endedAt) || toIso(job.startedAt) || new Date(now).toISOString(),
      projectId: job.projectId ?? null,
      message: `Duyệt AI fail nhưng job đã giao: ${job.projectId ?? job.id}`,
    });
  }

  const quickstarts = windowJobs.filter(({ job }) => job.action === "quickstart" && clientOf(job) && promptOf(job) != null);
  const seenPair = new Set();
  for (let i = 0; i < quickstarts.length; i++) {
    for (let k = i + 1; k < quickstarts.length; k++) {
      const a = quickstarts[i];
      const b = quickstarts[k];
      if (a.clientId !== b.clientId) continue;
      if (norm(a.prompt) !== norm(b.prompt)) continue;
      const gap = Math.abs(a.startMs - b.startMs);
      if (gap > DUPLICATE_WINDOW_MS) continue;
      const later = a.startMs >= b.startMs ? a : b;
      const earlier = later === a ? b : a;
      if (seenPair.has(later.job.id)) continue;
      seenPair.add(later.job.id);
      alerts.push({
        kind: "duplicate-submit",
        at: new Date(later.startMs).toISOString(),
        projectId: later.job.projectId ?? null,
        message: `Gửi trùng cách ${Math.round(gap / 1000)}s: "${short(later.prompt, 70)}" (dự án ${earlier.job.projectId ?? "?"})`,
      });
    }
  }

  for (const j of rawJobs) {
    if (j.state !== "running" && j.state !== "queued") continue;
    const startMs = toMs(j.startedAt);
    if (startMs === null) continue;
    const elapsed = now - startMs;
    if (elapsed <= LONG_JOB_MS) continue;
    alerts.push({
      kind: "long-job",
      at: new Date(startMs).toISOString(),
      projectId: j.projectId ?? null,
      message: `Job ${j.action ?? "?"} chạy ${Math.round(elapsed / 60000)} phút: ${j.projectId ?? j.id}`,
    });
  }

  const diskFree = freeGB(root);
  if (diskFree !== null && diskFree < DISK_LOW_GB) {
    alerts.push({
      kind: "disk-low",
      at: new Date(now).toISOString(),
      projectId: null,
      message: `Ổ còn ${String(diskFree).replace(".", ",")} GB (dưới ${DISK_LOW_GB} GB)`,
    });
  }

  alerts.sort((a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0));

  return {
    generatedAt: new Date(now).toISOString(),
    window: {
      from: new Date(fromMs).toISOString(),
      to: new Date(now).toISOString(),
      days: span,
    },
    totals,
    jobs,
    alerts,
    route,
    llm,
    kits,
    queue,
    disk: { freeGB: diskFree },
  };
}
