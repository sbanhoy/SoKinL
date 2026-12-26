// khoi-dau-a.tsx: bốn kiểu khối chữ học từ @melissaortarealtor, nhóm khởi đầu A.
// Số đo gốc: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md; ảnh gốc: work/2026-12-24-chu-melissaorta/day/<mốc>/.
// Đọc trước khi viết (ghi lại từ ảnh gốc + mô tả):
//   brick-block-spring (088): 4 dòng; cỡ So 155 serif Didone nghiêng, are 96 (~0,85 từ đậm), gonna 87 (~0,74),
//     you/buy/these 117-118 (1,0), one of 74 (~0,63); chân dòng cách 66/74/73 px (~0,56-0,63 cỡ đậm), đuôi y chui khe 27-30 px;
//     trắng #FFFFFF, bóng cứng (4,4) nhoè 3 đậm 0,6; vào từ dưới ~150 px nhoè dọc ~130→25→0, cả khối cùng lúc, lò xo vọt -17 px
//     (bảng 150,63,22,2,-6,-17,-13,-7,2,4,1,0), tới nơi 3 khung, yên ~12 khung, mờ 0,3→1; ra cắt phụt 1 khung.
//   scene-pinned-weight-drop (045): 3 dòng Social mảnh 200 (~130) / hangout đậm 800 (~189) / spot đậm nghiêng 800 (~117),
//     tỉ lệ mảnh/đậm ~0,72; chân cách 123 và 85 px, lệch trái 48 / 0 / 441 px; trắng #FFFFFF, bóng (4,6) nhoè 4 đậm 0,35;
//     vào từ trên: rơi 100/316/200 px trong 11 khung (~370 ms), nhoè dọc 100→0, mờ 0,15→1 (~10 khung), Social trễ 67 ms;
//     ra rơi sau đầu mờ dần 270 ms (8 khung), hangout/spot trước, Social chậm hơn ~3 khung.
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
import { type RaRieng, type Vao, trangThai } from "../dong";
import { tuTrong } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import { type TenVai, VAI, type Vai, doChu, useFontSan } from "../phong";
import { type HangXep, type Mieng, type Nhom, beNgangNhom, chu, doc, doi, gop, ngang } from "../xep";

const sat = (v: number) => Math.min(1, Math.max(0, v));
/** Trị số ở khung lẻ của một bảng; hết bảng giữ số cuối. */
const tra = (b: readonly number[], k: number) => {
  const i = Math.min(b.length - 1, Math.max(0, Math.floor(k)));
  const sau = b[Math.min(b.length - 1, i + 1)];
  return b[i] + (sau - b[i]) * Math.min(1, Math.max(0, k - i));
};
const themVai = (ten: string, v: Vai) => { (VAI as Record<string, Vai>)[ten] = v; return ten as TenVai; };
const KDA_BODONI = themVai("kdaBodoni", { ho: "MoBodoni", net: 700, nghieng: true, gian: -0.03 });
const KDA_GROT55 = themVai("kdaGrot55", { ho: "MoInterTight", net: 550, gian: -0.03 });
const KDA_GROT4N = themVai("kdaGrot4N", { ho: "MoInterTight", net: 400, nghieng: true, gian: -0.035 });
const KDA_GROT8 = themVai("kdaGrot8", { ho: "MoInterTight", net: 800, gian: -0.045 });
const KDA_GROT8N = themVai("kdaGrot8N", { ho: "MoInterTight", net: 800, nghieng: true, gian: -0.045 });
const KDA_GROT2 = themVai("kdaGrot2", { ho: "MoInterTight", net: 200, gian: -0.075 });
const KDA_GROT9 = themVai("kdaGrot9", { ho: "MoInterTight", net: 900, gian: -0.045 });
const KDA_GROT9N = themVai("kdaGrot9N", { ho: "MoInterTight", net: 900, nghieng: true, gian: -0.045 });
const KDA_SERIF4 = themVai("kdaSerif4", { ho: "MoNotoSerif", net: 400, nghieng: true, gian: -0.07 });

type MiengKda = Mieng & { kdaTre?: number };
const datTre = (n: Nhom, f: (m: Mieng) => number): Nhom => ({ ...n, mieng: n.mieng.map((m) => ({ ...m, kdaTre: f(m) } as Mieng)) });

// ───────── 1. brick-block-spring (088 «So / are / gonna you / buy one of / these») ─────────
const BANG_088 = [150, 63, 22, 2, -6, -17, -13, -7, 2, 4, 1, 0, 0] as const;
const VAO_NHAY: Vao = {
  D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0,
  tuDo: (k) => ({ y: tra(BANG_088, k), nhoeY: tra([34, 16, 5, 0], k), duc: Math.min(1, 0.3 + 0.35 * k) }),
};
const vai088 = (i: number, j: number, loai: "thuong" | "khoa" | "mem"): { vai: TenVai; co: number } => {
  const hang = i % 4;
  if (loai === "mem") return { vai: KDA_BODONI, co: 155 };
  if (loai === "khoa") return { vai: KDA_GROT8N, co: 117 };
  if (hang === 0) return j === 0 ? { vai: KDA_BODONI, co: 155 } : { vai: KDA_GROT55, co: 96 };
  if (hang === 1) return j === 0 ? { vai: "popManh", co: 87 } : { vai: KDA_GROT8N, co: 117 };
  if (hang === 2) return j === 0 ? { vai: KDA_GROT8N, co: 117 } : { vai: KDA_GROT4N, co: 74 };
  return { vai: KDA_GROT8N, co: 117 };
};
const brickBlock: KieuMo = {
  nguon: "088 «So are / gonna you / buy one of / these»",
  dung: (cau) => doc(cau.map((d, i): HangXep => {
    const hang = i % 4;
    const tu = d.flatMap((c) => tuTrong(c.s).map((s) => ({ s, loai: c.loai as "thuong" | "khoa" | "mem" })));
    const ds = tu.map((t, j) => {
      const { vai, co } = vai088(i, j, t.loai);
      const dy = j > 0 ? (hang === 0 ? -13 : hang === 1 ? 4 : 0) : 0;
      return { n: doi(chu(t.s, vai, co, VAO_NHAY, { lop: hang }), 0, dy), co };
    });
    let n = ds[0].n;
    for (let j = 1; j < ds.length; j++) n = ngang([n, ds[j].n], 0.1 * Math.min(ds[j - 1].co, ds[j].co));
    const coHang = Math.max(...ds.map((x) => x.co));
    return { n, khe: 2, de: 0.18 * coHang, buoc: 0.6 * coHang, lui: [73, 49, 0, 188][hang] };
  }), true),
  nhip: () => 0, ra: "cat", raLech: () => 0, bong: [4, 4, 3, 0.6],
};

// ───────── 2. scene-pinned-weight-drop (045 «Social / hangout / spot») ─────────
const ROI_BANG_045 = [1, 0.65, 0.42, 0.27, 0.18, 0.115, 0.075, 0.045, 0.025, 0.01, 0] as const;
const vaoRoi045 = (D: number): Vao => ({
  D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0,
  tuDo: (k) => {
    const con = D * tra(ROI_BANG_045, k);
    return { y: -con, nhoeY: Math.min(40, con * 0.1), duc: sat(0.15 + 0.85 * Math.min(1, k / 10)) };
  },
});
const raRoi045: RaRieng = (g) => {
  if (g >= 8) return null;
  return { y: tra([0, 10, 30, 60, 102, 158, 230, 320, 430], g), nhoeY: g < 5 ? 0 : Math.min(18, (g - 4) * 4), duc: 1 - Math.pow(g / 8, 2) * 0.85 };
};
const scenePinned: KieuMo = {
  nguon: "045 «Social / hangout / spot»",
  dung: (cau) => {
    const n = cau.length;
    const hang = cau.map((d, i) => {
      const s = d.map((c) => c.s).join(" ").trim();
      const manh = n >= 2 && i === 0;
      const italic = n >= 3 && i === n - 1;
      const vai: TenVai = manh ? KDA_GROT2 : italic ? KDA_GROT9N : KDA_GROT9;
      const co = manh ? 131 : italic ? 117 : 189;
      const D = manh ? 100 : italic ? 200 : 316;
      const nn = chu(s, vai, co, vaoRoi045(D), { lop: i });
      return { n: nn, co, manh, italic };
    });
    const rongChinh = Math.max(1, ...hang.filter((h) => !h.manh && !h.italic).map((h) => beNgangNhom(h.n)));
    return doc(hang.map((h, i): HangXep => ({
      n: h.n,
      khe: 3,
      de: Math.max(8, 0.08 * h.co),
      buoc: (h.italic ? 0.72 : 0.65) * h.co,
      lui: h.manh ? 48 : h.italic ? 0.646 * rongChinh : 0,
    })), true);
  },
  nhip: (_i, m) => (m.hang === 0 ? 2 : 0),
  ra: raRoi045, raLech: (i) => (i === 0 ? 3 : 0), bong: [4, 6, 4, 0.35],
};

// ───────── 3. thin-heavy-letter-pop-swing (116 «Why do / they gas / me up?») ─────────
const VANG_116 = "#F5F21C";
const GIAN_116 = [1, 0.58, 0.36, 0.25, 0.16, 0.07, 0] as const;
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
      const con = tra(GIAN_116, kk);
      return { co: phong, xoay, x: d.q * 0.7 * d.co * con + 80 * Math.pow(0.55, kk), duc: sat(0.3 + 0.7 * (kk + 1) / 8), nhoeX: tra([18, 10, 5, 2, 0.5, 0], kk) };
    }
    if (d.hang === 1) return { co: phong, xoay, x: 70 * Math.pow(0.55, kk), duc: sat(0.35 + 0.65 * (kk + 1) / 3), nhoeX: 12 * Math.pow(0.55, kk) };
    if (d.hang === 2) return { co: phong, xoay, y: 60 * Math.pow(0.62, kk), duc: sat(0.35 + 0.65 * (kk + 1) / 3), nhoeY: 9 * Math.pow(0.6, kk) };
    if (d.tuIdx === 0) return { co: phong, xoay, x: -70 * Math.pow(0.55, kk), duc: sat(0.35 + 0.65 * (kk + 1) / 3), nhoeX: 8 * Math.pow(0.55, kk) };
    return { co: phong, xoay, x: 55 * Math.pow(0.55, kk), duc: sat(0.35 + 0.65 * (kk + 1) / 3), nhoeX: 6 * Math.pow(0.5, kk) };
  },
});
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
          : hang === 1 ? (j === 0 ? 10 : 10 + (tong - 1 - q) * 1.2)
          : (j === 0 ? 18 + q * 2.5 : 24 + q * 2);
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
    return { n, khe: 3, de: 0.16 * coHang, buoc: (hang === 0 ? 0.5 : hang === 1 ? 0.6 : 0.47) * coHang, lui: [0, 60, 30][hang] };
  }), true),
  nhip: (_i, m) => (m as MiengTheo).kdaTre ?? 0,
  ra: raMo116, raLech: () => 0, bong: [3, 5, 6, 0.3],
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
const VAO_TRAI = (D: number): Vao => ({
  D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0,
  tuDo: (k) => ({ x: -D * tra([1, 0.55, 0.3, 0.15, 0.06, 0], k), nhoeX: 24 * Math.pow(0.5, k), xoay: -3 * (1 - Math.min(1, k / 6)), duc: sat(0.3 + 0.7 * (k + 1) / 4) }),
});
const VAO_PHAI = (D: number): Vao => ({
  D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0,
  tuDo: (k) => ({ x: D * tra([1, 0.55, 0.34, 0.12, 0], k), nhoeX: 20 * Math.pow(0.5, k), duc: sat(0.3 + 0.7 * (k + 1) / 4) }),
});
const VAO_TREN: Vao = {
  D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0,
  tuDo: (k) => {
    const con = 66 * Math.pow(0.67, k);
    const nhoe = k >= 7 ? 0 : 20 * Math.pow(0.55, k); // gốc chỉ nhoè lúc bay vào, đứng yên là nét hẳn
    return { y: -con, nhoeX: 0.45 * nhoe, nhoeY: nhoe, duc: sat(0.3 + 0.7 * (k + 1) / 3) };
  },
};
const raWhip: RaRieng = (g) => {
  if (g >= 5) return null;
  return { x: tra([0, 20, 60, 140, 280, 430], g), y: tra([0, 12, 38, 90, 180, 270], g), nhoeX: tra([8, 22, 45, 80, 120], g), nhoeY: tra([8, 22, 45, 80, 120], g), xoay: g * 2.5, duc: 1 - g * 0.12 };
};
type BoCum = { mieng: Mieng[]; cursor: { x: number; y: number; w: number; h: number } };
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
    const roles: Array<{ vai: TenVai; co: number }> = n === 3 ? [{ vai: "popManh", co: 63 }, { vai: "popDam", co: 93 }, { vai: "popManh", co: 62 }]
      : n === 2 ? [{ vai: "popDam", co: 93 }, { vai: "popManh", co: 62 }] : [{ vai: "popDam", co: 93 }];
    const coList = roles.map((r) => r.co * don);
    const ns = linesTrai.map((s, i) => chu(s, roles[i].vai, coList[i], VAO_TRAI(82 * don), { ton: { mau }, bong: [3 * don, 3 * don, 6 * don, 0.3], lop: 1 + i }));
    const rong = ns.map(beNgangNhom);
    const lui = n === 3 ? [Math.max(0, rong[1] - rong[0] - 9 * don), 0, 38 * don] : n === 2 ? [0, Math.max(0, rong[0] - rong[1] - 9 * don)] : [0];
    return doc(ns.map((nn, i) => ({ n: nn, khe: 2, de: 0.12 * coList[i], buoc: (roles[i].vai === "popDam" ? 0.82 : 0.87) * coList[i], lui: lui[i] })), true);
  };
  const taoPhai = (don: number): Nhom => {
    const n = linesPhai.length;
    const roles: Array<{ vai: TenVai; co: number }> = n === 3 ? [{ vai: "popManh", co: 90 }, { vai: "popDam", co: 103 }, { vai: KDA_SERIF4, co: 78 }]
      : n === 2 ? [{ vai: "popDam", co: 103 }, { vai: KDA_SERIF4, co: 78 }] : [{ vai: "popDam", co: 103 }];
    const tons = n === 3 ? [mau, mau, mauSerif] : n === 2 ? [mau, mauSerif] : [mau];
    const coList = roles.map((r) => r.co * don);
    const ns = linesPhai.map((s, i) => chu(s, roles[i].vai, coList[i], VAO_PHAI(([70, 98, 80][i] ?? 80) * don), { ton: { mau: tons[i] }, bong: [3 * don, 3 * don, 6 * don, 0.3], lop: 4 + i }));
    const lui = n === 3 ? [34 * don, 0, 90 * don] : n === 2 ? [0, 90 * don] : [0];
    return doc(ns.map((nn, i) => ({ n: nn, khe: 2, de: 0.12 * coList[i], buoc: (roles[i].vai === KDA_SERIF4 ? 0.83 : i === 1 ? 0.69 : 0.75) * coList[i], lui: lui[i] })), true);
  };
  const taoTren = (don: number): Nhom => tachTheo(linesTren[0], KDA_SERIF4, 120 * don, (q) => ({ vao: VAO_TREN, tre: nd + q }), { ton: { mau: mauSerif }, bong: [3 * don, 3 * don, 6 * don, 0.3], lop: 9 });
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
  const cursor = { x: topX + rongTop + 10 * donTop, y: topBase - 104 * donTop, w: 6 * donTop, h: 122 * donTop };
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
  const thuTu = x.mieng.map((m, i) => ({ m, i })).sort((a, b) => (a.m.lop ?? 0) - (b.m.lop ?? 0) || a.i - b.i);
  const pha = ((Math.floor(kC - nd) % 15) + 15) % 15;
  return (
    <>
      {thuTu.map(({ m, i }) => {
        const tre = (m as MiengKda).kdaTre ?? 0;
        const raDung = ktK === undefined ? undefined : { kieu: "rieng" as const, k: ktK - tre, ham: raWhip };
        const s = trangThai({ k: kC - tre, vao: m.vao, ra: raDung });
        if (!s) return null;
        return <VeLop key={i} m={m} s={s} bong={m.bong ?? null} lop="ca" x={m.x} y={m.y} cuonY={0} duc={1} tam={tam} ca={ca} />;
      })}
      {x.cursor && kC >= nd - 1 && (ktK === undefined || kC < ktK) && pha < 8 ? (
        <div style={{ position: "absolute", left: x.cursor.x, top: x.cursor.y, width: x.cursor.w, height: x.cursor.h, borderRadius: x.cursor.w * 0.3, background: mauSerif, opacity: 0.95, transform: `${ca?.x || ca?.y ? `translate(${(ca?.x ?? 0).toFixed(2)}px,${(ca?.y ?? 0).toFixed(2)}px) ` : ""}${ca?.xoay ? `rotate(${ca.xoay.toFixed(3)}deg) ` : ""}${ca?.tiLe && ca.tiLe !== 1 ? `scale(${ca.tiLe.toFixed(4)}) ` : ""}`, transformOrigin: `${(tam[0] - x.cursor.x).toFixed(1)}px ${(tam[1] - x.cursor.y).toFixed(1)}px` }} />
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
