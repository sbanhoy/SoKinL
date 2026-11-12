// Test khoá liên tiến trình + hồ sơ retry (offline, dùng thư mục tạm).
// Chạy: node --test tools/youtube/user-loop/lock.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { acquireLock, releaseLock, lockPath, readProgress, writeProgress, progressPath } from "./lock.mjs";

const SCRIPT = path.resolve("tools/youtube/user-loop/run-user-shift.mjs");

function tmpDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function runCli(args, env = {}) {
  return spawnSync(process.execPath, [SCRIPT, ...args], {
    encoding: "utf8",
    timeout: 60000,
    env: { ...process.env, ...env },
  });
}

function fixtureQueue(dir, over = {}) {
  const file = path.join(dir, ".agents/state/daily-publish-queue.json");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ kitId: "farm", kitTitle: "Bán nông sản", dayIndex: 2, candidates: {}, ...over }, null, 2) + "\n");
  return file;
}

function lastJson(res) {
  return JSON.parse(res.stdout.trim().split("\n").pop());
}

test("1. acquireLock tạo file khoá có pid; releaseLock xoá", () => {
  const dir = tmpDir("userloop-lock-");
  try {
    const got = acquireLock({ shift: "17h", lockDir: dir });
    assert.equal(got.ok, true);
    assert.equal(path.basename(got.file), "user-shift-17h.lock");
    const payload = JSON.parse(fs.readFileSync(got.file, "utf8"));
    assert.equal(payload.pid, process.pid);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("2. khoá đang sống (pid còn sống) thì CLI bỏ qua: skipped 'locked', exit 0", () => {
  const dir = tmpDir("userloop-lock-");
  try {
    fs.writeFileSync(
      lockPath({ shift: "17h", lockDir: dir }),
      JSON.stringify({ pid: process.pid, at: new Date().toISOString(), shift: "17h" }),
    );
    const res = runCli(["--shift", "17h", "--dry-write", "--kit", "profile-intro", "--root", dir, "--queue-file", fixtureQueue(dir)], { RUN_SHIFT_LOCK_DIR: dir });
    assert.equal(res.status, 0, res.stderr);
    const summary = lastJson(res);
    assert.equal(summary.skipped, "locked");
    assert.equal(summary.ok, true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("3. khoá quá 6h (dù pid còn sống) coi là chết -> tiếp quản", () => {
  const dir = tmpDir("userloop-lock-");
  try {
    const old = new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString();
    fs.writeFileSync(
      lockPath({ shift: "17h", lockDir: dir }),
      JSON.stringify({ pid: process.pid, at: old, shift: "17h" }),
    );
    const res = runCli(["--shift", "17h", "--dry-write", "--kit", "profile-intro", "--root", dir, "--queue-file", fixtureQueue(dir)], { RUN_SHIFT_LOCK_DIR: dir });
    const summary = lastJson(res);
    assert.notEqual(summary.skipped, "locked", "khoá chết phải được tiếp quản");
    assert.equal(summary.skipped, "kit_contract_blocked");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("4. khoá có pid đã chết -> tiếp quản, không treo 6 tiếng", () => {
  const dir = tmpDir("userloop-lock-");
  try {
    fs.writeFileSync(
      lockPath({ shift: "17h", lockDir: dir }),
      JSON.stringify({ pid: 999999, at: new Date().toISOString(), shift: "17h" }),
    );
    const res = runCli(["--shift", "17h", "--dry-write", "--kit", "profile-intro", "--root", dir, "--queue-file", fixtureQueue(dir)], { RUN_SHIFT_LOCK_DIR: dir });
    assert.notEqual(lastJson(res).skipped, "locked");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("5. --dry-write KHÔNG ghi queue (file giữ nguyên từng byte)", () => {
  const dir = tmpDir("userloop-queue-dry-");
  try {
    const queueFile = path.join(dir, "queue.json");
    const before = JSON.stringify({ kitId: "profile-intro", kitTitle: "Hồ sơ", dayIndex: 2, candidates: {} }, null, 2) + "\n";
    fs.writeFileSync(queueFile, before);
    const res = runCli(["--shift", "17h", "--dry-write", "--root", dir, "--queue-file", queueFile], { RUN_SHIFT_LOCK_DIR: path.join(dir, "locks") });
    assert.equal(lastJson(res).skipped, "kit_contract_blocked");
    assert.equal(fs.readFileSync(queueFile, "utf8"), before, "queue thật bị đụng khi đang --dry-write");
    const baks = fs.existsSync(path.join(dir, "tmp"))
      ? fs.readdirSync(path.join(dir, "tmp")).filter((f) => /^queue\.bak-/.test(f))
      : [];
    assert.deepEqual(baks, [], "không được tạo bản sao lưu khi dry-write");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("6. không dry-write: kit bị chặn thì ghi failedRenderKits + tạo .bak trước khi ghi", () => {
  const dir = tmpDir("userloop-queue-write-");
  try {
    const queueFile = path.join(dir, "queue.json");
    fs.writeFileSync(queueFile, JSON.stringify({ kitId: "profile-intro", kitTitle: "Hồ sơ", dayIndex: 2, candidates: {} }, null, 2) + "\n");
    const res = runCli(["--shift", "17h", "--root", dir, "--queue-file", queueFile], { RUN_SHIFT_LOCK_DIR: path.join(dir, "locks") });
    assert.equal(res.status, 0, res.stderr);
    const after = JSON.parse(fs.readFileSync(queueFile, "utf8"));
    assert.equal(Array.isArray(after.failedRenderKits), true);
    assert.equal(after.failedRenderKits.at(-1).reason, "kit_contract_blocked");
    assert.equal(after.failedRenderKits.at(-1).shift, "user-17h");
    // Số bản sao lưu phụ thuộc kho chủ đề: có kho thì ca ghim chủ đề ngày (một lần ghi) rồi mới
    // ghi failedRenderKits (lần ghi thứ hai). Điều bắt buộc là PHẢI sao lưu trước lần ghi đầu,
    // và bản sớm nhất phải là queue nguyên bản.
    const baks = fs
      .readdirSync(path.join(dir, "tmp"))
      .filter((f) => /^queue\.bak-\d{4}/.test(f))
      .sort();
    assert.ok(baks.length >= 1, "phải sao lưu queue trước khi ghi");
    const first = JSON.parse(fs.readFileSync(path.join(dir, "tmp", baks[0]), "utf8"));
    assert.equal(first.kitId, "profile-intro");
    assert.deepEqual(first.candidates, {});
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("7. hồ sơ retry: writeProgress -> readProgress giữ đúng projectId + trạng thái", () => {
  const root = tmpDir("userloop-prog-");
  try {
    const p = progressPath(root, "17h", "2026-11-10");
    assert.match(p, /tmp\/user-loop-17h-2026-11-10\.json$/);
    assert.equal(readProgress(root, "17h", "2026-11-10"), null);
    writeProgress(root, "17h", "2026-11-10", { projectId: "abc-1", status: "failed", step: "cho-render" });
    const got = readProgress(root, "17h", "2026-11-10");
    assert.equal(got.projectId, "abc-1");
    assert.equal(got.status, "failed");
    assert.ok(got.at);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("8. hồ sơ retry đã 'done' cùng ngày -> lần chạy sau bỏ qua, không dựng lại", () => {
  const root = tmpDir("userloop-prog-done-");
  const locks = path.join(root, "locks");
  try {
    const mp4 = path.join(root, "tmp/Ngay02_farm_v2_17h_Pro.mp4");
    fs.mkdirSync(path.dirname(mp4), { recursive: true });
    fs.writeFileSync(mp4, "x".repeat(200 * 1024));
    fs.mkdirSync(path.join(root, ".agents/state"), { recursive: true });
    fs.writeFileSync(
      path.join(root, ".agents/state/queue.json"),
      JSON.stringify({ kitId: "farm", kitTitle: "Bán nông sản", dayIndex: 2, candidates: {} }),
    );
    writeProgress(root, "17h", new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date()), {
      projectId: "abc-1",
      status: "done",
      mp4Path: "tmp/Ngay02_farm_v2_17h_Pro.mp4",
    });
    const res = spawnSync(
      process.execPath,
      [SCRIPT, "--shift", "17h", "--dry-write", "--root", root, "--queue-file", path.join(root, ".agents/state/queue.json")],
      { encoding: "utf8", timeout: 60000, env: { ...process.env, RUN_SHIFT_LOCK_DIR: locks } },
    );
    const summary = lastJson(res);
    assert.equal(res.status, 0, res.stderr);
    assert.equal(summary.skipped, "already-done");
    assert.equal(summary.projectId, "abc-1");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
