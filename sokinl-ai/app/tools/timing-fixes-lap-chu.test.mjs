// Phụ đề không được in một chữ hai lần khi hai câu đọc sát nhau (lỗi thật 22/12/2026: «Chọn nhanh nhé. Đang» rồi «Đang thử tay nghề»).
// Chạy: node --test sokinl-ai/app/tools/timing-fixes-lap-chu.test.mjs
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { applyCaptionFix } from "./timing-fixes.mjs";

function fix(lines, words) {
  const dir = mkdtempSync(path.join(tmpdir(), "cap-"));
  try {
    mkdirSync(path.join(dir, "data"));
    writeFileSync(path.join(dir, "index.html"), "/*TIMING:BEGIN*//*TIMING:END*/");
    writeFileSync(path.join(dir, "data/timeline.json"), JSON.stringify({ scenes: { a: { lines } }, captions: [{ start: 0, end: 9, words }] }));
    applyCaptionFix(dir);
    return JSON.parse(readFileSync(path.join(dir, "data/timeline.json"), "utf8")).captions.map((c) => c.words.map((w) => w[0]).join(" "));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("hai câu nối liền: chữ đầu câu sau chỉ thuộc câu sau", () => {
  const got = fix([{ on: 21.924, off: 23.084 }, { on: 23.084, off: 24.444 }],
    [["Chọn", 21.924], ["nhanh", 22.284], ["nhé.", 22.504], ["Đang", 23.084], ["thử", 23.164], ["tay", 23.364], ["nghề.", 23.464]]);
  assert.deepEqual(got, ["Chọn nhanh nhé.", "Đang thử tay nghề."]);
});

test("chữ cuối câu trước nằm sát mốc nối vẫn thuộc câu trước", () => {
  const got = fix([{ on: 1, off: 2 }, { on: 2, off: 3 }], [["Mưa", 1], ["khó", 1.5], ["bán.", 1.96], ["Đổi", 2], ["chỗ", 2.4], ["được.", 2.7]]);
  assert.deepEqual(got, ["Mưa khó bán.", "Đổi chỗ được."]);
});

test("mốc chữ lệch nhẹ ngoài câu vẫn được giữ, không mất chữ", () => {
  assert.deepEqual(fix([{ on: 1, off: 2 }], [["Mưa", 0.96], ["khó", 1.5], ["bán.", 2.04]]), ["Mưa khó bán."]);
});
