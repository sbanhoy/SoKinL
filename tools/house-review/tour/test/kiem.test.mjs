import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kiemDuAn } from "../scripts/kiem.mjs";

const mau = () => JSON.parse(readFileSync(new URL("../mau/project.json", import.meta.url), "utf8"));

test("dự án mẫu Diamond Sky đạt", () => assert.deepEqual(kiemDuAn(mau(), { thoiLuongNguon: 100.5 }), []));
test("cảnh vượt độ dài footage bị chặn", () => {
  const p = mau(); p.canh[0].a = 99;
  assert.match(kiemDuAn(p, { thoiLuongNguon: 100.5 }).join("\n"), /vượt độ dài footage/);
});
test("quá 3 nhãn một lần dừng bị chặn", () => {
  const p = mau(); const n = p.canh[1].nhan[0]; p.canh[1].nhan = [n, n, n, n];
  assert.match(kiemDuAn(p).join("\n"), /≤ 3 nhãn/);
});
test("nhãn ra ngoài khung bị chặn", () => {
  const p = mau(); p.canh[1].nhan[0].x = 1300;
  assert.match(kiemDuAn(p).join("\n"), /x ngoài khung/);
});
test("số liệu không nguồn và giá thiếu «tham khảo» bị chặn", () => {
  const p = mau();
  p.soLieu = { tieuDe: "Giá.", dong: [{ nhan: "Giá bán", giaTri: "5,2", donVi: "tỷ", nguon: "", ngay: "", gia: true }] };
  const l = kiemDuAn(p).join("\n");
  assert.match(l, /nguồn \+ ngày/);
  assert.match(l, /tham khảo/);
});
test("vị trí thiếu nguồn OSRM bị chặn", () => {
  const p = mau(); p.viTri = { tieuDe: "Đi đâu.", nguon: "", ngay: "", diem: [{ ten: "Chợ", km: 0, phut: 3 }] };
  const l = kiemDuAn(p).join("\n");
  assert.match(l, /nguồn hoặc ngày/);
  assert.match(l, /km\/phút/);
});
test("SĐT sai bị chặn", () => {
  const p = mau(); p.ket.lienHe.so = "abc";
  assert.match(kiemDuAn(p).join("\n"), /điện thoại/);
});
