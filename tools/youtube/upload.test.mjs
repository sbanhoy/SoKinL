import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  buildTitle,
  buildDescription,
  shouldSkip,
  resolvePrivacy,
  playlistNameFor,
  uploadAll,
  ensurePlaylist,
  addToPlaylist,
  setPrivacy,
  resolveSyntheticMedia,
} from "./upload.mjs";

const quiet = () => {};

/** Tạo file nguồn tạm để test không phụ thuộc bản render có sẵn trên máy. */
function fixtureRoot() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "yt-upload-"));
  const file = path.join(dir, "sample.mp4");
  fs.writeFileSync(file, Buffer.from("fake-mp4-bytes"));
  return { dir, file };
}

const jsonRes = (body, ok = true, status = 200) => ({
  ok,
  status,
  headers: { get: () => null },
  json: async () => body,
});

/** Mock YouTube API: resumable upload + playlists + playlistItems + videos.list. */
function mockYoutube(overrides = {}) {
  const calls = [];
  const state = {
    playlists: [],
    playlistItems: [],
    privacyUpdates: [],
    // Body đầy đủ của videos.insert (init) và videos.update part=status (PUT),
    // để test kiểm nhãn AI mà không phá các assert cũ trên privacyUpdates.
    insertBodies: [],
    statusPuts: [],
    uploaded: [],
    status: "processed",
    insertCount: 0,
    ...overrides,
  };
  const fetchImpl = async (url, init = {}) => {
    const method = init.method || "GET";
    calls.push({ method, url, body: init.body });
    const u = String(url);
    if (u.includes("/upload/youtube/v3/videos?uploadType=resumable")) {
      if (state.insertStatus && state.insertStatus !== 200) {
        return jsonRes({ error: { errors: [{ reason: state.insertStatusReason }] } }, false, state.insertStatus);
      }
      if (typeof init.body === "string") state.insertBodies.push(JSON.parse(init.body));
      return {
        ok: true,
        status: 200,
        headers: { get: (k) => (k === "location" ? "https://upload.mock/session-1" : null) },
        json: async () => ({}),
      };
    }
    if (u === "https://upload.mock/session-1") {
      state.insertCount++;
      const id = `vid${state.insertCount}`;
      state.uploaded.push(id);
      return jsonRes({ id });
    }
    if (u.includes("/youtube/v3/playlists?part=snippet&mine=true")) {
      state.playlists.push(...(overrides.extraPlaylists || []));
      return jsonRes({ items: state.playlists.map((p) => ({ id: p.id, snippet: { title: p.title } })) });
    }
    if (u.includes("/youtube/v3/playlists?part=snippet,status") && method === "POST") {
      const body = JSON.parse(init.body);
      const created = { id: `PLnew${state.playlists.length}`, title: body.snippet.title };
      state.playlists.push(created);
      return jsonRes({ id: created.id });
    }
    if (u.includes("/youtube/v3/playlistItems?part=id")) {
      const url0 = new URL(u);
      const videoId = url0.searchParams.get("videoId");
      const playlistId = url0.searchParams.get("playlistId");
      const exists = state.playlistItems.some((i) => i.videoId === videoId && i.playlistId === playlistId);
      return jsonRes({ items: exists ? [{ id: "item" }] : [] });
    }
    if (u.includes("/youtube/v3/playlistItems?part=snippet") && method === "POST") {
      const body = JSON.parse(init.body);
      state.playlistItems.push({
        playlistId: body.snippet.playlistId,
        videoId: body.snippet.resourceId.videoId,
      });
      return jsonRes({ id: "newItem" });
    }
    if (u.includes("/youtube/v3/videos?part=status") && method === "PUT") {
      const body = JSON.parse(init.body);
      state.statusPuts.push(body);
      state.privacyUpdates.push({ videoId: body.id, privacy: body.status.privacyStatus });
      return jsonRes({ id: body.id, status: { privacyStatus: body.status.privacyStatus } });
    }
    if (u.includes("/youtube/v3/videos?part=status&id=")) {
      return jsonRes({ items: [{ status: { uploadStatus: state.status } }] });
    }
    return jsonRes({ error: { errors: [{ reason: "unexpectedCall" }], message: u } }, false, 404);
  };
  return { fetchImpl, state, calls };
}

/* ------------------------------- hàm thuần ------------------------------- */

test("tiêu đề đúng khuôn", () => {
  assert.equal(buildTitle("farm", "Bán nông sản"), "Bán nông sản — video mẫu | SoKinL Studio");
});

test("bỏ qua khi đã processed và sha khớp", () => {
  assert.equal(shouldSkip({ youtubeId: "abc", status: "processed", sha256: "x" }, "x"), true);
  assert.equal(shouldSkip({ youtubeId: "abc", status: "pending", sha256: "x" }, "x"), false);
  assert.equal(shouldSkip({ youtubeId: "", status: "processed", sha256: "x" }, "x"), false);
});

test("sha khớp nhưng khác chế độ hiển thị thì KHÔNG bỏ qua", () => {
  const video = { youtubeId: "abc", status: "processed", sha256: "x", privacy: "unlisted" };
  assert.equal(shouldSkip(video, "x", { public: true }), false);
  assert.equal(shouldSkip(video, "x", { privacy: "unlisted" }), true);
});

test("--public thắng mặc định, --privacy hợp lệ thắng --public", () => {
  assert.equal(resolvePrivacy({}), "unlisted");
  assert.equal(resolvePrivacy({ public: true }), "public");
  assert.equal(resolvePrivacy({ privacy: "PUBLIC" }), "public");
  assert.equal(resolvePrivacy({ public: true, privacy: "private" }), "private");
  assert.equal(resolvePrivacy({ privacy: "lung-tung" }), "unlisted");
});

test("tên Playlist lấy từ kit hoặc tên tự do", () => {
  const videos = { "english-learning": { title: "Dạy con tiếng Anh — video mẫu | SoKinL Studio" } };
  assert.equal(
    playlistNameFor("english-learning", videos),
    "SoKinL AI · Dạy con tiếng Anh",
  );
  assert.equal(playlistNameFor("Bán nông sản", videos), "SoKinL AI · Bán nông sản");
  assert.equal(
    playlistNameFor("SoKinL AI · Dạy con tiếng Anh", videos),
    "SoKinL AI · Dạy con tiếng Anh",
  );
  assert.equal(playlistNameFor("", videos), null);
});

test("mô tả YouTube chỉ có thương hiệu SoKinL, không lộ dấu vết đi mượn", () => {
  const d = buildDescription({ title: "Dạy con tiếng Anh", aspect: "9:16", kitId: "english-learning" });
  assert.match(d, /SoKinL Studio/);
  assert.match(d, /#SoKinLAI/);
  assert.doesNotMatch(d, /framejam|agentvid|reelcrew|opuscar/i);
});

/* ------------------------------- luồng upload ------------------------------- */

test("dừng khi quotaExceeded và ghi blocked", async () => {
  const { file } = fixtureRoot();
  const { fetchImpl } = mockYoutube({ insertStatus: 403, insertStatusReason: "quotaExceeded" });
  const r = await uploadAll(
    { only: ["farm"], dryRun: false, pollTries: 0 },
    {
      fetch: fetchImpl,
      readFile: async () => Buffer.from("x"),
      sha256: () => "deadbeef",
      getToken: async () => "t",
      updateVideo: async () => {},
      log: quiet,
      videos: { farm: { youtubeId: "", aspect: "9:16", status: "pending", source: file, title: "Bán nông sản" } },
    },
  );
  assert.equal(r.blocked, "quotaExceeded");
  assert.deepEqual(r.uploaded, []);
});

test("dry-run không gọi mạng", async () => {
  const { file } = fixtureRoot();
  let called = 0;
  const r = await uploadAll(
    { dryRun: true, only: ["farm"] },
    {
      fetch: async () => {
        called++;
      },
      readFile: async () => Buffer.from("x"),
      getToken: async () => "t",
      log: quiet,
      videos: { farm: { youtubeId: "", aspect: "9:16", status: "pending", source: file, title: "Bán nông sản" } },
    },
  );
  assert.equal(called, 0);
  assert.deepEqual(r.planned, ["farm"]);
});

test("--public --playlist: đăng public, tạo Playlist mới, gắn video vào Playlist", async () => {
  const { file } = fixtureRoot();
  const { fetchImpl, state } = mockYoutube();
  const patches = [];
  const r = await uploadAll(
    {
      only: ["english-learning"],
      public: true,
      playlist: "SoKinL AI · Dạy con tiếng Anh",
      pollTries: 1,
      pollGapMs: 0,
    },
    {
      fetch: fetchImpl,
      readFile: async () => Buffer.from("x"),
      sha256: () => "sha-new",
      getToken: async () => "t",
      updateVideo: async (id, patch) => patches.push({ id, ...patch }),
      log: quiet,
      videos: {
        "english-learning": {
          youtubeId: "",
          aspect: "9:16",
          status: "pending",
          source: file,
          title: "Dạy con tiếng Anh — bản 60 giây",
        },
      },
    },
  );
  assert.deepEqual(r.uploaded, ["english-learning"]);
  assert.equal(r.privacy, "public");
  assert.equal(r.playlistTitle, "SoKinL AI · Dạy con tiếng Anh");
  assert.equal(r.playlistId, "PLnew0");
  assert.deepEqual(state.playlistItems, [
    { playlistId: "PLnew0", videoId: "vid1" },
  ]);
  const first = patches[0];
  assert.equal(first.privacy, "public");
  assert.equal(first.playlistId, "PLnew0");
  assert.equal(first.playlistTitle, "SoKinL AI · Dạy con tiếng Anh");
  const initCall = state.uploaded.length;
  assert.equal(initCall, 1);
});

test("Playlist đã có thì dùng lại, không tạo trùng", async () => {
  const { fetchImpl, state } = mockYoutube({
    extraPlaylists: [{ id: "PLhas", title: "SoKinL AI · Dạy con tiếng Anh" }],
  });
  const r = await ensurePlaylist({ title: "SoKinL AI · Dạy con tiếng Anh", token: "t", fetchImpl });
  assert.deepEqual(r, { ok: true, playlistId: "PLhas", created: false });
  assert.equal(state.playlists.length, 1);
});

test("thêm vào Playlist là idempotent", async () => {
  const { fetchImpl, state } = mockYoutube({
    extraPlaylists: [{ id: "PLhas", title: "x" }],
  });
  state.playlistItems.push({ playlistId: "PLhas", videoId: "vidX" });
  const r = await addToPlaylist({ playlistId: "PLhas", videoId: "vidX", token: "t", fetchImpl });
  assert.deepEqual(r, { ok: true, added: false });
  assert.equal(state.playlistItems.length, 1);
});

test("video đã đăng unlisted: chỉ đổi privacy + gắn Playlist, không upload lại", async () => {
  const { fetchImpl, state } = mockYoutube({
    extraPlaylists: [{ id: "PLhas", title: "SoKinL AI · Dạy con tiếng Anh" }],
  });
  const patches = [];
  const r = await uploadAll(
    { only: ["english-learning"], public: true, playlist: "SoKinL AI · Dạy con tiếng Anh" },
    {
      fetch: fetchImpl,
      readFile: async () => Buffer.from("x"),
      sha256: () => "same-sha",
      getToken: async () => "t",
      updateVideo: async (id, patch) => patches.push({ id, ...patch }),
      log: quiet,
      videos: {
        "english-learning": {
          youtubeId: "vidOld",
          sha256: "same-sha",
          status: "processed",
          privacy: "unlisted",
          aspect: "9:16",
          source: "out/khong-con.mp4",
          title: "Dạy con tiếng Anh",
        },
      },
    },
  );
  assert.equal(state.uploaded.length, 0, "không được upload lần hai");
  assert.deepEqual(state.privacyUpdates, [{ videoId: "vidOld", privacy: "public" }]);
  assert.deepEqual(state.playlistItems, [{ playlistId: "PLhas", videoId: "vidOld" }]);
  assert.equal(r.skipped[0], "english-learning");
  assert.equal(patches[0].privacy, "public");
  assert.equal(patches[1].playlistId, "PLhas");
});

test("bản cũ cùng kit bị đẩy về private khi đăng bản mới public", async () => {
  const { file } = fixtureRoot();
  const { fetchImpl, state } = mockYoutube();
  const r = await uploadAll(
    { only: ["english-learning"], public: true, pollTries: 1, pollGapMs: 0 },
    {
      fetch: fetchImpl,
      readFile: async () => Buffer.from("x"),
      sha256: () => "sha-moi",
      getToken: async () => "t",
      updateVideo: async () => {},
      log: quiet,
      videos: {
        "english-learning": {
          youtubeId: "vidCu",
          sha256: "sha-cu",
          status: "processed",
          privacy: "unlisted",
          aspect: "9:16",
          source: file,
          title: "Dạy con tiếng Anh",
        },
      },
    },
  );
  assert.deepEqual(r.uploaded, ["english-learning"]);
  assert.deepEqual(state.privacyUpdates, [{ videoId: "vidCu", privacy: "private" }]);
});

/* ------------------------------- nhãn nội dung AI ------------------------------- */

/** Chạy uploadAll với mock, video mới chưa lên kênh (đường videos.insert thật). */
async function runUpload(opts = {}, videoExtra = {}) {
  const { file } = fixtureRoot();
  const mock = mockYoutube();
  const r = await uploadAll(
    { only: ["farm"], pollTries: 1, pollGapMs: 0, ...opts },
    {
      fetch: mock.fetchImpl,
      readFile: async () => Buffer.from("x"),
      sha256: () => "sha-moi",
      getToken: async () => "t",
      updateVideo: async () => {},
      log: quiet,
      videos: {
        farm: {
          youtubeId: "",
          aspect: "9:16",
          status: "pending",
          source: file,
          title: "Bán nông sản",
          ...videoExtra,
        },
      },
    },
  );
  return { r, ...mock };
}

test("resolveSyntheticMedia: mặc định bật, chỉ tắt khi aiLabel === false", () => {
  assert.equal(resolveSyntheticMedia(), true);
  assert.equal(resolveSyntheticMedia({}), true);
  assert.equal(resolveSyntheticMedia({ aiLabel: undefined }), true);
  assert.equal(resolveSyntheticMedia({ aiLabel: true }), true);
  assert.equal(resolveSyntheticMedia({ aiLabel: false }), false);
});

test("mặc định: body videos.insert có containsSyntheticMedia = true", async () => {
  const { r, state } = await runUpload();
  assert.deepEqual(r.uploaded, ["farm"]);
  assert.equal(r.aiLabel, true);
  const status = state.insertBodies[0].status;
  assert.equal(status.containsSyntheticMedia, true);
  // Không được làm rơi hành vi cũ.
  assert.equal(status.privacyStatus, "unlisted");
  assert.equal(status.selfDeclaredMadeForKids, false);
});

test("aiLabel:false → body và result đều false; aiLabel:true → true", async () => {
  const off = await runUpload({ aiLabel: false });
  assert.equal(off.state.insertBodies[0].status.containsSyntheticMedia, false);
  assert.equal(off.r.aiLabel, false);

  const on = await runUpload({ aiLabel: true });
  assert.equal(on.state.insertBodies[0].status.containsSyntheticMedia, true);
  assert.equal(on.r.aiLabel, true);
});

test("đổi privacy unlisted→public: body PUT vẫn giữ nhãn AI", async () => {
  const { fetchImpl, state } = mockYoutube();
  const r = await uploadAll(
    { only: ["farm"], public: true },
    {
      fetch: fetchImpl,
      sha256: () => "same-sha",
      getToken: async () => "t",
      updateVideo: async () => {},
      log: quiet,
      videos: {
        farm: {
          youtubeId: "vidOld",
          sha256: "same-sha",
          status: "processed",
          privacy: "unlisted",
          aspect: "9:16",
          source: "out/khong-con.mp4",
          title: "Bán nông sản",
        },
      },
    },
  );
  assert.equal(state.uploaded.length, 0);
  assert.equal(state.statusPuts.length, 1);
  assert.equal(state.statusPuts[0].status.containsSyntheticMedia, true);
  assert.equal(state.statusPuts[0].status.privacyStatus, "public");
  assert.equal(r.aiLabel, true);
});

test("đổi privacy với aiLabel:false thì body PUT gửi false, không tự bật lại", async () => {
  const { fetchImpl, state } = mockYoutube();
  await uploadAll(
    { only: ["farm"], public: true, aiLabel: false },
    {
      fetch: fetchImpl,
      sha256: () => "same-sha",
      getToken: async () => "t",
      updateVideo: async () => {},
      log: quiet,
      videos: {
        farm: {
          youtubeId: "vidOld",
          sha256: "same-sha",
          status: "processed",
          privacy: "unlisted",
          aspect: "9:16",
          source: "out/khong-con.mp4",
          title: "Bán nông sản",
        },
      },
    },
  );
  assert.equal(state.statusPuts[0].status.containsSyntheticMedia, false);
  assert.equal(state.statusPuts[0].status.privacyStatus, "public");
});

test("setPrivacy không truyền nhãn thì body không có khoá containsSyntheticMedia (giữ API cũ)", async () => {
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    calls.push(JSON.parse(init.body));
    return jsonRes({ id: "v1", status: { privacyStatus: "private" } });
  };
  const r = await setPrivacy({ videoId: "v1", privacy: "private", token: "t", fetchImpl });
  assert.equal(r.ok, true);
  assert.equal("containsSyntheticMedia" in calls[0].status, false);
});

test("đẩy bản cũ về private cũng mang nhãn AI của run", async () => {
  const { file } = fixtureRoot();
  const { fetchImpl, state } = mockYoutube();
  await uploadAll(
    { only: ["farm"], public: true, pollTries: 1, pollGapMs: 0 },
    {
      fetch: fetchImpl,
      readFile: async () => Buffer.from("x"),
      sha256: () => "sha-moi",
      getToken: async () => "t",
      updateVideo: async () => {},
      log: quiet,
      videos: {
        farm: {
          youtubeId: "vidCu",
          sha256: "sha-cu",
          status: "processed",
          privacy: "unlisted",
          aspect: "9:16",
          source: file,
          title: "Bán nông sản",
        },
      },
    },
  );
  assert.deepEqual(state.privacyUpdates, [{ videoId: "vidCu", privacy: "private" }]);
  assert.equal(state.statusPuts[0].status.containsSyntheticMedia, true);
});

test("dry-run: không gọi mạng, result.aiLabel đúng, dòng kế hoạch có trạng thái nhãn", async () => {
  const { file } = fixtureRoot();
  let called = 0;
  const logs = [];
  const r = await uploadAll(
    { dryRun: true, only: ["farm"] },
    {
      fetch: async () => {
        called++;
      },
      readFile: async () => Buffer.from("x"),
      getToken: async () => "t",
      log: (s) => logs.push(s),
      videos: {
        farm: { youtubeId: "", aspect: "9:16", status: "pending", source: file, title: "Bán nông sản" },
      },
    },
  );
  assert.equal(called, 0, "dry-run không được gọi mạng");
  assert.deepEqual(r.planned, ["farm"]);
  assert.equal(r.aiLabel, true);
  assert.match(logs[0], /nhãn AI=bật/);

  const off = await uploadAll(
    { dryRun: true, only: ["farm"], aiLabel: false },
    {
      fetch: async () => {
        throw new Error("không được gọi mạng");
      },
      readFile: async () => Buffer.from("x"),
      getToken: async () => "t",
      log: (s) => logs.push(s),
      videos: {
        farm: { youtubeId: "", aspect: "9:16", status: "pending", source: file, title: "Bán nông sản" },
      },
    },
  );
  assert.equal(off.aiLabel, false);
});
