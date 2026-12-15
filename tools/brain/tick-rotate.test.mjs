// tools/brain/tick-rotate.test.mjs — test cho rotateIfBig() trong tick.mjs.
// Dữ liệu giả trong os.tmpdir(); không chạy tick.mjs thật, không đụng .agents/state/.
// Chạy: node --test tools/brain/tick-rotate.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { rotateIfBig } from "./tick.mjs";

function mkTmp() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "tick-rotate-"));
}

function don(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

test("(a) file nhỏ hơn ngưỡng: không đổi tên, nội dung nguyên vẹn", () => {
  const dir = mkTmp();
  try {
    const file = path.join(dir, "tick-shadow.jsonl");
    fs.writeFileSync(file, '{"a":1}\n', "utf8");

    assert.equal(rotateIfBig(file, 1024), false);
    assert.equal(fs.readFileSync(file, "utf8"), '{"a":1}\n');
    assert.equal(fs.existsSync(`${file}.1`), false);
  } finally {
    don(dir);
  }
});

test("(b) file vượt ngưỡng: đổi thành .1, ghi tiếp tạo file mới", () => {
  const dir = mkTmp();
  try {
    const file = path.join(dir, "tick-shadow.jsonl");
    const cu = `${"x".repeat(2048)}\n`;
    fs.writeFileSync(file, cu, "utf8");

    assert.equal(rotateIfBig(file, 1024), true);
    assert.equal(fs.existsSync(file), false);
    assert.equal(fs.readFileSync(`${file}.1`, "utf8"), cu);

    fs.appendFileSync(file, '{"b":2}\n', "utf8"); // lượt ghi kế tiếp tự tạo file mới
    assert.equal(fs.readFileSync(file, "utf8"), '{"b":2}\n');
  } finally {
    don(dir);
  }
});

test("(c) bản .1 cũ bị ghi đè, không để lại rác", () => {
  const dir = mkTmp();
  try {
    const file = path.join(dir, "tick-shadow.jsonl");
    fs.writeFileSync(`${file}.1`, "ban-cu\n", "utf8");
    fs.writeFileSync(file, "y".repeat(2048), "utf8");

    assert.equal(rotateIfBig(file, 1024), true);
    assert.equal(fs.readFileSync(`${file}.1`, "utf8"), "y".repeat(2048));
    assert.equal(fs.readdirSync(dir).length, 1); // chỉ còn .1
  } finally {
    don(dir);
  }
});

test("(d) file không tồn tại: không lỗi, trả false", () => {
  const dir = mkTmp();
  try {
    const file = path.join(dir, "chua-co.jsonl");
    assert.equal(rotateIfBig(file, 1024), false);
    assert.equal(fs.existsSync(file), false);
    assert.equal(fs.readdirSync(dir).length, 0);
  } finally {
    don(dir);
  }
});

test("(e) ngưỡng mặc định 5 MB: file 5 MB + 1 byte thì xoay", () => {
  const dir = mkTmp();
  try {
    const file = path.join(dir, "tick-shadow.jsonl");
    const to = 5 * 1024 * 1024;
    fs.writeFileSync(file, Buffer.alloc(to + 1, 120));

    assert.equal(rotateIfBig(file), true);
    assert.equal(fs.statSync(`${file}.1`).size, to + 1);
  } finally {
    don(dir);
  }
});
