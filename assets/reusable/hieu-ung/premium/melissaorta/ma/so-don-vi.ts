// so-don-vi.ts: number-with-raised-light-unit, đo lại 31/12 theo gốc 056 «and / Over / 1500 sqft» (59,94 hình/giây, 22/do-a.json, 22/do-c.json).
// Poppins 800 trắng không bóng; từ giữa đảo màu nền rồi phủ 48% xám sáng; đơn vị Poppins Light Italic treo cao, đầu chữ x ngang đỉnh số.
// Mọi từ trồi chung một đường từ dưới lên, chỉ khác giờ vào; cả khối lắc quanh tâm rồi tắt dần.
import type { RaRieng, Vao } from "./dong";
import { type Cum, tuTrong } from "./khoa";
import type { KieuMo } from "./kieu";
import { type TenVai, VAI, type Vai } from "./phong";
import { type HangXep, type Mieng, beNgangNhom, chu, doc, doi, gop, ngang } from "./xep";

const VAI_SO = {
  soDau: { ho: "MoPoppins", net: 800, gian: -0.09 },
  soDauThoang: { ho: "MoPoppins", net: 800, gian: -0.06 },
  soGiua: { ho: "MoPoppins", net: 800, gian: -0.113 },
  soGiuaThoang: { ho: "MoPoppins", net: 800, gian: -0.07 },
  soTo: { ho: "MoPoppins", net: 800, gian: -0.054, ep: 1.03 },
  soDonVi: { ho: "MoPoppins", net: 300, nghieng: true, gian: -0.046 },
} as const satisfies Record<string, Vai>;
Object.assign(VAI, VAI_SO);
const vai = (t: keyof typeof VAI_SO) => t as unknown as TenVai;

/** Bảng đo theo khung gốc 60 hình/giây; `k` là khung 30 hình/giây. */
const tra60 = (b: readonly number[], k: number) => {
  const t = Math.min(b.length - 1, Math.max(0, 2 * k));
  const i = Math.floor(t);
  return b[i] + ((b[i + 1] ?? b[i]) - b[i]) * (t - i);
};
/** px còn cách chỗ đứng, tính trong cảnh (đã trừ máy quay). Hai dòng đầu về chậm hơn dòng số một chút. */
const TROI_DAU = [189, 163, 140, 124, 111, 100, 90, 83.3, 77.8, 71, 64.4, 59.3, 54.4, 49.8, 45.4, 40.9, 37.1, 33.8, 30.3, 27.2, 24.9, 22.3, 20, 17.6, 15.7, 14.1, 12.4, 10.9, 9.6, 8.5, 7.5, 6.4, 5.5, 4.6, 3.9, 3.3, 2.6, 2.2, 1.8, 1.5, 1.2, 1, 0.7, 0.4, 0.2, 0] as const;
/** Từ giữa ló thấp hơn rồi bắt kịp sau 13 khung gốc. */
const TROI_GIUA = TROI_DAU.map((y, i) => y + ([8, 7.6, 7.2, 6.8, 6.4, 6, 5.2, 4.4, 3.6, 2.8, 2, 1.2, 0.5][i] ?? 0));
const TROI_SO = [189, 161.5, 139.9, 124.5, 110.9, 98.8, 88, 78.5, 70.6, 63.6, 57, 51.2, 46.2, 41.7, 37.4, 33.3, 29.6, 26.5, 23.6, 21, 18.7, 16.6, 14.7, 13.1, 11.4, 9.8, 8.6, 7.5, 6.4, 5.4, 4.6, 4, 3.4, 2.8, 2.3, 1.8, 1.5, 1.2, 0.8, 0.5, 0.2, 0] as const;
/** Đơn vị vào sau số nửa nhịp nhưng về nhanh hơn. */
const TROI_DON_VI = TROI_SO.map((y, i) => y - 3.8 * Math.min(1, i / 4) * Math.max(0, 1 - Math.max(0, i - 12) / 20));
const RO = [0.28, 0.45, 0.6, 0.66, 0.71, 0.75, 0.78, 0.8, 0.82, 0.84, 0.855, 0.87, 0.88, 0.89, 0.9, 0.915, 0.925, 0.935, 0.945, 0.95, 0.955, 0.96, 0.965, 0.97, 0.975, 0.98, 0.98, 0.985, 0.985, 0.99, 0.99, 0.99, 1] as const;
/** Đơn vị nét mảnh hiện chậm hơn số. */
const RO_DON_VI = [0.08, 0.15, 0.24, 0.33, 0.43, 0.52, 0.6, 0.67, 0.73, 0.78, 0.82, 0.86, 0.89, 0.91, 0.93, 0.95, 0.96, 0.97, 0.98, 1] as const;
/** Từ giữa là hai lớp: đảo màu nền hiện trước (tím sẫm), lớp xám sáng #e7e7e7 tới sau 5 khung gốc rồi dừng ở 0,48 (nhạt dần). */
const RO_DAO = [0.15, 0.29, 0.49, 0.63, 0.67, 0.71, 0.74, 0.78, 0.8, 0.82, 0.84, 0.86, 0.87, 0.885, 0.9, 0.91, 0.92, 0.93, 0.94, 0.95, 0.95, 0.955, 0.96, 0.96, 0.965, 0.97, 0.975, 0.98, 0.985, 0.99, 1] as const;
const RO_XAM = [0, 0, 0, 0, 0, 0.03, 0.07, 0.1, 0.14, 0.17, 0.2, 0.23, 0.25, 0.27, 0.285, 0.3, 0.32, 0.34, 0.36, 0.375, 0.38, 0.385, 0.39, 0.4, 0.405, 0.41, 0.415, 0.42, 0.43, 0.44, 0.445, 0.45, 0.455, 0.46, 0.465, 0.47, 0.475, 0.48] as const;
const NHOE = [10, 10, 8, 5.8, 4.9, 4.3, 3.7, 2.9, 2.5, 2.1, 1.9, 1.5, 1.4, 1.2, 1, 0.8, 0.6, 0.4, 0.2, 0] as const;
const MAU_XAM = "#e7e7e7";
const troi = (duong: readonly number[], duc: readonly number[]): Vao => ({
  D: duong[0], r: 0.88, mo: 10, huong: "len", nhoe: 0,
  tuDo: (k) => ({ y: tra60(duong, k), nhoeX: 0, nhoeY: tra60(NHOE, k), duc: tra60(duc, k) }),
});
const VAO_DAU = troi(TROI_DAU, RO);
const VAO_SO = troi(TROI_SO, RO);
const VAO_DON_VI = troi(TROI_DON_VI, RO_DON_VI);
const VAO_DAO = troi(TROI_GIUA, RO_DAO);
const VAO_XAM = troi(TROI_GIUA, RO_XAM);

/** px gốc nhân PL ra cỡ xếp; khối tự co cho vừa hộp. */
const PL = 1.85;
const CO = { dau: 97.6 * PL, giua: 103.75 * PL, so: 95.1 * PL, donVi: 82 * PL } as const;
const LUI = { dau: 25.4 * PL, giua: 0, so: 12.5 * PL } as const;
const KHE_TU = 0.17;
const NANG = 56.7 * PL;
const THU_LUI = [0, -14, 14, -28, 28, -42, 42].map((x) => x * PL);
/** Giãn -0,09 đo ở «and»; từ dài hơn ba chữ («trung», «diện») dính nét nên nới. */
const vaiDau = (s: string) => vai(s.length > 3 ? "soDauThoang" : "soDau");
const tachDau = (ws: { s: string }[]) => ws.map((w) => w.s).join(" ").normalize("NFD");
/** Dấu nặng hay đuôi g, y của dòng trên sát dấu của dòng dưới thì đọc nhầm («thật» trên «gần»): nới khe giữa hai dòng. */
const neDau = (tren: { s: string }[] | undefined, nay: { s: string }[]): Partial<HangXep> => {
  const t = tren ? tachDau(tren) : "", n = tachDau(nay), nang = t.includes("\u0323"), duoi = /[gyqpj]/.test(t), mu = /[\u0300-\u031b]/.test(n);
  return nang || (duoi && mu) || n.includes("\u0309") ? { khe: 9 * PL, deDau: -6 * PL, deNang: -7 * PL } : duoi ? { khe: 9 * PL } : {};
};
type MiengTre = Mieng & { tre?: number };
type TuSo = { s: string; khoa: boolean };
const COSO = /\d/;
/** Giãn -0,113 đo ở «Over», chữ có nét xiên tự hở. Từ toàn nét thẳng, nét tròn («hơn», «gần») phải nới kẻo dính thành một khối. */
const vaiGiua = (s: string) => vai(/^[\x20-\x7e]*$/.test(s) && /[vwyx]/i.test(s) ? "soGiua" : "soGiuaThoang");

/** Dòng cuối: số đứng trước, phần còn lại là đơn vị («1500 | m²», «69 | triệu/m²»). Không có số thì từ cuối làm đơn vị. */
const tachDonVi = (ws: TuSo[]): [TuSo[], string | null] => {
  const iSo = ws.findIndex((w) => COSO.test(w.s));
  const cat = iSo >= 0 ? iSo + 1 : ws.length - 1;
  return cat < 1 || cat >= ws.length ? [ws, null] : [ws.slice(0, cat), ws.slice(cat).map((w) => w.s).join(" ")];
};

const dung: KieuMo["dung"] = (cau: Cum[][], o) => {
  const dong: TuSo[][] = cau.map((d) => d.flatMap((c) => tuTrong(c.s).map((s) => ({ s, khoa: c.loai === "khoa" }))));
  const cuoi = dong.length - 1;
  // từ đảo màu: từ khoá đầu tiên nằm trên dòng số; không khai thì lấy dòng ngay trên dòng số
  const tren = dong.slice(0, cuoi).flatMap((ws, li) => ws.map((w, j) => ({ ...w, li, j })));
  const khoa = tren.find((w) => w.khoa) ?? (cuoi >= 2 ? tren.find((w) => w.li === cuoi - 1) : undefined);
  // nền sáng: anh Long chọn giữ chữ trắng, đơn vị đậm nét (26/12, clip 0150), nên cần bóng để khỏi chìm; gốc trên nền tối không có bóng
  const muc: Partial<Mieng> = o.nen === "sang" ? { bong: [4, 6, 12, 0.35] } : {};
  let gio = -1;
  const hang = dong.map((ws, li): HangXep => {
    if (li === cuoi) {
      const [so, dv] = tachDonVi(ws);
      gio += li === 0 ? 1 : 3;
      const n = ngang(so.map((w, j) => chu(w.s, vai("soTo"), CO.so, VAO_SO, { ...muc, tre: gio + j, lop: 2 } as Partial<Mieng>)), KHE_TU * CO.so);
      const don = dv ? chu(dv, vai("soDonVi"), CO.donVi, VAO_DON_VI, { ...muc, tre: gio + so.length + 0.25, lop: 1 } as Partial<Mieng>) : null;
      return { n: don ? gop([n, doi(don, beNgangNhom(n) - 2.3 * PL, -NANG)]) : n, lui: LUI.so, khe: 9 * PL, buoc: li ? 80.6 * PL : undefined, nguong: 92 * PL, cacLui: THU_LUI.map((x) => LUI.so + x), ...neDau(dong[li - 1], ws) };
    }
    const laGiua = khoa?.li === li;
    const n = ngang(ws.map((w, j) => {
      gio += 1;
      if (!(laGiua && khoa?.j === j)) return chu(w.s, vaiDau(w.s), CO.dau, VAO_DAU, { ...muc, tre: gio, lop: 2 } as Partial<Mieng>);
      const chung = { tre: gio, chop: true, bong: null };
      return gop([
        chu(w.s, vaiGiua(w.s), CO.giua, VAO_DAO, { ...chung, ton: { dao: "#ffffff" }, lop: 3, ...(o.nen === "sang" ? { dam: 0.7 } : {}) } as Partial<Mieng>),
        chu(w.s, vaiGiua(w.s), CO.giua, VAO_XAM, { ...chung, ton: { mau: MAU_XAM }, lop: 4, soTu: 0, theoTruoc: true } as Partial<Mieng>),
      ]);
    }), KHE_TU * CO.dau);
    const lui = laGiua ? LUI.giua : LUI.dau;
    return { n, lui, khe: 1.5 * PL, buoc: li ? 76.2 * PL : undefined, nguong: 92 * PL, cacLui: THU_LUI.map((x) => lui + x), ...neDau(dong[li - 1], ws) };
  });
  return doc(hang);
};

/** Khối lắc quanh tâm: ngả phải 6 độ, sang trái gần 3 độ, về phải 1 độ rồi nằm yên. Độ, dương = ngả phải. */
const LAC = [7, 6.8, 6.4, 6, 5.2, 4.6, 4.1, 3.9, 3.8, 3.7, 3.6, 3.3, 3, 2.3, 1.55, 0.95, 0.3, -0.15, -0.75, -1.3, -1.7, -2.1, -2.35, -2.5, -2.65, -2.7, -2.65, -2.5, -2.35, -2.15, -1.9, -1.65, -1.4, -1.1, -0.8, -0.5, -0.25, 0, 0.2, 0.45, 0.62, 0.73, 0.8, 0.88, 0.9, 0.87, 0.77, 0.67, 0.53, 0.38, 0.28, 0.15, 0, -0.12, -0.22, -0.32, -0.45, -0.53, -0.6, -0.65, -0.65, -0.65, -0.65, -0.68, -0.7, -0.7, -0.68, -0.62, -0.57, -0.52, -0.48, -0.42, -0.38, -0.33, -0.3] as const;
/** Cú quất máy đưa cả khối từ phải vào trong 7 khung gốc, lố trái 6 px rồi trôi về. */
const DUA = [110, 84, 56, 34, 19, 8, 0, -4.5, -6, -5.5, -4.8, -4, -3.4, -3, -2.6, -2.4, -2.3, -2.3, -2.2, -2.2, -2.2, -2.1, -2.1, -2.1, -2, -2, -2, -2, -2, -1.9, -1.8, -1.7, -1.7, -1.7, -1.6, -1.5, -1.4, -1.3, -1.2, -1.1, -1, -0.8, -0.7, -0.5, -0.4, -0.3, -0.2, -0.1, 0] as const;
/** Ra: bị quất chéo lên trái cùng máy, chừng 6 khung gốc. */
const RA_X = [0, -7, -27, -52, -103, -190, -330] as const;
const RA_Y = [0, -10, -25, -45, -79, -135, -225] as const;
const raQuat: RaRieng = (g) => (2 * g > 5.5 ? null : { x: tra60(RA_X, g), y: tra60(RA_Y, g), nhoeX: tra60([0, 3, 7, 11, 19, 34, 50], g), nhoeY: tra60([0, 3.5, 5.5, 8, 14, 24, 36], g), duc: tra60([1, 1, 1, 0.95, 0.85, 0.7, 0.5], g) });

export const soDonVi: KieuMo = {
  nguon: "056 «and / Over / 1500 sqft», bản tiếng Việt",
  dung,
  nhipGoc: true,
  nhip: (_i, m) => (m as MiengTre).tre ?? 0,
  ra: raQuat,
  raLech: () => 0,
  bong: [0, 0, 0, 0],
  chop: [4.5, 6.5, 8.5], // «Over» tắt ba lần, mỗi lần hai khung gốc
  khoi: (k) => ({ xoay: tra60(LAC, k), x: tra60(DUA, k) }),
};
