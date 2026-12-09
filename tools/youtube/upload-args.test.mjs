import test from "node:test";
import assert from "node:assert/strict";
import { uploadArgsFor } from "./upload-args.mjs";

const winner = {
  kitId: "farm",
  videoPath: "tmp/Ngay02_farm_v2_17h_Pro.mp4",
  playlistTitle: "SoKinL AI · Bán nông sản",
};

test("1. không có title/description thì giữ nguyên hành vi cũ", () => {
  const args = uploadArgsFor(winner);
  assert.deepEqual(args, [
    "--only", "farm", "--privacy", "unlisted", "--playlist", "SoKinL AI · Bán nông sản",
    "--source", "tmp/Ngay02_farm_v2_17h_Pro.mp4", "--json",
  ]);
  assert.ok(!args.includes("--title"));
});

test("2. có title/description thì truyền vào upload.mjs", () => {
  const args = uploadArgsFor({ ...winner, title: "Mít Thái 45K/kg — ngọt thật", description: "Mô tả thật" });
  const i = args.indexOf("--title");
  assert.equal(args[i + 1], "Mít Thái 45K/kg — ngọt thật");
  const j = args.indexOf("--description");
  assert.equal(args[j + 1], "Mô tả thật");
});

test("3. title rỗng/khoảng trắng thì bỏ, không gửi cờ rỗng", () => {
  const args = uploadArgsFor({ ...winner, title: "   ", description: "" });
  assert.ok(!args.includes("--title"));
  assert.ok(!args.includes("--description"));
});

test("4. thiếu playlistTitle thì tự dựng theo kitId", () => {
  const args = uploadArgsFor({ kitId: "tech", videoPath: "x.mp4" });
  assert.equal(args[args.indexOf("--playlist") + 1], "SoKinL AI · tech");
});

test("5. dryRun thêm cờ --dry-run ở cuối", () => {
  const args = uploadArgsFor(winner, { dryRun: true });
  assert.equal(args.at(-1), "--dry-run");
});
