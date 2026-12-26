// khoa-dong-a.tsx: bốn kiểu «Khoá hai, ba dòng» nhóm khoa-dong-a, học từ @melissaortarealtor.
// Số đo: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md; ảnh gốc: work/2026-12-24-chu-melissaorta/day/<mốc>/{vao,giua,net,ra}.jpg.
// Gọi qua ChuMo: loose-to-tight-type-mix, number-with-raised-light-unit, light-lead-in-then-bold-lockup.
// Component: DoiFont (in-place-font-swap: ba cụm thay nhau tại cùng chỗ).
// Đảo màu nền: «Over» trong number-with-raised-light-unit dùng difference; không bọc thẻ cha có transform/opacity/filter.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { type HopChu, VeLop } from "../ChuMo";
import { type RaRieng, type TrangThai, type Vao, VAO } from "../dong";
import { type Bong, type HangXep, type Mieng, type Nhom, beNgangNhom, chu, doc, doi, gop, ngang } from "../xep";
import { type Cum, beNgang, tuTrong } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import { type TenVai, VAI, type Vai, doChu, useFontSan } from "../phong";

/* ---------- vai chữ thêm (phong.ts chưa có; tên kda để không đụng nhóm khác) ---------- */
const VAI_THEM = {
  kdaGrot3: { ho: "MoInterTight", net: 350, gian: -0.06 },
  kdaGrot5: { ho: "MoInterTight", net: 500, gian: -0.02 },
  kdaGrot7: { ho: "MoInterTight", net: 700, gian: -0.07 },
  kdaGrot8: { ho: "MoInterTight", net: 800, gian: -0.05 },
  kdaGrot8N: { ho: "MoInterTight", net: 800, nghieng: true, gian: -0.042 },
  kdaSerif4N: { ho: "MoNotoSerif", net: 420, nghieng: true, gian: -0.03 },
  kdaPop2N: { ho: "MoPoppins", net: 200, nghieng: true, gian: -0.015 },
  kdaPop2NXa: { ho: "MoPoppins", net: 200, nghieng: true, gian: 0.06, ep: 1.2 },
} as const satisfies Record<string, Vai>;
Object.assign(VAI, VAI_THEM);
const v = (t: keyof typeof VAI_THEM) => t as unknown as TenVai;

/* ---------- mảnh ghép ---------- */
const loi = (d: Cum[]) => d.map((c) => c.s).join(" ");
const tra = (b: readonly number[], k: number) => {
  const i = Math.min(b.length - 1, Math.max(0, Math.floor(k)));
  const j = Math.min(b.length - 1, i + 1);
  return b[i] + (b[j] - b[i]) * Math.min(1, Math.max(0, k - i));
};
const mot = (b: readonly number[], k: number) => b[Math.min(b.length - 1, Math.max(0, Math.round(k)))];
type MiengTre = Mieng & { tre?: number };
const treOf = (m: Mieng) => (m as MiengTre).tre ?? 0;

// ───────── 1. loose-to-tight-type-mix (082 «and I actually / okay with / that») ─────────
// Đo trước khi viết (ảnh gốc 082 net): 3 dòng; cỡ 93/115/108/115/132/120; khe chân khép 74-92 px (gốc chồng nét);
// trắng + bóng 4/5/7/0,35; vào từ dưới D=235, r=0,82, 25 khung, nhoè dọc 45 px khung đầu; lệch giờ [0,6,5,9,12,16];
// lối ra trôi trái 15 px tan 3 khung, cháy sáng cả khung 3 lên/5 xuống.
// Sáu từ đổi kiểu nét, vào thưa rồi khép sát; mỗi từ một đường cong chậm, lệch giờ.
const MIX6: ReadonlyArray<{ vai: TenVai; co: number }> = [
  { vai: "popRatManh", co: 116 },
  { vai: v("kdaGrot5"), co: 144 },
  { vai: "popDam", co: 135 },
  { vai: "popRatManh", co: 144 },
  { vai: "serifNghieng", co: 165 },
  { vai: v("kdaGrot5"), co: 150 },
];
const TRE_MIX = [0, 6, 5, 9, 12, 16]; // khung 30 hình/giây, lệch theo từ: I vào sau actually
const VAO_MIX: Vao = {
  ...VAO.hien,
  tuDo: (k) => ({
    y: 294 * Math.pow(0.82, k),
    duc: k < 4 ? tra([0.1, 0.35, 0.7, 1], k) : 1,
    nhoeX: 0,
    nhoeY: Math.max(0, 56 * (1 - k / 5)),
  }),
};
const dungLoose: KieuMo["dung"] = (cau) => {
  let n = 0;
  const hang = cau.map((d, i) => {
    const cac = tuTrong(loi(d)).map((t) => {
      const m = MIX6[n % MIX6.length];
      const tre = TRE_MIX[n] ?? 16 + Math.round((n - 5) * 2.5);
      n++;
      return chu(t, m.vai, m.co, VAO_MIX, { soTu: 1, tre } as Partial<Mieng>);
    });
    return ngang(cac, i % 3 === 1 ? 15 : 25);
  });
  const lui3 = [0, 90, 265];
  return doc(hang.map((x, i): HangXep => {
    const l = lui3[i % 3];
    return {
      n: x, lui: l, khe: 5, de: 0,
      buoc: i % 3 === 1 ? 93 : 115,
      nguong: 150,
      cacLui: [0, -25, 25, -50, 50, -75, 75].map((dx) => l + dx),
    };
  }));
};
const raLoose: RaRieng = (g) => (g >= 3 ? null : { x: -6 * g, duc: 1 - g / 3, nhoeY: g * 2.5 });
const looseToTight: KieuMo = {
  nguon: "082 «and I actually / okay with / that», bản tiếng Việt",
  dung: dungLoose,
  nhip: (_i, m) => treOf(m),
  ra: raLoose,
  raLech: () => 0,
  bong: [5, 6, 9, 0.35],
};

// ───────── 2. number-with-raised-light-unit (056 «and / Over / 1500 sqft») ─────────
// Đo trước khi viết (ảnh gốc 056 net/ra): 3 dòng Poppins 800 cỡ ~100; khe chân 75/85 px, chữ hoa ~70 px;
// đơn vị nghiêng mảnh cỡ 0,65 nâng 57 px, chồng góc trên phải số cuối; trắng + bóng 3/4/8/0,35;
// từ giữa đảo màu nền (difference) + phủ trắng 40%, nháy tắt khung 5/7/9; vào từ dưới D 65/80/120, 9-12 khung;
// quất chéo lên trái khỏi hộp 3 khung, nhoè ~100 px; khối nghiêng ~8° về 2° theo máy.
// Ba dòng Poppins 800; từ giữa đảo màu nền (difference) + phủ trắng 40%, nháy tắt 3 lần; đơn vị nghiêng mảnh nhô cao bên phải số.
const CON_SO = [118, 91, 58, 38, 27, 21, 17, 10, 0];
const conTheo = (D: number) => (k: number) => (D * tra(CON_SO, k)) / CON_SO[0];
const NHOE_SO = [27, 14, 5, 0];
const nhapSo = (D: number): Vao => ({
  ...VAO.hien,
  tuDo: (k) => ({
    y: conTheo(D)(k),
    duc: tra([0.3, 0.6, 0.85, 1], k),
    nhoeX: 0,
    nhoeY: tra(NHOE_SO, k),
  }),
});
const VAO_DONVI: Vao = {
  ...VAO.hien,
  tuDo: (k) => ({
    x: tra([36, 25, 16, 9, 4, 0], k),
    nhoeX: tra([27, 16, 7, 0], k),
    y: 0,
    duc: tra([0.3, 0.65, 0.9, 1], k),
  }),
};
const VAO_PHU: Vao = {
  ...VAO.hien,
  tuDo: (k) => ({
    y: conTheo(144)(k),
    duc: 0.4 * tra([0.3, 0.6, 0.85, 1], k),
    nhoeX: 0,
    nhoeY: tra(NHOE_SO, k),
  }),
};
type TuSo = { s: string; khoa: boolean };
const dungSo: KieuMo["dung"] = (cau) => {
  const dongTu: TuSo[][] = cau.map((d) => d.flatMap((c) => tuTrong(c.s).map((s) => ({ s, khoa: c.loai === "khoa" }))));
  const iCuoi = cau.length - 1;
  const coDonVi = dongTu[iCuoi].length >= 2;
  const tong = dongTu.reduce((t, ws) => t + ws.length, 0);
  const unitIdx = coDonVi ? tong - 1 : -1;
  const phang = dongTu.flat();
  let iGlass = phang.findIndex((w, i) => w.khoa && i !== unitIdx);
  if (iGlass < 0) {
    const liGiua = Math.floor((cau.length - 1) / 2);
    iGlass = dongTu.slice(0, liGiua).reduce((t, ws) => t + ws.length, 0);
  }
  const treTu = (i: number) => [3, 4, 7, 9][i] ?? 9 + (i - 3) * 2;
  const CO = 180;
  const lines: Nhom[] = [];
  let wi = 0;
  for (let li = 0; li < dongTu.length; li++) {
    const ws = dongTu[li];
    const D = li === 0 ? 117 : li === iCuoi ? 216 : 144;
    const vao = nhapSo(D);
    const pieces: Nhom[] = [];
    for (const w of ws) {
      const idx = wi++;
      if (idx === unitIdx) {
        pieces.push(chu(w.s, v("kdaPop2NXa"), 0.96 * CO, VAO_DONVI, { soTu: 1, tre: treTu(idx), lop: 1 } as Partial<Mieng>));
      } else if (idx === iGlass) {
        const a = chu(w.s, "popDam", CO, vao, { ton: { dao: "#ffffff" }, dam: 0.6, soTu: 1, tre: treTu(idx), chop: true, bong: null, lop: 3 } as Partial<Mieng>);
        const b = chu(w.s, "popDam", CO, VAO_PHU, { ton: "trang", soTu: 0, tre: treTu(idx), chop: true, bong: null, lop: 4 } as Partial<Mieng>);
        pieces.push(gop([a, b]));
      } else {
        pieces.push(chu(w.s, "popDam", CO, vao, { soTu: 1, tre: treTu(idx), lop: 2 } as Partial<Mieng>));
      }
    }
    let line: Nhom;
    if (li === iCuoi && coDonVi) {
      const unitN = pieces.pop() as Nhom;
      const num = ngang(pieces, 0.16 * CO);
      line = gop([num, doi(unitN, beNgangNhom(num) - 0.16 * beNgangNhom(unitN), -0.45 * CO)]);
    } else {
      line = ngang(pieces, 0.16 * CO);
    }
    lines.push(line);
  }
  const lui3 = [41, 0, 18];
  return doc(lines.map((x, i): HangXep => {
    const l = lui3[i % 3];
    return {
      n: x, lui: l, khe: 9, de: 0,
      buoc: i === 1 ? 135 : i >= 2 ? 153 : undefined,
      nguong: 171,
      cacLui: [0, -27, 27, -54, 54, -81, 81].map((dx) => l + dx),
    };
  }));
};
const raSo: RaRieng = (g) => (g >= 3 ? null : { x: -324 * g, y: -234 * g, nhoeX: 90 * g, nhoeY: 63 * g, duc: 1 - 0.22 * g });
const numberUnit: KieuMo = {
  nguon: "056 «and / Over / 1500 sqft», bản tiếng Việt",
  dung: dungSo,
  nhip: (_i, m) => treOf(m),
  ra: raSo,
  raLech: () => 0,
  bong: [5, 7, 14, 0.35],
  chop: [5, 7, 9],
  khoi: (k) => ({
    xoay: 2 + 9 * Math.max(0, 1 - k / 12),
    x: 6 * Math.sin((k + 2) / 9),
    y: 3 * Math.sin(k / 11),
  }),
};

// ───────── 3. light-lead-in-then-bold-lockup (114 «oh yeah / that's right») ─────────
// Đo trước khi viết (ảnh gốc 114 giua/net): 2 dòng; dòng mảnh Inter Tight 350 cỡ 210 trắng (x-height ~115),
// dòng đậm Inter Tight 800 nghiêng cỡ 185 vàng #FFEB55→#F9CF45 (x-height ~98); khe chân gốc 115 px (0,66 em),
// chồng nét 17 px; dòng mảnh trồi D 108/142 trong 36 khung (mờ 0,4→1, sóng 26-46 px), dòng vàng vào 12 khung,
// trễ 6 khung (D 170/125, nhoè 40/15); dòng mảnh co 0,70 trong 5 khung có nhoè; ra cắt cứng (gốc bị tay che ống kính).
// Dòng mảnh trắng trồi chậm (36 khung), rồi co còn 0.70 khi dòng đậm nghiêng vàng vào; ra cắt cứng.
const BOLD_AT = 34; // khung 30 hình/giây kể từ bd: lúc dòng vàng vào
const VANG_LUA = "linear-gradient(92deg,#FFEB55 0%,#FFE551 32%,#F9CF45 62%,#F8D24A 80%,#FFEB55 100%)";
const VAO_NHE = (tre: number, i: number): Vao => ({
  ...VAO.hien,
  tuDo: (k) => {
    const D = i === 0 ? 123 : i === 1 ? 162 : 135;
    const duc0 = i === 0 ? 0.4 : 0.1;
    const duc = Math.min(1, duc0 + (1 - duc0) * Math.min(1, k / 12));
    const k0 = BOLD_AT - tre;
    let tiLe = 1;
    let nhoe = 0;
    if (k >= k0) {
      const u = Math.min(1, (k - k0) / 5);
      tiLe = 1 - 0.3 * u;
      nhoe = 18 * Math.sin(Math.PI * u);
    }
    return { y: D * Math.pow(0.86, k), duc, tiLe, nhoeX: nhoe, nhoeY: nhoe };
  },
});
const VAO_VANG = (D: number, nhoe0: number): Vao => ({
  ...VAO.hien,
  tuDo: (k) => ({
    y: D * Math.pow(0.72, k),
    duc: Math.min(1, 0.3 + (0.7 * k) / 4),
    nhoeX: 0,
    nhoeY: Math.max(0, nhoe0 * (1 - k / 3)),
  }),
});
const dungNhe: KieuMo["dung"] = (cau) => {
  let wi = 0;
  const hang = cau.map((d, li): Nhom => {
    const laVang = cau.length === 1 || li === cau.length - 1;
    const words = tuTrong(loi(d));
    const co = laVang ? 212 : 240;
    const cac = words.map((t, j): Nhom => {
      if (laVang) {
        const tre = BOLD_AT + j * 6;
        const vao = VAO_VANG(j === 0 ? 194 : 143, j === 0 ? 46 : 17);
        return chu(t, v("kdaGrot8N"), co, vao, { ton: { ruot: VANG_LUA }, soTu: 1, tre, bong: null, lop: 5 } as Partial<Mieng>);
      }
      const iNhe = wi;
      wi++;
      const tre = iNhe * 2;
      return chu(t, v("kdaGrot3"), co, VAO_NHE(tre, iNhe), { ton: "trang", soTu: 1, tre, bong: null, lop: 1 } as Partial<Mieng>);
    });
    return ngang(cac, 0.14 * co);
  });
  const rong = Math.max(...hang.map(beNgangNhom));
  const hs: HangXep[] = hang.map((n, li): HangXep => {
    const giua = (rong - beNgangNhom(n)) / 2;
    const laVang = cau.length === 1 || li === cau.length - 1;
    return {
      n, lui: giua + (laVang ? 70 : 0), khe: 5, de: laVang ? 25 : 0,
      buoc: laVang ? 115 : undefined,
      nguong: 125,
      cacLui: [0, -18, 18, -37, 37].map((dx) => giua + (laVang ? 70 : 0) + dx),
    };
  });
  return doc(hs);
};
const lightLead: KieuMo = {
  nguon: "114 «oh yeah / that's right», bản tiếng Việt",
  dung: dungNhe,
  nhip: (_i, m) => treOf(m),
  ra: "cat",
  raLech: () => 0,
  bong: [0, 0, 0, 0],
};

export const KIEU: Record<string, KieuMo> = {
  "loose-to-tight-type-mix": looseToTight,
  "number-with-raised-light-unit": numberUnit,
  "light-lead-in-then-bold-lockup": lightLead,
};
themKieu(KIEU);

// ───────── 4. in-place-font-swap (062 «House / after house / after house») ─────────
// Đo trước khi viết (ảnh gốc 062 net/giua): 3 cụm thay nhau tại cùng chỗ, 1 dòng;
// cỡ 174 (heavy) / 137 (bold giãn -0,07 em) / 158 (serif nghiêng); chân gần cùng đường, lệch 0/-2/-24 px;
// trắng #FBFBFA, bóng nhẹ 1/4/6/0,3; vào -80→0 px 6-7 khung, nhoè ngang 25 px; mỗi cụm sống ~0,85 s;
// ra 0→80 px 5 khung, nhoè 25 px, mờ 1→0,9→0,75→0,5→0,2; trống 2-3 khung; cụm cuối cắt cảnh.
// Ba cụm thay nhau tại cùng chỗ: heavy → bold giãn khít → serif nghiêng; mỗi cụm trượt vào từ trái, trượt ra phải.
const STYLE_DOI: ReadonlyArray<{ vai: TenVai; co: number; dx: number; dy: number }> = [
  { vai: v("kdaGrot8"), co: 174, dx: 50, dy: 0 },
  { vai: v("kdaGrot7"), co: 137, dx: -18, dy: -2 },
  { vai: v("kdaSerif4N"), co: 158, dx: 15, dy: -24 },
];
const TRAI_VAO = [94, 77, 46, 27, 15, 7, 3, 0];
const MO_VAO = [0.25, 0.5, 0.75, 0.95, 1];
const MO_RA = [1, 0.9, 0.75, 0.5, 0.2];

export type DoiFontProps = {
  /** các cụm nối nhau bằng «|», mỗi cụm một kiểu chữ (2-4 cụm); bắt buộc chữ, số, màu là tham số */
  cau: string;
  hop: HopChu;
  bd: number;
  kt?: number;
  mau?: string;
  bong?: Bong | null;
  /** bám máy: mỗi khung trả x, y lệch so với chỗ đặt */
  bam?: (khung: number) => { x?: number; y?: number };
};
export const DoiFont: React.FC<DoiFontProps> = ({ cau, hop, bd, kt, mau = "#FBFBFA", bong = [1, 4, 6, 0.3], bam }) => {
  const khung = useCurrentFrame();
  const { fps } = useVideoConfig();
  const san = useFontSan();
  if (!san) return null;
  const cac = cau.split("|").map((s) => s.trim()).filter(Boolean);
  if (cac.length < 2) throw new Error("DoiFont: cần ít nhất 2 cụm, ngăn bằng «|»; ví dụ câu=\"Ngôi nhà|ngôi nhà|ngôi nhà\"");
  if (cac.length > 4) throw new Error(`DoiFont: ${cac.length} cụm, tối đa 4; bớt cụm hoặc gọi hai lần`);
  const k = ((khung - bd) * 30) / fps;
  const ktK = kt === undefined ? cac.length * 25.5 : ((kt - bd) * 30) / fps;
  if (k < 0 || k >= ktK) return null;
  const slot = ktK / cac.length;
  if (slot < 12) throw new Error(`DoiFont: ${cac.length} cụm chỉ còn ${slot.toFixed(0)} khung mỗi cụm (cần từ 12); bớt cụm hoặc nới kt`);
  const i = Math.min(cac.length - 1, Math.floor(k / slot + 1e-6));
  const t = k - i * slot;
  const oDo = cac.map((s, j) => {
    const st = STYLE_DOI[j % STYLE_DOI.length];
    const d = doChu(s, st.vai, st.co);
    const { trai, phai } = beNgang(d.cot);
    const dinh = Math.max(...Array.from(d.cot.tren).filter((x) => Number.isFinite(x)));
    const day = Math.max(...Array.from(d.cot.duoi).filter((x) => Number.isFinite(x)));
    return { st, d, trai, rong: phai - trai, dinh, day };
  });
  const maxRong = Math.max(...oDo.map((x) => x.rong));
  const maxCao = Math.max(...oDo.map((x) => x.dinh + x.day));
  const tiLe = Math.min(hop.rong / maxRong, hop.cao / maxCao);
  if (!(tiLe > 0)) throw new Error(`DoiFont: hộp rong ${hop.rong} cao ${hop.cao} quá nhỏ cho chữ`);
  const x = oDo[i];
  const st = x.st;
  const rongChu = x.rong * tiLe;
  const xHop = hop.x + (hop.can === "giua" ? (hop.rong - rongChu) / 2 : hop.can === "phai" ? hop.rong - rongChu : 0);
  const penX = xHop - x.trai * tiLe;
  const gocY = hop.y + hop.cao / 2 + ((x.dinh - x.day) / 2) * tiLe + st.dy * tiLe;
  let xOff = 0;
  let nhoeX = 0;
  let duc = 1;
  if (t < 7) {
    xOff = -mot(TRAI_VAO, t) * tiLe;
    nhoeX = t < 4 ? 25 * (1 - t / 4) * tiLe : 0;
    duc = mot(MO_VAO, t);
  } else if (i < cac.length - 1 && t >= slot - 7) {
    const g = t - (slot - 7);
    if (g >= 5) return null;
    xOff = 20 * g * tiLe;
    nhoeX = 6.25 * g * tiLe;
    duc = mot(MO_RA, g);
  }
  const neo = bam?.(khung) ?? {};
  const thai: TrangThai = { x: xOff + (neo.x ?? 0), y: neo.y ?? 0, nhoeX, nhoeY: 0, duc, tiLe: 1, xoay: 0, lat: 1, co: 1 };
  const m: Mieng = { s: cac[i], vai: st.vai, co: st.co * tiLe, ton: { mau }, x: 0, y: 0, vao: VAO.hien, hang: 0, soTu: 1, bong: bong ?? null, lop: 1 };
  return <VeLop m={m} s={thai} bong={bong ?? null} lop="ca" x={penX} y={gocY} cuonY={0} duc={1} tam={[0, 0]} />;
};
