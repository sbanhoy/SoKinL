import test from "node:test";
import assert from "node:assert/strict";
import { checkKit } from "./complete.mjs";

const ctx = {
  types: new Set(["farm"]),
  videos: { farm: { youtubeId: "abc", status: "processed", aspect: "9:16" } },
  gifs: new Set(["farm"]),
  aspect: () => "9:16",
};

test("kit đủ 4 điều kiện thì ok", () => {
  assert.deepEqual(checkKit("farm", ctx), { ok: true, missing: [] });
});

test("thiếu gif thì báo đúng điều kiện", () => {
  const r = checkKit("farm", { ...ctx, gifs: new Set() });
  assert.equal(r.ok, false);
  assert.deepEqual(r.missing, ["gif"]);
});

test("video chưa processed thì báo video", () => {
  const r = checkKit("farm", {
    ...ctx,
    videos: { farm: { youtubeId: "abc", status: "pending", aspect: "9:16" } },
  });
  assert.deepEqual(r.missing, ["video"]);
});

test("aspect lệch thì báo aspect", () => {
  const r = checkKit("farm", {
    ...ctx,
    videos: { farm: { youtubeId: "abc", status: "processed", aspect: "16:9" } },
  });
  assert.deepEqual(r.missing, ["aspect"]);
});

test("thiếu thẻ trên lưới thì báo types", () => {
  const r = checkKit("farm", { ...ctx, types: new Set() });
  assert.deepEqual(r.missing, ["types"]);
});
