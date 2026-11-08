// Test tầng probe 6 kiểu. Mục tiêu: mọi kiểu probe phải trả object thống nhất,
// không bao giờ ném ra ngoài, evidence ngắn <= 300 ký tự, log đầy đủ ở tmpDir/logs.
import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, mkdir, writeFile, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { createProbeContext, runProbe, PROBE_KINDS } from "./qc-probes.mjs";

// workspace = process.cwd() vì test chạy từ thư mục sokinl-ai (xem lệnh trong brief).
// tmpDir tách riêng mỗi test để log không đè nhau.
const ctx = (extra = {}) =>
  createProbeContext({
    baseUrl: "http://127.0.0.1:1",
    workspace: process.cwd(),
    tmpDir: extra.tmpDir || "tmp/qc-1000",
    slow: extra.slow === true,
    timeoutMs: extra.timeoutMs || 5000,
  });

async function freshCtx(extra = {}) {
  const dir = await mkdtemp(path.join(tmpdir(), "qc-probe-test-"));
  return { ctx: ctx({ ...extra, tmpDir: dir }), dir };
}

test("PROBE_KINDS đúng 6 kiểu đã khoá", () => {
  assert.deepEqual(PROBE_KINDS, ["http", "cli", "file", "node", "test", "compose"]);
});

test("file probe: regex khớp đúng số lần thì PASS", async () => {
  const r = await runProbe(
    { id: "TC-9001", probe: { kind: "file", path: "sokinl-ai/package.json", match: "\"type\"\\s*:\\s*\"module\"", count: 1 } },
    ctx(),
  );
  assert.equal(r.ok, true);
  assert.equal(r.skipped, false);
  assert.ok(r.evidence.length <= 300);
  assert.equal(typeof r.ms, "number");
});

test("file probe: regex không khớp thì FAIL kèm evidence", async () => {
  const r = await runProbe(
    { id: "TC-9002", probe: { kind: "file", path: "sokinl-ai/package.json", match: "khong-bao-gio-co-chuoi-nay" } },
    ctx(),
  );
  assert.equal(r.ok, false);
  assert.match(r.evidence, /không khớp|not found|0 lượt/i);
});

test("file probe: file không tồn tại thì FAIL, không ném lỗi", async () => {
  const r = await runProbe({ id: "TC-9004", probe: { kind: "file", path: "khong/co/file/nay.txt" } }, ctx());
  assert.equal(r.ok, false);
  assert.equal(r.skipped, false);
  assert.match(r.evidence, /không tìm thấy|không mở được/i);
});

test("cli probe: exit code khác mong đợi thì FAIL", async () => {
  const r = await runProbe(
    { id: "TC-9003", probe: { kind: "cli", cmd: "node", args: ["-e", "process.exit(3)"], expectExit: 0 } },
    ctx(),
  );
  assert.equal(r.ok, false);
  assert.equal(r.error, undefined);
});

test("cli probe: dùng args array, không qua shell, stdoutMatch tính", async () => {
  const r = await runProbe(
    { id: "TC-9005", probe: { kind: "cli", cmd: "node", args: ["-e", "process.stdout.write('xin chao')"], stdoutMatch: "xin chao" } },
    ctx(),
  );
  assert.equal(r.ok, true);
  // Nếu bị ghép thành chuỗi shell thì dấu nháy trong -e sẽ vỡ và lệnh không in ra gì.
});

test("cli probe: timeout thì giết child, FAIL, có error", async () => {
  const r = await runProbe(
    { id: "TC-9006", probe: { kind: "cli", cmd: "node", args: ["-e", "setTimeout(() => {}, 60000)"] } },
    ctx({ timeoutMs: 300 }),
  );
  assert.equal(r.ok, false);
  assert.match(String(r.error), /timeout/i);
  assert.ok(r.ms < 5000);
});

test("cli probe: evidence cắt 300 ký tự, log giữ đủ output", async () => {
  const { ctx: c, dir } = await freshCtx();
  const r = await runProbe(
    { id: "TC-9007", probe: { kind: "cli", cmd: "node", args: ["-e", "process.stdout.write('x'.repeat(5000)); process.exit(1)"] } },
    c,
  );
  assert.equal(r.ok, false);
  assert.ok(r.evidence.length <= 300);
  const log = await readFile(path.join(dir, "logs", "TC-9007.log"), "utf8");
  assert.ok(log.length >= 5000);
});

test("http probe: status + pick + len khớp thì PASS", async () => {
  const server = createServer((req, res) => {
    if (req.url === "/health") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true, items: [1, 2, 3] }));
      return;
    }
    res.writeHead(404).end("no");
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const r = await runProbe(
      { id: "TC-9008", probe: { kind: "http", path: "/health", pick: "items", expect: { status: 200, len: 3 } } },
      createProbeContext({ baseUrl: base, workspace: process.cwd(), tmpDir: "tmp/qc-1000", slow: false, timeoutMs: 5000 }),
    );
    assert.equal(r.ok, true);
    const bad = await runProbe(
      { id: "TC-9009", probe: { kind: "http", path: "/nope", expect: { status: 200 } } },
      createProbeContext({ baseUrl: base, workspace: process.cwd(), tmpDir: "tmp/qc-1000", slow: false, timeoutMs: 5000 }),
    );
    assert.equal(bad.ok, false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("http probe: server chết thì FAIL, không ném lỗi", async () => {
  const r = await runProbe({ id: "TC-9010", probe: { kind: "http", path: "/health" } }, ctx({ timeoutMs: 2000 }));
  assert.equal(r.ok, false);
  assert.ok(r.evidence.length > 0);
});

test("node probe: gọi hàm trong module, tôn trọng { ok, skipped, evidence } trả về", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "qc-node-probe-"));
  const modPath = path.join(dir, "fixture.mjs");
  await writeFile(
    modPath,
    [
      "export function answer(n) { return n * 2; }",
      "export function checkOk() { return { ok: true, evidence: 'fixture ok' }; }",
      "export function checkSkip() { return { ok: false, skipped: true, evidence: 'không có Chrome' }; }",
      "export function boom() { throw new Error('no'); }",
    ].join("\n"),
    "utf8",
  );
  const c = createProbeContext({ baseUrl: "http://127.0.0.1:1", workspace: dir, tmpDir: dir, slow: false, timeoutMs: 5000 });

  const ok = await runProbe({ id: "TC-9011", probe: { kind: "node", module: modPath, fn: "checkOk" } }, c);
  assert.equal(ok.ok, true);
  assert.equal(ok.evidence, "fixture ok");

  const skipped = await runProbe({ id: "TC-9012", probe: { kind: "node", module: modPath, fn: "checkSkip" } }, c);
  assert.equal(skipped.skipped, true);

  const value = await runProbe({ id: "TC-9013", probe: { kind: "node", module: modPath, fn: "answer", args: [21], expect: { equals: 42 } } }, c);
  assert.equal(value.ok, true);

  const boom = await runProbe({ id: "TC-9014", probe: { kind: "node", module: modPath, fn: "boom" } }, c);
  assert.equal(boom.ok, false);
  assert.ok(String(boom.error).length > 0);
});

test("test probe: chạy node --test trên file tạm, PASS khi fail 0", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "qc-test-probe-"));
  const fixture = path.join(dir, "ok.test.mjs");
  await writeFile(fixture, "import test from 'node:test';\nimport assert from 'node:assert/strict';\ntest('ok', () => { assert.equal(1, 1); });\n", "utf8");
  const c = createProbeContext({ baseUrl: "http://127.0.0.1:1", workspace: dir, tmpDir: dir, slow: false, timeoutMs: 30_000 });
  const r = await runProbe({ id: "TC-9015", probe: { kind: "test", file: fixture } }, c);
  assert.equal(r.ok, true);
});

test("compose probe: AND các probe con", async () => {
  const r = await runProbe(
    {
      id: "TC-9016",
      probe: {
        kind: "compose",
        probes: [
          { kind: "file", path: "sokinl-ai/package.json" },
          { kind: "cli", cmd: "node", args: ["-e", "process.exit(0)"] },
        ],
      },
    },
    ctx(),
  );
  assert.equal(r.ok, true);
  const bad = await runProbe(
    {
      id: "TC-9017",
      probe: { kind: "compose", probes: [{ kind: "file", path: "sokinl-ai/package.json" }, { kind: "file", path: "khong/co.txt" }] },
    },
    ctx(),
  );
  assert.equal(bad.ok, false);
});

test("probe nặng bị skip khi ctx.slow === false", async () => {
  const r = await runProbe({ id: "TC-9018", probe: { kind: "file", path: "sokinl-ai/package.json", heavy: true } }, ctx());
  assert.equal(r.ok, false);
  assert.equal(r.skipped, true);
  assert.equal(r.evidence, "probe nặng, cần --slow");
});

test("probe nặng vẫn chạy khi ctx.slow === true", async () => {
  const r = await runProbe(
    { id: "TC-9019", probe: { kind: "file", path: "sokinl-ai/package.json", heavy: true } },
    ctx({ slow: true }),
  );
  assert.equal(r.skipped, false);
  assert.equal(r.ok, true);
});

test("kiểu probe lạ thì FAIL, không ném lỗi", async () => {
  const r = await runProbe({ id: "TC-9020", probe: { kind: "khong-co" } }, ctx());
  assert.equal(r.ok, false);
  assert.match(r.evidence, /kiểu probe|kind/i);
});

test("runProbe không ném khi criterion rỗng hoặc null", async () => {
  const a = await runProbe({}, ctx());
  assert.equal(a.ok, false);
  assert.ok(a.evidence.length > 0);
  const b = await runProbe(null, ctx());
  assert.equal(b.ok, false);
});
