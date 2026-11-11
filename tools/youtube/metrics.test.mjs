import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_POINTS,
  TARGETS,
  parseDurationSec,
  normalizeVideo,
  scoreFromStats,
  applyToLedger,
  clusterForVideo,
} from "./metrics.mjs";

test("đọc thời lượng ISO 8601 của YouTube", () => {
  assert.equal(parseDurationSec("PT62S"), 62);
  assert.equal(parseDurationSec("PT1M2S"), 62);
  assert.equal(parseDurationSec("PT1M2.3S"), 62.3);
  assert.equal(parseDurationSec("PT2H3M4S"), 7384);
  assert.equal(parseDurationSec(""), 0);
});

test("chuẩn hoá item videos.list thành bản ghi chấm điểm", () => {
  const v = normalizeVideo({
    id: "abc",
    snippet: { title: "Dạy con tiếng Anh", publishedAt: "2026-11-09T08:00:00Z" },
    status: { privacyStatus: "public" },
    statistics: { viewCount: "120", likeCount: "7", commentCount: "2" },
    contentDetails: { duration: "PT1M2S" },
  });
  assert.deepEqual(v, {
    videoId: "abc",
    title: "Dạy con tiếng Anh",
    publishedAt: "2026-11-09T08:00:00Z",
    privacy: "public",
    views: 120,
    likes: 7,
    comments: 2,
    durationSec: 62,
  });
});

test("video chưa có ai xem thì 0 điểm, không NaN", () => {
  const r = scoreFromStats([{ videoId: "a", views: 0, likes: 0, comments: 0, durationSec: 60 }]);
  assert.equal(r.subtotal, 0);
  assert.equal(r.likeRate, 0);
  assert.equal(r.breakdown.views, 0);
});

test("đạt hết ngưỡng (view, tym, comment, giữ chân) thì đủ 4.0", () => {
  const videos = [
    { videoId: "a", views: TARGETS.viewsPerVideo, likes: TARGETS.viewsPerVideo * TARGETS.likeRate, comments: TARGETS.viewsPerVideo * TARGETS.commentRate, durationSec: 60 },
  ];
  const r = scoreFromStats(videos, { analytics: { retention: TARGETS.retention } });
  assert.equal(r.subtotal, MAX_POINTS);
  assert.equal(r.breakdown.retention, 1);
  assert.equal(r.analyticsAvailable, true);
});

test("không có Analytics thì phần giữ chân 0 điểm, trần thực tế 3.0/4.0", () => {
  const videos = [
    { videoId: "a", views: TARGETS.viewsPerVideo, likes: TARGETS.viewsPerVideo * TARGETS.likeRate, comments: TARGETS.viewsPerVideo * TARGETS.commentRate, durationSec: 60 },
  ];
  const r = scoreFromStats(videos, { analytics: null });
  assert.equal(r.analyticsAvailable, false);
  assert.equal(r.retention, null);
  assert.equal(r.breakdown.retention, 0);
  assert.equal(r.breakdown.views, 1.5);
  assert.equal(r.breakdown.likes, 0.75);
  assert.equal(r.breakdown.comments, 0.75);
  assert.equal(r.subtotal, 3);
  assert.equal(r.maxPoints, 4);
  assert.match(r.note, /yt-analytics\.readonly/);
});

test("điểm tỷ lệ thuận với lượt xem (log)", () => {
  const low = scoreFromStats([{ videoId: "a", views: 10, likes: 0, comments: 0 }]);
  const mid = scoreFromStats([{ videoId: "a", views: 500, likes: 0, comments: 0 }]);
  const high = scoreFromStats([{ videoId: "a", views: 5000, likes: 0, comments: 0 }]);
  assert.ok(low.breakdown.views < mid.breakdown.views);
  assert.ok(mid.breakdown.views < high.breakdown.views);
  assert.equal(high.breakdown.views, 1.5);
});

test("ghi ledger: cập nhật điểm YouTube và tổng điểm bài học gần nhất", () => {
  const ledger = {
    loopConfig: { currentDayInRound: 1 },
    dailyLessonsLearned: [
      {
        date: "2026-11-09",
        kitId: "english-learning",
        v1Score: {
          scriptInspirationAndPersuasion: 1.5,
          simplicityAndClarity: 1.3,
          visualAudioPacing: 1.1,
          sokinlDnaPurity: 1.0,
          youtubePublicPerformance: 0,
          total: 4.9,
        },
      },
    ],
  };
  const result = scoreFromStats([{ videoId: "a", views: 200, likes: 10, comments: 1, durationSec: 62 }]);
  const { snap, updatedLesson } = applyToLedger(ledger, {
    kitId: "english-learning",
    ids: ["a"],
    playlistId: "PL1",
    videos: [{ videoId: "a", views: 200, likes: 10, comments: 1, durationSec: 62 }],
    result,
    computedAt: "2026-11-09T15:30:00.000Z",
  });
  assert.equal(ledger.youtubePublicPerformance.subtotal, result.subtotal);
  assert.equal(ledger.youtubePublicPerformance.playlistId, "PL1");
  assert.equal(ledger.youtubeByKit["english-learning"].subtotal, result.subtotal);
  assert.equal(ledger.loopConfig.lastMetricsAt, "2026-11-09T15:30:00.000Z");
  assert.equal(updatedLesson.v1Score.youtubePublicPerformance, result.subtotal);
  assert.equal(
    updatedLesson.v1Score.total,
    Number((1.5 + 1.3 + 1.1 + 1.0 + result.subtotal).toFixed(1)),
  );
  assert.equal(snap.kitId, "english-learning");
});

test("ledger không có bài học cùng kit thì không tạo rác", () => {
  const ledger = { dailyLessonsLearned: [] };
  const result = scoreFromStats([{ videoId: "a", views: 0, likes: 0, comments: 0 }]);
  const { updatedLesson } = applyToLedger(ledger, { kitId: "farm", ids: ["a"], result, computedAt: "x" });
  assert.equal(updatedLesson, null);
  assert.equal(ledger.dailyLessonsLearned.length, 0);
  assert.equal(ledger.youtubeByKit.farm.subtotal, 0);
});

test("schema phiên Gemini: điểm nội lực ở abEvaluation.winner.internalScore60 → total10 = 5.3 + YouTube", () => {
  const ledger = {
    dailyLessonsLearned: [
      {
        date: "2026-11-09",
        kitId: "english-learning",
        abEvaluation: { winner: { id: "v1", internalScore60: 5.3 }, loser: { internalScore60: 3.2 } },
        aiEvolutionRuleForNextRun: ["LUẬT AI #1", "LUẬT AI #2"],
      },
    ],
  };
  const result = scoreFromStats([{ videoId: "a", views: 1, likes: 0, comments: 0, durationSec: 63 }]);
  const { updatedLesson } = applyToLedger(ledger, { kitId: "english-learning", ids: ["a"], result, computedAt: "x" });
  assert.equal(updatedLesson.youtubePublicScore.subtotal, result.subtotal);
  assert.equal(updatedLesson.total10, Number((5.3 + result.subtotal).toFixed(2)));
  assert.equal(updatedLesson.v1Score, undefined, "không được tạo v1Score rác");
  assert.deepEqual(updatedLesson.aiEvolutionRuleForNextRun, ["LUẬT AI #1", "LUẬT AI #2"], "không được ghi đè luật của Gemini");
});

// --- Cụm chủ đề: cộng dồn, chỉ cho điểm khi đủ 3 video ---
test("applyToLedger cộng dồn topicClusters, chưa cho điểm khi n<3", () => {
  const ledger = { topicClusters: {} };
  const payload = {
    kitId: "tech", ids: ["v1"], computedAt: "2026-11-11T10:00:00Z",
    result: { subtotal: 1.2, videoCount: 1 },
    videos: [{ videoId: "v1", topicCluster: "chi-phi-that", views: 1000, likes: 10, comments: 2 }],
  };
  applyToLedger(ledger, payload);
  assert.equal(ledger.topicClusters["chi-phi-that"].n, 1);
  assert.equal(ledger.topicClusters["chi-phi-that"].score, undefined);
  applyToLedger(ledger, payload);
  applyToLedger(ledger, payload);
  const c = ledger.topicClusters["chi-phi-that"];
  assert.equal(c.n, 3);
  assert.equal(c.avgViews, 1000);
  assert.equal(typeof c.score, "number");
});

test("clusterForVideo tra bài học cùng ngày + kit khi video không có field", () => {
  const ledger = { dailyLessonsLearned: [{ date: "2026-11-11", kitId: "tech", topicCluster: "be-hieu-lam" }] };
  assert.equal(clusterForVideo({ videoId: "v1", publishedAt: "2026-11-11T12:00:00+07:00" }, ledger, "tech"), "be-hieu-lam");
  assert.equal(clusterForVideo({ videoId: "v1", publishedAt: "2026-11-09T12:00:00+07:00" }, ledger, "tech"), null);
  assert.equal(clusterForVideo({ videoId: "v1", topicCluster: "x" }, ledger, "tech"), "x");
});
