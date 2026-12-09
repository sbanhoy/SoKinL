// tools/night/result-check.test.mjs — node --test tools/night/result-check.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkResult, ALLOWED_STATUS } from "./result-check.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.join(HERE, "result-check.mjs");

const valid = () => ({
  status: "done",
  files: [".agents/PROTOCOL.md", "tools/night/brief.mjs"],
  qc: [
    { cmd: "test -s .agents/PROTOCOL.md", status: "pass" },
    { cmd: "node --check tools/night/brief.mjs", status: "pass" },
  ],
});

test("RESULT hợp lệ đầy đủ → ok", () => {
  const { ok, errors } = checkResult(valid());
  assert.equal(ok, true);
  assert.deepEqual(errors, []);
});

test("status failed/blocked vẫn hợp lệ", () => {
  for (const status of ["failed", "blocked"]) {
    const doc = { ...valid(), status };
    assert.equal(checkResult(doc).ok, true, `status=${status} phải hợp lệ`);
  }
});

test("danh sách status cho phép đúng done|failed|blocked", () => {
  assert.deepEqual(ALLOWED_STATUS, ["done", "failed", "blocked"]);
});

test("status ngoài enum (partial) → lỗi", () => {
  const { ok, errors } = checkResult({ ...valid(), status: "partial" });
  assert.equal(ok, false);
  assert.match(errors.join("\n"), /status/);
});

test("thiếu status → lỗi", () => {
  const doc = valid();
  delete doc.status;
  assert.equal(checkResult(doc).ok, false);
});

test("files không phải mảng → lỗi", () => {
  const { ok, errors } = checkResult({ ...valid(), files: "mot-file.md" });
  assert.equal(ok, false);
  assert.match(errors.join("\n"), /files phải là mảng/);
});

test("files chứa phần tử không phải chuỗi → lỗi", () => {
  assert.equal(checkResult({ ...valid(), files: [123] }).ok, false);
});

test("thiếu qc → lỗi", () => {
  const doc = valid();
  delete doc.qc;
  assert.equal(checkResult(doc).ok, false);
});

test("qc rỗng → lỗi", () => {
  assert.equal(checkResult({ ...valid(), qc: [] }).ok, false);
});

test("qc thiếu cmd hoặc status → lỗi", () => {
  assert.equal(checkResult({ ...valid(), qc: [{ status: "pass" }] }).ok, false);
  assert.equal(checkResult({ ...valid(), qc: [{ cmd: "test -f x" }] }).ok, false);
});

test("đầu vào không phải object → lỗi", () => {
  for (const bad of [null, [], "done", 42]) {
    assert.equal(checkResult(bad).ok, false);
  }
});

test("CLI: file hợp lệ exit 0", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "result-check-"));
  const file = path.join(dir, "RESULT.json");
  fs.writeFileSync(file, JSON.stringify(valid()));
  const r = spawnSync(process.execPath, [CLI, file], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /OK/);
});

test("CLI: file sai exit 1 và in lý do", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "result-check-"));
  const file = path.join(dir, "RESULT.json");
  fs.writeFileSync(file, JSON.stringify({ status: "done" }));
  const r = spawnSync(process.execPath, [CLI, file], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /files/);
});

test("CLI: thiếu tham số exit 2", () => {
  const r = spawnSync(process.execPath, [CLI], { encoding: "utf8" });
  assert.equal(r.status, 2);
});
