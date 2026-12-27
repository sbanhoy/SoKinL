import assert from "node:assert/strict";
import { test } from "node:test";
import { phanTich, tuKhoa } from "./phan-tich.mjs";
const dung = (n, tao, bo = () => false) => Array.from({ length: n }, (_, f) => (f < 5 || bo(f) ? [] : [[1, "nhà", ...tao(f - 5)]]));
test("chữ trồi 200·0,7^k: chạm khi tốc độ còn 1/5, khoảng khung 5+5", () => { const r = phanTich(dung(60, (k) => [540, 500 + 200 * 0.7 ** k, 300, 100, 1, 0]), 30); assert.equal(r.to.hien, 5); assert.ok(Math.abs(r.to.cham - 10.5) <= 1, String(r.to.cham)); assert.equal(r.to.kieu, "len"); });
test("chữ rơi vọt quá đích: chạm lúc đi qua đích, không phải lúc hết lắc", () => { const b = [-300, -70, 44, 92, 120, 126, 100, 60, 20, 0]; const r = phanTich(dung(60, (k) => [540, 500 + (b[k] ?? 0), 300, 100, 1, 0]), 30); assert.ok(r.to.cham >= 6 && r.to.cham <= 7, String(r.to.cham)); assert.equal(r.to.kieu, "xuong"); });
test("chữ hiện tại chỗ, rõ dần: chạm khi đậm quá nửa", () => { const r = phanTich(dung(60, (k) => [540, 500, 300, 100, Math.min(1, 0.1 + k * 0.1), 0]), 30); assert.equal(r.to.cham, 9); assert.equal(r.to.kieu, "hien"); });
test("chớp một khung không tách thành hai lượt", () => { const r = phanTich(dung(60, () => [540, 500, 300, 100, 1, 0], (f) => [12, 14, 16].includes(f)), 30); assert.equal(r.mau.length, 1); assert.deepEqual(r.chop, [12, 14, 16]); });
test("chữ chớp bị gắn lại thành thẻ khác, vẽ ba lớp chồng: vẫn là một mẩu", () => { const k = dung(60, () => [540, 500, 300, 100, 1, 0], (f) => [12, 14].includes(f)).map((d, f) => d.flatMap((x) => [1, 2, 3].map((l) => [f * 10 + l, ...x.slice(1)]))); const r = phanTich(k, 30); assert.equal(r.mau.length, 1); assert.deepEqual(r.chop, [12, 14]); });

test("chữ được nhấn thắng chữ to nhất; con số được nhấn thắng chữ", () => {
  const k = Array.from({ length: 30 }, (_, f) => [...(f >= 2 ? [[1, "khoảng", 500, 300, 400, 100, 1, 0]] : []), ...(f >= 9 ? [[2, "10", 500, 420, 120, 90, 1, 0]] : [])]);
  assert.equal(phanTich(k, 30).to.chu, "khoảng"); assert.equal(phanTich(k, 30, tuKhoa("bề ngang|khoảng|10 m")).to.chu, "10");
  assert.deepEqual(tuKhoa("trước *3m*|và sau 2m"), ["3m"]); assert.deepEqual(tuKhoa("căn góc|đẹp"), []);
});

test("chữ sống ngắn rồi lao đi: chạm là lúc đáp xuống, không phải lúc rời", () => {
  const y = (f) => (f < 5 ? 400 - 20 * (5 - f) : f < 18 ? 400 : 400 - 60 * (f - 17)), k = Array.from({ length: 24 }, (_, f) => (f < 22 ? [[1, "10", 500, y(f), 120, 90, 1, 0]] : []));
  assert.ok(Math.abs(phanTich(k, 24).to.cham - 5) <= 1, String(phanTich(k, 24).to.cham));
});

test("đếm số đứng yên tới lúc cắt: đo trọn, chạm ở lúc dừng", () => {
  const k = Array.from({ length: 27 }, (_, f) => [[1, "2.860", 500, 400 - 8 * Math.min(f, 22), 300, 90, 1, 0]]); assert.ok(phanTich(k, 30).to.cham >= 22, String(phanTich(k, 30).to.cham)); });
