#!/usr/bin/env node
// Drive REST v3 cho DSH, dùng token riêng .secrets/gdrive.env (account longkin93@gmail.com).
// Design: docs/superpowers/specs/2026-11-09-drive-access-design.md
//
//   node tools/gdrive/drive.mjs whoami
//   node tools/gdrive/drive.mjs list <folderId>
//   node tools/gdrive/drive.mjs tree <folderId> [--depth 2]
//   node tools/gdrive/drive.mjs get <fileId> <pathRa>
//   node tools/gdrive/drive.mjs put <pathLocal> <folderId> [--name "tên"]
//   node tools/gdrive/drive.mjs mkdir <tên> <folderIdCha>
//   node tools/gdrive/drive.mjs rm <fileId> --yes
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ENV_FILE = process.env.SOKINL_GDRIVE_ENV || path.join(ROOT, ".secrets/gdrive.env");
const API = "https://www.googleapis.com/drive/v3";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3";
const FOLDER = "application/vnd.google-apps.folder";

function readEnv() {
  const out = {};
  let raw = "";
  try {
    raw = fs.readFileSync(ENV_FILE, "utf8");
  } catch {
    throw new Error(`chưa có token Drive — chạy: node tools/gdrive/auth.mjs`);
  }
  for (const line of raw.split("\n")) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m) out[m[1]] = m[2];
  }
  if (!out.GDRIVE_REFRESH_TOKEN) throw new Error(`chưa có token — chạy: node tools/gdrive/auth.mjs`);
  return out;
}

export async function getToken({ fetchImpl = fetch, env = readEnv() } = {}) {
  const res = await fetchImpl("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env.GDRIVE_CLIENT_ID,
      client_secret: env.GDRIVE_CLIENT_SECRET,
      refresh_token: env.GDRIVE_REFRESH_TOKEN,
      grant_type: "refresh_token",
    }),
  });
  const j = await res.json();
  if (!j.access_token) throw new Error(`refresh token lỗi: ${j.error || res.status}`);
  return j.access_token;
}

/** Lỗi Drive → thông điệp tiếng Việt đọc được, kèm việc phải làm. */
export function explainError(status, body) {
  let j = null;
  try {
    j = JSON.parse(body);
  } catch {}
  const e = (j && j.error) || {};
  const msg = e.message || "";
  const reason = (e.errors && e.errors[0] && e.errors[0].reason) || e.status || "";
  if (/has not been used in project|accessNotConfigured|is disabled/i.test(msg)) {
    const proj = (msg.match(/project (\d+)/) || [])[1] || "";
    return `Drive API chưa bật${proj ? ` trên project ${proj}` : ""} — bật tại https://console.developers.google.com/apis/api/drive.googleapis.com/overview${proj ? `?project=${proj}` : ""}`;
  }
  if (/insufficient authentication scopes|insufficientPermissions/i.test(msg + reason)) {
    return "token thiếu scope drive — chạy lại: node tools/gdrive/auth.mjs";
  }
  if (/invalid_grant/i.test(msg)) return "refresh token chết/bị thu hồi — chạy lại: node tools/gdrive/auth.mjs";
  return `Drive lỗi ${status}${reason ? ` (${reason})` : ""}: ${msg || body.slice(0, 200)}`;
}

async function api(token, method, url, body, { fetchImpl = fetch } = {}) {
  const headers = { authorization: `Bearer ${token}` };
  if (body && !(body instanceof Buffer)) {
    headers["content-type"] = "application/json";
    body = JSON.stringify(body);
  }
  const res = await fetchImpl(url, { method, headers, body });
  if (!res.ok) throw new Error(explainError(res.status, await res.text()));
  const text = await res.text();
  return text ? JSON.parse(text) : {};
}

const q = encodeURIComponent;

export async function whoami(token, deps) {
  const r = await api(token, "GET", `${API}/about?fields=user(displayName,emailAddress)`, null, deps);
  return r.user;
}

export async function listFolder(token, folderId, deps) {
  const fields = "files(id,name,mimeType,size,modifiedTime),nextPageToken";
  const url = `${API}/files?q=${q(`'${folderId}' in parents and trashed=false`)}&fields=${q(fields)}&pageSize=200&orderBy=name`;
  const r = await api(token, "GET", url, null, deps);
  return r.files || [];
}

export async function tree(token, folderId, { depth = 2, deps = {}, log = () => {} } = {}) {
  const rows = [];
  const walk = async (id, prefix, d) => {
    if (d > depth) return;
    const items = await listFolder(token, id, deps);
    for (const f of items) {
      const folder = f.mimeType === FOLDER;
      rows.push({ path: prefix + f.name, kind: folder ? "folder" : "file", id: f.id, size: f.size ? Number(f.size) : null });
      log(`${folder ? "[D]" : "   "} ${prefix}${f.name}${f.size ? ` (${(Number(f.size) / 1048576).toFixed(1)} MB)` : ""}`);
      if (folder) await walk(f.id, prefix + f.name + "/", d + 1);
    }
  };
  await walk(folderId, "", 0);
  return rows;
}

export async function download(token, fileId, outPath, deps = {}) {
  const res = await (deps.fetchImpl || fetch)(`${API}/files/${fileId}?alt=media`, {
    headers: { authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(explainError(res.status, await res.text()));
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, Buffer.from(await res.arrayBuffer()));
  return outPath;
}

export async function mkdir(token, name, parentId, deps) {
  return api(token, "POST", `${API}/files?fields=id,name`, { name, mimeType: FOLDER, parents: [parentId] }, deps);
}

export async function upload(token, localPath, parentId, { name, deps = {} } = {}) {
  const buf = fs.readFileSync(localPath);
  const meta = { name: name || path.basename(localPath), parents: [parentId] };
  const boundary = "dsh" + Math.random().toString(36).slice(2);
  const head =
    `--${boundary}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n` +
    `--${boundary}\r\ncontent-type: application/octet-stream\r\n\r\n`;
  const tail = `\r\n--${boundary}--`;
  const body = Buffer.concat([Buffer.from(head, "utf8"), buf, Buffer.from(tail, "utf8")]);
  const res = await (deps.fetchImpl || fetch)(`${UPLOAD}/files?uploadType=multipart&fields=id,name,size,md5Checksum`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": `multipart/related; boundary=${boundary}` },
    body,
  });
  if (!res.ok) throw new Error(explainError(res.status, await res.text()));
  return res.json();
}

export async function remove(token, fileId, deps) {
  await api(token, "DELETE", `${API}/files/${fileId}`, null, deps);
  return { removed: fileId };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2);
  const cmd = a[0];
  const flag = (f) => {
    const i = a.indexOf(f);
    return i >= 0 ? a[i + 1] : null;
  };
  try {
    const token = await getToken();
    if (cmd === "whoami") console.log(JSON.stringify(await whoami(token), null, 2));
    else if (cmd === "list") for (const f of await listFolder(token, a[1])) console.log(`${f.mimeType === FOLDER ? "[D]" : "   "} ${f.name}\t${f.id}`);
    else if (cmd === "tree") await tree(token, a[1], { depth: Number(flag("--depth") || 2), log: console.log });
    else if (cmd === "get") console.log(await download(token, a[1], a[2]));
    else if (cmd === "put") console.log(JSON.stringify(await upload(token, a[1], a[2], { name: flag("--name") }), null, 1));
    else if (cmd === "mkdir") console.log(JSON.stringify(await mkdir(token, a[1], a[2]), null, 1));
    else if (cmd === "rm") {
      if (!a.includes("--yes")) throw new Error("xoá cần --yes");
      console.log(JSON.stringify(await remove(token, a[1])));
    } else {
      console.log("lệnh: whoami | list <folderId> | tree <folderId> [--depth N] | get <fileId> <path> | put <path> <folderId> [--name] | mkdir <tên> <folderId> | rm <fileId> --yes");
      process.exitCode = 2;
    }
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
