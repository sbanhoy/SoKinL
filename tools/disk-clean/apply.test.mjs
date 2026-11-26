#!/usr/bin/env node
// apply.test.mjs — test cho helper apply.mjs. Chỉ chạy trong os.tmpdir(), không đụng workspace.
// Chạy: node --test tools/disk-clean/apply.test.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APPLY = path.join(HERE, "apply.mjs");

function mkFile(file, bytes) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.alloc(bytes, 7));
}

function old(file) {
  const t = new Date("2020-01-01T00:00:00Z");
  fs.utimesSync(file, t, t);
}

test("apply.mjs chỉ xoá dòng hợp lệ, tự kiểm lại report", () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "disk-clean-apply-test-"));
  try {
    const root = path.join(base, "root");
    fs.mkdirSync(root, { recursive: true });

    mkFile(path.join(root, "tmp/ok.bin"), 1024);
    old(path.join(root, "tmp/ok.bin"));
    mkFile(path.join(root, "tmp/young.bin"), 1024);
    mkFile(path.join(root, "tmp/a-master-old.bin"), 1024);
    old(path.join(root, "tmp/a-master-old.bin"));
    mkFile(path.join(root, "out/keep.bin"), 1024);
    old(path.join(root, "out/keep.bin"));
    mkFile(path.join(root, "sokinl-ai/tmp/x.bin"), 1024);
    old(path.join(root, "sokinl-ai/tmp/x.bin"));
    mkFile(path.join(base, "escape.bin"), 1024);
    old(path.join(base, "escape.bin"));

    const allowlist = path.join(base, "allow.txt");
    fs.writeFileSync(allowlist, "# test\n*/.cache/*\n*/render-cache/*\n*/tmp/*\n");

    const report = path.join(base, "report.txt");
    const ledger = path.join(base, "deleted.tsv");
    const rows = [
      "CANDIDATE\t1024\ttmp/ok.bin",
      "CANDIDATE\t1024\ttmp/young.bin",
      "CANDIDATE\t1024\ttmp/a-master-old.bin",
      "CANDIDATE\t1024\tout/keep.bin",
      "CANDIDATE\t1024\tsokinl-ai/tmp/x.bin",
      "CANDIDATE\t1024\t../escape.bin",
      `CANDIDATE\t1024\t${path.join(base, "escape.bin")}`,
      "CANDIDATE\t1024\ttmp/khong-co.bin",
    ];
    fs.writeFileSync(report, rows.join("\n") + "\n");

    const r = spawnSync(
      process.execPath,
      [APPLY, "--root", root, "--report", report, "--ledger", ledger, "--min-age-days", "7", "--allowlist", allowlist],
      { encoding: "utf8" },
    );
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /DELETED tmp\/ok\.bin/);
    assert.ok(!fs.existsSync(path.join(root, "tmp/ok.bin")));
    assert.ok(fs.existsSync(path.join(root, "tmp/young.bin")));
    assert.ok(fs.existsSync(path.join(root, "tmp/a-master-old.bin")));
    assert.ok(fs.existsSync(path.join(root, "out/keep.bin")));
    assert.ok(fs.existsSync(path.join(root, "sokinl-ai/tmp/x.bin")));
    assert.ok(fs.existsSync(path.join(base, "escape.bin")));
    assert.ok(fs.existsSync(path.join(root, "tmp/khong-co.bin")) === false);
    assert.ok(r.stdout.includes("SKIP [vung-cam]"));
    assert.ok(!r.stdout.includes("sokinl-ai/tmp/x.bin"));
    const ledgerRows = fs.readFileSync(ledger, "utf8").trim().split("\n");
    assert.equal(ledgerRows.length, 1);
    assert.equal(ledgerRows[0].split("\t").length, 3);
    assert.match(r.stdout, /APPLY: xoá 1 file, 1024 byte/);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});
