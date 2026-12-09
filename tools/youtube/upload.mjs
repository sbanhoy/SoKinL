// Upload video mẫu các kit lên YouTube.
// Dùng: node tools/youtube/upload.mjs --auth | --dry-run | --limit 6 | --only farm | --resume
//       node tools/youtube/upload.mjs --only english-learning --public \
//            --playlist "SoKinL AI · Dạy con tiếng Anh" \
//            --source out/g3-samples/english-learning/master-9x16.mp4
//       Nhãn nội dung AI: mặc định BẬT. Tắt bằng --no-ai-label, bật lại rõ ràng bằng --ai-label.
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
const SCOPE = "https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/yt-analytics.readonly";
const OAUTH_PORT = Number(process.env.YT_OAUTH_PORT || 8901);
const REDIRECT = `http://127.0.0.1:${OAUTH_PORT}`;
const API = "https://www.googleapis.com/youtube/v3";
const UPLOAD = "https://www.googleapis.com/upload/youtube/v3";
const CHUNK = 8 * 1024 * 1024;

/** Đường dẫn file nguồn: tuyệt đối thì giữ nguyên, tương đối thì tính từ gốc workspace. */
export function resolveSource(source) {
  const s = String(source || "");
  return path.isAbsolute(s) ? s : path.join(ROOT, s);
}

export const PRIVACY_VALUES = ["public", "unlisted", "private"];
export const PLAYLIST_PREFIX = "SoKinL AI · ";

/** Anh Long chốt 09/11/2026: mọi kit khai madeForKids = false, kể cả kit nội dung thiếu nhi. */
export const MADE_FOR_KIDS_DEFAULT = false;

/**
 * Nhãn nội dung AI cho YouTube (status.containsSyntheticMedia).
 * Mặc định BẬT: chỉ tắt khi opts.aiLabel === false (cờ --no-ai-label).
 */
export function resolveSyntheticMedia(opts = {}) {
  return opts.aiLabel === false ? false : true;
}

export function buildTitle(_kitId, name) {
  return `${name} — video mẫu | SoKinL Studio`;
}

/** '--public' → public, '--privacy x' → x, mặc định unlisted (giữ hành vi cũ). */
export function resolvePrivacy(opts = {}) {
  const p = String(opts.privacy || "").toLowerCase();
  if (PRIVACY_VALUES.includes(p)) return p;
  return opts.public ? "public" : "unlisted";
}

/**
 * Tên Playlist cho một kit: 'english-learning' → 'SoKinL AI · Dạy con tiếng Anh'.
 * Nhận thẳng tên Playlist đã có tiền tố, hoặc tên tự do (bọc tiền tố), hoặc kitId.
 */
export function playlistNameFor(nameOrKitId, videos = {}) {
  const key = String(nameOrKitId || "").trim();
  if (!key) return null;
  if (key.startsWith(PLAYLIST_PREFIX)) return key;
  const v = videos[key];
  if (v) {
    const base = String(v.name || v.title || key)
      .replace(/\s*[—–-]\s*video mẫu.*$/i, "")
      .trim();
    return PLAYLIST_PREFIX + (base || key);
  }
  return PLAYLIST_PREFIX + key;
}

/** Mô tả YouTube: chỉ thương hiệu SoKinL AI, không lộ dấu vết đi mượn. */
export function buildDescription(video, opts = {}) {
  if (video.description) return video.description;
  const tag = String(video.kitId || opts.kitId || "").replace(/[^a-z0-9]+/gi, "");
  const hashtags = ["#SoKinLAI", tag ? `#${tag}` : "", String(video.aspect) === "9:16" ? "#Shorts" : ""]
    .filter(Boolean)
    .join(" ");
  return (
    `${video.title}\n\n` +
    `Video dọc 9:16 dựng tự động bằng SoKinL Studio: https://studio.kimminso.com\n` +
    `${hashtags}`
  );
}

export function shouldSkip(video, fileSha, opts = {}) {
  const sameSha = video && video.youtubeId && video.status === "processed" && video.sha256 === fileSha;
  if (!sameSha) return false;
  const privacy = resolvePrivacy(opts);
  // Bản đã đăng khác chế độ hiển thị thì còn phải cập nhật privacy → không bỏ qua.
  if (video.privacy && video.privacy !== privacy) return false;
  return true;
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

/* ------------------------------- Playlist & privacy ------------------------------- */

/** Liệt kê Playlist của kênh (1 quota unit). */
export async function listMyPlaylists({ token, fetchImpl = fetch }) {
  const out = [];
  let pageToken = "";
  for (let page = 0; page < 5; page++) {
    const url =
      `${API}/playlists?part=snippet&mine=true&maxResults=50` +
      (pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : "");
    const res = await fetchImpl(url, { headers: { authorization: `Bearer ${token}` } });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      return { ok: false, reason: reasonOf(j) || `playlists.list ${res.status}`, items: out };
    }
    const j = await res.json();
    for (const it of j.items || []) out.push({ id: it.id, title: it.snippet?.title || "" });
    pageToken = j.nextPageToken || "";
    if (!pageToken) break;
  }
  return { ok: true, items: out };
}

/**
 * Bảo đảm có Playlist đúng tên trên kênh: có rồi thì dùng lại, chưa có thì tạo mới.
 * Trả về { ok, playlistId, created } hoặc { ok:false, reason }.
 */
export async function ensurePlaylist({ title, token, fetchImpl = fetch, log = () => {}, privacy = "public" }) {
  if (!title) return { ok: false, reason: "playlist title rỗng" };
  const list = await listMyPlaylists({ token, fetchImpl });
  if (!list.ok) return { ok: false, reason: list.reason };
  const found = list.items.find((p) => p.title === title);
  if (found) return { ok: true, playlistId: found.id, created: false };

  const res = await fetchImpl(`${API}/playlists?part=snippet,status`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json; charset=UTF-8" },
    body: JSON.stringify({
      snippet: { title, description: "Tuyển tập video SoKinL AI — https://studio.kimminso.com" },
      status: { privacyStatus: privacy },
    }),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.id) return { ok: false, reason: reasonOf(j) || `playlists.insert ${res.status}` };
  log(`  ↳ tạo Playlist «${title}» → ${j.id}`);
  return { ok: true, playlistId: j.id, created: true };
}

/** Thêm video vào Playlist, bỏ qua nếu đã có (idempotent). */
export async function addToPlaylist({ playlistId, videoId, token, fetchImpl = fetch, log = () => {} }) {
  if (!playlistId || !videoId) return { ok: false, reason: "thiếu playlistId/videoId" };
  const checkUrl =
    `${API}/playlistItems?part=id&maxResults=1&playlistId=${encodeURIComponent(playlistId)}` +
    `&videoId=${encodeURIComponent(videoId)}`;
  const check = await fetchImpl(checkUrl, { headers: { authorization: `Bearer ${token}` } });
  if (check.ok) {
    const j = await check.json().catch(() => ({}));
    if ((j.items || []).length > 0) return { ok: true, added: false };
  }
  const res = await fetchImpl(`${API}/playlistItems?part=snippet`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json; charset=UTF-8" },
    body: JSON.stringify({
      snippet: { playlistId, resourceId: { kind: "youtube#video", videoId } },
    }),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, reason: reasonOf(j) || `playlistItems.insert ${res.status}` };
  log(`  ↳ thêm ${videoId} vào Playlist ${playlistId}`);
  return { ok: true, added: true };
}

/**
 * Đổi chế độ hiển thị của video đã có (unlisted → public / private).
 * PUT part=status thay cả khối status, nên phải gửi lại nhãn AI nếu có,
 * kẻo đổi privacy làm rơi nhãn nội dung AI.
 */
export async function setPrivacy({ videoId, privacy, token, fetchImpl = fetch, containsSyntheticMedia }) {
  const status = { privacyStatus: privacy };
  if (containsSyntheticMedia !== undefined && containsSyntheticMedia !== null) {
    status.containsSyntheticMedia = Boolean(containsSyntheticMedia);
  }
  const res = await fetchImpl(`${API}/videos?part=status`, {
    method: "PUT",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json; charset=UTF-8" },
    body: JSON.stringify({ id: videoId, status }),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, reason: reasonOf(j) || `videos.update ${res.status}` };
  return { ok: true, privacy: j.status?.privacyStatus || privacy };
}

async function insertVideo({ id, video, token, fetchImpl, readFileImpl, log, privacy, aiLabel }) {
  const file = resolveSource(video.source);
  const body = await readFileImpl(file);
  const size = body.length;
  const meta = {
    snippet: {
      title: video.title,
      description: buildDescription(video, { kitId: id }),
      categoryId: "22",
    },
    status: {
      privacyStatus: privacy || "unlisted",
      selfDeclaredMadeForKids: Boolean(video.madeForKids ?? MADE_FOR_KIDS_DEFAULT),
      containsSyntheticMedia: Boolean(aiLabel),
    },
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

export async function uploadAll(opts = {}, deps = {}) {
  const fetchImpl = deps.fetch || fetch;
  const readFileImpl = deps.readFile || ((p) => fs.promises.readFile(p));
  const log = deps.log || ((m) => console.log(m));
  const videos = deps.videos || readKitVideos(ROOT);
  const ids = (opts.only && opts.only.length ? opts.only : Object.keys(videos)).filter((id) => videos[id]);
  const limit = opts.limit && opts.limit > 0 ? opts.limit : Infinity;
  const privacy = resolvePrivacy(opts);
  const aiLabel = resolveSyntheticMedia(opts);
  const playlistTitle = opts.playlist ? playlistNameFor(opts.playlist, videos) : null;
  const result = {
    uploaded: [],
    skipped: [],
    failed: [],
    blocked: null,
    planned: [],
    privacy,
    aiLabel,
    playlistTitle,
    playlistId: null,
  };

  // Ghi đè nguồn/tiêu đề/mô tả chỉ có nghĩa khi nhắm đúng 1 kit (bản giao từng ngày).
  const single = ids.length === 1;
  function videoFor(id) {
    const v = { ...videos[id] };
    if (single && opts.source) v.source = opts.source;
    if (single && opts.title) v.title = opts.title;
    if (single && opts.description) v.description = opts.description;
    return v;
  }

  async function patchVideo(id, patch) {
    if (deps.updateVideo) return deps.updateVideo(id, patch);
    return saveVideo(id, patch);
  }

  let token = null;
  if (!opts.dryRun) token = deps.getToken ? await deps.getToken() : await getAccessToken();

  let playlistId = null;
  async function ensurePlaylistOnce() {
    if (!playlistTitle) return null;
    if (playlistId) return playlistId;
    const r = await ensurePlaylist({ title: playlistTitle, token, fetchImpl, log });
    if (!r.ok) {
      log(`FAIL playlist «${playlistTitle}» — ${r.reason}`);
      return null;
    }
    playlistId = r.playlistId;
    result.playlistId = playlistId;
    return playlistId;
  }

  for (const id of ids) {
    if (result.uploaded.length >= limit) break;
    const video = videoFor(id);
    // Đã lên kênh và xong xử lý: bỏ qua trước khi kiểm file, vì bản nguồn có thể đã được dọn.
    // Nhưng vẫn phải đồng bộ chế độ hiển thị (unlisted → public) và Playlist nếu còn thiếu.
    if (video.youtubeId && video.status === "processed" && !opts.force) {
      // Nguồn đã bị dọn (hoặc không đổi) thì coi là cùng một bản; nguồn khác sha là bản mới → đăng lại.
      const srcFile = resolveSource(video.source);
      let sameFile = true;
      if (!opts.dryRun && video.sha256 && fs.existsSync(srcFile)) {
        sameFile = (deps.sha256 ? deps.sha256(srcFile) : sha256File(srcFile)) === video.sha256;
      }
      if (opts.dryRun && fs.existsSync(srcFile) && video.sha256) {
        sameFile = (deps.sha256 ? deps.sha256(srcFile) : sha256File(srcFile)) === video.sha256;
      }
      const needPrivacy = Boolean(video.privacy) && video.privacy !== privacy;
      const needPlaylist = Boolean(playlistTitle) && video.playlistTitle !== playlistTitle;
      if (sameFile && !needPrivacy && !needPlaylist) {
        // Đã đúng mọi thứ: báo lại playlist đã ghi để log/JSON không hiện dấu "-".
        if (!result.playlistId && video.playlistId) result.playlistId = video.playlistId;
        result.skipped.push(id);
        continue;
      }
      if (sameFile && needPrivacy) {
        const r = await setPrivacy({
          videoId: video.youtubeId,
          privacy,
          token,
          fetchImpl,
          containsSyntheticMedia: aiLabel,
        });
        if (!r.ok) {
          log(`FAIL privacy ${id} — ${r.reason}`);
          result.failed.push(id);
          continue;
        }
        await patchVideo(id, { privacy });
        log(`${id} → privacy ${privacy}`);
      }
      if (sameFile && needPlaylist) {
        const pid = await ensurePlaylistOnce();
        if (pid) {
          const r = await addToPlaylist({ playlistId: pid, videoId: video.youtubeId, token, fetchImpl, log });
          if (r.ok) await patchVideo(id, { playlistId: pid, playlistTitle });
          else log(`FAIL playlist item ${id} — ${r.reason}`);
        }
      }
      if (sameFile) {
        result.skipped.push(id);
        continue;
      }
      // Khác file: rơi xuống dưới để đăng bản mới (bản cũ sẽ bị đẩy private sau khi đăng xong).
    }
    const file = resolveSource(video.source);
    if (!fs.existsSync(file)) {
      log(`MISS ${id} — không thấy ${video.source}`);
      continue;
    }
    if (deps.dryRun || opts.dryRun) {
      const mb = (fs.statSync(file).size / 1e6).toFixed(1);
      result.planned.push(id);
      log(
        `${id} · ${video.aspect} · ${mb}MB · ${video.title || buildTitle(id, id)} · ${privacy}` +
          ` · nhãn AI=${aiLabel ? "bật" : "tắt"}`,
      );
      if (playlistTitle) log(`  ↳ Playlist: «${playlistTitle}»`);
      continue;
    }
    const sha = deps.sha256 ? deps.sha256(file) : sha256File(file);
    if (shouldSkip(video, sha, opts)) {
      result.skipped.push(id);
      continue;
    }
    // Đã upload nhưng chưa xử lý xong: chỉ hỏi lại trạng thái, không đăng lần hai.
    if (video.youtubeId && video.sha256 === sha) {
      const st = await pollProcessed({
        videoId: video.youtubeId, token, fetchImpl, log,
        tries: opts.pollTries ?? 20, gapMs: opts.pollGapMs ?? 15000,
      });
      await patchVideo(id, { status: st });
      log(`${id} đã có video ${video.youtubeId} → ${st}`);
      result.skipped.push(id);
      continue;
    }
    const previousId = video.youtubeId && video.sha256 !== sha ? video.youtubeId : null;
    const up = await insertVideo({ id, video, token, fetchImpl, readFileImpl, log, privacy, aiLabel });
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
      await patchVideo(id, { status: "failed" });
      result.failed.push(id);
      continue;
    }
    const patch = {
      youtubeId: up.videoId,
      sha256: sha,
      uploadedAt: new Date().toISOString(),
      status: "pending",
      privacy,
      title: video.title,
      source: video.source,
    };
    // Bản cũ cùng kit (file khác) bị đẩy về private để kênh không có 2 bản trùng nội dung.
    if (previousId && (opts.retirePrevious || privacy === "public")) {
      const r = await setPrivacy({
        videoId: previousId,
        privacy: "private",
        token,
        fetchImpl,
        containsSyntheticMedia: aiLabel,
      });
      if (r.ok) {
        patch.previousYoutubeId = previousId;
        log(`  ↳ bản cũ ${previousId} → private`);
      }
    }
    if (playlistTitle) {
      const pid = await ensurePlaylistOnce();
      if (pid) {
        const r = await addToPlaylist({ playlistId: pid, videoId: up.videoId, token, fetchImpl, log });
        if (r.ok) {
          patch.playlistId = pid;
          patch.playlistTitle = playlistTitle;
        } else log(`FAIL playlist item ${id} — ${r.reason}`);
      }
    }
    await patchVideo(id, patch);
    result.uploaded.push(id);

    const st = await pollProcessed({
      videoId: up.videoId,
      token,
      fetchImpl,
      log,
      tries: opts.pollTries ?? 20,
      gapMs: opts.pollGapMs ?? 15000,
    });
    await patchVideo(id, { status: st });
    log(`  ↳ ${id} status=${st} · privacy=${privacy}${playlistTitle ? ` · playlist=${playlistId || "?"}` : ""}`);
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
    const descFile = val("--desc-file");
    const description = descFile
      ? fs.readFileSync(descFile, "utf8").trim()
      : val("--description") || undefined;
    const opts = {
      only,
      limit,
      dryRun: has("--dry-run"),
      public: has("--public"),
      privacy: val("--privacy") || undefined,
      playlist: val("--playlist") || undefined,
      source: val("--source") || undefined,
      title: val("--title") || undefined,
      description,
      force: has("--force"),
      retirePrevious: has("--retire-previous"),
      // Mặc định BẬT; chỉ tắt khi có --no-ai-label, --ai-label bật lại rõ ràng.
      aiLabel: has("--no-ai-label") ? false : has("--ai-label") ? true : undefined,
    };
    const r = await uploadAll(opts);
    if (has("--json")) {
      console.log(JSON.stringify({ ok: !r.blocked && r.failed.length === 0, ...r, uploaded: r.uploaded, failed: r.failed }, null, 2));
    } else if (!opts.dryRun) {
      console.log(
        `uploaded=${r.uploaded.length} skipped=${r.skipped.length} failed=${r.failed.length} ` +
          `blocked=${r.blocked || "none"} privacy=${r.privacy}` +
          (r.playlistTitle ? ` playlist=${r.playlistId || "-"}` : ""),
      );
    }
    if (r.blocked || r.failed.length) process.exitCode = 1;
  }
}
