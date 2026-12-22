import { test } from "node:test";
import assert from "node:assert/strict";
import { conChuMau, tuChiaCanh } from "../scripts/tu-chia.mjs";

for (const giay of [3.2, 5.7, 12, 27, 100.5]) test(`footage ${giay} s: cảnh nằm trong footage, không chồng, không nhãn`, () => {
  const c = tuChiaCanh(giay);
  assert.ok(c.length >= 1 && c.length <= 10);
  c.forEach((x, i) => {
    assert.ok(x.a + x.play / 30 <= giay);
    assert.equal(x.nhan, undefined);
    if (i) assert.ok(x.a >= c[i - 1].a + c[i - 1].play / 30 - 0.011);
  });
});
test("footage quá ngắn báo lỗi", () => assert.throws(() => tuChiaCanh(2), /tối thiểu/));
test("nhận ra chữ mẫu", () => {
  assert.equal(conChuMau({ hook: { ten: "Diamond Sky." }, ket: { ten: "Nhà A." } }), true);
  assert.equal(conChuMau({ hook: { ten: "Nhà A." }, ket: { ten: "Nhà A." } }), false);
});
