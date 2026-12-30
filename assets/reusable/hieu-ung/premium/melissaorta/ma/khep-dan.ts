// khep-dan.ts: bộ chữ 18 loose-to-tight-type-mix, đo từng khung 30/12 trên gốc 082 «and I actually / okay with / that» (29,97 hình/giây).
// Sáu từ, sáu kiểu nét, mỗi từ một đường: trồi từ dưới lên nhanh rồi trôi rất chậm, đồng thời đưa ngang từ trái sang; ba dòng thưa rồi khép vào nhau.
import type { TrangThai, Vao } from "./dong";
import { type Cum, tuTrong } from "./khoa";
import type { KieuMo } from "./kieu";
import { type HangXep, type Mieng, type Nhom, beNgangNhom, chu, doc, doi, ngang } from "./xep";

type Giong = "manh" | "dam" | "trong" | "sit" | "mem" | "chot";
type Duong = {
  /** px so với chỗ xếp (khung 44 của gốc), mỗi ô một khung 30 hình/giây kể từ lúc từ ló */ x: readonly number[]; y: readonly number[];
  ro: readonly number[]; /** độ dài vệt nhoè dọc, px */ nhoe: readonly number[];
  /** năm khung lúc ra: [ngang, dọc], cộng vào chỗ đang đứng */ ra: readonly [readonly number[], readonly number[]];
};
const DUONG: Record<Giong, Duong> = {
  manh: { x: [-29.1, -32.2, -29, -25.5, -21.7, -17.9, -14.1, -10.4, -6.7, -3.2, -0.01, 2.9, 5.4, 7.5, 9.3, 10.7, 11.7, 12.3, 12.6, 12.6, 12.2, 11.7, 10.9, 9.9, 8.7, 7.4, 6.1, 4.8, 3.5, 1.9, -0.19, -2.1, -2.8],
    y: [321.6, 221, 154.4, 120.2, 101.2, 89.2, 80.6, 72.4, 64.4, 56.5, 48.8, 41.5, 34.5, 27.9, 21.7, 16.2, 11.2, 6.8, 3, -0.26, -2.9, -4.8, -6.3, -7.1, -7.4, -7.2, -6.5, -5.4, -3.9, -2, 0.25, 2.9, 5.5],
    ro: [0.1, 0.54, 0.7, 0.93, 0.93, 1], nhoe: [58.8, 49.9, 22.7, 10.1, 2, 0],
    ra: [[5.6, 13.3, 11, -8.9, -19.3], [-1.6, -6.3, -5.2, 8.2, 21.8]] },
  dam: { x: [-40.5, -38.5, -34.6, -30.4, -25.9, -21.3, -16.8, -12.3, -8.1, -4.1, -0.49, 2.7, 5.5, 7.8, 9.6, 10.9, 11.7, 12.2, 12.1, 11.7, 11, 10.1, 8.8, 7.4, 5.9, 4.3, 2.4, -0.07, -2.3, -3.3],
    y: [341, 255.8, 176.9, 140.2, 118, 104, 93.5, 83.7, 74.1, 64.8, 55.8, 47.2, 39.1, 31.6, 24.8, 18.7, 13.2, 8.5, 4.5, 1.39, -0.99, -2.6, -3.5, -3.7, -3.3, -2.3, -1.04, 0.4, 2.7, 5.8],
    ro: [0.15, 0.8, 1], nhoe: [57.5, 51.5, 17.9, 5.1, 0.69, 0.92, 0.52],
    ra: [[5.6, 13, 10.6, -10.2, -20.8], [2.5, 2, 0.94, 4.8, 8.1]] },
  trong: { x: [-38, -36, -30.5, -28, -23.7, -19.5, -15.4, -11.4, -7.6, -4.1, -0.84, 1.9, 4.2, 6, 7.4, 8.4, 8.9, 9.1, 8.9, 8.3, 7.4, 6.4, 5.2, 3.9, 2.2, -0.14, -2.3, -3.2],
    y: [330, 222, 157, 121.4, 101.5, 88.1, 78.9, 70.1, 61.7, 53.5, 45.4, 37.7, 30.5, 23.7, 17.6, 12.4, 7.9, 4.1, 1.22, -0.93, -2.6, -3.7, -4.2, -4.1, -2.9, -0.96, 0.41, 1.9],
    ro: [0.3, 0.62, 0.93, 0.96, 1], nhoe: [85, 46, 22.8, 8.1, 0.41, 0, 2.6, 0],
    ra: [[5.6, 12.9, 10, -10, -20.9], [-0.32, -3.7, -3.6, 7, 17]] },
  sit: { x: [-44.4, -40.3, -35.3, -30.1, -24.9, -19.7, -14.7, -10, -5.8, -2, 1.22, 3.9, 5.9, 7.4, 8.3, 8.7, 8.6, 7.9, 7, 5.8, 4.3, 2.4, -0.1, -2.6, -4],
    y: [258.9, 191.8, 149.4, 125.1, 109.2, 97, 86.1, 75.4, 65, 55.1, 45.8, 37.2, 29.3, 22.3, 16.4, 11.3, 7, 3.7, 1.37, -0.07, -0.71, -0.6, 0.33, 2.1, 4.3],
    ro: [0.27, 0.76, 0.83, 0.98, 1], nhoe: [46.8, 28, 11.2, 4.1, 0],
    ra: [[4.1, 10.1, 7.6, -9.8, -18.1], [-0.28, -3.3, -2.8, 7.9, 18.6]] },
  mem: { x: [-45.2, -43.6, -37.6, -31.5, -26.2, -21.4, -17, -12.8, -8.9, -5.5, -2.5, 0.12, 2.1, 3.4, 4.3, 4.6, 4.6, 4.2, 3.4, 2, -0.08, -2.2, -3.4],
    y: [303.9, 224.1, 160.6, 125, 103.3, 89.4, 79, 69.2, 60.1, 51.2, 42.8, 35, 27.9, 21.7, 16.3, 11.7, 8, 5, 3, 1.5, 0.57, 0.98, 2.5],
    ro: [0.25, 0.72, 0.96, 1], nhoe: [54.5, 39.5, 18.3, 6.4, 2.5, 0],
    ra: [[4.2, 10.6, 8.1, -9.5, -17.5], [1.22, -0.49, -2.5, 2.4, 5.9]] },
  chot: { x: [-40.1, -39, -36.8, -32.4, -27.4, -22.4, -17.7, -13.4, -9.4, -6, -3.3, -1.27, 0.33, 1.27, 1.6, 1.18, -0.07, -1.5, -2.6],
    y: [240.2, 188.7, 151.3, 116.7, 95.2, 80.6, 69.6, 59.3, 49.6, 40.4, 32, 24.4, 17.8, 12, 7.2, 3.3, 0.39, -1.35, -2.1],
    ro: [0.2, 0.65, 0.94, 1], nhoe: [48.5, 32.5, 18.5, 4.2, 2.4, 0.25],
    ra: [[3.2, 8.3, 6.7, -8.4, -13.5], [-1.43, -5.4, -8, 1.1, 8]] },
};
/** Lúc ra: gốc tan trong cú loé sáng của cảnh; ở đây chữ tự mờ trong năm khung để cảnh không loé vẫn hết chữ gọn. */
const RA_RO = [1, 1, 1, 0.97, 0.9, 0.62, 0] as const;
/** Hai khung cuối cả khối ngả ngược chiều kim đồng hồ và văng sang trái, độ (khớp cả khối ở khung 49-51 của gốc). */
const RA_XOAY = [0, 0, 0, -0.4, -1.9, -3.6] as const;
const tra = (b: readonly number[], f: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(f))); const s = b[Math.min(b.length - 1, i + 1)]; return b[i] + (s - b[i]) * Math.min(1, Math.max(0, f - i)); };
const vao = (g: Giong): Vao => ({ D: DUONG[g].y[0], r: 0.82, mo: 4, huong: "len", nhoe: 0, tuDo: (k) => { const d = DUONG[g]; return { x: tra(d.x, k), y: tra(d.y, k), duc: tra(d.ro, k), nhoeY: tra(d.nhoe, k) / Math.sqrt(12) }; } });
const VAO_KD: Record<Giong, Vao> = { manh: vao("manh"), dam: vao("dam"), trong: vao("trong"), sit: vao("sit"), mem: vao("mem"), chot: vao("chot") };
const ra = (g: number, v: Giong): Partial<TrangThai> | null => {
  if (g >= RA_RO.length - 1 - 1e-6) return null;
  const [x, y] = DUONG[v].ra;
  return { x: tra([0, ...x], g), y: tra([0, ...y], g), duc: tra(RA_RO, g), xoay: tra(RA_XOAY, g) };
};

/** vai chữ, cỡ px, chân lệch so với chân dòng, giờ ló (khung) của từ đầu mang giọng này */
const CHU: Record<Giong, { vai: Mieng["vai"]; co: number; chan: number; gio: number }> = {
  manh: { vai: "khepManh", co: 96.1, chan: 15.9, gio: 0 }, trong: { vai: "phangManh", co: 112, chan: 7.8, gio: 5 }, dam: { vai: "khepDam", co: 105.2, chan: 0, gio: 3 },
  sit: { vai: "khepSit", co: 116.3, chan: -9.2, gio: 8 }, mem: { vai: "castoroKhep", co: 129.9, chan: 0, gio: 10 }, chot: { vai: "phang", co: 121.1, chan: 0, gio: 14 },
};
type MiengKD = Mieng & { giong: Giong; tre: number };
const giongCua = (m: Mieng) => (m as MiengKD).giong;
/** Dòng đầu: từ đầu mảnh, từ cuối (hoặc *từ khoá*) đậm, ở giữa nét vừa và vào SAU từ đậm như «I». Dòng giữa: mảnh rồi serif nghiêng. Dòng cuối: nét vừa. */
const chiaGiong = (tu: Array<{ khoa: boolean }>, dong: number, soDong: number): Giong[] => tu.map((t, j) => {
  if (dong > 0) return dong === soDong - 1 ? "chot" : j === 0 ? "sit" : "mem";
  const coKhoa = tu.some((x) => x.khoa);
  return (coKhoa ? t.khoa : j === tu.length - 1) ? "dam" : j === 0 ? "manh" : "trong";
});
const khe = (truoc: Mieng, nay: Mieng, dong: number) => (giongCua(truoc) === giongCua(nay) ? 0.21 * Math.min(truoc.co, nay.co) : dong === 0 ? (giongCua(truoc) === "manh" ? 37 : 23) : /[yvr]$/.test(truoc.s) ? 0 : 16);

const loiHang = (n: Nhom) => n.mieng.map((m) => m.s).join(" ").normalize("NFD");
/** Dấu hỏi dòng dưới, dấu nặng dòng trên mà chỉ hở một sợi thì đọc nhầm sang dòng kia («chỉ» trên «tỷ» thành «chị»): nới dọc, không dời ngang (dời thì dấu hỏi thành dấu phẩy).
 * Dòng dưới có số thì đuôi g, y không được cắt vào số. Các dấu khác giữ mức khép của gốc. */
const neDau = (tren: Nhom | undefined, nay: Nhom): Partial<HangXep> => ({
  ...(tren && (loiHang(nay).includes("\u0309") || loiHang(tren).includes("\u0323")) ? { deDau: -16, deNang: -16, cacLui: [] } : {}),
  ...(tren && /\d/.test(loiHang(nay)) ? { de: -4, cat: undefined, cacLui: [] } : {}),
});
export const khepDan: KieuMo = {
  nguon: "082 «and I actually / okay with / that»",
  dung: (cau: Cum[][], o) => {
    const hang = cau.map((d, i): Nhom => {
      const tu = d.flatMap((c) => tuTrong(c.s).map((s) => ({ s, khoa: c.loai === "khoa" }))); const giong = chiaGiong(tu, i, cau.length);
      return tu.reduce<Nhom | null>((n, { s }, j) => {
        const g = giong[j]; const c = CHU[g]; const thu = giong.slice(0, j).filter((x) => x === g).length;
        const m = doi(chu(s, c.vai, c.co, VAO_KD[g], { giong: g, tre: c.gio + thu * 1.5 } as Partial<Mieng>), 0, c.chan);
        return n ? ngang([n, m], khe(n.mieng[n.mieng.length - 1], m.mieng[0], i)) : m;
      }, null) as Nhom;
    });
    const rong = Math.max(...hang.map(beNgangNhom));
    const LUI = [0, 76, 213 + (o.luiDuoi ?? 0)];
    const lui = hang.map((n, i) => Math.max(0, Math.min(LUI[i === cau.length - 1 && i > 0 ? 2 : Math.min(i, 1)], rong - beNgangNhom(n))));
    return doc(hang.map((n, i): HangXep => ({ n, lui: lui[i], khe: 6, de: 20, cat: 6, buoc: i ? (i === 1 ? 97.9 : 99.2) : undefined, ...neDau(hang[i - 1], n) })));
  },
  nhipGoc: true, nhip: (_i, m) => (m as MiengKD).tre, raLech: () => 0, ra: "cat",
  theoTre: { vao: (_o, m) => VAO_KD[giongCua(m)], ra: (g, _o, m) => ra(Math.max(0, g), giongCua(m)) },
  bong: [5.8, 3.2, 3.2, 0.34],
};
