import test from "node:test";
import assert from "node:assert/strict";
import { buildTitle, shouldSkip, uploadAll } from "./upload.mjs";

const quiet = () => {};

test("tiêu đề đúng khuôn", () => {
  assert.equal(buildTitle("farm", "Bán nông sản"), "Bán nông sản — video mẫu | SoKinL Studio");
});

test("bỏ qua khi đã processed và sha khớp", () => {
  assert.equal(shouldSkip({ youtubeId: "abc", status: "processed", sha256: "x" }, "x"), true);
  assert.equal(shouldSkip({ youtubeId: "abc", status: "pending", sha256: "x" }, "x"), false);
  assert.equal(shouldSkip({ youtubeId: "", status: "processed", sha256: "x" }, "x"), false);
});

test("dừng khi quotaExceeded và ghi blocked", async () => {
  const fakeFetch = async () => ({
    ok: false,
    status: 403,
    headers: new Map().set ? { get: () => null } : { get: () => null },
    json: async () => ({ error: { errors: [{ reason: "quotaExceeded" }] } }),
  });
  const r = await uploadAll(
    { only: ["farm"], dryRun: false, pollTries: 0 },
    {
      fetch: fakeFetch,
      readFile: async () => Buffer.from("x"),
      sha256: () => "deadbeef",
      getToken: async () => "t",
      updateVideo: async () => {},
      log: quiet,
      videos: { farm: { youtubeId: "", aspect: "9:16", status: "pending", source: "out/farm/farm.v1-sample.mp4", title: "Bán nông sản" } },
    },
  );
  assert.equal(r.blocked, "quotaExceeded");
  assert.deepEqual(r.uploaded, []);
});

test("dry-run không gọi mạng", async () => {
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
      videos: { farm: { youtubeId: "", aspect: "9:16", status: "pending", source: "out/farm/farm.v1-sample.mp4", title: "Bán nông sản" } },
    },
  );
  assert.equal(called, 0);
  assert.deepEqual(r.planned, ["farm"]);
});
