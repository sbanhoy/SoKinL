#!/usr/bin/env node
// Test cho backup-client.mjs (P0.4). Chỉ dùng node:test + thư mục tạm trong os.tmpdir().
// Không gọi mạng: client Drive thật nhận fetchImpl giả; phần restore-test/rm-scan dùng client giả.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  BACKUP_NAME_RE,
  RM_RE,
  rmRootOf,
  createDriveClient,
  runRestoreTest,
  runRmScan,
  runLsArchive,
} from "./backup-client.mjs";

function mktmp(tag) {
  return fs.mkdtempSync(path.join(os.tmpdir(), `bk-${tag}-`));
}

function sha256(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function makeTgz(out, files) {
  const src = mktmp("src");
  try {
    for (const [rel, content] of Object.entries(files)) {
      const p = path.join(src, rel);
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, content);
    }
    fs.mkdirSync(path.dirname(out), { recursive: true });
    execFileSync("tar", ["-czf", out, "-C", src, "."], { stdio: "ignore" });
  } finally {
    fs.rmSync(src, { recursive: true, force: true });
  }
}

/** Client giả: list trả đúng rows, download chép __file; __file thiếu → lỗi. */
function fakeClient(rows) {
  return {
    async listBackups() {
      return rows.map((r) => ({ id: r.id, name: r.name, size: r.size, sha256: r.sha256, createdTime: r.createdTime }));
    },
    async download(id, outPath) {
      const r = rows.find((x) => x.id === id);
      if (!r || !r.__file) throw new Error(`client giả: không tải được ${id}`);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.copyFileSync(r.__file, outPath);
      return outPath;
    },
  };
}

/** Gốc workspace tối thiểu cho .agents/backups + .agents/state. */
function mkroot(tag) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), `bk-ws-${tag}-`));
  fs.mkdirSync(path.join(root, ".agents/backups/drive"), { recursive: true });
  fs.mkdirSync(path.join(root, ".agents/state"), { recursive: true });
  return root;
}

function readState(root, name) {
  return JSON.parse(fs.readFileSync(path.join(root, ".agents/state", name), "utf8"));
}

test("regex: tên backup + vùng RM", () => {
  assert.ok(BACKUP_NAME_RE.test("studio-20261125-0330.tgz"));
  assert.ok(BACKUP_NAME_RE.test("backup-2026-11-25-2100.tar.gz"));
  assert.ok(!BACKUP_NAME_RE.test("ghi-chu.txt"));
  assert.ok(!BACKUP_NAME_RE.test("studio-x.zip"));

  for (const e of [
    "rm-bridge/a.txt",
    "p9/rm-snapshot/x",
    "p9/data/company/khach.txt",
    "p1/data/labs/vay-x/f.txt",
  ]) {
    assert.ok(RM_RE.test(e), `phải khớp RM: ${e}`);
    assert.ok(rmRootOf(e), `phải có gốc RM: ${e}`);
  }
  assert.ok(!RM_RE.test("p9/data/ok9.txt"));
  assert.ok(!RM_RE.test("p9/data/companywide/x.txt"));
  assert.equal(rmRootOf("p9/data/company/khach.txt"), "p9/data/company");
  assert.equal(rmRootOf("rm-bridge/a.txt"), "rm-bridge");
});

test("createDriveClient: tìm thư mục, phân trang, lọc tên, sắp createdTime, sha256, Bearer, download", async () => {
  const root = mktmp("client");
  const calls = [];
  const fake = async (url, opts = {}) => {
    const u = decodeURIComponent(String(url).replace(/\+/g, " "));
    const h = opts.headers || {};
    calls.push({ u, auth: h.authorization });
    if (u.includes("alt=media")) return new Response(Buffer.from("NOIDUNG-GIA"));
    if (u.includes("'F1' in parents")) {
      if (!u.includes("pageToken=P2")) {
        return Response.json({
          nextPageToken: "P2",
          files: [
            { id: "a", name: "studio-20261120-0330.tgz", size: "10", sha256Checksum: "aa", createdTime: "2026-11-20T03:30:00Z" },
            { id: "x", name: "ghi-chu.txt", size: "3", createdTime: "2026-11-26T00:00:00Z" },
          ],
        });
      }
      return Response.json({
        files: [
          { id: "b", name: "studio-20261125-0330.tgz", size: "20", sha256Checksum: "bb", createdTime: "2026-11-25T03:30:00Z" },
          { id: "c", name: "backup-2026-11-24-2100.tar.gz", size: "30", sha256Checksum: "cc", createdTime: "2026-11-24T21:00:00Z" },
        ],
      });
    }
    if (u.includes("name='SoKinL-backup'")) return Response.json({ files: [{ id: "F1", name: "SoKinL-backup" }] });
    return new Response('{"error":{"message":"khong biet"}}', { status: 404 });
  };

  try {
    const c = await createDriveClient({ token: "TOKGIA", fetchImpl: fake });
    const l = await c.listBackups();
    assert.deepEqual(l.map((x) => x.id), ["b", "c", "a"]);
    assert.equal(l[0].sha256, "bb");
    assert.equal(l[0].size, 20);
    assert.equal(l[0].createdTime, "2026-11-25T03:30:00Z");
    assert.ok(calls.some((x) => x.u.includes("sha256Checksum") && x.u.includes("createdTime")));
    assert.ok(calls.some((x) => x.u.includes("nextPageToken")) || calls.filter((x) => x.u.includes("'F1' in parents")).length === 2);
    assert.ok(calls.every((x) => x.auth === "Bearer TOKGIA"));

    const out = path.join(root, "dl", "out.tgz");
    await c.download("b", out);
    assert.equal(fs.readFileSync(out, "utf8"), "NOIDUNG-GIA");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("createDriveClient: không thấy thư mục thì lỗi rõ ràng", async () => {
  const fake = async (url) => {
    const u = decodeURIComponent(String(url));
    if (u.includes("name='SoKinL-backup'")) return Response.json({ files: [] });
    return new Response('{"error":{"message":"khong biet"}}', { status: 404 });
  };
  const c = await createDriveClient({ token: "T", fetchImpl: fake, folderName: "SoKinL-backup" });
  await assert.rejects(() => c.listBackups(), /không thấy thư mục "SoKinL-backup"/);
});

test("restore-test PASS: lấy bản mới nhất theo createdTime, giải nén thật, ghi json", async () => {
  const root = mkroot("pass");
  const fix = mktmp("pass-fx");
  try {
    const name = "studio-20300101-0000.tgz";
    const file = path.join(fix, name);
    makeTgz(file, { "p7/data/ok.txt": "OK1", "p7/brief.md": "B1" });
    const ld = path.join(root, ".agents/backups/drive");
    fs.copyFileSync(file, path.join(ld, name));
    fs.writeFileSync(
      path.join(ld, "index.tsv"),
      `${name}\t${sha256(file)}\t${fs.statSync(file).size}\t${Math.floor(Date.now() / 1000)}\n`,
    );
    const rows = [
      { id: "id-cu", name: "studio-20000101-0000.tgz", size: 1, sha256: null, createdTime: "2000-01-01T00:00:00Z", __file: path.join(fix, "khong-ton-tai.tgz") },
      { id: "id-note", name: "ghi-chu.txt", size: 1, sha256: null, createdTime: "2031-01-01T00:00:00Z", __file: path.join(fix, "khong-ton-tai.txt") },
      { id: "id-moi", name, size: fs.statSync(file).size, sha256: sha256(file), createdTime: "2030-01-01T00:00:00Z", __file: file },
    ];

    const lines = [];
    const res = await runRestoreTest({ root, client: fakeClient(rows), log: (l) => lines.push(l) });
    assert.equal(res.ok, true, res.reason);
    assert.equal(res.name, name);
    assert.equal(res.drive_id, "id-moi");
    assert.match(lines.join("\n"), /RESTORE-TEST: PASS/);

    const j = readState(root, "restore-test.json");
    assert.equal(j.ok, true);
    assert.equal(j.name, name);
    assert.equal(j.drive_id, "id-moi");
    assert.equal(j.sha256, sha256(file));
    assert.ok(j.files >= 2);

    const extracted = path.join(root, "tmp/restore-test/extract");
    const okFile = execFileSync("find", [extracted, "-name", "ok.txt", "-type", "f"], { encoding: "utf8" }).trim();
    assert.equal(fs.readFileSync(okFile, "utf8"), "OK1");

    // không đổi bản local/index
    assert.equal(sha256(path.join(ld, name)), j.sha256);
    assert.equal(fs.readFileSync(path.join(ld, "index.tsv"), "utf8").split("\n").filter(Boolean).length, 1);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(fix, { recursive: true, force: true });
  }
});

test("restore-test FAIL: lệch sha local", async () => {
  const root = mkroot("fail-local");
  const fix = mktmp("fail-local-fx");
  try {
    const name = "studio-20300101-0000.tgz";
    const file = path.join(fix, name);
    makeTgz(file, { "p7/data/ok.txt": "TREN-DRIVE" });
    const other = path.join(fix, "local.tgz");
    makeTgz(other, { "p7/data/ok.txt": "BAN-LOCAL-KHAC" });
    const ld = path.join(root, ".agents/backups/drive");
    fs.copyFileSync(other, path.join(ld, name));
    const rows = [{ id: "id-1", name, size: fs.statSync(file).size, sha256: sha256(file), createdTime: "2030-01-01T00:00:00Z", __file: file }];

    const lines = [];
    const res = await runRestoreTest({ root, client: fakeClient(rows), log: (l) => lines.push(l) });
    assert.equal(res.ok, false);
    assert.match(res.reason, /bản local/);
    assert.match(lines.join("\n"), /RESTORE-TEST: FAIL/);
    assert.equal(readState(root, "restore-test.json").ok, false);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(fix, { recursive: true, force: true });
  }
});

test("restore-test FAIL: sha256 Drive báo lệch", async () => {
  const root = mkroot("fail-drive");
  const fix = mktmp("fail-drive-fx");
  try {
    const name = "studio-20300101-0000.tgz";
    const file = path.join(fix, name);
    makeTgz(file, { "p7/data/ok.txt": "OK" });
    const ld = path.join(root, ".agents/backups/drive");
    fs.copyFileSync(file, path.join(ld, name));
    const rows = [{ id: "id-1", name, size: fs.statSync(file).size, sha256: "0".repeat(64), createdTime: "2030-01-01T00:00:00Z", __file: file }];

    const res = await runRestoreTest({ root, client: fakeClient(rows) });
    assert.equal(res.ok, false);
    assert.match(res.reason, /sha256 Drive/);
    assert.equal(readState(root, "restore-test.json").ok, false);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(fix, { recursive: true, force: true });
  }
});

test("restore-test FAIL: không có bản local để so", async () => {
  const root = mkroot("fail-nolocal");
  const fix = mktmp("fail-nolocal-fx");
  try {
    const name = "studio-20300101-0000.tgz";
    const file = path.join(fix, name);
    makeTgz(file, { "p7/data/ok.txt": "OK" });
    const rows = [{ id: "id-1", name, size: fs.statSync(file).size, sha256: sha256(file), createdTime: "2030-01-01T00:00:00Z", __file: file }];

    const res = await runRestoreTest({ root, client: fakeClient(rows) });
    assert.equal(res.ok, false);
    assert.match(res.reason, /không có bản local/);
    assert.equal(readState(root, "restore-test.json").ok, false);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(fix, { recursive: true, force: true });
  }
});

test("restore-test FAIL: archive hỏng (sha khớp nhưng tar không giải nén được)", async () => {
  const root = mkroot("fail-corrupt");
  const fix = mktmp("fail-corrupt-fx");
  try {
    const name = "studio-20300101-0000.tgz";
    const file = path.join(fix, name);
    fs.writeFileSync(file, crypto.randomBytes(2048));
    const ld = path.join(root, ".agents/backups/drive");
    fs.copyFileSync(file, path.join(ld, name));
    fs.writeFileSync(path.join(ld, "index.tsv"), `${name}\t${sha256(file)}\t${fs.statSync(file).size}\t${Math.floor(Date.now() / 1000)}\n`);
    const rows = [{ id: "id-1", name, size: fs.statSync(file).size, sha256: sha256(file), createdTime: "2030-01-01T00:00:00Z", __file: file }];

    const res = await runRestoreTest({ root, client: fakeClient(rows) });
    assert.equal(res.ok, false);
    assert.match(res.reason, /giải nén lỗi/);
    assert.equal(readState(root, "restore-test.json").ok, false);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(fix, { recursive: true, force: true });
  }
});

test("rm-scan: đếm RM nhưng không in/ghi tên file trong vùng RM; không xoá gì", async () => {
  const root = mkroot("rmscan");
  const fix = mktmp("rmscan-fx");
  try {
    const rmName = "studio-20201010-0000.tgz";
    const okName = "studio-20261125-0000.tgz";
    const rmFile = path.join(fix, rmName);
    const okFile = path.join(fix, okName);
    makeTgz(rmFile, {
      "p9/data/company/zzkhachhang.txt": "x",
      "rm-bridge/zzbridge.txt": "y",
      "p9/data/ok9.txt": "OK9",
    });
    makeTgz(okFile, { "p1/data/ok.txt": "OK1" });
    const rows = [
      { id: "id-rm", name: rmName, size: fs.statSync(rmFile).size, sha256: sha256(rmFile), createdTime: "2020-10-10T00:00:00Z", __file: rmFile },
      { id: "id-ok", name: okName, size: fs.statSync(okFile).size, sha256: sha256(okFile), createdTime: "2026-11-25T00:00:00Z", __file: okFile },
    ];

    const lines = [];
    const res = await runRmScan({ root, client: fakeClient(rows), log: (l) => lines.push(l) });
    assert.equal(res.scanned, 2);
    assert.equal(res.with_rm, 1);
    const text = lines.join("\n");
    assert.match(text, /RM-SCAN: 1\/2/);
    assert.match(text, /data\/company/);
    assert.match(text, /rm-bridge/);
    assert.doesNotMatch(text, /zzkhachhang|zzbridge/);

    const j = readState(root, "drive-rm-scan.json");
    assert.equal(j.with_rm, 1);
    assert.equal(j.scanned, 2);
    const rm = j.archives.find((a) => a.name === rmName);
    assert.ok(rm && rm.rm_count >= 2);
    assert.ok(rm.rm_roots.includes("p9/data/company"));
    assert.ok(rm.rm_roots.includes("rm-bridge"));
    assert.doesNotMatch(JSON.stringify(j), /zzkhachhang|zzbridge/);
    assert.deepEqual(fs.readdirSync(path.join(root, "tmp/drive-ls")), []);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(fix, { recursive: true, force: true });
  }
});

test("ls-archive latest: in mục sạch, ẩn tên file trong vùng RM, xoá file tải tạm", async () => {
  const root = mkroot("ls");
  const fix = mktmp("ls-fx");
  try {
    const name = "studio-20300101-0000.tgz";
    const file = path.join(fix, name);
    makeTgz(file, {
      "p9/data/company/zzkhachhang.txt": "x",
      "p9/data/ok9.txt": "OK9",
      "rm-bridge/zzbridge.txt": "y",
    });
    const rows = [{ id: "id-1", name, size: fs.statSync(file).size, sha256: sha256(file), createdTime: "2030-01-01T00:00:00Z", __file: file }];

    const lines = [];
    await runLsArchive({ root, client: fakeClient(rows), ref: "latest", log: (l) => lines.push(l) });
    const text = lines.join("\n");
    assert.match(text, /p9\/data\/ok9\.txt/);
    assert.match(text, /\[RM ẩn\] p9\/data\/company \(\d+ mục\)/);
    assert.match(text, /\[RM ẩn\] rm-bridge \(\d+ mục\)/);
    assert.doesNotMatch(text, /zzkhachhang|zzbridge/);
    assert.deepEqual(fs.readdirSync(path.join(root, "tmp/drive-ls")), []);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(fix, { recursive: true, force: true });
  }
});
