// run-task.test.mjs — test ~/claude-bridge/run-task.sh v2 (P1.3) bằng DSH giả, verify giả, workspace giả.
// Chạy: node --test tools/brain/run-task.test.mjs   (RUNTASK_SH=<đường dẫn> để test bản khác)
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const REAL_WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SH = process.env.RUNTASK_SH || path.join(os.homedir(), "claude-bridge/run-task.sh");

function makeWs({ withParent = true, now = false } = {}) {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), "rt-ws-"));
  for (const d of [".agents/tasks", ".agents/state", "tools/night", "bin"]) fs.mkdirSync(path.join(ws, d), { recursive: true });
  fs.writeFileSync(path.join(ws, ".agents/WORKER.md"), "# worker\n");
  if (now) fs.writeFileSync(path.join(ws, "NOW.md"), "# now\n");
  for (const f of ["result-check.mjs", "fallback-result.mjs"]) {
    fs.copyFileSync(path.join(REAL_WS, "tools/night", f), path.join(ws, "tools/night", f));
  }
  const meta = ["<!-- meta", "risk=R1", "approved_by=anh", withParent ? "muc_tieu_cha=M-NEN" : "", "qc=true", "-->"].join("\n");
  fs.writeFileSync(path.join(ws, ".agents/tasks/t1.md"), `# Task t1\n${meta}\n`);
  // DSH giả: lưu prompt, ghi RESULT hợp lệ
  fs.writeFileSync(path.join(ws, "bin/dsh"), `#!/bin/bash
R="$SOKINL_WS/.agents/runs/t1"; cat > "$R/prompt-seen.txt"
printf '{"status":"done","files":[],"qc":[{"cmd":"true","status":"PASS"}],"lech_spec":[]}' > "$R/RESULT.json"
echo "status: done" > "$R/RESULT.md"; touch "$SOKINL_WS/dsh-ran"
`, { mode: 0o755 });
  fs.writeFileSync(path.join(ws, "bin/verify"), `#!/bin/bash\nexit \${FAKE_VERIFY_RC:-0}\n`, { mode: 0o755 });
  return ws;
}

function run(ws, env = {}) {
  const r = spawnSync("bash", [SH, "t1", "60"], {
    encoding: "utf8",
    env: { ...process.env, SOKINL_WS: ws, DSH_BIN: path.join(ws, "bin/dsh"), VERIFY_BIN: path.join(ws, "bin/verify"),
      BRIDGE_LOG: path.join(ws, "bridge.log"), BATON_AS: "", RUNTASK_ENFORCE: "0", ...env },
  });
  const read = (p) => { try { return fs.readFileSync(path.join(ws, p), "utf8"); } catch { return ""; } };
  return { rc: r.status, read, ran: fs.existsSync(path.join(ws, "dsh-ran")) };
}

test("prompt trỏ WORKER.md + NOW.md, không còn LENH-ANH-LONG", () => {
  const ws = makeWs({ now: true });
  const r = run(ws);
  const p = r.read(".agents/runs/t1/prompt-seen.txt");
  assert.equal(r.rc, 0);
  assert.match(p, /\.agents\/WORKER\.md/);
  assert.match(p, /NOW\.md/);
  assert.doesNotMatch(p, /LENH-ANH-LONG/);
});

test("thiếu muc_tieu_cha: chỉ cảnh báo, vẫn chạy", () => {
  const ws = makeWs({ withParent: false });
  const r = run(ws);
  assert.ok(r.ran);
  assert.match(r.read(".agents/runs/t1/warnings.txt"), /muc_tieu_cha/);
});

test("RUNTASK_ENFORCE=1 + thiếu muc_tieu_cha: chặn exit 4, DSH không chạy", () => {
  const ws = makeWs({ withParent: false });
  const r = run(ws, { RUNTASK_ENFORCE: "1" });
  assert.equal(r.rc, 4);
  assert.equal(r.ran, false);
});

test("mặc định (không đặt RUNTASK_ENFORCE) + thiếu muc_tieu_cha: chặn exit 4, ghi file exit cho wait-task", () => {
  const ws = makeWs({ withParent: false });
  const r = run(ws, { RUNTASK_ENFORCE: undefined });
  assert.equal(r.rc, 4);
  assert.equal(r.ran, false);
  assert.equal(r.read(".agents/runs/t1/exit").trim(), "4");
});

test("gậy đang ở người khác: cảnh báo; gậy của chính mình: không cảnh báo", () => {
  const until = new Date(Date.now() + 10 * 60e3).toISOString();
  const ws = makeWs();
  fs.writeFileSync(path.join(ws, ".agents/state/baton.json"), JSON.stringify({ holder: "chi-huy", until }));
  assert.match(run(ws, { BATON_AS: "truc-ca" }).read(".agents/runs/t1/warnings.txt"), /gay dang o 'chi-huy'/);
  const ws2 = makeWs();
  fs.writeFileSync(path.join(ws2, ".agents/state/baton.json"), JSON.stringify({ holder: "chi-huy", until }));
  assert.equal(run(ws2, { BATON_AS: "chi-huy" }).read(".agents/runs/t1/warnings.txt"), "");
});

test("gậy hết hạn: không cảnh báo", () => {
  const ws = makeWs();
  fs.writeFileSync(path.join(ws, ".agents/state/baton.json"), JSON.stringify({ holder: "chi-huy", until: "2020-01-01T00:00:00Z" }));
  assert.equal(run(ws, { BATON_AS: "truc-ca" }).read(".agents/runs/t1/warnings.txt"), "");
});

test("hậu kỳ: verify PASS ghi verify-status, fail 2 lần thì ghi FAIL2, PASS reset về 0", () => {
  const ws = makeWs();
  let r = run(ws);
  assert.equal(r.read(".agents/runs/t1/verify-status").trim(), "PASS");
  run(ws, { FAKE_VERIFY_RC: "1" });
  r = run(ws, { FAKE_VERIFY_RC: "1" });
  assert.equal(r.read(".agents/runs/t1/verify-status").trim(), "FAIL");
  assert.equal(JSON.parse(r.read(".agents/state/fail-count.json")).t1, 2);
  assert.match(r.read("bridge.log"), /FAIL2/);
  r = run(ws);
  assert.equal(JSON.parse(r.read(".agents/state/fail-count.json")).t1, 0);
});

test("RESULT.json sai hợp đồng: hậu kỳ FAIL dù verify PASS", () => {
  const ws = makeWs();
  fs.writeFileSync(path.join(ws, "bin/dsh"), `#!/bin/bash
R="$SOKINL_WS/.agents/runs/t1"; cat > /dev/null; echo '{"status":"xong"}' > "$R/RESULT.json"; echo x > "$R/RESULT.md"
`, { mode: 0o755 });
  assert.equal(run(ws).read(".agents/runs/t1/verify-status").trim(), "FAIL");
});

test("có STOP: exit 3, DSH không chạy", () => {
  const ws = makeWs();
  fs.writeFileSync(path.join(ws, ".agents/STOP"), "");
  const r = run(ws);
  assert.equal(r.rc, 3);
  assert.equal(r.ran, false);
});
