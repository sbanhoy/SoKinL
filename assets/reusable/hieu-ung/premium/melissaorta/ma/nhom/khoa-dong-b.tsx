// khoa-dong-b.tsx: bốn kiểu nhóm khoa-dong-b, học từ @melissaortarealtor.
// Số đo: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md; ảnh gốc: work/2026-12-24-chu-melissaorta/day/<mốc>/{vao,giua,net,ra}.jpg.
// Gọi qua ChuMo: themed-three-font-stack, still-quote-anchor, tight-two-line-caption.
// Component: PhuDeMotTu (one-word-running-caption: một từ/cụm mỗi lúc, đổi cứng theo lời).
// Đảo màu nền: không kiểu nào dùng difference; không bọc thẻ cha có transform/opacity/filter.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { type HopChu, VeLop } from "../ChuMo";
import { type TrangThai, type Vao, VAO } from "../dong";
import { type Bong, type HangXep, type Mieng, type Nhom, beNgangNhom, chu, doc, ngang } from "../xep";
import { type Cum, tuTrong } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import { type TenVai, VAI, type Vai, doChu, useFontSan } from "../phong";

/* ---------- vai chữ thêm (phong.ts chưa có; tên kdb để không đụng nhóm khác) ---------- */
const VAI_THEM = {
  kdbPop7Rong: { ho: "MoPoppins", net: 700, gian: -0.02 },
  kdbO: { ho: "MoOswald", net: 700, gian: -0.005 },
  kdbSerif8: { ho: "MoPlayfair", net: 800, gian: -0.045 },
} as const satisfies Record<string, Vai>;
Object.assign(VAI, VAI_THEM);
const v = (t: keyof typeof VAI_THEM) => t as unknown as TenVai;

/* ---------- mảnh ghép ---------- */
const loi = (d: Cum[]) => d.map((c) => c.s).join(" ");
const tra = (b: readonly number[], k: number) => {
  const i = Math.min(b.length - 1, Math.max(0, Math.floor(k)));
  const j = Math.min(b.length - 1, i + 1);
  return b[i] + (b[j] - b[i]) * Math.min(1, Math.max(0, k - i));
};
type MiengTre = Mieng & { tre?: number };
const treOf = (m: Mieng) => (m as MiengTre).tre ?? 0;

// ───────── 1. themed-three-font-stack (054 «that's just / A BUNCH OF / HOCUS POCUS») ─────────
// Đo ảnh gốc 054 (vao/giua/net/ra): 3 dòng, canh giữa, bề rộng 577/660/915 (0,63/0,72/1);
// chân dòng cách đều ~129 px; dòng 1 sans trắng 700-800 (x-height ~70, cap ~91); dòng 2 chữ sáp chảy đậm
// (A, OF trắng · BUNCH đen, cap ~108, giọt chảy thò ~15); dòng 3 serif tím #8A0A92 cap ~111, rộng ~915 (85% khung);
// bóng mềm nhỏ 3/3/4/0,35; vào từ dưới D~185 trong 9 khung, nhoè dọc ~40 px khung đầu, mờ 0,15→1;
// lệch giờ theo lời [0,3,3,4,7,13,17] khung; khối lớn dần 1→1,25 lần từ +500 đến +700 ms rồi đứng;
// ra trôi lên ~55 px, mờ + nhoè dọc ~40 px trong 9 khung, dòng trên mờ trước dòng dưới.
const THEME_DELAY = [0, 3, 3, 4, 7, 13, 17];
const VAO_THEME: Vao = {
  D: 185, r: 0.72, mo: 6, huong: "len", nhoe: 0.5,
  bang: [185, 144, 106, 71, 47, 29, 20, 8, 5, 0],
};
const dungTheme: KieuMo["dung"] = (cau) => {
  const CO = [155, 150, 199];
  const soDong = cau.length;
  let wi = 0;
  const hang = cau.map((d, i): Nhom => {
    const laCuoi = soDong > 1 && i === soDong - 1;
    const laGiua = i > 0 && !laCuoi;
    const ws = tuTrong(loi(d));
    const co = laCuoi ? CO[2] : laGiua ? CO[1] : CO[0];
    const cac = ws.map((t, j): Nhom => {
      const idx = wi++;
      const tre = THEME_DELAY[idx] ?? 17 + Math.round((idx - 6) * 2.5);
      if (laCuoi) return chu(t, v("kdbSerif8"), co, VAO_THEME, { ton: { mau: "#8A0A92" }, soTu: 1, tre, lop: 5 } as Partial<Mieng>);
      if (laGiua) {
        // «A BUNCH OF»: từ ngoài trắng, từ giữa đen (vừa đậm vừa đắp nét cho giống mực chảy)
        const den = ws.length === 1 ? true : ws.length === 2 ? j === 1 : j > 0 && j < ws.length - 1;
        return chu(t, v("kdbO"), co, VAO_THEME, den
          ? ({ ton: "den", vien: 2.2, soTu: 1, tre, lop: 3 } as Partial<Mieng>)
          : ({ soTu: 1, tre, lop: 4 } as Partial<Mieng>));
      }
      return chu(t, "popDam7", co, VAO_THEME, { soTu: 1, tre, lop: 1 } as Partial<Mieng>);
    });
    return ngang(cac, (laGiua ? 0.12 : 0.15) * co);
  });
  const rong = Math.max(...hang.map(beNgangNhom));
  return doc(hang.map((n, i): HangXep => {
    const laCuoi = soDong > 1 && i === soDong - 1;
    const laGiua = i > 0 && !laCuoi;
    const co = laCuoi ? CO[2] : laGiua ? CO[1] : CO[0];
    const lui = Math.round((rong - beNgangNhom(n)) / 2);
    return {
      n, lui, khe: 4, de: 0.14 * co, cat: 5, buoc: 0.5 * co, nguong: 1.4 * co,
      cacLui: [0, -24, 24, -48, 48].map((dx) => lui + dx),
    };
  }));
};
const raTheme = (g: number) => {
  if (g >= 9) return null;
  const u = g / 9;
  return { y: -55 * (u * u * (3 - 2 * u)), duc: 1 - u, nhoeY: 18 * u };
};
const themedThree: KieuMo = {
  nguon: "054 «that's just / A BUNCH OF / HOCUS POCUS», bản tiếng Việt",
  dung: dungTheme,
  nhip: (_i, m) => treOf(m),
  ra: raTheme,
  raLech: (i, n) => (n <= 1 ? 0 : -3 + (5 * i) / (n - 1)),
  bong: [3, 4, 4, 0.35],
  khoi: (k) => {
    // gốc lớn dần 1,25 lần từ +500 đến +700 ms: mô phỏng bằng 0,8 → 1 so với cỡ chữ đã đo lúc yên
    const u = Math.min(1, Math.max(0, (k - 15) / 6));
    return { tiLe: 0.8 + 0.2 * (u * u * (3 - 2 * u)) };
  },
};

// ───────── 2. still-quote-anchor (015 «The plans of the diligent / lead to profit. / Proverbs 21:5») ─────────
// Đo ảnh gốc 015 (vao/giua/net/ra): 2 dòng đậm 600-700 cỡ ~76 (cap ~54), rộng 818 và 452 px (75,7% khung),
// chân cách 66 px (0,87), rồi dòng nguồn mảnh 100-200 cỡ ~74 cách chân 109 px (1,43); canh giữa x~535;
// trắng #FFFFFF, bóng mềm toả quanh dòng đậm ~10-12 px đậm 0,35, dòng nguồn bóng rất nhẹ;
// đứng yên tuyệt đối, bật/tắt đúng khung cắt, giữ 4,87 s qua nhiều nhát cắt cảnh; chân gốc y 1450/1516/1625.
// Việt hoá: dòng nguồn Poppins 200, đục 78% cho mảnh và mờ như gốc; khoảng chân hở theo dấu (mục 11).
const dungTinh: KieuMo["dung"] = (cau) => {
  const CO_DAM = 86;
  const CO_NGUON = 72;
  const hang = cau.map((d, i) => {
    const laNguon = cau.length >= 3 && i === cau.length - 1;
    const s = loi(d);
    const n = laNguon
      ? chu(s, "popRatManh", CO_NGUON, VAO.hien, { ton: { mau: "rgba(255,255,255,.78)" }, bong: [0, 1, 4, 0.16] })
      : chu(s, "popDam7", CO_DAM, VAO.hien, { bong: [0, 2, 9, 0.35] });
    return { n, laNguon };
  });
  const rong = Math.max(...hang.map((x) => beNgangNhom(x.n)));
  const hs: HangXep[] = hang.map((x): HangXep => ({
    n: x.n,
    lui: Math.round((rong - beNgangNhom(x.n)) / 2),
    khe: x.laNguon ? 26 : 4,
    de: x.laNguon ? undefined : 0.06 * CO_DAM,
    buoc: x.laNguon ? 0.95 * CO_DAM : 0.84 * CO_DAM,
    nguong: 1.2 * CO_DAM,
    cacLui: [0, -18, 18, -36, 36].map((dx) => Math.round((rong - beNgangNhom(x.n)) / 2) + dx),
  }));
  return doc(hs);
};
const stillQuote: KieuMo = {
  nguon: "015 «The plans of the diligent / lead to profit. / Proverbs 21:5», bản tiếng Việt",
  dung: dungTinh,
  nhip: () => 0,
  ra: "cat",
  raLech: () => 0,
  bong: [0, 2, 9, 0.35],
};

// ───────── 3. one-word-running-caption (129 «Imagine the sound of a fountain») ─────────
// Component riêng: một cụm mỗi lúc tại chỗ, đổi cứng, không hoạt ảnh.
// Đo ảnh gốc 129: Poppins 600 cỡ ~115 (cao chữ x ~63, nét lên 80-85), trắng #FFFFFF, canh giữa,
// chân cố định y ~1567/1920; bóng đen mềm 0/2/10/0,5; từ ngắn nhất 3 khung; cụm cuối giữ ≥870 ms (26 khung).
// Việt hoá: PoppinsVN 700 (bộ font không có 600), giãn -0,02 em, cụm có thể gộp 1-3 âm tiết bằng «|».
export type PhuDeMotTuProps = {
  /** các cụm ngăn bằng «|» (mỗi cụm 1-3 âm tiết); không có «|» thì tách theo khoảng trắng */
  cau: string;
  hop: HopChu;
  bd: number;
  kt?: number;
  /** khung bắt đầu từng cụm, tính từ bd, 30 hình/giây; bỏ trống thì tự chia, cụm cuối giữ tới 26 khung nếu đủ chỗ */
  moc?: number[];
  mau?: string;
  co?: number;
  bong?: Bong | null;
  /** tắt hẳn (khi có cụm chữ lớn) */
  tat?: boolean;
};
export const PhuDeMotTu: React.FC<PhuDeMotTuProps> = ({ cau, hop, bd, kt, moc, mau = "#FFFFFF", co = 115, bong = [0, 2, 9, 0.5], tat = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const san = useFontSan();
  if (!san) return null;
  const cum = cau.includes("|") ? cau.split("|").map((s) => s.trim()).filter(Boolean) : tuTrong(cau);
  if (cum.length === 0) throw new Error("PhuDeMotTu: câu rỗng; ví dụ cau=\"Mình|đang|đi|tìm|nhà\"");
  if (cum.length > 12) throw new Error(`PhuDeMotTu: ${cum.length} cụm, tối đa 12; bớt cụm hoặc gọi hai lần`);
  const k = ((frame - bd) * 30) / fps;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  if (tat || k < 0 || (ktK !== undefined && k >= ktK)) return null;
  const tong = ktK ?? cum.length * 18;
  let mocK: number[];
  if (moc) {
    if (moc.length !== cum.length) throw new Error(`PhuDeMotTu: ${cum.length} cụm mà moc có ${moc.length} mốc`);
    for (let i = 1; i < moc.length; i++) if (moc[i] < moc[i - 1]) throw new Error(`PhuDeMotTu: moc[${i}] < moc[${i - 1}], mốc phải tăng dần`);
    mocK = moc;
  } else if (cum.length === 1) {
    mocK = [0];
  } else {
    const n = cum.length;
    if (tong < n * 3) throw new Error(`PhuDeMotTu: ${n} cụm cần ít nhất ${n * 3} khung, chỉ có ${tong.toFixed(0)}; nới kt hoặc bớt cụm`);
    const cuoi = Math.max(3, Math.min(26, tong - (n - 1) * 3)); // cụm cuối giữ tới 26 khung = 870 ms nếu đủ chỗ
    const buoc = (tong - cuoi) / (n - 1);
    mocK = Array.from({ length: n }, (_, i) => i * buoc);
  }
  let i = 0;
  for (let j = 0; j < cum.length; j++) if (k >= mocK[j] - 1e-9) i = j;
  const s = cum[i];
  const vai = v("kdbPop7Rong");
  const d = doChu(s, vai, co);
  const n0 = chu(s, vai, co, VAO.hien);
  const rong = beNgangNhom(n0);
  const trai = n0.cot.x0;
  const xHop = hop.x + (hop.can === "giua" ? (hop.rong - rong) / 2 : hop.can === "phai" ? hop.rong - rong : 0);
  const penX = xHop - trai;
  const baseline = hop.dung === "giua"
    ? hop.y + (hop.cao - (d.len + d.xuong)) / 2 + d.len
    : hop.dung === "tren" ? hop.y + d.len : hop.y + hop.cao - d.xuong;
  const m: Mieng = { ...n0.mieng[0], x: penX, y: baseline, ton: { mau }, bong };
  const thai: TrangThai = { x: 0, y: 0, nhoeX: 0, nhoeY: 0, duc: 1, tiLe: 1, xoay: 0, lat: 1, co: 1 };
  return <VeLop m={m} s={thai} bong={bong} lop="ca" x={penX} y={baseline} cuonY={0} duc={1} tam={[0, 0]} />;
};

// ───────── 4. tight-two-line-caption (078 «basketball / courts») ─────────
// Đo ảnh gốc 078 (vao/giua/net/ra): 2 dòng cùng cỡ ~105 (cap ~71), nét 600-700, trắng #FFFFFF, canh giữa;
// chân cách 58 px (0,55 em — với dấu Việt nới theo mục 11, mẫu này ~0,8 em); bóng mềm 0/3/10/0,3;
// dòng 2 trễ 6 khung; vào từ dưới: còn 170→164,112,82,66,50,40,32,24,20,16,12,8,4,0 px trong 15 khung (mũ, không nảy);
// mờ 0,2→0,5→0,7→0,8→0,88→0,93→…→1 trong ~8 khung; nhoè dọc 35→20→0; ra cắt phụt ở kt, cụm sau vào cùng khung.
const VAO_TIGHT: Vao = {
  ...VAO.hien,
  tuDo: (k) => ({
    y: tra([170, 164, 112, 82, 66, 50, 40, 32, 24, 20, 16, 12, 8, 4, 0], k),
    duc: tra([0.2, 0.5, 0.7, 0.8, 0.88, 0.93, 0.97, 0.99, 1], k),
    nhoeY: tra([35, 20, 8, 0], k),
  }),
};
const dungTight: KieuMo["dung"] = (cau) => {
  const CO = 112;
  const hang = cau.map((d) => chu(loi(d), "popDam7", CO, VAO_TIGHT, { bong: [0, 3, 8, 0.3] }));
  const rong = Math.max(...hang.map(beNgangNhom));
  return doc(hang.map((n, i): HangXep => {
    const lui = Math.round((rong - beNgangNhom(n)) / 2);
    return {
      n, lui, khe: 8, de: 0.1 * CO, buoc: 0.8 * CO, nguong: 0.9 * CO,
      cacLui: [0, -12, 12, -24, 24].map((dx) => lui + dx),
    };
  }));
};
const tightTwo: KieuMo = {
  nguon: "078 «basketball / courts», bản tiếng Việt",
  dung: dungTight,
  nhip: (_i, m) => (m.hang === 0 ? 0 : 6),
  ra: "cat",
  raLech: () => 0,
  bong: [0, 3, 8, 0.3],
};

export const KIEU: Record<string, KieuMo> = {
  "themed-three-font-stack": themedThree,
  "still-quote-anchor": { ...stillQuote, gian: { popRatManh: -0.055 } },
  "tight-two-line-caption": tightTwo,
};
themKieu(KIEU);
