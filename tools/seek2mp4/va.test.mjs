import { test } from "node:test";
import assert from "node:assert/strict";
import { EDITS, applyPatch, isPatched } from "./va.mjs";

// Khung mã seek2mp4 0.2.9 quanh chỗ vá, đủ để chạy thật.
const SRC = `${EDITS[0][0]}
  const timelines = () => window.__list;
${EDITS[2][0]}  };
}
function install(fps) { return null || hyperframesCompositionSeek(); }`.replace("return null || hyperframesCompositionSeek()", "return null\n      || hyperframesCompositionSeek()");

// Timeline giả: tween dài (0→10 s) ghi y tới -10; tween chớp (5→5,2 s) ghi y = 50 lúc đang chạy, như cảnh macro của kit-app-teardown.
function fakeTimeline(log) {
  let now = 0;
  const tl = {
    y: null,
    progress(p) { tl.totalTime(p * 10); },
    totalTime(t) {
      if (t === now) return;
      const [a, b] = [Math.min(now, t), Math.max(now, t)];
      log.push(t);
      tl.y = -t;
      if (b > 5 && a < 5.2) tl.y = 50;
      now = t;
    },
  };
  return tl;
}
const patchedSeek = (tl, fps) => new Function("window", `${applyPatch(SRC)}; return install(${fps});`)({ __list: [tl] });

test("khung 0 được vẽ thật ngay lần tua đầu", () => {
  const log = [];
  const tl = fakeTimeline(log);
  patchedSeek(tl, 30)(0);
  assert.equal(Math.abs(tl.y), 0); // null (chưa vẽ) sẽ thành 0, nên kiểm thêm:
  assert.notEqual(tl.y, null);
  assert.ok(log.length > 0);
});

test("nhảy vào giữa timeline ra đúng như đi tuần tự từ đầu", () => {
  const tuanTu = fakeTimeline([]);
  const s1 = patchedSeek(tuanTu, 30);
  for (let f = 0; f <= 240; f++) s1(f / 30);
  const nhay = fakeTimeline([]);
  patchedSeek(nhay, 30)(8);
  assert.equal(nhay.y, -8);
  assert.equal(nhay.y, tuanTu.y);
});

test("tua lùi thì làm lại từ đầu", () => {
  const tl = fakeTimeline([]);
  const s = patchedSeek(tl, 30);
  s(8); s(6);
  assert.equal(tl.y, -6);
});

test("vá hai lần vẫn một; mã lạ thì báo lỗi, không vá bừa", () => {
  const once = applyPatch(SRC);
  assert.ok(isPatched(once));
  assert.equal(applyPatch(once), once);
  assert.throws(() => applyPatch("khac han"), /không thấy chỗ vá/);
});
