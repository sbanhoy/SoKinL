// Test mốc cắt poster: frame phải ở lúc chữ đã đứng yên, không còn 0.85s như bản cũ.
// Chạy: node --test sokinl-ai/app/tools/poster.test.mjs
//
// Vì sao có file này: poster là frame 0 của bản social nên quyết định ảnh bìa. Bản cũ cắt cứng
// 0.85s của cảnh mở màn, đúng lúc chữ còn đang bay vào, nên bìa trúng khung nửa chữ.
import test from "node:test";
import assert from "node:assert/strict";
import { posterCandidateOffsets, POSTER_SETTLE_MIN_SEC } from "./poster.mjs";

test("1. cảnh 3s: mốc chính đủ muộn để chữ đứng yên, không còn 0.85s", () => {
  const offs = posterCandidateOffsets(3);
  assert.ok(offs.length >= 2, "phải có vài mốc để so tương phản");
  assert.equal(offs[1], 1.8, "60% của cảnh 3s");
  assert.ok(offs[1] >= POSTER_SETTLE_MIN_SEC);
  assert.ok(!offs.includes(0.85), "không cắt đúng lúc chữ đang bay vào");
});

test("2. mọi mốc nằm trong biên cảnh, không đè cảnh sau", () => {
  for (const dur of [0.8, 1.2, 2, 3, 5, 8]) {
    const offs = posterCandidateOffsets(dur);
    assert.ok(offs.length >= 1, `cảnh ${dur}s phải có ít nhất 1 mốc`);
    for (const t of offs) {
      assert.ok(t > 0.15 && t < dur - 0.15, `mốc ${t}s ngoài cảnh ${dur}s`);
    }
  }
});

test("3. cảnh dài thì mốc theo tỉ lệ, cảnh ngắn thì sát cuối cảnh", () => {
  assert.equal(posterCandidateOffsets(8)[1], 4.8);
  const short = posterCandidateOffsets(1.2);
  assert.ok(short[short.length - 1] <= 1.05, "cảnh 1.2s không thể cắt ở 1.15s");
});

test("4. cảnh quá ngắn không có mốc (caller tự lùi về cảnh đầu)", () => {
  assert.deepEqual(posterCandidateOffsets(0.4), []);
  assert.deepEqual(posterCandidateOffsets(NaN), []);
});
