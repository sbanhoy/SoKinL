#!/usr/bin/env node
// Cấp quyền Google Drive cho DSH (account longkin93@gmail.com).
// Design: docs/superpowers/specs/2026-11-09-drive-access-design.md
// Dùng: node tools/gdrive/auth.mjs            -> in link consent
//       node tools/gdrive/auth.mjs --code X   -> đổi code, lưu .secrets/gdrive.env (600)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CRED = path.join(ROOT, ".agents/state/oauth-desktop.json");
const OUT = path.join(ROOT, ".secrets/gdrive.env");
const REDIRECT = `http://localhost:${process.env.GDRIVE_OAUTH_PORT || 8901}`;
const SCOPE = "https://www.googleapis.com/auth/drive";
const HINT = process.env.GDRIVE_LOGIN_HINT || "longkin93@gmail.com";

export function readCred() {
  const j = JSON.parse(fs.readFileSync(CRED, "utf8"));
  const c = j.installed || j.web || {};
  if (!c.client_id || !c.client_secret) throw new Error("oauth-desktop.json thiếu client_id/client_secret");
  return c;
}

export function authUrl(cred = readCred()) {
  const p = {
    client_id: cred.client_id,
    redirect_uri: REDIRECT,
    response_type: "code",
    scope: SCOPE,
    access_type: "offline",
    prompt: "consent",
    login_hint: HINT,
  };
  return "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams(p).toString();
}

export async function exchangeCode(code, { cred = readCred(), fetchImpl = fetch } = {}) {
  const res = await fetchImpl("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: cred.client_id,
      client_secret: cred.client_secret,
      redirect_uri: REDIRECT,
      grant_type: "authorization_code",
    }),
  });
  const j = await res.json();
  if (!j.refresh_token) {
    throw new Error(`đổi code lỗi: ${j.error || res.status}${j.error_description ? " — " + j.error_description : ""}`);
  }
  return j;
}

export function saveEnv(cred, refreshToken) {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(
    OUT,
    `GDRIVE_CLIENT_ID=${cred.client_id}\nGDRIVE_CLIENT_SECRET=${cred.client_secret}\nGDRIVE_REFRESH_TOKEN=${refreshToken}\n`,
    { mode: 0o600 },
  );
  fs.chmodSync(OUT, 0o600);
  return OUT;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const i = args.indexOf("--code");
  if (i < 0) {
    console.log(`Mở link này trên trình duyệt, chọn account ${HINT}, bấm Cho phép:\n`);
    console.log(authUrl());
    console.log("\nTrang sẽ báo lỗi localhost — copy đoạn sau `code=` trên thanh địa chỉ (tới trước dấu &), rồi chạy:");
    console.log("  node tools/gdrive/auth.mjs --code '<code>'");
  } else {
    const code = args[i + 1] || "";
    if (!code) {
      console.error("thiếu code");
      process.exit(2);
    }
    const cred = readCred();
    const j = await exchangeCode(code, { cred });
    const p = saveEnv(cred, j.refresh_token);
    console.log(`đã lưu token Drive vào ${path.relative(ROOT, p)} (600)`);
    console.log("kiểm account: node tools/gdrive/drive.mjs whoami");
  }
}
