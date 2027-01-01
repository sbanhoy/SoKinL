// the-chu-de.ts: kiểu 28 «themed-three-font-stack» (gốc 054 «that's just / A BUNCH OF / HOCUS POCUS»), đo lại từng khung 60 hình/giây 01/01/2027.
// Câu: «cứ như|Ở TRONG MƠ|HOÀN HẢO». Dòng đầu Poppins 800 trắng; các dòng giữa font Sáp Chảy (từ ngoài trắng, từ giữa đen); dòng cuối font Xoắn Ốc tím. Giọt sáp, xoắn ốc, đuôi vẩy nằm sẵn trong font.
// Chuyển động tách làm hai: cả khối phóng theo máy quanh điểm giữa khung hình (0,74 lên 1), và mỗi từ trồi từ dưới lên theo bảng của dòng mình. Lúc ra, từng từ trôi lên nhanh dần rồi tan.
import { oBang60 } from "./bang-60";
import type { TrangThai, Vao } from "./dong";
import { type Cot, type Cum, doiCot, tuTrong } from "./khoa";
import { doChu } from "./phong";
import type { KieuMo } from "./kieu";
import BANG from "./the-chu-de.json";
import { type HangXep, type Mieng, type Nhom, beNgangNhom, chu, doc, doi, ngang } from "./xep";

type Dong = "dau" | "giua" | "cuoi";
/** Mỗi từ: cỡ chữ, hạ thấp so với chân dòng (px), giờ vào cách từ trước (khung 60 hình/giây); từ dư lấy số và bảng của từ cuối. */
type SoTu = { co: number; ha: number; cach: number };
const TU: Record<Dong, readonly SoTu[]> = {
  dau: [{ co: 127.6, ha: 7.8, cach: 0 }, { co: 125.8, ha: 0, cach: 5.5 }],
  giua: [{ co: 147.2, ha: 3.6, cach: 4.7 }, { co: 143.9, ha: 0, cach: 4.3 }, { co: 141.6, ha: 2.7, cach: 4 }],
  cuoi: [{ co: 159.4, ha: -0.2, cach: 13 }, { co: 161.3, ha: 0, cach: 8 }],
};
const VAI = { dau: "popDam", giua: "sapChay", cuoi: "xoanOc" } as const;
/** Khe mực giữa hai từ; dời tâm dòng so với tâm dòng cuối; chân dòng cách chân dòng trên (px). */
const KHE = { dau: [17.5], giua: [35.3, 23.6], cuoi: [19.2] };
const LECH = { dau: -6.7, giua: 11.5, cuoi: 0 };
const CHAN = { dau: 0, giua: 122.3, cuoi: 119.5 };
const TIM = "#930F8D";
const TRANG = "#FBFBFB";
/** Điểm phóng của máy nằm dưới tâm khối chữ chừng này px (giữa khung hình 1920, khối gốc ở y 348). */
const XA_TAM = 610;
/** và lệch trái tâm khối chừng này px. */
const XA_NGANG = -10;
/** Nhoè dọc (sigma) trên mỗi px chữ đi được trong một khung 60 hình/giây. */
const NHOE = 0.68;

const phong = (f: number) => oBang60(BANG.phong, f);
const lui = (g: number) => oBang60(BANG.lui, g);
/** Quãng đi trong một khung quanh giờ f, của hàm chỗ đứng y(f), đã kể cú phóng. */
const quang = (y: (f: number) => number, s: (f: number) => number, f: number) => Math.abs((y(f + 0.5) - XA_TAM) * s(f + 0.5) - (y(f - 0.5) - XA_TAM) * s(f - 0.5)) / s(f);

type Rieng = { gio: number; dong: Dong; j: number };
const bang = (dong: Dong, j: number) => BANG[dong][Math.min(j, BANG[dong].length - 1)];
const RIENG = new WeakMap<Vao, Rieng>();
const vao = (dong: Dong, gio: number, j: number): Vao => {
  const { y, ro } = bang(dong, j);
  const v: Vao = { D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo: (k) => { const f = 2 * k; return { y: oBang60(y, f), duc: oBang60(ro, f), nhoeY: NHOE * quang((t) => oBang60(y, t - gio), phong, Math.max(gio + 0.5, gio + f)) }; } };
  RIENG.set(v, { gio, dong, j });
  return v;
};
const raTu = (g: number, m: Mieng): Partial<TrangThai> | null => {
  const r = RIENG.get(m.vao);
  if (!r) return null;
  const { len, tan } = bang(r.dong, r.j);
  const f = 2 * g;
  const duc = oBang60(tan, f);
  return duc <= 0 ? null : { y: oBang60(len, f), duc, nhoeY: NHOE * quang((t) => oBang60(len, t), lui, Math.max(0.5, f)) };
};

const tuCua = (d: Cum[]) => d.flatMap((c) => tuTrong(c.s));
/** «A BUNCH OF»: từ ngoài trắng, từ giữa đen. */
const laDen = (j: number, n: number) => (n === 1 ? true : n === 2 ? j === 1 : j > 0 && j < n - 1);
const cotTrang = (n: Nhom, x: number): Cot[] => n.mieng.filter((m) => typeof m.ton === "object" && "mau" in m.ton && m.ton.mau === TRANG).map((m) => doiCot(doChu(m.s, m.vai, m.co).cot, m.x + x, m.y));
/** Dấu trắng nằm đúng dưới chữ trắng thì chìm mất («chuyện» đè mũ chữ «CĂN»): phải hạ dòng dưới thêm mấy px cho dấu lộ ra. Không dấu nào bị chìm thì 0, giữ bước gốc. */
const KHE_DAU = 4;
const haThem = (tren: Cot[], duoi: Cot[], buoc: number) => Math.max(0, ...duoi.flatMap((d) => Array.from(d.dTren).flatMap((co, i) => (co ? tren.map((t) => { const j = Math.round(d.x0 + i - t.x0); return j >= 0 && j < t.duoi.length && Number.isFinite(t.duoi[j]) ? t.duoi[j] + d.tren[i] + KHE_DAU - buoc : 0; }) : []))));
const dung: KieuMo["dung"] = (cau) => {
  let gio = 0.5; // «that's» vào ở khung 33,5
  const hang = cau.map((d, i) => {
    const dong: Dong = i === 0 ? "dau" : i === cau.length - 1 ? "cuoi" : "giua";
    const tu = tuCua(d);
    const cac = tu.map((s, j): Nhom => {
      const so = TU[dong][Math.min(j, TU[dong].length - 1)];
      gio += so.cach;
      const den = dong === "giua" && laDen(j, tu.length);
      const them: Partial<Mieng> = dong === "dau" ? { lop: 1, ton: { mau: TRANG } } : dong === "cuoi" ? { lop: 9, ton: { mau: TIM } } : den ? { lop: 4, ton: { mau: "#000000" }, bong: null } : { lop: 3, ton: { mau: TRANG } };
      return doi(chu(dong === "dau" ? s : s.toLocaleUpperCase("vi"), VAI[dong], so.co, vao(dong, gio, j), { soTu: 1, ...them }), 0, so.ha);
    });
    const n = cac.slice(1).reduce((a, b, j) => ngang([a, b], KHE[dong][Math.min(j, KHE[dong].length - 1)]), cac[0]);
    return { n, dong };
  });
  const rong = Math.max(...hang.map((h) => beNgangNhom(h.n)));
  // Giọt sáp, dấu chữ được đè lên dòng trên như gốc: bước dòng cố định, không dời ngang né dấu; chỉ hạ thêm khi dấu trắng chìm dưới chữ trắng.
  const lui = hang.map(({ n, dong }) => (rong - beNgangNhom(n)) / 2 + LECH[dong]);
  const trang = hang.map(({ n }, i) => cotTrang(n, lui[i]));
  return doc(hang.map(({ n, dong }, i): HangXep => ({ n, lui: lui[i], khe: 0, de: 200, cat: 0, deDau: 200, deNang: 200, buoc: CHAN[dong] + (i ? haThem(trang[i - 1], trang[i], CHAN[dong]) : 0), cacLui: [] })));
};

export const theChuDe: KieuMo = {
  nguon: "054 «that's just / A BUNCH OF / HOCUS POCUS»",
  gian: { popDam: -0.065 },
  nhipGoc: true,
  dung,
  nhip: (_i, m) => (RIENG.get(m.vao)?.gio ?? 0) / 2,
  ra: "cat", raLech: () => 0,
  theoTre: { vao: (_o, m) => m.vao, ra: (g, _o, m) => raTu(g, m) },
  bong: [4, 4, 2, 0.14], // dò trên vùng nền quanh chữ, khung 90-96
  khoi: (k, het, o) => { const s = phong(2 * k) * (het !== undefined && k > het ? lui(2 * (k - het)) : 1); return { tiLe: s, x: (1 - s) * XA_NGANG * (o?.k ?? 1), y: (1 - s) * XA_TAM * (o?.k ?? 1) }; },
};
