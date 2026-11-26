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
  runUpload,
  runPrune,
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
    const c = await createDriveClient({ token: "TOKGIA", fetchImpl: fake, root });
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
  const root = mktmp("client-none");
  const c = await createDriveClient({ token: "T", fetchImpl: fake, folderName: "SoKinL-backup", root });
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

/** Drive giả trong bộ nhớ: đủ route cho ensureFolder/upload/getMeta/trash/listBackups. */
function fakeDrive({ folders = [], files = [], corrupt = false, noSha = false } = {}) {
  const st = {
    n: 0,
    folders: folders.map((f) => ({
      parents: ["root"],
      trashed: false,
      mimeType: "application/vnd.google-apps.folder",
      ...f,
    })),
    files: files.map((f) => ({
      parents: ["F1"],
      trashed: false,
      mimeType: "application/gzip",
      ...f,
      body: f.body || Buffer.from(f.name || "x"),
    })),
    sessions: {},
    corrupt,
    noSha,
  };
  const calls = [];
  const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
  const md5 = (b) => crypto.createHash("md5").update(b).digest("hex");
  const meta = (f) =>
    f.mimeType === "application/vnd.google-apps.folder"
      ? { id: f.id, name: f.name, mimeType: f.mimeType, parents: f.parents, trashed: !!f.trashed, createdTime: f.createdTime }
      : {
          id: f.id,
          name: f.name,
          mimeType: f.mimeType,
          parents: f.parents,
          trashed: !!f.trashed,
          createdTime: f.createdTime,
          size: String(f.body.length),
          md5Checksum: md5(f.body),
          ...(st.noSha ? {} : { sha256Checksum: sha(f.body) }),
        };
  const toBuf = async (b) => {
    if (b == null) return Buffer.alloc(0);
    if (typeof b === "string") return Buffer.from(b);
    if (b instanceof ArrayBuffer) return Buffer.from(new Uint8Array(b));
    if (ArrayBuffer.isView(b)) return Buffer.from(new Uint8Array(b.buffer, b.byteOffset, b.byteLength));
    if (typeof b.getReader === "function") return Buffer.from(await new Response(b).arrayBuffer());
    if (b[Symbol.asyncIterator]) {
      const cs = [];
      for await (const x of b) cs.push(Buffer.from(x));
      return Buffer.concat(cs);
    }
    return Buffer.from(String(b));
  };
  const fetchImpl = async (input, opts = {}) => {
    const url = new URL(String(input));
    const method = String(opts.method || "GET").toUpperCase();
    calls.push({ url, method });
    const q = url.searchParams.get("q") || "";

    if (url.hostname !== "www.googleapis.com") throw new Error(`fake: host lạ ${url.hostname}`);

    if (url.pathname === "/drive/v3/files" && method === "GET") {
      if (q.includes("mimeType=")) {
        const nm = (q.match(/name\s*=\s*'([^']*)'/) || [])[1];
        return Response.json({ files: st.folders.filter((f) => f.name === nm && !f.trashed).map(meta) });
      }
      const parent = (q.match(/'([^']+)'\s+in\s+parents/) || [])[1];
      return Response.json({ files: st.files.filter((f) => f.parents.includes(parent) && !f.trashed).map(meta) });
    }

    if (url.pathname === "/drive/v3/files" && method === "POST") {
      const m = JSON.parse((await toBuf(opts.body)).toString() || "{}");
      const f = {
        id: "F" + ++st.n,
        name: m.name,
        mimeType: m.mimeType,
        parents: m.parents && m.parents.length ? m.parents : ["root"],
        trashed: false,
        createdTime: new Date().toISOString(),
      };
      st.folders.push(f);
      return Response.json(meta(f));
    }

    if (url.pathname === "/upload/drive/v3/files" && method === "POST") {
      const m = JSON.parse((await toBuf(opts.body)).toString() || "{}");
      const sid = "S" + ++st.n;
      st.sessions[sid] = { name: m.name, parents: m.parents || [] };
      return new Response(null, {
        status: 200,
        headers: {
          location: `https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&upload_id=${sid}`,
        },
      });
    }

    if (method === "PUT" && url.searchParams.get("upload_id")) {
      const sess = st.sessions[url.searchParams.get("upload_id")];
      if (!sess) return Response.json({ error: { message: "phiên lạ" } }, { status: 404 });
      let body = await toBuf(opts.body);
      if (st.corrupt) {
        body = Buffer.from(body);
        body[body.length - 1] ^= 0xff;
      }
      const f = {
        id: "B" + ++st.n,
        name: sess.name,
        mimeType: "application/gzip",
        parents: sess.parents,
        trashed: false,
        createdTime: new Date().toISOString(),
        body,
      };
      st.files.push(f);
      delete st.sessions[url.searchParams.get("upload_id")];
      return Response.json(meta(f));
    }

    const mm = url.pathname.match(/^\/drive\/v3\/files\/([^/]+)$/);
    if (mm) {
      const id = decodeURIComponent(mm[1]);
      const f =
        st.folders.find((x) => x.id === id) || st.files.find((x) => x.id === id);
      if (!f) return Response.json({ error: { message: "File not found" } }, { status: 404 });
      if (method === "GET" && url.searchParams.get("alt") === "media") {
        return new Response(f.body, { status: 200 });
      }
      if (method === "GET") return Response.json(meta(f));
      if (method === "PATCH") {
        const m = JSON.parse((await toBuf(opts.body)).toString() || "{}");
        if (m.trashed !== true) return Response.json({ error: { message: "patch lạ" } }, { status: 400 });
        f.trashed = true;
        return Response.json(meta(f));
      }
    }
    throw new Error(`fake: route lạ ${method} ${url.pathname}`);
  };
  return { fetchImpl, state: st, calls };
}

test("ensureFolder: chưa có thư mục thì tạo đúng 1 ở My Drive, ghi state không chứa token", async () => {
  const root = mkroot("ensure-create");
  const fd = fakeDrive();
  try {
    const c = await createDriveClient({ token: "TOKGIA", fetchImpl: fd.fetchImpl, root });
    const id = await c.ensureFolder();
    assert.equal(id, "F1");
    assert.equal(fd.state.folders.length, 1);
    assert.deepEqual(fd.state.folders[0].parents, ["root"]);
    const st = readState(root, "drive-backup.json");
    assert.equal(st.folder_id, "F1");
    assert.equal(st.folder_name, "SoKinL-backup");
    assert.equal(st.created, true);
    assert.match(st.at, /^\d{4}-\d{2}-\d{2}T/);
    assert.deepEqual(Object.keys(st).sort(), ["at", "created", "folder_id", "folder_name"]);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("ensureFolder: dùng lại id trong state, không tạo thêm", async () => {
  const root = mkroot("ensure-state");
  const fd = fakeDrive({ folders: [{ id: "F9", name: "SoKinL-backup" }] });
  try {
    fs.writeFileSync(
      path.join(root, ".agents/state/drive-backup.json"),
      JSON.stringify({ folder_id: "F9", folder_name: "SoKinL-backup", at: "2026-11-20T00:00:00Z" }),
    );
    const c = await createDriveClient({ token: "T", fetchImpl: fd.fetchImpl, root });
    assert.equal(await c.ensureFolder(), "F9");
    assert.equal(fd.state.folders.length, 1);
    assert.ok(!fd.calls.some((x) => x.method === "POST"));
    assert.equal(readState(root, "drive-backup.json").folder_id, "F9");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("ensureFolder: state trỏ thư mục đã mất (404) hoặc JSON hỏng thì tạo lại", async () => {
  const root = mkroot("ensure-gone");
  const fd = fakeDrive();
  try {
    const p = path.join(root, ".agents/state/drive-backup.json");
    fs.writeFileSync(p, JSON.stringify({ folder_id: "FGONE", folder_name: "SoKinL-backup" }));
    const c = await createDriveClient({ token: "T", fetchImpl: fd.fetchImpl, root });
    assert.equal(await c.ensureFolder(), "F1");
    assert.equal(readState(root, "drive-backup.json").folder_id, "F1");

    fs.writeFileSync(p, "{hong json");
    const root2 = mkroot("ensure-broken");
    const fd2 = fakeDrive();
    try {
      const c2 = await createDriveClient({ token: "T", fetchImpl: fd2.fetchImpl, root: root2 });
      assert.equal(await c2.ensureFolder(), "F1");
      assert.equal(readState(root2, "drive-backup.json").folder_id, "F1");
    } finally {
      fs.rmSync(root2, { recursive: true, force: true });
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("ensureFolder: hai thư mục cùng tên thì lỗi, không tạo/upload gì", async () => {
  const root = mkroot("ensure-dup");
  const fd = fakeDrive({
    folders: [
      { id: "FA", name: "SoKinL-backup" },
      { id: "FB", name: "SoKinL-backup" },
    ],
  });
  try {
    const c = await createDriveClient({ token: "T", fetchImpl: fd.fetchImpl, root });
    await assert.rejects(() => c.ensureFolder(), /trùng tên/);
    assert.equal(fd.state.folders.length, 2);
    assert.ok(!fs.existsSync(path.join(root, ".agents/state/drive-backup.json")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("upload: resumable 2 bước, kiểm size/md5/sha256 + tải lại, xoá file tạm", async () => {
  const root = mkroot("upload-ok");
  const fd = fakeDrive({ folders: [{ id: "F1", name: "SoKinL-backup" }] });
  const file = path.join(root, "backup.tgz");
  fs.writeFileSync(file, "NOIDUNG-" + "x".repeat(5000));
  try {
    const c = await createDriveClient({ token: "T", fetchImpl: fd.fetchImpl, root });
    const res = await runUpload({ client: c, file, name: "studio-20300101-0000.tgz", root });
    assert.equal(res.ok, true, res.reason);
    assert.equal(res.folder_id, "F1");
    assert.equal(fd.state.files.length, 1);
    assert.equal(fd.state.files[0].parents[0], "F1");
    assert.equal(fd.state.files[0].body.toString(), fs.readFileSync(file, "utf8"));
    assert.ok(fd.calls.some((x) => x.url.searchParams.get("uploadType") === "resumable"));
    assert.ok(fd.calls.some((x) => x.method === "GET" && x.url.searchParams.get("alt") === "media"));
    assert.deepEqual(fs.readdirSync(path.join(root, "tmp/drive-upload-verify")), []);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("upload: Drive lưu khác byte (md5 lệch) thì FAIL, không trash/xoá gì", async () => {
  const root = mkroot("upload-fail");
  const fd = fakeDrive({ folders: [{ id: "F1", name: "SoKinL-backup" }], corrupt: true, noSha: true });
  const file = path.join(root, "backup.tgz");
  fs.writeFileSync(file, "NOIDUNG-SAI-" + "y".repeat(2000));
  try {
    const c = await createDriveClient({ token: "T", fetchImpl: fd.fetchImpl, root });
    const lines = [];
    const res = await runUpload({
      client: c,
      file,
      name: "studio-20300101-0000.tgz",
      root,
      log: (l) => lines.push(l),
    });
    assert.equal(res.ok, false);
    assert.match(res.reason, /md5/);
    assert.match(lines.join("\n"), /UPLOAD: FAIL .*giữ nguyên trên Drive, không xoá/);
    assert.ok(!fd.calls.some((x) => x.method === "PATCH"));
    assert.equal(fd.state.files[0].trashed, false);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("upload: Drive không trả sha256Checksum vẫn kiểm được bằng md5 + tải lại", async () => {
  const root = mkroot("upload-nosha");
  const fd = fakeDrive({ folders: [{ id: "F1", name: "SoKinL-backup" }], noSha: true });
  const file = path.join(root, "backup.tgz");
  fs.writeFileSync(file, "NO-SHA-" + "z".repeat(1000));
  try {
    const c = await createDriveClient({ token: "T", fetchImpl: fd.fetchImpl, root });
    const res = await runUpload({ client: c, file, name: "studio-20300101-0000.tgz", root });
    assert.equal(res.ok, true, res.reason);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("prune: mặc định tắt (không gọi Drive xoá), bật thì chỉ trash studio-* cũ, giữ 3 mới nhất", async () => {
  const root = mkroot("prune");
  const mk = (name, ageH) => ({
    id: "id-" + name,
    name,
    parents: ["F1"],
    body: Buffer.from(name),
    createdTime: new Date(Date.now() - ageH * 3600e3).toISOString(),
  });
  const fd = fakeDrive({
    folders: [{ id: "F1", name: "SoKinL-backup" }],
    files: [
      mk("studio-old-240.tgz", 240),
      mk("studio-old-264.tgz", 264),
      mk("studio-old-288.tgz", 288),
      mk("studio-old-312.tgz", 312),
      mk("studio-old-336.tgz", 336),
      mk("ghi-chu.txt", 400),
      mk("studio-new-1.tgz", 0),
      mk("studio-new-2.tgz", 0),
    ],
  });
  try {
    const c = await createDriveClient({ token: "T", fetchImpl: fd.fetchImpl, root });
    const off = [];
    const a = await runPrune({ client: c, keepDays: 1, env: {}, log: (l) => off.push(l) });
    assert.equal(a.enabled, false);
    assert.match(off.join("\n"), /PRUNE: tắt .*SOKINL_DRIVE_PRUNE=1/);
    assert.ok(!fd.calls.some((x) => x.method === "PATCH"));

    const on = [];
    const b = await runPrune({
      client: c,
      keepDays: 1,
      env: { SOKINL_DRIVE_PRUNE: "1" },
      log: (l) => on.push(l),
    });
    assert.equal(b.enabled, true);
    assert.equal(b.trashed, 4);
    assert.deepEqual(b.names.sort(), [
      "studio-old-264.tgz",
      "studio-old-288.tgz",
      "studio-old-312.tgz",
      "studio-old-336.tgz",
    ]);
    assert.match(on.join("\n"), /PRUNE: trash 4 bản/);
    const trashed = fd.state.files.filter((f) => f.trashed).map((f) => f.name).sort();
    assert.deepEqual(trashed, b.names.sort());
    assert.equal(fd.state.files.find((f) => f.name === "ghi-chu.txt").trashed, false);
    assert.equal(fd.state.files.find((f) => f.name === "studio-old-240.tgz").trashed, false);
    assert.equal(fd.state.files.find((f) => f.name === "studio-new-1.tgz").trashed, false);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
