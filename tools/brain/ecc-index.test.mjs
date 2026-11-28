// tools/brain/ecc-index.test.mjs — test cho ecc-index.mjs (chỉ mục khu 7).
// Dữ liệu giả trong os.tmpdir(); không gọi mạng, không đụng .ecc/memory thật.
// Chạy: node --test tools/brain/ecc-index.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildIndex, writeIndex, renderIndex } from "./ecc-index.mjs";

const LESSON = (id, title, kind, tags) => `---
schema: "ecc.memory.v1"
id: "${id}"
title: "${title}"
kind: "${kind}"
scope: "project"
trust: "unreviewed"
status: "active"
source_harness: "sokinl"
target_harnesses: ["all"]
tags: ${JSON.stringify(tags)}
links: []
created_at: "2026-11-27T07:59:50.500Z"
updated_at: "2026-11-27T07:59:50.500Z"
---

Nội dung bài học.
`;

function mkTmp() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "ecc-index-"));
  fs.mkdirSync(path.join(d, "project", "lessons"), { recursive: true });
  return d;
}

function put(root, name, body) {
  fs.writeFileSync(path.join(root, "project", "lessons", name), body);
}

test("buildIndex đọc mọi bài học, bỏ qua file hỏng", () => {
  const root = mkTmp();
  put(root, "mem_a.md", LESSON("mem_a", "Bài một", "lesson", ["git", "hook"]));
  put(root, "mem_b.md", LESSON("mem_b", "Bài hai", "lesson", ["run-ledger"]));
  put(root, "hong.md", "không có frontmatter");

  const rows = buildIndex(root);
  assert.equal(rows.length, 2, "chỉ lấy 2 file hợp lệ");
  assert.deepEqual(rows.map((r) => r.id).sort(), ["mem_a", "mem_b"]);
  assert.equal(rows.find((r) => r.id === "mem_a").title, "Bài một");
  assert.deepEqual(rows.find((r) => r.id === "mem_a").tags, ["git", "hook"]);
});

test("buildIndex sắp theo id để INDEX ổn định giữa các lần chạy", () => {
  const root = mkTmp();
  put(root, "b.md", LESSON("mem_z", "Z", "lesson", []));
  put(root, "a.md", LESSON("mem_a", "A", "lesson", []));
  assert.deepEqual(buildIndex(root).map((r) => r.id), ["mem_a", "mem_z"]);
});

test("renderIndex ra bảng markdown có đủ dòng và cột", () => {
  const rows = [
    { id: "mem_a", title: "Bài một", kind: "lesson", tags: ["git", "hook"] },
    { id: "mem_b", title: "Bài hai", kind: "lesson", tags: [] },
  ];
  const md = renderIndex(rows);
  const lines = md.split("\n").filter((l) => l.trim().startsWith("|"));
  assert.equal(lines.length, 4, "header + dòng phân cách + 2 dòng dữ liệu");
  assert.match(md, /\|\s*id\s*\|/, "có cột id");
  assert.match(md, /mem_a/);
  assert.match(md, /git, hook/);
});

test("renderIndex có số dòng dữ liệu bằng số bài, kể cả khi rỗng", () => {
  assert.match(renderIndex([]), /0 bài/);
});

test("writeIndex ghi INDEX.md vào gốc kho, ghi đè lần trước", () => {
  const root = mkTmp();
  put(root, "a.md", LESSON("mem_a", "Bài một", "lesson", ["x"]));
  const p = writeIndex(root);
  assert.equal(p, path.join(root, "INDEX.md"));
  const first = fs.readFileSync(p, "utf8");
  assert.match(first, /mem_a/);

  put(root, "b.md", LESSON("mem_b", "Bài hai", "lesson", []));
  writeIndex(root);
  const second = fs.readFileSync(p, "utf8");
  assert.match(second, /mem_b/);
  assert.equal((second.match(/^\| mem_/gm) || []).length, 2, "không nhân đôi dòng cũ");
});

test("writeIndex chịu được kho chưa có thư mục lessons", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "ecc-index-empty-"));
  const p = writeIndex(root);
  assert.ok(fs.existsSync(p));
  assert.match(fs.readFileSync(p, "utf8"), /0 bài/);
});
