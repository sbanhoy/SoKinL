// khoi-dau-a.tsx: bốn kiểu khối chữ học từ @melissaortarealtor, nhóm khởi đầu A.
// Số đo gốc: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md; ảnh gốc: work/2026-12-24-chu-melissaorta/day/<mốc>/.
// Đọc trước khi viết (ghi lại từ ảnh gốc + mô tả):
//   brick-block-spring (088): 4 dòng; cỡ So 155 serif Didone nghiêng, are 96 (~0,85 từ đậm), gonna 87 (~0,74),
//     you/buy/these 117-118 (1,0), one of 74 (~0,63); chân dòng cách 66/74/73 px (~0,56-0,63 cỡ đậm), đuôi y chui khe 27-30 px;
//     trắng #FFFFFF, bóng cứng (4,4) nhoè 3 đậm 0,6; vào từ dưới ~150 px nhoè dọc ~130→25→0, cả khối cùng lúc, lò xo vọt -17 px
//     (bảng 150,63,22,2,-6,-17,-13,-7,2,4,1,0), tới nơi 3 khung, yên ~12 khung, mờ 0,3→1; ra cắt phụt 1 khung.
//   scene-pinned-weight-drop (045): số đo 30/12 ở mục 2 và thẻ kieu/scene-pinned-weight-drop.md
//   thin-heavy-letter-pop-swing (116): 3 dòng Why do / they gas / me up?; cỡ Why 122, do 84, they 88, gas 120, me 86, up? 118
//     (từ mảnh 0,72-0,80 từ đậm); bước hàng 74 và ~54-98 px, lệch trái 0/60/30 px; trắng #FFFFFF + vàng chanh #F5F21C;
//     bóng (3,5) nhoè 6 đậm 0,3; vào theo ký tự: phóng 0,2→1, xoay 30-60°→0 trong 3-5 khung, trễ 33-100 ms, "they" giãn chữ
//     373→172 px, "gas" vào ngược từ phải, "me up?" từ dưới, trễ ~700-1067 ms; ra mờ tại chỗ 200 ms (6 khung).
//   three-clusters-around-head (089): số đo 30/12 ở mục 4 và thẻ kieu/three-clusters-around-head.md
// Đảo màu nền: không bọc các cảnh dùng ChuMo trong thẻ có transform/opacity/filter/mask.
import React, { useId, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { type HopChu, VeLop } from "../ChuMo";
import { type RaRieng, type Vao, trangThai, vaoNhun } from "../dong";
import { tuTrong } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import { type TenVai, VAI, type Vai, doChu, useFontSan } from "../phong";
import { type Bong, type HangXep, type Mieng, type Nhom, beNgangNhom, chu, doc, doi, gop, hop, ngang } from "../xep";

/** Trị số ở khung lẻ của một bảng; hết bảng giữ số cuối. */
const tra = (b: readonly number[], k: number) => {
  const i = Math.min(b.length - 1, Math.max(0, Math.floor(k)));
  const sau = b[Math.min(b.length - 1, i + 1)];
  return b[i] + (sau - b[i]) * Math.min(1, Math.max(0, k - i));
};
const themVai = (ten: string, v: Vai) => { (VAI as Record<string, Vai>)[ten] = v; return ten as TenVai; };
// 088 đo lại 29/12: khớp điểm ảnh với font, nét đậm là 700 (bản cũ để 800)
const KDA_NEM = themVai("kdaNem", { ho: "MoNem", net: 900, nghieng: true, gian: -0.05, ep: 1.05 });
const KDA_MONT5 = themVai("kdaMont5", { ho: "MoMontserrat", net: 500, gian: -0.09 });
const KDA_MONT3 = themVai("kdaMont3", { ho: "MoMontserrat", net: 300, gian: -0.14 });
const KDA_MONT7N = themVai("kdaMont7N", { ho: "MoMontserrat", net: 700, nghieng: true, gian: -0.087 });
const KDA_MONT4N = themVai("kdaMont4N", { ho: "MoMontserrat", net: 400, nghieng: true, gian: -0.083 });
// 045 đo lại 30/12: mọi chữ trùng Inter Tight 170 kéo rộng / 750 / 670 nghiêng, trừ chữ t có móc
const KDA_MOC2 = themVai("kdaMoc2", { ho: "MoKhoiMoc", net: 170, gian: -0.1036, ep: 1.131 });
const KDA_MOC7 = themVai("kdaMoc7", { ho: "MoKhoiMoc", net: 750, gian: -0.0315, ep: 0.987 });
const KDA_MOC7N = themVai("kdaMoc7N", { ho: "MoKhoiMoc", net: 670, nghieng: true, gian: -0.0315, ep: 1.014 });
// 116 đo lại 30/12: cả sáu từ trùng Inter Tight, mỗi từ một nét
const KDA_TT8 = themVai("kdaTt8", { ho: "MoInterTight", net: 800, gian: -0.0983, ep: 1.074 });
const KDA_TT375 = themVai("kdaTt375", { ho: "MoInterTight", net: 375, gian: -0.065, ep: 1.073 });
const KDA_TT320 = themVai("kdaTt320", { ho: "MoInterTight", net: 320, gian: -0.049, ep: 1.03 });
const KDA_TT7N = themVai("kdaTt7N", { ho: "MoInterTight", net: 700, nghieng: true, gian: -0.0429, ep: 1.021 });
const KDA_TT490 = themVai("kdaTt490", { ho: "MoInterTight", net: 490, gian: -0.0318, ep: 1.021 });
const KDA_TT660 = themVai("kdaTt660", { ho: "MoInterTight", net: 660, gian: -0.0472, ep: 0.95 });
// 089 đo lại 30/12: sans trùng Inter Tight 280 / 780 (chữ l có đuôi, chấm i đặt lại: assets/reusable/fonts/khoi-duoi), serif trùng Castoro nghiêng; mỗi từ một độ giãn
const KDA_BC_WHY = themVai("kdaBcWhy", { ho: "MoKhoiDuoi", net: 280, gian: -0.0603, ep: 1.039 });
const KDA_BC_SHOULD = themVai("kdaBcShould", { ho: "MoKhoiDuoi", net: 780, gian: -0.0452, ep: 0.959 });
const KDA_BC_BUY = themVai("kdaBcBuy", { ho: "MoKhoiDuoi", net: 280, gian: -0.0581, ep: 1.01 });
const KDA_BC_IN = themVai("kdaBcIn", { ho: "MoKhoiDuoi", net: 280, gian: -0.0724, ep: 1.043 });
const KDA_BC_LEHIGH = themVai("kdaBcLehigh", { ho: "MoKhoiDuoi", net: 780, gian: -0.0494, ep: 0.983 });
const KDA_BC_HOUSE = themVai("kdaBcHouse", { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.0715, ep: 1.012 });
const KDA_BC_ACRES = themVai("kdaBcAcres", { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.0798, gianTu: 0.07, ep: 1.014 });


// ───────── 1. brick-block-spring (088 «So / are / gonna you / buy one of / these») ─────────
const BONG_088: Bong = [4, 4, 3, 0.6];
/** Hàng chốt trắng đặc, thêm quầng trắng mờ độ sáng khoảng 0,2 quanh chân như «these». */
const QUANG_088 = { day: "#FFFFFF", sang: "#FFFFFF", quang: "rgba(255,255,255,0.14)" };
const vai088 = (i: number, j: number, loai: "thuong" | "khoa" | "mem"): { vai: TenVai; co: number } => {
  const hang = i % 4;
  const dam = { vai: KDA_MONT7N, co: 117.2 };
  if (loai === "mem") return { vai: KDA_NEM, co: 165.3 };
  if (loai === "khoa") return dam;
  if (hang === 0) return j === 0 ? { vai: KDA_NEM, co: 165.3 } : { vai: KDA_MONT5, co: 98.5 };
  if (hang === 1) return j === 0 ? { vai: KDA_MONT3, co: 78.9 } : dam;
  if (hang === 2) return j === 0 ? dam : { vai: KDA_MONT4N, co: 70 };
  return dam;
};
/** Mỗi hàng: khe giữa hai từ (px), từ sau lệch chân so với từ đầu, bước chân từ hàng trên, thụt trái. */
const HANG_088 = [
  { khe: 20.4, lech: -8.5, buoc: 0, lui: 71 },
  { khe: 15, lech: 5.7, buoc: 58.1, lui: 49 },
  { khe: 44, lech: -4.2, buoc: 79.8, lui: 0 },
  { khe: 20, lech: 0, buoc: 72.3, lui: 186 },
] as const;
const brickBlock: KieuMo = {
  nguon: "088 «So are / gonna you / buy one of / these»",
  dung: (cau) => {
    const hs = cau.map((d, i): HangXep => {
      const hang = i % 4;
      const H = HANG_088[hang];
      const tu = d.flatMap((c) => tuTrong(c.s).map((s) => ({ s, loai: c.loai })));
      const ds = tu.map((t, j) => ({ ...vai088(i, j, t.loai), s: t.s }));
      const manh = ds.map(({ s, vai, co }, j) => doi(chu(s, vai, co, vaoNhun, hang === 3 ? { lop: i, ton: QUANG_088, bong: BONG_088 } : { lop: i }), 0, j > 0 ? H.lech : 0));
      // «you»: đuôi y thò sang trái nên mực gần như chạm, thân chữ vẫn cách khoảng 15 px
      // từ thứ ba trở đi cùng font với từ trước nó: khe từ thường, không phải khe giữa hai font
      const n = manh.slice(1).reduce((a, m, j) => ngang([a, m], j > 0 ? 0.2 * ds[j + 1].co : hang === 1 && /^y/i.test(ds[1].s) ? 4 : H.khe), manh[0]);
      // hàng chốt có quầng nên bộ xếp tưởng khác màu và cho dấu chui vào chữ trên: khoá mức đè như cùng màu
      // `de` âm = thân chữ phải hở: đáy «Sao» trắng nằm ngay trên «mua» trắng thì không được dính
      return { n, khe: 6, de: [0, -5, -1, 4][hang], buoc: H.buoc, lui: H.lui, deDau: 0, deNang: 0 };
    });
    // hàng chốt: mép phải thò hơn hàng rộng nhất ở trên 15 px như «these»
    const phai = hs.map((h) => (h.lui ?? 0) + beNgangNhom(h.n));
    return doc(hs.map((h, i) => (i % 4 === 3 ? { ...h, lui: Math.max(0, Math.max(phai[i - 2], phai[i - 1]) + 15 - beNgangNhom(h.n)) } : h)), true);
  },
  nhip: () => 0, ra: "cat", raLech: () => 0, bong: BONG_088,
};

// ───────── 2. scene-pinned-weight-drop (045 «Social / hangout / spot») ─────────
// Bám từng khung clip gốc 30/12 (30 hình/giây): ba dòng vào cùng lúc, chung một đường, dòng to đi trọn quãng, hai dòng nhỏ 0,66.
const ROI_VAO_045 = [318, 240, 186, 145, 115, 91, 71.6, 55.2, 42.5, 32, 23.9, 17.2, 11.8, 7.9, 4.5, 1.8, 0.8, 0] as const;
const RO_VAO_045 = [0.27, 0.43, 0.53, 0.63, 0.69, 0.74, 0.78, 0.81, 0.86, 0.89, 0.92, 0.945, 0.97, 0.98, 0.99, 1] as const;
const ROI_RA_045 = [0, 3.4, 7.6, 13, 21.8, 31.8, 45, 61.6, 80.6, 106, 137.5, 176, 220, 277, 342, 415] as const;
const RO_RA_045 = [1, 0.985, 0.965, 0.95, 0.92, 0.89, 0.85, 0.8, 0.73, 0.68, 0.65, 0.61, 0.55, 0.47, 0.33, 0] as const;
/** nhoè dọc (sigma) trên mỗi px đi được trong một khung 30 hình/giây */
const NHOE_045 = 0.19;
const vaoRoi045 = (D: number): Vao => ({
  D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0,
  tuDo: (k) => ({ y: -D * tra(ROI_VAO_045, k), nhoeY: NHOE_045 * D * (tra(ROI_VAO_045, Math.max(0, k - 0.5)) - tra(ROI_VAO_045, Math.max(0, k - 0.5) + 1)), duc: tra(RO_VAO_045, k) }),
});
/** Rơi tiếp xuống sau đầu: rất chậm rồi nhanh dần, nhạt dần, mất hẳn ở khung 15. */
const raRoi045: RaRieng = (g, _hang, rieng) => {
  if (g >= 15) return null;
  const D = rieng?.D ?? 1;
  return { y: D * tra(ROI_RA_045, g), nhoeY: NHOE_045 * D * (tra(ROI_RA_045, g + 0.5) - tra(ROI_RA_045, Math.max(0, g - 0.5))), duc: tra(RO_RA_045, g) };
};
const scenePinned: KieuMo = {
  nguon: "045 «Social / hangout / spot»",
  dung: (cau) => {
    const n = cau.length;
    const hang = cau.map((d, i) => {
      const s = d.map((c) => c.s).join(" ").trim();
      const manh = n >= 2 && i === 0;
      const italic = n >= 3 && i === n - 1;
      const vai: TenVai = manh ? KDA_MOC2 : italic ? KDA_MOC7N : KDA_MOC7;
      const co = manh ? 124.3 : italic ? 121.7 : 183.2;
      const D = manh || italic ? 0.66 : 1;
      return { n: chu(s, vai, co, vaoRoi045(D), { lop: i, ra: { tre: 0, D, het: 15, mu: 1 } }), co, manh, italic };
    });
    const rongChinh = Math.max(1, ...hang.filter((h) => !h.manh && !h.italic).map((h) => beNgangNhom(h.n)));
    return doc(hang.map((h, i): HangXep => ({
      n: h.n,
      khe: 3,
      de: Math.max(8, 0.08 * h.co),
      buoc: (h.italic ? 0.672 : 0.693) * h.co,
      lui: h.manh ? 47.5 : h.italic ? 0.644 * rongChinh : 0,
    })), true);
  },
  nhip: () => 0,
  ra: raRoi045, raLech: () => 0, bong: [7.5, 6.5, 3.8, 0.36],
};

// ───────── 3. thin-heavy-letter-pop-swing (116 «Why do / they gas / me up?») ─────────
// Bám từng khung clip gốc 30/12 (30 hình/giây). Mốc 0 = 6 khung TRƯỚC khung đầu của clip gốc (gốc cắt vào giữa lúc chữ W đang nảy).
// Mọi chữ cái (trừ «they») chung một lò xo q: cỡ = 1 - q, xoay = goc x q, dời = (ox, oy) x q, neo ở chân chữ.
const VANG_116 = "#FBEC14";
const TRANG_116 = "#FCFCFC";
const LO_XO_116 = [0.81, 0.55, 0.31, 0.13, 0.01, -0.07, -0.108, -0.107, -0.09, -0.07, -0.05, -0.031, -0.015, -0.005, 0] as const;
/** «they»: quãng trượt ngang còn lại, mỗi chữ đi sau chữ trước 1,4 khung nên cả từ như giãn rộng rồi khép. */
const TRUOT_116 = [620, 465, 350, 262, 199, 151, 115, 87, 64, 48, 35.5, 26, 18, 12, 7.5, 4.5, 2, 0.5, 0] as const;
const RO_TRUOT_116 = [0, 0.14, 0.3, 0.44, 0.52, 0.56, 0.59, 0.61, 0.63, 0.66, 0.69, 0.73, 0.8, 0.86, 0.88, 0.9, 0.92, 0.93, 0.94, 0.95, 0.96, 0.97, 0.985, 1] as const;
/** Từ mảnh hàng đầu («do») còn hạ dần từ trên xuống, tính từ lúc chữ d vào. */
const HA_116 = [-76, -56, -41, -31, -23, -16.5, -12, -8.7, -6.4, -3.7, -1.5, 0] as const;
/** Từ đậm đầu tiên ở xa mới hiện dần (đi 436 px), các từ khác rõ ngay. */
const RO_DAU_116 = [0, 0, 0, 0.35, 0.85, 1] as const;
const kyTu = new Intl.Segmenter("vi", { granularity: "grapheme" });
type MiengTheo = Mieng & { kdaTre?: number };
/** Tách một từ thành ký tự, giữ kerning; `tao` trả cách vào và khung trễ của từng ký tự. */
const tachTheo = (s: string, vai: TenVai, co: number, tao: (q: number, tong: number) => { vao: Vao; tre: number }, them: Partial<Mieng> = {}): Nhom => {
  const cum = [...kyTu.segment(s)].map((x) => x.segment);
  return gop(cum.flatMap((c, q) => {
    if (/^\s$/.test(c)) return [];
    const { vao, tre } = tao(q, cum.length);
    const n = chu(c, vai, co, vao, { ...them, soTu: q === 0 || /^\s$/.test(cum[q - 1]) ? 1 : 0 });
    return [doi({ ...n, mieng: n.mieng.map((m) => ({ ...m, kdaTre: tre } as Mieng)) }, doChu(cum.slice(0, q + 1).join(""), vai, co).rong - doChu(c, vai, co).rong, 0)];
  }));
};
const vaoRieng116 = (tuDo: NonNullable<Vao["tuDo"]>): Vao => ({ D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo });
/** nhoè (sigma) trên mỗi px đi trong một khung: màn trập 180 độ */
const NHOE_116 = 0.15;
const vaoLoXo = (ox: number, oy: number, goc: number, ha?: { tre: number }, ro: readonly number[] = [1]): Vao => vaoRieng116((k) => {
  const q = tra(LO_XO_116, k);
  const y = (t: number) => oy * tra(LO_XO_116, t) + (ha ? tra(HA_116, t + ha.tre) : 0);
  const v = tra(LO_XO_116, Math.max(0, k - 0.5)) - tra(LO_XO_116, Math.max(0, k - 0.5) + 1);
  return { duc: tra(ro, k), co: 1 - q, xoay: goc * q, x: ox * q, y: y(k), nhoeX: NHOE_116 * Math.abs(ox * v), nhoeY: NHOE_116 * Math.abs(y(Math.max(0, k - 0.5)) - y(Math.max(0, k - 0.5) + 1)) };
});
const vaoTruot = (q: number): Vao => vaoRieng116((k) => ({
  x: tra(TRUOT_116, k), duc: tra(RO_TRUOT_116, k + 1.4 * q),
  nhoeX: 0.2 * (tra(TRUOT_116, Math.max(0, k - 0.5)) - tra(TRUOT_116, Math.max(0, k - 0.5) + 1)),
}));
/** khe mực giữa hai từ của mỗi hàng */
const KHE_116 = [-6, 4, 8] as const;
/** chữ cuối xoè như y, v, w thì từ sau lùi vào nách nó; chữ tròn, chữ đứng thì phải hở ra */
const kheSau116 = (truoc: string, hang: number) => KHE_116[hang] + (hang === 0 && !/[yvwỳýỷỹỵ]$/iu.test(truoc) ? 12 : 0);
type Tu116 = { vai: TenVai; co: number; /** chân lệch so với từ đầu hàng */ dy: number; /** khung chữ đầu vào, bước giữa hai chữ, quãng tối đa cả từ */ bd: number; buoc: number; dai: number; nguoc?: boolean; vao: (q: number, tre: number) => Vao };
/** Sáu từ của gốc: hàng x (từ đầu, từ sau). */
const TU_116: readonly (readonly [Tu116, Tu116])[] = [
  [{ vai: KDA_TT8, co: 121.4, dy: 0, bd: 0.1, buoc: 2.75, dai: 8.3, vao: () => vaoLoXo(51, 436, 157, undefined, RO_DAU_116) },
    { vai: KDA_TT375, co: 87.2, dy: -12.6, bd: 9.7, buoc: 5.1, dai: 7.7, vao: (_q, tre) => vaoLoXo(0, 36, 0, { tre }) }],
  [{ vai: KDA_TT320, co: 85.3, dy: 0, bd: 6, buoc: 1.4, dai: 7, vao: (q) => vaoTruot(q) },
    { vai: KDA_TT7N, co: 118, dy: -12.5, bd: 13.2, buoc: 2.8, dai: 9.3, nguoc: true, vao: () => vaoLoXo(-10, 27, 125) }],
  [{ vai: KDA_TT490, co: 80.9, dy: 0, bd: 27.1, buoc: 4.6, dai: 7.7, vao: () => vaoLoXo(3, 30, 102) },
    { vai: KDA_TT660, co: 123.8, dy: 31.9, bd: 31.65, buoc: 3.15, dai: 9.6, vao: () => vaoLoXo(-5, 59, 126) }],
];
/** Đường của cả khối, đo từng khung: [xoay, cỡ, x, y] quanh tâm khối. Đứng theo màn hình, không rung theo máy cầm tay. */
const KHOI_116: readonly (readonly [number, number, number, number])[] = [
  ...Array.from({ length: 6 }, () => [3.9, 2.526, 348, 89.7] as const),
  [3.9, 2.526, 348, 89.7], [4.1, 2.199, 340, 56.5], [3.9, 1.953, 337, 18], [3.8, 1.814, 335, -5.2], [3.8, 1.692, 330, -21], [3.2, 1.614, 326.7, -36], [2.4, 1.555, 322, -48.3], [1.95, 1.504, 314.8, -55.6], [1.45, 1.46, 305.3, -62.3], [1.2, 1.43, 293, -66], [1.2, 1.398, 276.5, -69],
  [0.7, 1.366, 256, -73], [-0.25, 1.33, 230.5, -77], [-1.2, 1.309, 199, -78], [-2, 1.297, 162.7, -78], [-2.5, 1.29, 125.1, -77.8], [-2.6, 1.286, 91.5, -77.5], [-2.85, 1.285, 65.5, -76.9], [-3.7, 1.282, 47, -75.6], [-4.75, 1.279, 33, -73.7], [-5.55, 1.276, 21.3, -71.7],
  [-6.35, 1.275, 12, -69.7], [-7.3, 1.275, 5.4, -67.8], [-8.4, 1.273, 0.7, -66], [-9.45, 1.268, -2.7, -64.2], [-10.4, 1.256, -4.7, -62.6], [-11.27, 1.236, -5.6, -60.9], [-12, 1.209, -5.8, -59.1], [-12.56, 1.174, -5.5, -56.7], [-12.95, 1.133, -4.7, -53.2], [-13, 1.09, -3.9, -48],
  [-11.46, 1.046, -3.2, -41.1], [-7.6, 1.006, -2.5, -33], [-3.1, 0.976, -1.7, -26.2], [0.57, 0.956, -1.2, -21.4], [1.41, 0.949, -1.1, -16.9], [0.2, 0.954, -1.4, -12.5], [-0.85, 0.967, -2, -9], [-0.84, 0.982, -2.3, -6.5], [-0.7, 0.994, -2.5, -4.7], [-0.57, 1, -2.5, -3.3],
  [-0.42, 1, -2.2, -2.2], [-0.27, 1, -1.6, -1.3], [-0.12, 1, -1, -0.7], [0.02, 1, -0.4, -0.4], [0.15, 1, 0.2, -0.4], [0.28, 1, 0.8, -0.4], [0.4, 1, 1.4, -0.6], [0.52, 1, 2, -0.8], [0.63, 1, 2.6, -1.1], [0.7, 1, 3.1, -1.5], [0.77, 1, 3.4, -2], [0.86, 1, 3.8, -2.5],
];
const COT_116 = [0, 1, 2, 3].map((j) => KHOI_116.map((d) => d[j]));
const khoi116 = (k: number) => { const [xoay, tiLe, x, y] = COT_116.map((b) => tra(b, k)); return { xoay, tiLe, x, y }; };
const raMo116: RaRieng = (g) => (g >= 5.9 ? null : { duc: 1 - Math.max(0, g) / 5.9 });
const thinHeavy: KieuMo = {
  nguon: "116 «Why do / they gas / me up?»",
  dung: (cau) => doc(cau.map((d, i): HangXep => {
    const hang = i % 3;
    const muon = Math.floor(i / 3) * 40; // câu dài hơn ba dòng: ba dòng sau lặp lại nhịp
    const ds = d.flatMap((c) => tuTrong(c.s)).map((s, j) => {
      const t = TU_116[hang][Math.min(1, j)];
      const nn = tachTheo(s, t.vai, t.co, (q, tong) => {
        const tre = (t.nguoc ? tong - 1 - q : q) * Math.min(t.buoc, t.dai / Math.max(1, tong - 1));
        return { vao: t.vao(q, tre), tre: muon + t.bd + Math.max(0, j - 1) * 4 + tre };
      }, { ton: { mau: hang === 1 ? VANG_116 : TRANG_116 }, lop: hang === 1 ? 5 : 3 });
      return { n: doi(nn, 0, t.dy), co: t.co, s };
    });
    const n = ds.slice(1).reduce((a, x, j) => ngang([a, x.n], j > 0 ? 0.2 * x.co : kheSau116(ds[0].s, hang)), ds[0].n);
    const coHang = Math.max(...ds.map((x) => x.co));
    // chấm i, j mà chạm đuôi g, y ở trên thì đọc thành dấu hỏi; hàng vàng ít đè để thân k, h, l không cắt hàng đầu
    const de = ds.some((t) => /[ij]/.test(t.s)) ? -4 : (hang === 1 ? 0.26 : hang === 2 ? 0.2 : 0.16) * coHang;
    return { n, khe: 3, de, buoc: [54, 74, 54.2][hang], lui: [0, 70, 41][hang] };
  }), true),
  nhip: (_i, m) => (m as MiengTheo).kdaTre ?? 0,
  nhipGoc: true, khoi: khoi116, nhoeKhoi: NHOE_116, ra: raMo116, raLech: () => 0, bong: [1, 6.4, 2.8, 0.26],
};

// ───────── 4. three-clusters-around-head (089 «why should I buy / A house / in Lehigh Acres?») ─────────
export type BamCum = { x?: number; y?: number; xoay?: number; tiLe?: number };
export type BaCumProps = {
  /** cụm trái: các dòng ngăn bằng «|» (tối đa 3: mảnh / đậm / mảnh) */
  trai: string;
  /** cụm trên: một dòng serif nghiêng gõ từng ký tự, kèm con trỏ nháy */
  tren: string;
  /** cụm phải: các dòng ngăn bằng «|» (tối đa 3: mảnh / đậm / serif nghiêng) */
  phai: string;
  /** hộp mực của cả ba cụm quanh đầu người: x, y, rong, cao (px khung 1080x1920); gốc 891 x 404 */
  hop: HopChu;
  bd: number;
  /** khung chữ bắt đầu bị quất chéo theo máy; 5 khung sau thì hết */
  kt?: number;
  /** màu chữ sans và màu serif + con trỏ */
  mau?: string;
  mauSerif?: string;
  /** bám máy/mặt đất: mỗi khung trả x, y, xoay, tiLe quanh tâm hộp (bỏ trống = đứng yên) */
  bam?: (khung: number) => BamCum;
  /** độ trễ khung 30 hình/giây của từng cụm: trái / trên / phải */
  nhip?: { trai?: number; tren?: number; phai?: number };
};
// Bám từng khung clip gốc 30/12 (29,97 hình/giây) so với mặt đất. Mỗi cụm là một khối cứng: [x, y, góc] quanh tâm mực của cụm, từ khung nó hiện.
// Cả ba chung một cú xoay lò xo (3,3 -> -3 -> 1,3 -> 0 độ); trái vào từ trái, trên rơi từ trên phải, phải vào từ phải.
type DuongCum = readonly (readonly [number, number, number])[];
const DUONG_089: Record<"trai" | "tren" | "phai", DuongCum> = {
  trai: [[-64.6, -2.7, 6.3], [-59, 5, 3.3], [-51.8, 11.3, 0.32], [-49.6, 16.1, -1.87], [-45.3, 17.2, -2.99], [-38, 13.7, -2.84], [-27.6, 9.4, -1.92], [-18.7, 3.6, -0.6], [-11.1, -0.1, 0.51], [-5.5, -2.3, 1.15], [-2.2, -1.7, 1.24], [-3.3, 0, 0.99], [-4.1, 3.5, 0.47], [-4, 4.5, 0.18], [-4.2, 6.1, -0.24], [-3.4, 4.8, -0.33], [-1.7, 3.6, -0.25], [-0.5, 1.8, -0.11], [0.1, 0.9, -0.03], [0.1, 0.2, 0], [0, 0, 0]],
  tren: [[180, -172, 5], [174.4, -103.7, 5.4], [155.2, -58.8, 6.03], [123.6, -40.7, 4.85], [78.4, -32, 2.13], [29.9, -27.7, -0.64], [-2.2, -24, -2.65], [-22, -21.9, -3.03], [-20.6, -19.9, -2.51], [-12.6, -18.3, -1.34], [-2.7, -14.7, -0.07], [4.7, -11.4, 0.92], [6.9, -7.8, 1.37], [5.5, -5, 1.24], [0.8, -3.9, 0.8], [-3.6, -2.6, 0.3], [-5, -0.9, 0.02], [-5.9, -0.5, -0.25], [-5.5, -1.1, -0.34], [-3.8, -0.6, -0.25], [-0.3, -0.3, -0.07], [1.3, -0.9, 0.01], [1.2, -0.8, 0.03], [0.7, -0.7, 0.03], [0.4, -0.3, 0.01], [0, 0, 0]],
  phai: [[232.4, 56.3, 4.6], [175.4, 36, 3.08], [128.1, 20.1, 1.41], [90.7, 2.4, -0.96], [62.9, -10.9, -2.68], [44.2, -17.7, -3.06], [33.6, -18, -2.48], [28.7, -12.4, -1.34], [27.2, -5.7, -0.15], [24.7, -0.7, 0.78], [20.7, 3.4, 1.27], [16.5, 5.3, 1.21], [12.3, 3.7, 0.75], [7.8, 2, 0.23], [6, 0.8, 0], [3.5, -0.3, -0.32], [2, -0.8, -0.36], [1.3, 0, -0.27], [1.5, -0.1, -0.13], [1.1, 0.1, 0.01], [0.9, 0.4, 0], [0.2, 0.1, 0], [-0.1, 0.1, 0.03], [-0.5, 0.2, 0.03], [-0.2, 0.1, 0.01], [0, 0, 0]],
};
/** Khung hiện của từng ký tự dòng trên; hết bảng thì mỗi khung một ký tự. */
const GO_089 = [0, 0, 2, 4, 5, 6] as const;
/** Độ rõ hai khung đầu của mảnh vào cùng lúc với cụm. */
const RO_089 = { trai: [0.4, 1], tren: [0.45, 0.75, 1], phai: [0.35, 0.7, 1] } as const;
/** Máy quất chéo xuống phải lúc ra, không xoay: px từng khung, mỗi khung gấp khoảng 2,8 lần khung trước. */
const RA_089 = [[4, 9], [22, 34], [66, 84], [184, 219], [579, 665]] as const;
const ra089 = (g: number): [number, number] => {
  if (g <= 0) return [RA_089[0][0] * Math.max(0, 1 + g), RA_089[0][1] * Math.max(0, 1 + g)];
  const i = Math.min(RA_089.length - 2, Math.floor(g)); const t = g - i;
  return [0, 1].map((j) => RA_089[i][j] * (RA_089[i + 1][j] / RA_089[i][j]) ** t) as [number, number];
};
/** Màn trập: phần của một khung mà ảnh nhoè theo đường đi (đo 0,75 đến 0,9). */
const TRAP_089 = 0.8;
/** Gốc trộn vệt nhoè theo ánh sáng tuyến tính nên vệt trắng sáng hơn trộn thường: luỹ thừa của độ phủ, lúc nhoè và lúc nét. */
const SANG_089 = { nhoe: 0.7, net: 0.9 } as const;
const BONG_089 = [0.5, 5.5, 2.6, 0.27] as const;
/** Con trỏ: cách mép chữ, bề ngang, đỉnh trên chân chữ, cao (px ở cỡ 113). */
const TRO_089 = { khe: 7.5, rong: 5.2, dinh: 90.7, cao: 119 } as const;
type MiengCum = { m: Mieng; tre: number };
type Cum = { ten: keyof typeof DUONG_089; tam: [number, number]; don: number; mieng: MiengCum[]; tro?: { y: number; moc: Array<{ tre: number; x: number }>; don: number } };
type DongCum = { vai: TenVai; co: number };
const MANH_TREN: DongCum = { vai: KDA_BC_WHY, co: 61.4 }; const DAM_TRAI: DongCum = { vai: KDA_BC_SHOULD, co: 90.9 }; const MANH_DUOI: DongCum = { vai: KDA_BC_BUY, co: 61.9 };
const MANH_PHAI: DongCum = { vai: KDA_BC_IN, co: 88.6 }; const DAM_PHAI: DongCum = { vai: KDA_BC_LEHIGH, co: 103.7 }; const SERIF_PHAI: DongCum = { vai: KDA_BC_ACRES, co: 81.1 };
/** Dòng đậm giữ mép ngoài; dòng mảnh và dòng serif lùi vào phía đầu người như gốc. `buoc` là bước chân tới dòng trước ở cỡ gốc. */
const BO_TRI = {
  trai: { 3: [MANH_TREN, DAM_TRAI, MANH_DUOI], 2: [DAM_TRAI, MANH_DUOI], 1: [DAM_TRAI], tre: { 3: [0, 1, 6], 2: [0, 6], 1: [0] }, buoc: { 3: [0, 74.1, 53.9], 2: [0, 53.9], 1: [0] } },
  phai: { 3: [MANH_PHAI, DAM_PHAI, SERIF_PHAI], 2: [DAM_PHAI, SERIF_PHAI], 1: [DAM_PHAI], tre: { 3: [0, 2, 8], 2: [2, 8], 1: [2] }, buoc: { 3: [0, 70, 64.1], 2: [0, 64.1], 1: [0] } },
} as const;
const mepMuc = (n: Nhom) => hop(n);
const DUNG_YEN: Vao = { D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo: () => ({}) };
const dongCum = (s: string, tenCum: string, toiDa: number) => {
  const ds = s.split("|").map((x) => x.trim()).filter(Boolean);
  if (!ds.length || ds.length > toiDa) throw new Error(`BaCum: «${tenCum}» phải có 1-${toiDa} dòng ngăn bằng |`);
  return ds;
};
const coNhoNhat = (n: Nhom, tenCum: string) => { if (Math.min(...n.mieng.map((m) => m.co)) < 30) throw new Error(`BaCum: cụm ${tenCum} quá dài so với hộp; rút ngắn chữ hoặc nới hop.rong`); return n; };
/** Co chữ cho vừa bề ngang `max`, trả nhóm và hệ số cỡ. */
const vuaRong = (tao: (don: number) => Nhom, don0: number, max: number, tenCum: string) => {
  const w = beNgangNhom(tao(don0)); const don = w > max ? (don0 * max) / w : don0;
  return { n: coNhoNhat(tao(don), tenCum), don };
};
/** Dựng ba cụm trong hộp: toạ độ tuyệt đối theo khung hình. */
const dungBaCum = (trai: string, tren: string, phai: string, hopC: HopChu, mau: string, mauSerif: string): Cum[] => {
  if (hopC.rong < 300 || hopC.cao < 150) throw new Error("BaCum: hop quá nhỏ; cho rong ≥ 300 và cao ≥ 150");
  const don0 = hopC.rong / 891;
  const ton = (m: string): Partial<Mieng> => ({ ton: { mau: m } }); // bóng vẽ chung cho cả cụm, sau khi nhoè
  const canh = (ben: "trai" | "phai", chuoi: string, max: number): Cum => {
    const ds = dongCum(chuoi, ben, 3); const n3 = ds.length as 1 | 2 | 3; const b = BO_TRI[ben];
    const tao = (don: number): Nhom => {
      const ns = ds.map((s, i) => chu(s, b[n3][i].vai, b[n3][i].co * don, DUNG_YEN, ton(ben === "phai" && b[n3][i] === SERIF_PHAI ? mauSerif : mau)));
      const iDam = n3 === 3 ? 1 : 0; const rongs = ns.map(beNgangNhom);
      // gốc: «why» và «Acres?» hụt mép phải của từ đậm 6 đến 7 px; «I buy» và «in» thụt 34 px so với mép trái của từ đậm
      const lui = rongs.map((w, i) => { const khit = rongs[iDam] - (ben === "trai" ? 7 : 6) * don - w; return i === iDam ? 0 : (ben === "trai") === i < iDam ? khit : Math.min(34 * don, Math.max(0, khit)); });
      return doc(ns.map((n, i) => ({ n, lui: lui[i], khe: 2 * don, de: ben === "trai" ? 0.1 * b[n3][i].co * don : 0, buoc: b.buoc[n3][i] * don })), true);
    };
    const { n, don } = vuaRong(tao, don0, max, ben === "trai" ? "trái" : "phải");
    const e = mepMuc(n); const yDam = n.mieng.find((m) => m.hang === (n3 === 3 ? 1 : 0))?.y ?? 0;
    const dx = ben === "trai" ? hopC.x - e.trai : hopC.x + hopC.rong - e.phai; const dy = hopC.y + (ben === "trai" ? 0.647 : 0.8351) * hopC.cao - yDam;
    return { ten: ben, don, tam: [dx + (e.trai + e.phai) / 2, dy + (e.dinh + e.day) / 2], mieng: n.mieng.map((m) => ({ m: { ...m, x: m.x + dx, y: m.y + dy }, tre: b.tre[n3][m.hang] })) };
  };
  const cumTren = (): Cum => {
    const [s] = dongCum(tren, "tren", 1);
    let q = -1;
    const tao = (don: number) => { q = -1; return tachTheo(s, KDA_BC_HOUSE, 113 * don, () => { q += 1; return { vao: DUNG_YEN, tre: GO_089[q] ?? q + 1 }; }, ton(mauSerif)); };
    const { n, don } = vuaRong(tao, don0, 0.62 * hopC.rong, "trên");
    const e = mepMuc(n); const dx = hopC.x + 0.4927 * hopC.rong - (e.trai + e.phai) / 2; const dy = hopC.y + 0.2092 * hopC.cao;
    const mieng = n.mieng.map((m) => ({ m: { ...m, x: m.x + dx, y: m.y + dy }, tre: (m as MiengTheo).kdaTre ?? 0 }));
    return { ten: "tren", don, tam: [dx + (e.trai + e.phai) / 2, dy + (e.dinh + e.day) / 2], mieng, tro: { y: dy, don, moc: mieng.map(({ m, tre }) => ({ tre, x: mepMuc({ mieng: [m], cot: doChu(m.s, m.vai, m.co).cot }).phai + m.x + TRO_089.khe * don })) } };
  };
  return [canh("trai", trai, 0.36 * hopC.rong), canh("phai", phai, 0.36 * hopC.rong), cumTren()];
};
/** three-clusters-around-head: ba cụm vây quanh đầu, vào từ trái / trên / phải với một cú xoay lò xo, bám mặt đất qua `bam`, ra bằng cú quất máy chéo. */
export const BaCum: React.FC<BaCumProps> = ({ trai, tren, phai, hop: hopC, bd, kt, mau = "#FDFDFD", mauSerif = "#FDFDFD", bam, nhip }) => {
  const khung = useCurrentFrame();
  const { fps } = useVideoConfig();
  const san = useFontSan();
  const ma = "bc" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const { x, y, rong, cao } = hopC;
  const cum = useMemo(() => (san ? dungBaCum(trai, tren, phai, { x, y, rong, cao }, mau, mauSerif) : null), [san, trai, tren, phai, x, y, rong, cao, mau, mauSerif]);
  const kC = ((khung - bd) * 30) / fps;
  const g = kt === undefined ? -1 : ((khung - kt) * 30) / fps;
  if (!cum || kC < 0 || g >= RA_089.length) return null;
  const batDau = { trai: nhip?.trai ?? 0, tren: nhip?.tren ?? 8, phai: nhip?.phai ?? 17 };
  const may = bam?.(khung) ?? {};
  const maTranMay = `translate(${(may.x ?? 0).toFixed(2)}px,${(may.y ?? 0).toFixed(2)}px) rotate(${(may.xoay ?? 0).toFixed(3)}deg) scale(${(may.tiLe ?? 1).toFixed(4)})`;
  return (
    <div style={{ position: "absolute", inset: 0, transform: maTranMay, transformOrigin: `${x + rong / 2}px ${y + cao / 2}px` }}>
      {cum.map((c) => {
        const t = kC - batDau[c.ten]; if (t < 0) return null;
        const D = DUONG_089[c.ten]; const ro = RO_089[c.ten];
        const dang = (u: number) => { const v = t + u; const [a, b, r] = [0, 1, 2].map((j) => (v < 0 ? D[0][j] + v * (D[1][j] - D[0][j]) : tra(D.map((d) => d[j]), v))); const [rx, ry] = kt === undefined ? [0, 0] : ra089(g + u); const T = may.tiLe ?? 1; return { x: a * c.don + rx / T, y: b * c.don + ry / T, xoay: r }; };
        const [d0, d1] = [dang(-TRAP_089 / 2), dang(TRAP_089 / 2)];
        const quang = Math.hypot(d1.x - d0.x, d1.y - d0.y) + (Math.abs(d1.xoay - d0.xoay) * Math.PI * 130 * c.don) / 180;
        const n = quang < 1.5 ? 1 : Math.min(24, Math.max(3, Math.ceil(quang / 1.7)));
        const hien = c.mieng.filter((p) => p.tre <= t + 1e-6);
        const tro = c.tro; const daGo = tro?.moc.filter((q) => q.tre <= t + 1e-6) ?? [];
        const goXong = tro ? Math.max(...tro.moc.map((q) => q.tre)) : 0;
        const sang = tro !== undefined && daGo.length > 0 && (t < goXong + 0.5 || Math.floor((t - goXong - 0.5) / 7.5) % 2 === 0);
        // ảnh nhoè = trung bình của n bản chữ rải đều theo đường đi trong lúc mở màn trập
        return (
          <div key={c.ten} style={{ position: "absolute", inset: 0, filter: `url(#${ma}${c.ten})` }}>
            <svg width="0" height="0" style={{ position: "absolute" }}>
              <filter id={`${ma}${c.ten}`} filterUnits="userSpaceOnUse" x={c.tam[0] - 460 * c.don} y={c.tam[1] - 330 * c.don} width={920 * c.don} height={660 * c.don} colorInterpolationFilters="sRGB">
                <feComponentTransfer in="SourceGraphic" result="chu"><feFuncA type="gamma" amplitude={1} exponent={n > 1 ? SANG_089.nhoe : SANG_089.net} offset={0} /></feComponentTransfer>
                <feOffset in="chu" dx={BONG_089[0] * c.don} dy={BONG_089[1] * c.don} />
                <feGaussianBlur stdDeviation={BONG_089[2] * c.don} result="b" />
                <feFlood floodColor="#000" floodOpacity={BONG_089[3]} />
                <feComposite in2="b" operator="in" result="bong" />
                <feComposite in="bong" in2="chu" operator="out" result="khoet" />
                <feMerge><feMergeNode in="khoet" /><feMergeNode in="chu" /></feMerge>
              </filter>
            </svg>
            {Array.from({ length: n }, (_, i) => { const p = n === 1 ? dang(0) : dang(TRAP_089 * (i / (n - 1) - 0.5)); return (
              <div key={i} style={{ position: "absolute", inset: 0, opacity: 1 / n, mixBlendMode: n === 1 ? undefined : "plus-lighter", transform: `translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px) rotate(${p.xoay.toFixed(3)}deg)`, transformOrigin: `${c.tam[0].toFixed(1)}px ${c.tam[1].toFixed(1)}px` }}>
                {hien.map(({ m, tre }, j) => { const s = trangThai({ k: t - tre, vao: m.vao }); return s ? <VeLop key={j} m={m} s={s} bong={null} lop="ca" x={m.x} y={m.y} cuonY={0} duc={tre <= 1 && c.mieng[0].tre === tre ? tra(ro, t) : 1} tam={c.tam} /> : null; })}
                {sang && tro ? <div style={{ position: "absolute", left: Math.max(...daGo.map((q) => q.x)), top: tro.y - TRO_089.dinh * tro.don, width: TRO_089.rong * tro.don, height: TRO_089.cao * tro.don, background: mauSerif, opacity: 0.94 * tra(ro, t) }} /> : null}
              </div>); })}
          </div>
        );
      })}
    </div>
  );
};

export const KIEU: Record<string, KieuMo> = {
  "brick-block-spring": brickBlock,
  "scene-pinned-weight-drop": scenePinned,
  "thin-heavy-letter-pop-swing": thinHeavy,
};
themKieu(KIEU);
// BaCum dùng chung bảng KIEU ở chỗ khác không cần thêm kiểu mới; các mảnh chữ của BaCum vẽ trực tiếp bằng VeLop.
