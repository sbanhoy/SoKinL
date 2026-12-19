// Runner QC-1000: chạy 1000 tiêu chí, chấm điểm, ghi biên bản §IV vào QC.md.
// Không tự bật/tắt studio, không tự đổi cấu hình máy. Chỉ đọc trạng thái và chấm.
import path from "node:path";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { allCriteria, validateContract, CONTRACT, GROUPS, REPO_ROOT } from "./qc-criteria.mjs";
import { createProbeContext, runProbe } from "./qc-probes.mjs";
import { scoreRun, THRESHOLD, NA_CAP } from "./qc-score.mjs";
import { readSignoff, writeSignoff, writeDoc, QC_MD_PATH } from "./qc-gen-doc.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_TMP = path.join(REPO_ROOT, "tmp", "qc-1000");
const DEFAULT_JSON = path.join(DEFAULT_TMP, "run.json");

export const EXIT = { DAT: 0, KHONG_DAT: 1, KHONG_HOP_LE: 2, HA_TANG: 3 };

export function parseArgs(argv = []) {
  const out = {
    group: null,
    prio: null,
    json: DEFAULT_JSON,
    signoff: false,
    slow: false,
    list: false,
    help: false,
    concurrency: 8,
    baseUrl: "http://127.0.0.1:4317",
    timeoutMs: 120_000,
    quiet: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const next = () => {
      const v = argv[i + 1];
      if (v === undefined) throw new Error(`thiếu giá trị cho ${a}`);
      i += 1;
      return v;
    };
    if (a === "--group") {
      const g = String(next()).toUpperCase();
      if (!GROUPS.includes(g)) throw new Error(`--group chỉ nhận ${GROUPS.join(",")}`);
      out.group = g;
    } else if (a === "--prio") {
      const p = String(next()).toUpperCase();
      if (!["P0", "P1", "P2"].includes(p)) throw new Error("--prio chỉ nhận P0, P1, P2");
      out.prio = p;
    } else if (a === "--json") out.json = next();
    else if (a === "--signoff") out.signoff = true;
    else if (a === "--slow") out.slow = true;
    else if (a === "--list") out.list = true;
    else if (a === "--quiet") out.quiet = true;
    else if (a === "--help" || a === "-h") out.help = true;
    else if (a === "--concurrency") {
      const n = Number(next());
      if (!Number.isInteger(n) || n < 1 || n > 64) throw new Error("--concurrency phải là số nguyên 1..64");
      out.concurrency = n;
    } else if (a === "--base-url") out.baseUrl = next();
    else if (a === "--timeout") out.timeoutMs = Number(next()) || 120_000;
    else throw new Error(`tham số lạ: ${a}`);
  }
  return out;
}

// Cache đo nặng (contrast/pixel) chỉ dùng khi còn tươi. Quá hạn thì TỪ CHỐI, không im lặng dùng.
export function readCachedMeasurement(cached, { maxAgeHours = 24 } = {}) {
  if (!cached || typeof cached !== "object") {
    return { ok: false, ageHours: null, reason: "không có dữ liệu cache" };
  }
  const at = cached.generatedAt || cached.at || null;
  const t = at ? Date.parse(at) : NaN;
  if (!Number.isFinite(t)) return { ok: false, ageHours: null, reason: "cache thiếu generatedAt hợp lệ" };
  const ageHours = (Date.now() - t) / 3_600_000;
  if (ageHours > maxAgeHours) {
    return { ok: false, ageHours: Math.round(ageHours * 10) / 10, reason: `cache cũ ${ageHours.toFixed(1)}h > ${maxAgeHours}h` };
  }
  return { ok: true, ageHours: Math.round(ageHours * 10) / 10, reason: "cache còn tươi", generatedAt: at };
}

// Chỉ dọn project do chính bộ QC sinh ra. Cấm đụng project thật.
export function cleanupQcProjects(dirs = [], prefix = "qc1000-") {
  const list = Array.isArray(dirs) ? dirs.map(String) : [];
  return {
    toRemove: list.filter((d) => d.startsWith(prefix)),
    kept: list.filter((d) => !d.startsWith(prefix)),
  };
}

export function decideExit(score, extra = {}) {
  if (extra.infraDown === true) return EXIT.HA_TANG;
  if (score?.naCapExceeded === true) return EXIT.KHONG_HOP_LE;
  return score?.exitCode ?? EXIT.KHONG_DAT;
}

function listWorkspaceDirs() {
  try {
    return fs.readdirSync(REPO_ROOT, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  } catch {
    return [];
  }
}

async function removeQcProjects({ dryRun = false } = {}) {
  const removed = [];
  const roots = [REPO_ROOT, path.join(REPO_ROOT, "kits"), path.join(REPO_ROOT, "work", "studio")];
  for (const rootDir of roots) {
    let names = [];
    try {
      names = fs.readdirSync(rootDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
    } catch {
      continue;
    }
    const { toRemove } = cleanupQcProjects(names);
    for (const name of toRemove) {
      const full = path.join(rootDir, name);
      if (!full.startsWith(rootDir + path.sep)) continue;
      if (dryRun) {
        removed.push(name);
        continue;
      }
      try {
        fs.rmSync(full, { recursive: true, force: true });
        removed.push(name);
      } catch {
        /* để lại, không làm sập runner */
      }
    }
  }
  // Xoá thư mục là chưa đủ: sổ ephemeral.json vẫn giữ id qc1000-* trỏ tới thư mục đã mất.
  // Dùng chính hàm của sản phẩm để ghi sổ, KHÔNG tự JSON.stringify đè (đã gây một lần
  // "Unexpected end of JSON input" khi tranh ghi với server).
  if (!dryRun) {
    try {
      const mod = await vaultModulePromise;
      if (typeof mod?.purgeProjectFromServerDisk === "function") {
        const toPurge = new Set(removed);
        try {
          const stateFile = path.join(REPO_ROOT, "sokinl-ai", "data", "ephemeral.json");
          if (fs.existsSync(stateFile)) {
            const raw = JSON.parse(fs.readFileSync(stateFile, "utf8"));
            for (const p of raw?.projects || []) {
              const pid = String(p?.projectId || "");
              if (pid.startsWith("qc1000-") && p?.projectDir && !fs.existsSync(p.projectDir)) {
                toPurge.add(pid);
              }
            }
          }
        } catch {
          /* bỏ qua nếu sổ đang bận */
        }
        for (const name of toPurge) {
          try {
            mod.purgeProjectFromServerDisk(name, REPO_ROOT);
          } catch {
            /* sổ đang bận ghi thì bỏ qua, không chặn kết quả chấm */
          }
        }
      }
    } catch {
      /* bỏ qua */
    }
  }
  return removed;
}

const vaultModulePromise = import(path.join(HERE, "ephemeral-vault.mjs")).catch(() => null);

async function healthOk(baseUrl, timeoutMs = 5000) {
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeoutMs);
    const res = await fetch(`${baseUrl}/health`, { signal: ctl.signal });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

async function pool(items, limit, worker) {
  const results = new Array(items.length);
  let idx = 0;
  const runners = Array.from({ length: Math.min(limit, items.length || 1) }, async () => {
    for (;;) {
      const mine = idx;
      idx += 1;
      if (mine >= items.length) return;
      results[mine] = await worker(items[mine], mine);
    }
  });
  await Promise.all(runners);
  return results;
}

function gitHead() {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: REPO_ROOT, encoding: "utf8" }).trim();
  } catch {
    return "?";
  }
}

function printSummary(report, { quiet }) {
  const lines = [];
  lines.push("");
  lines.push("NHÓM  PASS  FAIL   N/A  ĐIỂM-NHÓM");
  for (const g of report.groups) {
    lines.push(`${g.group.padEnd(5)} ${String(g.pass).padStart(4)} ${String(g.fail).padStart(5)} ${String(g.na).padStart(5)}   ${g.pass}/${g.total}`);
  }
  lines.push("");
  lines.push(`Tổng: ${report.pass} PASS · ${report.fail} FAIL · ${report.na} N/A (đã duyệt ${report.naApproved}) trên ${report.total}`);
  lines.push(`Điểm: ${report.score}/1000 · P0 fail: ${report.p0Fail} · ngưỡng ${THRESHOLD} · trần N/A ${NA_CAP}`);
  lines.push(`KẾT LUẬN: ${report.verdict}`);
  if (!quiet && report.failIds.length) {
    lines.push("");
    lines.push("Tiêu chí FAIL (tối đa 40 dòng đầu):");
    for (const f of report.failIds.slice(0, 40)) {
      lines.push(`  ${f.id} ${f.prio} ${String(f.title).slice(0, 90)}`);
    }
    if (report.failIds.length > 40) lines.push(`  … và ${report.failIds.length - 40} dòng nữa`);
  }
  console.log(lines.join("\n"));
}

export async function run({ argv = [], cwd = process.cwd() } = {}) {
  const opts = parseArgs(argv);
  if (opts.help) {
    console.log(
      [
        "node app/tools/qc-runner-1000.mjs [tuỳ chọn]",
        "",
        "  --group A|B|C|D|E|F|G|H  chỉ chạy một nhóm",
        "  --prio P0|P1|P2          chỉ chạy một mức ưu tiên",
        "  --json <tệp>             ghi kết quả đầy đủ (mặc định tmp/qc-1000/run.json)",
        "  --signoff                ghi biên bản §IV vào QC.md (chỉ lệnh này mới ghi)",
        "  --slow                   bật probe nặng (contrast/pixel đo tươi)",
        "  --concurrency <1..64>    số probe chạy song song (mặc định 8)",
        "  --list                   liệt kê tiêu chí rồi thoát",
        "  --base-url <url>         studio base url (mặc định http://127.0.0.1:4317)",
        "  --timeout <ms>           timeout mỗi probe (mặc định 120000)",
        "",
        `Exit: 0 ĐẠT · 1 KHÔNG ĐẠT · 2 KHÔNG HỢP LỆ · 3 lỗi hạ tầng`,
      ].join("\n"),
    );
    return { exitCode: 0 };
  }

  const all = allCriteria();
  const contract = validateContract(all);
  if (!contract.ok) {
    console.error("Hợp đồng QC-1000 không đạt, dừng trước khi chấm:");
    for (const e of contract.errors.slice(0, 20)) console.error("  " + e);
    return { exitCode: EXIT.KHONG_HOP_LE, contract };
  }

  const criteria = all.filter((c) => (!opts.group || c.group === opts.group) && (!opts.prio || c.prio === opts.prio));

  if (opts.list) {
    for (const c of criteria) console.log(`${c.id} ${c.group} ${c.prio} ${c.probe.kind} ${c.title}`);
    console.log(`\n${criteria.length} tiêu chí (hợp đồng ${CONTRACT.total})`);
    return { exitCode: 0 };
  }

  fs.mkdirSync(DEFAULT_TMP, { recursive: true });
  const ctx = createProbeContext({
    baseUrl: opts.baseUrl,
    workspace: REPO_ROOT,
    tmpDir: DEFAULT_TMP,
    slow: opts.slow,
    timeoutMs: opts.timeoutMs,
  });

  // Studio tắt mà có tiêu chí HTTP P0 thì đây là lỗi hạ tầng, không phải SKIP và không phải PASS.
  const httpP0 = criteria.filter((c) => c.probe.kind === "http" && c.prio === "P0");
  let infraDown = false;
  if (httpP0.length > 0) {
    const alive = await healthOk(opts.baseUrl);
    if (!alive) {
      infraDown = true;
      console.error(`Studio không trả lời ở ${opts.baseUrl}/health. Có ${httpP0.length} tiêu chí P0 cần HTTP.`);
      console.error("Đây là lỗi hạ tầng (exit 3), không phải PASS và không phải SKIP.");
    }
  }

  // Dọn rác qc1000-* TRƯỚC khi chấm: rác của lần chạy trước sẽ làm tiêu chí
  // "gốc workspace sạch qc1000-" của nhóm A đỏ oan (bẫy thật 2026-11-08).
  const preflightRemoved = await removeQcProjects();
  if (preflightRemoved.length && !opts.quiet) {
    console.log(`Dọn rác qc1000-* trước khi chấm: ${preflightRemoved.length} thư mục`);
  }

  const startedAt = new Date().toISOString();
  const emptyCtx = { ...ctx, workspace: ctx.workspace };

  // Browser probe mở Chrome thật: chạy song song nhiều luồng sẽ làm Chrome dùng chung
  // bị "detached Frame". Ép tuần tự bằng một khoá, các probe khác vẫn song song bình thường.
  let browserLock = Promise.resolve();
  const withBrowserLock = async (fn) => {
    const prev = browserLock;
    let release;
    browserLock = new Promise((r) => {
      release = r;
    });
    await prev;
    try {
      return await fn();
    } finally {
      release();
    }
  };
  const isBrowserProbe = (criterion) =>
    String(criterion.ref || "").includes("qc-browser-probe") ||
    String(criterion.probe?.module || "").includes("qc-browser-probe") ||
    String(criterion.probe?.args?.join?.(" ") || "").includes("qc-browser-probe");

  const results = await pool(criteria, opts.concurrency, async (criterion) => {
    if (infraDown && criterion.probe.kind === "http") {
      return { id: criterion.id, ok: false, skipped: false, evidence: "studio tắt, không đo được HTTP", ms: 0, error: "infra-down" };
    }
    const exec = async () => {
      try {
        return await runProbe(criterion, emptyCtx);
      } catch (err) {
        return { id: criterion.id, ok: false, skipped: false, evidence: `runner bắt lỗi: ${err.message}`, ms: 0, error: err.message };
      }
    };
    return isBrowserProbe(criterion) ? withBrowserLock(exec) : exec();
  });

  const signoff = readSignoff();
  const score = scoreRun(results, criteria, signoff);

  const groups = GROUPS.filter((g) => criteria.some((c) => c.group === g)).map((g) => {
    const inGroup = criteria.filter((c) => c.group === g);
    const byId = new Map(results.map((r) => [r.id, r]));
    let pass = 0;
    let fail = 0;
    let na = 0;
    for (const c of inGroup) {
      const r = byId.get(c.id);
      if (r?.skipped) na += 1;
      else if (r?.ok) pass += 1;
      else fail += 1;
    }
    return { group: g, total: inGroup.length, pass, fail, na };
  });

  const byId = new Map(results.map((r) => [r.id, r]));
  const failIds = criteria
    .filter((c) => {
      const r = byId.get(c.id);
      return !r?.ok && !r?.skipped;
    })
    .map((c) => ({
      id: c.id,
      prio: c.prio,
      title: c.title,
      ref: c.ref,
      evidence: byId.get(c.id)?.evidence || "",
    }));

  const report = {
    at: startedAt,
    finishedAt: new Date().toISOString(),
    slow: opts.slow,
    baseUrl: opts.baseUrl,
    commit: gitHead(),
    total: score.total,
    pass: score.pass,
    fail: score.fail,
    na: score.na,
    naApproved: score.naApproved,
    naUnapproved: score.naUnapproved,
    naCapExceeded: score.naCapExceeded,
    score: score.score,
    p0Fail: score.p0Fail,
    verdict: infraDown ? "KHÔNG ĐẠT (lỗi hạ tầng)" : score.verdict,
    groups,
    failIds,
    results,
  };

  const jsonPath = path.resolve(cwd, opts.json);
  fs.mkdirSync(path.dirname(jsonPath), { recursive: true });
  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2), "utf8");

  if (!opts.quiet) printSummary(report, { quiet: opts.quiet });
  console.log(`\nKết quả đầy đủ: ${path.relative(REPO_ROOT, jsonPath)}`);

  if (opts.signoff) {
    // --group/--prio KHÔNG được ghi biên bản: biên bản chỉ có nghĩa khi chấm đủ 1000.
    if (opts.group || opts.prio) {
      console.error("Từ chối ghi biên bản: --signoff chỉ chạy khi chấm đủ 1000 tiêu chí (bỏ --group/--prio).");
      return { exitCode: EXIT.KHONG_HOP_LE, report };
    }
    const next = {
      p0ApprovedNa: signoff.p0ApprovedNa,
      lastRun: {
        at: report.at,
        slow: report.slow,
        commit: report.commit,
        score: report.score,
        pass: report.pass,
        fail: report.fail,
        na: report.na,
        naApproved: report.naApproved,
        p0Fail: report.p0Fail,
        verdict: report.verdict,
        groups: report.groups,
        failIds: report.failIds,
      },
      history: [...(signoff.history || []).slice(-19), { at: report.at, score: report.score, p0Fail: report.p0Fail, verdict: report.verdict }],
    };
    writeSignoff(next);
    const { outPath } = writeDoc({ signoff: next });
    console.log(`Đã ghi biên bản §IV vào ${path.relative(REPO_ROOT, outPath)}`);
  }

  const removed = await removeQcProjects();
  if (removed.length) console.log(`Đã dọn project rác: ${removed.join(", ")}`);

  return { exitCode: decideExit(score, { infraDown }), report };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  run({ argv: process.argv.slice(2) })
    .then(({ exitCode }) => process.exit(exitCode ?? 1))
    .catch((err) => {
      console.error("Runner lỗi:", err.message);
      process.exit(EXIT.HA_TANG);
    });
}
