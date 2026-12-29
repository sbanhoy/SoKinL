// node --test loi.test.mjs : chuyển động và khoá khối, không cần trình duyệt
import assert from "node:assert/strict";
import { test } from "node:test";
import { dangTat, lacTroiTu, quangVao, trangThai, VAO } from "./dong.ts";
import { chiaTu, chongCot, demTu, doiCot, khoaHang, tachCau } from "./khoa.ts";

const gan = (a, b, sai) => assert.ok(Math.abs(a - b) <= sai, `${a} không gần ${b} (±${sai})`);

test("quãng vào khớp số đo mốc 127: 180 × 0,68^n", () => {
  gan(quangVao(VAO.gat, 0), 180, 1e-6);
  gan(quangVao(VAO.gat, 3), 180 * 0.68 ** 3, 1e-6);
});

test("chưa tới giờ thì không vẽ", () => {
  assert.equal(trangThai({ k: -0.01, vao: VAO.thuong }), null);
});

test("nhoè chỉ theo trục đi, tắt dần, không quá 20", () => {
  const doc = trangThai({ k: 1, vao: VAO.mo });
  assert.equal(doc.nhoeX, 0);
  assert.ok(doc.nhoeY > 1 && doc.nhoeY <= 20);
  const ngang = trangThai({ k: 1, vao: { ...VAO.thuong, huong: "phai" } });
  assert.equal(ngang.nhoeY, 0);
  assert.ok(ngang.nhoeX > 1);
  assert.ok(trangThai({ k: 40, vao: VAO.mo }).nhoeY < 0.3);
});

test("chớp tắt: đủ 3 lần ở mọi tốc độ khung, giữa hai lần luôn có khung sáng", () => {
  for (const fps of [24, 25, 30, 50, 60]) for (const chop of [[5, 7, 9], [6, 8, 10], [8, 10, 12], [10, 12, 14]]) {
    for (let vao = 0; vao < 40; vao++) { // giờ vào lệch thì k rơi đúng .5 ở 25 fps
      const tat = Array.from({ length: fps * 3 }, (_, n) => (n * 30) / fps - vao).filter((k) => k >= 0).map((k) => dangTat(k, chop, fps));
      const lan = tat.filter((t, i) => t && !tat[i - 1]).length;
      assert.equal(lan, 3, `${fps} fps, ${chop}, vào ${vao}`);
      const dai = Math.max(...tat.join("").split("false").map((x) => x.length / 4));
      assert.ok((dai * 1000) / fps <= 42, `${fps} fps, vào ${vao}: một lần tắt dài ${dai} khung`);
    }
  }
  assert.deepEqual([...Array(30).keys()].filter((k) => dangTat(k, [6, 8, 10], 30)), [6, 8, 10]);
});

test("ra phóng: 1 -> 1,10 trong 8 khung rồi cắt cứng, không mờ", () => {
  const o = (g) => trangThai({ k: 60 + g, vao: VAO.cuon, ra: { kieu: "phong", k: 60 } });
  assert.equal(o(0).tiLe, 1);
  gan(o(7).tiLe, 1.1, 1e-9);
  assert.equal(o(7).duc, 1);
  assert.equal(o(8), null);
});

test("ra phóng: mảnh vào ở giờ lẻ vẫn tắt cùng một khung với cả khối", () => {
  for (const fps of [24, 30, 60]) for (let i = 1; i < 400; i++) {
    const vao = (i * 0.137) % 40; const kt = 93; const k = kt + 8;
    assert.equal(trangThai({ k: k - vao, vao: VAO.cuon, ra: { kieu: "phong", k: kt - vao } }), null, `${fps} ${vao}`);
  }
});

test("ra bay lên: khởi động chậm, tới 262 px ở 700 ms, rồi mất", () => {
  const o = (g) => trangThai({ k: 60 + g, vao: VAO.thuong, ra: { kieu: "bay", k: 60 } });
  assert.ok(Math.abs(o(3).y) < 6, "100 ms đầu gần như đứng yên");
  gan(o(21).y, -262, 6);
  assert.equal(o(23), null);
});

test("ra mờ tại chỗ: không dời, không nhoè", () => {
  const s = trangThai({ k: 62, vao: VAO.thuong, ra: { kieu: "mo", k: 60, dai: 4 } });
  gan(s.y, 0, 0.1);
  assert.equal(s.nhoeY < 0.1, true);
  gan(s.duc, 0.5, 0.01);
});

test("tách câu: | xuống dòng, *khoá*, _mềm_, chuẩn NFC", () => {
  const c = tachCau("Căn này|giá _chưa tới_|*3 tỷ*".normalize("NFD"));
  assert.equal(c.length, 3);
  assert.deepEqual(c[1], [{ s: "giá", loai: "thuong" }, { s: "chưa tới", loai: "mem" }]);
  assert.deepEqual(c[2], [{ s: "3 tỷ", loai: "khoa" }]);
  assert.equal(c[0][0].s, "Căn này".normalize("NFC"));
});

test("dấu câu sau từ khoá dán liền, không chèn khoảng trắng", () => {
  assert.deepEqual(tachCau("trả *trước*, ít")[0].map((c) => c.s), ["trả", "trước,", "ít"]);
  assert.deepEqual(tachCau("_Chưa tới_?")[0].map((c) => c.s), ["Chưa tới?"]);
  assert.deepEqual(tachCau("*3 tỷ*!|(giá *thật*)")[1].map((c) => c.s), ["(giá", "thật)"]);
  assert.deepEqual(tachCau("lãi *8*% một năm")[0].map((c) => c.s), ["lãi", "8%", "một năm"]);
});

test("chữ viết liền từ khoá, dấu mở ngoặc: nhập vào từ khoá, không thành từ riêng", () => {
  const thu = (c) => tachCau(c)[0].map((x) => x.s);
  assert.deepEqual(thu("“*Thật*” đấy"), ["“Thật”", "đấy"]);
  assert.deepEqual(thu("giá (*3 tỷ*)"), ["giá", "(3 tỷ)"]);
  assert.deepEqual(thu("*25*/m²"), ["25/m²"]);
  assert.deepEqual(thu("lãi *8*%/năm"), ["lãi", "8%/năm"]);
  assert.deepEqual(thu("mua *nhà*-đất"), ["mua", "nhà-đất"]);
  assert.equal(demTu(tachCau("“*Thật*” đấy")), 2);
  assert.throws(() => tachCau("khổ 5*20 m, lô *góc*"), /lẻ/);
});

test("đếm từ và chia mốc theo từ", () => {
  assert.equal(demTu(tachCau("Giá nhà|_vì hy vọng_|*số liệu*")), 7);
  // mảnh: «Giá nhà» gộp 2 từ, rồi v-ì (từ 2), h-y (từ 3)
  assert.deepEqual(chiaTu([2, 1, 0, 1, 0]), [{ tu: 0, j: 0 }, { tu: 2, j: 0 }, { tu: 2, j: 1 }, { tu: 3, j: 0 }, { tu: 3, j: 1 }]);
});

const cot = (x0, tren, duoi, dTren, dDuoi) => ({ x0, tren: Float64Array.from(tren), duoi: Float64Array.from(duoi), dTren: Uint8Array.from(dTren ?? tren.map(() => 0)), dDuoi: Uint8Array.from(dDuoi ?? tren.map(() => 0)) });

test("cột có dấu thì hở, cột không dấu được đè", () => {
  const a = cot(0, [100, 100], [0, 0]);
  assert.equal(khoaHang(a, cot(0, [80, 80], [0, 0]), 10, 0, { de: 14 }), 66);
  assert.equal(khoaHang(a, cot(0, [80, 80], [0, 0], [0, 1]), 10, 0, { de: 14 }), 90);
  assert.equal(khoaHang(cot(0, [100, 100], [0, 30], undefined, [0, 1]), cot(0, [80, 80], [0, 0]), 10, 0, { de: 14 }), 120, "dấu nặng không bao giờ bị đè");
  assert.equal(khoaHang(cot(0, [100, 100], [0, 30]), cot(0, [80, 80], [0, 0]), 10, 0, { de: 14, cat: 4 }), 70, "đuôi g, y chỉ tính sâu 4 px");
  assert.equal(khoaHang(cot(0, [100, 100], [0, 30]), cot(0, [80, 80], [0, 0], [0, 1]), 10, 0, { de: 14, cat: 4 }), 120, "nhưng gặp dấu của dòng dưới thì tính đủ: «gần» không được thành «gân»");
});

test("khoá khối: khe nhỏ nhất đúng bằng khe đặt", () => {
  const a = cot(0, [100, 100, 100], [0, 0, 30]); // dấu nặng ở cột 2
  const b = cot(0, [80, 80, 80], [0, 0, 0]);
  assert.equal(khoaHang(a, b, 10, 0), 30 + 80 + 10);
});

test("khoá khối: dấu nặng rơi vào chỗ trống thì dòng dưới chui lên", () => {
  const a = cot(0, [100, 100, 100], [0, 0, 30]);
  const b = cot(0, [80, 80, 40], [0, 0, 0]);
  assert.equal(khoaHang(a, b, 10, 0), 90);
});

test("khoá khối: nới ngang bắt cả cột kề", () => {
  const a = cot(0, [100, 100, 100], [0, 0, 30]);
  const b = cot(0, [80, 80, 40], [0, 0, 0]);
  assert.equal(khoaHang(a, b, 10, 1), 30 + 80 + 10);
});

test("chồng cột: gộp hai hàng, dời đúng", () => {
  const t = chongCot([doiCot(cot(0, [10, 10], [0, 0]), 0, 0), doiCot(cot(0, [10, 10], [5, 5]), 1, 100)]);
  assert.equal(t.x0, 0);
  assert.deepEqual([...t.duoi], [0, 105, 105]);
});

test("con lắc của từ trồi khớp clip gốc 006: «this», «is», «home», «catching»", () => {
  // [khung 30 hình/giây từ lúc vào, góc đo], đo lại 29/12 ở đủ 60 hình/giây, đã trừ độ nghiêng gốc của từng từ
  for (const [k, g] of [[4.5, -1.81], [8.5, 0.42], [12.5, 1.88], [16.5, 1.67]]) gan(lacTroiTu(k, false), g, 0.45); // this
  for (const [k, g] of [[2.25, -1.94], [7.25, -0.25], [14.25, 1.61], [17.75, 1.23], [31.25, -1.02], [47.25, -0.31]]) gan(lacTroiTu(k, false), g, 0.45); // is
  for (const [k, g] of [[4, -0.99], [8, 0.15], [12, 0.96]]) gan(lacTroiTu(k, true), g, 0.45); // home
  for (const [k, g] of [[12.25, 1.14], [14.75, 1.25], [27.25, -0.84], [39.75, 0.53], [46.75, -0.11]]) gan(lacTroiTu(k, true), g, 0.45); // catching
  assert.ok(lacTroiTu(0, false) < -2, "vào là đã nghiêng trái");
  assert.equal(lacTroiTu(-1, false), 0);
  assert.ok(Math.abs(lacTroiTu(240, false)) < 0.05, "tắt dần tới đứng yên");
});
