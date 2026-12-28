// kieu-mat.ts: kiểu chữ dán vào mặt phẳng thật (tường, sàn, tủ, mái). Dùng cùng `dan` = bốn góc mặt phẳng trên khung hình.
import { VAO } from "./dong";
import { DAO, co_, loi, noRong, tachKyTu } from "./do-nghe";
import type { KieuMo } from "./kieu";
import { type HangXep, beNgangNhom, chu, doc } from "./xep";

const HOA = (s: string) => s.toLocaleUpperCase("vi");
const GOC_TUONG = (phai: boolean): KieuMo => ({
  nguon: "035 «What / do you / know / about», «that / house / coming up in / Lehigh?»",
  dung: (cau) => {
    const hang = cau.map((d): HangXep => {
      if (co_(d, "khoa")) return { n: chu(loi(d), "popDam", 144, VAO.tuong, { ton: DAO, lop: 9 }), khe: 3, de: 18 };
      if (co_(d, "mem")) return { n: chu(loi(d), "popRatManh", 88, VAO.tuong), khe: 3, de: 8, lui: 6 };
      return { n: chu(loi(d), "popDam", 136, VAO.tuong), khe: 3, de: 18 };
    });
    const rong = Math.max(...hang.map((h) => beNgangNhom(h.n)));
    return doc(phai ? hang.map((h) => ({ ...h, lui: rong - beNgangNhom(h.n), cacLui: [] })) : hang.map((h) => ({ ...h, cacLui: [] })));
  },
  nhip: (i) => i * 1.7, ra: "bay", raLech: (i) => i, bong: [4, 6, 3, 0.28],
});
export const KIEU_MAT: Record<string, KieuMo> = {
  "wall-corner-stack": GOC_TUONG(false),
  /** mặt tường bên trái góc: các dòng thẳng mép phải, áp vào cạnh tường */
  "wall-corner-stack-trai": GOC_TUONG(true),
  "difference-surface-label": {
    nguon: "027 và 069: nhãn dán lên tủ, bàn; cả khối đảo màu theo mặt nằm dưới",
    dung: (cau) => doc(cau.map((d): HangXep => (co_(d, "khoa")
      ? { n: chu(loi(d), "grotDam", 200, { ...VAO.hien, tuDo: () => ({}) }, { ton: { dao: "#f0f0f0" }, lop: 9, bong: [3, 4, 4, 0.3] }), khe: 3, de: 16, lui: 75 }
      : { n: chu(loi(d), "grotManhNghieng", 168, { ...VAO.hien, tuDo: () => ({}) }, { ton: "trang", bong: [3, 5, 4, 0.34] }), khe: 8 }))),
    /* từ đậm hiện trước, dòng mảnh sau 2 khung */ nhip: (_i, m) => (m.lop === 9 ? 0 : 2), ra: "cat", raLech: () => 0, bong: [0, 0, 0, 0],
  },
  "floor-lying-type": {
    nguon: "066 «SOUGHT - AFTER / NEIGHBORHOODS» trên sàn",
    dung: (cau) => {
      const hang = cau.map((d) => tachKyTu(HOA(loi(d)), "sanDam", 170, VAO.san, { ton: co_(d, "khoa") ? "den" : { mau: "rgba(255,255,255,.88)" }, bong: null }));
      const rong = Math.max(...hang.map(beNgangNhom));
      return doc(hang.map((n): HangXep => ({ n, khe: 34, lui: (rong - beNgangNhom(n)) / 2 })));
    },
    nhip: (_i, m, j) => 3 + m.hang + j * 1.1, ra: "mo", raLech: () => 0, bong: [0, 0, 0, 0],
  },
  "roofline-standing-letters": {
    nguon: "101 «UNDER / 1,800 / SQFT»",
    dung: (cau) => {
      const iSo = Math.max(0, cau.findIndex((d) => co_(d, "khoa")));
      const phu = cau.map((d, i) => (i === iSo ? null : i < iSo ? tachKyTu(HOA(loi(d)), "oswald", 122, VAO.latMai, { lop: 9, bong: [3, 5, 4, 0.4] }) : chu(HOA(loi(d)), "hepDonVi", 160, VAO.moCham)));
      const rongPhu = Math.max(1, ...phu.map((n) => (n ? beNgangNhom(n) : 0)));
      // số ngắn như «24» phải nở ra cho rộng gần bằng dòng đơn vị, không thì số thành phụ
      const so = noRong((x) => chu(HOA(loi(cau[iSo])), "hepSo", x, VAO.moCham), rongPhu * 1.12, 240, 420).n;
      const rong = Math.max(rongPhu, beNgangNhom(so));
      return doc(phu.map((n, i): HangXep => (n ? { n, khe: 5, de: 10, lui: rong - beNgangNhom(n) - (i < iSo ? 14 : 0) } : { n: so, khe: 5, de: 12, lui: 0 })));
    },
    nhip: (_i, m, j) => (m.vao.lat ? j * 0.5 : 5), ra: "phong", raLech: () => 0, bong: [3, 5, 4, 0.32],
  },
};
