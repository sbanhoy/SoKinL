#!/usr/bin/env node
// backup-client.mjs — client Drive + nghiệp vụ cho bản sao lưu studio (P0.4 plan sokinl-tu-chay).
//
//   node tools/gdrive/backup-client.mjs list [--json]      # liệt kê bản backup (mới nhất trước)
//   node tools/gdrive/backup-client.mjs latest            # JSON bản mới nhất (không có → exit 3)
//   node tools/gdrive/backup-client.mjs get <id> <ra>     # tải 1 bản
//   node tools/gdrive/backup-client.mjs restore-test      # tải bản mới nhất → giải nén → so sha256 local
//   node tools/gdrive/backup-client.mjs ls-archive <tên|id|latest>
//   node tools/gdrive/backup-client.mjs rm-scan [<tên|id>] # CHỈ báo cáo, không xoá gì trên Drive
//
// An toàn: module KHÔNG gọi API xoá của Drive. Mọi đường dẫn tính từ vị trí file, không viết cứng.
// Nguồn token: drive.mjs (SOKINL_GDRIVE_ENV / .secrets/gdrive.env). Test tiêm client qua
// SOKINL_DRIVE_CLIENT hoặc truyền fetchImpl giả; không cần mạng.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { getToken, explainError } from "./drive.mjs";

const API = "https://www.googleapis.com/drive/v3";
const FOLDER_MIME = "application/vnd.google-apps.folder";
const SELF = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SELF, "../..");

/** Tên file được coi là bản sao lưu. */
export const BACKUP_NAME_RE = /^(studio-.+\.tgz|backup-.+\.tar\.gz)$/;

/** Vùng RM: rm-bridge, rm-snapshot, data/company, labs/vay-* (theo ranh giới "/"). */
export const RM_RE = /(?:^|\/)(?:rm-bridge|rm-snapshot|data\/company|labs\/vay-[^/]+)(?=\/|$)/;

/**
 * Gốc vùng RM của 1 mục tar (đường dẫn tới hết đoạn RM), hoặc null nếu mục sạch.
 * vd "p9/data/company/khach.txt" → "p9/data/company"; "rm-bridge/a.txt" → "rm-bridge".
 */
export function rmRootOf(entry) {
  const clean = String(entry).replace(/\/+$/, "").replace(/^\.\/+/, "");
  if (!clean) return null;
  const segs = clean.split("/");
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    if (s === "rm-bridge" || s === "rm-snapshot") return segs.slice(0, i + 1).join("/");
    if (s === "data" && segs[i + 1] === "company") return segs.slice(0, i + 2).join("/");
    if (s === "labs" && /^vay-/.test(segs[i + 1] || "")) return segs.slice(0, i + 2).join("/");
  }
  return null;
}

/**
 * Client Drive thật. Chỉ dùng GET (không có create/update/delete).
 * @param {{token?: string, fetchImpl?: Function, folderId?: string, folderName?: string}} opts
 */
export async function createDriveClient({
  token,
  fetchImpl = fetch,
  folderId = process.env.SOKINL_BACKUP_FOLDER_ID,
  folderName = "SoKinL-backup",
} = {}) {
  if (!token) throw new Error("thiếu token Drive — chạy: node tools/gdrive/auth.mjs");
  let cachedFolderId = folderId || null;

  const headers = { authorization: `Bearer ${token}` };

  async function call(url) {
    const res = await fetchImpl(url, { headers });
    if (!res.ok) throw new Error(explainError(res.status, await res.text()));
    return res;
  }

  async function json(url) {
    const res = await call(url);
    const text = await res.text();
    if (!text) return {};
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`Drive trả JSON hỏng: ${text.slice(0, 120)}`);
    }
  }

  async function folder() {
    if (cachedFolderId) return cachedFolderId;
    const query = `name='${folderName}' and mimeType='${FOLDER_MIME}' and trashed=false`;
    const url =
      `${API}/files?q=${encodeURIComponent(query)}` +
      `&fields=${encodeURIComponent("files(id,name)")}&pageSize=10`;
    const j = await json(url);
    const hit = (j.files || [])[0];
    if (!hit || !hit.id) {
      throw new Error(
        `không thấy thư mục "${folderName}" trên Drive của token này — tạo thư mục hoặc đặt SOKINL_BACKUP_FOLDER_ID`,
      );
    }
    cachedFolderId = hit.id;
    return cachedFolderId;
  }

  async function listBackups() {
    const parent = await folder();
    const query = `'${parent}' in parents and trashed=false`;
    const fields = "nextPageToken,files(id,name,size,sha256Checksum,createdTime,mimeType)";
    const out = [];
    let pageToken = null;
    do {
      let url =
        `${API}/files?q=${encodeURIComponent(query)}` +
        `&fields=${encodeURIComponent(fields)}&pageSize=1000`;
      if (pageToken) url += `&pageToken=${encodeURIComponent(pageToken)}`;
      const j = await json(url);
      for (const f of j.files || []) {
        if (!f || typeof f.name !== "string" || !BACKUP_NAME_RE.test(f.name)) continue;
        out.push({
          id: f.id,
          name: f.name,
          size: f.size == null ? 0 : Number(f.size),
          sha256: f.sha256Checksum == null ? null : f.sha256Checksum,
          createdTime: f.createdTime,
        });
      }
      pageToken = j.nextPageToken || null;
    } while (pageToken);
    out.sort((a, b) => (Date.parse(b.createdTime) || 0) - (Date.parse(a.createdTime) || 0));
    return out;
  }

  async function download(id, outPath) {
    const res = await call(`${API}/files/${encodeURIComponent(id)}?alt=media`);
    const dest = path.resolve(outPath);
    await fs.promises.mkdir(path.dirname(dest), { recursive: true });
    const part = `${dest}.part`;
    const body = res.body;
    if (body && typeof body.getReader === "function") {
      await pipeline(Readable.fromWeb(body), fs.createWriteStream(part));
    } else {
      fs.writeFileSync(part, Buffer.from(await res.arrayBuffer()));
    }
    fs.renameSync(part, dest);
    return dest;
  }

  return { listBackups, download };
}

/** Client: dùng SOKINL_DRIVE_CLIENT (client giả/chèn) nếu có, không thì Drive thật. */
export async function loadClient() {
  const custom = process.env.SOKINL_DRIVE_CLIENT;
  if (custom) {
    const mod = await import(pathToFileURL(path.resolve(custom)).href);
    if (typeof mod.createClient !== "function") {
      throw new Error(`SOKINL_DRIVE_CLIENT thiếu export createClient(): ${custom}`);
    }
    return await mod.createClient();
  }
  return createDriveClient({ token: await getToken() });
}

/** Lọc BACKUP_NAME_RE + sắp mới nhất trước (client giả có thể trả mọi file, sai thứ tự). */
export async function listBackupsSorted(client) {
  const rows = (await client.listBackups()) || [];
  return rows
    .filter((r) => r && typeof r.name === "string" && BACKUP_NAME_RE.test(r.name))
    .map((r) => ({
      id: String(r.id),
      name: r.name,
      size: Number(r.size) || 0,
      sha256: r.sha256 == null ? null : String(r.sha256),
      createdTime: r.createdTime,
    }))
    .sort((a, b) => (Date.parse(b.createdTime) || 0) - (Date.parse(a.createdTime) || 0));
}

/** Chọn bản theo tên, id, hoặc "latest". */
export async function resolveBackup(rows, ref) {
  if (!ref || ref === "latest") {
    if (!rows.length) throw new Error("Drive không có bản backup nào");
    return rows[0];
  }
  const hit = rows.find((r) => r.name === ref || r.id === ref);
  if (!hit) throw new Error(`không thấy bản "${ref}" trên Drive`);
  return hit;
}

export function sha256FileSync(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

async function sha256File(file) {
  const h = crypto.createHash("sha256");
  for await (const chunk of fs.createReadStream(file)) h.update(chunk);
  return h.digest("hex");
}

/** sha256 của "bản local" cùng tên: dòng trong index.tsv và/hoặc file trong .agents/backups/drive. */
export function localBackupShas(root, name) {
  const dir = path.join(root, ".agents/backups/drive");
  const out = [];
  try {
    const raw = fs.readFileSync(path.join(dir, "index.tsv"), "utf8");
    for (const line of raw.split("\n")) {
      if (!line.trim()) continue;
      const cols = line.split("\t");
      const sha = String(cols[1] || "").trim().toLowerCase();
      if (cols[0] === name && /^[0-9a-f]{64}$/.test(sha)) out.push({ from: "index.tsv", sha });
    }
  } catch {}
  const file = path.join(dir, name);
  try {
    if (fs.lstatSync(file).isFile()) out.push({ from: "file", sha: sha256FileSync(file) });
  } catch {}
  return out;
}

function countTree(dir) {
  let n = 0;
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    if (d.isDirectory()) n += 1 + countTree(path.join(dir, d.name));
    else n += 1;
  }
  return n;
}

export function tarList(file) {
  const raw = execFileSync("tar", ["-tzf", file], {
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  });
  return raw.split("\n").filter((l) => l.trim() !== "");
}

/**
 * restore-test: tải bản mới nhất từ Drive, giải nén vào tmp/restore-test/extract, so sha256 với
 * bản local. Luôn ghi .agents/state/restore-test.json (PASS lẫn FAIL).
 */
export async function runRestoreTest({ root = ROOT, client, now = new Date(), log = () => {} } = {}) {
  const at = now instanceof Date ? now : new Date(now);
  const dir = path.join(root, "tmp/restore-test");
  const statePath = path.join(root, ".agents/state/restore-test.json");
  const res = {
    ok: false,
    at: at.toISOString(),
    epoch: Math.floor(at.getTime() / 1000),
    name: null,
    drive_id: null,
    sha256: null,
    files: 0,
    reason: "",
  };

  const finish = (reason) => {
    if (reason) {
      res.ok = false;
      res.reason = reason;
    }
    try {
      fs.mkdirSync(path.dirname(statePath), { recursive: true });
      fs.writeFileSync(statePath, JSON.stringify(res, null, 2) + "\n");
    } catch (e) {
      log(`(không ghi được ${statePath}: ${e.message})`);
    }
    log(
      res.ok
        ? `RESTORE-TEST: PASS ${res.name} sha256 ${String(res.sha256).slice(0, 16)}… ${res.files} mục`
        : `RESTORE-TEST: FAIL ${res.reason}`,
    );
    return res;
  };

  try {
    const c = client || (await loadClient());
    const backups = await listBackupsSorted(c);
    if (!backups.length) return finish("Drive không có bản backup nào khớp tên");
    const b = backups[0];
    res.name = b.name;
    res.drive_id = b.id;

    fs.rmSync(dir, { recursive: true, force: true });
    const extract = path.join(dir, "extract");
    fs.mkdirSync(extract, { recursive: true });
    const file = path.join(dir, b.name);
    await c.download(b.id, file);

    const sha = await sha256File(file);
    res.sha256 = sha;
    if (b.sha256 && b.sha256.toLowerCase() !== sha) {
      return finish(
        `sha256 Drive (${b.sha256.slice(0, 16)}…) ≠ bản tải về (${sha.slice(0, 16)}…)`,
      );
    }

    const local = localBackupShas(root, b.name);
    if (!local.length) {
      return finish(`không có bản local để so (${b.name} không có trong .agents/backups/drive)`);
    }
    const bad = local.find((l) => l.sha !== sha);
    if (bad) {
      return finish(
        `bản local (${bad.from}) ≠ bản tải về: ${bad.sha.slice(0, 16)}… ≠ ${sha.slice(0, 16)}…`,
      );
    }

    try {
      execFileSync("tar", ["-xzf", file, "-C", extract], { stdio: ["ignore", "pipe", "pipe"] });
    } catch (e) {
      const detail = String(e.stderr || e.message || "").trim().split("\n")[0];
      return finish(`giải nén lỗi${detail ? `: ${detail}` : ""}`);
    }
    res.files = countTree(extract);
    res.ok = true;
    return finish("");
  } catch (e) {
    return finish(e.message || String(e));
  }
}

async function downloadTo(root, client, b) {
  const dir = path.join(root, "tmp/drive-ls");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, b.name);
  await client.download(b.id, file);
  return file;
}

/** ls-archive: in từng mục tar; mục thuộc vùng RM chỉ in gốc + số đếm, KHÔNG in tên file. */
export async function runLsArchive({ root = ROOT, client, ref, log = () => {} } = {}) {
  const c = client || (await loadClient());
  const rows = await listBackupsSorted(c);
  const b = await resolveBackup(rows, ref);
  const file = await downloadTo(root, c, b);
  try {
    const entries = tarList(file);
    const roots = new Map();
    for (const e of entries) {
      const r = rmRootOf(e);
      if (!r) {
        log(e);
        continue;
      }
      roots.set(r, (roots.get(r) || 0) + 1);
    }
    for (const [r, n] of [...roots.entries()].sort((x, y) => (x[0] < y[0] ? -1 : 1))) {
      log(`[RM ẩn] ${r} (${n} mục)`);
    }
    return entries.length;
  } finally {
    fs.rmSync(file, { force: true });
  }
}

/** rm-scan: báo cáo archive nào còn vùng RM. Chỉ đọc + tải về máy, không xoá gì trên Drive. */
export async function runRmScan({ root = ROOT, client, ref = null, log = () => {} } = {}) {
  const c = client || (await loadClient());
  const rows = await listBackupsSorted(c);
  const targets = ref ? [await resolveBackup(rows, ref)] : rows;
  const archives = [];
  let withRm = 0;

  for (const b of targets) {
    const file = await downloadTo(root, c, b);
    let entries;
    try {
      entries = tarList(file);
    } catch (e) {
      throw new Error(`không liệt kê được archive ${b.name}: ${e.message}`);
    } finally {
      fs.rmSync(file, { force: true });
    }
    const roots = new Map();
    let rmCount = 0;
    for (const e of entries) {
      const r = rmRootOf(e);
      if (!r) continue;
      rmCount += 1;
      roots.set(r, (roots.get(r) || 0) + 1);
    }
    const rmRoots = [...roots.keys()].sort();
    if (rmCount > 0) withRm += 1;
    archives.push({
      name: b.name,
      id: b.id,
      entries: entries.length,
      rm_count: rmCount,
      rm_roots: rmRoots,
    });
    log(
      rmCount > 0
        ? `RM ${b.name}: ${rmCount} mục RM [${rmRoots.join(", ")}]`
        : `OK ${b.name}: 0 mục RM`,
    );
  }

  const statePath = path.join(root, ".agents/state/drive-rm-scan.json");
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(
    statePath,
    JSON.stringify(
      { at: new Date().toISOString(), scanned: targets.length, with_rm: withRm, archives },
      null,
      2,
    ) + "\n",
  );
  log(`RM-SCAN: ${withRm}/${targets.length} bản có RM (chỉ báo cáo, không xoá)`);
  return { scanned: targets.length, with_rm: withRm, archives };
}

async function main(argv) {
  const cmd = argv[0];
  const client = await loadClient();

  if (cmd === "list") {
    const rows = await listBackupsSorted(client);
    if (argv.includes("--json")) {
      process.stdout.write(JSON.stringify(rows, null, 2) + "\n");
    } else {
      for (const r of rows) process.stdout.write(`${r.name}\t${r.size}\t${r.createdTime}\t${r.id}\n`);
    }
    return 0;
  }
  if (cmd === "latest") {
    const rows = await listBackupsSorted(client);
    if (!rows.length) {
      console.error("không có bản backup nào trên Drive");
      return 3;
    }
    process.stdout.write(JSON.stringify(rows[0], null, 2) + "\n");
    return 0;
  }
  if (cmd === "get") {
    if (!argv[1] || !argv[2]) throw new Error("dùng: get <id> <ra>");
    process.stdout.write((await client.download(argv[1], argv[2])) + "\n");
    return 0;
  }
  if (cmd === "restore-test") {
    const res = await runRestoreTest({ client, log: (l) => console.log(l) });
    return res.ok ? 0 : 1;
  }
  if (cmd === "ls-archive") {
    if (!argv[1]) throw new Error("dùng: ls-archive <tên|id|latest>");
    await runLsArchive({ client, ref: argv[1], log: (l) => console.log(l) });
    return 0;
  }
  if (cmd === "rm-scan") {
    await runRmScan({ client, ref: argv[1] || null, log: (l) => console.log(l) });
    return 0;
  }
  console.error(
    "lệnh: list [--json] | latest | get <id> <ra> | restore-test | ls-archive <tên|id|latest> | rm-scan [<tên|id>]",
  );
  return 2;
}

const invokedPath = process.argv[1] ? fs.realpathSync(process.argv[1]) : "";
const selfPath = fs.realpathSync(fileURLToPath(import.meta.url));
if (invokedPath && path.resolve(invokedPath) === path.resolve(selfPath)) {
  main(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code || 0;
    })
    .catch((e) => {
      console.error(e.message || String(e));
      process.exitCode = 1;
    });
}
