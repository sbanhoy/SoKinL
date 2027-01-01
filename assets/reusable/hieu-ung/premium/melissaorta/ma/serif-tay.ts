// serif-tay.ts: kiểu 27 «serif-script-speech-lockup» (gốc 001 «It's / Closing / day / for my / Buyers»), đo lại từng khung 60 hình/giây 01/01/2027.
// Câu: «Đã _Bàn giao_ nhà|cho em|*Hương*». Hàng đầu: từ trước chữ tay, chữ tay vàng vắt chéo chân hàng, từ sau chữ tay hạ thấp 34 px. Chữ tay đứng riêng một dòng vẫn dùng được.
// Mỗi từ trồi từ dưới lên theo bảng đo (serif-tay.json: y = px còn cách chỗ yên, ro = độ rõ), đuôi rất dài; cả khối mờ dần tại chỗ trong 21 khung 60.
import type { Vao } from "./dong";
import { chuTay, co_ } from "./do-nghe";
import { type Cum, tuTrong } from "./khoa";
import type { KieuMo } from "./kieu";
import BANG from "./serif-tay.json";
import { type Bong, type HangXep, type Nhom, chu, doc, doi, ngang } from "./xep";

type VaiDi = keyof typeof BANG;
const noi = (b: readonly number[], f: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(f))); const s = b[Math.min(b.length - 1, i + 1)]; return b[i] + (s - b[i]) * Math.min(1, Math.max(0, f - i)); };
/** Nhoè dọc (sigma) trên mỗi px đi được trong một khung 60 hình/giây, đo ở «day», «my», «Buyers». */
const NHOE = 0.6;
const GIO = new WeakMap<Vao, number>();
/** Đường vào của một từ; `gio` = khung 30 hình/giây tính từ đầu câu. */
const vao = (vai: VaiDi, gio: number): Vao => {
  const { y, ro } = BANG[vai];
  const v: Vao = { D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo: (k) => { const f = 2 * k; return { y: noi(y, f), duc: noi(ro, f), nhoeY: NHOE * Math.abs(f < 0.5 ? y[0] - y[1] : noi(y, f - 0.5) - noi(y, f + 0.5)) }; } };
  GIO.set(v, gio);
  return v;
};
/** Độ rõ lúc ra, mỗi ô một khung 60 hình/giây; chữ không dời. */
const TAN = [1, 0.965, 0.93, 0.89, 0.85, 0.815, 0.775, 0.73, 0.68, 0.62, 0.555, 0.49, 0.43, 0.38, 0.33, 0.23, 0.13, 0.1, 0.07, 0.04, 0.01, 0];

const o_ = (p: number) => `calc(0.35em + ${p} * (100% - 0.7em))`;
/** Vàng của «Closing», lấy điểm ảnh gốc dọc theo chữ. */
const VANG = { ruot: `linear-gradient(90deg,${[["#FCF2A8", 0.02], ["#FAEA9F", 0.18], ["#F9E193", 0.3], ["#F3DB8B", 0.4], ["#EBCE7C", 0.52], ["#E8C46D", 0.62], ["#E0BE63", 0.74], ["#E1BB63", 0.86], ["#E5BF66", 0.95]].map(([m, p]) => `${m} ${o_(p as number)}`).join(",")})` };
/** Bóng nhạt dần từ trên xuống: hàng đầu rõ, chữ tay gần như không có. */
const BONG = { dau: [5.5, 4, 7, 0.72], giua: [5.5, 4, 7, 0.2], cuoi: [5.5, 4, 7, 0.13], tay: [5.5, 4, 7, 0.08] } satisfies Record<string, Bong>;
/** Bóng chỉ hiện dần khi chữ đã gần yên, đo ở «It's»: ô 0 = 9,5 khung (30 hình/giây) sau đầu câu, mỗi ô một khung 30. */
const BONG_LUC = [0.05, 0.1, 0.1, 0.1, 0.12, 0.12, 0.15, 0.17, 0.18, 0.18, 0.3, 0.43, 0.54, 0.64, 0.8, 0.84, 0.88, 0.91, 0.94, 0.97, 1];
const CO = { dau: 135.8, tay: 167.2, giua: 97.2, manh: 86.9, cuoi: 118.3 };
/** Bậc thang đo theo mép mực, px ở khung 1080: mép trái so với mép trái từ đầu, chân so với chân hàng đầu. */
const LUI = { tay: -83, giua: -33.5, cuoi: -75 };
const CHAN = { canh: 34, tay: 66.9, giua: 61.3, cuoi: 54.9 };

const dung: KieuMo["dung"] = (cau) => {
  const n = cau.length;
  const iTay = cau.findIndex((d) => co_(d, "mem"));
  const tuCua = (cs: Cum[]) => cs.flatMap((c) => tuTrong(c.s).map((s) => ({ s, khoa: c.loai === "khoa" })));
  const tay = (d: Cum[]) => { const c = d.find((x) => x.loai === "mem") as Cum; return chu(chuTay(c.s), "tayKhit", CO.tay, vao("tay", 0), { ton: VANG, lop: 9, bong: BONG.tay }); };
  const hang: HangXep[] = [];
  const [dau, ...sauDau] = cau;
  const k = dau.findIndex((c) => c.loai === "mem");
  const truoc = tuCua(k < 0 ? dau : dau.slice(0, k)); const sau = tuCua(k < 0 ? [] : dau.slice(k + 1));
  const tren = [...truoc.map((t) => ({ ...t, ha: false })), ...sau.map((t) => ({ ...t, ha: true }))].map((t, i) => ({ ...t, ha: t.ha || (k < 0 && i > 0) }));
  let gio = 1.5; // khung 46 gốc; chữ tay vào sớm nhất, khung 43
  const nhomDau: Nhom[] = tren.map((t, i) => { const g = i === 0 ? 1.5 : t.ha && !tren[i - 1].ha ? Math.max(9.5, gio + 4) : gio + 4; gio = g; return doi(chu(t.s, "serifDung", CO.dau, vao(t.ha ? "canh" : "dau", g), { lop: 1, bong: BONG.dau }), 0, t.ha ? CHAN.canh : 0); });
  if (nhomDau.length) hang.push({ n: ngang(nhomDau, 16), khe: 0 });
  if (k >= 0) hang.push({ n: tay(dau), khe: 4, de: 200, cat: 0, buoc: nhomDau.length ? CHAN.tay : 0, lui: nhomDau.length ? LUI.tay : 0, deDau: 60, deNang: 60, cacLui: [] });
  let t = Math.max(15.5, gio + 6);
  sauDau.forEach((d, i) => {
    const cuoi = i === n - 2;
    const sauTay = iTay === i || (k >= 0 && i === 0);
    if (co_(d, "mem")) { hang.push({ n: tay(d), khe: 4, de: 200, cat: 0, buoc: CHAN.tay, lui: LUI.tay, deDau: 60, deNang: 60, cacLui: [] }); return; }
    const tu = tuCua(d);
    const cac = tu.map(({ s, khoa }, j) => {
      const manh = !cuoi && !khoa && j > 0 && j === tu.length - 1;
      const g = cuoi && j === 0 ? t - 1 : t; t = g + (cuoi ? 3 : 4);
      return cuoi ? chu(s, "serifCuoi", CO.cuoi, vao("cuoi", g), { lop: 1, bong: BONG.cuoi }) : manh ? doi(chu(s, "serifManh", CO.manh, vao("manh", g), { lop: 1, bong: BONG.giua }), 0, -5) : chu(s, "serifGiua", CO.giua, vao("giua", g), { lop: 1, bong: BONG.giua });
    });
    // Câu ba hàng: dòng cuối đứng ngay dưới chữ tay, to hơn hàng giữa nên hạ thêm đúng phần cao chữ hoa chênh, kẻo chữ tay che đầu chữ.
    hang.push({ n: ngang(cac, cuoi ? 26 : 10), khe: 5, de: sauTay ? 90 : 32, cat: sauTay ? 0 : undefined, buoc: sauTay ? CHAN.giua + (cuoi ? 0.72 * (CO.cuoi - CO.giua) : 0) : cuoi ? CHAN.cuoi : 0.62 * CO.giua, lui: cuoi ? LUI.cuoi : LUI.giua, cacLui: [] });
  });
  return doc(hang);
};

export const serifTay: KieuMo = {
  nguon: "001 «It's / Closing / day / for my / Buyers»",
  nhipGoc: true,
  dung,
  nhip: (_i, m) => GIO.get(m.vao) ?? 0,
  ra: (g) => { const f = 2 * g; return f >= TAN.length - 1 ? null : { duc: noi(TAN, f) }; }, raLech: () => 0,
  bong: BONG.dau, bongDuoi: true, bongLuc: (k) => noi(BONG_LUC, k - 9.5),
};
