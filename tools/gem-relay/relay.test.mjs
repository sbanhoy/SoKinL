import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkTask, relayOnce } from "./relay.mjs";

const task = (meta) => `# Task\n\n<!-- meta\n${meta}\n-->\n\n## Mục tiêu\nđo\n`;
const OK = "risk=R1\napproved_by=gem\nwrite_scope=work/2026-12-10-gem/**\nqc=node x.mjs";

test("checkTask: cho qua phiếu Gem R1 ghi trong work/", () => {
  assert.deepEqual(checkTask("gem-22-retest-6", task(OK)), { ok: true, reason: "" });
});

test("checkTask: chặn tên sai, approved_by khác, risk cao, vùng cấm, ngoài workspace", () => {
  assert.equal(checkTask("qc1000-x", task(OK)).ok, false);
  assert.equal(checkTask("gem-a", task(OK.replace("approved_by=gem", "approved_by=anh-long"))).ok, false);
  assert.equal(checkTask("gem-a", task(OK.replace("risk=R1", "risk=R2"))).ok, false);
  assert.equal(checkTask("gem-a", task(OK + "\nwrite_scope=tools/kit-gate/qc-kit.mjs")).ok, false);
  assert.equal(checkTask("gem-a", task(OK + "\nwrite_scope=sokinl-ai/app/tools/qc-criteria/**")).ok, false);
  assert.equal(checkTask("gem-a", task(OK + "\nwrite_scope=../ngoai/**")).ok, false);
  assert.equal(checkTask("gem-a", task(OK + "\nwrite_scope=/etc/x")).ok, false);
  assert.equal(checkTask("gem-a", "không có meta").ok, false);
});

function tmpWs() {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), "gem-relay-"));
  fs.mkdirSync(path.join(ws, ".agents/inbox/gem-run"), { recursive: true });
  fs.mkdirSync(path.join(ws, ".agents/tasks"), { recursive: true });
  return ws;
}

test("relayOnce: idle khi không có yêu cầu", () => {
  assert.equal(relayOnce({ ws: tmpWs(), runner: () => assert.fail("không được chạy") }).action, "idle");
});

test("relayOnce: phiếu hợp lệ → chạy runner, ghi .done, đổi .req thành .req.taken", () => {
  const ws = tmpWs();
  fs.writeFileSync(path.join(ws, ".agents/tasks/gem-ok.md"), task(OK));
  fs.writeFileSync(path.join(ws, ".agents/inbox/gem-run/gem-ok.req"), "");
  let ran = null;
  const r = relayOnce({
    ws,
    now: () => "T",
    runner: (id) => {
      ran = id;
      fs.mkdirSync(path.join(ws, ".agents/runs", id), { recursive: true });
      fs.writeFileSync(path.join(ws, ".agents/runs", id, "verify-status"), "PASS\n");
      return { status: 0 };
    },
  });
  assert.equal(ran, "gem-ok");
  assert.equal(r.action, "ran");
  const done = JSON.parse(fs.readFileSync(path.join(ws, ".agents/inbox/gem-run/gem-ok.done"), "utf8"));
  assert.equal(done.verify, "PASS");
  assert.equal(done.exit, 0);
  assert.ok(fs.existsSync(path.join(ws, ".agents/inbox/gem-run/gem-ok.req.taken")));
  assert.ok(!fs.existsSync(path.join(ws, ".agents/inbox/gem-run/gem-ok.req")));
});

test("relayOnce: phiếu sai luật → .rejected, không chạy", () => {
  const ws = tmpWs();
  fs.writeFileSync(path.join(ws, ".agents/tasks/gem-xau.md"), task(OK.replace("risk=R1", "risk=R3b")));
  fs.writeFileSync(path.join(ws, ".agents/inbox/gem-run/gem-xau.req"), "");
  const r = relayOnce({ ws, runner: () => assert.fail("không được chạy") });
  assert.equal(r.action, "rejected");
  assert.match(fs.readFileSync(path.join(ws, ".agents/inbox/gem-run/gem-xau.rejected"), "utf8"), /risk/);
});

test("relayOnce: gậy ở bên khác → chờ, giữ nguyên .req", () => {
  const ws = tmpWs();
  fs.writeFileSync(path.join(ws, ".agents/tasks/gem-cho.md"), task(OK));
  fs.writeFileSync(path.join(ws, ".agents/inbox/gem-run/gem-cho.req"), "");
  const r = relayOnce({ ws, runner: () => ({ waiting: true, reason: "gậy đang ở chi-huy" }) });
  assert.equal(r.action, "waiting");
  assert.ok(fs.existsSync(path.join(ws, ".agents/inbox/gem-run/gem-cho.req")));
});
