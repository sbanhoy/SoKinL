// Upload video mẫu 41 kit lên YouTube ở chế độ unlisted.
// Dùng: node tools/youtube/upload.mjs --auth | --dry-run | --limit 6 | --only farm | --resume
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { readKitVideos } from "./build-kit-videos.mjs";

const ROOT = process.cwd();
const DATA = path.join(ROOT, "sokinl-ai/data/kit-videos.json");
const ENV_FILE = path.join(ROOT, ".agents/state/youtube.env");
const CRED_FILE = path.join(ROOT, ".agents/state/oauth-desktop.json");
const SCOPE = "https://www.googleapis.com/auth/youtube";
const OAUTH_PORT = Number(process.env.YT_OAUTH_PORT || 8901);
const REDIRECT = `http://127.0.0.1:${OAUTH_PORT}`;
const API = "https://www.googleapis.com/youtube/v3";
const UPLOAD = "https://www.googleapis.com/upload/youtube/v3";
const CHUNK = 8 * 1024 * 1024;

export function buildTitle(_kitId, name) {
  return `${name} — video mẫu | SoKinL Studio`;
}

export function shouldSkip(video, fileSha) {
  return Boolean(video && video.youtubeId && video.status === "processed" && video.sha256 === fileSha);
}

function readEnv() {
  const out = {};
  try {
    for (const line of fs.readFileSync(ENV_FILE, "utf8").split("\n")) {
      const m = line.match(/^([A-Z_]+)=(.*)$/);
      if (m) out[m[1]] = m[2];
    }
  } catch {}
  return out;
}

function sha256File(file) {
  const h = crypto.createHash("sha256");
  h.update(fs.readFileSync(file));
  return h.digest("hex");
}

async function getAccessToken() {
  const env = readEnv();
  if (!env.YOUTUBE_REFRESH_TOKEN) throw new Error("chưa có token — chạy: node tools/youtube/upload.mjs --auth");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env.YOUTUBE_CLIENT_ID,
      client_secret: env.YOUTUBE_CLIENT_SECRET,
      refresh_token: env.YOUTUBE_REFRESH_TOKEN,
      grant_type: "refresh_token",
    }),
  });
  const j = await res.json();
  if (!j.access_token) throw new Error(`refresh token lỗi: ${j.error || res.status}`);
  return j.access_token;
}

function saveVideo(id, patch) {
  const data = JSON.parse(fs.readFileSync(DATA, "utf8"));
  data[id] = { ...data[id], ...patch };
  fs.writeFileSync(DATA, JSON.stringify(data, null, 2) + "\n");
}

function reasonOf(json) {
  const e = json && json.error;
  if (!e) return null;
  const errs = e.errors || [];
  return errs[0]?.reason || e.status || null;
}

async function insertVideo({ id, video, token, fetchImpl, readFileImpl, log }) {
  const file = path.join(ROOT, video.source);
  const body = await readFileImpl(file);
  const size = body.length;
  const meta = {
    snippet: {
      title: video.title,
      description:
        `${video.title}\n\nDựng tự động bằng SoKinL Studio: https://studio.kimminso.com\n` +
        `#SoKinLAI #VideoMau #Studio`,
      categoryId: "22",
    },
    status: { privacyStatus: "unlisted", selfDeclaredMadeForKids: Boolean(video.madeForKids) },
  };
  const init = await fetchImpl(`${UPLOAD}/videos?uploadType=resumable&part=snippet,status`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json; charset=UTF-8",
      "x-upload-content-type": "video/mp4",
      "x-upload-content-length": String(size),
    },
    body: JSON.stringify(meta),
  });
  if (!init.ok) {
    const j = await init.json().catch(() => ({}));
    return { ok: false, reason: reasonOf(j) || `init ${init.status}` };
  }
  const location = init.headers.get("location");
  if (!location) return { ok: false, reason: "không có location" };

  let offset = 0;
  let last = null;
  while (offset < size) {
    const end = Math.min(offset + CHUNK, size) - 1;
    const chunk = body.subarray(offset, end + 1);
    let attempt = 0;
    for (;;) {
      const res = await fetchImpl(location, {
        method: "PUT",
        headers: {
          "content-length": String(chunk.length),
          "content-range": `bytes ${offset}-${end}/${size}`,
        },
        body: chunk,
      });
      if (res.status === 308) {
        const range = res.headers.get("range");
        offset = range ? Number(range.split("-")[1]) + 1 : end + 1;
        break;
      }
      if (res.ok) {
        const j = await res.json();
        last = j;
        offset = size;
        break;
      }
      const j = await res.json().catch(() => ({}));
      const reason = reasonOf(j);
      if (reason === "quotaExceeded") return { ok: false, reason };
      if (res.status >= 500 && attempt < 2) {
        attempt++;
        await new Promise((r) => setTimeout(r, [2000, 8000, 32000][attempt - 1]));
        continue;
      }
      return { ok: false, reason: reason || `put ${res.status}` };
    }
  }
  if (!last || !last.id) return { ok: false, reason: "upload xong nhưng không có id" };
  log(`  ↳ uploaded ${id} → ${last.id}`);
  return { ok: true, videoId: last.id };
}

async function pollProcessed({ videoId, token, fetchImpl, log, tries = 30, gapMs = 60000 }) {
  for (let i = 0; i < tries; i++) {
    const res = await fetchImpl(`${API}/videos?part=status&id=${videoId}`, {
      headers: { authorization: `Bearer ${token}` },
    });
    const j = await res.json().catch(() => ({}));
    const st = j.items?.[0]?.status?.uploadStatus;
    if (st === "processed") return "processed";
    if (st === "failed" || st === "rejected") return "failed";
    if (i < tries - 1) await new Promise((r) => setTimeout(r, gapMs));
  }
  return "pending";
}

export async function uploadAll(opts, deps = {}) {
  const fetchImpl = deps.fetch || fetch;
  const readFileImpl = deps.readFile || ((p) => fs.promises.readFile(p));
  const log = deps.log || ((m) => console.log(m));
  const videos = deps.videos || readKitVideos(ROOT);
  const ids = (opts.only && opts.only.length ? opts.only : Object.keys(videos)).filter((id) => videos[id]);
  const limit = opts.limit && opts.limit > 0 ? opts.limit : Infinity;
  const result = { uploaded: [], skipped: [], blocked: null, planned: [] };

  let token = null;
  if (!opts.dryRun) token = deps.getToken ? await deps.getToken() : await getAccessToken();

  for (const id of ids) {
    if (result.uploaded.length >= limit) break;
    const video = videos[id];
    // Đã lên kênh và xong xử lý: bỏ qua trước khi kiểm file, vì bản nguồn có thể đã được dọn.
    if (video.youtubeId && video.status === "processed") {
      result.skipped.push(id);
      continue;
    }
    const file = path.join(ROOT, video.source);
    if (!fs.existsSync(file)) {
      log(`MISS ${id} — không thấy ${video.source}`);
      continue;
    }
    if (deps.dryRun || opts.dryRun) {
      const mb = (fs.statSync(file).size / 1e6).toFixed(1);
      result.planned.push(id);
      log(`${id} · ${video.aspect} · ${mb}MB · ${video.title || buildTitle(id, id)}`);
      continue;
    }
    const sha = deps.sha256 ? deps.sha256(file) : sha256File(file);
    if (shouldSkip(video, sha)) {
      result.skipped.push(id);
      continue;
    }
    // Đã upload nhưng chưa xử lý xong: chỉ hỏi lại trạng thái, không đăng lần hai.
    if (video.youtubeId && video.sha256 === sha) {
      const st = await pollProcessed({
        videoId: video.youtubeId, token, fetchImpl, log,
        tries: opts.pollTries ?? 20, gapMs: opts.pollGapMs ?? 15000,
      });
      if (deps.updateVideo) await deps.updateVideo(id, { status: st });
      else saveVideo(id, { status: st });
      log(`${id} đã có video ${video.youtubeId} → ${st}`);
      result.skipped.push(id);
      continue;
    }
    const up = await insertVideo({ id, video, token, fetchImpl, readFileImpl, log });
    if (!up.ok) {
      if (up.reason === "quotaExceeded" || up.reason === "uploadLimitExceeded") {
        result.blocked = up.reason;
        log(
          up.reason === "uploadLimitExceeded"
            ? "DỪNG: kênh đã chạm giới hạn số video mỗi ngày. Chạy lại ngày mai (--resume). Xác minh kênh tại youtube.com/verify để nâng giới hạn."
            : "DỪNG: hết quota API ngày. Chạy lại ngày mai với --resume.",
        );
        break;
      }
      log(`FAIL ${id} — ${up.reason}`);
      if (deps.updateVideo) await deps.updateVideo(id, { status: "failed" });
      else saveVideo(id, { status: "failed" });
      continue;
    }
    const patch = {
      youtubeId: up.videoId,
      sha256: sha,
      uploadedAt: new Date().toISOString(),
      status: "pending",
    };
    if (deps.updateVideo) await deps.updateVideo(id, patch);
    else saveVideo(id, patch);
    result.uploaded.push(id);

    const st = await pollProcessed({
      videoId: up.videoId,
      token,
      fetchImpl,
      log,
      tries: opts.pollTries ?? 20,
      gapMs: opts.pollGapMs ?? 15000,
    });
    if (deps.updateVideo) await deps.updateVideo(id, { status: st });
    else saveVideo(id, { status: st });
    log(`  ↳ ${id} status=${st}`);
  }
  return result;
}

async function authFlow() {
  const cred = JSON.parse(fs.readFileSync(CRED_FILE, "utf8"));
  const c = cred.installed || cred.web || {};
  if (!c.client_id || !c.client_secret) throw new Error("oauth-desktop.json thiếu client_id/client_secret");
  const url =
    "https://accounts.google.com/o/oauth2/v2/auth?" +
    new URLSearchParams({
      client_id: c.client_id,
      redirect_uri: REDIRECT,
      response_type: "code",
      scope: SCOPE,
      access_type: "offline",
      prompt: "consent",
    }).toString();

  const code = await new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const u = new URL(req.url, REDIRECT);
      const c2 = u.searchParams.get("code");
      const err = u.searchParams.get("error");
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(`<h2>${c2 ? "Đã nhận quyền. Đóng tab này." : "Lỗi: " + (err || "không có code")}</h2>`);
      server.close();
      if (c2) resolve(c2);
      else reject(new Error(err || "không có code"));
    });
    server.listen(OAUTH_PORT, "127.0.0.1", () => {
      console.log("Mở link này để cấp quyền upload:\n" + url + "\n");
      console.log("Đang chờ callback ở " + REDIRECT + " …");
    });
  });

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: c.client_id,
      client_secret: c.client_secret,
      redirect_uri: REDIRECT,
      grant_type: "authorization_code",
    }),
  });
  const j = await res.json();
  if (!j.refresh_token) throw new Error(`không lấy được refresh_token: ${j.error || res.status}`);
  fs.mkdirSync(path.dirname(ENV_FILE), { recursive: true });
  fs.writeFileSync(
    ENV_FILE,
    `YOUTUBE_CLIENT_ID=${c.client_id}\nYOUTUBE_CLIENT_SECRET=${c.client_secret}\nYOUTUBE_REFRESH_TOKEN=${j.refresh_token}\n`,
    { mode: 0o600 },
  );
  fs.chmodSync(ENV_FILE, 0o600);
  console.log("Đã lưu token vào .agents/state/youtube.env (mode 600).");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const has = (f) => args.includes(f);
  const val = (f) => {
    const i = args.indexOf(f);
    return i >= 0 ? args[i + 1] : null;
  };
  if (has("--auth")) {
    await authFlow();
  } else {
    const only = val("--only") ? val("--only").split(",").map((s) => s.trim()).filter(Boolean) : [];
    const limit = val("--limit") ? Number(val("--limit")) : 0;
    const r = await uploadAll({ only, limit, dryRun: has("--dry-run") });
    if (!has("--dry-run")) {
      console.log(`uploaded=${r.uploaded.length} skipped=${r.skipped.length} blocked=${r.blocked || "none"}`);
    }
  }
}
