import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { planClean } from "./clean.mjs";

let root;
const mk = (rel) => {
  const p = path.join(root, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, "x");
  return p;
};

test("history và archive vào nhóm an toàn", () => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "clean-"));
  mk("out/farm/master.mp4");
  mk("out/farm/history/a.mp4");
  mk("out/farm/archive/b.mp4");
  const r = planClean(root, { videos: { farm: { status: "pending", source: "out/farm/master.mp4" } } });
  assert.ok(r.safe.some((p) => p.includes("history")));
  assert.ok(r.safe.some((p) => p.includes("archive")));
});

test("bản nguồn chưa processed không vào danh sách xoá", () => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "clean-"));
  mk("out/farm/master.mp4");
  const r = planClean(root, { videos: { farm: { status: "pending", source: "out/farm/master.mp4" } } });
  assert.deepEqual(r.sources, []);
});

test("bản nguồn processed thì được xoá", () => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "clean-"));
  mk("out/farm/master.mp4");
  const r = planClean(root, { videos: { farm: { status: "processed", source: "out/farm/master.mp4" } } });
  assert.deepEqual(r.sources, ["out/farm/master.mp4"]);
});

test("kit không có gif thì không đụng gì", () => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "clean-"));
  mk("out/farm/master.mp4");
  mk("out/farm/history/a.mp4");
  const r = planClean(root, {
    videos: { farm: { status: "processed", source: "out/farm/master.mp4" } },
    hasGif: () => false,
  });
  assert.deepEqual(r.safe, []);
  assert.deepEqual(r.sources, []);
});

test("nguồn không tồn tại thì bỏ qua kit", () => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "clean-"));
  mk("out/farm/history/a.mp4");
  const r = planClean(root, { videos: { farm: { status: "processed", source: "out/farm/master.mp4" } } });
  assert.deepEqual(r.safe, []);
});
