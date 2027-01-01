// nhe-dam.ts: light-lead-in-then-bold-lockup, đo lại 01/01 theo gốc 114 «oh yeah / that's right» (29,97 hình/giây, 24/do-w.json, do-y.json, duong.json, mau-dong.json).
// Dòng mảnh trắng to 1,44 lần trồi rất chậm; từ vàng đầu tiên vào thì cả khối co về 1 trong 11 khung, các từ vàng trồi nhanh có nhoè dọc.
import type { Vao } from "./dong";
import { type Cum, tuTrong } from "./khoa";
import type { KieuMo } from "./kieu";
import { type TenVai, VAI, type Vai } from "./phong";
import { type HangXep, type Mieng, type Nhom, beNgangNhom, chu, doc, ngang } from "./xep";

const VAI_ND = {
  ndManh: { ho: "MoInter", net: 350, gian: -0.0275, ep: 0.93 },
  ndDam: { ho: "MoKhoiCao", net: 750, nghieng: true, gian: -0.0245, ep: 0.882 },
} as const satisfies Record<string, Vai>;
Object.assign(VAI, VAI_ND);
const vai = (t: keyof typeof VAI_ND) => t as unknown as TenVai;
const tra = (b: readonly number[], k: number) => { const t = Math.min(b.length - 1, Math.max(0, k)); const i = Math.floor(t); return b[i] + ((b[i + 1] ?? b[i]) - b[i]) * (t - i); };

/** px còn cách chỗ đứng, ở cỡ khối lúc yên. */
const TROI_MANH = [110.6, 99, 90.4, 82.8, 76.8, 70.9, 66.1, 61.4, 57.3, 53.3, 49.9, 46.5, 43.6, 40.6, 38, 35.3, 32.8, 30.4, 28.3, 26.3, 24.4, 22.7, 21, 19.3, 17.8, 16.4, 15.2, 13.8, 12.7, 11.3, 10.3, 9.3, 8.2, 7.4, 6.6, 5.8, 5, 4.3, 3.8, 3.3, 2.8, 2.5, 2.2, 2, 1.8, 1.6, 1.4, 1.1, 1, 0.9, 0.7, 0.5, 0.4, 0.2, 0.1, 0] as const;
/** Từ thứ hai trở đi: gần hơn một chút lúc đầu, tới nơi cùng kiểu. */
const TROI_MANH_SAU = [106.1, 95.7, 87.4, 80.6, 74.6, 69.2, 64.4, 59.9, 55.9, 52.2, 48.9, 45.6, 42.6, 39.8, 37.1, 34.6, 32.2, 30, 27.9, 26, 24.1, 22.4, 20.7, 19.2, 17.6, 16.2, 14.8, 13.6, 12.4, 11.2, 10.1, 9.3, 8.5, 7.9, 7.2, 6.3, 5.8, 5.4, 5, 4.7, 4.2, 3.6, 3.2, 2.9, 2.5, 2.1, 1.8, 1.5, 1.2, 0.9, 0.7, 0.5, 0.4, 0.2, 0.1, 0] as const;
const TROI_VANG = [[125.7, 92.4, 73.3, 57.4, 46.2, 35.8, 27.7, 20.6, 14.9, 11.1, 7.8, 4.9, 2.6, 1.4, 0.4, 0.1, 0], [113.3, 88, 68.8, 55, 43.2, 33.6, 26, 19.5, 14.3, 9.8, 6.5, 4, 2, 0.8, 0.1, 0]] as const;
const RO_MANH = [0.08, 0.16, 0.23, 0.3, 0.35, 0.39, 0.433, 0.47, 0.5, 0.53, 0.555, 0.578, 0.6, 0.62, 0.641, 0.661, 0.68, 0.699, 0.717, 0.73, 0.743, 0.755, 0.768, 0.78, 0.794, 0.809, 0.825, 0.84, 0.851, 0.862, 0.873, 0.88, 0.886, 0.891, 0.9, 0.908, 0.915, 0.919, 0.924, 0.928, 0.934, 0.94, 0.945, 0.95, 0.955, 0.959, 0.963, 0.967, 0.972, 0.976, 0.98, 1] as const;
const RO_VANG = [[0.25, 0.46, 0.62, 0.72, 0.78, 0.81, 0.87, 0.91, 0.94, 0.97, 0.985, 1], [0.4, 0.54, 0.66, 0.73, 0.81, 0.83, 0.9, 0.94, 0.97, 0.98, 0.99, 1]] as const;
const NHOE_VANG = [15, 14, 11.5, 9, 6.5, 5, 4, 3.2, 2.4, 1.7, 1.2, 0.8, 0.4, 0] as const;
/** Từ vàng sau: nét lại sớm hơn một chút. */
const NHOE_VANG_SAU = [14, 9.5, 7, 5.2, 4.3, 3.4, 2.6, 2, 1.4, 0.9, 0.6, 0.3, 0] as const;
const vao = (d: readonly number[], ro: readonly number[], nhoe?: readonly number[]): Vao => ({ D: d[0], r: 0.9, mo: 10, huong: "len", nhoe: 0, tuDo: (k) => ({ y: tra(d, k), duc: tra(ro, k), nhoeX: nhoe ? 0.45 * tra(nhoe, k) : 0, nhoeY: nhoe ? tra(nhoe, k) : 0 }) });
const VAO_MANH = [vao(TROI_MANH, RO_MANH), vao(TROI_MANH_SAU, RO_MANH)] as const;
const VAO_VANG = [vao(TROI_VANG[0], RO_VANG[0], NHOE_VANG), vao(TROI_VANG[1], RO_VANG[1], NHOE_VANG_SAU)] as const;

/** Cỡ cả khối theo khung, khung 0 = ba khung trước lúc từ vàng đầu tiên vào. */
const CO_KHOI = [1.4388, 1.4338, 1.4259, 1.4101, 1.3066, 1.1904, 1.1112, 1.0588, 1.0304, 1.0147, 1.0093, 1.0051, 1] as const;
const TO_DAU = CO_KHOI[0] - 1;
/** Tâm co ở gốc (536, 1102), cao hơn giữa khối lúc yên bấy nhiêu px. */
const LECH_TAM = [-8, -99] as const;

/** Màu vàng của CẢ HÀNG đo từ gốc: 16 ô từ mép trái sang mép phải, ở khung 15, 21, 25 kể từ lúc từ vàng đầu vào. */
const VANG = ["fad653fad653f9d653f9d855fae563fae766f9e462f9e05feed85efbe866fae766fbe262fadd5cfad04efac947f9c745", "f9d14dfad14cf9d34ff9d651fae05dfae764fae663fbe360fbe563fbe866fae766fbe262fbdd5cfad04efac946f9c744", "f9d04cfad04bf9d04cf8d14cf9d34efadb57fbe360fbe25ffce15efbe260fae15ffbdc5bfbd856fbd04dfac945f9c742"];
const VANG_KHUNG = [15, 21, 25] as const;
const O = 16;
const kenh = (b: string, o: number) => [0, 2, 4].map((j) => parseInt(b.slice(6 * o + j, 6 * o + j + 2), 16));
const mauVang = (k: number) => {
  const i = k < VANG_KHUNG[1] ? 0 : 1; const t = Math.min(1, Math.max(0, (k - VANG_KHUNG[i]) / (VANG_KHUNG[i + 1] - VANG_KHUNG[i])));
  return Array.from({ length: O }, (_, o) => { const [a, b] = [kenh(VANG[i], o), kenh(VANG[i + 1], o)]; return `rgb(${a.map((v, j) => (v + (b[j] - v) * t).toFixed(1)).join(",")})`; });
};
/** Chuyển sắc của một từ: cắt đúng khúc từ đó chiếm trong hàng. Mốc tính bằng em nên khối phóng hay co vẫn khớp; 0,35 = đệm hai bên của thẻ chữ. */
const ruotVang = (trai: number, rong: number, x: number, co: number, tre: number) => (nay: number) => `linear-gradient(90deg,${mauVang(nay + tre).map((m, o) => `${m} ${(0.35 + (trai + (rong * o) / (O - 1) - x) / (co * VAI_ND.ndDam.ep)).toFixed(3)}em`).join(",")})`;

const CO_MANH = 151, CO_DAM = 176.1;
const KHE_MANH = 0.2 * CO_MANH, KHE_DAM = 0.177 * CO_DAM;
/** Dòng mảnh đứng lệch trái so với giữa hàng vàng bấy nhiêu px. */ const LECH_MANH = 5;
const VANG_VAO = 40; // khung từ lúc dòng mảnh vào tới lúc dòng vàng vào, khi cả câu vào một phát
type MiengTre = Mieng & { tre?: number };
const dongVang = (ws: string[], dau: number): Nhom => {
  const n = ngang(ws.map((t, j) => chu(t, vai("ndDam"), CO_DAM, VAO_VANG[Math.min(j, 1)], { soTu: 1, tre: dau + 6 * j, bong: null, lop: 5 } as Partial<MiengTre>)), KHE_DAM);
  const trai = Math.min(...n.mieng.map((m) => m.x)); const rong = beNgangNhom(n);
  return { ...n, mieng: n.mieng.map((m, j) => { const ham = ruotVang(trai, rong, m.x, CO_DAM, 6 * j); return { ...m, ton: { ruot: ham(0), doi: ham } }; }) };
};
const dung: KieuMo["dung"] = (cau: Cum[][]) => {
  const dong = cau.map((d) => tuTrong(d.map((c) => c.s).join(" ")));
  const cuoi = dong.length - 1; const soManh = dong.slice(0, cuoi).flat().length; const dau = cuoi === 0 ? 0 : Math.max(VANG_VAO, 6 * soManh + 12);
  let i = 0;
  const hang = dong.map((ws, li) => (li === cuoi ? dongVang(ws, dau) : ngang(ws.map((t) => { const j = i++; return chu(t, vai("ndManh"), CO_MANH, VAO_MANH[Math.min(j, 1)], { soTu: 1, tre: 6 * j, bong: null, lop: 1 } as Partial<MiengTre>); }), KHE_MANH)));
  const rong = Math.max(...hang.map(beNgangNhom));
  return doc(hang.map((n, li): HangXep => ({ n, lui: (rong - beNgangNhom(n)) / 2 - (li === cuoi ? 0 : LECH_MANH), khe: 5, de: li === cuoi ? 0.14 * CO_DAM : 0, deDau: li === cuoi ? 0.14 * CO_DAM : undefined, deNang: 0.05 * CO_DAM /* dòng mảnh luôn nằm sau dòng vàng; có dấu nặng thì hàng vàng lùi xuống cho thấy dấu */, cat: li === cuoi ? 6 : undefined, buoc: li === cuoi ? 114.5 : 0.84 * CO_MANH, cacLui: [] })));
};

export const nheDam: KieuMo = {
  nguon: "114 «oh yeah / that's right», bản tiếng Việt",
  dung,
  nhip: (_i, m) => (m as MiengTre).tre ?? 0, nhipGoc: true,
  ra: "cat", raLech: () => 0, bong: [0, 0, 0, 0], nhoeKhoi: 0.2,
  khoi: (k, _het, o) => {
    if (!o || o.cuoi <= 0) return {};
    const T = 1 + ((tra(CO_KHOI, k - o.cuoi + 3) - 1) / TO_DAU) * Math.min(TO_DAU, Math.max(0, o.toiDa - 1));
    return { tiLe: T, x: (1 - T) * LECH_TAM[0] * o.k, y: (1 - T) * LECH_TAM[1] * o.k };
  },
};
