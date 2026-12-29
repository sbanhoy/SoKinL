// neon-ruot-b.tsx: bốn kiểu neon và ruột chữ học từ @melissaortarealtor. Số đo gốc: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md.
//   Gọi qua ChuMo: caption-word-glow-fade, black-sheen-serif-lockup
//   Component:     TheGioiNeon (neon-world-pixel-return), ChuAnhTia (image-fill-light-rays)
import React, { useId, useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChuMo, type HopChu, VeLop, xepKhoi } from "../ChuMo";
import type { TrangThai, Vao } from "../dong";
import { co_, loi } from "../do-nghe";
import { type Cum, tuTrong } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import { type BonGoc, conMat, gocLuc, maTran } from "../mat";
import { type TenVai, VAI, type Vai, doChu, useFontSan } from "../phong";
import { type HangXep, type Mieng, type Nhom, type Ton, beNgangNhom, chu, doc, doi, gop, ngang } from "../xep";

const themVai = (ten: string, v: Vai) => { (VAI as Record<string, Vai>)[ten] = v; return ten as TenVai; };
const NGHIENG7 = themVai("nrNghieng7", { ho: "MoInterTight", net: 720, nghieng: true, gian: 0.005 });
const SERIF9 = themVai("nrSerif9", { ho: "MoNotoSerif", net: 900, nghieng: true, gian: -0.04 });
const HEP7 = themVai("nrHep7", { ho: "MoInterTight", net: 800, gian: -0.13 }); // gốc: Inter Tight 800, chữ sát chạm nhau

const YEN: TrangThai = { x: 0, y: 0, nhoeX: 0, nhoeY: 0, duc: 1, tiLe: 1, xoay: 0, lat: 1, co: 1 };
const kep = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Trị số ở khung lẻ của một bảng; hết bảng giữ số cuối. */
const tra = (b: readonly number[], k: number) => {
  const i = Math.min(b.length - 1, Math.max(0, Math.floor(k)));
  const j = Math.min(b.length - 1, i + 1);
  return b[i] + (b[j] - b[i]) * kep(k - i);
};
const vaoRieng = (tuDo: NonNullable<Vao["tuDo"]>): Vao => ({ D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo });
const coKhoa = (cau: Cum[][]) => cau.some((d) => co_(d, "khoa"));
const laTo = (cau: Cum[][]) => (d: Cum[]) => (coKhoa(cau) ? co_(d, "khoa") : d === cau[cau.length - 1]);
/** Xếp các từ trên một dòng theo khoảng cách của chính font (không theo mực): dấu mũ, dấu sắc thò ra không làm khe từ to nhỏ khác nhau. */
const xepDong = (tu: string[], vai: TenVai, co: number, ve: (t: string, j: number) => Nhom): Nhom => gop(tu.map((t, j) => doi(ve(t, j), j ? doChu(tu.slice(0, j + 1).join(" "), vai, co).rong - doChu(t, vai, co).rong : 0, 0)));
const useK = (bd: number) => { const { fps } = useVideoConfig(); return ((useCurrentFrame() - bd) * 30) / fps; };

// ───────── 1. caption-word-glow-fade (084 «multi generational living») ─────────
const VANG084: Ton = { day: "#FFF42A", sang: "#FFF42A", quang: "rgba(255,88,84,.4)" };
/** Hai lớp trùng khít: lớp cam nhạt lên 0,65 trong 3 khung, lớp vàng có quầng hồng đặc dần trong 16 khung rồi lớp cam rút. */
const LOP_CAM = vaoRieng((k) => ({ duc: tra([0.15, 0.35, 0.55, 0.65], k) * (1 - kep((k - 13) / 3)) }));
const LOP_VANG = vaoRieng((k) => ({ duc: 1 - Math.pow(1 - kep((k + 0.4) / 16), 2.2) }));
const tuSang = (s: string, co: number): Nhom => gop([chu(s, NGHIENG7, co, LOP_CAM, { ton: { mau: "#F3BE62" }, bong: null }), chu(s, NGHIENG7, co, LOP_VANG, { ton: VANG084, bong: null, lop: 1, soTu: 0, theoTruoc: true })]);
const wordGlowFade: KieuMo = {
  nguon: "084 «multi generational living», một dòng, từng từ sáng tại chỗ",
  dung: (cau) => {
    const co = 84;
    const hang = cau.map((d) => xepDong(tuTrong(loi(d)), NGHIENG7, co, (t) => tuSang(t, co)));
    const rong = Math.max(...hang.map(beNgangNhom));
    return doc(hang.map((n): HangXep => ({ n, khe: 0.12 * co, buoc: 1.02 * co, lui: (rong - beNgangNhom(n)) / 2 })));
  },
  nhip: (i) => Math.floor(i / 2) * 4.2, ra: "cat", raLech: () => 0, bong: [0, 0, 0, 0],
};

// ───────── 2. black-sheen-serif-lockup (070 «I'd / build») ─────────
/** Chuyển sắc đo theo bề ngang CHỮ (0-1); ruột của ChuMo trải cả phần đệm 0,35em hai bên nên phải quy đổi. */
const VET_ANH: ReadonlyArray<readonly [string, number]> = [["#6E6E70", 0], ["#5A5A5C", 0.05], ["#434345", 0.09], ["#3C3C3F", 0.2], ["#262628", 0.3], ["#101010", 0.44], ["#5E5E60", 0.5], ["#7A7A7C", 0.56], ["#A6A6A9", 0.63], ["#6A6A6C", 0.655], ["#050505", 0.67], ["#030303", 1]];
const ruotAnh = (s: string, co: number): Ton => {
  const { rong } = doChu(s, SERIF9, co);
  return { ruot: `linear-gradient(97deg,${VET_ANH.map(([m, p]) => `${m} ${(((0.35 * co + p * rong) / (rong + 0.7 * co)) * 100).toFixed(2)}%`).join(",")})` };
};
const TO_Y = [290, 259, 220, 198, 161, 139, 102, 52, 30, 11, 6, 0];
const TO_CO = [0.68, 0.69, 0.7, 0.724, 0.748, 0.785, 0.822, 0.896, 0.957, 0.98, 0.99, 1.002, 1];
const BAT_TO = vaoRieng((k) => ({ y: tra(TO_Y, k), co: tra(TO_CO, k), duc: kep(0.85 + 0.03 * k), nhoeY: tra([4, 4, 3, 3, 3, 4, 9, 11, 6, 2, 0], k) }));
const TROI_NHO = vaoRieng((k) => ({ y: tra([65, 44, 27, 15, 7, 2, 0], k), duc: kep(0.6 + 0.08 * k), nhoeY: tra([5, 4, 3, 1.5, 0], k) }));
const blackSheen: KieuMo = {
  nguon: "070 «I'd / build»; dòng nhỏ ngồi trong thung lũng giữa hai thân chữ cao",
  dung: (cau) => {
    const to = laTo(cau); const co = 290;
    return doc(cau.map((d, i): HangXep => {
      const s = loi(d);
      if (!to(d)) return { n: chu(s, SERIF9, 0.49 * co, TROI_NHO, { ton: { mau: "#050607" }, bong: null, lop: 5 }), khe: 10 };
      const n = chu(s, SERIF9, co, BAT_TO, { ton: ruotAnh(s, co), bong: null, lop: 1 });
      const truoc = i > 0 ? beNgangNhom(chu(loi(cau[i - 1]), SERIF9, 0.49 * co, TROI_NHO)) : 0;
      const du = beNgangNhom(n) - truoc;
      // thử mọi chỗ từ giữa ra hai mép, chỗ nào dòng nhỏ chìm sâu nhất thì lấy
      const cho = du > 0 && i > 0 ? Array.from({ length: 19 }, (_, j) => -du * (0.4 + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 0.05)).filter((x) => x <= 0 && x >= -du) : undefined;
      return { n, khe: 10, buoc: 0.4 * co, lui: cho ? cho[0] : 0, nguong: cho ? 0 : undefined, cacLui: cho };
    }));
  },
  nhip: (i) => i, ra: (g) => (g >= 4.5 ? null : { y: tra([0, 14, 40, 74, 110], g), duc: tra([1, 0.95, 0.72, 0.35, 0.08], g), nhoeY: tra([0, 5, 12, 22, 30], g), co: tra([1, 0.985, 0.95, 0.91, 0.88], g) }),
  raLech: () => 0, bong: [0, 0, 0, 0],
};

// ───────── 3. image-fill-light-rays (075 «This / Christmas») ─────────
const TRUOT = [411, 344, 300, 256, 213, 169, 138, 114, 90, 73, 58, 46, 34, 27, 17, 12, 5, 0];
const TRUOT_VAO = vaoRieng((k) => ({ x: -tra(TRUOT, k), duc: tra([0.22, 0.42, 0.62, 0.8, 0.92, 1], k), nhoeX: tra([22, 19, 15, 13, 11.5, 10, 8.5, 7, 6, 5, 4, 3, 2.2, 1.4, 0.7, 0], k), co: 0.92 + 0.08 * (1 - tra(TRUOT, k) / 411) }));
const imageFill: KieuMo = {
  nguon: "075 «This / Christmas»; ruột từ khoá lấy từ biến CSS --mel-ruot do ChuAnhTia đặt",
  dung: (cau) => {
    const to = laTo(cau);
    return doc(cau.map((d, i): HangXep => {
      const s = loi(d);
      if (to(d)) return { n: chu(s, "popDam", 190, TRUOT_VAO, { ton: { ruot: "var(--mel-ruot)" }, phat: true, lop: 9, bong: null }), khe: 5, de: 26, buoc: 0.62 * 190, lui: i ? -160 : 0, nguong: 0.7 * 190, cacLui: [-160, -130, -190, -100, -220] };
      return { n: chu(s, "popDam", 160, TRUOT_VAO, { ton: { mau: "#FADADF" }, lop: 2, bong: [2, 4, 8, 0.16] }), khe: 5, de: 10, buoc: 0.62 * 160 };
    }));
  },
  nhip: () => 0, ra: (g) => (g >= 4 ? null : { duc: tra([1, 0.62, 0.38, 0.16, 0], g) }), raLech: () => 0, bong: [2, 4, 8, 0.16],
};

/** Câu nối ngay sau (075 «To / help local / families»): trượt từ trái vào cùng kiểu, trắng xen đen. */
const imageFillSau: KieuMo = {
  nguon: "075 «To / help local / families»",
  dung: (cau) => doc(cau.map((d, i): HangXep => ({
    n: ngang(d.map((c) => (c.loai === "khoa" ? chu(c.s.trim(), "popDam", 205, TRUOT_VAO, { ton: { mau: "#0A0F12" }, lop: 1, bong: null }) : chu(c.s.trim(), "popDam", d.length > 1 ? 122 : i ? 176 : 150, TRUOT_VAO, { lop: 4 }))), 20),
    khe: 5, de: 14, buoc: 100, lui: [70, 0, 34][i % 3],
  }))),
  nhip: () => 0, ra: "cat", raLech: () => 0, bong: [2, 4, 8, 0.22],
};

// ───────── 4. neon-world-pixel-return: phụ đề hai dòng (105 «I'm not going / To tell you») ─────────
// Đo từng khung 29/12: mọi từ, cả hai font, đi chung một đường 44 px từ trên xuống trong 12 khung, không nhoè; nét mảnh sáng chậm hơn nét đậm.
const Y_TREN = [44.1, 32.1, 23.9, 17.9, 13.2, 9.5, 6.6, 4.4, 2.7, 1.45, 0.7, 0.2, 0];
const tuTren = (y: readonly number[], duc: readonly number[]) => vaoRieng((k) => ({ y: -tra(y, k), duc: tra(duc, k) }));
const TREN_MANH = tuTren(Y_TREN, [0.39, 0.57, 0.69, 0.78, 0.84, 0.88, 0.93, 0.96, 0.99, 1]);
const TREN_DAM = tuTren(Y_TREN, [0.6, 0.78, 0.84, 0.89, 0.92, 0.95, 0.97, 0.985, 1]);
/** Cụm chốt «just to get / A deal done» vào êm hơn một chút (14 khung). */
const TREN_CHOT = tuTren([37.4, 29.7, 23.7, 19, 15, 11.9, 9.2, 7, 5.1, 3.7, 2.5, 1.55, 0.85, 0.35, 0], [0.49, 0.6, 0.67, 0.73, 0.78, 0.83, 0.87, 0.91, 0.94, 0.955, 0.97, 0.985, 1]);
const VUA5 = themVai("nrVua5", { ho: "MoInterTight", net: 500, gian: -0.045 });
const GROT75 = themVai("nrGrot75", { ho: "MoInterTight", net: 750, gian: -0.05 });
const NGHIENG75 = themVai("nrNghieng75", { ho: "MoInterTight", net: 700, nghieng: true, gian: -0.057 });
export const VANG_PHU_DE = "#F7F01E";
const CO_PD = 139;
/** Dòng nhỏ: grot 81 xen serif nghiêng 90. Trong một cụm serif, khe từ hẹp hơn khe của font 0,085em như gốc, trừ khi từ sau mở bằng chữ có nét đứng cao («không khuyên» dính thành một từ); giữa các cụm hở 17 px theo mực. */
const dongNho = (d: Cum[], vao: Vao) => ngang(d.map((c) => {
  if (c.loai !== "mem") return ngang(tuTrong(c.s).map((t) => chu(t, VUA5, 81, vao, { lop: 1 })), 17);
  const ts = tuTrong(c.s); const hep = (j: number) => ts.slice(1, j + 1).filter((t) => !/^[bdđhkl]/i.test(t)).length;
  return xepDong(ts, "castoro", 90, (t, j) => doi(chu(t, "castoro", 90, vao, { lop: 1 }), -0.085 * 90 * hep(j), 0));
}), 17);
const phuDeNeon: KieuMo = {
  nguon: "105 phụ đề «I'm not going / To tell you»: hai dòng canh giữa cùng một trục",
  dung: (cau) => {
    const to = laTo(cau);
    const hang = cau.map((d) => {
      if (!to(d)) return dongNho(d, TREN_MANH);
      const loai = d.flatMap((c) => tuTrong(c.s).map(() => c.loai));
      return xepDong(tuTrong(loi(d)), GROT75, CO_PD, (t, j) => chu(t, GROT75, CO_PD, TREN_DAM, { lop: 5, ton: loai[j] === "khoa" ? { mau: VANG_PHU_DE } : "trang" }));
    });
    const rong = Math.max(...hang.map(beNgangNhom));
    return doc(hang.map((n, i): HangXep => ({ n, khe: 4, de: 30, deDau: 30, deNang: 30, buoc: (to(cau[i]) ? 0.663 : 0.6) * CO_PD, lui: (rong - beNgangNhom(n)) / 2, cacLui: [] })));
  },
  nhip: (i, m, j) => (m.hang ? 10 + j * 3 : j * 3), ra: "cat", raLech: () => 0, bong: [0, 5, 7, 0.45],
};
/** Cụm chốt sau cú đổi: dòng nhỏ thụt 75 px so với dòng to, từ *khoá* vàng nghiêng. */
const phuDeChot: KieuMo = {
  nguon: "105 cụm chốt «just to get / A deal done»",
  dung: (cau) => {
    const to = laTo(cau);
    return doc(cau.map((d): HangXep => {
      if (!to(d)) return { n: dongNho(d, TREN_CHOT), khe: 4, lui: 75, cacLui: [] };
      const n = d.reduce<Nhom | null>((a, c) => {
        const vang = c.loai === "khoa"; const vai = vang ? NGHIENG75 : GROT75;
        const m = xepDong(tuTrong(c.s), vai, CO_PD, (t) => chu(t, vai, CO_PD, TREN_CHOT, { lop: 5, ton: vang ? { mau: VANG_PHU_DE } : "trang" }));
        return a ? ngang([a, m], 24) : m;
      }, null) as Nhom;
      return { n, khe: 4, de: 30, deDau: 30, deNang: 30, buoc: 0.663 * CO_PD, lui: 0, cacLui: [] };
    }));
  },
  // gốc cắt cảnh khi chữ đang vào dở: từ đầu mỗi dòng đi trước 6 khung, từ sau 3 khung, từ cuối vừa vào
  nhip: (_i, _m, j) => Math.min(0, -6 + 3 * j), ra: "cat", raLech: () => 0, bong: [0, 5, 7, 0.45],
};

export const KIEU: Record<string, KieuMo> = {
  "neon-world-pixel-return": phuDeNeon,
  "neon-world-pixel-return-chot": phuDeChot,
  "caption-word-glow-fade": wordGlowFade,
  "black-sheen-serif-lockup": blackSheen,
  "image-fill-light-rays": imageFill,
  "image-fill-light-rays-sau": imageFillSau,
};
themKieu(KIEU);

// ───────── ChuAnhTia: ruột chữ là ảnh chủ đề, tia cùng màu toả lên trời ─────────
/** Ruột mặc định: nền đỏ sáng ở giữa, tối dần hai bên, rắc sao và gân lá vẽ tay (hình trung tính, không lấy ảnh của ai). */
const saoNam = (x: number, y: number, r: number, m: string) => `<path fill='${m}' d='M${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI * i) / 5 - Math.PI / 2; const q = i % 2 ? r * 0.42 : r; return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join("L")}Z'/>`;
const RUOT_MAC_DINH = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1000 300' preserveAspectRatio='none'><defs><linearGradient id='g'><stop offset='0' stop-color='#A01C30'/><stop offset='.22' stop-color='#D62943'/><stop offset='.42' stop-color='#9E1B33'/><stop offset='.55' stop-color='#EE1740'/><stop offset='.68' stop-color='#8E2036'/><stop offset='.85' stop-color='#5D2532'/><stop offset='1' stop-color='#43242B'/></linearGradient><filter id='n'><feGaussianBlur stdDeviation='9'/></filter></defs><rect width='1000' height='300' fill='url(#g)'/><g filter='url(#n)' opacity='.55'><circle cx='260' cy='200' r='42' fill='#FF4A3C'/><circle cx='560' cy='110' r='50' fill='#FF2B55'/><circle cx='760' cy='215' r='26' fill='#FF3A4E'/><circle cx='90' cy='90' r='40' fill='#6E1022'/></g><g stroke='#FF6A5A' stroke-width='3' opacity='.5' fill='none'><path d='M225 250q30-60 80-90M245 215l-6-30M262 195l28 4M282 175l-2-26'/><path d='M880 120q-30 40-80 60M860 140l4 28M838 158l-24-8'/></g>${saoNam(770, 205, 24, "#FF4058")}${saoNam(905, 130, 15, "#C2334A")}${saoNam(150, 215, 16, "#F0455A")}</svg>`)}")`;

const TI = 0.5; const LUOT = 7;
type TiaProps = { m: Mieng; x: number; y: number; k: number; het?: number; mau: string };
/** Chùm tia: vài dải cắt dọc của từ khoá, phóng toả từ tâm nằm dưới chân chữ 250 px. Trộn thường: ở gốc tia làm kênh xanh của trời tụt xuống (168 còn 120) nên không phải screen. */
const TiaToa: React.FC<TiaProps> = ({ m, x, y, k, het, mau }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { width, height } = useVideoConfig();
  const tat = het === undefined ? 1 : kep(1 - (k - het) / 4);
  const manh = kep(k / 9) * tat;
  const lech = -tra(TRUOT, k);
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c || manh <= 0) return;
    const w = Math.round(width * TI); const h = Math.round(height * TI);
    const tam2 = () => { const t = document.createElement("canvas"); t.width = w; t.height = h; return t; };
    const v: Vai = VAI[m.vai];
    const rong = doChu(m.s, m.vai, m.co).rong;
    const goc = tam2(); const g = goc.getContext("2d")!;
    g.setTransform(TI, 0, 0, TI, 0, 0);
    g.font = `${v.nghieng ? "italic " : ""}${v.net} ${m.co}px ${v.ho}`; g.letterSpacing = `${v.gian * m.co}px`;
    g.fillStyle = mau; g.fillText(m.s, x + lech, y);
    // chỉ giữ 5 dải: giữa mạnh nhất, ra mép yếu dần; dải trôi nhẹ khi chữ trượt
    g.globalCompositeOperation = "destination-in";
    const mat = g.createLinearGradient(x + lech, 0, x + lech + rong, 0);
    const troi = 0.05 * (tra(TRUOT, k) / 411);
    const dai: Array<[number, number, number]> = [[0.05, 0.045, 0.9], [0.26, 0.03, 0.6], [0.555, 0.04, 1], [0.71, 0.024, 0.55], [0.93, 0.045, 0.9]];
    mat.addColorStop(0, "rgba(0,0,0,.08)");
    for (const [p, r, d] of dai) for (const [q, a] of [[p - r, 0.06], [p - r * 0.55, d], [p + r * 0.55, d], [p + r, 0.06]] as const) mat.addColorStop(kep(q + troi), `rgba(0,0,0,${a})`);
    g.fillStyle = mat; g.fillRect(0, 0, width, height);
    const tam: [number, number] = [(x + lech + rong * 0.55) * TI, (y + 250) * TI];
    let cu = goc;
    for (let i = 0; i < LUOT; i++) {
      const s = Math.pow(2.5, 2 ** i / 2 ** LUOT); const giam = Math.pow(0.16, 2 ** i / 2 ** LUOT);
      const moi = tam2(); const n = moi.getContext("2d")!;
      n.globalAlpha = 1 / (1 + giam); n.drawImage(cu, 0, 0);
      n.globalCompositeOperation = "lighter"; n.globalAlpha = giam / (1 + giam);
      n.setTransform(s, 0, 0, s, tam[0] * (1 - s), tam[1] * (1 - s)); n.drawImage(cu, 0, 0);
      cu = moi;
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = "none"; c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, w, h);
    // viền xanh ngọc nhạt ôm ngoài tia, rồi quầng hồng loang, rồi chính tia
    const xanh = tam2(); const z = xanh.getContext("2d")!; z.drawImage(cu, 0, 0); z.globalCompositeOperation = "source-in"; z.fillStyle = "#8FE6E4"; z.fillRect(0, 0, w, h);
    const ve = (anh: HTMLCanvasElement, nhoe: number, a: number) => { c.filter = `blur(${nhoe * TI}px)`; c.globalAlpha = a * manh; c.drawImage(anh, 0, 0); };
    ve(xanh, 24, 0.7); ve(cu, 80, 1); ve(cu, 7, 0.72);
    c.filter = "none";
  });
  if (manh <= 0) return null;
  return <canvas ref={ref} width={Math.round(width * TI)} height={Math.round(height * TI)} style={{ position: "absolute", left: 0, top: 0, width, height }} />;
};

export type ChuAnhTiaProps = {
  /** dòng *từ khoá* mang ruột ảnh và toả tia */ cau: string; hop: HopChu; bd: number; kt?: number;
  /** đường dẫn ảnh chủ đề (staticFile) hoặc nền CSS; bỏ trống = hoạ tiết đỏ vẽ sẵn */ anh?: string;
  /** màu tia, nên lấy màu rực nhất trong ảnh */ mauTia?: string;
};
/** image-fill-light-rays. Đặt trên trời, SAU người. Từ khoá nên chiếm gần trọn bề ngang. */
export const ChuAnhTia: React.FC<ChuAnhTiaProps> = ({ cau, hop, bd, kt, anh, mauTia = "#FF1F55" }) => {
  const { fps } = useVideoConfig();
  const k = useK(bd);
  const san = useFontSan();
  const { rong, cao } = hop;
  const khoi = useMemo(() => (san ? xepKhoi("image-fill-light-rays", cau, rong, cao, { nen: "sang", luiDuoi: 0 }).khoi : null), [san, cau, rong, cao]);
  if (!khoi || k < 0) return null;
  const gx = hop.x + (hop.can === "giua" ? (rong - khoi.rong) / 2 : hop.can === "phai" ? rong - khoi.rong : 0);
  const gy = hop.y + (hop.dung === "duoi" ? cao - khoi.cao : hop.dung === "giua" ? (cao - khoi.cao) / 2 : 0);
  const ruot = anh === undefined ? RUOT_MAC_DINH : /^(url|linear|radial|conic)/.test(anh) ? anh : `url("${anh}")`;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, ["--mel-ruot" as string]: ruot }}>
      {khoi.mieng.map((m, i) => (m.phat ? <TiaToa key={i} m={m} x={gx + m.x} y={gy + m.y} k={k} het={kt === undefined ? undefined : ((kt - bd) * 30) / fps} mau={mauTia} /> : null))}
      <ChuMo kieu="image-fill-light-rays" cau={cau} hop={hop} bd={bd} kt={kt} />
    </div>
  );
};

// ───────── TheGioiNeon: cảnh thật thành nét neon, chữ khổng lồ sau người, ô vuông trả cảnh thật ─────────
const COT = 42; const HANG = 75; // ô 25,7 x 25,6 px ở khung 1080x1920
const bam = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Vùng neon còn lại sau g khung: cảnh thật bung từ `tam` (chân người) ra, ngang 213 px mỗi khung, lên và xuống 41 px mỗi khung; mép lởm chởm theo ô, vài ô lẻ đi trước hoặc sót lại. */
export const vungConLai = (rong: number, cao: number, g: number, [tx, ty]: readonly [number, number] = [500, 1560]): string => {
  const ow = rong / COT; const oh = cao / HANG; const manh: string[] = [];
  for (let c = 0; c < COT; c++) {
    let dau = -1;
    for (let h = 0; h <= HANG; h++) {
      const xa = Math.hypot(((c + 0.5) * ow - tx) / 213, ((h + 0.5) * oh - ty) / 41);
      const le = bam(c + 31, h + 57); // ô lẻ
      const nhieu = (bam(c, h) - 0.5) * 0.9 + (bam((c >> 1) + 90, (h >> 1) + 40) - 0.5) * 1.3 + (bam((c >> 2) + 7, 3) - 0.5) * 1.3 + (le < 0.03 ? -1.8 : le > 0.97 ? 1.8 : 0);
      const con = h < HANG && xa + nhieu * Math.min(1, 0.25 + xa / 8) > g; // lúc mới bung mảng còn liền, càng xa mép càng vỡ
      if (con && dau < 0) dau = h;
      if (!con && dau >= 0) { manh.push(`M${(c * ow).toFixed(1)} ${(dau * oh).toFixed(1)}h${(ow + 0.8).toFixed(1)}V${(h * oh).toFixed(1)}h${(-ow - 0.8).toFixed(1)}Z`); dau = -1; }
    }
  }
  return manh.join("");
};
/** Đường của mặt tường ở mốc 105, mỗi khung bốn góc của mảng 1072 x 400 (hộp chữ BUYERS), khung 0 = lúc chữ hiện: máy vụt tới rồi lùi và vòng sang phải. */
const TUONG: readonly BonGoc[] = ([
  [-327.1, 416.7, 778.9, 431.1, 779.1, 859.3, -350.3, 818.8], [-219.1, 446.7, 886.9, 461.1, 887.1, 889.3, -242.3, 848.8], [-167.1, 454.7, 938.9, 469.1, 939.1, 897.3, -190.3, 856.8], [-135.1, 460.7, 970.9, 475.1, 971.1, 903.3, -158.3, 862.8],
  [-112.1, 464.7, 993.9, 479.1, 994.1, 907.3, -135.3, 866.8], [-95.1, 466.7, 1010.9, 481.1, 1011.1, 909.3, -118.3, 868.8], [-73.3, 468.4, 1025.5, 483, 1025.5, 908.1, -96.8, 869.2], [-54.7, 471.1, 1036.7, 485.5, 1036.5, 907.5, -78.2, 869.6],
  [-38.8, 474.2, 1045.1, 488.3, 1044.8, 907.4, -62, 870], [-25.3, 477.6, 1051.2, 491.4, 1050.7, 907.4, -48.1, 870.4], [-13.6, 481, 1055.3, 494.4, 1054.8, 907.5, -36.1, 870.6], [-3.4, 484.4, 1058, 497.3, 1057.4, 907.5, -25.5, 870.8],
  [5.6, 487.6, 1059.5, 500.1, 1059, 907.4, -16.1, 870.9], [13.9, 490.5, 1060.3, 502.6, 1059.9, 907.2, -7.6, 870.9], [21.6, 493.2, 1060.6, 504.9, 1060.4, 906.7, 0.4, 870.8], [29, 495.7, 1060.8, 507, 1060.7, 906.1, 8.1, 870.5],
  [36.4, 497.8, 1061.1, 508.8, 1061.1, 905.4, 15.7, 870.1], [43.9, 499.8, 1061.6, 510.4, 1061.8, 904.4, 23.4, 869.6], [51.7, 501.5, 1062.6, 511.8, 1062.9, 903.4, 31.4, 869], [59.9, 503, 1064.1, 513.1, 1064.5, 902.2, 39.7, 868.3],
  [68.4, 504.4, 1066.2, 514.2, 1066.7, 901, 48.6, 867.4], [77.5, 505.7, 1068.8, 515.3, 1069.5, 899.7, 57.8, 866.5], [87, 506.9, 1072.1, 516.3, 1072.8, 898.4, 67.6, 865.5], [96.9, 508, 1076, 517.2, 1076.8, 897.1, 77.9, 864.4],
  [107.3, 509.2, 1080.4, 518.1, 1081.2, 895.8, 88.5, 863.2], [118, 510.3, 1085.3, 519, 1086, 894.6, 99.5, 862.1], [128.9, 511.5, 1090.4, 520, 1091.2, 893.4, 110.7, 860.9], [140, 512.6, 1095.9, 520.9, 1096.6, 892.2, 122.1, 859.7],
  [151.2, 513.8, 1101.4, 521.8, 1102.1, 891, 133.5, 858.5], [162.3, 515, 1106.9, 522.8, 1107.6, 889.9, 144.7, 857.3], [173.3, 516.2, 1112.3, 523.7, 1113, 888.8, 155.8, 856.2], [184, 517.3, 1117.5, 524.7, 1118.1, 887.7, 166.5, 855.1],
  [194.4, 518.5, 1122.3, 525.6, 1123, 886.6, 176.8, 854], [204.4, 519.5, 1126.7, 526.5, 1127.5, 885.5, 186.6, 852.9], [214, 520.5, 1130.7, 527.3, 1131.5, 884.3, 195.8, 851.9], [223.1, 521.4, 1134.1, 528, 1135, 883, 204.4, 850.8],
  [231.6, 522.2, 1137, 528.6, 1138, 881.6, 212.4, 849.8], [239.7, 522.8, 1139.3, 529.1, 1140.5, 880.1, 219.7, 848.7], [247.2, 523.2, 1141.1, 529.5, 1142.6, 878.5, 226.5, 847.6], [254.3, 523.5, 1142.5, 529.8, 1144.1, 876.8, 232.7, 846.4],
  [260.9, 523.6, 1143.5, 529.9, 1145.3, 874.9, 238.5, 845.1], [267.3, 523.5, 1144.2, 529.9, 1146.2, 872.9, 244, 843.7], [273.5, 523.2, 1144.8, 529.7, 1147, 870.7, 249.3, 842.1], [279.6, 522.7, 1145.4, 529.4, 1147.8, 868.5, 254.5, 840.3],
  [285.7, 522.1, 1146.1, 528.9, 1148.6, 866.1, 259.9, 838.2], [291.9, 521.3, 1147.1, 528.3, 1149.8, 863.6, 265.5, 836], [298.5, 520.4, 1148.5, 527.6, 1151.3, 861.1, 271.4, 833.4], [305.4, 519.3, 1150.5, 526.8, 1153.4, 858.4, 277.9, 830.6],
  [312.9, 518.2, 1153.1, 525.8, 1156.1, 855.8, 284.9, 827.6], [320.9, 517, 1156.5, 524.7, 1159.6, 853.2, 292.6, 824.2], [329.4, 515.7, 1160.5, 523.4, 1163.8, 850.5, 300.8, 820.6], [338.4, 514.3, 1165.2, 522, 1168.8, 847.9, 309.4, 816.9],
  [347.8, 512.9, 1170.4, 520.4, 1174.4, 845.3, 318.1, 813.1], [357.4, 511.3, 1175.7, 518.6, 1180.5, 842.7, 326.6, 809.3], [366.8, 509.6, 1180.8, 516.4, 1186.7, 840, 334.2, 805.6], [375.7, 508.1, 1185.3, 514.7, 1191.8, 837.4, 342, 801.9],
  [384.7, 506.5, 1189.8, 513, 1196.9, 834.7, 349.7, 798.3], [393.6, 504.9, 1194.3, 511.4, 1202.1, 832.1, 357.5, 794.6], [402.6, 503.3, 1198.7, 509.7, 1207.2, 829.4, 365.2, 791], [411.5, 501.8, 1203.2, 508, 1212.3, 826.8, 373, 787.3],
  [420.4, 500.2, 1207.7, 506.3, 1217.4, 824.1, 380.8, 783.6], [429.4, 498.6, 1212.1, 504.6, 1222.5, 821.5, 388.5, 780], [438.3, 497.1, 1216.6, 503, 1227.6, 818.8, 396.3, 776.3], [447.3, 495.5, 1221.1, 501.3, 1232.7, 816.1, 404, 772.6],
  [456.2, 493.9, 1225.6, 499.6, 1237.8, 813.5, 411.8, 769], [465.2, 492.3, 1230, 497.9, 1242.9, 810.8, 419.5, 765.3], [474.1, 490.8, 1234.5, 496.2, 1248, 808.2, 427.3, 761.7], [483.1, 489.2, 1239, 494.6, 1253.2, 805.5, 435, 758],
  [492, 487.6, 1243.4, 492.9, 1258.3, 802.9, 442.8, 754.3], [500.9, 486, 1247.9, 491.2, 1263.4, 800.2, 450.5, 750.7], [509.9, 484.5, 1252.4, 489.5, 1268.5, 797.5, 458.3, 747], [518.8, 482.9, 1256.9, 487.8, 1273.6, 794.9, 466, 743.3],
  [527.8, 481.3, 1261.3, 486.2, 1278.7, 792.2, 473.8, 739.7],
] as const).map((g) => [[g[0], g[1]], [g[2], g[3]], [g[4], g[5]], [g[6], g[7]]] as BonGoc);
const TUONG_RONG = 1072; const TUONG_CAO = 400;
/** Mặt tường ở khung lẻ k. */
export const tuongLuc = (k: number): BonGoc => {
  const i = Math.min(TUONG.length - 1, Math.max(0, Math.floor(k))); const j = Math.min(TUONG.length - 1, i + 1); const t = kep(k - i);
  return TUONG[i].map(([x, y], q) => [x + (TUONG[j][q][0] - x) * t, y + (TUONG[j][q][1] - y) * t]) as unknown as BonGoc;
};
/** Nhoè ngang của cú máy vụt tới, sigma px. */
const NHOE_VUT = [24, 12, 7, 5, 3.5, 2.4, 1.4, 0.7, 0];
/** Vương miện trung tính hai lớp chóp (trước, sau) có bi tròn, vẽ trong khung 100 x 72, đã nghiêng sẵn. */
const VuongMien: React.FC<{ mau: string }> = ({ mau }) => (
  <g fill={mau}><path d="M3 24.8L11.7 47Q12 56 14.8 65Q17 70 21 71Q36 74 50 72.8Q66 71 78.4 66L103 57L100 32.8L97 6.5L94.5 3L89 20Q86.6 25.6 83.5 25.9Q80.5 25.6 77.5 21L69.6 5.8L66.5 14.4L62 23Q58 29.2 54 29.2Q50.7 29 48 26L37.2 12.5L32.9 31.7L25.9 22.6L24.6 36L10.3 19.8L11.7 39Z" stroke={mau} strokeWidth="1.4" strokeLinejoin="round" />{[[3, 24.8], [10.3, 19.8], [25.9, 22.6], [37.2, 12.5], [69.6, 5.8], [66.5, 14.4], [94.5, 3], [97, 6.5]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={2.9} ry={3} />)}</g>
);

export type TheGioiNeonProps = { /** các đoạn khung [từ, đến) nháy về cảnh thật, tính từ bd */ that?: ReadonlyArray<readonly [number, number]>;
  /** các đoạn khung [từ, đến) cảnh thật chỉ nhuộm vàng ô liu, chưa thành nét neon (hai nhịp đầu của gốc) */ oliu?: ReadonlyArray<readonly [number, number]>;
  /** lớp nền thật (Img, Video), tràn khung */ nen: React.ReactNode;
  /** lớp người đã tách, cùng khung với nền; component tự đặt, đừng vẽ lại ở ngoài */ nguoi?: React.ReactNode;
  /** một từ khổng lồ sau người, tự viết hoa */ chu: string;
  /** hộp chữ HOA của từ khổng lồ ở khung 11 (chưa tính dấu, dấu thò lên trên); chữ ép vừa khít hộp rồi đi theo mặt tường */ hopChu: HopChu;
  /** bốn góc mặt tường (một bộ hoặc mỗi khung một bộ); bỏ trống thì đi theo đường máy của gốc (`tuongLuc`), nền phải đi cùng đường đó */ dan?: BonGoc | readonly BonGoc[];
  /** vương miện đội lên ký tự thứ mấy (nên không dấu); bỏ trống = không vẽ */ mien?: number;
  /** phụ đề: thường · _serif nghiêng_ · dòng dưới *từ vàng* */ phuDe?: { cau: string; hop: HopChu; /** khung vào, tính từ bd */ tre?: number };
  /** thay phụ đề trong một khung rồi gạch đỏ ngang *từ vàng* */ doi?: { cau: string; /** khung đổi, tính từ bd */ luc: number; gach?: boolean };
  /** cụm chốt: phụ đề cũ cắt cứng, cụm này đã vào dở. Dòng nhỏ | dòng to với *từ vàng nghiêng* */ chot?: { cau: string; /** tính từ bd */ luc: number };
  mau?: string; bd: number; kt: number;
  /** khung ô vuông bắt đầu bung, tính từ bd */ tra?: number; /** điểm bung, px: chân người */ tamTra?: readonly [number, number];
};
/** neon-world-pixel-return. Một lần mỗi video; nền có nhiều đường thẳng (cửa, gạch, cây) thì nét neon mới đẹp. */
export const TheGioiNeon: React.FC<TheGioiNeonProps> = ({ nen, nguoi, chu: chuTo, hopChu, dan, mien, phuDe, doi, chot, mau = "#FDFF2E", bd, kt, tra: luc = 32.8, tamTra = [500, 1560], that = [[3, 5], [8, 10]], oliu = [[0, 3], [5, 8]] }) => {
  const id = "tn" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const { width, height, fps } = useVideoConfig();
  const khung = useCurrentFrame();
  const k = useK(bd);
  const san = useFontSan();
  const s = chuTo.normalize("NFC").toLocaleUpperCase("vi");
  const { rong: hr, cao: hc } = hopChu;
  const do_ = useMemo(() => {
    if (!san) return null;
    const hoa = Math.max(...doChu("H", HEP7, 100).cot.tren);
    const co = (100 * hc) / hoa;
    return { co, d: doChu(s, HEP7, co).cot };
  }, [san, s, hc]);
  if (!do_) return <>{nen}{nguoi}</>;
  const g = k - luc; // khung từ lúc ô vuông bung
  const trong_ = (ds: ReadonlyArray<readonly [number, number]>) => ds.some(([a, b]) => k >= a && k < b);
  const cat = g > -3 ? vungConLai(width, height, g, tamTra) : undefined;
  const conNeon = k >= 0 && cat !== "" && !trong_(that);
  const nhuom = trong_(oliu);
  const { co, d } = do_;
  const cao = Math.max(...d.tren) + Math.max(0, ...d.duoi); const rong = d.tren.length;
  const ty = hr / rong; const thua = cao - hc; // phần dấu thò lên trên hộp chữ hoa
  const mat = dan ? gocLuc(dan, khung - bd) : tuongLuc(k);
  // hộp chữ trên mặt tường: gốc toạ độ của mảng ở (-14, 490) trên khung 11
  const bon: BonGoc = dan ? conMat(hr, hc, mat, [0, -thua, hr, cao]) : conMat(TUONG_RONG, TUONG_CAO, mat, [hopChu.x + 14, hopChu.y - 490 - thua, hr, cao]);
  const vut = dan ? 0 : tra(NHOE_VUT, k);
  const len = Math.max(...d.tren);
  const chuM: Mieng = { s, vai: HEP7, co, ton: { mau }, x: 0, y: 0, hang: 0, soTu: 1, vao: vaoRieng(() => ({})) };
  const kyTu = [...s]; const iMien = mien === undefined ? -1 : Math.min(kyTu.length - 1, Math.max(0, mien));
  const xMien = iMien < 0 ? 0 : doChu(kyTu.slice(0, iMien + 1).join(""), HEP7, co).rong - doChu(kyTu[iMien], HEP7, co).rong / 2;
  const veTo = (
    <>
      <VeLop m={chuM} s={YEN} bong={null} lop="ca" x={-d.x0} y={len} cuonY={0} duc={1} tam={[0, 0]} mat={maTran(rong, cao, bon)} />
      {iMien < 0 ? null : <div style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, transformOrigin: "0 0", transform: maTran(rong, cao, bon) }}><svg viewBox="0 0 100 72" preserveAspectRatio="none" style={{ position: "absolute", overflow: "visible", width: (0.875 * hc) / ty, height: 0.6 * hc, left: xMien - d.x0 - (0.45 * hc) / ty, top: len - 1.45 * hc }}><VuongMien mau={mau} /></svg></div>}
    </>
  );
  const day: React.CSSProperties = { position: "absolute", left: 0, top: 0, width, height };
  return (
    <>
      {nen}
      {conNeon ? (
        <div style={{ ...day, clipPath: cat ? `path("${cat}")` : undefined, overflow: "hidden", background: nhuom ? undefined : "#0B0C01" }}>
          <svg width="0" height="0" style={{ position: "absolute" }}>
            <filter id={`${id}n`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
              {/* tách biên: hiệu của hai bản dời chéo nhau, nâng tương phản rồi nhuộm một màu */}
              <feColorMatrix type="saturate" values="0" /><feGaussianBlur stdDeviation="0.9" result="x" />
              <feOffset in="x" dx="1.2" dy="1.2" result="a1" /><feOffset in="x" dx="-1.2" dy="-1.2" result="a2" /><feBlend in="a1" in2="a2" mode="difference" result="a" />
              <feOffset in="x" dx="1.2" dy="-1.2" result="b1" /><feOffset in="x" dx="-1.2" dy="1.2" result="b2" /><feBlend in="b1" in2="b2" mode="difference" result="b" />
              <feBlend in="a" in2="b" mode="lighten" />
              <feColorMatrix type="matrix" values="3.3 0 0 0 -0.1  0 3.4 0 0 -0.1  0 0 0.4 0 -0.05  0 0 0 0 1" result="vien" />
              <feGaussianBlur stdDeviation="10" result="q" /><feBlend in="vien" in2="q" mode="screen" />
            </filter>
            <filter id={`${id}v`} x="-10%" y="0" width="120%" height="100%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={`${vut.toFixed(2)} 0`} /></filter>
            <filter id={`${id}q`} x="-60%" y="-80%" width="220%" height="260%" colorInterpolationFilters="sRGB">
              {/* ba tầng quầng: xa rất rộng và mạnh, sát mép yếu, để mép chữ vẫn tách khỏi quầng như gốc (V 0,60 · 0,53 · 0,46 ở 8, 30, 60 px) */}
              <feGaussianBlur in="SourceGraphic" stdDeviation="135" /><feComponentTransfer result="a"><feFuncA type="linear" slope="1.85" /></feComponentTransfer>
              <feGaussianBlur in="SourceGraphic" stdDeviation="58" /><feComponentTransfer result="b"><feFuncA type="linear" slope="0.78" /></feComponentTransfer>
              <feGaussianBlur in="SourceGraphic" stdDeviation="13" /><feComponentTransfer result="c"><feFuncA type="linear" slope="0.24" /></feComponentTransfer>
              <feMerge><feMergeNode in="a" /><feMergeNode in="b" /><feMergeNode in="c" /></feMerge>
              <feColorMatrix type="matrix" values="0.92 0 0 0 0  0 0.98 0 0 0  0 0 0.08 0 0  0 0 0 1 0" />
            </filter>
          </svg>
          {nhuom ? <><div style={{ ...day, filter: "grayscale(.85)" }}>{nen}</div><div style={{ ...day, background: "#8E8947", mixBlendMode: "multiply" }} /></> : <>
          <div style={{ ...day, filter: `url(#${id}n)`, transform: "scale(1.014)" /* đẩy đường viền giả ở mép khung ra ngoài */ }}>{nen}</div>
          <div style={{ ...day, background: "repeating-linear-gradient(0deg,rgba(220,235,20,.13) 0 1px,transparent 1px 15px),repeating-linear-gradient(90deg,rgba(220,235,20,.13) 0 1px,transparent 1px 15px)", maskImage: "radial-gradient(closest-side at 30% 45%,#000,transparent),radial-gradient(closest-side at 78% 30%,#000,transparent)" }} />
          <div style={{ ...day, background: "linear-gradient(180deg,rgba(26,28,0,.5),rgba(40,44,0,.3) 45%,rgba(0,0,0,0) 80%)", mixBlendMode: "screen" }} />
          </>}
          <div style={{ ...day, filter: `url(#${id}q)`, mixBlendMode: "screen", opacity: nhuom ? 0.3 : 1 }}>{veTo}</div>
          <div style={{ ...day, filter: vut > 0.2 ? `url(#${id}v)` : undefined }}>{veTo}</div>
          {nguoi ? <div style={{ ...day, filter: `drop-shadow(0 0 2px #FFFFA0) drop-shadow(0 0 3px ${mau}) drop-shadow(0 0 ${nhuom ? 7 + vut / 2 : 8}px ${mau})${nhuom ? ` drop-shadow(0 0 ${3 + vut / 3}px ${mau})` : ""}` }}>{nguoi}</div> : null}
        </div>
      ) : null}
      {nguoi}
      {phuDe && k >= 0 ? <PhuDeNeon phuDe={phuDe} doi={doi} chot={chot} bd={bd} kt={kt} fps={fps} /> : null}
    </>
  );
};

const KIEU_PD = "neon-world-pixel-return";
/** Đầu gạch đỏ theo khung, phần đường đã đi: vọt nhanh dần rồi dừng cứng. */
const GACH = [0, 0.022, 0.085, 0.184, 0.309, 0.463, 0.632, 0.8125, 1];
/** Bốn khung cuối trước cú cắt, cả cụm giãn NGANG quanh trục giữa. */
const GIAN_CUOI = [1, 1.007, 1.015, 1.03, 1.049];
/** Mọi phiên bản phụ đề cùng một cỡ, cùng trục giữa, cùng chân dòng đầu: đổi chữ mà dòng trên đứng yên. */
const PhuDeNeon: React.FC<{ phuDe: NonNullable<TheGioiNeonProps["phuDe"]>; doi: TheGioiNeonProps["doi"]; chot: TheGioiNeonProps["chot"]; bd: number; kt: number; fps: number }> = ({ phuDe, doi, chot, bd, kt, fps }) => {
  const khung = useCurrentFrame();
  const san = useFontSan();
  const { hop } = phuDe;
  const [cauDoi, cauChot] = [doi?.cau, chot?.cau];
  const xep = useMemo(() => {
    if (!san) return null;
    const ds = [[KIEU_PD, phuDe.cau], [KIEU_PD, cauDoi], [`${KIEU_PD}-chot`, cauChot]].map(([kieu, c]) => (c ? { kieu: kieu as string, cau: c, khoi: xepKhoi(kieu as string, c, hop.rong, hop.cao, { nen: "toi", luiDuoi: 0 }).khoi } : null));
    const kk = Math.min(1, ...ds.flatMap((d) => (d ? [d.khoi.k] : [])));
    return ds.map((d) => d && { ...d, t: kk / d.khoi.k, r: d.khoi.rong * (kk / d.khoi.k), c: d.khoi.cao * (kk / d.khoi.k) });
  }, [san, phuDe.cau, cauDoi, cauChot, hop.rong, hop.cao]);
  if (!xep || khung >= kt) return null;
  const k = ((khung - bd) * 30) / fps;
  const lucDoi = doi?.luc ?? Infinity; const lucChot = chot?.luc ?? Infinity;
  const i = k >= lucChot ? 2 : k >= lucDoi ? 1 : 0;
  const x = xep[i]; const goc = xep[0];
  if (!x || !goc) return null;
  const { r, c, khoi, t } = x;
  const giua = hop.x + (hop.can === "giua" ? hop.rong / 2 : hop.can === "phai" ? hop.rong - goc.r / 2 : goc.r / 2);
  const gx = giua - r / 2;
  const gy = hop.y + goc.khoi.mieng[0].y * goc.t - khoi.mieng[0].y * t;
  const vao = i === 2 ? bd + (lucChot * fps) / 30 : i === 1 ? bd - 200 : bd + ((phuDe.tre ?? 18) * fps) / 30;
  const vang = khoi.mieng.filter((m) => typeof m.ton === "object" && "mau" in m.ton && m.ton.mau === VANG_PHU_DE);
  const g = i === 1 && doi?.gach !== false ? tra(GACH, k - lucDoi) : 0;
  const ve = () => {
    const [a, b] = [vang[0], vang[vang.length - 1]];
    const x0 = gx + a.x * t - 26 * t; const x1 = gx + (b.x + doChu(b.s, b.vai, b.co).rong) * t + 60 * t;
    const y0 = gy + (a.y - 0.12 * a.co) * t; const doc_ = Math.tan((5.42 * Math.PI) / 180);
    const x2 = x0 + (x1 - x0) * g;
    return <svg width="1" height="1" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: "drop-shadow(0 4px 5px rgba(0,0,0,.4))" }}><line x1={x0} y1={y0} x2={x2} y2={y0 - (x2 - x0) * doc_} stroke="#FC0000" strokeWidth={16 * t * khoi.k} /></svg>;
  };
  const gian = i === 1 ? tra(GIAN_CUOI, k - (lucChot - 5)) : 1;
  return <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", transformOrigin: `${giua}px 0`, transform: gian > 1 ? `scaleX(${gian.toFixed(4)})` : undefined }}><ChuMo kieu={x.kieu} cau={x.cau} hop={{ x: gx, y: gy, rong: r + 0.01, cao: c + 0.01 }} bd={vao} kt={kt} />{g > 0 && vang.length ? ve() : null}</div>;
};
