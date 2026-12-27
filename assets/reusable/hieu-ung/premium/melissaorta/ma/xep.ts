// xep.ts: đại số xếp khối. Nhom = vài mảnh chữ đã có toạ độ + hình chiếu mực của cả nhóm; ghép nhóm nhỏ thành nhóm lớn.
import type { Vao } from "./dong";
import { type CachKhoa, type Cot, beNgang, chongCot, doiCot, khoaHang, tuTrong } from "./khoa";
import { type TenVai, VAI, type Vai, doChu } from "./phong";

export type Ton = "trang" | "den" | "bac" | "sang" | "vang" | { mau: string } | { dao: string } | Neon | /** ruột chữ là ảnh hoặc chuyển sắc CSS, gắn theo chữ */ { ruot: string; /** dải màu chạy qua chữ: % mỗi khung */ chay?: number };
/** Biển đèn: mặt chữ chuyển sắc dọc `day` -> `sang` -> `day`, quầng màu sẫm hơn. */
export type Neon = { day: string; sang: string; quang: string };
export type Bong = [dx: number, dy: number, nhoe: number, dam: number];
export type Mieng = {
  s: string; vai: TenVai; co: number; ton: Ton; x: number; y: number; vao: Vao;
  /** chỉ số hàng, tính từ trên xuống */ hang: number;
  /** số từ mà mảnh này mở đầu; 0 = ký tự tiếp theo của từ trước */ soTu: number;
  /** vào cùng lúc với mảnh trước (đơn vị đi kèm số) */ theoTruoc?: boolean;
  lop?: number; /** độ, quay quanh điểm đặt bút */ xoay?: number; /** chớp tắt: true = theo bảng `chop` của kiểu; mảng = khung tắt riêng của mảnh này */ chop?: boolean | readonly number[];
  /** đắp nét cùng màu, px, cho font thay thế mảnh hơn gốc */ vien?: number;
  /** nguồn sáng của chùm tia (kiểu có `tia`) */ phat?: boolean;
  /** từ đảo màu và chữ neon mặc định không bóng; khai ở đây thì có */ bong?: Bong | null;
  /** từ đảo màu: kéo nền dưới chữ sáng hẳn lên trước khi đảo, 0-1. Tường xám vừa (190) thì chữ ra gần đen như gốc thay vì xám nâu */ dam?: number;
  /** từ đảo màu: sau khi đảo thì nhân độ sáng `nhan` lần (gốc 111 đo được 1,6; đảo trần ra màu đục), rồi không cho tối hơn màu `san` trên nền sáng */ ruc?: { nhan: number; san?: string };
};
export type Nhom = { mieng: Mieng[]; cot: Cot };

/** Mức giãn chữ riêng của một kiểu, đo từ bản gốc (../gian-chu.tsv). Khoá = tên vai, giá trị = em. */
export type GianRieng = Partial<Record<string, number>>;
let gianDang: GianRieng = {};
/** Chạy `f` với mức giãn riêng. Đồng bộ, trả lại mức cũ kể cả khi `f` ném lỗi. */
export const voiGian = <T,>(gian: GianRieng | undefined, f: () => T): T => { const cu = gianDang; gianDang = gian ?? {}; try { return f(); } finally { gianDang = cu; } };
/** Vai `popDam` với giãn -0,03 thành vai mới `popDam@-0.03`, đăng ký một lần: chỗ đo và chỗ vẽ cùng thấy. */
const vaiGian = (vai: TenVai): TenVai => {
  const g = gianDang[vai];
  if (g === undefined) return vai;
  const ten = `${vai}@${g}`; const kho = VAI as Record<string, Vai>;
  if (!(ten in kho)) kho[ten] = { ...kho[vai], gian: g };
  return ten as TenVai;
};

export const chu = (s: string, vaiGoc: TenVai, co: number, vao: Vao, them: Partial<Mieng> = {}): Nhom => { const vai = vaiGian(vaiGoc); return ({ mieng: [{ s, vai, co, ton: "trang", hang: 0, x: 0, y: 0, soTu: tuTrong(s).length, vao, ...them }], cot: doChu(s, vai, co, them.xoay).cot }); };
export const doi = (n: Nhom, dx: number, dy: number): Nhom => ({ mieng: n.mieng.map((m) => ({ ...m, x: m.x + Math.round(dx), y: m.y + dy })), cot: doiCot(n.cot, dx, dy) });
export const gop = (ns: Nhom[]): Nhom => ({ mieng: ns.flatMap((n) => n.mieng), cot: chongCot(ns.map((n) => n.cot)) });
export const beNgangNhom = (n: Nhom) => { const { trai, phai } = beNgang(n.cot); return phai - trai; };
export const hop = (n: Nhom) => ({ ...beNgang(n.cot), dinh: -Math.max(...n.cot.tren), day: Math.max(...n.cot.duoi) });
const satTrai = (n: Nhom) => doi(n, -beNgang(n.cot).trai, 0);

/** Xếp ngang, cách nhau `khe` px tính theo mực. */
export const ngang = (ns: Nhom[], khe: number): Nhom => gop(ns.reduce<Nhom[]>((ra, n) => {
  const trai = ra.length ? beNgang(ra[ra.length - 1].cot).phai + khe : 0;
  return [...ra, doi(n, trai - beNgang(n.cot).trai, 0)];
}, []));

export type HangXep = CachKhoa & {
  n: Nhom;
  /** thụt phải, px */ lui?: number;
  /** khe mực với phần ở trên, px (cột có dấu, hoặc mọi cột nếu không khai `de`) */ khe: number;
  /** bước chân tối thiểu, px */ buoc?: number;
  /** bước vượt ngưỡng này (px) thì mới thử dời ngang theo `cacLui` để dấu rơi vào chỗ trống */ nguong?: number; cacLui?: number[];
};
type Dat = { m: Nhom; y: number };
/** Xếp dọc: mỗi hàng chui lên sát tới khi chạm khe với TOÀN BỘ phần đã xếp ở trên. */
export const doc = (hs: HangXep[], danhHang = true): Nhom => {
  let chan = 0;
  return hs.reduce<Nhom | null>((tren, h, i) => {
    const co = Math.max(...h.n.mieng.map((x) => x.co));
    const danh = (n: Nhom): Nhom => (danhHang ? { ...n, mieng: n.mieng.map((x) => ({ ...x, hang: i })) } : n);
    const goc = doi(satTrai(h.n), h.lui ?? 0, 0);
    if (!tren) return danh(goc);
    const cat = h.cat === undefined ? undefined : chan + h.cat;
    const dat = (m: Nhom): Dat => ({ m, y: Math.max(khoaHang(tren.cot, m.cot, h.khe, Math.round(co * 0.05), { de: h.de, cat }), chan + (h.buoc ?? 0.42 * co)) });
    const dau = dat(goc);
    const chon = dau.y - chan <= (h.nguong ?? Infinity) ? dau : (h.cacLui ?? []).map((l) => dat(doi(satTrai(h.n), l, 0))).reduce((a, b) => (b.y < a.y - 6 ? b : a), dau);
    chan = chon.y;
    return gop([tren, danh(doi(chon.m, 0, chon.y))]);
  }, null) as Nhom;
};

export type Khoi = { mieng: Mieng[]; rong: number; cao: number; /** đã phóng bao nhiêu so với cỡ gốc: bóng, nét đắp co theo */ k: number };
/** Khoảng cao thật sự hiện trên màn: kiểu cuộn chỉ có hai dòng cùng lúc, mỗi dòng mới đẩy khối lên một nấc. */
const khoangCao = (n: Nhom, cuon: boolean) => {
  const h = hop(n);
  if (!cuon) return h;
  const hang = n.mieng.reduce<Array<{ chan: number; dinh: number; day: number }>>((a, m) => {
    const { tren, duoi } = doChu(m.s, m.vai, m.co, m.xoay).cot;
    const cu = a[m.hang] ?? { chan: m.y, dinh: Infinity, day: -Infinity };
    a[m.hang] = { chan: m.y, dinh: Math.min(cu.dinh, m.y - Math.max(...tren)), day: Math.max(cu.day, m.y + Math.max(...duoi)) };
    return a;
  }, []);
  const nac = (i: number) => (i < 2 ? 0 : hang[i].chan - hang[1].chan);
  return { ...h, dinh: Math.min(...hang.map((r, i) => Math.min(r.dinh - nac(i), i + 1 < hang.length ? r.dinh - nac(i + 1) : Infinity))), day: Math.max(...hang.map((r, i) => r.day - nac(i))) };
};
/** Phóng cả khối cho vừa hộp bằng cách nhân số, KHÔNG dùng transform ở thẻ cha (thẻ cha có transform là mất đảo màu nền). */
export const vuaHop = (n: Nhom, rong: number, cao: number, cuon = false, toiDa = 1.35): Khoi => {
  const h = khoangCao(n, cuon);
  const k = Math.min(toiDa, rong / (h.phai - h.trai), cao / (h.day - h.dinh));
  const mieng = n.mieng.map((m) => ({ ...m, co: m.co * k, x: (m.x - h.trai) * k, y: (m.y - h.dinh) * k, vien: m.vien && m.vien * k, bong: m.bong && coBong(m.bong, k) }));
  return { mieng, rong: (h.phai - h.trai) * k, cao: (h.day - h.dinh) * k, k };
};
export const coBong = ([dx, dy, nhoe, dam]: Bong, k: number): Bong => [dx * k, dy * k, nhoe * k, dam];
