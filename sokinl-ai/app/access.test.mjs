import test from "node:test";
import assert from "node:assert/strict";
import { safeEqual } from "./access.mjs";

test("safeEqual: khớp đúng, lệch, khác độ dài, rỗng, không phải chuỗi", () => {
  assert.equal(safeEqual("abc123", "abc123"), true);
  assert.equal(safeEqual("abc124", "abc123"), false);
  assert.equal(safeEqual("abc", "abc123"), false);
  assert.equal(safeEqual("", ""), false);
  assert.equal(safeEqual(undefined, "abc"), false);
  assert.equal(safeEqual(null, "abc"), false);
});
