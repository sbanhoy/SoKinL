// xep.ts: đại số xếp khối. Nhom = vài mảnh chữ đã có toạ độ + hình chiếu mực của cả nhóm; ghép nhóm nhỏ thành nhóm lớn.
import type { Vao } from "./dong";
import { type CachKhoa, type Cot, beNgang, chongCot, doiCot, khoaHang, tuTrong } from "./khoa";
import { type TenVai, VAI, type Vai, doChu } from "./phong";

export type Ton = "trang" | "den" | "bac" | "bacNgang" | "sang" | "vang" | { mau: string } | { dao: string } | Neon | /** ruột chữ là ảnh hoặc chuyển sắc CSS, gắn theo chữ */ { ruot: string; /** dải màu chạy qua chữ: % mỗi khung */ chay?: number; /** cỡ ảnh ruột khi không dùng cover */ phu?: string; /** ruột đổi theo khung (k từ lúc mảnh vào), thay cho `ruot` */ doi?: (k: number) => string };
/** Biển đèn: mặt chữ chuyển sắc dọc `day` -> `sang` -> `day`, quầng màu sẫm hơn. */
export type Neon = { day: string; sang: string; quang: string };
export type Bong = [dx: number, dy: number, nhoe: number, dam: number];
export type Mieng = { /** dán lên tường (`dan`) thì dòng này loe thêm về bên phải: âm = to dần, tính theo em (039) */ loe?: number; /** nằm sàn (`dan`): phối cảnh riêng của dòng. ep = cao gấp mấy lần, sau = độ chụm theo em, giua = giữa dòng cách chân trái mảnh này mấy em, bd = khung vào (066) */ san?: { ep: number; sau: number; giua: number; bd: number };
  s: string; vai: TenVai; co: number; ton: Ton; x: number; y: number; vao: Vao;
  /** chỉ số hàng, tính từ trên xuống */ hang: number;
  /** số từ mà mảnh này mở đầu; 0 = ký tự tiếp theo của từ trước */ soTu: number;
  /** vào cùng lúc với mảnh trước (đơn vị đi kèm số) */ theoTruoc?: boolean;
  lop?: number; /** độ, quay quanh điểm đặt bút */ xoay?: number; /** chớp tắt: true = theo bảng `chop` của kiểu; mảng = khung tắt riêng của mảnh này */ chop?: boolean | readonly number[]; /** mỗi lần tắt dài mấy khung, mặc định 1 */ chopDai?: number;
  /** vào cùng giờ với từ chứa nó dù là ký tự thứ mấy (dòng trồi nguyên khối, chỉ sáng dần từng ký tự) */ cungTu?: boolean; /** lối ra riêng của mảnh: trễ (khung), quãng (px), khung tắt hẳn tính từ lúc mảnh bắt đầu ra */ ra?: { tre: number; D: number; het: number; /** càng lớn càng rõ lâu rồi mới tắt */ mu: number };
  /** đắp nét cùng màu, px, cho font thay thế mảnh hơn gốc */ vien?: number;
  /** nguồn sáng của chùm tia (kiểu có `tia`) */ phat?: boolean;
  /** chữ trắng cho nền thấm qua chừng này phần, màu ngược với nền: trên da sáng thì xám nhẹ, trên tóc, áo tối vẫn trắng (010 dòng hai trước ngực: 0,15) */ thau?: number;
  /** từ đảo màu và chữ neon mặc định không bóng; khai ở đây thì có */ bong?: Bong | null;
  /** từ đảo màu (#rrggbb): độ rõ là độ rõ theo ánh sáng tuyến tính như gốc, xem tron-tuyen.ts; "rong" = chữ vắt qua cả nền đen lẫn nền sáng */ tuyen?: boolean | "rong" | "sang";
  /** từ đảo màu: kéo nền dưới chữ sáng hẳn lên trước khi đảo, 0-1. Tường xám vừa (190) thì chữ ra gần đen như gốc thay vì xám nâu */ dam?: number;
  /** từ đảo màu: sau khi đảo thì nhân độ sáng `nhan` lần (gốc 111 đo được 1,6; đảo trần ra màu đục), rồi không cho tối hơn màu `san` trên nền sáng */ ruc?: { nhan: number; san?: string; /** color-burn với xám này (0-255) trước khi nhân: kéo tương phản mà vẫn đơn điệu, nền càng sáng chữ càng tối (027) */ dot?: number; /** khử màu: tường ngả xanh thì chữ đảo không ngả nâu (027) */ xam?: boolean };
  /** màu chữ tra theo độ sáng nền, 18 mức cách nhau 15: xem BangMau.tsx. Có khai thì bỏ qua `tuyen`, `dam`, `ruc`, `nhuom` (111) */ bangMau?: readonly (readonly [number, number, number])[]; /** màu lúc mới bay vào, trước khi lộ màu theo nền; đi cùng `phaMau` của đường vào */ mauGoc?: readonly [number, number, number];
  /** từ đảo màu ra một màu rực thay vì âm bản: [chia ra đỏ, lục; xanh giữ cố định], nền tối chữ sáng hơn, nền sáng chữ trầm hơn (027 «bath» vàng) */ nhuom?: readonly [do_: number, luc: number, lam: number];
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
  /** bước vượt ngưỡng này (px) thì mới thử dời ngang theo `cacLui` để dấu rơi vào chỗ trống; `cacLui: []` = không dời ngang (kiểu canh theo mép, theo góc tường) */ nguong?: number; cacLui?: number[];
};
type Dat = { m: Nhom; y: number };
/** Sáng hay tối của một mảnh: hai hàng khác nhóm thì dấu đè lên nhau vẫn đọc được. */
export const sac = (t: Ton): string => {
  if (typeof t === "string") return t === "trang" || t === "sang" ? "trang" : t === "bacNgang" ? "bac" : t;
  const ma = "ruot" in t ? t.ruot : "mau" in t ? t.mau : ""; // chữ đen vệt xám vẫn là đen, trắng ngà vẫn là trắng
  const hex = [...ma.matchAll(/#([0-9a-f]{3,6})\b/gi)].map(([, h]) => (h.length === 3 ? [...h].map((c) => c + c).join("") : h)).map((h) => [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16)));
  if (hex.length && hex.every((c) => Math.max(...c) - Math.min(...c) < 40)) { const m = hex.reduce((a, c) => a + c[0], 0) / hex.length; return m < 110 ? "den" : m > 190 ? "trang" : "xam"; }
  return JSON.stringify(t);
};
/** Mức dấu được đè, theo cỡ hàng dưới: khác màu thì đè sâu; cùng màu thì dấu không được chạm (mũ của «không» dính chân «mua» đọc thành «mụa»), chỉ thân chữ cài vào nhau. Dấu chỉ được đè khi hàng mang dấu vẽ sau (nằm trên), kẻo bị hàng kia che mất. */
export const mucDe = (khoi: Nhom, nay: Nhom, co: number, khe = 0): { deDau: number; deNang: number } => {
  const cuoi = Math.max(...khoi.mieng.map((m) => m.hang)); const tren = { ...khoi, mieng: khoi.mieng.filter((m) => m.hang === cuoi) }; // chỉ so với dòng ngay trên
  const khac = !tren.mieng.some((a) => nay.mieng.some((b) => sac(a.ton) === sac(b.ton)));
  const lop = (n: Nhom, f: (...x: number[]) => number) => f(...n.mieng.map((m) => m.lop ?? 0));
  const trenNoi = lop(tren, Math.min) > lop(nay, Math.max); const nayNoi = lop(nay, Math.min) >= lop(khoi, Math.max); const nho = Math.min(co, ...tren.mieng.map((m) => m.co)); // dấu to không được nuốt dòng nhỏ
  // cùng lớp thì hàng dưới vẽ sau
  const sat = khe - 0.03 * co; // cùng màu: dấu chỉ hở một sợi 0,03 cỡ chữ, không chạm («mua» khỏi thành «mụa»)
  return { deDau: khac && nayNoi ? 0.24 * nho : sat, deNang: khac ? (trenNoi ? 0.16 * nho : 0) : sat };
};
/** Đưa cả khối trên lên trước hàng dưới, giữ thứ tự bên trong. Không dùng khi có chữ đảo màu: đổi thứ tự là đổi màu. */
const nangLop = (tren: Nhom, nay: Nhom): Nhom => { const them = Math.max(...nay.mieng.map((m) => m.lop ?? 0)) - Math.min(...tren.mieng.map((m) => m.lop ?? 0)) + 1; return { ...tren, mieng: tren.mieng.map((m) => ({ ...m, lop: (m.lop ?? 0) + them })) }; };
const coDao = (n: Nhom) => n.mieng.some((m) => typeof m.ton === "object" && "dao" in m.ton);
/** Không có `cacLui` riêng thì thử dời ngang chừng này (× cỡ chữ) cho dấu rơi vào chỗ trống. */
const LUI_THU = Array.from({ length: 21 }, (_, i) => (i - 10) * 0.03).filter((l) => l !== 0);
/** Dời ngang phải «đáng»: mỗi px dời tốn 0,2 px, và phải thấp đi ít nhất 0,04 cỡ chữ. */
const chonLui = (dau: Dat, thu: { d: Dat; l: number }[], co: number): Dat => thu.reduce((a, b) => (b.d.y + 0.2 * Math.abs(b.l) * co < a.diem ? { d: b.d, diem: b.d.y + 0.2 * Math.abs(b.l) * co } : a), { d: dau, diem: dau.y - 0.04 * co }).d;
/** Xếp dọc: mỗi hàng chui lên sát tới khi chạm khe với TOÀN BỘ phần đã xếp ở trên. */
export const doc = (hs: HangXep[], danhHang = true): Nhom => {
  let chan = 0;
  return hs.reduce<Nhom | null>((tren, h, i) => {
    const co = Math.max(...h.n.mieng.map((x) => x.co));
    const danh = (n: Nhom): Nhom => (danhHang ? { ...n, mieng: n.mieng.map((x) => ({ ...x, hang: i })) } : n);
    const goc = doi(satTrai(h.n), h.lui ?? 0, 0);
    if (!tren) return danh(goc);
    const cat = h.cat === undefined ? undefined : chan + h.cat;
    const de0 = mucDe(tren, h.n, co, h.khe); // đo với cả khối đã xếp
    const dat = (m: Nhom): Dat => ({ m, y: Math.max(khoaHang(tren.cot, m.cot, h.khe, Math.round(co * 0.05), { deDau: h.deDau ?? de0.deDau, deNang: h.deNang ?? de0.deNang, de: h.de, cat }), chan + (h.buoc ?? 0.42 * co)) });
    const dau = dat(goc);
    const chon = dau.y - chan <= (h.nguong ?? Infinity) ? dau : (h.cacLui ?? []).map((l) => dat(doi(satTrai(h.n), l, 0))).reduce((a, b) => (b.y < a.y - 6 ? b : a), dau);
    const xe = (m: Nhom, d: (n: Nhom) => Dat) => (h.cacLui?.length === 0 ? [] : LUI_THU.map((l) => ({ d: d(doi(m, l * co, 0)), l })));
    const chot = chonLui(chon, xe(chon.m, dat), co);
    // hàng trên có dấu nặng, khác màu: cho hàng trên nằm trước để dấu nặng còn thấy mà hàng dưới vẫn chui lên được
    const tren2 = coDao(tren) || coDao(h.n) ? tren : nangLop(tren, h.n); const de1 = mucDe(tren2, h.n, co, h.khe);
    const dat2 = (m: Nhom): Dat => ({ m, y: Math.max(khoaHang(tren2.cot, m.cot, h.khe, Math.round(co * 0.05), { deDau: h.deDau ?? de1.deDau, deNang: h.deNang ?? de1.deNang, de: h.de, cat }), chan + (h.buoc ?? 0.42 * co)) });
    const nang = tren2 === tren || !tren.cot.dDuoi.includes(1) ? chot : chonLui(dat2(chon.m), xe(chon.m, dat2), co);
    if (nang.y < chot.y - 0.05 * co) { chan = nang.y; return gop([tren2, danh(doi(nang.m, 0, nang.y))]); }
    chan = chot.y;
    return gop([tren, danh(doi(chot.m, 0, chot.y))]);
  }, null) as Nhom;
};

export type Khoi = { mieng: Mieng[]; rong: number; cao: number; /** đã phóng bao nhiêu so với cỡ gốc: bóng, nét đắp co theo */ k: number };
/** Kiểu cuộn: mỗi nấc đi 1,17 lần bước dòng (103: cuộn 59,7 px, bước dòng 51 px). */
export const NAC = 1.17;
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
  const nac = (i: number) => (i < 2 ? 0 : NAC * (hang[i].chan - hang[1].chan));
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
