// tools/itops/map-upkeep.test.mjs — test đơn vị cho runMapUpkeep (cổng bản đồ B, mục 6e sre-daemon).
// Stub `spawn` để không cần tools/map-gate.mjs thật, không chạy graphify thật.
// Chạy: node --test tools/itops/map-upkeep.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { runMapUpkeep } from "./map-upkeep.mjs";

const H = 3600 * 1000;
const NOW = Date.parse("2026-11-26T20:00:00+07:00");

function tmpRoot() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "map-upkeep-test-"));
}

// Stub spawn: ghi lại mọi lệnh, trả status theo bảng `pick(args)`.
function stub(pick = () => 0) {
  const calls = [];
  const fn = (cmd, args = [], opts = {}) => {
    const a = Array.isArray(args) ? args.map(String) : [String(args)];
    calls.push({ cmd, args: a, opts });
    const status = pick(a, cmd);
    return { status, stdout: "", stderr: "", pid: 1, output: ["", "", ""] };
  };
  fn.calls = calls;
  return fn;
}

const hasArg = (calls, needle) => calls.some((c) => c.args.includes(needle));

test("lan dau: chạy, ghi stale + đặt lastMapUpkeepAt", () => {
  const root = tmpRoot();
  const spawn = stub();
  const state = {};
  const r = runMapUpkeep(state, root, { now: NOW, spawn });

  assert.equal(r.ran, true);
  assert.equal(typeof state.lastMapUpkeepAt, "string");
  assert.ok(Number.isFinite(Date.parse(state.lastMapUpkeepAt)));

  const stale = spawn.calls.find((c) => c.args.includes("stale"));
  assert.ok(stale, "phải gọi map-gate.mjs stale");
  const outFile = path.join(root, ".agents", "state", "map-stale.md");
  assert.ok(stale.args.includes("--out") && stale.args.includes(outFile), `stale phải có --out ${outFile}`);
  assert.ok(stale.args.includes("--root") && stale.args.includes(root), "stale phải có --root");
});

test("trong 24h: không chạy, không gọi lệnh nào", () => {
  const root = tmpRoot();
  const spawn = stub();
  const state = { lastMapUpkeepAt: new Date(NOW - 1 * H).toISOString() };
  const r = runMapUpkeep(state, root, { now: NOW, spawn });

  assert.equal(r.ran, false);
  assert.equal(spawn.calls.length, 0);
  assert.equal(state.lastMapUpkeepAt, new Date(NOW - 1 * H).toISOString());
});

test("qua 24h: chạy lại", () => {
  const root = tmpRoot();
  const spawn = stub();
  const state = { lastMapUpkeepAt: new Date(NOW - 25 * H).toISOString() };
  const r = runMapUpkeep(state, root, { now: NOW, spawn });

  assert.equal(r.ran, true);
  assert.notEqual(state.lastMapUpkeepAt, new Date(NOW - 25 * H).toISOString());
});

test("graph due: graph-due exit 0 + graphBuild có thật → chạy bash <graphBuild>", () => {
  const root = tmpRoot();
  const gb = path.join(root, "graph-build.sh");
  fs.writeFileSync(gb, "#!/bin/bash\nexit 0\n", "utf8");
  const spawn = stub((args) => (args.includes("graph-due") ? 0 : 0));
  const r = runMapUpkeep({}, root, { now: NOW, spawn, graphBuild: gb, graphLog: path.join(root, "log.txt") });

  assert.equal(r.ran, true);
  assert.ok(spawn.calls.some((c) => c.cmd === "bash" && c.args[0] === gb), "phải chạy bash <graphBuild>");
});

test("graph due: graph-due exit 1 → không chạy graphify", () => {
  const root = tmpRoot();
  const gb = path.join(root, "graph-build.sh");
  fs.writeFileSync(gb, "#!/bin/bash\nexit 0\n", "utf8");
  const spawn = stub((args) => (args.includes("graph-due") ? 1 : 0));
  runMapUpkeep({}, root, { now: NOW, spawn, graphBuild: gb, graphLog: path.join(root, "log.txt") });

  assert.equal(spawn.calls.some((c) => c.cmd === "bash"), false, "không được chạy graphify");
});

test("graph thiếu: không gọi, vẫn ran:true, actions có 'bỏ qua graphify'", () => {
  const root = tmpRoot();
  const spawn = stub();
  const r = runMapUpkeep({}, root, { now: NOW, spawn, graphBuild: path.join(root, "khong-co.sh") });

  assert.equal(r.ran, true);
  assert.equal(spawn.calls.some((c) => c.cmd === "bash"), false);
  assert.ok(r.actions.some((s) => s.includes("bỏ qua graphify")), JSON.stringify(r.actions));
});

test("stale loi: exit 2 → không throw, actions có 'lỗi'", () => {
  const root = tmpRoot();
  const spawn = stub((args) => (args.includes("stale") ? 2 : 1));
  let r;
  assert.doesNotThrow(() => {
    r = runMapUpkeep({}, root, { now: NOW, spawn, graphBuild: path.join(root, "khong-co.sh") });
  });

  assert.equal(r.ran, true);
  assert.ok(r.actions.some((s) => s.includes("lỗi")), JSON.stringify(r.actions));
});
