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
//   three-clusters-around-head (089): trái 3 dòng why 63 / should 93 / I buy 62 (chân cách 76, 54); trên A house serif nghiêng
//     ~120 gõ từng ký tự ~33 ms + con trỏ 6x122 nháy 500 ms; phải in 90 / Lehigh 103 / Acres? 78 (chân cách 71, 65);
//     trắng #FFFFFF + kem #FAF7F0, bóng nhẹ (3,3) nhoè 6 đậm 0,3; trái vào từ trái 66-98 px 4-6 khung nhoè ngang nghiêng -3°→0,
//     trên từ trên gõ sau ~500 ms, phải từ phải (Lehigh 98→0 px 5 khung), trễ ~200/400/500/900-1100 ms; giữ trôi cùng mặt đất
//     20-25 px/0,3 s + xoay nhẹ theo máy; ra cú lia máy chéo xuống phải, xoay, nhoè 10→>150 px trong 4-5 khung.
// Đảo màu nền: không bọc các cảnh dùng ChuMo trong thẻ có transform/opacity/filter/mask.
import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { type HopChu, VeLop } from "../ChuMo";
import { type RaRieng, type Vao, trangThai, vaoNhun } from "../dong";
import { tuTrong } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import { type TenVai, VAI, type Vai, doChu, useFontSan } from "../phong";
import { type Bong, type HangXep, type Mieng, type Nhom, beNgangNhom, chu, doc, doi, gop, ngang } from "../xep";

const sat = (v: number) => Math.min(1, Math.max(0, v));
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
const KDA_GROT8 = themVai("kdaGrot8", { ho: "MoInterTight", net: 800, gian: -0.045 });
const KDA_GROT8N = themVai("kdaGrot8N", { ho: "MoInterTight", net: 800, nghieng: true, gian: -0.045 });
// 045 đo lại 30/12: mọi chữ trùng Inter Tight 170 kéo rộng / 750 / 670 nghiêng, trừ chữ t có móc
const KDA_MOC2 = themVai("kdaMoc2", { ho: "MoKhoiMoc", net: 170, gian: -0.1036, ep: 1.131 });
const KDA_MOC7 = themVai("kdaMoc7", { ho: "MoKhoiMoc", net: 750, gian: -0.0315, ep: 0.987 });
const KDA_MOC7N = themVai("kdaMoc7N", { ho: "MoKhoiMoc", net: 670, nghieng: true, gian: -0.0315, ep: 1.014 });
const KDA_SERIF4 = themVai("kdaSerif4", { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.06 });

type MiengKda = Mieng & { kdaTre?: number };
const datTre = (n: Nhom, f: (m: Mieng) => number): Nhom => ({ ...n, mieng: n.mieng.map((m) => ({ ...m, kdaTre: f(m) } as Mieng)) });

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
const VANG_116 = "#F5F21C";
const GIAN_116 = [1, 0.86, 0.73, 0.62, 0.52, 0.43, 0.35, 0.27, 0.2, 0.14, 0.08, 0.03, 0] as const;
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
type ViTri116 = { hang: number; tuIdx: number; q: number; tong: number; s: string; co: number };
const vao116 = (d: ViTri116): Vao => ({
  D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0,
  tuDo: (k) => {
    const kk = Math.max(0, k);
    const phong = 0.2 + 0.8 * Math.min(1, (kk + 1) / 4);
    const goc = (35 + ((d.q * 23 + ((d.s.codePointAt(0) ?? 0) % 26)) % 26)) * (d.q % 2 ? -1 : 1);
    const xoay = goc * (1 - Math.min(1, (kk + 1) / 4));
    if (d.hang === 1 && d.tuIdx === 0) {
      const con = tra(GIAN_116, kk + d.q * 1.6); // giờ chung của cả từ, không phải của từng chữ
      return { co: phong, xoay, x: d.q * 0.7 * d.co * con + 80 * Math.pow(0.55, kk), duc: sat(0.3 + 0.7 * (kk + 1) / 8), nhoeX: tra([18, 10, 5, 2, 0.5, 0], kk) };
    }
    if (d.hang === 1) return { co: phong, xoay, x: 70 * Math.pow(0.55, kk), duc: sat(0.35 + 0.65 * (kk + 1) / 3), nhoeX: 12 * Math.pow(0.55, kk) };
    if (d.hang === 2) return { co: 0.08 + 0.92 * Math.min(1, kk / 5), xoay: goc * (1 - Math.min(1, kk / 5)), duc: sat(0.5 + 0.25 * kk) }; // nở từ chấm nhỏ tại chỗ
    if (d.tuIdx === 0) return { co: phong, xoay: 0.7 * goc * Math.pow(1 - Math.min(1, (kk + 1) / 11), 1.5), x: -70 * Math.pow(0.55, kk), duc: sat(0.35 + 0.65 * (kk + 1) / 3), nhoeX: 8 * Math.pow(0.55, kk) };
    return { co: phong, xoay, x: 55 * Math.pow(0.55, kk), duc: sat(0.35 + 0.65 * (kk + 1) / 3), nhoeX: 6 * Math.pow(0.5, kk) };
  },
});
/** Cú lắc của cả khối, đo từng khung ở clip gốc (khớp điểm ảnh, khung 11-44): ngả lên phải tới -13,4 độ, bật về thẳng, co 1,32 về 1 hụt nhẹ 0,95. */
const LAC_TU = 11;
const LAC_XOAY = [1.4, 0.6, -0.3, -1.3, -1.7, -2, -3.3, -4.2, -5, -5.8, -6.8, -7.8, -8.8, -9.9, -11.1, -11.8, -12.4, -12.9, -13.4, -13.4, -11.9, -8, -3.3, 0.2, 1, -0.2, -1.3, -1.4, -1.1, -1, -0.8, -0.6, -0.4, -0.2, 0] as const;
const LAC_CO = [1.32, 1.31, 1.3, 1.285, 1.28, 1.28, 1.28, 1.278, 1.275, 1.274, 1.274, 1.274, 1.273, 1.269, 1.255, 1.237, 1.207, 1.173, 1.13, 1.088, 1.044, 1.004, 0.976, 0.957, 0.949, 0.954, 0.963, 0.976, 0.992, 1] as const;
const LAC_Y = [-88, -88, -88, -88, -87, -86, -86, -83, -79, -76, -74, -70, -67, -64, -61, -58, -55, -51, -46, -40, -33, -26, -23, -20, -15, -9, -7, -5, -3, -2, 0] as const;
const LAC_X = [60, 60, 60, 60, 60, 60, 52, 32, 17, 5, -5, -11, -18, -22, -24, -25, -24, -22, -20, -17, -13, -9, -5, -1, 0] as const; // gốc dạt từ 240 px, chặn ở 60 để khối không chui hết ra sau người
/** Trước khung 11: «Why» vào to và nghiêng, thu dần. */
const lac116 = (k: number) => { const g = k - LAC_TU; const dau = Math.pow(Math.max(0, -g) / LAC_TU, 1.5); return { xoay: tra(LAC_XOAY, g) - 6 * dau, tiLe: tra(LAC_CO, g) + 0.3 * dau, x: tra(LAC_X, g) + 50 * dau, y: tra(LAC_Y, g) }; };
const raMo116: RaRieng = (g) => (g >= 6 ? null : { duc: 1 - g / 6 });
const thinHeavy: KieuMo = {
  nguon: "116 «Why do / they gas / me up?»",
  dung: (cau) => doc(cau.map((d, i): HangXep => {
    const hang = i % 3;
    const tu = d.flatMap((c) => tuTrong(c.s).map((s) => ({ s, loai: c.loai })));
    const ds = tu.map((t, j) => {
      const vai: TenVai = hang === 0 ? (j === 0 ? KDA_GROT8 : "grotManh")
        : hang === 1 ? (j === 0 ? "grotManh" : KDA_GROT8N)
        : (j === 0 ? "grotThuong" : KDA_GROT8);
      const co = hang === 0 ? (j === 0 ? 122 : 84) : hang === 1 ? (j === 0 ? 88 : 120) : (j === 0 ? 86 : 118);
      const ton = hang === 1 ? VANG_116 : "#FFFFFF";
      const nn = tachTheo(t.s, vai, co, (q, tong) => {
        const tre = hang === 0 ? (j === 0 ? q * 1.4 : 4 + q)
          : hang === 1 ? (j === 0 ? 3 + q * 1.6 : 10 + (tong - 1 - q) * 1.2)
          : (j === 0 ? 21 + q * 4 : 26 + q * 2.3);
        return { vao: vao116({ hang, tuIdx: j, q, tong, s: t.s, co }), tre };
      }, { ton: { mau: ton }, lop: hang === 1 ? 5 : 3 });
      const dy = j > 0 ? (hang === 0 ? -12 : hang === 1 ? -12 : 32) : 0;
      return { n: doi(nn, 0, dy), co };
    });
    let n = ds[0].n;
    for (let j = 1; j < ds.length; j++) {
      const khe = hang === 1 && j === 1 ? -0.05 * ds[j].co : 0.07 * Math.min(ds[j - 1].co, ds[j].co);
      n = ngang([n, ds[j].n], khe);
    }
    const coHang = Math.max(...ds.map((x) => x.co));
    // chấm i, j mà chạm đuôi g, y ở trên thì đọc thành dấu hỏi; hàng vàng ít đè để thân k, h, l không cắt hàng đầu
    const de = tu.some((t) => /[ij]/.test(t.s)) ? -4 : (hang === 1 ? 0 : hang === 2 ? 0.03 : 0.16) * coHang;
    return { n, khe: 3, de, buoc: (hang === 0 ? 0.5 : hang === 1 ? 0.6 : 0.47) * coHang, lui: [0, 60, 30][hang] };
  }), true),
  nhip: (_i, m) => (m as MiengTheo).kdaTre ?? 0,
  khoi: lac116, ra: raMo116, raLech: () => 0, bong: [3, 5, 6, 0.3],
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
  /** hộp bao quanh đầu người: x, y, rong, cao (px khung 1080x1920) */
  hop: HopChu;
  bd: number; kt?: number;
  /** màu chữ sans (trắng) và màu serif + con trỏ (kem) */
  mau?: string;
  mauSerif?: string;
  /** bám máy/mặt đất: mỗi khung trả x, y, xoay, tiLe (bỏ trống = đứng yên) */
  bam?: (khung: number) => BamCum;
  /** độ trễ khung 30 hình/giây của từng cụm: trái / trên / phải */
  nhip?: { trai?: number; tren?: number; phai?: number };
};
/** Mỗi cụm vào là lắc quanh tâm cụm rồi tắt, đo từng khung ở clip gốc: cụm trái, cụm trên và cụm phải. */
const LAC_CUM_TRAI = [2.7, 0, -2, -3, -3.1, -2.3, -1, 0.3, 1, 1.1, 0.9, 0.3, 0.1, -0.3, -0.5, -0.4, -0.4, -0.2, -0.1, 0] as const;
const LAC_CUM = [-2.8, -3.2, -2.6, -1.4, -0.1, 0.9, 1.25, 1.15, 0.7, 0.1, -0.1, -0.4, -0.4, -0.3, -0.2, -0.1, 0] as const;
const VAO_TRAI = (D: number): Vao => ({
  D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0,
  tuDo: (k) => ({ x: -D * tra([1, 0.55, 0.3, 0.15, 0.06, 0], k), nhoeX: 24 * Math.pow(0.5, k), duc: sat(0.3 + 0.7 * (k + 1) / 4) }),
});
const VAO_PHAI = (D: number): Vao => ({
  D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0,
  tuDo: (k) => ({ x: D * tra([1, 0.55, 0.34, 0.12, 0], k), nhoeX: 20 * Math.pow(0.5, k), duc: sat(0.3 + 0.7 * (k + 1) / 4) }),
});
const VAO_TREN: Vao = {
  D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0,
  tuDo: () => ({}), // ký tự hiện tại chỗ; cả dòng cùng con trỏ rơi theo ROI_TREN
};
/** 089 đo lại 27/12: cả dòng trên cùng con trỏ rơi xuống trong 7 khung, vừa rơi vừa gõ thêm chữ. */
const ROI_TREN = [92, 66, 45, 29, 17, 8, 3, 0] as const;
const NHOE_TREN = [16, 13, 10, 7, 4, 2, 0.8, 0] as const;
const raWhip: RaRieng = (g) => {
  if (g >= 5) return null;
  return { x: tra([0, 20, 60, 140, 280, 430], g), y: tra([0, 12, 38, 90, 180, 270], g), nhoeX: tra([8, 22, 45, 80, 120], g), nhoeY: tra([8, 22, 45, 80, 120], g), xoay: g * 2.5, duc: 1 - g * 0.12 };
};
type BoCum = { mieng: Mieng[]; cursor: { x: number; y: number; w: number; h: number; /** mép phải từng ký tự đã gõ và khung nó hiện */ moc: Array<{ tre: number; x: number }> } };
/** Dựng ba cụm trong hộp: tọa độ tuyệt đối theo khung hình, trả cả mảnh chữ lẫn con trỏ. */
const dungBaCum = (trai: string, tren: string, phai: string, hop: HopChu, mau: string, mauSerif: string, nt: number, nd: number, np: number): BoCum => {
  const linesTrai = trai.split("|").map((s) => s.trim()).filter(Boolean);
  const linesTren = tren.split("|").map((s) => s.trim()).filter(Boolean);
  const linesPhai = phai.split("|").map((s) => s.trim()).filter(Boolean);
  if (!linesTrai.length || linesTrai.length > 3) throw new Error("BaCum: «trai» phải có 1-3 dòng ngăn bằng |");
  if (linesTren.length !== 1) throw new Error("BaCum: «tren» chỉ một dòng serif");
  if (!linesPhai.length || linesPhai.length > 3) throw new Error("BaCum: «phai» phải có 1-3 dòng ngăn bằng |");
  if (hop.rong < 300 || hop.cao < 150) throw new Error("BaCum: hop quá nhỏ; cho rong ≥ 300 và cao ≥ 150");
  const k0 = hop.rong / 903;
  const fit = (tao: (don: number) => Nhom, maxW: number, coNho: (don: number) => number, tenCum: string) => {
    let s = 1;
    let n = tao(k0 * s);
    const w = beNgangNhom(n);
    if (w > maxW) { s *= maxW / w; n = tao(k0 * s); if (beNgangNhom(n) > maxW * 1.01) { s *= maxW / beNgangNhom(n); n = tao(k0 * s); } }
    if (coNho(k0 * s) < 30) throw new Error(`BaCum: cụm ${tenCum} quá dài cho hộp ${hop.rong}x${hop.cao}; rút ngắn chữ hoặc nới hop.rong`);
    return { n, don: k0 * s };
  };
  const taoTrai = (don: number): Nhom => {
    const n = linesTrai.length;
    const roles: Array<{ vai: TenVai; co: number }> = n === 3 ? [{ vai: "popManh", co: 63 }, { vai: "popDam6", co: 93 }, { vai: "popManh", co: 62 }]
      : n === 2 ? [{ vai: "popDam6", co: 93 }, { vai: "popManh", co: 62 }] : [{ vai: "popDam6", co: 93 }];
    const coList = roles.map((r) => r.co * don);
    const ns = linesTrai.map((s, i) => chu(s, roles[i].vai, coList[i], VAO_TRAI(82 * don), { ton: { mau }, bong: [3 * don, 3 * don, 6 * don, 0.3], lop: 1 + i }));
    const rong = ns.map(beNgangNhom);
    const lui = n === 3 ? [Math.max(0, rong[1] - rong[0] - 9 * don), 0, 38 * don] : n === 2 ? [0, Math.max(0, rong[0] - rong[1] - 9 * don)] : [0];
    return doc(ns.map((nn, i) => ({ n: nn, khe: 2, de: 0.12 * coList[i], buoc: (roles[i].vai === "popDam6" ? 0.82 : 0.87) * coList[i], lui: lui[i] })), true);
  };
  const taoPhai = (don: number): Nhom => {
    const n = linesPhai.length;
    const roles: Array<{ vai: TenVai; co: number }> = n === 3 ? [{ vai: "popManh", co: 90 }, { vai: "popDam6", co: 103 }, { vai: KDA_SERIF4, co: 88 }]
      : n === 2 ? [{ vai: "popDam6", co: 103 }, { vai: KDA_SERIF4, co: 88 }] : [{ vai: "popDam6", co: 103 }];
    const tons = n === 3 ? [mau, mau, mauSerif] : n === 2 ? [mau, mauSerif] : [mau];
    const coList = roles.map((r) => r.co * don);
    const ns = linesPhai.map((s, i) => chu(s, roles[i].vai, coList[i], VAO_PHAI(([70, 98, 80][i] ?? 80) * don), { ton: { mau: tons[i] }, bong: [3 * don, 3 * don, 6 * don, 0.3], lop: 4 + i }));
    const lui = n === 3 ? [34 * don, 0, 90 * don] : n === 2 ? [0, 90 * don] : [0];
    // dấu huyền, sắc của hàng dưới mà sát chân hàng trên thì đọc thành dấu nặng («khu» ra «khụ»), nên chừa khe rõ
    return doc(ns.map((nn, i) => ({ n: nn, khe: (i > 0 ? 12 : 2) * don, de: (i === 1 ? -0.05 : 0.12) * coList[i], buoc: (roles[i].vai === KDA_SERIF4 ? 0.735 : i === 1 ? 0.69 : 0.75) * coList[i], lui: lui[i] })), true);
  };
  const taoTren = (don: number): Nhom => tachTheo(linesTren[0], KDA_SERIF4, 120 * don, (q) => ({ vao: VAO_TREN, tre: nd + q * 0.8 }), { ton: { mau: mauSerif }, bong: [3 * don, 3 * don, 6 * don, 0.3], lop: 9 });
  const fitTrai = fit(taoTrai, 0.34 * hop.rong, (don) => 62 * don, "trái");
  const fitPhai = fit(taoPhai, 0.35 * hop.rong, (don) => 78 * don, "phải");
  const fitTren = fit(taoTren, 0.62 * hop.rong, (don) => 120 * don, "trên");
  const nT = fitTrai.n;
  const yT = nT.mieng.find((m) => m.hang === (linesTrai.length >= 3 ? 1 : 0))?.y ?? 0;
  const targetT = hop.y + (linesTrai.length >= 3 ? 0.555 : 0.52) * hop.cao;
  let nTrai = doi(nT, hop.x, targetT - yT);
  nTrai = datTre(nTrai, (m) => (linesTrai.length >= 3 ? nt + (m.hang === 0 ? 1 : m.hang === 1 ? 0 : 6) : linesTrai.length === 2 ? nt + (m.hang === 0 ? 0 : 6) : nt));
  const nP = fitPhai.n;
  const yP = nP.mieng.find((m) => m.hang === (linesPhai.length >= 3 ? 1 : 0))?.y ?? 0;
  const targetP = hop.y + (linesPhai.length >= 3 ? 0.725 : 0.68) * hop.cao;
  let nPhai = doi(nP, hop.x + hop.rong - beNgangNhom(nP), targetP - yP);
  nPhai = datTre(nPhai, (m) => (linesPhai.length >= 3 ? np + (m.hang === 0 ? 1 : m.hang === 1 ? 0 : 5) : linesPhai.length === 2 ? np + (m.hang === 0 ? 0 : 4) : np));
  const nTop = fitTren.n;
  const rongTop = beNgangNhom(nTop);
  const topX = hop.x + (hop.rong - rongTop) / 2;
  const topBase = hop.y + 0.14 * hop.cao;
  const yTop = nTop.mieng[0]?.y ?? 0;
  const nTren = doi(nTop, topX, topBase - yTop);
  const donTop = fitTren.don;
  const cursor = { x: topX + rongTop + 10 * donTop, y: topBase - 104 * donTop, w: 6 * donTop, h: 122 * donTop, moc: nTren.mieng.map((m) => ({ tre: (m as MiengKda).kdaTre ?? 0, x: m.x + doChu(m.s, m.vai, m.co).rong + 10 * donTop })) };
  const mieng = [...nTrai.mieng, ...nPhai.mieng, ...nTren.mieng].map((m) => ({ ...m } as Mieng));
  return { mieng, cursor };
};
/** three-clusters-around-head: ba cụm vây quanh đầu, đi vào từ trái/trên/phải, bám mặt đất qua prop bam, ra bằng cú quất máy. */
export const BaCum: React.FC<BaCumProps> = ({ trai, tren, phai, hop, bd, kt, mau = "#FFFFFF", mauSerif = "#FAF7F0", bam, nhip }) => {
  const khung = useCurrentFrame();
  const { fps } = useVideoConfig();
  const san = useFontSan();
  const kC = ((khung - bd) * 30) / fps;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  const nt = nhip?.trai ?? 6; const nd = nhip?.tren ?? 15; const np = nhip?.phai ?? 24;
  const { x: hopX, y: hopY, rong: hopRong, cao: hopCao } = hop;
  const x = useMemo(() => (san ? dungBaCum(trai, tren, phai, { x: hopX, y: hopY, rong: hopRong, cao: hopCao }, mau, mauSerif, nt, nd, np) : null), [san, trai, tren, phai, hopX, hopY, hopRong, hopCao, mau, mauSerif, nt, nd, np]);
  if (!x || kC < 0) return null;
  const ca = bam ? bam(khung) : undefined;
  const tam: [number, number] = [hopX + hopRong / 2, hopY + hopCao / 2];
  /** Góc lắc và tâm của cụm chứa mảnh m, gộp với chuyển động bám máy `ca` (xoay, phóng quanh tâm hộp). */
  const cumCua = (m: Mieng) => { const t = (m as MiengKda).kdaTre ?? 0; return Math.max(...[nt, nd, np].filter((b) => b <= t + 1e-6), Math.min(nt, nd, np)); };
  const lacCum = (goc: number) => {
    const ms = x.mieng.filter((m) => cumCua(m) === goc);
    const giua = (a: number[]) => (Math.min(...a) + Math.max(...a)) / 2;
    const tc: [number, number] = [giua(ms.map((m) => m.x)), giua(ms.map((m) => m.y - 0.35 * m.co))];
    const g = ((ca?.xoay ?? 0) * Math.PI) / 180; const ti = ca?.tiLe ?? 1; const [dx, dy] = [tc[0] - tam[0], tc[1] - tam[1]];
    return { tam: tc, ca: { tiLe: ti, xoay: (ca?.xoay ?? 0) + tra(goc === nt ? LAC_CUM_TRAI : LAC_CUM, kC - goc),
      x: (ca?.x ?? 0) + ti * (Math.cos(g) * dx - Math.sin(g) * dy) - dx, y: (ca?.y ?? 0) + ti * (Math.sin(g) * dx + Math.cos(g) * dy) - dy - (goc === nd ? tra(ROI_TREN, kC - nd) : 0) } };
  };
  const cum = new Map([nt, nd, np].map((goc) => [goc, lacCum(goc)] as const));
  const thuTu = x.mieng.map((m, i) => ({ m, i })).sort((a, b) => (a.m.lop ?? 0) - (b.m.lop ?? 0) || a.i - b.i);
  // con trỏ chạy theo ký tự vừa gõ, gõ xong mới đứng ở cuối dòng
  const daGo = x.cursor.moc.filter((c) => c.tre <= kC);
  const xTro = daGo.length === x.cursor.moc.length ? x.cursor.x : Math.max(x.cursor.moc[0].x, ...daGo.map((c) => c.x));
  const tro = cum.get(nd);
  const caTro = tro?.ca; const tamTro = tro?.tam ?? tam;
  const pha = ((Math.floor(kC - nd) % 15) + 15) % 15;
  return (
    <>
      {thuTu.map(({ m, i }) => {
        const tre = (m as MiengKda).kdaTre ?? 0;
        const raDung = ktK === undefined ? undefined : { kieu: "rieng" as const, k: ktK - tre, ham: raWhip };
        const s = trangThai({ k: kC - tre, vao: m.vao, ra: raDung });
        if (!s) return null;
        const goc = cumCua(m);
        const c = cum.get(goc);
        const nhoeRoi = goc === nd ? tra(NHOE_TREN, kC - nd) : 0;
        return <VeLop key={i} m={m} s={nhoeRoi ? { ...s, nhoeX: Math.max(s.nhoeX, 0.3 * nhoeRoi), nhoeY: Math.max(s.nhoeY, nhoeRoi) } : s} bong={m.bong ?? null} lop="ca" x={m.x} y={m.y} cuonY={0} duc={1} tam={c?.tam ?? tam} ca={c?.ca ?? ca} />;
      })}
      {x.cursor && kC >= nd - 1 && (ktK === undefined || kC < ktK) && pha < 8 ? (
        <div style={{ position: "absolute", left: xTro, top: x.cursor.y, width: x.cursor.w, height: x.cursor.h, borderRadius: x.cursor.w * 0.3, background: mauSerif, opacity: 0.95, transform: `translate(${(caTro?.x ?? 0).toFixed(2)}px,${(caTro?.y ?? 0).toFixed(2)}px) rotate(${(caTro?.xoay ?? 0).toFixed(3)}deg) scale(${(caTro?.tiLe ?? 1).toFixed(4)})`, transformOrigin: `${(tamTro[0] - xTro).toFixed(1)}px ${(tamTro[1] - x.cursor.y).toFixed(1)}px` }} />
      ) : null}
    </>
  );
};

export const KIEU: Record<string, KieuMo> = {
  "brick-block-spring": brickBlock,
  "scene-pinned-weight-drop": scenePinned,
  "thin-heavy-letter-pop-swing": thinHeavy,
};
themKieu(KIEU);
// BaCum dùng chung bảng KIEU ở chỗ khác không cần thêm kiểu mới; các mảnh chữ của BaCum vẽ trực tiếp bằng VeLop.
