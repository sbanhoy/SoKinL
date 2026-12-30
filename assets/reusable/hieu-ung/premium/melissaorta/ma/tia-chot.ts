// tia-chot.ts: bộ chữ 20 glow-rays-keyword, đo từng khung 30/12 trên gốc 081 «I've lost / listings», «because», «I'm too / honest» (29,97 hình/giây).
// Dòng nhỏ rơi từ trên xuống rồi thu nhỏ dần 8% quanh mép phải; từ chốt trượt từ trái sang, vọt nhẹ rồi đung đưa, phát quầng và chùm tia; hai cụm nối đi kèm.
import type { TrangThai, Vao } from "./dong";
import { type Cum, tuTrong } from "./khoa";
import { co_, loi } from "./do-nghe";
import type { KieuMo } from "./kieu";
import { type HangXep, type Mieng, type Nhom, beNgangNhom, chu, doc, hop, ngang } from "./xep";

const CO_NHO = 108.5; const CO_CHOT = 149.7; const CO_SAU = 99; const CO_MEM = 124.2;
/** Nội suy trong bảng mỗi ô một khung 30 hình/giây, hết bảng giữ số cuối. */
export const tra = (b: readonly number[], k: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(k))); const s = b[Math.min(b.length - 1, i + 1)]; return b[i] + (s - b[i]) * Math.min(1, Math.max(0, k - i)); };

/** Từ vừa ló: vệt nhiều bản chồng, khung sau gần tới nơi, khung thứ tư đứng yên. y tính từ chỗ yên, âm = còn ở trên. */
const LO_XUONG = { y: [-80, -6.5, -0.4, 0], vet: [102, 13, 4, 0], ro: [0.55, 0.92, 0.98, 1] };
const LO_LEN = { y: [61, 6.4, 1, 0], vet: [62, 10, 5, 0], ro: [0.34, 0.88, 0.96, 1] };
const lo = (b: typeof LO_LEN, k: number, ti: number): Partial<TrangThai> => { const vet = tra(b.vet, k) * ti; return { duc: tra(b.ro, k), ...(vet >= 20 ? { hopY: vet } : { nhoeY: vet / Math.sqrt(12) }) }; };

/** Cỡ cả khối theo khung kể từ từ đầu tiên. */
const THU = [1.11, 1.0787, 1.0527, 1.0379, 1.029, 1.0215, 1.0163, 1.0098, 1.0067, 1.0034, 1.001, 1.0004, 1];
/** Từ chốt kể từ lúc ló: ngang so với khung 20 của gốc (đã trừ phần do cả khối thu nhỏ). */
const CHOT_X = [-59.3, -28.9, -16, -5.5, 1.6, 5.7, 7.9, 7, 3.9, 0, -3.8, -7.5, -10, -11.4, -11.5, -10.8, -9.9, -8.4];
/** Cụm «sau»: cả khối đi chung một đường dọc, trồi lên, vọt nhẹ rồi trôi xuống. */
const SAU_Y = [108, 92.5, 80, 68, 55, 41.8, 29.6, 18.8, 9.4, 1.7, -3.9, -7.8, -10.2, -10.6, -9.6, -7.3, -3.9, 0, 4.7, 9.3, 14, 18.7, 22.8, 26.5, 29.5, 31.9, 33.3, 34.5, 34.8, 34.8, 34.1, 32.9];

/** neo: từ tâm khối tới điểm giữ nguyên khi dòng thu nhỏ, em của mảnh; tre: giờ ló, khung */
type MiengTia = Mieng & { neo?: readonly [number, number]; tre: number };
const thuNho = (k: number, o: number, m: Mieng) => { const T = tra(THU, k + o); const [nx, ny] = (m as MiengTia).neo ?? [0, 0]; const doi = m.co * (1 / T - 1); return { tiLe: T, x: nx * doi, y: ny * doi }; };
const vaoNho = (o: number, m: Mieng): Vao => ({ D: 1, r: 0.5, mo: 1, huong: "xuong", nhoe: 0, tuDo: (k) => {
  const ti = m.co / CO_NHO; const t = thuNho(k, o, m); return { ...lo(LO_XUONG, k, ti), ...t, y: t.y + tra(LO_XUONG.y, k) * ti };
} });
const vaoChot = (o: number, m: Mieng): Vao => ({ D: 1, r: 0.5, mo: 1, huong: "phai", nhoe: 0, tuDo: (k) => {
  const ti = m.co / CO_CHOT; const t = thuNho(k, o, m); return { ...t, x: t.x + tra(CHOT_X, k) * ti, duc: tra([0.86, 0.99, 1], k), hopX: tra([28, 11, 6, 0], k) * ti };
} });
const vaoSau = (o: number, m: Mieng): Vao => ({ D: 1, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo: (k) => {
  const ti = m.co / (m.vai.startsWith("castoro") ? CO_MEM : CO_SAU); return { ...lo(LO_LEN, k, ti), y: (tra(SAU_Y, k + o) + tra(LO_LEN.y, k)) * ti };
} });
const tat = (b: readonly number[]) => (g: number): Partial<TrangThai> | null => (g >= b.length - 1 - 1e-6 ? null : { duc: tra(b, Math.max(0, g)) });
const RA_NHO = tat([0.6, 0.05, 0]); const RA_CHOT = tat([1, 0.05, 0]); const RA_SAU = tat([0.55, 0]);

const tachTu = (d: Cum[]) => d.flatMap((c) => tuTrong(c.s));
/** Siết -0,081 của gốc chỉ hợp một từ không số: nhiều từ thì dính thành một, «12» dính nét, dấu của «iề» chạm chữ bên. */
const vaiChot = (s: string) => (/\d|\s|i[ếềểễệ]/.test(s.trim().normalize("NFC")) ? "vuongDamThoang" as const : "vuongDam" as const);
const canhGiua = (hang: HangXep[]): HangXep[] => { const rong = Math.max(...hang.map((h) => beNgangNhom(h.n))); return hang.map((h) => ({ ...h, lui: (rong - beNgangNhom(h.n)) / 2 })); };

export const tiaChot: KieuMo = {
  nguon: "081 «I've lost / listings»",
  dung: (cau) => {
    const iChot = cau.some((d) => co_(d, "khoa")) ? cau.findIndex((d) => co_(d, "khoa")) : cau.length - 1; let tre = 0; let chot = false;
    const khoi = doc(canhGiua(cau.map((d, i): HangXep => {
      if (i === iChot) { const n = chu(loi(d), vaiChot(loi(d)), CO_CHOT, vaoChot(0, { co: CO_CHOT } as Mieng), { phat: true, lop: 9, bong: null, tre: tre + (tre ? 1 : 0) } as Partial<MiengTia>); tre += 3; chot = true; return { n, khe: 5, /* số mà đè dòng trên thì đọc nhầm */ de: /\d/.test(loi(d)) ? -4 : 8, buoc: i ? 103.9 : undefined, cacLui: [] }; }
      const n = ngang(tachTu(d).map((s) => { const m = chu(s, "vuongManh", CO_NHO, vaoNho(0, { co: CO_NHO } as Mieng), { tre } as Partial<MiengTia>); tre += 2; return m; }), 38);
      return { n, khe: 8, de: 6, buoc: i ? (chot ? 118 : 96) : undefined, cacLui: [] };
    })));
    // điểm giữ nguyên khi cả khối thu nhỏ: mép phải của dòng nhỏ, cao 1,36 em trên chân dòng đó
    const h = hop(khoi); const tam = [(h.trai + h.phai) / 2, (Math.min(...khoi.mieng.map((m) => m.y - 0.7 * m.co)) + Math.max(...khoi.mieng.map((m) => m.y))) / 2];
    const nho = khoi.mieng.filter((m) => !m.phat); const cuoi = nho.length ? nho[nho.length - 1] : khoi.mieng[0]; const phai = hop(chu(cuoi.s, cuoi.vai, cuoi.co, cuoi.vao)).phai + cuoi.x;
    return { ...khoi, mieng: khoi.mieng.map((m) => { const neo = [(phai - tam[0]) / m.co, (cuoi.y - 1.36 * cuoi.co - tam[1]) / m.co] as const; return { ...m, neo }; }) };
  },
  nhipGoc: true, nhip: (_i, m) => (m as MiengTia).tre, raLech: () => 0, ra: "cat",
  theoTre: { vao: (o, m) => (m.phat ? vaoChot(o, m) : vaoNho(o, m)), ra: (g, _o, m) => (m.phat ? RA_CHOT(g) : RA_NHO(g)) },
  bong: [3, 4, 3, 0.28], tia: true,
};

/** «because»: một nhịp nối hiện thẳng, đứng yên, tắt thẳng. */
export const tiaNoi: KieuMo = {
  nguon: "081 «because»",
  dung: (cau) => doc(canhGiua(cau.map((d, i): HangXep => ({ n: chu(loi(d), "vuongVua", 98.8, { D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo: () => ({}) }, {}), khe: 8, de: 6, buoc: i ? 92 : undefined })))),
  nhip: () => 0, raLech: () => 0, ra: "cat", bong: [3, 4, 3, 0.28],
};

/** «I'm too / honest»: từng từ trồi lên, cả cụm nhún chung; dòng cuối serif nghiêng cài vào chân dòng trên. */
export const tiaSau: KieuMo = {
  nguon: "081 «I'm too / honest»",
  dung: (cau) => {
    let tre = 0; const hang = cau.map((d, i): Nhom => {
      const mem = i === cau.length - 1 && i > 0; const vai = mem ? "castoroTia" : "vuongVua"; const co = mem ? CO_MEM : CO_SAU;
      if (mem) { const n = chu(loi(d), vai, co, vaoSau(0, { co, vai } as Mieng), { tre } as Partial<MiengTia>); tre += 2; return n; }
      return ngang(tachTu(d).map((s) => { const m = chu(s, vai, co, vaoSau(0, { co, vai } as Mieng), { tre } as Partial<MiengTia>); tre += 2; return m; }), 23);
    });
    const rong = Math.max(...hang.map(beNgangNhom));
    return doc(hang.map((n, i): HangXep => ({ n, lui: i === hang.length - 1 && i > 0 ? 0 : Math.min(29, Math.max(0, rong - beNgangNhom(n) + 3.8)), khe: 5, de: 36, buoc: i ? (i === hang.length - 1 ? 73.5 : 88) : undefined, cacLui: [] })));
  },
  nhipGoc: true, nhip: (_i, m) => (m as MiengTia).tre, raLech: () => 0, ra: "cat",
  theoTre: { vao: (o, m) => vaoSau(o, m), ra: (g) => RA_SAU(g) },
  bong: [3, 4, 3, 0.28],
};
