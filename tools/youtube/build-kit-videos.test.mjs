import test from "node:test";
import assert from "node:assert/strict";
import { readKitVideos, renderKitVideosJs } from "./build-kit-videos.mjs";

test("đọc đủ 41 kit và mọi aspect hợp lệ", () => {
  const d = readKitVideos(process.cwd());
  assert.equal(Object.keys(d).length, 41);
  for (const [id, v] of Object.entries(d)) {
    assert.ok(["9:16", "16:9", "1:1"].includes(v.aspect), id);
    assert.equal(typeof v.youtubeId, "string", id);
    // Video trong vòng lặp kiểm thử đăng public vào Playlist của kit; phần còn lại giữ unlisted.
    assert.ok(["public", "unlisted", "private"].includes(v.privacy), `${id}: ${v.privacy}`);
    if (v.privacy === "public") assert.ok(v.playlistId, `${id}: public phải có playlistId`);
  }
});

test("render sinh JS đọc được và sort theo id", () => {
  const out = renderKitVideosJs({ b: { aspect: "1:1" }, a: { aspect: "16:9" } });
  assert.match(out, /^window\.KIT_VIDEOS = \{/);
  assert.ok(out.indexOf('"a"') < out.indexOf('"b"'));
});

test("aspect lạ thì ném lỗi", () => {
  assert.throws(() => renderKitVideosJs({ x: { aspect: "4:3" } }), /aspect/);
});
