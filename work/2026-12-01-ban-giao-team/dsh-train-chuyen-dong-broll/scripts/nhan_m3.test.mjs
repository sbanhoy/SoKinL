// nhan_m3.test.mjs: kiểm trichNhan (bộ tách nhãn giây của tu_duyet_m3.mjs).
// Chạy: node --test work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts/nhan_m3.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { trichNhan } from "./nhan_m3.mjs";

test("giữ nhãn hai chữ số thập phân, không cắt thành 28s (lỗi cũ)", () => {
  assert.deepEqual(trichNhan("5.28s"), ["5.28s"]);
  assert.deepEqual(trichNhan("ô 5.28s chữ hiện dần"), ["5.28s"]);
  assert.deepEqual(trichNhan("12.345s"), ["12.345s"]);
});

test("nhãn giây nguyên", () => {
  assert.deepEqual(trichNhan("12s"), ["12s"]);
  assert.deepEqual(trichNhan("0s và 60s"), ["0s", "60s"]);
});

test("nhãn dưới một giây", () => {
  assert.deepEqual(trichNhan("0.5s"), ["0.5s"]);
});

test("nhiều nhãn trong một câu: giữ thứ tự xuất hiện", () => {
  assert.deepEqual(trichNhan("10.25s và 3s"), ["10.25s", "3s"]);
  assert.deepEqual(trichNhan("ô A (5.28s), ô B (7.44s), ô C (12s)"), ["5.28s", "7.44s", "12s"]);
});

test("mỗi nhãn một lần", () => {
  assert.deepEqual(trichNhan("5.28s, 3s, 5.28s và 3s"), ["5.28s", "3s"]);
});

test("chuỗi không có nhãn", () => {
  assert.deepEqual(trichNhan("không có mốc giây nào ở đây"), []);
  assert.deepEqual(trichNhan(""), []);
  assert.deepEqual(trichNhan(null), []);
  assert.deepEqual(trichNhan(undefined), []);
});

test("không bắt đuôi của từ khác", () => {
  assert.deepEqual(trichNhan("frames và hours"), []);
  assert.deepEqual(trichNhan("3 frames, 2 hours"), []);
  assert.deepEqual(trichNhan("3seconds và 2habits"), []);
});

test("không bắt số dính chữ (P05s, x5s)", () => {
  assert.deepEqual(trichNhan("P05s"), []);
  assert.deepEqual(trichNhan("x5s"), []);
  assert.deepEqual(trichNhan("mã 5.28s"), ["5.28s"]);
});
