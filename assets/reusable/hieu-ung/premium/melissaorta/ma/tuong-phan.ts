// tuong-phan.ts: bộ chữ 16 weight-contrast-stack, đo từng khung 60 hình/giây 30/12 trên gốc 079 «fewer trips / across / Town».
// Mảnh cạnh đậm, dòng cuối to và đậm nhất nằm dưới các dòng khác. Từng từ trồi từ dưới lên, cả khối về chỗ cùng lúc; lúc ra bay lên chậm rồi vút.
import type { TrangThai, Vao } from "./dong";
import { type Cum, beNgang, tuTrong } from "./khoa";
import type { KieuMo } from "./kieu";
import { doChu } from "./phong";
import { type Bong, type HangXep, type Mieng, type Nhom, chu, doc, ngang } from "./xep";

type Giong = "manh" | "dam" | "giua" | "chot";
/** Quãng còn lại, px, mỗi ô một khung 60 hình/giây kể từ lúc ló. */
const Y: Record<Giong, readonly number[]> = {
  manh: [167.7, 147.3, 127.3, 111.3, 98.2, 86.6, 77.1, 68.9, 61.6, 55.4, 49.7, 44.7, 40.1, 36.2, 32.7, 29.4, 26.4, 23.8, 21.3, 19.2, 17.2, 15.4, 13.6, 12.2, 10.7, 9.4, 8.3, 7.3, 6.3, 5.5, 4.7, 3.9, 3.3, 2.8, 2.3, 1.9, 1.5, 1.2, 1, 0.8, 0.6, 0.5, 0.4, 0.3, 0.2, 0],
  dam: [252, 215.3, 180.9, 158, 137.5, 121.2, 107.2, 95.3, 85, 76.2, 68.3, 61.2, 54.9, 49.2, 44.1, 39.5, 35.5, 31.8, 28.4, 25.4, 22.6, 20.1, 17.8, 15.7, 13.8, 12.1, 10.6, 9.2, 7.9, 6.7, 5.7, 4.8, 4, 3.2, 2.6, 2.1, 1.6, 1.2, 0.9, 0.6, 0.4, 0.3, 0.2, 0],
  giua: [213, 178.1, 159.6, 133.6, 115.3, 100.6, 89, 78.7, 69.6, 62, 55.3, 49.4, 44.2, 39.5, 35.3, 31.5, 28.1, 25, 22.3, 19.7, 17.5, 15.4, 13.5, 11.8, 10.3, 8.9, 7.7, 6.6, 5.6, 4.7, 3.9, 3.1, 2.5, 2, 1.5, 1.1, 0.8, 0.6, 0.3, 0.1, 0],
  chot: [234.1, 206.2, 181.2, 159.7, 141.4, 125.1, 111.1, 98.8, 87.7, 78, 69.4, 61.6, 54.8, 48.5, 43, 38, 33.5, 29.4, 25.8, 22.6, 19.6, 16.9, 14.5, 12.3, 10.4, 8.7, 7.2, 5.9, 4.7, 3.7, 2.8, 2, 1.4, 0.9, 0.6, 0.3, 0],
};
const RO: Record<Giong, readonly number[]> = {
  manh: [0.36, 0.6, 0.71, 0.79, 0.84, 0.88, 0.91, 0.92, 0.94, 0.95, 0.96, 0.97, 0.98, 0.99, 1],
  dam: [0.12, 0.32, 0.46, 0.6, 0.7, 0.76, 0.81, 0.84, 0.86, 0.88, 0.9, 0.91, 0.92, 0.93, 0.94, 0.95, 0.96, 0.97, 0.98, 0.98, 0.99, 1],
  giua: [0.12, 0.33, 0.55, 0.7, 0.82, 0.89, 0.94, 0.97, 0.99, 1],
  chot: [0.17, 0.37, 0.55, 0.68, 0.77, 0.84, 0.88, 0.92, 0.95, 0.96, 0.97, 0.98, 0.99, 1],
};
/** Quãng bay lên lúc ra, px, ô 0 = lúc cả khối bắt đầu nhích. */
const RA_Y: Record<Giong, readonly number[]> = {
  manh: [0, 0.3, 0.6, 1, 1.5, 1.9, 2.6, 3.3, 4.1, 5, 6.1, 7.3, 8.6, 10.1, 11.7, 13.6, 15.6, 17.9, 20.3, 22.9, 25.9, 29.2, 32.7, 36.5, 40.8, 45.4, 50.5, 55.8, 61.9, 68.7, 75.9, 83.7, 92.5, 102.2, 113.4, 125.6, 138.9, 154.9, 169.3, 182, 195],
  dam: [0, 0.3, 0.5, 0.9, 1.4, 1.9, 2.6, 3.4, 4.4, 5.5, 6.7, 8.1, 9.6, 11.4, 13.4, 15.6, 18.1, 20.8, 23.8, 27.2, 30.8, 34.9, 39.2, 44.2, 49.5, 55.4, 61.7, 68.9, 76.5, 84.9, 94.1, 104.3, 115.7, 128.1, 141.3, 156.1, 173.1, 192.2, 210.9, 236, 264],
  giua: [0, 0.1, 0.2, 0.5, 0.8, 1.2, 1.7, 2.2, 2.9, 3.7, 4.7, 5.7, 7, 8.4, 9.9, 11.7, 13.7, 15.8, 18.3, 21, 24, 27.3, 30.9, 34.9, 39.3, 44.2, 49.5, 55.4, 61.8, 68.9, 76.6, 85, 94.7, 106.5, 119.3, 132.2, 145.8, 162.7, 179.5, 197.6, 214.3],
  chot: [0, 0, 0.1, 0.3, 0.6, 1, 1.5, 2.3, 3.1, 4.2, 5.5, 7, 8.8, 10.8, 13.1, 15.8, 18.6, 22, 25.6, 29.8, 34.5, 39.6, 45.5, 52.1, 59.3, 67.2, 75.8, 85.7, 96.2, 107.8, 120.8, 135.4, 151.1, 167.9, 187.5, 209.8, 233.4, 256.9, 284.8, 316.3, 357],
};
/** Độ rõ lúc ra: [ô đầu tiên bắt đầu mờ, các trị số từ ô đó]. */
const RA_RO: Record<Giong, readonly [number, readonly number[]]> = {
  manh: [30, [0.97, 0.93, 0.88, 0.8, 0.71, 0.62, 0.56, 0.5, 0.44, 0.29, 0.1, 0]],
  dam: [19, [1, 0.99, 0.99, 0.98, 0.97, 0.97, 0.96, 0.95, 0.94, 0.92, 0.9, 0.87, 0.83, 0.79, 0.75, 0.69, 0.62, 0.53, 0.39, 0.24, 0.1, 0]],
  giua: [30, [0.97, 0.92, 0.87, 0.83, 0.79, 0.72, 0.63, 0.48, 0.35, 0.23, 0.1, 0]],
  chot: [18, [0.98, 0.975, 0.97, 0.96, 0.945, 0.93, 0.92, 0.91, 0.89, 0.87, 0.84, 0.81, 0.78, 0.73, 0.68, 0.64, 0.58, 0.52, 0.44, 0.35, 0.26, 0.17, 0.08, 0]],
};
const CHOP = [9.5, 11.5, 13.5]; // khung 30 hình/giây kể từ lúc từ cuối ló
const HET = 41; // ô: tắt hẳn
const NHOE = 0.72; // sigma theo px đi được mỗi khung 60 hình/giây
const oBang = (b: readonly number[], f: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(f))); const s = b[Math.min(b.length - 1, i + 1)]; return b[i] + (s - b[i]) * Math.min(1, Math.max(0, f - i)); };
/** Nửa khung trước tới nửa khung sau; ở hai đầu bảng thì lấy trọn một ô cho khỏi hụt. */
const vanToc = (b: readonly number[], f: number) => (f < 0.5 ? b[0] - b[1] : oBang(b, f - 0.5) - oBang(b, f + 0.5));
const vao = (g: Giong): Vao => ({ D: Y[g][0], r: 0.75, mo: 8, huong: "len", nhoe: 0, tuDo: (k) => { const f = Math.max(0, 2 * k); return { y: oBang(Y[g], f), duc: oBang(RO[g], f), nhoeY: Math.max(0, NHOE * vanToc(Y[g], f)) }; } });
const VAO_TP: Record<Giong, Vao> = { manh: vao("manh"), dam: vao("dam"), giua: vao("giua"), chot: vao("chot") };
const ra = (k: number, g: Giong): Partial<TrangThai> | null => {
  const f = 2 * k; if (f >= HET - 1e-6) return null;
  const [tu, b] = RA_RO[g]; const c = RA_Y[g]; const cuoi = c.length - 1;
  return { y: -oBang(c, f), duc: f <= tu - 1 ? 1 : f < tu ? 1 + (b[0] - 1) * (f - tu + 1) : oBang(b, f - tu), nhoeY: NHOE * (f > cuoi - 0.5 ? c[cuoi] - c[cuoi - 1] : oBang(c, f + 0.5) - oBang(c, Math.max(0, f - 0.5))) };
};

/** Mặt «Town»: xám nhạt giữa chữ, trắng dần ra ngoài; dải tròn dẹt gắn theo chữ, sai trung bình 3,6 mức so với gốc. Trong thẻ có lề 0,35 em, chân chữ ở 1,375 em. */
const MAT_CHOT = { ruot: "radial-gradient(ellipse 2.12em 1em at 0.755em 0.853em,#dcdcdc 6.8%,#cecece 15.8%,#d0d0d0 23.7%,#dadada 33.2%,#e5e5e5 41.7%,#f2f2f2 50.7%,#fcfcfc 65.4%,#fcfcfc 92.4%,#f5f5f5 105%)" };
const VAI_TP = { manh: ["tronManh", 102.1], dam: ["tronDam", 129.1], giua: ["tronManhSit", 110.5], chot: ["tronRatDam", 177.5] } as const;
const BONG_MANH: Bong = [1, 1.5, 6.5, 0.42]; // nét mảnh đổ bóng nhạt hơn, kẻo xỉn mặt dòng cuối
type MiengTP = Mieng & { giong: Giong; /** khung vào, từ đầu câu, khi cả câu vào một phát */ tre: number };
const giongCua = (m: Mieng) => (m as MiengTP).giong;
/** Khe mực giữa hai từ: khác nét thì nét đã tách từ, «fewer trips» gốc chỉ hở 1 px; cùng nét phải hở đủ một dấu cách. */
const khe = (truoc: Nhom, nay: Nhom) => { const [a, b] = [truoc.mieng[truoc.mieng.length - 1], nay.mieng[0]]; const nho = Math.min(a.co, b.co); return giongCua(a) === giongCua(b) ? 0.2 * nho : /[rft]$/.test(a.s) ? 1 : 0.1 * nho; };

const NGUYEN_AM = /[aeiouy]/i;
/** Khoảng ngang, px, của từng nguyên âm trong một dòng, tính từ mép mực trái. */
const cotNguyenAm = (n: Nhom): Array<[number, number]> => n.mieng.flatMap((m) => [...m.s].flatMap((c, j): Array<[number, number]> => {
  if (!NGUYEN_AM.test(c.normalize("NFD")[0])) return [];
  const den = (t: string) => (t ? doChu(t, m.vai, m.co).rong : 0); const x = m.x - beNgang(n.cot).trai;
  return [[x + den(m.s.slice(0, j)), x + den(m.s.slice(0, j + 1))]];
}));
/** Đuôi p, y hay dấu nặng của dòng trên đứng ngay trên nguyên âm thì đọc thành dấu («ra» thành «rà»). Dời ngang ít nhất cho đuôi rơi vào phụ âm hoặc khoảng trống. */
const neDuoi = (tren: Nhom, luiTren: number, nay: Nhom, lui: number): number => {
  const sau = Math.max(...tren.mieng.map((m) => m.co)) * 0.08; const am = cotNguyenAm(nay); const { cot } = tren;
  const duoi = Array.from(cot.duoi, (d, i) => (d > sau ? i + luiTren : -1)).filter((x) => x >= 0);
  const vuong = (l: number) => duoi.filter((x) => am.some(([a, b]) => x > a + l - 9 && x < b + l + 9)).length;
  const thu = Array.from({ length: 41 }, (_, i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 6).filter((d) => lui + d >= 0).map((d) => ({ l: lui + d, v: vuong(lui + d) }));
  return thu.reduce((a, b) => (b.v < a.v ? b : a)).l; // xếp sẵn từ gần tới xa
};

export const tuongPhan: KieuMo = {
  nguon: "079 «fewer trips / across / Town»",
  dung: (cau) => {
    let tre = 0;
    const cuoi = cau.length - 1;
    const hang = cau.map((d: Cum[], i): Nhom => {
      const tu = d.flatMap((c) => tuTrong(c.s).map((s) => ({ s, g: (i === cuoi ? "chot" : c.loai === "khoa" ? "dam" : i === 0 ? "manh" : "giua") as Giong })));
      return tu.reduce<Nhom | null>((n, { s, g }, j) => {
        if (i + j > 0) tre += j > 0 ? 1 : i === cuoi ? 3 : 1.5; // gốc: 0, 1 | 2,5 | 5,5
        const [vai, co] = VAI_TP[g];
        const m = chu(s, vai, co, VAO_TP[g], g === "chot" ? { ton: MAT_CHOT, chop: true, lop: -1, bong: [0, 1, 5, 0.1] } : g === "dam" ? {} : { bong: BONG_MANH });
        const moi: Nhom = { ...m, mieng: m.mieng.map((x): MiengTP => ({ ...x, giong: g, tre })) };
        return n ? ngang([n, moi], khe(n, moi)) : moi;
      }, null) as Nhom;
    });
    // câu nhiều từ hơn gốc: dồn nhịp để từ cuối vẫn vào ở khung 5,5 như «Town», nháy đúng giờ
    const ep = tre > 5.5 ? 5.5 / tre : 1;
    // dòng cuối nhiều từ: cả dòng nháy cùng lúc với từ cuối, kẻo có khung mất «12,5» mà còn «tỷ»
    const dep = hang.map((n): Nhom => ({ ...n, mieng: n.mieng.map((x) => { const t = (x as MiengTP).tre; return { ...x, tre: t * ep, ...(x.chop ? { chop: CHOP.map((c) => c + (tre - t) * ep) } : {}) } as MiengTP; }) }));
    const lui = dep.reduce<number[]>((a, n, i) => [...a, i === 0 ? 0 : neDuoi(dep[i - 1], a[i - 1], n, i === cuoi ? 0 : 109)], []);
    return doc(dep.map((n, i): HangXep => (i === cuoi
      ? { n, khe: 8, de: 27, buoc: i ? 99.6 : undefined, lui: lui[i], cacLui: [] }
      : /* chỉ đuôi p, y được cài xuống dòng dưới như «trips / across»; chân và cột chữ hở 5 px kẻo k, h chìm vào chữ đậm */ { n, khe: 7, de: -5, cat: 8, buoc: i ? 71 : undefined, lui: lui[i], cacLui: [] })));
  },
  nhipGoc: true, nhip: (_i, m) => (m as MiengTP).tre, raLech: () => 0, ra: "cat",
  theoTre: { vao: (_o, m) => VAO_TP[giongCua(m)], ra: (g, _o, m) => ra(Math.max(0, g), giongCua(m)) },
  bong: [1, 1.5, 6.5, 0.6], chop: CHOP,
};
