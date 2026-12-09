#!/usr/bin/env node
// check-ops.mjs — Bộ kiểm của Claude cho trang Vận hành tools/ops/** (DSH KHÔNG được sửa file này).
//   node tools/studio-ci/checks/check-ops.mjs
import { spawn, execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, readdirSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const OPS = path.join(WS, "tools/ops");
const DS = "deepseek/deepseek-v4.1-flash";
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
const end = () => {
  console.log(`check-ops: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
  process.exit(fail ? 1 : 0);
};
for (const f of ["summary.mjs", "ops-server.mjs", "brief.mjs", "web/index.html"]) {
  if (!existsSync(path.join(OPS, f))) {
    rec(`co tools/ops/${f}`, false);
    end();
  }
}

// ---------- tĩnh: chỉ đọc, không LLM, không innerHTML ----------
const mjs = readdirSync(OPS).filter((f) => f.endsWith(".mjs") && !f.endsWith(".test.mjs"));
const writes = [];
for (const f of mjs) {
  const s = readFileSync(path.join(OPS, f), "utf8");
  if (/\b(writeFile|writeFileSync|appendFile|appendFileSync|unlink|unlinkSync|rmSync|rmdir|mkdirSync|renameSync|copyFileSync|createWriteStream)\b/.test(s)) writes.push(f);
  if (/chat\/completions|commandcode\.ai/.test(s)) writes.push(f + "(goi LLM)");
}
rec("tinh: tools/ops chi doc (khong ghi file, khong goi LLM)", writes.length === 0, writes.join(", "));
const html = readFileSync(path.join(OPS, "web/index.html"), "utf8");
rec("tinh: trang khong dung innerHTML/outerHTML/insertAdjacentHTML/document.write", !/innerHTML|outerHTML|insertAdjacentHTML|document\.write/.test(html));
rec("tinh: trang khong tai script/css tu ngoai", !/<script[^>]+src=["']https?:|<link[^>]+href=["']https?:/i.test(html));

// ---------- dữ liệu giả ----------
const now = Date.now();
const iso = (msAgo) => new Date(now - msAgo).toISOString();
const root = tmpDir("ops-fixture-");
const jd = path.join(root, ".studio/jobs");
mkdirSync(jd, { recursive: true });
mkdirSync(path.join(root, ".agents/state"), { recursive: true });
const XSS = '<img src=x onerror=alert(1)> hesman';
const job = (id, o) => writeFileSync(path.join(jd, `${id}.json`), JSON.stringify({ id, steps: [], error: null, ...o }));
job("00000000-0000-0000-0000-000000000001", { projectId: "p-hesman", action: "quickstart", state: "done", startedAt: iso(3600e3), endedAt: iso(3590e3), meta: { intake: { prompt: XSS, kit: "tech", clientId: "c1" }, kitId: "tech", route: { reason: "Chọn kit thủ công: Tech brief" } } });
job("00000000-0000-0000-0000-000000000002", { projectId: "p-hesman", action: "auto-build", state: "done", startedAt: iso(3500e3), endedAt: iso(2900e3), meta: { clientId: "c1", kit: "tech" } });
writeFileSync(path.join(jd, "00000000-0000-0000-0000-000000000002.log"), "▶ AI review gate A\nverdict: fail — facts.md rỗng\n✖ gate A fail — không stamp\n");
job("00000000-0000-0000-0000-000000000003", { projectId: "p-hesman-2", action: "quickstart", state: "done", startedAt: iso(3591e3), endedAt: iso(3580e3), meta: { intake: { prompt: "  " + XSS.toUpperCase() + " ", kit: "tech", clientId: "c1" }, kitId: "tech" } });
job("00000000-0000-0000-0000-000000000004", { projectId: "p-meo", action: "auto-build", state: "failed", error: "boom", startedAt: iso(1800e3), endedAt: iso(1700e3), meta: { clientId: "c2", kit: "comic" } });
job("00000000-0000-0000-0000-000000000005", { projectId: "p-lau", action: "auto-build", state: "running", startedAt: iso(30 * 60e3), meta: { clientId: "c3", kit: "option-compare" } });
job("00000000-0000-0000-0000-000000000006", { projectId: "p-cu", action: "auto-build", state: "done", startedAt: iso(3 * 86400e3), endedAt: iso(3 * 86400e3 - 600e3), meta: { kit: "farm" } });
writeFileSync(path.join(root, ".studio/route-log.jsonl"), [
  { at: iso(3600e3), clientId: "c1", prompt: "làm video về hesman", kit: "comic", source: "llm", ms: 2100 },
  { at: iso(1800e3), clientId: "c2", prompt: "con mèo", kit: "tech", source: "rules", ms: 20000 },
].map((x) => JSON.stringify(x)).join("\n") + "\n");
writeFileSync(path.join(root, ".agents/state/llm-usage.jsonl"), [
  { at: iso(100e3), caller: "route-llm", model: DS, ok: true, status: 200, ms: 2000, attempts: 1, empty: false },
  { at: iso(90e3), caller: "review-llm", model: DS, ok: true, status: 200, ms: 20000, attempts: 1, empty: false },
  { at: iso(80e3), caller: "review-llm", model: DS, ok: false, status: 200, ms: 9000, attempts: 3, empty: true },
].map((x) => JSON.stringify(x)).join("\n") + "\n");

// ---------- buildSummary trên dữ liệu giả ----------
const { buildSummary } = await import(pathToFileURL(path.join(OPS, "summary.mjs")).href);
const s1 = await buildSummary({ dataRoot: root, days: 1, now, queue: null });
const t = s1?.totals || {};
rec("tong 24h: 5 job, 3 done, 1 failed, 1 running", t.jobs === 5 && t.done === 3 && t.failed === 1 && t.running === 1, JSON.stringify(t));
const s7 = await buildSummary({ dataRoot: root, days: 7, now, queue: null });
rec("tong 7 ngay: 6 job", s7?.totals?.jobs === 6, String(s7?.totals?.jobs));
const jobs = Array.isArray(s1.jobs) ? s1.jobs : [];
const ab = jobs.find((j) => j.id?.endsWith("0002"));
rec("job auto-build lay duoc cau nguoi dung go tu job quickstart cung project", ab?.prompt === XSS, JSON.stringify(ab?.prompt));
rec("job auto-build co reviewVerdict=fail tu .log", ab?.reviewVerdict === "fail", String(ab?.reviewVerdict));
rec("jobs xep moi nhat truoc", jobs.length >= 2 && Date.parse(jobs[0].startedAt) >= Date.parse(jobs[jobs.length - 1].startedAt));
const kinds = new Set((s1.alerts || []).map((a) => a.kind));
for (const k of ["route-rules-fallback", "review-fail-delivered", "duplicate-submit", "long-job"]) rec(`canh bao ${k}`, kinds.has(k), [...kinds].join(","));
rec("route: 2 lan, 1 llm, 1 rules", s1.route?.total === 2 && s1.route?.llm === 1 && s1.route?.rules === 1, JSON.stringify(s1.route));
rec("llm: 3 lan goi, 100% DS, ti le rong 1/3", s1.llm?.calls === 3 && s1.llm?.byModel?.[DS] === 3 && Math.abs((s1.llm?.emptyRate ?? -1) - 1 / 3) < 0.01, JSON.stringify(s1.llm));
const kc = (s1.kits || []).find((k) => k.kit === "comic");
rec("kits: comic 1 build 1 failed", kc?.builds === 1 && kc?.failed === 1, JSON.stringify(kc));

// ---------- đối chiếu dữ liệu THẬT 7 ngày ----------
const real = await buildSummary({ dataRoot: WS, days: 7, now, queue: null });
let cnt = 0;
for (const f of readdirSync(path.join(WS, ".studio/jobs")).filter((f) => f.endsWith(".json"))) {
  try {
    const j = JSON.parse(readFileSync(path.join(WS, ".studio/jobs", f), "utf8"));
    if (Date.parse(j.startedAt) >= now - 7 * 86400e3) cnt++;
  } catch {}
}
rec("du lieu that 7 ngay: so job khop dem doc lap", real?.totals?.jobs === cnt, `ops ${real?.totals?.jobs} · dem ${cnt}`);
const rawReal = JSON.stringify(real);
rec("du lieu that: khong lo chuoi giong khoa", !/Bearer\s+[A-Za-z0-9]{12,}|sk-[A-Za-z0-9]{16,}|CMD_API_KEY|FOSTA_KEY/.test(rawReal));

// ---------- máy chủ: cổng thử 4321, mặc định nghe ở đâu ----------
const port = 4321;
const child = spawn(process.execPath, [path.join(OPS, "ops-server.mjs")], { env: { ...process.env, OPS_PORT: String(port), OPS_DATA_ROOT: root }, stdio: ["ignore", "pipe", "pipe"] });
let up = false;
for (let i = 0; i < 30 && !up; i++) {
  await new Promise((r) => setTimeout(r, 200));
  try {
    up = (await fetch(`http://127.0.0.1:${port}/api/summary?days=1`)).ok;
  } catch {}
}
rec("ops-server chay tren 127.0.0.1", up);
if (up) {
  let lsof = "";
  try {
    lsof = execFileSync("/usr/sbin/lsof", ["-nP", `-iTCP:${port}`, "-sTCP:LISTEN"], { encoding: "utf8" });
  } catch {}
  const addrs = [...lsof.matchAll(/TCP (\S+):\d+ \(LISTEN\)/g)].map((m) => m[1]);
  const bad = addrs.filter((a) => a === "*" || a === "0.0.0.0" || a === "[::]" || a === "::");
  rec("khong nghe tren moi dia chi (*, 0.0.0.0, ::)", addrs.length > 0 && bad.length === 0, addrs.join(", "));
  rec("nghe them IP Tailscale 100.108.187.23", addrs.includes("100.108.187.23"), addrs.join(", "));
  const j = await (await fetch(`http://127.0.0.1:${port}/api/summary?days=1`)).json();
  rec("API /api/summary tra dung so tu du lieu gia", j?.totals?.jobs === 5);
  const h = await fetch(`http://127.0.0.1:${port}/`);
  const ht = await h.text();
  rec("GET / tra trang HTML", h.ok && /<html/i.test(ht) && /api\/summary/.test(ht));
  const p = await fetch(`http://127.0.0.1:${port}/api/summary`, { method: "POST" });
  rec("POST bi tu choi (chi doc)", p.status === 405 || p.status === 404, String(p.status));
  const nf = await fetch(`http://127.0.0.1:${port}/../../.agents/state/cmdcode.env`);
  rec("khong doc duoc file ngoai trang", nf.status === 404 || nf.status === 400, String(nf.status));
}
child.kill();

// ---------- bản tin ----------
const brief = execFileSync(process.execPath, [path.join(OPS, "brief.mjs"), "--days", "1"], { env: { ...process.env, OPS_DATA_ROOT: root }, encoding: "utf8" });
const bl = brief.trim().split("\n");
rec("brief.mjs <= 12 dong, co so job", bl.length >= 3 && bl.length <= 12 && /5/.test(brief), `${bl.length} dong`);
end();
