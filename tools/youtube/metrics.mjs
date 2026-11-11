// Kéo số liệu thực chiến YouTube (Public) và quy đổi thành điểm 4.0/10 trong
// .agents/state/sokinl-intelligence-ledger.json.
//
// Dùng:
//   node tools/youtube/metrics.mjs --kit english-learning            # ghi vào ledger
//   node tools/youtube/metrics.mjs --kit english-learning --json     # chỉ in JSON
//   node tools/youtube/metrics.mjs --ids VID1,VID2 --dry-run
//   node tools/youtube/metrics.mjs --playlist "SoKinL AI · Dạy con tiếng Anh"
//
// Nguồn số liệu:
//   1. YouTube Data API videos.list (part=statistics,contentDetails,snippet,status) — luôn có,
//      quota 1 unit, cho viewCount / likeCount / commentCount / thời lượng / privacy.
//   2. YouTube Analytics API (averageViewDuration, averageViewPercentage) — cần scope
//      `yt-analytics.readonly`. Token hiện tại chỉ có scope `youtube`, nên phần này tự
//      bỏ qua và ghi `analyticsAvailable: false`; điểm được chuẩn hoá lại đủ 4.0.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const ENV_FILE = path.join(ROOT, ".agents/state/youtube.env");
const LEDGER_FILE = path.join(ROOT, ".agents/state/sokinl-intelligence-ledger.json");
const DATA = path.join(ROOT, "sokinl-ai/data/kit-videos.json");
const API = "https://www.googleapis.com/youtube/v3";
const ANALYTICS = "https://youtubeanalytics.googleapis.com/v2/reports";

export const MAX_POINTS = 4.0;
/** Ngưỡng "đạt tối đa" của từng thành phần — đổi ở đây là đổi toàn bộ cách chấm. */
export const TARGETS = {
  viewsPerVideo: 2000, // 2.000 view/video là kịch trần phần view
  likeRate: 0.05, // 5% người xem thả tim
  commentRate: 0.005, // 0,5% người xem bình luận
  retention: 0.6, // xem trung bình 60% thời lượng là kịch trần
  retentionBaseline: 0.15, // dưới 15% coi như 0 điểm phần giữ chân
};

const clamp01 = (x) => Math.max(0, Math.min(1, x));

export function parseDurationSec(iso) {
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/.exec(String(iso || ""));
  if (!m) return 0;
  const [, d, h, mi, s] = m;
  return (
    Number(d || 0) * 86400 + Number(h || 0) * 3600 + Number(mi || 0) * 60 + Number(s || 0)
  );
}

export function readEnv() {
  const out = {};
  try {
    for (const line of fs.readFileSync(ENV_FILE, "utf8").split("\n")) {
      const m = line.match(/^([A-Z_]+)=(.*)$/);
      if (m) out[m[1]] = m[2];
    }
  } catch {}
  return out;
}

export async function getAccessToken(env = readEnv()) {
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

/** Chuẩn hoá một item videos.list thành bản ghi gọn để chấm điểm + lưu ledger. */
export function normalizeVideo(item) {
  const st = item.statistics || {};
  const sn = item.snippet || {};
  return {
    videoId: item.id,
    title: sn.title || "",
    publishedAt: sn.publishedAt || null,
    privacy: item.status?.privacyStatus || "unknown",
    views: Number(st.viewCount || 0),
    likes: Number(st.likeCount || 0),
    comments: Number(st.commentCount || 0),
    durationSec: parseDurationSec(item.contentDetails?.duration),
  };
}

/**
 * Chấm điểm 4.0 từ số liệu thật: view 1.5 + tym 0.75 + comment 0.75 + giữ chân 1.0.
 * Không có Analytics thì phần giữ chân đứng ở 0, trần thực tế là 3.0/4.0 —
 * muốn đủ thang thì cấp lại quyền với scope yt-analytics.readonly.
 */
export function scoreFromStats(videos, opts = {}) {
  const analytics = opts.analytics || null; // { averageViewDurationSec, averageViewPercentage }
  const list = Array.isArray(videos) ? videos.filter((v) => v && v.videoId) : [];
  const n = list.length;
  const totals = list.reduce(
    (a, v) => ({
      views: a.views + (v.views || 0),
      likes: a.likes + (v.likes || 0),
      comments: a.comments + (v.comments || 0),
      durationSec: a.durationSec + (v.durationSec || 0),
    }),
    { views: 0, likes: 0, comments: 0, durationSec: 0 },
  );
  const likeRate = totals.views > 0 ? totals.likes / totals.views : 0;
  const commentRate = totals.views > 0 ? totals.comments / totals.views : 0;
  const viewsTarget = Math.max(1, TARGETS.viewsPerVideo * Math.max(1, n));
  const viewsScore = 1.5 * clamp01(Math.log10(1 + totals.views) / Math.log10(1 + viewsTarget));
  const likeScore = 0.75 * clamp01(likeRate / TARGETS.likeRate);
  const commentScore = 0.75 * clamp01(commentRate / TARGETS.commentRate);

  const retention =
    analytics && Number.isFinite(Number(analytics.retention))
      ? Number(analytics.retention)
      : null;
  let retentionScore = 0;
  if (retention !== null) {
    retentionScore =
      1.0 * clamp01((retention - TARGETS.retentionBaseline) / (TARGETS.retention - TARGETS.retentionBaseline));
  }
  const subtotal = Math.min(MAX_POINTS, viewsScore + likeScore + commentScore + retentionScore);
  return {
    videoCount: n,
    totalViews: totals.views,
    totalLikes: totals.likes,
    totalComments: totals.comments,
    totalDurationSec: totals.durationSec,
    likeRate: Number(likeRate.toFixed(4)),
    commentRate: Number(commentRate.toFixed(4)),
    retention: retention === null ? null : Number(retention.toFixed(4)),
    analyticsAvailable: retention !== null,
    breakdown: {
      views: Number(viewsScore.toFixed(2)), // tối đa 1.5
      likes: Number(likeScore.toFixed(2)), // tối đa 0.75
      comments: Number(commentScore.toFixed(2)), // tối đa 0.75
      retention: Number(retentionScore.toFixed(2)), // tối đa 1.0 (0 khi không có Analytics)
    },
    subtotal: Number(subtotal.toFixed(2)),
    maxPoints: MAX_POINTS,
    note:
      retention === null
        ? "Chưa có YouTube Analytics (token thiếu scope yt-analytics.readonly) — 1.0 điểm giữ chân tính 0 nên trần hiện tại là 3.0/4.0."
        : undefined,
   };
}

/* ------------------------------- API calls ------------------------------- */

export async function fetchVideos(ids, { token, fetchImpl = fetch } = {}) {
  const out = [];
  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50);
    const url = `${API}/videos?part=snippet,statistics,contentDetails,status&id=${batch.map(encodeURIComponent).join(",")}`;
    const res = await fetchImpl(url, { headers: { authorization: `Bearer ${token}` } });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`videos.list lỗi: ${j.error?.errors?.[0]?.reason || res.status}`);
    for (const it of j.items || []) out.push(normalizeVideo(it));
  }
  return out;
}

export async function fetchPlaylistVideoIds(playlistId, { token, fetchImpl = fetch } = {}) {
  const ids = [];
  let pageToken = "";
  for (let page = 0; page < 10; page++) {
    const url =
      `${API}/playlistItems?part=contentDetails&maxResults=50&playlistId=${encodeURIComponent(playlistId)}` +
      (pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : "");
    const res = await fetchImpl(url, { headers: { authorization: `Bearer ${token}` } });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`playlistItems.list lỗi: ${j.error?.errors?.[0]?.reason || res.status}`);
    for (const it of j.items || []) {
      const id = it.contentDetails?.videoId;
      if (id) ids.push(id);
    }
    pageToken = j.nextPageToken || "";
    if (!pageToken) break;
  }
  return ids;
}

/** Analytics: trả { averageViewDurationSec, retention } hoặc null nếu không đủ quyền. */
export async function fetchAnalytics(ids, { token, fetchImpl = fetch } = {}) {
  if (!ids.length) return { available: false, reason: "không có video" };
  const end = new Date();
  const start = new Date(end.getTime() - 90 * 86400 * 1000);
  const ymd = (d) => d.toISOString().slice(0, 10);
  const url =
    `${ANALYTICS}?ids=channel%3D%3DMINE&startDate=${ymd(start)}&endDate=${ymd(end)}` +
    `&metrics=averageViewDuration,averageViewPercentage&dimensions=video` +
    `&filters=${encodeURIComponent(`video==${ids.join(",")}`)}`;
  const res = await fetchImpl(url, { headers: { authorization: `Bearer ${token}` } });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) {
    const reason = j.error?.errors?.[0]?.reason || `analytics ${res.status}`;
    return {
      available: false,
      reason,
      hint:
        reason === "accessNotConfigured"
          ? "Google Cloud project chưa BẬT YouTube Analytics API — bật tại https://console.cloud.google.com/apis/library/youtubeanalytics.googleapis.com rồi chạy lại."
          : reason === "insufficientPermissions" || reason === "forbidden"
            ? "Token thiếu scope yt-analytics.readonly — chạy: node tools/youtube/upload.mjs --auth"
            : "Analytics chưa trả dữ liệu cho video này (video mới đăng thường cần 24–48h).",
    };
  }
  const rows = j.rows || [];
  let durSum = 0;
  let durWeight = 0;
  let pctSum = 0;
  let pctWeight = 0;
  for (const r of rows) {
    // [videoId, averageViewDuration, averageViewPercentage]
    const dur = Number(r[1] || 0);
    const pct = Number(r[2] || 0);
    durSum += dur;
    pctSum += pct;
    durWeight += 1;
    pctWeight += 1;
  }
  if (!pctWeight) return { available: false, reason: "chưa có dữ liệu Analytics (video mới đăng)" };
  return {
    available: true,
    averageViewDurationSec: durSum / durWeight,
    retention: pctSum / pctWeight / 100,
    sampleVideos: pctWeight,
  };
}

/* ------------------------------- Ledger ------------------------------- */

export function readLedger(file = LEDGER_FILE) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/** Ngày VN (YYYY-MM-DD) của một ISO timestamp. */
function vnDay(iso) {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short" }).format(new Date(iso));
  } catch {
    return null;
  }
}

/**
 * Cụm chủ đề (góc kể) của một video: ưu tiên field gắn sẵn, không có thì tra bài học cùng ngày + kit.
 * Trả null nếu không xác định được, để không bịa cụm.
 */
export function clusterForVideo(video, ledger, kitId = null) {
  if (video?.topicCluster) return String(video.topicCluster);
  const day = video?.publishedAt ? vnDay(video.publishedAt) : null;
  if (!day) return null;
  const lessons = Array.isArray(ledger?.dailyLessonsLearned) ? ledger.dailyLessonsLearned : [];
  for (let i = lessons.length - 1; i >= 0; i--) {
    const l = lessons[i];
    if (!l || !l.topicCluster) continue;
    if (kitId && l.kitId !== kitId) continue;
    if (l.date === day) return String(l.topicCluster);
  }
  return null;
}

/** Cộng dồn số liệu theo cụm chủ đề. Chỉ tính `score` khi có >= 3 video để không bịa từ 1 mẫu. */
function accumulateTopicClusters(ledger, videos, kitId) {
  const list = Array.isArray(videos) ? videos.filter((v) => v && v.videoId) : [];
  if (!list.length) return;
  ledger.topicClusters = ledger.topicClusters || {};
  for (const v of list) {
    const cluster = clusterForVideo(v, ledger, kitId);
    if (!cluster) continue;
    const cur = ledger.topicClusters[cluster] || {
      n: 0, viewsTotal: 0, likesTotal: 0, commentsTotal: 0, retentionTotal: 0, videoIds: [],
    };
    cur.n += 1;
    cur.viewsTotal += Number(v.views || 0);
    cur.likesTotal += Number(v.likes || 0);
    cur.commentsTotal += Number(v.comments || 0);
    cur.retentionTotal += Number(v.retention || v.averageViewPercentage || 0);
    if (!cur.videoIds.includes(v.videoId)) cur.videoIds.push(v.videoId);
    if (cur.n >= 3) {
      const avgViews = cur.viewsTotal / cur.n;
      cur.avgViews = Number(avgViews.toFixed(1));
      cur.score = Number((Math.min(1, avgViews / TARGETS.viewsPerVideo) * 4).toFixed(2));
      cur.scoredAt = new Date().toISOString();
    }
    ledger.topicClusters[cluster] = cur;
  }
}

/**
 * Ghi kết quả vào ledger: mục youtubePublicPerformance + điểm theo kit, và cập nhật
 * điểm của bài học gần nhất trùng kitId (youtubePublicPerformance + total).
 */
export function applyToLedger(ledger, payload) {
  const { kitId, ids, playlistId, result, computedAt, analyticsReason } = payload;
  const snap = {
    kitId,
    computedAt: computedAt || new Date().toISOString(),
    playlistId: playlistId || null,
    videoIds: ids,
    weight: "40% tổng điểm (thang 4.0)",
    analyticsReason: analyticsReason || null,
    ...result,
    videos: payload.videos || [],
  };
  ledger.youtubePublicPerformance = snap;
  ledger.youtubeByKit = ledger.youtubeByKit || {};
  if (kitId) ledger.youtubeByKit[kitId] = { subtotal: result.subtotal, computedAt: snap.computedAt, videoCount: result.videoCount };
  ledger.loopConfig = ledger.loopConfig || {};
  ledger.loopConfig.lastMetricsAt = snap.computedAt;
  accumulateTopicClusters(ledger, payload.videos, kitId);

  const lessons = Array.isArray(ledger.dailyLessonsLearned) ? ledger.dailyLessonsLearned : [];
  let updatedLesson = null;
  for (let i = lessons.length - 1; i >= 0; i--) {
    const l = lessons[i];
    if (kitId && l.kitId !== kitId) continue;
    l.metricsAt = snap.computedAt;
    // Phiên Gemini ghi điểm nội lực ở abEvaluation.winner.internalScore60 (hoặc internalScore60).
    const internal60 =
      Number.isFinite(Number(l.internalScore60)) ? Number(l.internalScore60)
        : Number.isFinite(Number(l.abEvaluation?.winner?.internalScore60)) ? Number(l.abEvaluation.winner.internalScore60)
          : null;
    if (internal60 !== null) {
      // Schema của phiên Gemini: nội lực 6.0 + YouTube 4.0 = 10.0
      l.youtubePublicScore = {
        subtotal: result.subtotal,
        maxPoints: MAX_POINTS,
        videoCount: result.videoCount,
        computedAt: snap.computedAt,
      };
      l.total10 = Number((internal60 + result.subtotal).toFixed(2));
    } else {
      // Schema gốc của DSH: 4 thành phần nội lực (6.0) + YouTube (4.0)
      l.v1Score = l.v1Score || {};
      l.v1Score.youtubePublicPerformance = result.subtotal;
      const others = [
        "scriptInspirationAndPersuasion",
        "simplicityAndClarity",
        "visualAudioPacing",
        "sokinlDnaPurity",
      ].reduce((a, k) => a + Number(l.v1Score[k] || 0), 0);
      l.v1Score.total = Number((others + result.subtotal).toFixed(1));
    }
    updatedLesson = l;
    break;
  }
  return { snap, updatedLesson };
}

/* ------------------------------- Main ------------------------------- */

export async function collect(opts = {}, deps = {}) {
  const fetchImpl = deps.fetch || fetch;
  const token = deps.token || (await getAccessToken(deps.env || readEnv()));
  const data = deps.kitVideos || JSON.parse(fs.readFileSync(DATA, "utf8"));

  let ids = (opts.ids || []).filter(Boolean);
  let playlistId = opts.playlistId || null;
  if (opts.playlist && !ids.length) {
    const { ensurePlaylist } = await import("./upload.mjs");
    const title = opts.playlist.startsWith("SoKinL AI · ") ? opts.playlist : `SoKinL AI · ${opts.playlist}`;
    const pl = await ensurePlaylist({ title, token, fetchImpl, log: opts.log || (() => {}) });
    if (!pl.ok) throw new Error(`không mở được Playlist «${title}»: ${pl.reason}`);
    playlistId = pl.playlistId;
    ids = await fetchPlaylistVideoIds(playlistId, { token, fetchImpl });
  }
  if (!ids.length && opts.kit) {
    const entry = data[opts.kit];
    const list = Array.isArray(entry?.youtubeIds) ? entry.youtubeIds : [];
    ids = [...list, entry?.youtubeId].filter(Boolean);
    // Playlist mà chính lần đăng Public đã ghi lại cho kit này
    if (!playlistId && entry?.playlistId) playlistId = entry.playlistId;
  }
  if (!ids.length) {
    return { ok: false, reason: `không tìm thấy video nào cho kit «${opts.kit || ""}»`, ids: [], playlistId };
  }

  const videos = await fetchVideos(ids, { token, fetchImpl });
  const analytics = opts.skipAnalytics ? { available: false, reason: "bỏ qua theo yêu cầu" } : await fetchAnalytics(ids, { token, fetchImpl });
  const result = scoreFromStats(videos, { analytics: analytics.available ? analytics : null });
  return { ok: true, ids, playlistId, videos, analytics, result };
}

async function main(argv) {
  const args = argv.slice(2);
  const has = (f) => args.includes(f);
  const val = (f) => {
    const i = args.indexOf(f);
    return i >= 0 ? args[i + 1] : null;
  };
  const opts = {
    kit: val("--kit") || undefined,
    ids: val("--ids") ? val("--ids").split(",").map((s) => s.trim()).filter(Boolean) : [],
    playlist: val("--playlist") || undefined,
    skipAnalytics: has("--no-analytics"),
  };
  const out = await collect(opts);
  if (!out.ok) {
    console.log(`KHÔNG CÓ DỮ LIỆU — ${out.reason}`);
    process.exitCode = 1;
    return;
  }
  const payload = {
    kitId: opts.kit || null,
    ids: out.ids,
    playlistId: out.playlistId,
    videos: out.videos,
    result: out.result,
    analyticsReason: out.analytics?.available ? null : out.analytics?.reason || null,
  };
  if (has("--json")) console.log(JSON.stringify({ ...payload, analytics: out.analytics }, null, 2));
  if (has("--dry-run")) return;

  const ledger = readLedger();
  const { snap, updatedLesson } = applyToLedger(ledger, payload);
  fs.writeFileSync(LEDGER_FILE, JSON.stringify(ledger, null, 2) + "\n");
  if (!has("--json")) {
    console.log(
      `YouTube Public ${snap.subtotal}/${MAX_POINTS} · ${snap.videoCount} video · ` +
        `${snap.totalViews} view · ${snap.totalLikes} tym · ${snap.totalComments} comment` +
        (snap.analyticsAvailable ? ` · giữ chân ${(snap.retention * 100).toFixed(1)}%` : " · chưa có Analytics"),
    );
    console.log(`đã ghi ${path.relative(ROOT, LEDGER_FILE)}`);
    if (updatedLesson) {
    const total = updatedLesson.total10 ?? updatedLesson.v1Score?.total;
    console.log(`bài học ${updatedLesson.date}/${updatedLesson.kitId}: tổng ${total}/10`);
  }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main(process.argv);
}
