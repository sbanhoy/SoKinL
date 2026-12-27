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
  kdaMont3: { ho: "MoMontserrat", net: 260, gian: -0.075 },
  kdaMont8: { ho: "MoMontserrat", net: 800, gian: -0.07 },
  kdaGrot4: { ho: "MoInterTight", net: 400, gian: -0.035 },
  kdaGrot3: { ho: "MoInterTight", net: 350, gian: -0.06 },
  kdaGrot5: { ho: "MoInterTight", net: 500, gian: -0.02 },
  kdaGrot7: { ho: "MoInterTight", net: 700, gian: -0.07 },
  kdaGrot8: { ho: "MoInterTight", net: 800, gian: -0.05 },
  kdaGrot8N: { ho: "MoInterTight", net: 800, nghieng: true, gian: -0.055 },
  kdaSerif4N: { ho: "MoNotoSerif", net: 420, nghieng: true, gian: -0.09 },
  kdaPop2N: { ho: "MoPoppins", net: 200, nghieng: true, gian: -0.015 },
  kdaPop2NXa: { ho: "MoPoppins", net: 200, nghieng: true, gian: -0.015, ep: 1.05 },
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
  { vai: v("kdaMont3"), co: 110 },
  { vai: v("kdaGrot4"), co: 132 },
  { vai: v("kdaMont8"), co: 126 },
  { vai: v("kdaMont3"), co: 131 },
  { vai: "poltawski", co: 155 },
  { vai: v("kdaGrot5"), co: 126 },
];
/** chân từng từ lệch nhau như gốc (khung 42): «and» thấp hơn «actually» 11 px, «okay» cao hơn «with» 10 px */
const BAC_MIX = [[11, 2, 0], [-10, 0], [0]];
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
const dungLoose: KieuMo["dung"] = (cau, o) => {
  let n = 0;
  const hang = cau.map((d, i) => {
    const cac = tuTrong(loi(d)).map((t, j) => {
      const m = MIX6[n % MIX6.length];
      const tre = TRE_MIX[n] ?? 16 + Math.round((n - 5) * 2.5);
      n++;
      return doi(chu(t, m.vai, m.co, VAO_MIX, { soTu: 1, tre } as Partial<Mieng>), 0, BAC_MIX[i % 3][j] ?? 0);
    });
    return ngang(cac, i % 3 === 1 ? 17 : 30);
  });
  const lui3 = [0, 83, 244 + o.luiDuoi]; // luiDuoi âm: kéo dòng cuối sang trái cho khỏi khuất sau đầu
  return doc(hang.map((x, i): HangXep => {
    const l = lui3[i % 3];
    return {
      n: x, lui: l, khe: 5, de: 16,
      buoc: 106,
      nguong: 118,
      cacLui: [0, -25, 25, -50, 50, -75, 75].map((dx) => l + dx),
    };
  }));
};
const raLoose: RaRieng = (g) => (g >= 2 ? null : { x: -8 * (g + 1), duc: 0.7 - 0.45 * g, nhoeY: g * 2 });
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
        // «m²»: số mũ là mảnh riêng kéo sát chữ, để đơn vị liền một khối như «sqft»
        const [, than, mu] = /^(.*?)([²³]*)$/.exec(w.s) as RegExpExecArray;
        const manh = (s: string, them: Partial<Mieng>) => chu(s, v("kdaPop2NXa"), 0.82 * CO, VAO_DONVI, { tre: treTu(idx), lop: 1, ...them } as Partial<Mieng>);
        pieces.push(than && mu ? ngang([manh(than, { soTu: 1 }), manh(mu, { soTu: 0, theoTruoc: true })], 0.02 * CO) : manh(w.s, { soTu: 1 }));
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
      line = gop([num, doi(unitN, beNgangNhom(num) + 0.03 * CO, -0.58 * CO)]);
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
/** Cả khối chao theo máy bay, đo ở clip gốc từ khung chữ đầu hiện: nghiêng phải 5 độ, đổi bên mỗi 10 khung rồi tắt. */
const CHAO_SO = [4.8, 5.4, 5.2, 4.5, 3.6, 2.1, 0.8, -0.4, -1.6, -2.4, -2.7, -2.6, -2.2, -1.5, -0.8, -0.2, 0.3, 0.8, 1.2, 1.3, 1.4, 1.2, 1.1, 0.9, 0.6, 0.4, 0.1, 0] as const;
const CHAO_X = [22, -4, -16, -18, -14, -6, 4, 14, 22, 26, 26, 22, 14, 4, -9, -14, -18, -20, -24, -22, -17, -14, -9, -3, 0] as const;
const raSo: RaRieng = (g) => (g >= 3 ? null : { x: tra([-10, -45, -330], g), y: tra([-25, -80, -260], g), nhoeX: tra([6, 22, 90], g), nhoeY: tra([5, 16, 63], g), duc: 1 - 0.2 * g });
const numberUnit: KieuMo = {
  nguon: "056 «and / Over / 1500 sqft», bản tiếng Việt",
  dung: dungSo,
  nhip: (_i, m) => treOf(m),
  ra: raSo,
  raLech: () => 0,
  bong: [5, 7, 14, 0.35],
  chop: [5, 7, 9],
  khoi: (k) => ({
    xoay: tra(CHAO_SO, k - 3) - 0.3, // lúc yên khối gần như nằm ngang (đo lại 27/12)
    x: tra(CHAO_X, k - 3),
    y: 3 * Math.sin(k / 11),
  }),
};

// ───────── 3. light-lead-in-then-bold-lockup (114 «oh yeah / that's right») ─────────
// Đo trước khi viết (ảnh gốc 114 giua/net): 2 dòng; dòng mảnh Inter Tight 350 cỡ 210 trắng (x-height ~115),
// dòng đậm Inter Tight 800 nghiêng cỡ 185 vàng #FFEB55→#F9CF45 (x-height ~98); khe chân gốc 115 px (0,66 em),
// chồng nét 17 px; dòng mảnh trồi D 108/142 trong 36 khung (mờ 0,4→1, sóng 26-46 px), dòng vàng vào 12 khung,
// trễ 6 khung (D 170/125, nhoè 40/15); dòng mảnh co 0,70 trong 5 khung có nhoè; ra cắt cứng (gốc bị tay che ống kính).
// Dòng mảnh trắng trồi chậm (36 khung), rồi co còn 0.70 khi dòng đậm nghiêng vàng vào; ra cắt cứng.
const BOLD_AT = 40; // khung 30 hình/giây kể từ bd: lúc dòng vàng vào
const VANG_LUA = "linear-gradient(92deg,#FFEB55 0%,#FFE551 32%,#F9CF45 62%,#F8D24A 80%,#FFEB55 100%)";
const VAO_NHE = (tre: number, i: number): Vao => ({
  ...VAO.hien,
  tuDo: (k) => {
    const D = i === 0 ? 123 : i === 1 ? 162 : 135;
    const duc = Math.min(1, 0.15 + 0.85 * Math.min(1, k / 27)); // trắng lên rất chậm
    const k0 = BOLD_AT - tre;
    let tiLe = 1;
    let nhoe = 0;
    if (k >= k0) {
      const u = Math.min(1, (k - k0) / 7);
      tiLe = 1 - 0.3 * (1 - (1 - u) ** 2);
      nhoe = 4.5 * Math.sin(Math.PI * u);
    }
    return { y: D * Math.pow(0.92, k), duc, tiLe, nhoeX: nhoe };
  },
});
const VAO_VANG = (D: number, nhoe0: number): Vao => ({
  ...VAO.hien,
  tuDo: (k) => ({
    // từ góc dưới trái, to và nhoè đều, thu nhỏ dần
    x: -0.35 * D * Math.pow(0.78, k),
    y: 0.6 * D * Math.pow(0.78, k),
    co: 1 + 0.22 * Math.pow(0.74, k),
    duc: Math.min(1, 0.3 + (0.7 * k) / 4),
    nhoeX: Math.max(0, 0.35 * nhoe0 * (1 - k / 6)),
    nhoeY: Math.max(0, 0.35 * nhoe0 * (1 - k / 6)),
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
        return chu(t, v("kdaGrot8N"), co, vao, { ton: { ruot: VANG_LUA, chay: 1.1 }, soTu: 1, tre, bong: null, lop: 5 } as Partial<Mieng>);
      }
      const iNhe = wi;
      wi++;
      const tre = iNhe * 6;
      return chu(t, v("kdaGrot3"), co, VAO_NHE(tre, iNhe), { ton: "trang", soTu: 1, tre, bong: null, lop: 1 } as Partial<Mieng>);
    });
    return ngang(cac, 0.14 * co);
  });
  const rong = Math.max(...hang.map(beNgangNhom));
  const hs: HangXep[] = hang.map((n, li): HangXep => {
    const giua = (rong - beNgangNhom(n)) / 2;
    const laVang = cau.length === 1 || li === cau.length - 1;
    return {
      n, lui: giua + (laVang ? 6 : 0), khe: 5, de: laVang ? 25 : 0, cat: laVang ? 6 : undefined, // khác màu: đuôi g, y của dòng mảnh chui sau dòng vàng như «yeah» ở gốc
      buoc: laVang ? 115 : undefined,
      nguong: 125,
      cacLui: [0, -18, 18, -37, 37].map((dx) => giua + (laVang ? 6 : 0) + dx),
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

// Cụm nhấn đứng TRƯỚC câu mảnh (114 «This is / a Listing / Video?», 27/12): trắng 500 · vàng nghiêng đậm · trắng nghiêng đậm; bật vào gần như ngay, ra bị giật vọt lên thành vệt dọc.
const VAO_BAT: Vao = { ...VAO.hien, tuDo: () => ({}) }; // cả dòng bật ra trong một khung, đặc ngay
/** Lấy đà nhích lên 10 khung, rồi rơi XUỐNG nhoè dọc, đi xuyên sau câu mảnh (đo từng khung 27/12). */
const raGiat: RaRieng = (g) => (g >= 17 ? null : { y: tra([0, -2, -5, -9, -14, -20, -27, -34, -40, -44, -40, 25, 130, 270, 430, 600, 780], g), nhoeY: tra([0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 6, 20, 34, 46, 56, 64, 70], g), duc: tra([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.95, 0.85, 0.75, 0.62, 0.5, 0.36, 0.2], g) });
/** Cả khối trôi lên chậm dần trong lúc các dòng bật ra. */
const TROI_NHAN = [83, 71, 62, 53, 44, 38, 31, 26, 21, 17, 13, 10, 7, 5, 3, 2, 1, 0] as const;
const nhanDau: KieuMo = {
  nguon: "114 «This is / a Listing / Video?», bản tiếng Việt",
  dung: (cau) => doc(cau.map((d, i): HangXep => {
    const vang = d.some((c) => c.loai === "khoa");
    const co = vang ? 205 : i === 0 ? 178 : 205;
    const cac = tuTrong(loi(d)).map((t) => chu(t, i === 0 && !vang ? v("kdaGrot5") : v("kdaGrot8N"), co, VAO_BAT, { ton: vang ? { ruot: VANG_LUA, chay: 1.1 } : "trang", soTu: 1, tre: [0, 2, 10][Math.min(i, 2)], lop: vang ? 1 : 3 } as Partial<Mieng>));
    return { n: ngang(cac, 0.16 * co), khe: 6, de: i ? 0.12 * co : 0, cat: i ? 6 : undefined, buoc: 0.72 * co, lui: [70, 0, 34][Math.min(i, 2)] };
  })),
  nhip: (_i, m) => treOf(m), ra: raGiat, raLech: () => 0, bong: [2, 4, 6, 0.3], khoi: (k) => ({ y: tra(TROI_NHAN, k) }),
};

export const KIEU: Record<string, KieuMo> = {
  "bold-hook-before-light-line": nhanDau,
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
  { vai: v("kdaSerif4N"), co: 134, dx: 15, dy: -24 },
];
const TRAI_VAO = [94, 66, 37, 18, 5, -3, -8] as const;
/** Sau khi vào, chữ không đứng yên mà đưa sang phải 11 px, về trái 10 px (đo từng khung 27/12); giãn theo thời gian sống của cụm. */
const DUA = [8, 11, 11, 9, 7, 3, 0, -3, -6, -8, -9, -10, -10, -9, -8, -5] as const;
/** Cụm cuối: 8 khung trước khi cắt thì nảy lên 9 px rồi rơi xuống. */
const NAY_CUOI = [0, -2.5, -6, -9, -7.5, -2, 7, 12] as const;
const PHAN_CUOI = 0.7;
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
  const slot = ktK / (cac.length - 1 + PHAN_CUOI); // gốc: cụm cuối sống ngắn hơn, bị cắt cảnh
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
  const [dau] = oDo; // mọi cụm cùng chân với cụm đầu, dấu tiếng Việt không đẩy chân lên xuống
  const xHop = hop.x + (hop.can === "giua" ? (hop.rong - rongChu) / 2 : hop.can === "phai" ? hop.rong - rongChu : 0);
  const penX = xHop - x.trai * tiLe;
  const gocY = hop.y + hop.cao / 2 + ((dau.dinh - dau.day) / 2) * tiLe + st.dy * tiLe;
  let xOff = 0;
  let nhoeX = 0;
  let duc = 1;
  let yOff = 0;
  const cuoi = i === cac.length - 1;
  const dai = cuoi ? slot * PHAN_CUOI : slot;
  const hetDua = cuoi ? dai : slot - 7;
  if (cuoi && t >= dai - 8) yOff = tra(NAY_CUOI, t - (dai - 8)) * tiLe;
  if (t >= 6) xOff = tra(DUA, (Math.min(1, (t - 6) / Math.max(1, hetDua - 6)) * (DUA.length - 1))) * tiLe;
  if (t < 7) {
    if (t < 6) xOff = -tra(TRAI_VAO, t) * tiLe;
    nhoeX = t < 4 ? 8 * (1 - t / 4) * tiLe : 0; // nhoè nhẹ, đọc được ngay từ khung thứ hai
    duc = mot(MO_VAO, t);
  } else if (i < cac.length - 1 && t >= slot - 7) {
    const g = t - (slot - 7);
    if (g >= 5) return null;
    xOff = (DUA[DUA.length - 1] + 20 * g) * tiLe;
    nhoeX = 2 * g * tiLe;
    duc = mot(MO_RA, g);
  }
  const neo = bam?.(khung) ?? {};
  const thai: TrangThai = { x: xOff + (neo.x ?? 0), y: yOff + (neo.y ?? 0), nhoeX, nhoeY: 0, duc, tiLe: 1, xoay: 0, lat: 1, co: 1 };
  const m: Mieng = { s: cac[i], vai: st.vai, co: st.co * tiLe, ton: { mau }, x: 0, y: 0, vao: VAO.hien, hang: 0, soTu: 1, bong: bong ?? null, lop: 1 };
  return <VeLop m={m} s={thai} bong={bong ?? null} lop="ca" x={penX} y={gocY} cuonY={0} duc={1} tam={[0, 0]} />;
};
