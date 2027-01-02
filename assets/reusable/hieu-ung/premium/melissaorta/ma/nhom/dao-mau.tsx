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
  daoThua: { ho: "MoKhoiDung", net: 600, gian: 0.0652 }, // «everyday» 097: chỗ duy nhất trong họ này để thưa; dò khớp từng điểm ảnh 01/01/2027
  daoTiro: { ho: "MoTiro", net: 400, nghieng: true, gian: -0.0191, ep: 0.99 }, // «Buyers» 097
  daoSat: { ho: "MoInterTight", net: 580, gian: -0.07 }, // «Whether Your» 043: siết tới khi t, h, e chạm nhau
  daoHoa: { ho: "MoStix", net: 520, nghieng: true, gian: -0.02 }, // RADAR 108: nét ngang dày, không mảnh như Noto Display
  daoNghieng4: { ho: "MoInterTight", net: 400, nghieng: true, gian: 0 }, // «everyone's» 108
  daoTay: { ho: "MoLuxurious", net: 400, gian: -0.01, gianTu: 0.06 }, // «Price» 042
  daoCastoro: { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.0177 }, // «wait» 121: dò khớp từng điểm ảnh 01/01/2027
  daoSo: { ho: "MoSoNguc", net: 900, gian: 0 }, // «19», «10» 011: số có mỏ xéo, đuôi 9 thẳng, lỗ tròn nhỏ; Poppins sai dáng (anh Long 29/12)
  nguc: { ho: "MoKhoiNguc", net: 900, gian: 0 }, ngucSit: { ho: "MoKhoiNguc", net: 900, gian: -0.03 }, ngucKhit: { ho: "MoKhoiNguc", net: 900, gian: -0.05 /* gốc hở 5-8 px giữa hai chữ cái; -0,08 khớp bề ngang nhưng nét dày làm dính chữ */ }, // 011, dò khớp từng chữ cái 02/01/2027
  canhTo: { ho: "MoPoppins", net: 700, gian: -0.091 }, canhNho: { ho: "MoPoppins", net: 700, gian: -0.0825 }, // «NOT / HERE» 038, dò khớp từng điểm ảnh 02/01/2027
  maiDam: { ho: "MoKhoiMai", net: 770, gian: -0.0703, ep: 0.897 }, maiXien: { ho: "MoKhoiMai", net: 500, nghieng: true, gian: -0.0359, ep: 0.919 }, maiSerif: { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.068, ep: 0.911 }, // «Duplex», «Lehigh», «your» «in» 111: dò khớp từng chữ cái 02/01/2027, cả khối bị ép ngang
  denTo: { ho: "MoPoppins", net: 800, gian: -0.0547 }, denManh: { ho: "MoPoppins", net: 300, gian: -0.0494, gianTu: 0.133 }, denVua: { ho: "MoPoppins", net: 700, gian: -0.0571 }, denChot: { ho: "MoPoppins", net: 700, gian: -0.057 }, // 039 «Maybe», «I left them», «IN THE», «BATHROOM»: khớp chung trên mặt tường 02/01/2027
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
/** Đo từng khung 29,97 hình/giây (02/01/2027, dong/36/v3/chay36.py), số cuối là lúc yên. Mỗi mảnh: quãng còn lại (px), nhoè theo hướng đi, độ rõ. */
type DuongHoi = { di: readonly number[]; nhoe: readonly number[]; ro: readonly number[]; /** phần màu đã theo nền (pha36.py) */ pha: readonly number[]; ngang?: readonly number[] };
const DI_MEM = { di: [147.5, 92.5, 56.9, 33.5, 17.6, 7.6, 2, 0.3, 0], nhoe: [19, 15.3, 8.6, 5.1, 3.2, 2, 1.3, 0.4, 0] };
const RO_MEM = [0.2, 0.47, 0.81, 0.95, 1], PHA_MEM = [0, 0, 0.06, 0.2, 0.35, 0.56, 0.76, 0.9, 0.95, 1];
const HOI_TU = {
  khoa: { di: [155.1, 118.2, 89.1, 66, 47.5, 33, 21.9, 13.2, 7.2, 3.5, 1.2, 0.2, 0], nhoe: [14, 10.4, 7.6, 5.9, 4.4, 2.9, 2.7, 1, 0.4, 0], ngang: [4, 2.6, 1.8, 1.7, 1.2, 0.6, 0.5, 0], ro: [0.45, 0.67, 0.76, 0.87, 0.92, 0.96, 0.97, 0.99, 1], pha: [0, 0.04, 0.18, 0.3, 0.42, 0.52, 0.69, 0.76, 0.83, 0.91, 1] },
  tren: { ...DI_MEM, ro: RO_MEM, pha: PHA_MEM },
  canh: { ...DI_MEM, ro: RO_MEM, pha: PHA_MEM },
  duoi: { di: [140, 81.1, 45.6, 23.5, 9.9, 2.6, 0.5, 0], nhoe: [23, 14.9, 9.1, 5.4, 3.3, 1.3, 0.5, 0], ro: [0.38, 0.83, 0.97, 1], pha: [0, 0.01, 0.1, 0.34, 0.62, 0.79, 0.87, 0.94, 1] },
} satisfies Record<string, DuongHoi>;
const vaoHoi = (d: DuongHoi, huong: "len" | "phai" | "trai"): Vao => ({ D: d.di[0], r: 0.7, mo: 9, huong, nhoe: 0, tuDo: (k) => {
  const [x, n] = [noi(d.di, k), noi(d.nhoe, k)];
  return { duc: noi(d.ro, k), phaMau: noi(d.pha, k), ...(huong === "len" ? { y: x, nhoeY: n, nhoeX: noi(d.ngang ?? [0], k) } : { x: huong === "phai" ? -x : x, nhoeX: n }) };
} });
const HOI = { khoa: vaoHoi(HOI_TU.khoa, "len"), tren: vaoHoi(HOI_TU.tren, "phai"), canh: vaoHoi(HOI_TU.canh, "phai"), duoi: vaoHoi(HOI_TU.duoi, "trai") };
const BONG_HOI: Mieng["bong"] = [3, 4, 4, 0.5];
/** Màu chữ theo độ sáng nền 0, 15, ... 255, đo 11 khung yên (mau36b.py, dung sai 2-9 mức). Gốc chỉ có nền tới 165, từ đó trở lên giữ nguyên mức cuối. */
const BANG_VANG: Mieng["bangMau"] = [[250, 250, 230], [250, 250, 226], [250, 250, 219], [250, 248, 191], [250, 246, 168], [250, 246, 161], [244, 241, 150], [230, 224, 123], [212, 195, 85], [193, 162, 42], [187, 153, 30], [187, 153, 30], [187, 153, 30], [187, 153, 30], [187, 153, 30], [187, 153, 30], [187, 153, 30], [187, 153, 30]];
const BANG_NGOC: Mieng["bangMau"] = [[238, 251, 251], [234, 251, 249], [206, 250, 245], [182, 250, 243], [170, 250, 242], [165, 250, 240], [161, 249, 238], [136, 222, 220], [62, 118, 158], [51, 97, 139], [48, 93, 135], [45, 92, 133], [45, 92, 133], [45, 92, 133], [45, 92, 133], [45, 92, 133], [45, 92, 133], [45, 92, 133]];
const LOP_HOI = { khoa: 1, thuong: 2, mem: 8, tren: 9 } as const;
/** Cỡ chữ và bước chân đo ở khung yên: từ khoá 190,9; dòng thường 186,8; serif đứng riêng 144,9; serif đứng cùng dòng 199,9 và nâng 52. */
const lockup: KieuMo["dung"] = (tho) => {
  const cau = canKhoa(tho);
  const them = (bangMau: Mieng["bangMau"], lop: number): Partial<Mieng> => ({ ton: { dao: "#ffffff" }, lop, bong: BONG_HOI, bangMau, mauGoc: bangMau === BANG_VANG ? [205, 201, 126] : [130, 195, 186] });
  const memThuan = (i: number) => cau[i].every((c) => c.loai === "mem");
  const ve = (d: Cum[], i: number) => (memThuan(i)
    ? chu(loi(d), vai("maiSerif"), 144.9, HOI.tren, them(BANG_NGOC, LOP_HOI.tren))
    : tron(d, (c) => {
      if (c.loai === "khoa") return chu(c.s, vai("maiDam"), 190.9, HOI.khoa, them(BANG_VANG, LOP_HOI.khoa));
      // chữ cao, dấu trên thì không nâng: nâng là đâm vào chân từ khoá (anh Long 27/12: xen vào nhau nhưng không đè nhau)
      if (c.loai === "mem") return doi(chu(c.s, vai("maiSerif"), 199.9, HOI.canh, them(BANG_NGOC, LOP_HOI.mem)), 0, /^[aceghmnopqrsuvwxyzạẹọụịi]+$/.test(c.s) && !/i.$|h/.test(c.s.replace(/^in$/, "n")) ? -52 : 0);
      return chu(c.s, vai("maiXien"), 186.8, HOI.duoi, them(BANG_NGOC, LOP_HOI.thuong));
    }, 18));
  const cac = cau.map(ve);
  const thut = (i: number) => (memThuan(i) ? 0 : co_(cau[i], "khoa") ? 76 : cau[i].some((c) => c.loai === "mem") ? 0 : 163);
  const viet = cau.some((d) => /[^\x00-\x7f]/.test(loi(d)));
  return doc(cac.map((n, i): HangXep => {
    const buoc = i === 0 ? 0 : memThuan(i) ? 140 : memThuan(i - 1) ? 122.6 : 159.8;
    const canh = cac[i + 1] ?? cac[i - 1];
    const lui = memThuan(i) && canh ? Math.max(0, thut(i + 1 < cac.length ? i + 1 : i - 1) + beNgangNhom(canh) + 43 - beNgangNhom(n)) : thut(i); // serif đứng riêng: canh phải, thò ra ngoài từ to 43 px
    if (!viet) return { n, khe: -60, de: 60, deDau: 60, deNang: 60, buoc, lui, cacLui: [] }; // câu không dấu: đúng số đo gốc, đuôi y đè từ khoá
    return { n, khe: 6, deDau: 6, deNang: 6, buoc, lui, nguong: buoc, cacLui: [0, -40, -28, -16, 16, 28, 40, 52].map((x) => Math.max(0, lui + x)) }; // dời ngang để dấu, đuôi y g rơi vào khe; chỗ đè lên nhau bị đảo thành vết đen
  }));
};
const LUC_HOI = (m: Mieng) => (m.lop === LOP_HOI.khoa ? 0 : m.lop === LOP_HOI.thuong ? 3 : 1);
const RA_HOI: RaRieng = (g) => (g >= 5 - 1e-6 ? null : { duc: 1 - (g + 1) / 6 });

const noi = (b: readonly number[], k: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(k))); const s = b[Math.min(b.length - 1, i + 1)]; return b[i] + (s - b[i]) * Math.min(1, Math.max(0, k - i)); };
/* ---------- 2. difference-pastel-keyword (097, 043, 108, 042) ---------- */
const PASTEL = { lam: "#91ADFE", ket: "#CFFCF6", chanh: "#FBFEB8", kem: "#F0F3BE", luc: "#96FF9B" } as const;
const TU_PHAI: Vao = { D: 51, r: 0.7, mo: 8, huong: "trai", nhoe: 0.25 };
/** 097 «Buyers / everyday» đo lại 01/01/2027 (dong/31/do31.py), mỗi số một khung 30 hình/giây: từ to trồi 197 px, từ nhỏ trượt 51 px từ phải; không khung nào nhoè. Độ rõ từ to tính theo ánh sáng tuyến tính (`tuyen`). */
const Y_097 = [197.1, 150, 117, 94.2, 76.6, 62.8, 51.6, 42.5, 34.8, 28.6, 23.2, 18.7, 14.9, 11.8, 9, 6.8, 5, 3.4, 2.3, 1.5, 0.8, 0.4, 0] as const;
const RO_097 = [0.23, 0.38, 0.53, 0.69, 0.75, 0.8, 0.84, 0.88, 0.9, 0.92, 0.94, 0.955, 0.965, 0.975, 0.98, 0.985, 0.99, 0.995, 1] as const;
const X_097 = [51.1, 35.9, 26.6, 19.7, 14.4, 10.2, 7.1, 4.5, 2.6, 1.1, 0.4, 0] as const;
const RO_097_NHO = [0.323, 0.536, 0.63, 0.715, 0.789, 0.832, 0.928, 0.939, 0.99, 1] as const;
const LEN_CHAM: Vao = { D: 197, r: 0.8, mo: 8, huong: "len", nhoe: 0, tuDo: (k) => ({ y: noi(Y_097, k), duc: noi(RO_097, k) }) };
const TRUOT_NHO: Vao = { D: 51, r: 0.7, mo: 8, huong: "trai", nhoe: 0, tuDo: (k) => ({ x: noi(X_097, k), duc: noi(RO_097_NHO, k) }) };
/** Cả hai từ mờ tại chỗ trong bốn khung; từ nhỏ (có `ra`) giữ rõ lâu hơn. */
const RA_097: RaRieng = (g, _h, rieng) => (g >= 4 ? null : { duc: noi(rieng ? [1, 0.885, 0.745, 0.38, 0] : [1, 0.87, 0.6, 0.29, 0], g) });
const TO_RA = [307, 320, 337, 366, 405, 454, 478, 491, 504, 508, 515, 520, 523, 526, 528, 530, 531, 532, 533]; // bề rộng RADAR từng khung
const PHONG_TAI_CHO: Vao = { D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo: (k) => { const i = Math.min(TO_RA.length - 1, k); const a = Math.floor(i); return { co: (TO_RA[a] + ((TO_RA[a + 1] ?? 533) - TO_RA[a]) * (i - a)) / 533 }; } };
/** bật cứng, đủ sáng ngay khung đầu: để cú chớp một khung nào cũng rõ */
const VAO_CUNG: Vao = { ...VAO.hien, tuDo: () => ({}) };
type Pastel = { to: TenVai; /** cỡ từ to, mặc định CO_PASTEL */ coTo?: number; nho: TenVai; mau: readonly string[]; vao: Vao; hoa?: boolean; can: "trai" | "giua" | "phai"; chop?: boolean; /** cỡ từ nhỏ so với từ to */ tiLe: number; /** 097: số đo riêng của hàng nhỏ, cả hàng vào một khối */ nhoRieng?: { co: number; buoc: number; lui: number; vao: Vao; bong: Mieng["bong"] }; /** nền trắng gắt lật từ to ra tím, nâu: không cho tối hơn màu này */ san?: string };
const CO_PASTEL = 260;
const pastel = (p: Pastel): KieuMo["dung"] => (tho) => {
  const cau = canKhoa(tho).map((d) => (p.hoa ? d.map((c) => (c.loai === "khoa" ? { ...c, s: c.s.toLocaleUpperCase("vi") } : c)) : d));
  const thuTu = cau.map((d, i) => (co_(d, "khoa") ? cau.slice(0, i).filter((x) => co_(x, "khoa")).length : -1));
  const veTo = (c: Cum, i: number) => chu(c.s, p.to, p.coTo ?? CO_PASTEL, p.vao, { ton: { dao: p.mau[thuTu[i] % p.mau.length] }, lop: 9, chop: p.chop, tuyen: p.nhoRieng !== undefined, ruc: p.san ? { nhan: 1, san: p.san } : undefined });
  const rongTo = mepRong(cau.flatMap((d, i) => (co_(d, "khoa") ? [ngang(d.filter((c) => c.loai === "khoa").map((c) => veTo(c, i)), 40)] : [])));
  const q = p.nhoRieng;
  const nho = coNho(q?.co ?? p.tiLe * CO_PASTEL, rongTo, cau.length * CO_PASTEL * 0.9);
  const veNho = (c: Cum) => (c.loai === "mem" ? chu(chuTay(c.s), "allura", 2 * nho, TU_PHAI, { lop: 10 }) : q ? chu(c.s, p.nho, nho, q.vao, { lop: 10, bong: q.bong, ra: { tre: 0, D: 0, het: 4, mu: 1 } }) : tungTu(c.s, p.nho, nho, TU_PHAI, { lop: 10 }));
  return doc(cau.map((d, i): HangXep => {
    const n = tron(d, (c) => (c.loai === "khoa" ? veTo(c, i) : veNho(c)), 0.24 * nho);
    if (co_(d, "khoa")) return { n, khe: 10, de: q ? undefined : 8, lui: 0, cacLui: [] }; // 097: từ nhỏ đứng trước không đè đỉnh chữ hoa
    if (q && i > 0 && co_(cau[i - 1], "khoa")) return { n, khe: 3, de: 3, buoc: q.buoc, lui: q.lui, cacLui: [] };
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
/** 121 «wait» đo lại 01/01/2027 (dong/30/do30.py), mỗi số một khung 30 hình/giây: chữ rơi nhẹ, đưa từ phải sang, lố trái 13 px rồi về; cỡ 1,045 co dần về 1 quanh chân chữ; rõ hẳn sau 5 khung. */
const DAO_121: Mieng["ton"] = { dao: "#F9F9F9" }; // đảo thuần như gốc: màu hiện = 249 trừ màu nền, không kéo sáng nền
const X_121 = [30.4, 29.2, 26.6, 21.9, 15.3, 8.1, 1.2, -4.8, -9.3, -12, -12.8, -12.2, -10.4, -8, -5.3, -2.8, -0.6, 0] as const;
const Y_121 = [-33, -18.8, -19.1, -17.2, -12.7, -7.7, -3.4, -0.5, 0.8, 0.6, -0.3, -1.2, -1.3, -0.7, 0.1, 0] as const;
const CO_121 = [1.045, 1.0436, 1.041, 1.039, 1.0357, 1.0325, 1.0286, 1.0246, 1.0207, 1.017, 1.0134, 1.0102, 1.0068, 1.0034, 1] as const;
const RO_121 = [0.4, 0.655, 0.85, 0.95, 0.98, 1] as const;
const ROI_NHE: Vao = { D: 33, r: 0.7, mo: 5, huong: "xuong", nhoe: 0, tuDo: (k) => ({ x: noi(X_121, k), y: noi(Y_121, k), co: noi(CO_121, k), duc: noi(RO_121, k), nhoeY: k < 1 ? 2.5 * (1 - k) : 0 }) };
/** Nhoè chỉ lúc bật lên; tới đỉnh lần đầu là nét hẳn, quãng rơi về và nảy lại không nhoè (046, khung +433). */
const NAY_LEN = bang([220, 150, 85, 30, -10, -35, -45, -40, -25, -6, 12, 21, 23, 19, 12, 6, 2, 0], "len", 3, 0.42);
const NAY: Vao = { ...NAY_LEN, tuDo: (k) => { const y = quangVao(NAY_LEN, k); return { y, duc: Math.min(1, 0.2 + (0.8 * k) / NAY_LEN.mo), nhoeY: k < 5 ? Math.min(20, Math.abs(y - quangVao(NAY_LEN, k + 1)) * NAY_LEN.nhoe) : 0 }; } };
const motTuKhongLo = (vaiTo: TenVai, vaiPhu: TenVai, co: number, vao: Vao, them: Partial<Mieng> = { ton: TRANG, dam: DAM }): KieuMo["dung"] => (tho) => {
  const cau = canKhoa(tho);
  const to = (d: Cum[]) => chu(loi(d), vaiTo, co, vao, { ...them, lop: 9 });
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
/** 020 đo lại 01/01/2027: 6 khung trước lúc mất, dòng trên tắt ở khung 0 và 2, dòng dưới tắt ở khung 1 và 3, đứng đủ hai khung rồi mất hẳn. Dùng với raLech -6. */
const RA_CHOP_TRUOC: RaRieng = (g, hang = 0) => (g >= 6 ? null : { duc: g < 4 - 1e-6 && Math.floor(g + 1e-6) % 2 === hang % 2 ? 0 : 1 });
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

/** 020 «Like / *Actually*» đo lại 01/01/2027: màu hiện = 248 trừ màu nền (đảo thuần, không kéo sáng nền), bóng rơi thẳng xuống 5,4 px nhoè 2,4 đậm 26%; hai dòng canh giữa, chân cách chân 249 px. */
const DAO_020: Mieng["ton"] = { dao: "#F8F9F8" };
const nhayDen: KieuMo["dung"] = (cau) => {
  const [dung, xien] = [322.9, 307.3];
  const to = (d: Cum[]) => tron(d, (c) => (c.loai === "khoa" ? chu(c.s, "daoXien", xien, HIEN_DAC, { ton: DAO_020, lop: 1, chop: [2, 4], bong: BONG_020 }) : chu(c.s, "daoDung", dung, HIEN_DAC, { ton: DAO_020, lop: 1, chop: true, bong: BONG_020 })), 0.2 * xien);
  const cac = cau.map(to); const rong = mepRong(cac);
  return doc(cac.map((n, i): HangXep => ({ n, khe: 12, de: -14, buoc: 249, lui: (rong - beNgangNhom(n)) / 2 + (co_(cau[i], "khoa") ? 0 : 3.7), cacLui: [] })));
};
const BONG_020: Mieng["bong"] = [0, 5.4, 2.4, 0.26];

/* ---------- 5. difference-blend-chest-stack (011) ---------- */
// Đo lại 02/01/2027 (dong/33/v3: do33.py, do33b.py, bang33.py). Gốc 59,94 hình/giây, mỗi số một KHUNG 60 (bảng 29/12 bị đọc theo nhịp 30 nên chữ chạy chậm gấp đôi).
// XA = còn cách chỗ yên bao nhiêu px (vào từ trái); VET = bề dài vệt màn trập, px; RO = độ rõ (dòng ba: theo ánh sáng tuyến tính). Dòng hai lao vào, vọt lại, đưa qua một nhịp rồi mới đứng.
const XA_MOT = [196, 187.3, 173.3, 156.2, 142.3, 129.3, 117.4, 107.7, 99.3, 91.1, 83.5, 76.9, 70.8, 65.1, 59.7, 54.9, 50.5, 46.5, 42.8, 39.2, 35.9, 32.9, 30.1, 27.5, 25.2, 23, 21, 19.1, 17.4, 15.8, 14.3, 12.9, 11.6, 10.4, 9.3, 8.3, 7.3, 6.5, 5.7, 5, 4.2, 3.7, 3.1, 2.6, 2.2, 1.8, 1.4, 1.2, 0.9, 0.7, 0.4, 0.3, 0.2, 0.1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const XA_HAI = [338, 327.6, 315.3, 301.5, 286.5, 270.8, 254.6, 236.2, 217.2, 197.7, 177, 155.5, 136.1, 115.8, 97.7, 81, 65.5, 51.7, 40.9, 31.5, 24, 18.3, 14.6, 12.3, 11.5, 11.7, 12.9, 14.5, 16.4, 18.4, 20.2, 21.8, 22.8, 23.5, 23.6, 23.2, 22.3, 21, 19.1, 17.1, 14.9, 12.6, 10.3, 8, 6.1, 4.2, 2.7, 1.6, 0.8, 0.2, 0];
const XA_BA = [240.5, 224.6, 206.3, 186.2, 169.2, 153.4, 139.6, 126.7, 115.3, 104.8, 95.5, 86.7, 79.2, 72.3, 66.1, 60, 54.6, 49.7, 45.4, 41.1, 37.3, 33.8, 30.5, 27.9, 25.2, 22.6, 20.3, 18.3, 16.3, 14.5, 12.9, 11.4, 10, 8.7, 7.6, 6.6, 5.7, 4.9, 4.1, 3.3, 2.8, 2.3, 1.8, 1.3, 1, 0.7, 0.5, 0.3, 0.1, 0, 0];
const VET_MOT = [22.7, 34.7, 38.8, 32.1, 29, 26.9, 23.5, 20.5, 19.3, 18.1, 15.9, 14.5, 13.4, 12.9, 11.6, 11.1, 10.1, 10.2, 10.2, 8.7, 7.7, 7.4, 6.6, 6.2, 5.5, 4.9, 4.6, 4.1, 3.9, 3.4, 2.8, 2.5, 2.5, 0, 0, 0, 0];
const VET_HAI = [20.1, 31.8, 32.7, 32.9, 34.4, 35.7, 38, 39.8, 42.6, 44, 44.2, 45.1, 45.1, 42.8, 40, 37.2, 33.6, 28.4, 22.8, 18.3, 13.8, 10.7, 7.3, 3.3, 0];
const VET_BA = [24.2, 37, 36.4, 32.2, 28, 24.5, 21.2, 19.3, 16.9, 15.5, 14.7, 13.1, 12.6, 10.9, 9.6, 10, 9.9, 9.5, 8.4, 7.7, 6.9, 5.8, 5.5, 7.2, 0];
const RO_MOT = [0.27, 0.49, 0.63, 0.72, 0.78, 0.82, 0.85, 0.87, 0.9, 0.9, 0.91, 0.92, 0.92, 0.93, 0.94, 0.94, 0.94, 0.95, 0.96, 0.96, 0.96, 0.97, 0.97, 0.97, 0.97, 0.97, 0.98, 0.98, 0.98, 0.98, 0.98, 0.98, 0.98, 1];
const RO_HAI = [0.4, 0.67, 0.81, 0.89, 0.93, 0.97, 1];
const RO_BA = [0.08, 0.24, 0.37, 0.47, 0.55, 0.62, 0.68, 0.72, 0.74, 0.76, 0.79, 0.83, 0.84, 0.85, 0.86, 0.89, 0.91, 0.92, 0.93, 0.94, 0.94, 0.95, 0.95, 0.96, 0.96, 0.96, 0.96, 0.97, 0.97, 0.97, 0.98, 0.98, 0.98, 0.98, 1];
const tra = (b: readonly number[], k: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(k))); return b[i] + ((b[i + 1] ?? b[i]) - b[i]) * Math.min(1, Math.max(0, k - i)); };
/** Vệt màn trập của hai cụm nối: 2,4 lần tốc độ (px mỗi khung 60). */
const vetTheo = (b: readonly number[], f: number) => 2.4 * Math.abs(tra(b, f + 0.5) - tra(b, Math.max(0, f - 0.5))) * (f < 0.5 ? 1 / (f + 0.5) : 1);
/** `k` tính theo nhịp 30, bảng theo khung 60 nên đọc ở 2k. */
const truotVao = (xa: readonly number[], ro: readonly number[], vet?: readonly number[]): Vao => ({ D: xa[0], r: 0.7, mo: 1, huong: "phai", nhoe: 0, tuDo: (k) => ({ x: -tra(xa, 2 * k), hopX: vet ? tra(vet, 2 * k) : vetTheo(xa, 2 * k), duc: tra(ro, 2 * k) }) });
const NGUC = { mot: truotVao(XA_MOT, RO_MOT, VET_MOT), hai: truotVao(XA_HAI, RO_HAI, VET_HAI), ba: truotVao(XA_BA, RO_BA, VET_BA) };
/** Hai cụm nối của cùng câu («Este 19 / de diciembre», «a las / 10 A.M»): mỗi dòng một đường vào, một đường ra. */
const XA_NOI = {
  ngayTren: [222, 200.7, 177.9, 154.9, 133.4, 116.1, 100.8, 87.5, 75.9, 65.9, 57.3, 49.8, 43.1, 37, 31.9, 27.4, 23.3, 19.7, 16.5, 13.9, 11.4, 9.3, 7.5, 6.1, 4.7, 3.5, 2.6, 1.8, 1.3, 0.8, 0.4, 0.3, 0.1, 0],
  ngayDuoi: [177.7, 149.4, 122.1, 99, 80.8, 66.4, 54.1, 43.7, 35.4, 28.7, 22.9, 18.1, 14.1, 10.7, 8, 5.9, 4.1, 2.7, 1.7, 0.9, 0.4, 0.1, 0],
  gioTren: [222, 204.3, 184.5, 162, 141.3, 124.8, 109.7, 96.7, 85, 74.7, 65.9, 58, 51.1, 44.6, 39.2, 34, 29.7, 25.5, 22.1, 19, 16.3, 13.8, 11.6, 9.6, 8, 6.5, 5.2, 4.1, 3.1, 2.3, 1.8, 1.1, 0.8, 0.5, 0.2, 0.1, 0],
  gioDuoi: [197.3, 181.6, 159.5, 139.1, 122.1, 106.6, 93.6, 82, 72.1, 63.4, 55.8, 49, 43.1, 37.6, 33, 28.8, 25, 21.7, 18.8, 16.1, 13.7, 11.6, 9.7, 8.1, 6.7, 5.5, 4.4, 3.4, 2.7, 1.9, 1.4, 0.9, 0.6, 0.3, 0.1, 0, 0],
};
const NOI = {
  ngay: [truotVao(XA_NOI.ngayTren, [0.15, 0.32, 0.56, 0.68, 0.78, 0.87, 0.92, 0.94, 0.96, 0.97, 0.98, 1]), truotVao(XA_NOI.ngayDuoi, [0.5, 0.77, 0.88, 0.94, 0.97, 1])],
  gio: [truotVao(XA_NOI.gioTren, [0.28, 0.42, 0.61, 0.79, 0.86, 0.93, 0.94, 0.96, 0.97, 0.98, 1]), truotVao(XA_NOI.gioDuoi, [0.27, 0.6, 0.81, 0.91, 0.92, 0.94, 0.96, 0.97, 1])],
} as const;
/** Ra: trượt tiếp sang PHẢI, nhích từ từ rồi lao đi, chỉ mờ ở 12 khung cuối. Khung 0 = 23 khung trước `kt` (lúc bắt đầu mờ). */
const LUOT_NGAY = [[0, 0, 0.1, 0.5, 0.9, 1.6, 2.4, 3.6, 4.7, 6.4, 8.1, 10.3, 12.6, 15.5, 18.4, 22.1, 26, 30.9, 35.8, 41.9, 48.2, 55.6, 64, 73.3, 84.1, 96.1, 109.7, 124.5, 140.5, 160.2, 181.5, 204, 224.1, 248, 274], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.2, 0.6, 1.3, 2.4, 3.9, 5.8, 8.2, 11.1, 14.7, 19, 24.2, 30.4, 37.6, 46.1, 56.2, 68.2, 82.6, 100.2, 119.9, 141.8, 165, 188.1, 214]];
const LUOT_GIO = [[0, 0.1, 0.2, 0.5, 1.1, 1.7, 2.5, 3.4, 4.6, 5.9, 7.5, 9.2, 11.3, 13.5, 16.2, 19, 22.3, 25.9, 30.2, 34.6, 39.9, 45.4, 51.8, 58.6, 66.7, 74.9, 84.6, 94.7, 106.7, 119.1, 132.8, 149, 168.5, 190, 212, 232], [0, 0.1, 0.3, 0.5, 1, 1.4, 2.1, 2.9, 3.8, 5, 6.3, 7.8, 9.5, 11.4, 13.7, 16.1, 18.9, 22, 25.4, 29.3, 33.6, 38.3, 43.7, 49.5, 56.1, 63.6, 71.9, 81.1, 90.9, 101.9, 114.6, 129, 145.5, 164.5, 185.5, 207.5]];
const MO_LUOT = [1, 0.98, 0.95, 0.91, 0.87, 0.83, 0.78, 0.73, 0.65, 0.53, 0.38, 0.25, 0.14, 0];
const raLuot = (bs: readonly (readonly number[])[], tre: readonly number[]): RaRieng => (g30, hang = 0) => {
  const g = 2 * g30; // bảng theo khung 60
  const j = Math.min(bs.length - 1, hang); const b = bs[j]; const duc = tra(MO_LUOT, g - b.length + MO_LUOT.length - tre[j]);
  return g >= b.length || duc <= 0 ? null : { x: tra(b, g), hopX: vetTheo(b, g), duc };
};
/** Chữ nửa đảo = lớp đảo nền, phủ 65% trắng. Lúc mờ gốc trộn theo ánh sáng tuyến tính: độ rõ từng lớp dò theo mỗi nấc 0,1 của độ rõ cả chữ. */
const LOP_DAO = { tre: 0, D: 1, het: 0, mu: 0 }, LOP_PHU = { tre: 0, D: 2, het: 0, mu: 0 }; // đánh dấu hai lớp để lối ra nhận ra
const RO_DAO = [0, 0.03, 0.082, 0.14, 0.201, 0.269, 0.348, 0.445, 0.57, 0.742, 1];
const RO_PHU = [0, 0.017, 0.055, 0.107, 0.168, 0.237, 0.312, 0.392, 0.475, 0.562, 0.65];
/** Cụm một mờ tại chỗ trong bốn khung 60, khung đầu đã bớt rõ; độ rõ nhân vào sau nên dòng hai để nguyên, từng lớp tự đổi. */
const MO_TAI_CHO = [[0.893, 0.721, 0.543, 0.274, 0], [0.979, 0.851, 0.676, 0.353, 0], [0.86, 0.61, 0.36, 0.11, 0]] as const; // dòng ba đo được 0,81 0,549 0,307 0,082; nhích lên vì phép bù ba kênh ra nhạt trên áo đen
const RA_TAI_CHO: RaRieng = (g, hang = 0, lop) => {
  if (2 * g >= 4 - 1e-6) return null;
  const D = tra(MO_TAI_CHO[Math.min(2, hang)], 2 * g);
  return { duc: lop?.D === 1 ? tra(RO_DAO, 10 * D) : lop?.D === 2 ? tra(RO_PHU, 10 * D) / 0.65 : D };
};
/** 65% trắng thường phủ lên 100% đảo màu: đè chữ trắng ra xám #A6A6A6, đè da ra xanh nhạt. */
const nuaDao = (s: string, co: number, vaoDo: Vao, chop?: readonly number[], thuong: TenVai = vai("ngucSit")): Nhom => {
  const laSo = /^[\d.,%:/-]+$/.test(s); const kieu = laSo ? vai("daoSo") : thuong; const c = co;
  const vao = (b: readonly number[], m: number): Vao => ({ ...vaoDo, tuDo: (k) => { const t = vaoDo.tuDo?.(k) ?? {}; return { ...t, duc: tra(b, 10 * (t.duc ?? 1)) / m }; } });
  return gop([
    chu(s, kieu, c, vao(RO_DAO, 1), { ton: TRANG, lop: 5, chop, chopDai: 1, ra: LOP_DAO }),
    chu(s, kieu, c, vao(RO_PHU, 0.65), { ton: { mau: "rgba(255,255,255,.65)" }, lop: 6, soTu: 0, theoTruoc: true, bong: null, chop, chopDai: 1, ra: LOP_PHU }),
  ]);
};
const DAO_NGUC: Mieng["ton"] = { dao: "#F6F6F6" };
const nguc: KieuMo["dung"] = (tho) => {
  const cau = canKhoa(tho);
  let rongTren = 0;
  return doc(cau.map((d, i): HangXep => {
    const khoa = co_(d, "khoa");
    const n = khoa ? chu(loi(d), vai("nguc"), 113.8, NGUC.ba, { ton: DAO_NGUC, lop: 9, tuyen: "rong" })
      : i === 0 ? chu(loi(d), vai("nguc"), 90.85, NGUC.mot, { lop: 1, bong: null }) : nuaDao(loi(d), 151.5, NGUC.hai);
    const lui = khoa ? Math.max([20, 0, 130, 90][i % 4], rongTren + 40.2 - beNgangNhom(n)) : [19.1, 0, 130, 90][i % 4]; // từ cuối thò phải hơn từ to 40,2 px
    rongTren = beNgangNhom(n);
    if (i === 0) return { n, khe: 9, lui };
    return { n, khe: 3, de: khoa ? 17 : 46, cat: khoa ? 12 : undefined, deDau: 0 /* dấu đảo màu đè chữ trên là mất dấu */, buoc: khoa ? 70.2 : 90.9, lui, nguong: khoa ? 128 : 160, cacLui: [0, 24, 48, 72, 96].map((x) => lui + x) };
  }));
};
/** Cụm nối hai dòng, canh giữa. Chỉ *từ khoá* (con số) là nửa đảo màu; `chop` = khung tắt của riêng con số. */
const cumNoi = (vao: readonly Vao[], co: readonly number[], buoc: number, chop?: readonly number[]): KieuMo["dung"] => (cau) => {
  // khe đo ở gốc: mỏ số 1 đứng cuối dòng chui sát chữ trước 4 px («Este 19»); số đứng đầu dòng hở 9 px («10 A.M»)
  const khe = (d: Cum[], j: number) => (j ? (co_(d, "khoa") ? 0.08 : 0.05) : /^1/.test(d[d.length - 1].s) && d[d.length - 1].loai === "khoa" ? 0.03 : 0.09);
  const cac = cau.map((d, i) => { const j = Math.min(1, i); return tron(d, (c) => (c.loai === "khoa" ? nuaDao(c.s, co[j], vao[j], chop, vai("ngucKhit")) : chu(c.s, vai("ngucKhit"), co[j], vao[j], { lop: 1, bong: null })), khe(d, j) * co[j]); });
  const rong = mepRong(cac);
  return doc(cac.map((n, i): HangXep => ({ n, khe: 3, de: i && /[gjpqy]/.test(loi(cau[i - 1])) ? -4 : 10 /* đuôi g, y cùng màu trắng: không cho chạm dòng dưới */, buoc: buoc * co[Math.min(1, i)], lui: (rong - beNgangNhom(n)) / 2, cacLui: [] })));
};

/* ---------- 6. difference-blend-over-scene (038) ---------- */
// Đo lại 02/01/2027 (dong/34/v3: do34b.py, bang34.py). Gốc 59,94 hình/giây, mỗi số một KHUNG 60, đọc ở 2k. Cả hai dòng Poppins Bold.
// Y = còn cách chỗ yên bao nhiêu px (trồi từ dưới lên), BAY = đã bay lên bao nhiêu px, RO / MO = độ rõ (từ to: theo ánh sáng tuyến tính). Không có đoạn đứng hẳn: vào chậm dần rồi ra nhanh dần thành một đường; từ to đi xa và nhanh hơn nên vượt lên che từ nhỏ.
const Y_NHO_038 = [157.2, 134.6, 117.9, 105.4, 94.7, 85.2, 76.5, 69.6, 63.5, 58.1, 53, 48.3, 44, 40.1, 36.6, 33.4, 30.4, 27.8, 25.3, 23.2, 21.3, 19.4, 17.6, 15.9, 14.3, 13, 11.7, 10.5, 9.3, 8.3, 7.4, 6.5, 5.8, 5, 4.3, 3.8, 3.3, 2.8, 2.3, 1.9, 1.6, 1.3, 1, 0.8, 0.6, 0.4, 0.2, 0.2, 0.1, 0.1, 0, 0];
const Y_TO_038 = [266, 230.2, 202.7, 180.3, 161.2, 144.7, 130.7, 118.4, 107.5, 97.7, 89.1, 81.1, 73.6, 67, 61.4, 56.2, 51.6, 47.5, 43.6, 39.7, 35.9, 32.7, 29.9, 27.1, 24.5, 22.1, 20, 17.9, 15.9, 14.2, 12.6, 11.2, 9.9, 8.7, 7.6, 6.6, 5.7, 4.9, 4.1, 3.4, 2.8, 2.3, 1.8, 1.3, 1, 0.7, 0.5, 0.3, 0.1, 0.1, 0, 0];
const RO_NHO_038 = [0.08, 0.18, 0.29, 0.38, 0.45, 0.49, 0.51, 0.53, 0.55, 0.58, 0.6, 0.63, 0.66, 0.69, 0.72, 0.74, 0.77, 0.79, 0.81, 0.82, 0.84, 0.85, 0.87, 0.88, 0.89, 0.9, 0.91, 0.92, 0.94, 0.96, 0.97, 0.97, 0.98, 0.98, 0.98, 0.99, 0.99, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
const RO_TO_038 = [0.1569, 0.2715, 0.4021, 0.4799, 0.5629, 0.632, 0.6958, 0.7588, 0.821, 0.8613, 0.8873, 0.9025, 0.9148, 0.9253, 0.9341, 0.9416, 0.9481, 0.954, 0.9595, 0.9644, 0.9688, 0.9725, 0.9758, 0.9789, 0.9817, 0.9842, 0.9864, 0.9884, 0.9901, 0.9914, 0.9923, 0.9932, 0.994, 0.9948, 0.9956, 0.9964, 0.9971, 0.9977, 0.9982, 0.9985, 0.9989, 0.9991, 0.9994, 0.9996, 0.9998, 0.9999, 1, 1, 1, 1, 1, 1];
const BAY_NHO_038 = [0, 0, 0.1, 0.1, 0.3, 0.4, 0.6, 0.9, 1.2, 1.5, 2, 2.4, 3, 3.6, 4.3, 5, 5.9, 6.9, 7.9, 9, 10.3, 11.6, 13.1, 14.7, 16.4, 18.3, 20.3, 22.5, 24.9, 27.4, 30.3, 33.4, 36.7, 40.1, 44.1, 48.5, 53.1, 58, 63.5, 69.1, 74.9, 81, 87.8, 95.5, 103.9, 113, 123.1, 134.7, 147.5, 161.8, 178.1, 196.6];
const BAY_TO_038 = [0, 0.1, 0.1, 0.3, 0.5, 0.7, 1, 1.5, 2, 2.6, 3.3, 4, 5, 5.9, 7.1, 8.3, 9.8, 11.3, 13, 14.9, 17, 19.3, 21.8, 24.5, 27.4, 30.7, 34.2, 37.9, 41.9, 46.2, 51, 56.1, 61.7, 67.7, 74.2, 81.1, 88.7, 96.8, 105.7, 115.4, 125.8, 137.1, 149.3, 162.4, 176.7, 192.2, 209.3, 228, 249.1, 272.5, 297.4, 322.8];
const MO_NHO_038 = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.99, 0.99, 0.99, 0.99, 0.98, 0.98, 0.97, 0.96, 0.95, 0.94, 0.93, 0.92, 0.91, 0.9, 0.89, 0.87, 0.85, 0.82, 0.78, 0.74, 0.7, 0.66, 0.61, 0.56, 0.5, 0.43, 0.37, 0.3, 0.25, 0.19, 0.15, 0.11, 0.07, 0.04, 0.02, 0];
const MO_TO_038 = [1, 1, 1, 1, 1, 0.9999, 0.9999, 0.9998, 0.9998, 0.9998, 0.9998, 0.9997, 0.9995, 0.9991, 0.9987, 0.9982, 0.9977, 0.9972, 0.9965, 0.9957, 0.9947, 0.9934, 0.9919, 0.9902, 0.9885, 0.9868, 0.9849, 0.9827, 0.9798, 0.9761, 0.9717, 0.9669, 0.9617, 0.9562, 0.9502, 0.9432, 0.9344, 0.9238, 0.9107, 0.8952, 0.8749, 0.8406, 0.7905, 0.7157, 0.6448, 0.5666, 0.485, 0.3975, 0.3129, 0.218, 0.13, 0.0619];
/** Từ to tắt phụt ba lần, mỗi lần hai khung 60; từ nhỏ đứng yên suốt. */
const TAT_038 = [18, 19, 22, 23, 26, 27];
/** Vệt màn trập dài bằng quãng đi trong một khung 60; nhoè mềm tương đương = vệt / 3,46. */
const nhoe60 = (b: readonly number[], f: number) => Math.abs(tra(b, f + 0.5) - tra(b, Math.max(0, f - 0.5))) / (f < 0.5 ? 0.5 + f : 1) / 3.46;
const troi038 = (y: readonly number[], ro: readonly number[], tat: readonly number[] = []): Vao => ({ D: y[0], r: 0.7, mo: 1, huong: "len", nhoe: 0, tuDo: (k) => ({ y: tra(y, 2 * k), nhoeY: nhoe60(y, 2 * k), duc: tat.includes(Math.floor(2 * k + 1e-6)) ? 0 : tra(ro, 2 * k) }) });
const TROI_NHO = troi038(Y_NHO_038, RO_NHO_038), TROI_TO = troi038(Y_TO_038, RO_TO_038, TAT_038);
const LA_TO = { tre: 0, D: 1, het: 0, mu: 0 }; // đánh dấu từ to để lối ra nhận ra
/** Khung 0 = 26 khung (nhịp 30) trước lúc mất hẳn. */
const RA_038: RaRieng = (g, _hang, to) => { const b = to ? BAY_TO_038 : BAY_NHO_038; return 2 * g >= b.length ? null : { y: -tra(b, 2 * g), nhoeY: nhoe60(b, 2 * g), duc: tra(to ? MO_TO_038 : MO_NHO_038, 2 * g) }; };
/** Gốc viết hoa cả hai dòng, giãn chữ đo theo chữ hoa; đơn vị m² giữ chữ thường. */
const hoaCanh = (s: string) => s.split(" ").map((t) => (/[²³]/.test(t) ? t : t.toLocaleUpperCase("vi"))).join(" ");
const DAO_038: Mieng["ton"] = { dao: "#FBFBFB" }; // đảo thuần: màu hiện = 251 trừ màu nền, không kéo sáng nền
const LUI_038 = 31.9; // mép trái từ nhỏ thụt vào so với từ to
const quaCanh: KieuMo["dung"] = (tho) => doc(canKhoa(tho).map((d, i, ca): HangXep => (co_(d, "khoa")
  ? { n: chu(hoaCanh(loi(d)), vai("canhTo"), 144.4, TROI_TO, { ton: DAO_038, tuyen: "sang", lop: 9, bong: [3.3, 3.3, 1.5, 0.33], ra: LA_TO }), khe: 9, de: 18, deDau: 0 /* dấu đảo màu đè chữ trên là mất dấu */, buoc: i ? 87.65 : undefined, lui: 0, cacLui: [] }
  : { n: chu(hoaCanh(loi(d)), vai("canhNho"), 84.2, TROI_NHO, { lop: 1, bong: [3.2, 3.2, 1.2, 0.3] }), khe: 9, de: 18, deDau: 0, buoc: i ? (co_(ca[i - 1], "khoa") ? 72 : 70) : undefined, lui: LUI_038, cacLui: [] })));

/* ---------- 7. light-switch-alternate-lines (039) ---------- */
// Đo lại 02/01/2027 (dong/37/v3: khop37.py, chung37.py, chayP37.py, bang37.py). Gốc 59,94 hình/giây, mỗi số một KHUNG 60, đọc ở 2k.
// Bốn dòng nằm chung một mặt tường và trượt dọc THEO mặt tường (khai `dan`), không trượt thẳng trên màn hình. Y = còn cách chỗ yên, BAY = đã bay lên, RO / MO = độ rõ.
// Vai: TO «Maybe», MANH «I left them», DAU «IN», SAU «THE» (từ thứ hai trở đi), CHOT «BATHROOM».
const Y_TO_039 = [254.1, 224.5, 199.2, 177.7, 159.7, 145.1, 132.3, 121.4, 111.8, 103.4, 95.9, 89, 82.6, 77, 71.7, 66.7, 62.2, 58.1, 54.3, 50.9, 47.6, 44.5, 41.7, 39, 36.4, 34.1, 31.9, 29.8, 27.8, 25.9, 24.1, 22.5, 20.9, 19.4, 18, 16.7, 15.5, 14.3, 13.2, 12.2, 11.2, 10.3, 9.5, 8.7, 7.9, 7.2, 6.6, 6, 5.4, 4.8, 4.3, 3.8, 3.4, 3, 2.6, 2.2, 1.9, 1.7, 1.4, 1.1, 0.9, 0.7, 0.5, 0.4, 0.3, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0, 0];
const RO_TO_039 = [0.04, 0.17, 0.31, 0.4, 0.47, 0.54, 0.58, 0.62, 0.65, 0.69, 0.71, 0.74, 0.76, 0.78, 0.8, 0.81, 0.83, 0.84, 0.85, 0.86, 0.87, 0.88, 0.89, 0.9, 0.9, 0.91, 0.92, 0.92, 0.93, 0.94, 0.94, 0.94, 0.95, 0.95, 0.96, 0.96, 0.96, 0.97, 0.97, 0.97, 0.97, 0.97, 0.97, 0.98, 0.98, 0.98, 0.98, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
const BAY_TO_039 = [0, 0.1, 0.2, 0.4, 0.5, 0.7, 0.9, 1.1, 1.3, 1.6, 1.9, 2.3, 2.6, 3, 3.5, 4, 4.5, 5.1, 5.7, 6.3, 7.1, 7.9, 8.8, 9.8, 10.8, 11.9, 13.1, 14.4, 15.7, 17.1, 18.6, 20.2, 22, 23.8, 25.8, 27.9, 30.1, 32.4, 34.8, 37.4, 40.1, 43, 46.1, 49.4, 52.8, 56.5, 60.4, 64.4, 68.7, 73.3, 78.1, 83.2, 88.7, 94.5, 100.7, 107.1, 114, 121.4, 129.3, 137.6, 146.5, 156, 165.9, 177.6, 189.3, 200.7, 210.1, 212.5, 212.5, 212.5];
const MO_TO_039 = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.99, 0.99, 0.99, 0.98, 0.98, 0.98, 0.98, 0.97, 0.97, 0.96, 0.95, 0.95, 0.94, 0.93, 0.92, 0.91, 0.9, 0.9, 0.88, 0.87, 0.85, 0.84, 0.81, 0.79, 0.75, 0.72, 0.68, 0.64, 0.59, 0.52, 0.44, 0.35, 0.26, 0.14, 0.03, 0];
const Y_MANH_039 = [159.2, 141.7, 126.6, 113.7, 103.2, 93.9, 86, 79.2, 73.2, 67.6, 62.7, 58.5, 54.6, 51.2, 47.8, 44.4, 41.2, 38.5, 35.9, 33.6, 31.4, 29.4, 27.6, 25.9, 24.3, 22.9, 21.4, 19.9, 18.4, 17.1, 15.9, 14.8, 13.8, 12.9, 11.8, 10.9, 10.1, 9.2, 8.6, 7.9, 7.3, 6.7, 6.2, 5.7, 5.3, 4.7, 4.3, 3.7, 3.2, 2.7, 2.5, 2.2, 1.9, 1.6, 1.4, 1.3, 1.1, 0.8, 0.7, 0.4, 0.2, 0.1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const RO_MANH_039 = [0.18, 0.31, 0.38, 0.45, 0.49, 0.53, 0.59, 0.62, 0.66, 0.69, 0.73, 0.76, 0.78, 0.8, 0.81, 0.83, 0.84, 0.85, 0.87, 0.87, 0.88, 0.89, 0.9, 0.9, 0.91, 0.92, 0.93, 0.93, 0.94, 0.94, 0.94, 0.95, 0.95, 0.95, 0.96, 0.96, 0.96, 0.97, 0.97, 0.97, 0.97, 0.98, 0.98, 0.98, 0.98, 0.98, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
const BAY_MANH_039 = [0, 0.3, 0.6, 0.9, 1, 1.2, 1.2, 1.2, 1.3, 1.5, 1.8, 2.2, 2.5, 2.8, 3.1, 3.5, 3.9, 4.3, 5, 5.6, 6.2, 6.9, 7.5, 8.2, 9, 9.9, 10.8, 11.8, 12.8, 13.9, 15, 16.3, 17.6, 19, 20.4, 22, 23.6, 25.4, 27.3, 29.2, 31.3, 33.5, 35.8, 38.3, 40.9, 43.7, 46.6, 49.7, 53, 56.4, 60.1, 64, 68.1, 72.5, 77.2, 82.1, 87.4, 93, 99.1, 105.4, 112.2, 119.7, 127.6, 136.9, 147.7, 158.8, 170.4];
const MO_MANH_039 = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.99, 0.99, 0.98, 0.98, 0.98, 0.98, 0.98, 0.98, 0.97, 0.97, 0.96, 0.96, 0.95, 0.94, 0.93, 0.93, 0.92, 0.92, 0.91, 0.9, 0.89, 0.88, 0.87, 0.85, 0.84, 0.82, 0.8, 0.78, 0.76, 0.74, 0.72, 0.7, 0.68, 0.66, 0.64, 0.61, 0.58, 0.55, 0.52, 0.49, 0.45, 0.41, 0.36, 0.3, 0.25, 0.21, 0.15, 0.1, 0.05, 0];
const Y_DAU_039 = [222.3, 192.1, 169.5, 150.8, 134.8, 122.8, 110.9, 100.2, 91.8, 83.6, 76.2, 69.8, 63.8, 58.6, 53.7, 49.4, 45.3, 41.6, 38.2, 35.1, 32.3, 29.6, 27.2, 24.9, 22.6, 20.6, 18.8, 17.1, 15.4, 13.9, 12.5, 11.2, 10, 8.9, 7.9, 7, 6.2, 5.4, 4.7, 4.1, 3.5, 2.9, 2.4, 2, 1.6, 1.3, 1, 0.7, 0.5, 0.3, 0.1, 0, 0, 0, 0];
const RO_DAU_039 = [0.23, 0.33, 0.49, 0.58, 0.63, 0.68, 0.72, 0.75, 0.78, 0.8, 0.82, 0.84, 0.85, 0.87, 0.88, 0.89, 0.9, 0.91, 0.92, 0.93, 0.93, 0.94, 0.94, 0.95, 0.95, 0.96, 0.96, 0.97, 0.97, 0.97, 0.97, 0.97, 0.98, 0.98, 0.99, 0.99, 0.99, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
const BAY_DAU_039 = [0, 0, 0, 0, 0.1, 0.2, 0.4, 0.7, 1.1, 1.5, 2, 2.5, 3.1, 3.7, 4.4, 5.3, 6.2, 7.2, 8.3, 9.6, 10.8, 12.2, 13.7, 15.4, 17.2, 19.3, 21.5, 23.9, 26.4, 29.2, 32.1, 35.2, 38.6, 42.5, 46.5, 50.8, 55.4, 60.6, 65.9, 71.7, 78, 85.1, 92.2, 99.9, 108.3, 117.7, 127.7, 138.3, 149.7, 162, 175, 189.1, 204.5, 221, 238.3, 256.5, 275.5];
const MO_DAU_039 = [1, 1, 1, 1, 1, 1, 1, 1, 0.99, 0.98, 0.98, 0.97, 0.97, 0.97, 0.97, 0.97, 0.97, 0.97, 0.96, 0.95, 0.94, 0.94, 0.93, 0.93, 0.93, 0.92, 0.91, 0.88, 0.85, 0.81, 0.77, 0.73, 0.7, 0.67, 0.64, 0.62, 0.59, 0.56, 0.53, 0.5, 0.48, 0.46, 0.44, 0.42, 0.4, 0.37, 0.34, 0.3, 0.26, 0.23, 0.18, 0.14, 0.11, 0.09, 0.07, 0.04, 0];
const Y_SAU_039 = [222.1, 191.7, 166.9, 147.4, 131.8, 118.8, 106.9, 96.8, 87.7, 79.9, 72.8, 66.4, 60.7, 55.5, 50.7, 46.4, 42.5, 38.9, 35.5, 32.4, 29.6, 27, 24.6, 22.4, 20.3, 18.3, 16.5, 14.9, 13.3, 11.9, 10.7, 9.5, 8.4, 7.4, 6.5, 5.7, 4.9, 4.2, 3.6, 3, 2.5, 2, 1.6, 1.2, 0.9, 0.7, 0.5, 0.3, 0.1, 0];
const RO_SAU_039 = [0.25, 0.43, 0.51, 0.6, 0.65, 0.69, 0.73, 0.76, 0.78, 0.81, 0.83, 0.84, 0.86, 0.88, 0.89, 0.9, 0.91, 0.92, 0.93, 0.93, 0.94, 0.94, 0.95, 0.95, 0.96, 0.96, 0.97, 0.97, 0.97, 0.98, 0.98, 0.98, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
const BAY_SAU_039 = [0, 0, 0, 0, 0.1, 0.1, 0.1, 0.3, 0.4, 0.7, 1, 1.4, 1.9, 2.4, 2.9, 3.6, 4.4, 5.3, 6.2, 7.3, 8.5, 9.8, 11.2, 12.7, 14.4, 16.3, 18.3, 20.5, 22.9, 25.5, 28.3, 31.4, 34.6, 38.2, 42, 46.2, 50.6, 55.6, 60.8, 66.4, 72.6, 79.4, 86.5, 94.3, 102.6, 111.7, 121.3, 131.7, 143.1, 155.7, 169.5, 184.5, 200.8, 218, 236, 254.9, 274.7];
const MO_SAU_039 = [1, 1, 1, 1, 1, 1, 1, 1, 1, 0.99, 0.99, 0.98, 0.98, 0.98, 0.98, 0.98, 0.98, 0.98, 0.98, 0.98, 0.97, 0.97, 0.97, 0.96, 0.96, 0.95, 0.95, 0.94, 0.92, 0.9, 0.88, 0.85, 0.83, 0.81, 0.79, 0.77, 0.74, 0.72, 0.69, 0.66, 0.63, 0.6, 0.57, 0.53, 0.5, 0.46, 0.42, 0.37, 0.32, 0.27, 0.22, 0.17, 0.12, 0.09, 0.04, 0, 0];
const Y_CHOT_039 = [117.7, 104.3, 91.6, 80.3, 71.4, 64.3, 57.7, 52.2, 47.1, 42.7, 38.9, 35.6, 32.4, 29.3, 26.7, 24.4, 22.3, 20.2, 18.4, 16.8, 15.3, 13.8, 12.4, 11.1, 9.9, 8.8, 7.8, 7.1, 6.2, 5.6, 4.9, 4.4, 3.8, 3.1, 2.8, 2.4, 1.9, 1.6, 1.4, 1.2, 0.9, 0.6, 0.4, 0.2, 0.1, 0, 0, 0];
const RO_CHOT_039 = [0.25, 0.36, 0.51, 0.58, 0.64, 0.69, 0.73, 0.75, 0.78, 0.8, 0.82, 0.83, 0.86, 0.87, 0.88, 0.89, 0.91, 0.91, 0.92, 0.92, 0.93, 0.94, 0.95, 0.95, 0.96, 0.96, 0.97, 0.97, 0.97, 0.97, 0.98, 0.98, 0.98, 0.98, 0.98, 0.98, 0.99, 0.99, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
const BAY_CHOT_039 = [0, 0, 0, 0, 0, 0, 0, 0, 0.1, 0.4, 0.5, 0.8, 1.1, 1.4, 1.7, 2.2, 2.7, 3.1, 3.6, 4.3, 5, 5.9, 6.8, 7.8, 8.8, 9.9, 11.1, 12.5, 13.9, 15.6, 17.4, 19.2, 21.3, 23.5, 26, 28.6, 31.3, 34.4, 37.7, 41.3, 45.2, 49.4, 54.1, 59, 64.4, 70.3, 76.7, 83.8, 91.5, 100.1, 109.4, 119.7, 130.6, 142, 154];
const MO_CHOT_039 = [1, 1, 1, 1, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.98, 0.98, 0.97, 0.97, 0.96, 0.96, 0.95, 0.94, 0.93, 0.92, 0.91, 0.89, 0.88, 0.87, 0.85, 0.83, 0.81, 0.79, 0.77, 0.74, 0.72, 0.69, 0.66, 0.62, 0.58, 0.53, 0.48, 0.43, 0.37, 0.3, 0.25, 0.18, 0.1, 0, 0];
/** «BATHROOM» tắt phụt ba lần, mỗi lần hai khung 60. */
const TAT_039 = [11, 12, 15, 16, 19, 20];
const DUONG_039 = [
  { vao: troi038(Y_TO_039, RO_TO_039), bay: BAY_TO_039, mo: MO_TO_039 },
  { vao: troi038(Y_MANH_039, RO_MANH_039), bay: BAY_MANH_039, mo: MO_MANH_039 },
  { vao: troi038(Y_DAU_039, RO_DAU_039), bay: BAY_DAU_039, mo: MO_DAU_039 },
  { vao: troi038(Y_SAU_039, RO_SAU_039), bay: BAY_SAU_039, mo: MO_SAU_039 },
  { vao: troi038(Y_CHOT_039, RO_CHOT_039, TAT_039), bay: BAY_CHOT_039, mo: MO_CHOT_039 },
] as const;
type Duong039 = 0 | 1 | 2 | 3 | 4;
/** Số đường ghi ở `ra.D` để nhịp và lối ra nhận ra mảnh nào đi đường nào. */
const di039 = (d: Duong039): Partial<Mieng> => ({ ra: { tre: 0, D: d, het: 0, mu: 0 } });
const DAO_039: Mieng["ton"] = { dao: "#FCFCFC" }; // đảo thuần: màu hiện = 252 trừ màu nền
/** Dòng trong nhóm bốn: bề ngang mực phải đạt (đo bằng `beNgangNhom`, hẹp hơn mực thật chừng 2%), cỡ nhỏ nhất và lớn nhất, chân cách chân dòng trên, thụt trái (px gốc), loe (em). */
const DONG_039 = [
  { rong: 321.3, nho: 62, lon: 122, buoc: 61, lui: 36.8, loe: -0.018 },
  { rong: 327, nho: 45, lon: 90, buoc: 55.4, lui: 33, loe: -0.0072 },
  { rong: 301.2, nho: 64, lon: 132, buoc: 147.6, lui: 9.5, loe: -0.0048 },
  { rong: 319.1, nho: 40, lon: 80, buoc: 61, lui: 0, loe: -0.0117 },
] as const;
const RA_039: RaRieng = (g, _hang, r) => { const d = DUONG_039[(r?.D ?? 0) as Duong039]; return 2 * g >= d.bay.length ? null : { y: -tra(d.bay, 2 * g), nhoeY: nhoe60(d.bay, 2 * g), duc: tra(d.mo, 2 * g) }; };
/** Cụm trên vào trước 16 khung; «IN» rồi «THE» sau 2,5, dòng chốt sau «IN» 4,5 khung. */
const NHIP_039: KieuMo["nhip"] = (_i, m, j) => { const d = m.ra?.D ?? 0; return 16 * Math.floor(m.hang / 2) + (d === 4 ? 4.5 : d >= 2 ? 2.5 * Math.min(j, 2) : 0); };
/** Hai dòng thì lấy nhịp và vai của cụm dưới («IN THE / BATHROOM»); ba dòng trở lên đi từ đầu. */
const xenKe: KieuMo["dung"] = (cau) => {
  const coDau = cau.some((d) => co_(d, "khoa")); // có đánh dấu thì *từ khoá* là dòng lật màu
  const o = (i: number) => (cau.length === 2 ? i + 2 : i % 4);
  const lat = (d: Cum[], i: number) => (coDau ? co_(d, "khoa") : o(i) === 0 || o(i) === 3);
  return doc(cau.map((d, i, ca): HangXep => {
    const q = o(i); const D = DONG_039[q]; const s = loi(d);
    const tao = (co: number): Nhom => lat(d, i)
      ? chu(s, vai(q === 0 ? "denTo" : "denChot"), co, DUONG_039[q === 0 ? 0 : 4].vao, { ton: DAO_039, lop: 1, bong: null, loe: D.loe, ...di039(q === 0 ? 0 : 4) })
      : q === 1 || co_(d, "mem") ? chu(s, vai("denManh"), co, DUONG_039[1].vao, { lop: 5, bong: [0.031 * co, 0.026 * co, 0.017 * co, 0.34] /* gốc 2,7 / 2,3 / 1,5 ở cỡ thật, nhẹ hơn dòng dày */, loe: D.loe, ...di039(1) })
      : ngang(tuTrong(s).map((t, j) => chu(t, vai("denVua"), co, DUONG_039[j ? 3 : 2].vao, { lop: 5, loe: D.loe, ...di039(j ? 3 : 2) })), KHE_TU_039 * co);
    return { n: noRong(tao, D.rong, D.nho, D.lon).n, khe: 7, de: 26, deDau: 0, deNang: 0 /* chữ trắng đè lên dấu của dòng đảo màu lúc phòng tối là mất dấu */, buoc: i ? D.buoc : undefined, lui: D.lui, cacLui: [] };
  }));
};
const KHE_TU_039 = 0.143;

const GOC_PASTEL = { ra: raMo(4), raLech: () => 0, bong: BONG_NHO } as const;
export const KIEU: Record<string, KieuMo> = {
  "difference-lockup-converge": {
    nguon: "111 «your / Duplex / in Lehigh»; *từ khoá* từ dưới, _serif_ từ trái, dòng thường từ phải; nền làm tối 35%",
    bongDuoi: true, nhipGoc: true, dung: lockup, nhip: (_i, m) => LUC_HOI(m), ra: RA_HOI, /* dòng thường tan trước, rồi từ khoá, rồi serif */ raLech: (_i, _n, m) => (m.lop === LOP_HOI.thuong ? 0 : m.lop === LOP_HOI.khoa ? 2 : 4), bong: [3, 4, 4, 0.5],
  },
  "difference-pastel-keyword": {
    nhipGoc: true,
    nguon: "097 «Buyers / everyday», serif nghiêng xanh, sau đầu",
    dung: pastel({ to: vai("daoTiro"), coTo: 256.3, nho: vai("daoThua"), mau: [PASTEL.lam, PASTEL.ket, PASTEL.chanh], vao: LEN_CHAM, can: "trai", chop: true, tiLe: 0.26, nhoRieng: { co: 54.4, buoc: 45, lui: 8.4, vao: TRUOT_NHO, bong: [1, 1, 2, 0.2] } }), nhip: (_i, m) => (m.lop === 9 ? m.hang * 4 : m.hang === 0 ? 0 : 12 + m.hang), chop: [1], ...GOC_PASTEL, ra: RA_097,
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
    nhipGoc: true,
    nguon: "121 «wait»: một từ serif khổng lồ rơi nhẹ sau đầu, tắt cứng",
    dung: motTuKhongLo(vai("daoCastoro"), "castoro", 479.7, ROI_NHE, { ton: DAO_121 }), nhip: (_i, m) => (m.lop === 9 ? 0 : 6), ra: "cat", raLech: () => 0, bong: [0, 0, 0, 0],
  },
  "difference-type-behind-head-nay": {
    nguon: "046 «Press»: sans đậm nảy lò xo, đi cùng đĩa số <ChuDiaSo>",
    dung: motTuKhongLo("grotDam", vai("daoGrot6"), 250, NAY), nhip: (_i, m) => (m.lop === 9 ? 0 : 3), ra: "cat", raLech: () => 0, bong: [0, 0, 0, 0],
  },
  "difference-white-behind-head": {
    nhipGoc: true,
    gian: { grotDam: -0.065, grotNghieng: -0.065 }, // đo gốc 26/12: work/2026-12-24-chu-melissaorta/ma-89/gian-chu.tsv
    nguon: "020 «Like / Actually» nháy; dòng _viết tay_ vàng vắt chân từ to là 120 «Easy / For you»",
    dung: (cau, o) => (cau.some((d) => co_(d, "mem")) ? trangSauDau(false)(cau, o) : nhayDen(cau, o)), nhip: (_i, m) => m.hang * 10, chop: [1, 3], ra: RA_CHOP_TRUOC, raLech: () => -6, bong: [2, 4, 5, 0.2],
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
    nhipGoc: true,
    nguon: "011 «¡Atención / Lehigh / Acres»: trắng thường, nửa đảo, đảo hẳn",
    dung: nguc, nhip: (_i, m) => (m.hang ? 6.5 : 0), ra: RA_TAI_CHO, raLech: () => 0, bong: [2, 3, 5, 0.16],
  },
  "chest-date-sweep-pair": {
    nhipGoc: true,
    nguon: "011 cụm hai «Este *19* / de diciembre»: nối sau difference-blend-chest-stack; con số chớp tắt ba lần",
    dung: cumNoi(NOI.ngay, [117.8, 101.6], 0.744, [12, 14, 16]), nhip: (_i, m) => (m.hang ? 10.5 : 0), ra: raLuot(LUOT_NGAY, [0, 1]), raLech: () => -11.5, bong: [2, 3, 5, 0.16],
  },
  "chest-time-sweep-pair": {
    nhipGoc: true,
    nguon: "011 cụm ba «a las / *10* A.M»: câu chốt, hai dòng vào cùng lúc",
    dung: cumNoi(NOI.gio, [119.5, 101.6], 0.744), nhip: () => 0, ra: raLuot(LUOT_GIO, [0, 0]), raLech: () => -11.5, bong: [2, 3, 5, 0.16],
  },
  "difference-blend-over-scene": {
    nhipGoc: true,
    nguon: "038 «NOT / HERE»: từ to đảo màu đè chân từ nhỏ trắng, cắt lát theo khung cửa",
    dung: quaCanh, nhip: () => 0, ra: RA_038, raLech: () => -26, bong: [3.2, 3.2, 1.2, 0.3],
  },
  "light-switch-alternate-lines": {
    nhipGoc: true,
    nguon: "039 «Maybe / I left them / IN THE / BATHROOM»; dùng qua <BatDen> để có cú bật đèn",
    dung: xenKe, nhip: NHIP_039, ra: RA_039, raLech: (_i, _n, m) => [-34.5, -34.5, -28, -28, -27][m.ra?.D ?? 0], bong: [3.7, 3.7, 1.4, 0.35],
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
