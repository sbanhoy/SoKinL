// kieu-khoi.ts: kiểu khối phẳng, thêm 25/12 (đã nhái cạnh bản gốc). Số đo: ../kieu/<tên>.md.
import { HUT_073, type Mau073, VAO, type Vao, raQuet, raTan073, vaoLuot, vaoSauLoe } from "./dong";
import { DAO, co_, loi, noRong } from "./do-nghe";
import { type Cum, tuTrong } from "./khoa";
import type { KieuMo } from "./kieu";
import { type HangXep, type Mieng, type Nhom, type Ton, beNgangNhom, chu, doc, doi, ngang } from "./xep";

/** Rải các từ của một dòng cho hai mép chạm hai mép dòng to, chừa `thut` mỗi bên. */
const raiDeu = (cac: Nhom[], rong: number, thut: number): Nhom => {
  if (cac.length === 1) return doi(cac[0], (rong - beNgangNhom(cac[0])) / 2, 0);
  const khe = (rong - 2 * thut - cac.reduce((t, n) => t + beNgangNhom(n), 0)) / (cac.length - 1);
  return doi(ngang(cac, khe), thut, 0);
};
const cungDong = (s: string, vai: Parameters<typeof chu>[1], co: number, vao: Parameters<typeof chu>[3], them: Parameters<typeof chu>[4] = {}) => tuTrong(s).map((t) => chu(t, vai, co, vao, them));

const coThanh = (kyTu: string | undefined) => /[\u0300-\u0303\u0306\u0309\u0323]/.test((kyTu ?? "").normalize("NFD"));
/** Chất bạc của «recreational» (008): sẫm hơn bạc chung để còn đọc được trên trời, tường sáng. */
const BAC_SAM = { ruot: "linear-gradient(90deg,#c6c5c8,#b2b1b4 26%,#a3a2a6 43%,#f0eff1 45.5%,#f6f6f6 53%,#a09fa3 58%,#8f8d91 61% 95%,#77757a 96.3%,#fff 97.8%,#c9c8cb)" };
/** Số đo bản lắc của bậc thang, theo từ khoá cao 196: cỡ dòng trước và sau từ khoá, phần đè, thụt của dòng trên và phần dòng dưới thò qua mép phải (tỉ lệ bề ngang dòng neo). */
const BAC = {
  quetLac: { truoc: 122, sau: 122, de: 0.13, thut: 0.1, tho: 0.04 }, // 008
} as const;
/** Bậc thang quét ngang: từ khoá to nhất và đen trên nền sáng, _giọng mềm_ mang chất bạc. Dòng rộng nhất làm neo ở mép trái, dòng trên thụt vào một chút, dòng dưới bám và thò qua mép phải.
 * Bản lắc: hai từ thường đứng sau từ khoá («*10* năm bên») chồng thành cột nhỏ lấp góc như «$10 a / million». */
const bacThang = (vao: keyof typeof BAC): KieuMo["dung"] => (cau, o) => {
  const b = BAC[vao];
  const hangTo = cau.findIndex((d) => co_(d, "khoa"));
  const cac = cau.map((d, i) => {
    const nho = i < hangTo ? b.truoc : b.sau;
    const ve = (c: Cum, j: number): Nhom => {
      const ton = c.loai === "khoa" ? (o.nen === "sang" ? "den" : "trang") : c.loai === "mem" ? (vao === "quetLac" && o.nen === "sang" ? BAC_SAM : "bac") : "trang";
      const [vai, co] = c.loai === "khoa" ? (["popDam", 196] as const) : (["popDam", nho] as const);
      const tu = tuTrong(c.s);
      if (vao === "quetLac" && c.loai === "thuong" && tu.length === 2 && d[j - 1]?.loai === "khoa") {
        const cot = doc(tu.map((t, h): HangXep => ({ n: chu(t, vai, co, VAO[vao], { lop: i, ton }), khe: 0.05 * co, de: 0.12 * co, lui: h ? 0 : 0.3 * co })), false);
        return doi(cot, 0, -Math.max(...cot.mieng.map((m) => m.y)));
      }
      return chu(c.s, vai, co, VAO[vao], { lop: i, ton });
    };
    const n = d.map(ve).reduce<Nhom | null>((tren, m, j) => {
      if (!tren) return m;
      const cham = vao === "quetLac" && d[j - 1].loai === "khoa" && !coThanh(d[j - 1].s.at(-1)) && !tuTrong(d[j].s).some((t) => coThanh(t[0])); // từ sau lấn lên từ khoá, trừ khi có dấu ở chỗ chạm
      return ngang([tren, m], cham ? -0.12 * 196 : 18);
    }, null) as Nhom;
    return { n, rong: beNgangNhom(n), co: co_(d, "khoa") ? 196 : nho };
  });
  const neo = cac.reduce((a, c, i) => (c.rong > cac[a].rong ? i : a), 0);
  const rongNeo = cac[neo].rong;
  return doc(cac.map(({ n, rong, co }, i): HangXep => ({ n, khe: 0.06 * co, de: b.de * co, lui: i === neo ? 0 : i < neo ? Math.min(b.thut * rongNeo, rongNeo - rong) : Math.max(0.05 * rongNeo * (i - neo), rongNeo * (1 + b.tho * (i - neo)) - rong) })));
};

/** 010, đo 29/12 trên khung đứng yên, px ở khung 1080: cỡ, bước chân (em), phần đè (em). */
const CO_010 = { truoc: 142, khoa: 185.5, sau: 120.5, buocKhoa: 0.58, buocSau: 0.472, buocNguc: 0.655 };
const BONG_010: [number, number, number, number] = [4, 4, 11.5, 0.27];
/** Ba bậc: dòng trước cỡ vừa, từ khoá to nhất (đen trên nền sáng) đè chân dòng trước, dòng sau nhỏ đè chân từ khoá và thò qua mép phải 0,146 bề ngang. Không đánh dấu thì dòng dài nhất là từ khoá. Cả khối quét vào cùng lúc. */
const bacQuet: KieuMo["dung"] = (cau, o) => {
  const danhDau = cau.findIndex((d) => co_(d, "khoa"));
  const to = danhDau >= 0 ? danhDau : cau.reduce((a, d, i) => (loi(d).length > loi(cau[a]).length ? i : a), 0);
  const hang = cau.map((d, i) => {
    const co = i === to ? CO_010.khoa : i < to ? CO_010.truoc : CO_010.sau;
    const ton = co_(d, "mem") ? "bac" as const : i === to && o.nen === "sang" ? { mau: "#000" } : "trang" as const; // gốc đen tuyền
    return { co, n: chu(loi(d), i > to ? "khoiTho" : "khoiThoSit", co, VAO.quet, { ton, lop: i, bong: BONG_010 }) };
  });
  const rong = hang.map((h) => beNgangNhom(h.n)); const neo = rong[to];
  return doc(hang.map(({ n, co }, i): HangXep => ({
    n, khe: 0.05 * co, de: (i === to ? 0.14 : 0.25) * co, buoc: (i === to ? CO_010.buocKhoa : i < to ? CO_010.buocNguc : CO_010.buocSau) * co, cat: i === to + 1 && o.nen === "sang" ? 0.05 * co : undefined,
    lui: i === to ? 0 : i < to ? Math.min(0.05 * neo, neo - rong[i]) : Math.max(0.05 * neo, neo * (1 + 0.146 * (i - to)) - rong[i]),
  })));
};
/** Cụm trước ngực: mọi dòng một cỡ, trắng; dòng hai cho nền thấm qua một chút. Hai dòng thì canh giữa; ba dòng thì dòng đầu lệch trái, dòng cuối dạt phải. */
const cumNguc: KieuMo["dung"] = (cau) => {
  const hang = cau.map((d, i) => chu(loi(d), "khoiTho", CO_010.sau, VAO.quet, { lop: i, thau: i === 1 ? 0.15 : undefined }));
  const rong = hang.map(beNgangNhom); const dai = Math.max(...rong); const n = hang.length;
  return doc(hang.map((h, i): HangXep => ({ n: h, khe: 0.03 * CO_010.sau, de: (n > 2 ? 0.17 : 0.07) * CO_010.sau, buoc: (n > 2 ? 0.565 : CO_010.buocNguc) * CO_010.sau, lui: n > 2 && i === 0 ? Math.min(0.04 * dai, dai - rong[0]) : n > 2 && i === n - 1 ? dai * 1.03 - rong[i] : (dai - rong[i]) / 2 + (n === 2 && i === 1 && rong[1] < rong[0] ? 0.06 * dai : 0) })));
};

/** 073, đo 29/12 trên khung đứng yên, px ở khung 1080: từ to, từ nhỏ cạnh từ to, cột hai từ ở dòng đầu. */
const CO_073 = { to: 146, nho: 78, cotTren: 132, cotDuoi: 85 };
const mau073 = (m: Mieng): Mau073 => (typeof m.ton === "object" && "dao" in m.ton ? "dao" : typeof m.ton === "object" ? "den" : "trang");
const DEN: Ton = { mau: "#000" };
/** Dòng cho lấn sâu lên dòng trên như gốc (dấu của «más» nằm lọt vào «las»). Riêng dấu hai tầng (ấ, ắ, ổ) và chữ hoa mang dấu thì giữ khe, không thì mất dấu. */
const dauCao = (d: ReadonlyArray<{ s: string }>) => /[\u0302\u0306][\u0300\u0301\u0303\u0309]|\p{Lu}\u0323?[\u0300-\u0303\u0306\u0309]/u.test(d.map((c) => c.s).join(" ").normalize("NFD"));
/** Chữ trắng có nét cao (h, t, đ) đè lên dòng trắng phía trên thì dính vào nhau: cũng giữ khe. Đuôi g, y của dòng trên bị dòng đen che cũng vậy. */
const coNetCao = (d: ReadonlyArray<{ s: string; loai?: string }>) => /[bdđfhklt0-9]|\p{Lu}/u.test(d.filter((c) => c.loai !== "mem").map((c) => c.s).join(" "));
const coDuoi = (d: ReadonlyArray<{ s: string }>) => /[gjpqy]/.test(d.map((c) => c.s).join(" ").normalize("NFD"));
/** Khối gạch: dòng đầu đen, dòng giữa trắng, dòng cuối đảo màu và làm neo. _Giọng mềm_ là từ nhỏ: đứng sau từ to ở dòng đầu thì chồng hai tầng («es / una»), đứng trước từ to thì nằm cùng chân («propiedades más»). */
const gachLuot: KieuMo["dung"] = (cau, o) => {
  const cuoi = cau.length - 1;
  const hang = cau.map((d, i): { n: Nhom; nhoTruoc: boolean } => {
    const mau: Mau073 = i === cuoi || co_(d, "khoa") ? "dao" : i === 0 && o.nen === "sang" ? "den" : "trang";
    const ve = (s: string, co: number, q: Mau073) => chu(s, "khoiTho", co, vaoLuot(q, co / CO_073.to), { ton: q === "dao" ? DAO : q === "den" ? DEN : "trang", lop: i });
    const coTo = d.some((c) => c.loai !== "mem");
    const n = ngang(d.map((c, j) => {
      const tu = tuTrong(c.s);
      if (c.loai !== "mem" || !coTo) return ve(c.s, CO_073.to, c.loai === "mem" ? "trang" : mau);
      if (j === 0 || i > 0 || tu.length < 2) return ve(c.s, CO_073.nho, "trang");
      const cot = doc([{ n: ve(tu[0], CO_073.cotTren, "trang"), khe: 0 }, { n: ve(tu.slice(1).join(" "), CO_073.cotDuoi, "trang"), khe: 0.03 * CO_073.cotDuoi, de: 0.1 * CO_073.cotDuoi, buoc: 51, lui: 43.5, cacLui: [] }], false);
      return doi(cot, 0, -15 - Math.max(...cot.mieng.map((m) => m.y)));
    }), i === 0 ? 4 : 18);
    return { n, nhoTruoc: coTo && d[0].loai === "mem" };
  });
  const rong = hang.map((h) => beNgangNhom(h.n)); const neo = rong[cuoi]; const co = CO_073.to;
  return doc(hang.map(({ n, nhoTruoc }, i): HangXep => {
    const giua = (neo - rong[i]) / 2;
    return { n, khe: 0.03 * co, de: (i < cuoi && coNetCao(cau[i]) ? 0.04 : dauCao(cau[i]) ? 0.13 : 0.34) * co, buoc: (nhoTruoc ? 0.318 : i === cuoi ? 0.6 : 0.575) * co, lui: i === cuoi ? 0 : (i === 0 ? Math.min(0, giua) - 0.045 * co : nhoTruoc ? giua - 0.02 * co : 0.73 * giua - 0.07 * co) };
  }));
};
/** Cụm sau loé: dòng trên trắng, *từ khoá* đảo màu; dòng cuối to nhất, đen trên nền sáng, thụt trái một chút so với dòng trên. */
const cumSauLoe: KieuMo["dung"] = (cau, o) => {
  const cuoi = cau.length - 1;
  const hang = cau.map((d, i) => ngang(d.map((c) => {
    const q: Mau073 = c.loai === "khoa" ? "dao" : i === cuoi && o.nen === "sang" ? "den" : "trang";
    return doi(chu(c.s, "khoiTho", i === cuoi ? 146.7 : q === "dao" ? 135.4 : 125.6, vaoSauLoe(q), { ton: q === "dao" ? DAO : q === "den" ? DEN : "trang", lop: i }), 0, q === "dao" && i < cuoi ? -6.6 : 0);
  }), 15));
  const rong = hang.map(beNgangNhom); const neo = rong[cuoi];
  return doc(hang.map((n, i): HangXep => ({ n, khe: 0.03 * 146, de: (dauCao(cau[i]) || (i > 0 && coDuoi(cau[i - 1])) || /\d/.test(loi(cau[i])) ? 0.08 : 0.2) * 146, buoc: 0.602 * 146, lui: i === cuoi ? 0 : neo >= rong[i] ? Math.min(31, neo - rong[i] + 23) : (neo - rong[i]) / 2 + 7 })));
};

/** 094 đo từng khung 29/12 (30 hình/giây, khung 0 = từ đầu hiện). Cả khối nghiêng CHUNG một góc quanh tâm, như treo lắc; mỗi từ rơi, vọt quá rồi nổi lên và đung đưa ngang theo đường riêng. px ứng với từ nhỏ cỡ 106, từ to cỡ 178. */
const GOC_094 = [3.60, 3.85, 4.03, 4.12, 4.09, 3.93, 3.62, 3.19, 2.65, 2.06, 1.46, 0.82, 0.15, -0.39, -0.85, -1.36, -1.75, -1.97, -2.10, -2.14, -2.08, -1.92, -1.64, -1.27, -0.90, -0.51, -0.11, 0.29, 0.66, 0.96, 1.20, 1.37, 1.49, 1.57, 1.64, 1.61, 1.46, 1.29, 1.09, 0.84, 0.58, 0.38, 0.19, -0.04, -0.23, -0.34, -0.73, -1.00, -1.15, -1.26, -1.33, -1.35, -1.33, -1.27, -1.17, -1.03, -0.87, -0.68, -0.48, -0.27];
const X_094 = [-3.9, -3.9, -3.9, -3.9, -3.9, -3.9, -3.9, -3.9, -3.9, -3.7, -2.0, 0.4, 2.7, 4.7, 6.3, 7.4, 8.0, 8.0, 7.8, 7.1, 6.3, 5.1, 3.9, 2.6, 1.3, -0.1, -1.5, -2.8, -4.2, -5.4, -6.4, -7.2, -7.9, -8.3, -8.5, -8.4, -8.2, -7.5, -7.0, -6.1, -5.4, -4.4, -3.6, -2.7, -2.0, -1.2, -0.6, -0.1, 0.5, 1.0, 1.6, 2.1, 2.1, 2.1, 2.1, 2.1, 2.1, 2.1, 2.1, 2.1];
type Duong = { x: readonly number[]; y: readonly number[]; duc: readonly number[]; nhoe: readonly number[] };
const DUONG_094: Record<"dau" | "giua" | "cuoi" | "to", Duong> = {
  dau: { x: [9.4, 13.5, 16.9, 19.8, 22.1, 23.8, 25.1, 26.2, 27.2, 27.6, 27.1, 26.0, 24.9, 24.0, 23.5, 23.4, 23.5, 23.5, 23.3, 23.0, 22.7, 22.2, 21.6, 20.8, 19.9, 18.9, 18.1, 17.4, 16.7, 16.1, 15.4, 14.6, 13.8, 13.0, 12.0, 10.9, 9.9, 8.7, 7.6, 6.4, 5.3, 4.1, 3.0, 2.0, 0.9, 0.0, -0.9], y: [-79.8, 6.3, 56.3, 86.4, 103.4, 110.4, 107.8, 102.3, 94.3, 81.7, 68.5, 54.2, 39.6, 26.7, 15.9, 4.2, -3.7, -9.7, -14.1, -16.5, -17.1, -17.0, -15.3, -13.1, -10.2, -7.4, -4.2, -1.1, 1.9, 4.3, 6.1, 7.6, 8.7, 9.6, 10.3, 10.5, 9.5, 8.9, 7.9, 6.8, 4.9, 4.3, 3.4, 1.8, 0.7, 0.0, -0.6], duc: [0.85, 1], nhoe: [7, 4.5, 2, 1, 0] },
  giua: { x: [-12.5, -6.6, -5.4, -4.6, -4.3, -4.3, -4.3, -4.4, -4.7, -5.5, -6.7, -7.7, -8.2, -8.0, -7.3, -6.0, -4.5, -2.8, -1.2, 0.4, 1.9, 3.2, 4.4, 5.6, 6.6, 7.6, 8.5, 9.4, 10.1, 10.6, 10.9, 11.0, 10.9, 10.4, 9.9, 9.1, 8.2, 7.2, 6.2, 5.2, 4.1, 2.9, 1.8, 0.9, 0.0, -1.0], y: [-328.1, -94.5, 11.0, 64.3, 89.5, 98.9, 98.4, 91.6, 81.0, 68.4, 54.9, 41.0, 28.2, 16.8, 6.7, -1.6, -7.9, -12.3, -15.4, -16.7, -17.0, -16.3, -14.4, -12.1, -9.6, -6.9, -4.1, -1.8, 0.5, 2.2, 3.8, 5.1, 5.7, 6.4, 6.6, 6.3, 5.9, 5.4, 4.7, 3.8, 3.2, 2.4, 1.4, 0.7, 0.0, -0.7], duc: [0.38, 0.9, 1], nhoe: [46, 11.7, 7.4, 3.9, 1.3, 0] },
  // từ nhỏ cuối không rơi: hiện tại chỗ thấp nhất rồi nổi lên cùng hàng
  cuoi: { x: [1.5, 1.3, 0.4, -1.1, -3.0, -4.7, -5.9, -6.6, -6.7, -6.4, -6.0, -5.3, -4.5, -3.8, -3.0, -2.4, -2.0, -1.4, -0.8, -0.2, 0.6, 1.3, 2.0, 2.5, 3.0, 3.4, 3.7, 3.8, 3.8, 3.7, 3.5, 3.1, 2.8, 2.3, 1.8, 1.4, 0.9, 0.5, 0.0, -0.4], y: [65.9, 71.5, 68.4, 58.7, 46.7, 34.4, 21.4, 8.9, 0.3, -7.8, -14.2, -18.5, -21.1, -22.6, -21.9, -21.0, -18.8, -16.2, -13.4, -10.3, -7.2, -4.6, -1.9, 0.1, 2.0, 3.4, 4.3, 4.8, 4.7, 5.1, 4.9, 4.5, 4.1, 3.9, 2.6, 1.7, 1.3, 0.7, -0.1, -0.6], duc: [0.6, 0.88, 1], nhoe: [1.7, 0.8, 0] },
  to: { x: [-23.4, -1.1, 5.2, 7.0, 6.2, 4.7, 2.8, 0.9, -0.4, -1.2, -1.8, -1.9, -1.7, -1.4, -1.1, -0.8, -0.5, -0.3, -0.1, 0.0, 0.2, 0.4, 0.6, 0.9, 1.1, 1.3, 1.5, 1.7, 1.8, 1.9, 1.8, 1.7, 1.6, 1.4, 1.2, 0.9, 0.8, 0.6, 0.4, 0.2, 0.1, 0.0, -0.2], y: [-420.4, -98.6, 31.5, 95.8, 120.7, 125.4, 118.2, 104.2, 86.5, 67.4, 48.7, 31.2, 15.9, 3.2, -6.7, -13.9, -18.5, -21.1, -21.5, -20.4, -18.3, -15.5, -12.4, -9.1, -5.9, -2.9, -0.2, 2.1, 3.7, 4.7, 5.5, 5.8, 5.8, 5.6, 5.3, 4.5, 3.9, 2.9, 2.3, 1.4, 0.7, -0.1, -0.6], duc: [0.55, 0.95, 1], nhoe: [40, 15, 9, 2.2, 0.9, 0] },
};
/** Trong bảng thì nội suy, hết bảng giữ số cuối. */
const tra = (b: readonly number[], k: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(k))); const sau = b[Math.min(b.length - 1, i + 1)]; return b[i] + (sau - b[i]) * Math.min(1, Math.max(0, k - i)); };
const veYen = (b: readonly number[], k: number) => (k <= b.length - 1 ? tra(b, k) : b[b.length - 1] * Math.max(0, 1 - (k - b.length + 1) / 6));
const vao094 = (d: Duong): Vao => ({ D: 0, r: 0.5, mo: 3, huong: "xuong", nhoe: 0, tuDo: (k) => ({ x: veYen(d.x, k), y: veYen(d.y, k), duc: tra(d.duc, k), nhoeY: tra(d.nhoe, k) }) });
const VAO_094 = { dau: vao094(DUONG_094.dau), giua: vao094(DUONG_094.giua), cuoi: vao094(DUONG_094.cuoi), to: vao094(DUONG_094.to) };
/** Hết bảng (2 giây) thì lắc tiếp, tắt dần. */
const chaoChung = (k: number) => ({ xoay: k < GOC_094.length - 1 ? tra(GOC_094, k) : 1.75 * Math.exp(-(k - 34) / 67) * Math.cos((2 * Math.PI * (k - 34)) / 35), x: tra(X_094, k) });

/** 094: từ đầu sát mép trái, từ cuối sát mép phải của từ to; khoảng trắng dãn ra cho vừa. Ba từ thì từ giữa nằm giữa bề dài từ to (đo gốc: giữa trung điểm hai từ biên và tâm từ to). */
const MEP_094 = 5;
const raiTrong = (tu: Nhom[], rong: number): Nhom => {
  if (tu.length !== 3) return raiDeu(tu, rong, MEP_094);
  const [a, b, c] = tu.map(beNgangNhom); const trong = rong - 2 * MEP_094;
  const giua = (a + trong - c) / 4 + trong / 4 - b / 2;
  const k1 = Math.max(30, Math.min(trong - a - b - c - 30, giua - a));
  return ngang([ngang([tu[0], tu[1]], k1), tu[2]], trong - a - b - c - k1);
};

export const KIEU_KHOI: Record<string, KieuMo> = {
  "side-whip-stair-stack": {
    gian: { khoiTho: -0.042 },
    nguon: "010 «The / Lehigh / Acres», phanh êm; đo từng khung 29/12",
    dung: bacQuet, nhip: () => 0, ra: raQuet(), raLech: () => 0, bong: BONG_010,
  },
  "side-whip-chest-lines": {
    gian: { khoiTho: -0.042 },
    nguon: "010 «you see / today», «isn't / gonna / be»: cụm nối đứng TRƯỚC ngực, cùng font với khối sau đầu",
    dung: cumNguc, nhip: () => 0, ra: raQuet(true), theoTre: { vao: (o) => (o > 2 ? VAO.quetNhanh : VAO.quet), ra: (g) => raQuet(true)(g) }, raLech: () => 0, bong: BONG_010,
  },
  "side-whip-stair-swing": {
    nguon: "008 «$10 / million / recreational / trail», vọt rồi lắc; chỉ dùng khi muốn vui",
    dung: bacThang("quetLac"), nhip: (_i, m) => m.hang * 8, ra: "cat", raLech: () => 0, bong: [0, 0, 4.5, 0.26],
  },
  "spread-over-heavy-pendulum": {
    nguon: "094 «it isn't the / numbers»",
    dung: (cau) => {
      const cap: Array<{ nho: Cum[]; to: Cum[] }> = [];
      const laTo = (d: Cum[]) => (cau.some((x) => co_(x, "khoa")) ? co_(d, "khoa") : d === cau[cau.length - 1]); // không đánh dấu thì dòng cuối là từ to
      cau.forEach((d) => { if (laTo(d)) cap.push({ nho: [], to: d }); });
      let j = 0;
      cau.forEach((d) => { if (laTo(d)) j++; else cap[Math.min(j, cap.length - 1)].nho.push(...d); });
      return doc(cap.flatMap(({ nho, to }): HangXep[] => {
        const cacTu = nho.flatMap((c) => tuTrong(c.s));
        const tuNho = cacTu.map((x, i) => chu(x, "grotThuong", 106, VAO_094[i === 0 ? "dau" : i === cacTu.length - 1 ? "cuoi" : "giua"], { lop: 5 }));
        const canRong = tuNho.reduce((t, n) => t + beNgangNhom(n), 0) + Math.max(0, tuNho.length - 1) * 58 + 12;
        const { n, co } = noRong((x) => chu(loi(to), "grotDam", x, VAO_094.to), canRong, 178, 300);
        const duoi: HangXep = { n, khe: 12, de: 0.03 * co, buoc: 0.5 * co, cacLui: [] }; // cấm dời ngang: dòng nhỏ phải nằm gọn trong bề dài từ to (anh Long 29/12)
        return tuNho.length ? [{ n: raiTrong(tuNho, beNgangNhom(n)), khe: 10, lui: tuNho.length === 1 ? (beNgangNhom(n) - beNgangNhom(tuNho[0])) / 2 : MEP_094 }, duoi] : [duoi];
      }));
    },
    nhip: (_i, m, j) => Math.floor(m.hang / 2) * 14 + (m.hang % 2 ? 5 : m.vao === VAO_094.cuoi ? 7 : j), khoi: chaoChung, ra: "cat", raLech: (i, n) => (i === n - 1 ? 1 : 0), bong: [0, 3, 5, 0.25],
  },
  "glow-rays-keyword": {
    gian: { grotDam: -0.07, grotThuong: -0.06 }, // đo gốc 26/12: work/2026-12-24-chu-melissaorta/ma-89/gian-chu.tsv
    nguon: "081 «I've lost / listings»",
    dung: (cau) => doc(cau.map((d, i): HangXep => {
      if (co_(d, "khoa")) return { n: chu(loi(d), "grotDam", 158, VAO.sapTo, { vien: 2, phat: true, lop: 9 }), khe: 8, de: 6, lui: i ? -30 : 0 };
      return { n: ngang(cungDong(loi(d), "grotThuong", 107, VAO.sapNho), 42), khe: 10 };
    })),
    nhip: (_i, m, j) => m.hang * 6 + (m.phat ? 0 : j * 2), ra: (g) => (g >= 2 ? null : { duc: g < 1 ? 0.75 : 0.15 }), raLech: () => 0, bong: [3, 4, 3, 0.28], tia: true,
  },
  "suck-to-head-flash-swap": {
    gian: { khoiTho: -0.027 }, // đo tám từ ở 073: -0,015 tới -0,036
    nguon: "073 «esta es una / de las / propiedades más / hermosas»: khối gạch trượt vào, rồi bị hút về đỉnh đầu; đo từng khung 29/12",
    dung: gachLuot, nhip: () => 0, ra: "hut", hut: HUT_073, raLech: () => 0, bong: BONG_010,
  },
  "suck-to-head-flash-swap-sau": {
    gian: { khoiTho: -0.008 },
    nguon: "073 «en todo / Lehigh»: cụm trồi lên sau cú loé",
    dung: cumSauLoe, nhip: () => 0, ra: "mo", theoTre: { vao: (_o, m) => m.vao, ra: (g, _o, m) => raTan073(g, mau073(m)) }, raLech: () => 0, bong: BONG_010,
  },
};
