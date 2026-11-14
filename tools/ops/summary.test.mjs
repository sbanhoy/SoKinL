// summary.test.mjs — kiểm buildSummary trên dữ liệu giả (node --test tools/ops/).
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildSummary } from "./summary.mjs";

const now = Date.now();
const iso = (ago) => new Date(now - ago).toISOString();
const XSS = '<img src=x onerror=alert(1)> hesman';

function fixture() {
  const root = mkdtempSync(path.join(os.tmpdir(), "ops-test-"));
  const jd = path.join(root, ".studio", "jobs");
  mkdirSync(jd, { recursive: true });
  mkdirSync(path.join(root, ".agents", "state"), { recursive: true });
  const job = (id, o) => writeFileSync(path.join(jd, id + ".json"), JSON.stringify({ id, steps: [], error: null, ...o }));

  job("q1", {
    projectId: "p1", action: "quickstart", state: "done",
    startedAt: iso(3600e3), endedAt: iso(3590e3),
    meta: { intake: { prompt: XSS, kit: "tech", clientId: "c1" }, kitId: "tech" },
  });
  job("b1", {
    projectId: "p1", action: "auto-build", state: "done",
    startedAt: iso(3500e3), endedAt: iso(2900e3),
    meta: { clientId: "c1", kit: "tech" },
  });
  writeFileSync(path.join(jd, "b1.log"), "AI review\nverdict: pass\nverdict: fail — facts.md rỗng\n");
  job("q2", {
    projectId: "p2", action: "quickstart", state: "done",
    startedAt: iso(3591e3), endedAt: iso(3580e3),
    meta: { intake: { prompt: "  " + XSS.toUpperCase() + " ", kit: "tech", clientId: "c1" }, kitId: "tech" },
  });
  job("b2", {
    projectId: "p2", action: "auto-build", state: "failed",
    startedAt: iso(1800e3), endedAt: iso(1700e3), error: "boom",
    meta: { clientId: "c2", kit: "comic" },
  });
  job("b3", {
    projectId: "p3", action: "auto-build", state: "running",
    startedAt: iso(30 * 60e3), meta: { clientId: "c3", kit: "option-compare" },
  });
  job("old", {
    projectId: "p4", action: "auto-build", state: "done",
    startedAt: iso(3 * 86400e3), endedAt: iso(3 * 86400e3 - 600e3), meta: { kit: "farm" },
  });

  writeFileSync(path.join(root, ".studio", "route-log.jsonl"), [
    { at: iso(3600e3), clientId: "c1", prompt: "làm video về hesman", kit: "comic", source: "llm", ms: 2100 },
    { at: iso(1800e3), clientId: "c2", prompt: "con mèo", kit: "tech", source: "rules", ms: 20000 },
    "",
  ].map((x) => JSON.stringify(x)).join("\n"));
  writeFileSync(path.join(root, ".agents", "state", "llm-usage.jsonl"), [
    { at: iso(100e3), caller: "route-llm", model: "deepseek/deepseek-v4.1-flash", ok: true, empty: false },
    { at: iso(90e3), caller: "review-llm", model: "deepseek/deepseek-v4.1-flash", ok: true, empty: false },
    { at: iso(80e3), caller: "review-llm", model: "deepseek/deepseek-v4.1-flash", ok: false, empty: true },
    "",
  ].map((x) => JSON.stringify(x)).join("\n"));
  return root;
}

test("tổng hợp 24 giờ: đếm, câu gõ, verdict, cảnh báo", async () => {
  const root = fixture();
  const s = await buildSummary({ dataRoot: root, days: 1, now, queue: null });

  assert.deepEqual(
    { jobs: s.totals.jobs, done: s.totals.done, failed: s.totals.failed, running: s.totals.running },
    { jobs: 5, done: 3, failed: 1, running: 1 },
  );
  assert.equal(s.window.days, 1);
  assert.equal(s.jobs.length, 5);

  const b1 = s.jobs.find((j) => j.id === "b1");
  assert.equal(b1.prompt, XSS, "auto-build mượn câu của quickstart cùng projectId");
  assert.equal(b1.reviewVerdict, "fail", "lần khớp CUỐI của verdict là fail");

  assert.ok(s.jobs.every((j) => j.action !== "quickstart" || j.prompt !== null));

  for (let i = 1; i < s.jobs.length; i++) {
    assert.ok(Date.parse(s.jobs[i - 1].startedAt) >= Date.parse(s.jobs[i].startedAt));
  }

  const kinds = new Set(s.alerts.map((a) => a.kind));
  for (const k of ["route-rules-fallback", "review-fail-delivered", "duplicate-submit", "long-job"]) {
    assert.ok(kinds.has(k), `thiếu cảnh báo ${k}`);
  }
  assert.equal(typeof s.disk.freeGB, "number");

  assert.deepEqual(s.route, { total: 2, llm: 1, rules: 1 });
  assert.equal(s.llm.calls, 3);
  assert.equal(s.llm.byModel["deepseek/deepseek-v4.1-flash"], 3);
  assert.ok(Math.abs(s.llm.emptyRate - 1 / 3) < 0.001);
  assert.ok(Math.abs(s.llm.okRate - 2 / 3) < 0.001);

  const comic = s.kits.find((k) => k.kit === "comic");
  assert.deepEqual(comic, { kit: "comic", builds: 1, failed: 1 });
  assert.equal(s.totals.medianBuildSec, 350);
});

test("cửa sổ 7 ngày gồm job cũ, cửa sổ 1 ngày không", async () => {
  const root = fixture();
  const s7 = await buildSummary({ dataRoot: root, days: 7, now, queue: null });
  assert.equal(s7.totals.jobs, 6);
  const s1 = await buildSummary({ dataRoot: root, days: 1, now, queue: null });
  assert.equal(s1.jobs.some((j) => j.id === "old"), false);
});

test("thư mục rỗng: không sập, trả số 0", async () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "ops-test-empty-"));
  const s = await buildSummary({ dataRoot: root, days: 1, now, queue: null });
  assert.equal(s.totals.jobs, 0);
  assert.deepEqual(s.jobs, []);
  assert.deepEqual(s.alerts, []);
  assert.deepEqual(s.route, { total: 0, llm: 0, rules: 0 });
  assert.equal(s.llm.calls, 0);
  assert.equal(s.llm.emptyRate, 0);
  assert.deepEqual(s.kits, []);
  assert.equal(s.queue, null);
  assert.equal(s.totals.medianBuildSec, null);
});

test("queue được truyền nguyên vẹn", async () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "ops-test-q-"));
  const queue = { heavy: { running: [1], queued: [] }, light: { running: [], queued: [] }, freememMB: 2048 };
  const s = await buildSummary({ dataRoot: root, days: 1, now, queue });
  assert.deepEqual(s.queue, queue);
});
