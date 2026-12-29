// kieu-mat.ts: kiểu chữ dán vào mặt phẳng thật (tường, sàn, tủ, mái). Dùng cùng `dan` = bốn góc mặt phẳng trên khung hình.
import { type RaRieng, type Vao, VAO, bangBezier } from "./dong";
import { co_, loi, noRong, tachKyTu } from "./do-nghe";
import type { KieuMo } from "./kieu";
import { type TenVai, doChu } from "./phong";
import { type HangXep, type Mieng, type Nhom, beNgangNhom, chu, doc, doi, gop } from "./xep";

const HOA = (s: string) => s.toLocaleUpperCase("vi");
/** 035, bám từng khung 60 hình/giây trong mặt phẳng tường (29/12): quãng còn lại, px. Ba đường: tường trái, tường phải, từ chốt đứng một mình cuối câu. */
const TUONG_VAO = {
  trai: [211, 181, 155, 133, 115.6, 102, 90, 81, 71.6, 63.3, 55.9, 48.5, 43.4, 38.1, 33.8, 29.5, 25.4, 21.9, 19, 16.1, 14.1, 11.8, 10.1, 8.3, 7.1, 5.8, 4.8, 3.7, 2.9, 2.2, 1.6, 1.2, 0.9, 0.5, 0],
  phai: [224, 189, 159, 134, 114, 98, 84.3, 73, 63.6, 55.5, 48.2, 42.3, 36.7, 32, 27.8, 24.1, 20.7, 17.8, 15.2, 13, 10.9, 9.1, 7.4, 6.1, 4.9, 4, 3, 2.3, 1.6, 1.2, 0.8, 0.5, 0.3, 0],
  chot: [206, 159.4, 128.4, 106.2, 89, 74.6, 63.1, 53.2, 45.1, 38.1, 32.3, 27.2, 22.9, 19, 15.8, 12.8, 10.6, 8.6, 6.9, 5.4, 4.1, 3, 2.1, 1.3, 0.8, 0.4, 0],
} as const;
/** Độ rõ lúc vào, cùng nhịp nửa khung: chữ trắng rõ nhanh hơn chữ đảo màu. */
const TUONG_RO = {
  trang: [0.05, 0.18, 0.42, 0.57, 0.68, 0.76, 0.81, 0.85, 0.88, 0.92, 0.93, 0.95, 0.96, 0.97, 0.98, 0.99, 1],
  dao: [0.12, 0.27, 0.41, 0.5, 0.59, 0.63, 0.7, 0.73, 0.78, 0.8, 0.84, 0.85, 0.87, 0.89, 0.9, 0.92, 0.93, 0.95, 0.96, 0.96, 0.97, 0.98, 0.99, 1],
};
const tra = (b: readonly number[], q: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(q))); const s = b[Math.min(b.length - 1, i + 1)]; return b[i] + (s - b[i]) * Math.min(1, Math.max(0, q - i)); };
/** Trồi từ dưới lên trong mặt tường, nhoè dọc theo tốc độ. `kyTu` (thứ tự ký tự): dòng mảnh trồi cùng khối nhưng sáng dần từng ký tự, trái sang phải. */
const vaoTuong = (duong: keyof typeof TUONG_VAO, ro: keyof typeof TUONG_RO, kyTu?: number): Vao => ({
  D: 217, r: 0.8, mo: 9, huong: "len", nhoe: 0.17,
  tuDo: (k) => {
    const y = tra(TUONG_VAO[duong], 2 * k);
    return { y, nhoeY: Math.min(20, (y - tra(TUONG_VAO[duong], 2 * k + 2)) * 0.175), duc: kyTu === undefined ? tra(TUONG_RO[ro], 2 * k) : 1 - (1 - Math.min(1, Math.max(0, (k - (duong === "trai" ? 1 + 0.15 * kyTu : 1.7 + 0.22 * kyTu)) / (duong === "trai" ? 3 : 4)))) ** 1.6 };
  },
});
/** Lối ra chung một dáng cho mọi dòng, đo ở 035: 34,7 khung; giờ ra và quãng riêng từng dòng nằm ở `Mieng.ra`. Quá 34,7 khung thì đi tiếp theo đà. */
const RA_TUONG = bangBezier(-1, 34.7, [0.64, 0, 0.8, 0.244]).map((x) => 1 + x);
const quangRa = (g: number) => { const n = RA_TUONG.length - 2; return g <= n ? tra(RA_TUONG, g) : RA_TUONG[n] + (g - n) * (RA_TUONG[n] - RA_TUONG[n - 1]); };
const raTuong: RaRieng = (g, _hang, m = { D: 300, het: 34, mu: 2.4 }) => (g >= m.het ? null : { y: -m.D * quangRa(g), nhoeY: Math.min(20, m.D * (quangRa(g) - quangRa(Math.max(0, g - 1))) * 0.2), duc: 1 - (1 - Math.min(1, (m.het - g) / 25)) ** m.mu });
/** Khe từ của gốc («do you», «up in») hẹp hơn dấu cách Poppins. Chỉ chữ mở đầu xiên (y, v, w) mới chịu được khe hẹp hết cỡ; chữ khác kéo ngần ấy là «mở bán» đọc thành «mởbán». */
const khitCua = (t: string) => (/^[yvw]/i.test(t) ? 0.13 : 0.035);
/** Tách dòng thành từng từ, giữ đúng khe: «do» rồi «you» vào và ra lệch nhau. */
const tachTu = (s: string, vai: TenVai, co: number, vao: Vao, them: (j: number) => Partial<Mieng>): Nhom => {
  const tu = s.split(/\s+/);
  let khit = 0;
  return gop(tu.map((t, j) => { if (j > 0) khit += khitCua(t) * co; const n = chu(t, vai, co, vao, them(j)); const v = n.mieng[0].vai; return doi(n, doChu(tu.slice(0, j + 1).join(" "), v, co).rong - doChu(t, v, co).rong - khit, 0); }));
};
/** Dòng mảnh: kéo mỗi từ sau sát lại `khit` em. */
const khitTu = (ms: Mieng[], khit: number) => { let tu = -1; return ms.map((m) => { tu += m.soTu; return { ...m, x: Math.round(m.x - Math.max(0, tu) * khit * m.co) }; }); };
/** Giờ tắt hẳn của cả câu, khung kể từ lúc dòng đầu tường trái bắt đầu ra. */
const TAT_TUONG = 39;
const DAO_TUONG = { dao: "#f5f9fb" }; // trên tường xám ra (56,55,55) như gốc; trắng trơn thì ngả nâu
/** `trai` = mặt tường bên trái góc: dòng thẳng mép phải, ra trước; mặt bên phải ra sau 5,6 khung và bay xa hơn. */
const GOC_TUONG = (trai: boolean): KieuMo => ({
  gian: trai ? { popDam: -0.022, popRatManh: -0.012 } : { popDam: -0.036, popRatManh: -0.039 },
  nguon: "035 «What / do you / know / about», «that / house / coming up in / Lehigh?»",
  dung: (cau) => {
    const cuoi = cau.length - 1; const duong = trai ? "trai" : "phai";
    const hang = cau.map((d, i): HangXep => {
      const raCua = (D: number, tre: number, som = 0) => ({ D, tre, het: TAT_TUONG - tre - som, mu: co_(d, "khoa") ? 3.9 : 2.4 });
      if (co_(d, "khoa")) {
        const chot = !trai && i === cuoi && i > 1; // từ chốt: vào nhanh hơn, ra sau cùng rồi vượt qua dòng mảnh
        const ra = trai ? raCua(345, 2.2 * i) : chot ? raCua(900, 14.6) : raCua(437, 6 + 2.3 * i);
        return { n: tachTu(loi(d), "popDam", trai ? 144 : chot ? 126 : 138, vaoTuong(chot ? "chot" : duong, "dao"), () => ({ ton: DAO_TUONG, lop: 9, ra })), khe: 3, de: 18, deDau: -4, buoc: trai ? 97 : chot ? 111 : 113 };
      }
      if (co_(d, "mem")) {
        const n = tachKyTu(loi(d), "popRatManh", trai ? 85 : 68, vaoTuong(duong, "trang"), { cungTu: true, vien: 0.7, ra: trai ? raCua(215, 4.7, 0.6) : { ...raCua(271, 6 + 1.6 * i, 1), mu: 3.6 } });
        return { n: gop(khitTu(n.mieng, 0.1).map((m, j) => doi(chu(m.s, "popRatManh", m.co, vaoTuong(duong, "trang", j), { soTu: m.soTu, cungTu: true, vien: m.vien, ra: m.ra }), m.x, 0))), khe: 3, de: 8, buoc: trai ? 62 : 54, lui: 6 };
      }
      return { n: tachTu(loi(d), "popDam", 136, vaoTuong(duong, "trang"), (j) => ({ ra: trai ? raCua(204 + 14 * i + 66 * i * j, 1.25 * i + 2.1 * j) : raCua(322, 6 + 2.3 * i) })), khe: 5, de: -5, buoc: 0.69 * 136 };
    });
    const rong = Math.max(...hang.map((h) => beNgangNhom(h.n)));
    return doc(trai ? hang.map((h) => ({ ...h, lui: rong - beNgangNhom(h.n), cacLui: [] })) : hang.map((h) => ({ ...h, cacLui: [] })));
  },
  /* dòng mảnh xuất phát cùng lúc với dòng ngay trên nó */ nhip: (_i, m) => (m.vai.startsWith("popRatManh") ? Math.max(0, m.hang - 1) : m.hang) * 2.1,
  ra: raTuong, raLech: (_i, _n, m) => m.ra?.tre ?? 0, bong: [4, 6, 3, 0.28],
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
