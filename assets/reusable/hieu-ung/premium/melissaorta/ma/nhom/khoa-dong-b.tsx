// khoa-dong-b.tsx: bốn kiểu nhóm khoa-dong-b, học từ @melissaortarealtor.
// Số đo: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md; ảnh gốc: work/2026-12-24-chu-melissaorta/day/<mốc>/{vao,giua,net,ra}.jpg.
// Gọi qua ChuMo: themed-three-font-stack, still-quote-anchor, tight-two-line-caption.
// themed-three-font-stack: mã ở ../the-chu-de.ts. Component: BaFontTheoDe (tên cũ, gọi sang ChuMo),
// PhuDeMotTu (one-word-running-caption: một từ/cụm mỗi lúc, đổi cứng theo lời).
// Đảo màu nền: không kiểu nào dùng difference; không bọc thẻ cha có transform/opacity/filter.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChuMo, type HopChu, VeLop } from "../ChuMo";
import { type TrangThai, type Vao, VAO } from "../dong";
import { type Bong, type HangXep, type Mieng, beNgangNhom, chu, doc } from "../xep";
import { type Cum, tuTrong } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import { theChuDe } from "../the-chu-de";
import { type TenVai, VAI, type Vai, doChu, useFontSan } from "../phong";

/* ---------- vai chữ thêm (phong.ts chưa có; tên kdb để không đụng nhóm khác) ---------- */
const VAI_THEM = {
  kdbPop7Rong: { ho: "MoPoppins", net: 700, gian: -0.02 },
  kdbSap: { ho: "MoInterTight", net: 900, gian: 0.025, ep: 0.76 },
  kdbSerif8: { ho: "MoPlayfair", net: 700, gian: -0.03 },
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
const VIEN_SAP = 0.06; // em: đắp nét cho dày như sáp (wax-pair-lead-in)
const raTheme = (g: number) => {
  // cả chồng cùng trôi lên nhanh dần, tới khung 5 mới bắt đầu tan
  if (g >= 11) return null;
  return { y: tra([0, -2, -5, -10, -17, -27, -41, -59, -81, -105, -130], g), duc: tra([1, 1, 1, 1, 0.97, 0.88, 0.72, 0.54, 0.36, 0.2, 0.08], g), nhoeY: tra([0, 0, 0, 0, 1, 4, 8, 12, 15, 18, 20], g) };
};
export type BaFontTheoDeProps = { cau: string; hop: HopChu; bd: number; kt?: number; moc?: number[] };
/** Tên cũ của kiểu «themed-three-font-stack»: từ 01/01/2027 font đã có sẵn giọt sáp, xoắn ốc, đuôi vẩy nên ChuMo vẽ thẳng. */
export const BaFontTheoDe: React.FC<BaFontTheoDeProps> = (p) => <ChuMo kieu="themed-three-font-stack" {...p} />;

// ───────── 2. still-quote-anchor (015 «The plans of the diligent / lead to profit. / Proverbs 21:5») ─────────
// Đo lại 01/01/2027 trên chữ đứng yên qua 9 cảnh: ba dòng cùng cỡ 75, hai dòng đậm Khối Thô 540 giãn -0,0585, dòng nguồn Khối Thô 110
// giãn -0,071; chân cách 65 rồi 110 px; canh giữa theo mực, dòng đầu lệch trái 8,5 px (gốc còn dấu cách cuối dòng);
// một quầng bóng chung nằm dưới mọi chữ: sigma 17, đậm 0,47, dời (-1, 2). Bật và tắt đúng khung cắt, đứng yên tuyệt đối 146 khung.
/** bật thẳng đủ sáng từ khung đầu (VAO.hien chung còn mờ 0,2 ở khung đầu) */
const HIEN_NGAY: Vao = { ...VAO.hien, tuDo: () => ({}) };
const CO_TICH = 75;
const dungTinh: KieuMo["dung"] = (cau) => {
  const hang = cau.map((d, i) => {
    const laNguon = cau.length >= 3 && i === cau.length - 1;
    return { n: chu(loi(d), laNguon ? "tichManh" : "tichDam", CO_TICH, HIEN_NGAY), laNguon };
  });
  const rong = Math.max(...hang.map((x) => beNgangNhom(x.n)));
  const damCuoi = hang.filter((x) => !x.laNguon).length - 1;
  return doc(hang.map((x, i): HangXep => ({
    n: x.n,
    lui: (rong - beNgangNhom(x.n)) / 2 - (i < damCuoi ? 8.5 : 0),
    khe: x.laNguon ? 14 : 3,
    de: x.laNguon ? undefined : 0.06 * CO_TICH,
    buoc: x.laNguon ? 110 : 65,
    cacLui: [], // luôn canh giữa, không dời ngang né dấu
  })));
};
const stillQuote: KieuMo = {
  nguon: "015 «The plans of the diligent / lead to profit. / Proverbs 21:5», bản tiếng Việt",
  dung: dungTinh,
  nhip: () => 0,
  ra: "cat",
  raLech: () => 0,
  bong: [-1, 2, 17, 0.47],
  bongDuoi: true,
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

/** 054 cụm mở đầu «NO / WAY»: hai dòng sáp chảy đen trắng, đang đứng sẵn rồi trôi lên tan đi. */
const waxPair: KieuMo = {
  nguon: "054 «NO / WAY»",
  dung: (cau) => { const ns = cau.map((d, i) => chu(loi(d), v("kdbSap"), 160, HIEN_NGAY, { ton: i % 2 ? "trang" : "den", vien: VIEN_SAP * 160 })); const rong = Math.max(...ns.map(beNgangNhom)); return doc(ns.map((n): HangXep => ({ n, khe: 4, de: 0.12 * 160, cat: 5, lui: Math.round((rong - beNgangNhom(n)) / 2) }))); },
  nhip: () => 0, ra: raTheme, raLech: () => 0, bong: [3, 4, 4, 0.3],
};

export const KIEU: Record<string, KieuMo> = {
  "wax-pair-lead-in": waxPair,
  "themed-three-font-stack": theChuDe,
  "still-quote-anchor": stillQuote,
  "tight-two-line-caption": tightTwo,
};
themKieu(KIEU);
