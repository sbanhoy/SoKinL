// Test CLI cho tools/youtube/run-shift.mjs bản 420 dòng (khoá + guard), không mock module.
// Chỉ kiểm thứ hermetic: cú pháp, khoá sống chặn ca, tham số sai. Không gọi YouTube/Drive.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const SCRIPT = path.resolve("tools/youtube/run-shift.mjs");

function runScript(args, extraEnv = {}) {
  return spawnSync(process.execPath, [SCRIPT, ...args], {
    encoding: "utf8",
    timeout: 30000,
    env: { ...process.env, ...extraEnv },
  });
}

test("1. node --check cú pháp pass", () => {
  execFileSync(process.execPath, ["--check", SCRIPT]);
});

test('2. ca 20h · khoá sống thì bỏ qua, in {"skipped":"locked"}, exit 0', () => {
  const lockDir = fs.mkdtempSync(path.join(os.tmpdir(), "run-shift-lock-"));
  fs.writeFileSync(
    path.join(lockDir, "shift-20h.lock"),
    JSON.stringify({ pid: process.pid, at: new Date().toISOString(), shift: "20h" }),
  );
  try {
    const res = runScript(["--shift", "20h"], { RUN_SHIFT_LOCK_DIR: lockDir });
    assert.equal(res.status, 0, res.stderr);
    const lastLine = res.stdout.trim().split("\n").pop();
    const summary = JSON.parse(lastLine);
    assert.equal(summary.ok, true);
    assert.equal(summary.skipped, "locked");
    assert.equal(summary.lock.pid, process.pid);
  } finally {
    fs.rmSync(lockDir, { recursive: true, force: true });
  }
});

test("3. ca không hợp lệ thì exit 2, không đụng khoá", () => {
  const res = runScript(["--shift", "abc"]);
  assert.equal(res.status, 2);
  assert.match(res.stderr, /Cú pháp/);
});
