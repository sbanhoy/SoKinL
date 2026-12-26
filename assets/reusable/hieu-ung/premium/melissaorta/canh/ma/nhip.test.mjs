// node --test nhip.test.mjs : nhịp chuyển cảnh, không cần trình duyệt
import assert from "node:assert/strict";
import { test } from "node:test";
import { CHUYEN, TEN_CHUYEN, luc, YEN } from "./nhip.ts";

const gan = (a, b, sai, ghi) => assert.ok(Math.abs(a - b) <= sai, `${ghi}: ${a} khác ${b}`);
test("khung đầu là cảnh cũ nguyên vẹn, khung cuối là cảnh mới nguyên vẹn (không giật khi vào ra hiệu ứng)", () => {
  for (const t of TEN_CHUYEN) {
    const dau = luc(t, 0); const cuoi = luc(t, CHUYEN[t].dai);
    for (const c of ["x", "y", "xoay", "net", "tim", "ro"]) { gan(dau[c], YEN[c], 0.02, `${t} đầu ${c}`); gan(cuoi[c], YEN[c], 0.02, `${t} cuối ${c}`); }
    gan(dau.ti, 1, 0.01, `${t} đầu tỉ lệ`); gan(cuoi.ti, 1, 0.012, `${t} cuối tỉ lệ`); gan(cuoi.sang, 1, 0.05, `${t} cuối sáng`);
    assert.equal(dau.moi, 0, t);
    assert.ok(cuoi.moi === 1 || cuoi.rem >= 1 || cuoi.tan === 1, `${t}: cuối chưa sang cảnh mới`);
  }
});
test("quất máy: cảnh mới đi tiếp cùng hướng với cảnh cũ, đủ bốn hướng", () => {
  for (const [h, truc, dau] of [["trai", "x", -1], ["phai", "x", 1], ["len", "y", -1], ["xuong", "y", 1]]) {
    const v = (k) => luc("mirror-edge-whip-pan", k + 0.5, h)[truc] - luc("mirror-edge-whip-pan", k, h)[truc];
    assert.ok(v(3) * dau > 0, `${h} cảnh cũ`); assert.ok(v(6) * dau > 0, `${h} cảnh mới`);
  }
});
test("đà giảm đều sau khi đổi cảnh: quãng còn lại không bao giờ tăng, không vọt quá đích", () => {
  for (const [t, c, d] of [["mirror-edge-whip-pan", "x", 0], ["zoom-radial-blur-cut", "ti", 1], ["spin-vortex-blur-cut", "xoay", 0]]) {
    let cu = Infinity;
    for (let k = CHUYEN[t].doi; k <= CHUYEN[t].dai; k++) { const q = Math.abs(luc(t, k)[c] - d); assert.ok(q <= cu + 1e-9, `${t} khung ${k}`); cu = q; }
  }
});
