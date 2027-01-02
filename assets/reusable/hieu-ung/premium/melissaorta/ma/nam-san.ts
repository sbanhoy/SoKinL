// nam-san.ts: chữ nằm bẹp trên sàn, hai dòng (066), đo 02/01/2027 ở đủ 60 hình/giây: work/2026-12-27-ttg-pro/dong/40
// Mỗi dòng chụm phối cảnh riêng: dòng dưới theo đúng mặt `dan`, dòng trên cao gần gấp đôi và chụm mạnh hơn.
import { co_, loi, tachKyTu } from "./do-nghe";
import type { RaRieng, TrangThai, Vao } from "./dong";
import type { Cot, Cum } from "./khoa";
import type { KieuMo } from "./kieu";
import { type HangXep, type Mieng, type Nhom, beNgangNhom, doc, doi, gop, hop } from "./xep";

const HOA = (s: string) => s.toLocaleUpperCase("vi");
const kep = (x: number) => Math.min(1, Math.max(0, x));
/** Bảng [khung 60 hình/giây, trị số], ngoài bảng thì giữ đầu hoặc cuối. */
const noi = (b: ReadonlyArray<readonly [number, number]>, k: number): number => {
  if (k <= b[0][0]) return b[0][1];
  const j = b.findIndex(([x]) => x >= k);
  if (j < 0) return b[b.length - 1][1];
  const [[x0, y0], [x1, y1]] = [b[j - 1], b[j]];
  return y0 + ((y1 - y0) * (k - x0)) / (x1 - x0);
};
/** Cả dòng thu từ to về đúng cỡ quanh giữa dòng và trượt về phía người xem; y tính theo em. Khung 0 = chữ đầu ló ra. */
type Duong = { co: ReadonlyArray<readonly [number, number]>; y: ReadonlyArray<readonly [number, number]>; /** chữ còn mờ nằm xa thêm, em */ xa: number; /** khung ló ra của chữ cuối dòng (chữ đầu = 0) */ lo: number; /** khung rõ hẳn theo chỗ đứng r: a + b r + c r² */ ro: readonly [number, number, number] };
const DUOI: Duong = {
  co: [[0, 1.14], [6, 1.114], [9, 1.082], [12, 1.064], [15, 1.046], [18, 1.029], [21, 1.02], [24, 1.016], [27, 1.011], [30, 1.007], [33, 1.002], [36, 1]],
  y: [[0, -0.33], [6, -0.267], [9, -0.233], [12, -0.2], [15, -0.154], [18, -0.117], [21, -0.083], [24, -0.063], [27, -0.042], [30, -0.025], [33, -0.008], [36, 0]],
  xa: 0.158, lo: 12.5, ro: [10.5, 15, 14],
};
const TREN: Duong = {
  co: [[0, 1.13], [6, 1.09], [9, 1.053], [12, 1.029], [15, 1.01], [18, 1.003], [21, 1]],
  y: [[0, -0.27], [6, -0.2], [9, -0.142], [12, -0.1], [15, -0.079], [18, -0.062], [21, -0.038], [24, -0.025], [27, -0.012], [30, -0.006], [33, 0]],
  xa: 0.125, lo: 12, ro: [10.5, 10, 15],
};
/** Độ chụm riêng của dòng trên, so với mặt sàn của dòng dưới. */
const CHUM = { ep: 1.89, sau: 0.2816 } as const;
const batDau = (d: Duong, r: number) => d.lo * r;
/** r = chỗ đứng trong dòng, 0 = mép trái, 1 = mép phải; xa = cách giữa dòng, em. */
const nam = (d: Duong, r: number, xa: number): Vao => {
  const bd = batDau(d, r); const het = d.ro[0] + d.ro[1] * r + d.ro[2] * r * r;
  const tuDo = (k: number): Partial<TrangThai> => {
    const t = bd + 2 * k; const duc = kep((t - bd) / (het - bd)) ** 1.8; const co = noi(d.co, t);
    return { duc, x: xa * (co - 1), y: noi(d.y, t) - d.xa * (1 - duc), co };
  };
  return { D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo };
};
/** Gắn đường vào và phối cảnh riêng cho từng ký tự của một dòng. */
const ganSan = (n: Nhom, d: Duong, chum: { ep: number; sau: number }): Nhom => {
  const o = hop(n); const giua = (o.trai + o.phai) / 2; const rong = Math.max(1, o.phai - o.trai); const cuoi = Math.max(1, n.mieng.length - 1);
  return { ...n, mieng: n.mieng.map((m): Mieng => {
    const r = n.mieng.length > 1 ? kep((m.x - o.trai) / Math.max(1, n.mieng[cuoi].x - o.trai)) : 0;
    const tam = kep((m.x - o.trai + 0.35 * m.co) / rong);
    return { ...m, vao: nam(d, r, ((tam - 0.5) * rong) / m.co), san: { ...chum, giua: (giua - m.x) / m.co, bd: batDau(d, r) / 2 } };
  }) };
};
/** Mực thật của dòng chụm: cao, thấp đổi theo ep và độ chụm, để khối đo đúng chỗ nó chiếm. */
const phongCot = (c: Cot, co: number): Cot => {
  const s = CHUM.sau / co; const len = (v: number) => (v > 0 ? (CHUM.ep * v) / (1 - Math.min(0.6, s * v)) : v * CHUM.ep); const xuong = (v: number) => (v > 0 ? (CHUM.ep * v) / (1 + s * v) : v * CHUM.ep);
  return { ...c, tren: c.tren.map(len), duoi: c.duoi.map(xuong), tTren: (c.tTren ?? c.tren).map(len), tDuoi: (c.tDuoi ?? c.duoi).map(xuong) };
};
const TRANG: Mieng["ton"] = { mau: "#F4FBFB" }; const DEN: Mieng["ton"] = { mau: "#030405" };
const CO = 200;
/** chân dòng trên cao hơn chân dòng dưới, bề ngang hai dòng của gốc (cỡ 200) */
const GOC = { chan: -226.5, coTren: 290, tren: 2998, duoi: 1870.5, lech: 20 } as const;
const dong = (d: Cum[], vai: "sanDam" | "sanXa", co: number): Nhom => tachKyTu(HOA(loi(d)), vai, co, { D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0 }, { ton: co_(d, "khoa") ? DEN : TRANG, bong: null });
const haiDong = (tren: Cum[], duoi: Cum[]): Nhom => {
  const d = dong(duoi, "sanDam", CO); const od = hop(d);
  // trên màn hình hai dòng rộng gần bằng nhau; chữ dài ngắn khác gốc thì dòng trên co giãn theo, có chặn
  const thu = dong(tren, "sanXa", GOC.coTren); const k = Math.min(1.15, Math.max(0.62, ((od.phai - od.trai) * GOC.tren) / GOC.duoi / beNgangNhom(thu)));
  const co = GOC.coTren * k; const t0 = dong(tren, "sanXa", co); const t = { ...ganSan(t0, TREN, CHUM), cot: phongCot(t0.cot, co) }; const ot = hop(t);
  const y = Math.min(GOC.chan, od.dinh - 10 - ot.day); // dấu Việt của dòng dưới, dấu nặng của dòng trên: dòng trên lùi ra xa
  const x = (od.trai + od.phai) / 2 - (ot.trai + ot.phai) / 2 + GOC.lech * k;
  return gop([doi(t, x, y), { ...ganSan(d, DUOI, { ep: 1, sau: 0 }), mieng: ganSan(d, DUOI, { ep: 1, sau: 0 }).mieng.map((m) => ({ ...m, hang: 1 })) }]);
};
const nhieuDong = (cau: Cum[][]): Nhom => {
  const hang = cau.map((c) => ganSan(dong(c, "sanDam", CO), DUOI, { ep: 1, sau: 0 })); const rong = Math.max(...hang.map(beNgangNhom));
  return doc(hang.map((n, i): HangXep => ({ n, khe: i ? 40 : 0, deNang: 0, lui: (rong - beNgangNhom(n)) / 2 })));
};
/** Cú loé trắng xoá chữ trong 7 khung 60 hình/giây, nhoè nhẹ ngay khung đầu. */
const TAT = [1, 0.95, 0.84, 0.56, 0.33, 0.25, 0.06];
const raSan: RaRieng = (g) => { const i = 2 * g; if (i >= TAT.length) return null; const a = Math.floor(i); const nhoe = Math.min(3, 1.5 * (i + 1)); return { duc: TAT[a] + ((TAT[a + 1] ?? 0) - TAT[a]) * (i - a), nhoeX: nhoe, nhoeY: nhoe }; };

export const NAM_SAN: KieuMo = {
  nguon: "066 «SOUGHT - AFTER / NEIGHBORHOODS» trên sàn: hai dòng vào cùng lúc, mỗi dòng sáng dần từ trái sang phải, vừa thu về đúng cỡ vừa trượt về phía người xem",
  dung: (cau) => (cau.length === 2 ? haiDong(cau[0], cau[1]) : nhieuDong(cau)),
  nhipGoc: true, nhip: (_i, m, j) => m.san?.bd ?? j, ra: raSan, raLech: () => 0, bong: [0, 0, 0, 0],
};
