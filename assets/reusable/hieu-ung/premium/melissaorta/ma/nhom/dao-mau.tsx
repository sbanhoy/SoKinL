// dao-mau.tsx: nhóm chữ ĐẢO MÀU NỀN (difference). Số đo: ../../kieu/difference-*.md, light-switch-alternate-lines.md; ảnh gốc soi lại từng khung.
// Mọi kiểu ở đây sống nhờ nền: từ chữ tới nền không thẻ cha nào có transform, opacity < 1, filter, mask, will-change, isolation.
import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChuMo, type ChuMoProps, type HopChu, xepKhoi } from "../ChuMo";
import { type RaRieng, type Vao, VAO, noiBang, quangVao } from "../dong";
import { chuTay, co_, loi, noRong, tron } from "../do-nghe";
import { type Cum, tuTrong } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import { type TenVai, VAI, type Vai, useFontSan } from "../phong";
import { type HangXep, type Mieng, type Nhom, beNgangNhom, chu, doc, doi, gop, ngang } from "../xep";

/* ---------- vai chữ thêm (phong.ts chưa có) ---------- */
const VAI_THEM = {
  daoNghieng5: { ho: "MoInterTight", net: 500, nghieng: true, gian: -0.04 },
  daoNghieng6: { ho: "MoInterTight", net: 600, nghieng: true, gian: -0.045 },
  daoGrot6: { ho: "MoInterTight", net: 600, gian: -0.03 },
  daoSerifDung: { ho: "MoNewsreader", net: 500, gian: -0.07 }, // 042: nét đều kiểu Times, Playfair tương phản quá gắt
  daoThua: { ho: "MoInterTight", net: 600, gian: 0.045 }, // «everyday» 097: chỗ duy nhất trong họ này để thưa
  daoSat: { ho: "MoInterTight", net: 580, gian: -0.07 }, // «Whether Your» 043: siết tới khi t, h, e chạm nhau
  daoHoa: { ho: "MoStix", net: 520, nghieng: true, gian: -0.02 }, // RADAR 108: nét ngang dày, không mảnh như Noto Display
  daoNghieng4: { ho: "MoInterTight", net: 400, nghieng: true, gian: 0 }, // «everyone's» 108
  daoTay: { ho: "MoLuxurious", net: 400, gian: -0.01, gianTu: 0.06 }, // «Price» 042
  daoSerif6: { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.02 },
  daoSerifManh: { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.068 },
} as const satisfies Record<string, Vai>;
Object.assign(VAI, VAI_THEM);
const vai = (t: keyof typeof VAI_THEM) => t as unknown as TenVai;

/* ---------- mảnh ghép ---------- */
const TRANG = { dao: "#ffffff" };
/** Gốc đứng trước tường trắng nên chữ đảo gần đen (độ sáng 28); tường xám vừa cần nâng nền mới ra được. */
const DAM = 0.6;
const bang = (b: readonly number[], huong: Vao["huong"], mo: number, nhoe: number): Vao => ({ D: b[0], r: 0.7, bang: b, huong, mo, nhoe });
/** Câu không đánh dấu *từ khoá* thì dòng cuối (dòng thường gần cuối nhất) thành từ khoá. */
export const canKhoa = (cau: Cum[][]): Cum[][] => {
  if (cau.some((d) => co_(d, "khoa"))) return cau;
  const i = Math.max(...cau.map((d, j) => (co_(d, "thuong") ? j : -1)));
  const dich = i < 0 ? cau.length - 1 : i;
  return cau.map((d, j) => (j === dich ? d.map((c): Cum => (c.loai === "thuong" || i < 0 ? { ...c, loai: "khoa" } : c)) : d));
};
/** Từ nhỏ không được bé quá khi khối co lại cho vừa hộp hẹp. */
const coNho = (goc: number, rongLon: number, cao = 0) => Math.max(goc, 0.052 * rongLon, 0.064 * cao);
const tungTu = (s: string, v: TenVai, co: number, vao: Vao, them: Partial<Mieng> = {}) => ngang(tuTrong(s).map((t) => chu(t, v, co, vao, them)), 0.24 * co);
/** Các nấc dời ngang trong bề rộng của từ to, để từ nhỏ chui vào chỗ không vướng đuôi g, y, dấu nặng. */
const nac = (tu: number, den: number, n = 8) => (den <= tu ? [tu] : Array.from({ length: n + 1 }, (_, i) => tu + ((den - tu) * i) / n));
/** Dòng nhỏ đứng cạnh một dòng nhỏ khác: xếp thẳng hàng, không dời ngang, kẻo hai dòng nằm so le rồi đọc ngược thứ tự. */
const nhoLien = (cau: Cum[][], i: number) => [cau[i - 1], cau[i + 1]].some((d) => d !== undefined && !co_(d, "khoa"));
const dongNho = (n: Nhom, cau: Cum[][], i: number, nho: number, lui: number, cacLui: number[]): HangXep => (nhoLien(cau, i) ? { n, khe: 9, buoc: 1.02 * nho, lui: Math.max(0, lui), cacLui: [] } : { n, khe: 9, buoc: 0.65 * nho, lui, nguong: 0, cacLui });
const mepRong = (cac: Nhom[]) => Math.max(1, ...cac.map(beNgangNhom));
/** Nháy tắt ngược khi ra: tắt, bật, tắt, bật rồi mất, mỗi nhịp một khung. */
const RA_NHAY: RaRieng = (g) => (g >= 4 ? null : { duc: Math.floor(g + 1e-6) % 2 });
const raMo = (dai: number, x = 0): RaRieng => (g) => (g >= dai ? null : { duc: 1 - g / dai, x: (x * g) / dai, nhoeX: x ? (4 * g) / dai : 0 });
const raBay = (cao: number, dai: number, mu: number, nhoe: number): RaRieng => (g) => (g >= dai ? null : { y: -cao * Math.pow(g / dai, mu), nhoeY: nhoe * (g / dai), duc: 1 - Math.pow(g / dai, 2.6) });

/* ---------- 1. difference-lockup-converge (111) ---------- */
const DUONG = [1, 0.8, 0.65, 0.43, 0.31, 0.23, 0.15, 0.08, 0.04, 0.015, 0]; // đo đỉnh chữ D từng khung
const hoiTu = (D: number, huong: Vao["huong"], nhoe: number) => bang(DUONG.map((x) => x * D), huong, 9, nhoe);
const HOI = { khoa: hoiTu(152, "len", 0.45), tren: hoiTu(100, "phai", 0.9), canh: hoiTu(65, "phai", 1.2), duoi: hoiTu(140, "trai", 0.7) };
const BONG_HOI: Mieng["bong"] = [3, 4, 4, 0.5];
/** Gốc 111: nền tối và trung tính chữ sáng kịch trần, chỉ nền thật sáng mới sẫm về nâu vàng hoặc xanh dương. */
const RUC_VANG: Mieng["ruc"] = { nhan: 1.6, san: "#C9A02E" };
const RUC_NGOC: Mieng["ruc"] = { nhan: 1.6, san: "#4A7FB3" };
const lockup: KieuMo["dung"] = (tho) => {
  const cau = canKhoa(tho);
  const ve = (d: Cum[]) => (d.every((c) => c.loai === "mem")
    ? chu(loi(d), vai("daoSerifManh"), 178, HOI.tren, { ton: { dao: "#B0FFF5" }, lop: 9, bong: BONG_HOI, ruc: RUC_NGOC })
    : tron(d, (c) => {
      if (c.loai === "khoa") return chu(c.s, "grotDam", 200, HOI.khoa, { ton: { dao: "#FFFFB0" }, lop: 1, bong: BONG_HOI, ruc: RUC_VANG });
      // chữ cao, dấu trên thì không nâng: nâng là đâm vào chân từ khoá (anh Long 27/12: xen vào nhau nhưng không đè nhau)
      if (c.loai === "mem") return doi(chu(c.s, "castoro", 240, HOI.canh, { ton: { dao: "#F4FFFB" }, lop: 8, bong: BONG_HOI, ruc: RUC_NGOC }), 0, /^[aceghmnopqrsuvwxyzạẹọụịi]+$/.test(c.s) && !/i.$|h/.test(c.s) ? -50 : 0);
      return chu(c.s, vai("daoNghieng5"), 200, HOI.duoi, { ton: { dao: "#B0FFF5" }, lop: 2, bong: BONG_HOI, ruc: RUC_NGOC });
    }, 20));
  const cac = cau.map(ve);
  const thut = (i: number) => (cau[i][0].loai === "mem" ? 0 : co_(cau[i], "khoa") ? 76 : 96);
  return doc(cac.map((n, i): HangXep => {
    const memThuan = cau[i].every((c) => c.loai === "mem");
    if (!memThuan) return { n, khe: 6, lui: thut(i), nguong: 0, cacLui: [-40, -28, -16, 16, 28, 40, 52].map((x) => Math.max(0, thut(i) + x)) }; // dời ngang để đuôi y, g rơi vào khe, không đè nét
    const canh = cac[i + 1] ?? cac[i - 1];
    const phai = canh ? thut(i + 1 < cac.length ? i + 1 : i - 1) + beNgangNhom(canh) + 40 - beNgangNhom(n) : 0;
    return { n, khe: 20, buoc: 88, lui: Math.max(0, phai), nguong: 0, cacLui: [0, 20, 40, 60, 80, 100, 120, 140].map((x) => Math.max(0, phai - x)) }; // canh phải, thò ra ngoài từ to 40 px
  }));
};

/* ---------- 2. difference-pastel-keyword (097, 043, 108, 042) ---------- */
const PASTEL = { lam: "#9AAFF8", ket: "#CFFCF6", chanh: "#FBFEB8", kem: "#F0F3BE", luc: "#96FF9B" } as const;
const TU_PHAI: Vao = { D: 51, r: 0.7, mo: 8, huong: "trai", nhoe: 0.25 };
const LEN_CHAM: Vao = { D: 215, r: 0.8, mo: 8, huong: "len", nhoe: 0.04 };
const TO_RA = [307, 320, 337, 366, 405, 454, 478, 491, 504, 508, 515, 520, 523, 526, 528, 530, 531, 532, 533]; // bề rộng RADAR từng khung
const PHONG_TAI_CHO: Vao = { D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo: (k) => { const i = Math.min(TO_RA.length - 1, k); const a = Math.floor(i); return { co: (TO_RA[a] + ((TO_RA[a + 1] ?? 533) - TO_RA[a]) * (i - a)) / 533 }; } };
/** bật cứng, đủ sáng ngay khung đầu: để cú chớp một khung nào cũng rõ */
const VAO_CUNG: Vao = { ...VAO.hien, tuDo: () => ({}) };
type Pastel = { to: TenVai; /** cỡ từ to, mặc định CO_PASTEL */ coTo?: number; nho: TenVai; mau: readonly string[]; vao: Vao; hoa?: boolean; can: "trai" | "giua" | "phai"; chop?: boolean; /** cỡ từ nhỏ so với từ to */ tiLe: number; /** nền trắng gắt lật từ to ra tím, nâu: không cho tối hơn màu này */ san?: string };
const CO_PASTEL = 260;
const pastel = (p: Pastel): KieuMo["dung"] => (tho) => {
  const cau = canKhoa(tho).map((d) => (p.hoa ? d.map((c) => (c.loai === "khoa" ? { ...c, s: c.s.toLocaleUpperCase("vi") } : c)) : d));
  const thuTu = cau.map((d, i) => (co_(d, "khoa") ? cau.slice(0, i).filter((x) => co_(x, "khoa")).length : -1));
  const veTo = (c: Cum, i: number) => chu(c.s, p.to, p.coTo ?? CO_PASTEL, p.vao, { ton: { dao: p.mau[thuTu[i] % p.mau.length] }, lop: 9, chop: p.chop, ruc: p.san ? { nhan: 1, san: p.san } : undefined });
  const rongTo = mepRong(cau.flatMap((d, i) => (co_(d, "khoa") ? [ngang(d.filter((c) => c.loai === "khoa").map((c) => veTo(c, i)), 40)] : [])));
  const nho = coNho(p.tiLe * CO_PASTEL, rongTo, cau.length * CO_PASTEL * 0.9);
  const veNho = (c: Cum) => (c.loai === "mem" ? chu(chuTay(c.s), "allura", 2 * nho, TU_PHAI, { lop: 10 }) : tungTu(c.s, p.nho, nho, TU_PHAI, { lop: 10 }));
  return doc(cau.map((d, i): HangXep => {
    const n = tron(d, (c) => (c.loai === "khoa" ? veTo(c, i) : veNho(c)), 0.24 * nho);
    if (co_(d, "khoa")) return { n, khe: 10, de: 8, lui: 0, cacLui: [] };
    const du = rongTo - beNgangNhom(n);
    const [a, b] = p.can === "giua" ? [du / 2 - 60, du / 2 + 60] : [12, Math.max(12, du - 12)];
    const dau = p.can === "giua" ? du / 2 : p.can === "phai" && i < thuTu.indexOf(0) ? du : 12;
    return dongNho(n, cau, i, nho, dau, nac(a, b));
  }));
};
const nhipPastel = (tre: number): KieuMo["nhip"] => (_i, m, j) => (m.lop === 9 ? m.hang * 4 : m.hang === 0 ? j * 2 : tre + m.hang + j * 2);
const BONG_NHO: KieuMo["bong"] = [2, 3, 3, 0.38];

/** 042: hai từ serif đứng so le, từ nhỏ cắm vào khe: đứng trước từ to thì ngang đỉnh nó, _viết tay_ chui xuống dưới bên phải. */
const NHAY_VAO: Vao = VAO.hien;
const TRUOT_TO: Vao = bang([54, 37, 25, 20, 17, 12, 5, 3, 0], "trai", 12, 0.5);
const bacSerif: KieuMo["dung"] = (tho) => {
  const cau = canKhoa(tho);
  const co = 250;
  const laTo = (d: Cum[]) => co_(d, "khoa");
  const ruotTo = (d: Cum[], j: number) => ngang(d.filter((c) => c.loai === "khoa").map((c) => chu(c.s, vai("daoSerifDung"), co, TRUOT_TO, { ton: { dao: j % 2 ? PASTEL.kem : "#ffffff" }, lop: 5, dam: j % 2 ? undefined : DAM })), 50);
  const thuTu = cau.map((d, i) => (laTo(d) ? cau.slice(0, i).filter(laTo).length : -1));
  const rongTo = mepRong(cau.flatMap((d, i) => (laTo(d) ? [ruotTo(d, thuTu[i])] : [])));
  const nho = coNho(74, rongTo, cau.length * co * 0.9);
  return doc(cau.map((d, i): HangXep => {
    if (laTo(d)) {
      const dau = d.findIndex((c) => c.loai === "khoa");
      const ben = (cs: Cum[]) => cs.map((c) => doi(chu(c.s, vai("daoNghieng6"), 1.2 * nho, TU_PHAI, { lop: 9 }), 0, -(0.71 * co - 0.73 * 1.2 * nho)));
      const trai = ben(d.slice(0, dau));
      const n = ngang([...trai, ruotTo(d, thuTu[i]), ...ben(d.slice(dau).filter((c) => c.loai !== "khoa"))], 14);
      return { n, khe: 10, de: (thuTu[i] > 0 ? 0.12 : 0.03) * co, cat: thuTu[i] > 0 ? 4 : undefined, buoc: thuTu[i] > 0 ? 0.72 * co : undefined, lui: (thuTu[i] % 2 ? 44 : 0) - (trai.length ? mepRong([ngang(trai, 14)]) + 14 : 0) };
    }
    const mem = co_(d, "mem");
    const n = mem ? chu(chuTay(loi(d)), vai("daoTay"), 2.5 * nho, NHAY_VAO, { lop: 9, chop: true }) : chu(loi(d), vai("daoGrot6"), nho, TU_PHAI, { lop: 9 });
    const du = rongTo - beNgangNhom(n);
    return dongNho(n, cau, i, nho, du, nac(du * 0.45, du + 50, 6));
  }));
};

/* ---------- 3. difference-type-behind-head (121, 046) ---------- */
const DAP = [37, 28, 20, 14, 9, 6, 3, 1, 0];
/** 121 đo lại 27/12: rơi nhẹ, đồng thời đưa từ phải sang, lố trái 12 px rồi về; cỡ 1,045 về 1. */
const DUA_NGANG = [28, 24, 16, 9, 2, -4.5, -9.5, -12, -12.5, -11.5, -9.5, -7, -4, -1.5, 0] as const;
const CO_NGANG = [1.045, 1.043, 1.038, 1.034, 1.03, 1.026, 1.021, 1.017, 1.014, 1.01, 1.007, 1.004, 1.002, 1, 1] as const;
const noi = (b: readonly number[], k: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(k))); const s = b[Math.min(b.length - 1, i + 1)]; return b[i] + (s - b[i]) * Math.min(1, Math.max(0, k - i)); };
const ROI_NHE: Vao = { ...bang(DAP, "xuong", 6, 0), tuDo: (k) => ({ x: noi(DUA_NGANG, k), y: -noi([27, 25, 22, 16, 10, 6, 4, 2.5, 2.5, 2.5, 2, 1, 0], k), co: noi(CO_NGANG, k), duc: Math.min(1, 0.2 + (0.8 * k) / 5) }) };
/** Nhoè chỉ lúc bật lên; tới đỉnh lần đầu là nét hẳn, quãng rơi về và nảy lại không nhoè (046, khung +433). */
const NAY_LEN = bang([220, 150, 85, 30, -10, -35, -45, -40, -25, -6, 12, 21, 23, 19, 12, 6, 2, 0], "len", 3, 0.42);
const NAY: Vao = { ...NAY_LEN, tuDo: (k) => { const y = quangVao(NAY_LEN, k); return { y, duc: Math.min(1, 0.2 + (0.8 * k) / NAY_LEN.mo), nhoeY: k < 5 ? Math.min(20, Math.abs(y - quangVao(NAY_LEN, k + 1)) * NAY_LEN.nhoe) : 0 }; } };
const motTuKhongLo = (vaiTo: TenVai, vaiPhu: TenVai, co: number, vao: Vao): KieuMo["dung"] => (tho) => {
  const cau = canKhoa(tho);
  const to = (d: Cum[]) => chu(loi(d), vaiTo, co, vao, { ton: TRANG, lop: 9, dam: DAM });
  const rong = mepRong(cau.filter((d) => co_(d, "khoa")).map(to));
  const nho = coNho(0.3 * co, rong, cau.length * co * 0.9);
  return doc(cau.map((d, i): HangXep => {
    if (co_(d, "khoa")) return { n: to(d), khe: 14, de: 6 };
    const n = chu(loi(d), vaiPhu, nho, vao, { ton: TRANG, lop: 5 });
    const du = rong - beNgangNhom(n);
    return dongNho(n, cau, i, nho, du, nac(Math.min(du, 0.4 * rong), du)); // như «The» đứng cao bên phải
  }));
};

/* ---------- 4. difference-white-behind-head (020, 120, 034) ---------- */
const TAY_BANG = bang([132, 53, 38, 25, 18, 14, 10, 7.5, 5, 4, 3, 2, 1, 0], "len", 1, 0.1);
/** 020 đo lại 27/12: 8 khung trước lúc mất thì chớp hai cái, đứng lại 4 khung rồi tắt hẳn. Dùng với raLech -8. */
const RA_CHOP_TRUOC: RaRieng = (g, hang = 0) => (g >= 8 ? null : { duc: g < 4 - 1e-6 && Math.floor(g + 1e-6) % 2 === hang % 2 ? 0 : 1 }); // dòng trên tắt trước, dòng dưới tắt khung kế
/** 020, 120: chữ đặc ngay khung đầu, không có mức mờ giữa. */
const TAY_NHAY: Vao = { ...TAY_BANG, tuDo: (k) => ({ y: quangVao(TAY_BANG, k) }) }; // 120: trượt thẳng, không chếch (đo lại 27/12: hai đầu lệch nhau không quá 1 px)
const HIEN_DAC: Vao = { ...VAO.hien, tuDo: () => ({}) };
const TRUOT_EM: Vao = bang([160, 128, 99, 72, 54, 40, 31, 22, 16, 10, 6, 4, 2, 1, 0], "len", 8, 0.3);
const trangSauDau = (em: boolean): KieuMo["dung"] => (cau) => {
  const co = 250;
  const to = (d: Cum[]) => tron(d, (c) => chu(c.s, em ? "popDam7" : c.loai === "khoa" ? "grotNghieng" : "grotDam", co, em ? TRUOT_EM : HIEN_DAC, { ton: TRANG, lop: 1, dam: DAM, chop: em ? false : c.loai === "khoa" ? [2, 4] : true, bong: em ? undefined : [2, 4, 5, 0.2] }), 0.22 * co);
  const laMem = (d: Cum[]) => d.every((c) => c.loai === "mem");
  const rong = mepRong(cau.filter((d) => !laMem(d)).map(to));
  return doc(cau.map((d, i): HangXep => {
    const sauTay = i > 0 && laMem(cau[i - 1]);
    if (laMem(d)) {
      const { n, co: c } = noRong((x) => chu(chuTay(loi(d)), "greatVibes", x, em ? TRUOT_EM : TAY_NHAY, { ton: em ? "trang" : { day: "#FCFF47", sang: "#FAFF2A", quang: "rgba(255,255,84,.36)" }, lop: 9, vien: em ? 1.5 : 0.8, bong: em ? [2, 3, 4, 0.35] : [0, 1, 2.6, 0.5] }), rong * (em ? 0.66 : 1.2), 190, 300);
      return { n, khe: 8, de: (em ? 0.16 : 0.28) * c, cat: 6, buoc: (em ? 0.42 : 0.27) * c, lui: em ? -40 : (rong - beNgangNhom(n)) / 2 };
    }
    const n = to(d);
    return { n, khe: 12, de: sauTay ? (em ? 0.3 : 0.12) * co : -14, cat: sauTay ? 8 : undefined, buoc: (sauTay ? (em ? 0.58 : 0.5) : em ? 0.7 : 0.775) * co, lui: em ? 0 : (rong - beNgangNhom(n)) / 2 };
  }));
};

/* ---------- 5. difference-blend-chest-stack (011) ---------- */
// đo lại 27/12 từ mép phải chữ ở từng khung 15-27 của gốc
const XA_MOT = [230, 199, 165, 136, 113, 94, 80, 67, 57, 47, 38, 31, 25, 18, 12, 7, 3, 0];
const XA_HAI = [409, 372, 330, 278, 227, 179, 116, 74, 43, 23, 8, 0];
const XA_BA = [250, 199, 159, 128, 97, 85, 65, 48, 37, 28, 23, 11, 0];
const NGUC = {
  mot: bang(XA_MOT, "phai", 6, 0.5),
  hai: bang(XA_HAI, "phai", 5, 0.42),
  ba: bang(XA_BA, "phai", 5, 0.5),
};
/** Bóng ma kéo sau chữ (anh Long chấm 27/12: «ảnh ảo mờ dài hơn»): bản sao trễ `tre` khung, nhoè ngang rất dài, tan khi chữ về chỗ. */
const boBang = (b: readonly number[], k: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(k))); return b[i] + ((b[i + 1] ?? 0) - b[i]) * (k - Math.floor(k)); };
const bongMa = (b: readonly number[], tre: number, dam: number): Vao => ({ D: 0, r: 0.5, mo: 1, huong: "phai", nhoe: 0, tuDo: (k) => {
  const x = k < tre ? b[0] + (tre - k) * (b[0] - b[1]) * 0.8 : boBang(b, k - tre); const v = Math.max(0, x - boBang(b, k));
  return { x: -x, nhoeX: 14 + 0.42 * v, duc: Math.min(1, 0.35 + k / 4) * dam * Math.min(1, v / 45) };
} });
const keoBong = (s: string, co: number, b: readonly number[]): Nhom[] => [[2, 0.62], [4, 0.42]].map(([t, d]) => chu(s, "popDam", co, bongMa(b, t, d), { ton: { mau: "#F2F2F2" }, lop: 0, soTu: 0, theoTruoc: true, bong: null }));
/** 65% trắng thường phủ lên 100% đảo màu: đè chữ trắng ra xám #A6A6A6, đè da ra xanh nhạt. */
const nuaDao = (s: string, co: number): Nhom => gop([
  chu(s, "popDam", co, NGUC.hai, { ton: TRANG, lop: 5 }),
  chu(s, "popDam", co, NGUC.hai, { ton: { mau: "rgba(255,255,255,.65)" }, lop: 6, soTu: 0, theoTruoc: true, bong: null }),
  ...keoBong(s, co, XA_HAI),
]);
const nguc: KieuMo["dung"] = (tho) => {
  const cau = canKhoa(tho);
  return doc(cau.map((d, i): HangXep => {
    const lui = [20, 0, 130, 90][i % 4];
    const cacLui = [0, 24, 48, 72, 96].map((x) => lui + x);
    if (co_(d, "khoa")) return { n: gop([chu(loi(d), "popDam", 134, NGUC.ba, { ton: TRANG, lop: 9 }), ...keoBong(loi(d), 134, XA_BA)]), khe: 3, de: 10, lui, nguong: 128, cacLui };
    if (i === 0) return { n: gop([chu(loi(d), "popDam", 104, NGUC.mot, { lop: 1 }), ...keoBong(loi(d), 104, XA_MOT)]), khe: 9, lui };
    return { n: nuaDao(loi(d), 172), khe: 3, de: 30, lui, nguong: 160, cacLui };
  }));
};

/* ---------- 6. difference-blend-over-scene (038) ---------- */
const TROI = [100, 88, 74, 63, 53, 45, 38, 31, 25, 20, 16, 12, 9, 6, 4, 2.5, 1, 0];
const TROI_LEN: Vao = bang(TROI, "len", 6, 0.5);
/** đo lại 27/12: từ to vào xong thì nháy xen khung (tắt 6, 8, 10; sáng 7, 9) rồi đứng ở chỗ yên, từ nhỏ đứng yên suốt */
const TROI_TAT: Vao = { ...TROI_LEN, tuDo: (k) => { const n = Math.floor(k + 1e-6); if (n === 6 || n === 8 || n === 10) return { duc: 0 }; if (n >= 6) return {}; const y = quangVao(TROI_LEN, k); return { y, duc: Math.min(1, 0.2 + (0.8 * k) / 6), nhoeY: Math.min(20, Math.abs(y - quangVao(TROI_LEN, k + 1)) * 0.5) }; } };
const quaCanh: KieuMo["dung"] = (tho) => doc(canKhoa(tho).map((d): HangXep => (co_(d, "khoa")
  ? { n: chu(loi(d), "popDam", 186, TROI_TAT, { ton: TRANG, lop: 9, dam: DAM, bong: [4, 4, 4, 0.35] }), khe: 9, de: 27 }
  : { n: chu(loi(d), "popDam7", 110, TROI_LEN, { lop: 1 }), khe: 9, de: 27, lui: 58 })));

/* ---------- 7. light-switch-alternate-lines (039) ---------- */
const TUONG = {
  mot: bang([221, 174, 146, 122, 103, 71, 56, 47, 40, 33, 26, 16, 12, 6, 0], "len", 9, 0.4),
  hai: { D: 130, r: 0.84, mo: 9, huong: "len", nhoe: 0.4 },
  ba: { D: 165, r: 0.8, mo: 7, huong: "len", nhoe: 0.35 },
} as const satisfies Record<string, Vao>;
const xenKe: KieuMo["dung"] = (cau) => {
  const coDau = cau.some((d) => co_(d, "khoa")); // có đánh dấu thì *từ khoá* là dòng lật màu
  const lat = (d: Cum[], i: number) => (coDau ? co_(d, "khoa") : cau.length < 3 ? i === cau.length - 1 : i % 4 === 0 || i % 4 === 3);
  const veDong = (d: Cum[], i: number) => (co: number): Nhom => {
    const s = loi(d);
    if (lat(d, i)) return chu(s, i === 0 ? "popDam" : "popDam7", co, i === 0 ? TUONG.mot : TUONG.ba, { ton: { dao: "#f2f2f2" }, lop: 1, dam: DAM, chop: i > 0 });
    if (co_(d, "mem") || (i === 1 && cau.length > 2)) return chu(s, "popManh", co, TUONG.hai, { lop: 5 });
    return ngang(tuTrong(s).map((t) => chu(t, "popDam7", co, TUONG.ba, { lop: 5 })), 0.2 * co);
  };
  const dich = Math.max(...cau.map((d, i) => beNgangNhom(veDong(d, i)(100))));
  return doc(cau.map((d, i): HangXep => {
    const { n } = noRong(veDong(d, i), dich, 100, 210); // ép mọi dòng gần cùng bề ngang bằng cỡ chữ
    const sangCum = cau.length > 3 && i === 2; // hở lớn giữa hai cụm
    return { n, khe: sangCum ? 62 : 5, de: sangCum || i === 0 ? undefined : i === 1 ? 18 : -8, lui: Math.max(0, 40 - i * 13) };
  }));
};

const GOC_PASTEL = { ra: raMo(4), raLech: () => 0, bong: BONG_NHO } as const;
export const KIEU: Record<string, KieuMo> = {
  "difference-lockup-converge": {
    nguon: "111 «your / Duplex / in Lehigh»; *từ khoá* từ dưới, _serif_ từ trái, dòng thường từ phải; nền làm tối 35%",
    dung: lockup, nhip: (_i, m) => m.hang + (m.lop === 1 ? 0 : m.lop === 9 ? 1 : m.lop === 8 ? 0 : 1.5), ra: raMo(6), raLech: (i, n) => (n - 1 - i) * 2, bong: [3, 4, 4, 0.5],
  },
  "difference-pastel-keyword": {
    nguon: "097 «Buyers / everyday», serif nghiêng xanh, sau đầu",
    dung: pastel({ to: vai("daoSerif6"), coTo: 294, nho: vai("daoThua"), mau: [PASTEL.lam, PASTEL.ket, PASTEL.chanh], vao: LEN_CHAM, can: "trai", chop: true, tiLe: 0.26 }), nhip: nhipPastel(13), chop: [1], ...GOC_PASTEL,
  },
  "difference-pastel-keyword-sans": {
    nguon: "043 «Whether Your / Buying», «Or Investing»: gọi hai lần, một sau đầu, một trước ngực",
    dung: pastel({ to: vai("daoNghieng6"), nho: vai("daoSat"), mau: [PASTEL.ket, PASTEL.chanh], vao: VAO_CUNG, can: "phai", chop: true, tiLe: 0.19 }), nhip: nhipPastel(2), chop: [1, 3, 5], ...GOC_PASTEL, ra: RA_NHAY,
  },
  "difference-pastel-keyword-chanh": {
    nguon: "043 cụm trước ngực, vàng chanh",
    dung: pastel({ to: vai("daoNghieng6"), nho: vai("daoNghieng5"), mau: [PASTEL.chanh, PASTEL.ket], vao: VAO_CUNG, can: "trai", chop: true, tiLe: 0.42 }), nhip: nhipPastel(2), chop: [1, 3], ...GOC_PASTEL, ra: RA_NHAY,
  },
  "difference-pastel-keyword-hoa": {
    nguon: "108 «is on / RADAR / everyone's», serif hoa lục phóng tại chỗ, trước người",
    dung: pastel({ to: vai("daoHoa"), nho: vai("daoNghieng4"), mau: [PASTEL.luc], san: "#11452D", vao: PHONG_TAI_CHO, hoa: true, can: "giua", tiLe: 0.42 }), nhip: (_i, m, j) => (m.lop === 9 ? 0 : 2 + m.hang + j * 2), ...GOC_PASTEL, ra: raMo(3, -20),
  },
  "difference-pastel-keyword-bac-serif": {
    gian: { daoGrot6: -0.07 }, // đo gốc 26/12: work/2026-12-24-chu-melissaorta/ma-89/gian-chu.tsv
    nguon: "042 «You'll be / Buying / At a Higher / Price», trước ngực",
    dung: bacSerif, nhip: (_i, m, j) => (m.chop ? m.hang * 5 + 4 : m.hang * 5 + (m.lop === 9 ? 0 : j ? 3 : 1)), chop: [1, 3], ra: raMo(6, -24), raLech: (i) => (i < 2 ? 0 : 2), bong: [1, 2, 3, 0.4],
  },
  "difference-type-behind-head": {
    nguon: "121 «wait»: một từ serif khổng lồ rơi nhẹ sau đầu, tắt cứng",
    dung: motTuKhongLo(vai("daoSerif6"), "castoro", 372, ROI_NHE), nhip: (_i, m) => (m.lop === 9 ? 0 : 6), ra: "cat", raLech: () => 0, bong: [0, 0, 0, 0],
  },
  "difference-type-behind-head-nay": {
    nguon: "046 «Press»: sans đậm nảy lò xo, đi cùng đĩa số <ChuDiaSo>",
    dung: motTuKhongLo("grotDam", vai("daoGrot6"), 250, NAY), nhip: (_i, m) => (m.lop === 9 ? 0 : 3), ra: "cat", raLech: () => 0, bong: [0, 0, 0, 0],
  },
  "difference-white-behind-head": {
    gian: { grotDam: -0.065, grotNghieng: -0.065 }, // đo gốc 26/12: work/2026-12-24-chu-melissaorta/ma-89/gian-chu.tsv
    nguon: "020 «Like / Actually» nháy; dòng _viết tay_ vàng vắt chân từ to là 120 «Easy / For you»",
    dung: trangSauDau(false), nhip: (_i, m) => m.hang * 10, chop: [1, 3], ra: RA_CHOP_TRUOC, raLech: () => -8, bong: [2, 4, 5, 0.2],
  },
  "difference-white-behind-head-tay": {
    gian: { grotDam: -0.065 },
    nguon: "120 «Easy / For you»: chớp một cái lúc vào, dòng viết tay trượt thẳng, đứng tới lúc cắt cảnh",
    dung: trangSauDau(false), nhip: (_i, m) => m.hang * 6, chop: [1], ra: "cat", raLech: () => 0, bong: [2, 4, 5, 0.2],
  },
  "script-sans-script-front": {
    nguon: "034 «major / Financial / decision»: viết tay, sans đậm, viết tay, đều trắng, trước người",
    dung: (cau) => { const ns = cau.map((d) => (co_(d, "mem") ? chu(chuTay(loi(d)), "greatVibes", 190, TRUOT_EM, { lop: 9, vien: 1.5 }) : chu(loi(d), "popDam7", 170, TRUOT_EM, { lop: 1 }))); const rong = Math.max(...ns.map(beNgangNhom)); return doc(ns.map((n, i): HangXep => ({ n, khe: 8, de: 40, cat: 6, buoc: 78, lui: i === 0 ? (rong - beNgangNhom(n)) * 0.85 : (rong - beNgangNhom(n)) / 2 }))); },
    nhip: (i) => i, ra: raBay(420, 13, 2.2, 14), raLech: () => 0, bong: [2, 4, 6, 0.35],
  },
  "difference-white-behind-head-em": {
    nguon: "034 «While being / Uncomfortable», trượt lên êm, viết tay trắng",
    dung: trangSauDau(true), nhip: (_i, m) => (m.lop === 9 ? 0 : 1), ra: raBay(262, 11, 1.9, 16), raLech: () => 0, bong: [2, 3, 4, 0.35],
  },
  "difference-blend-chest-stack": {
    nguon: "011 «¡Atención / Lehigh / Acres»: trắng thường, nửa đảo, đảo hẳn",
    dung: nguc, nhip: (_i, m) => (m.hang ? 7 : 0) /* đo lại 28/12: hai dòng dưới cùng vào ở khung 15 */, ra: raMo(2), raLech: () => 0, bong: [2, 3, 5, 0.16],
  },
  "difference-blend-over-scene": {
    gian: { popDam7: -0.07 }, // đo gốc 26/12: work/2026-12-24-chu-melissaorta/ma-89/gian-chu.tsv
    nguon: "038 «NOT / HERE»: từ to đảo màu đè chân từ nhỏ trắng, cắt lát theo khung cửa",
    dung: quaCanh, nhip: () => 2, ra: raBay(270, 18, 2.1, 9), raLech: (i, n) => (n - 1 - i) * 2, bong: [4, 4, 4, 0.35],
  },
  "light-switch-alternate-lines": {
    gian: { popDam7: -0.07 }, // đo gốc 26/12: work/2026-12-24-chu-melissaorta/ma-89/gian-chu.tsv
    nguon: "039 «Maybe / I left them / IN THE / BATHROOM»; dùng qua <BatDen> để có cú bật đèn",
    dung: xenKe, nhip: (_i, m, j) => (m.hang < 2 ? 0 : m.hang === 2 ? 14 + j * 2 : 14 + m.hang * 2), chop: [7, 9, 11], ra: raBay(200, 13, 2, 6), raLech: (i) => i * 0.8, bong: [3, 4, 4, 0.3],
  },
};
themKieu(KIEU);

/* ---------- component ---------- */
const DIA_CO = [0.21, 0.37, 0.65, 0.73, 0.815, 0.88, 0.92, 0.96, 0.99, 1];
const DIA_Y = noiBang([[0, 30], [2, 5], [4, -38], [7, -65], [9, -45], [11, -18], [13, 0]]);
const lucBang = (b: readonly number[], k: number) => { const i = Math.min(b.length - 1, Math.max(0, k)); const a = Math.floor(i); return b[a] + ((b[a + 1] ?? b[a]) - b[a]) * (i - a); };
/** 046: đĩa trắng chứa số bật ra từ sau từ to rồi nằm chườm lên đỉnh nó; từ to đảo màu nên chỗ đè đĩa hoá đen. `cau` chỉ nên một từ. */
export const ChuDiaSo: React.FC<Omit<ChuMoProps, "kieu" | "dan" | "dinhDau"> & { /** số hoặc ký hiệu ngắn trong đĩa */ so: string; /** đường kính, px */ dia?: number; mauDia?: string; mauSo?: string }> = ({ so, dia = 200, mauDia = "#ffffff", mauSo = "#000000", ...p }) => {
  const { fps } = useVideoConfig();
  const f = useCurrentFrame();
  const san = useFontSan();
  const { rong, cao } = p.hop;
  const kieu = "difference-type-behind-head-nay";
  const x = useMemo(() => (san ? xepKhoi(kieu, p.cau, rong, cao, { nen: p.nen ?? "sang", luiDuoi: 0 }) : null), [san, p.cau, p.nen, rong, cao]);
  if (!x) return null;
  if (so.length > 3) throw new Error(`ChuDiaSo: «${so}» quá dài cho đĩa, tối đa 3 ký tự`);
  const k = ((f - p.bd) * 30) / fps - 4.6;
  const hien = k >= 0 && (p.kt === undefined || f < p.kt);
  const dinh = p.hop.y + (p.hop.dung === "duoi" ? cao - x.khoi.cao : p.hop.dung === "giua" ? (cao - x.khoi.cao) / 2 : 0);
  const giua = p.hop.x + (p.hop.can === "giua" ? rong / 2 : p.hop.can === "phai" ? rong - x.khoi.rong / 2 : x.khoi.rong / 2) - 5;
  const d = dia * lucBang(DIA_CO, k);
  // chữ có dấu trên đầu (ấ, ẻ, ô): đĩa chỉ chạm đỉnh dấu, không chườm, kẻo nuốt mất dấu
  const coDauTren = /[\u0300-\u0303\u0306\u0309]/.test(p.cau.normalize("NFD"));
  const cy = dinh - dia / 2 + (coDauTren ? -0.03 : 0.24) * dia + lucBang(DIA_Y, k);
  return (
    <>
      {hien ? <div style={{ position: "absolute", left: giua - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: "50%", background: mauDia, boxShadow: "-3px 0 2px rgba(120,150,255,.75), 3px 0 2px rgba(255,240,90,.8), 0 0 16px rgba(255,255,255,.55)", display: "flex", alignItems: "center", justifyContent: "center", color: mauSo, font: `700 ${(0.6 * d) / Math.max(1, 0.62 * so.length)}px MoInterTight`, letterSpacing: "-0.03em" }}>{so}</div> : null}
      <ChuMo {...p} kieu={kieu} />
    </>
  );
};

export type BatDenProps = Omit<ChuMoProps, "kieu" | "hop"> & {
  /** bề ngang, cao hộp chữ; toạ độ x, y chỉ dùng khi không có `dan` */ hop: HopChu;
  /** cảnh nền (Img, Video), phủ kín khung */ nenCanh: React.ReactNode;
  /** lớp người đã tách, đứng trước chữ; cũng tối sáng theo đèn */ nguoi?: React.ReactNode;
  /** khung video đèn bật */ denLuc: number;
  /** độ sáng khi chưa bật, 0-1; 1 = cảnh đã tự đổi sáng thật, không cần giả */ toi?: number;
  /** clip-path vùng vốn đã sáng (khung cửa, ô kính): không bị làm tối */ sangSan?: string;
};
const PHU: React.CSSProperties = { position: "absolute", inset: 0 };
/** 039: phòng tối, chữ dán tường; đèn bật trong 2 khung thì các dòng đảo màu tự lật sẫm, dòng trắng giữ nguyên. */
export const BatDen: React.FC<BatDenProps> = ({ nenCanh, nguoi, denLuc, toi = 0.14, sangSan, ...chuP }) => {
  const { fps } = useVideoConfig();
  const g = ((useCurrentFrame() - denLuc) * 30) / fps;
  const sang = g < 0 ? toi : g < 1 ? toi + (1 - toi) * 0.72 : 1;
  const loc = sang < 1 ? `brightness(${sang.toFixed(3)}) saturate(${(0.7 + 0.3 * sang).toFixed(2)})` : undefined;
  return (
    <>
      <div style={{ ...PHU, filter: loc }}>{nenCanh}</div>
      {sangSan && loc ? <div style={{ ...PHU, clipPath: sangSan, filter: "brightness(.82)" }}>{nenCanh}</div> : null}
      <ChuMo {...chuP} kieu="light-switch-alternate-lines" nen="toi" />
      {nguoi ? <div style={{ ...PHU, filter: loc }}>{nguoi}</div> : null}
    </>
  );
};
