// khoi-dau-b.tsx: bốn kiểu khối chữ học từ @melissaortarealtor, nhóm khởi đầu B.
// Số đo gốc: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md; ảnh gốc: work/2026-12-24-chu-melissaorta/day/<mốc>/.
// Đọc trước khi viết (ghi lại từ ảnh gốc + mô tả):
//   giant-word-behind-small-front (024), đo lại từng khung 30/12 (video 7664592463520156958 khung 375 đến 412): từ khổng lồ xanh #2DB4EB và từ nối đen
//     cùng font (Khối Cong, từ Inter Tight 545), cỡ 337 và 112, mép phải thẳng nhau, chân cách 64 px; từ chốt Castoro nghiêng trắng cỡ 71, dòng hai lùi 78 px, thấp 35 px,
//     quầng trắng tắt ở 12 px; hai tấm thẻ giá đung đưa quanh chỗ buộc dây. Bốn mảnh chữ đứng yên theo màn hình, không theo máy, không theo người.
//   backdrop-flip-lockup-behind-head (110), đo lại từng khung 30/12 (video 7656796951094070559 từ giây 1,5, khung 21 đến 64): «Just a» Castoro nghiêng trắng 95,6,
//     «client» Khối Đứng (từ Inter Tight 600) 192,8, «Voice» Castoro nghiêng 199,8, «memo» Inter Tight nghiêng 450 cỡ 115,1; bốn mảnh đứng yên theo màn hình.
//     Màu mỗi điểm chữ đi theo độ sáng của nền ngay sau nó bằng một đường cong trơn (TONG_110); lúc vào còn nhạt rồi đậm dần, lúc ra ngả xám.
//   difference-on-chest-two-step-pop (071, 076): chữ trắng difference trên ngực, cỡ ~0,75 lúc vào rồi phóng 0,75→1
//     trong 4 khung; 071 serif nghiêng (my trắng ngà 150 / land đảo màu 258, tia sáng toả quanh, đo lại 01/01/2027), 076 sans (And the mảnh, REPORTED
//     đậm nghiêng, lineup đậm) — Việt hoá dùng _..._ cho lối serif, *...* cho từ đảo màu.
//   metal-number-lockup (007): số kim loại cao 420 px (#949494, dải sáng #FDFDFD ~50 px nghiêng ~6 độ, dải phụ #C0C0C0),
//     hai dòng trắng Poppins 800 x-height 108/128, chân cách 121 px, dòng đầu ăn vào số ~95 px và đè lên trên; vào:
//     bay chéo ngược chiều nhau theo bảng BAY_SO, BAY_CHU (đo 28/12), nhoè dọc đường bay; cuối cảnh lùi 6% rồi cắt cứng.
import React, { useId, useMemo } from "react";
import { staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { HopChu } from "../ChuMo";
import { DAO, loi } from "../do-nghe";
import type { Vao } from "../dong";
import { type Cot, type Cum, chongCot, doiCot, khoaHang } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import { type TenVai, VAI, type Vai, doChu, kheTu, useFontSan } from "../phong";
import { type HangXep, type Mieng, type Nhom, beNgangNhom, chu, doc, hop, ngang } from "../xep";

const sat = (v: number) => Math.min(1, Math.max(0, v));
/** Trị số ở khung lẻ của một bảng; hết bảng giữ số cuối. */
const tra = (b: readonly number[], k: number) => {
  const i = Math.min(b.length - 1, Math.max(0, Math.floor(k)));
  const sau = b[Math.min(b.length - 1, i + 1)];
  return b[i] + (sau - b[i]) * Math.min(1, Math.max(0, k - i));
};
const themVai = (ten: string, v: Vai) => { (VAI as Record<string, Vai>)[ten] = v; return ten as TenVai; };
// 26/12 đo lại 024 và 110 bằng khớp điểm ảnh: Inter Tight chữ l có đuôi (cv05) khớp «million» 0,83, «client» 0,80; Poppins 500 chỉ 0,53 và 0,68.
const KDB_GIANT = themVai("kdbGiant", { ho: "MoKhoiCong", net: 545, gian: -0.055 });
const KDB_GIANT_NOI = themVai("kdbGiantNoi", { ho: "MoKhoiCong", net: 545, gian: -0.049 });
const KDB_CLIENT = themVai("kdbClient", { ho: "MoKhoiDung", net: 600, gian: -0.016, ep: 0.904 });
const KDB_SERIF_GLOW = themVai("kdbSerifGlow", { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.0145 });
const KDB_SERIF4 = themVai("kdbSerif4", { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.0262, ep: 0.872 });
const KDB_SERIF5 = themVai("kdbSerif5", { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.0651, ep: 0.911 });
const KDB_POP6 = themVai("kdbPop6", { ho: "MoPoppins", net: 700, gian: -0.045 });
const KDB_POP7N = themVai("kdbPop7N", { ho: "MoPoppins", net: 700, nghieng: true, gian: -0.045 });
const KDB_GROT3N = themVai("kdbGrot3N", { ho: "MoInterTight", net: 450, nghieng: true, gian: -0.0295, ep: 0.966 });
const KDB_KIM = themVai("kdbKim", { ho: "MoPoppins", net: 800, gian: -0.045 });

type Moc = { rong: number; x0: number; phai: number; len: number; xuong: number; tren: number; duoi: number; cot: ReturnType<typeof doChu>["cot"] };
/** Mực thật của một chữ: bề ngang mực, mép trái/phải so với gốc bút, hai mép trên/dưới so với chân chữ. */
const mocChu = (s: string, vai: TenVai, co: number): Moc => {
  const d = doChu(s, vai, co);
  let tren = 0; let duoi = 0;
  for (const t of d.cot.tren) if (t > tren) tren = t;
  for (const u of d.cot.duoi) if (u > duoi) duoi = u;
  return { rong: d.rong, x0: d.cot.x0, phai: d.cot.x0 + d.cot.tren.length, len: d.len, xuong: d.xuong, tren, duoi, cot: d.cot };
};
/** Cột mực dời theo gốc bút, để khoá khoảng cách giữa hai dòng lệch lề nhau. */
const cotTai = (m: Moc, pen: number) => ({ ...m.cot, x0: m.cot.x0 + Math.round(pen) });
const chanCua = (m: Moc, co: number) => (2 * co - (m.len + m.xuong)) / 2 + m.len;

type ManhData = {
  s: string; vai: TenVai; co: number; x: number; y: number;
  color?: string; textShadow?: string; ruot?: string; blend?: React.CSSProperties["mixBlendMode"];
  bg?: { image: string; filter: string };
};
/** Một mảnh chữ đặt theo gốc bút x và chân chữ y; có thể phủ chuyển sắc, ảnh nền cắt theo chữ, hoặc bóng blur. */
const Manh: React.FC<{ m: ManhData; dx?: number; dy?: number; duc?: number; blurId?: string; xoay?: number }> = ({ m, dx = 0, dy = 0, duc = 1, blurId, xoay = 0 }) => {
  const v: Vai = VAI[m.vai];
  const d = mocChu(m.s, m.vai, m.co);
  const chan = chanCua(d, m.co);
  const top = m.y - chan;
  const ep = v.ep ?? 1;
  const style: React.CSSProperties = {
    display: "inline-block", whiteSpace: "pre", fontFamily: v.ho, fontWeight: v.net, fontStyle: v.nghieng ? "italic" : "normal",
    fontSize: m.co, lineHeight: 2, letterSpacing: `${v.gian}em`, wordSpacing: `${kheTu(m.s, v)}em`,
    color: m.color ?? "#fff", textShadow: m.textShadow,
    // hộp chữ hẹp hơn mực vì giãn chữ âm: nới phải 0,2 cỡ rồi kéo khít nền vào đúng khung mực, không thì chữ bị xén cạnh phải
    ...(m.ruot ? { paddingRight: 0.2 * m.co, backgroundImage: m.ruot, backgroundRepeat: "no-repeat", backgroundSize: `${(d.phai - d.x0 + 4).toFixed(1)}px ${(d.tren + d.duoi + 4).toFixed(1)}px`, backgroundPosition: `${(d.x0 - 2).toFixed(1)}px ${(chan - d.tren - 2).toFixed(1)}px`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } : null),
    // ép ngang nằm ở chính thẻ chữ, nên ảnh nền phải nở ngược lại cho khớp điểm ảnh trên màn hình
    ...(ep !== 1 ? { transform: `scaleX(${ep})`, transformOrigin: "0 0" } : null),
    ...(m.bg ? { padding: `0 ${0.2 * m.co}px`, marginLeft: -0.2 * m.co * ep, backgroundImage: `url(${m.bg.image})`, backgroundSize: `${1080 / ep}px 1920px`, backgroundPosition: `${(-m.x - dx) / ep + 0.2 * m.co}px ${-top - dy}px`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: m.bg.filter } : null),
    mixBlendMode: m.blend,
  };
  const chua: React.CSSProperties = {
    position: "absolute", left: m.x, top, height: 2 * m.co, lineHeight: 2, opacity: sat(duc),
    transform: `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px)${xoay ? ` rotate(${xoay.toFixed(3)}deg)` : ""}`,
    filter: blurId ? `url(#${blurId})` : undefined,
  };
  return <div style={chua}><span style={style}>{m.s}</span></div>;
};
const BoNhoe: React.FC<{ id: string; nx: number; ny: number }> = ({ id, nx, ny }) => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <filter id={id} x="-40%" y="-40%" width="180%" height="180%" colorInterpolationFilters="sRGB">
      <feGaussianBlur stdDeviation={`${nx.toFixed(2)} ${ny.toFixed(2)}`} />
    </filter>
  </svg>
);

// ───────── 1. giant-word-behind-small-front (024 «million / dollar / price tag.») ─────────
export type GiantSauProps = {
  /** từ khổng lồ sau người, ví dụ «triệu» */ lon: string;
  /** từ nối đen canh mép phải, ví dụ «đồng»; bỏ trống thì không vẽ */ noi?: string;
  /** chữ chốt trước ngực, các dòng ngăn bằng «|», ví dụ «thẻ|giá.» */ chot: string;
  /** hộp cho từ lớn + từ nối */ hopLon: HopChu;
  /** hộp cho cụm từ chốt */ hopChot: HopChu;
  /** lớp người đã tách nền, đặt giữa hai lớp chữ */ nguoi?: React.ReactNode;
  bd: number; kt?: number;
  /** vẽ biểu tượng thẻ giá nét trắng, mặc định có */ icon?: boolean;
  mauLon?: string;
};
// Đường vào đo từng khung, 30 hình/giây, px ở cỡ gốc (024 khung 10 đến 40). Khung 0 = khung đầu tiên thấy chữ.
const LON_Y = [179.6, 128.8, 90.2, 61.7, 39.9, 24, 12.8, 5.6, 1.6, 0];
const NOI_Y = [548, 489.1, 332.8, 177.2, 118.2, 83.3, 59.8, 42.8, 30, 20.3, 13.2, 8, 4.1, 1.8, 0.3, 0];
const NOI_DUC = [0.14, 0.2, 0.42, 0.63, 0.73, 0.77, 0.82, 0.85, 0.88, 0.9, 0.92, 0.94, 0.96, 0.98, 0.99, 1];
const CHOT1_X = [-339.6, -215.5, -150.7, -110.1, -82.2, -62, -46.9, -35.4, -26.4, -19.4, -13.9, -9.6, -6.4, -3.8, -2, -0.9, -0.2, 0];
const CHOT1_DUC = [0.85, 0.93, 0.96, 0.97, 0.98, 0.99, 1];
const CHOT2_X = [491, 274, 185.1, 134.3, 100.1, 76, 58.1, 44.3, 33.6, 25.4, 18.7, 13.5, 9.5, 6.2, 3.9, 2.1, 0.9, 0.2, 0];
const CHOT2_DUC = [0.6, 0.75, 0.88, 0.95, 0.98, 1];
/** Lối ra, g = -4..1 quanh giờ ra: từ lớn và từ nối nhạt dần tại chỗ; dòng hai tắt ở g = 1, dòng đầu và thẻ ở g = 2. */
const LON_RA = [1, 0.88, 0.72, 0.54, 0.36, 0.18, 0];
const NOI_RA = [1, 0.75, 0.59, 0.44, 0.29, 0.14, 0];
/** Hai tấm thẻ từ khung hiện: [góc, x, y của tấm trước; góc, x, y của tấm sau], so với hình vẽ gốc ở khung 36. */
const THE_024 = [
  [-37.28, -5.15, -3.51, -33, -4.4, -1.1], [-33.98, -4.55, -3.44, -30.1, -3.98, -0.92], [-30.82, -4.06, -3.36, -27.11, -3.63, -0.79], [-28.14, -3.75, -3.36, -24.6, -3.57, -0.82], [-25.61, -3.46, -3.4, -22.3, -3.52, -0.9], [-22.95, -3.17, -3.38, -20.02, -3.37, -1], [-20.02, -2.95, -3.25, -18.06, -3.31, -1.15], [-16.91, -2.73, -3.07, -16.38, -3.32, -1.32], [-13.72, -2.47, -2.88, -14.62, -3.25, -1.53], [-10.49, -2.19, -2.61, -12.26, -2.95, -1.64], [-7.5, -1.91, -2.33, -9.62, -2.61, -1.63], [-4.72, -1.6, -1.98, -7.35, -2.49, -1.68], [-2.42, -1.34, -1.63, -5.18, -2.3, -1.65], [-1.12, -1.16, -1.46, -3.14, -1.98, -1.51], [-0.59, -0.99, -1.28, -1.83, -1.77, -1.42], [-0.57, -0.83, -0.99, -1.11, -1.66, -1.32], [-1.34, -0.72, -0.78, -0.61, -1.47, -1.1], [-3.05, -0.71, -0.7, -0.31, -1.19, -0.73], [-5.58, -0.8, -0.68, -0.79, -1.07, -0.46], [-8.63, -0.95, -0.71, -2.13, -1.05, -0.39], [-12.02, -1.19, -0.81, -3.77, -0.95, -0.23], [-15.6, -1.52, -1.01, -5.91, -0.98, -0.06], [-19, -1.92, -1.26, -8.43, -1.16, 0.03], [-21.95, -2.35, -1.54, -10.87, -1.39, 0.11], [-24.5, -2.76, -1.88, -13.2, -1.69, 0.13],
] as const;
const THE_DUC = [0.74, 0.79, 0.84, 0.87, 0.91, 0.92, 0.95, 0.96, 0.97, 0.98, 1];
/** Hết bảng thì đung đưa tiếp theo đường cos đo được: chu kỳ 33 khung, tấm trước 0 đến -40 độ, tấm sau 0 đến -34 độ. */
const gocThe = (t: number) => {
  const n = THE_024.length - 1;
  if (t <= n) return [0, 1, 2, 3, 4, 5].map((j) => tra(THE_024.map((h) => h[j]), t));
  const a = -20 * (1 - Math.cos((2 * Math.PI * (t - 14.5)) / 33)); const b = -17 * (1 - Math.cos((2 * Math.PI * (t - 17.5)) / 33));
  const moi = [a, -0.7 + 0.1 * a, -0.9 + 0.06 * a, b, -1.2 + 0.1 * b, -0.3 + 0.02 * b];
  const w = sat((t - n) / 6); const cuoi = THE_024[n];
  return moi.map((v, j) => v + (1 - w) * (cuoi[j] - [-20 * (1 - Math.cos((2 * Math.PI * (n - 14.5)) / 33)), -3.15, -2.37, -17 * (1 - Math.cos((2 * Math.PI * (n - 17.5)) / 33)), -2.34, -0.53][j]));
};
/** Biểu tượng thẻ giá: gốc toạ độ là chỗ buộc dây, đơn vị px ở cỡ chữ 70,8. */
const TheGia: React.FC<{ x: number; y: number; don: number; t: number; duc: number; ma: string }> = ({ x, y, don, t, duc, ma }) => {
  const [a, ax, ay, b, bx, by] = gocThe(t);
  const xoay = (g: number, dx: number, dy: number) => `translate(${dx.toFixed(2)} ${dy.toFixed(2)}) rotate(${g.toFixed(2)})`;
  const truoc = "M1 0 L-15.5 -10.5 L-67.2 0.2 L-59.5 33.3 L-6.5 22 L-1.5 16 L2.5 3";
  return (
    <svg style={{ position: "absolute", left: x - 100 * don, top: y - 100 * don, overflow: "visible", opacity: duc, filter: `drop-shadow(0 ${(4.3 * don).toFixed(1)}px ${(2.7 * don).toFixed(1)}px rgba(0,0,0,.5))` }} width={200 * don} height={200 * don} viewBox="-100 -100 200 200">
      <mask id={ma} maskUnits="userSpaceOnUse" x="-100" y="-100" width="200" height="200"><rect x="-100" y="-100" width="200" height="200" fill="#fff" /><path d={`${truoc} Z`} fill="#000" transform={xoay(a, ax, ay)} /></mask>
      <g fill="none" stroke="#fff" strokeWidth="4.3" strokeLinecap="round" strokeLinejoin="round">
        <g mask={`url(#${ma})`}><path d="M1 0 L7 8 L6.5 18 L3.5 23.5 L-30.5 50.3 L-48 31.5" transform={xoay(b, bx, by)} /></g>
        <path d={truoc} transform={xoay(a, ax, ay)} />
        <g transform={xoay(a, ax, ay)}><circle cx="-11" cy="5" r="3.6" strokeWidth="5.6" /><path d="M-5.5 2 L0 -0.5" /></g>
        <path d="M-1 -0.5 L8 -2.5" transform={`rotate(${(a * 0.45).toFixed(2)})`} />
      </g>
    </svg>
  );
};

export const GiantSau: React.FC<GiantSauProps> = ({ lon, noi = "", chot, hopLon, hopChot, nguoi, bd, kt, icon = true, mauLon = "#2DB4EB" }) => {
  const khung = useCurrentFrame();
  const { fps } = useVideoConfig();
  const san = useFontSan();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const k = ((khung - bd) * 30) / fps;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  const x = useMemo(() => {
    if (!san) return null;
    const sLon = lon.trim(); const sNoi = noi.trim();
    const linesChot = chot.split("|").map((s) => s.trim()).filter(Boolean);
    if (!sLon) throw new Error("GiantSau: thiếu chữ lớn (prop lon)");
    if (!linesChot.length || linesChot.length > 3) throw new Error("GiantSau: chot phải có 1-3 dòng, ngăn bằng |, ví dụ «thẻ|giá.»");
    const m100 = mocChu(sLon, KDB_GIANT, 100);
    // chân từ nối thấp hơn chân từ lớn 0,1887 cỡ như gốc; phần thò xuống của từ lớn (dấu nặng, g, y) nằm ngay trên từ nối thì hạ thêm cho khỏi đè
    const haNoi = (mm: Moc, mn: Moc, co: number) => {
      const lech = mm.phai - mn.phai; let ha = 0.1887 * co;
      for (let i = 0; i < mn.cot.tren.length; i++) {
        const duoi = mm.cot.duoi[Math.round(mn.cot.x0 + lech - mm.cot.x0) + i] ?? 0;
        if (duoi > 0.03 * co) ha = Math.max(ha, duoi + mn.cot.tren[i] + 0.02 * co);
      }
      return ha;
    };
    let coLon = 100 * hopLon.rong / (m100.phai - m100.x0);
    let fit = (() => {
      const mm = mocChu(sLon, KDB_GIANT, coLon);
      const coN = sNoi ? coLon * 0.3323 : 0;
      const mn = coN ? mocChu(sNoi, KDB_GIANT_NOI, coN) : null;
      const wG = mm.phai - mm.x0;
      const wN = mn ? mn.phai - mn.x0 : 0;
      const baseG = mm.tren;
      const baseN = mn ? baseG + haNoi(mm, mn, coLon) : 0;
      const day = mn ? Math.max(baseG + mm.duoi, baseN + mn.duoi) : baseG + mm.duoi;
      return { mm, mn, coN, wG, wN, baseG, baseN, day, rong: Math.max(wG, wN) };
    })();
    if (fit.day > hopLon.cao) {
      coLon *= hopLon.cao / fit.day;
      const mm = mocChu(sLon, KDB_GIANT, coLon);
      const coN = sNoi ? coLon * 0.3323 : 0;
      const mn = coN ? mocChu(sNoi, KDB_GIANT_NOI, coN) : null;
      const baseG = mm.tren;
      const baseN = mn ? baseG + haNoi(mm, mn, coLon) : 0;
      fit = { mm, mn, coN, wG: mm.phai - mm.x0, wN: mn ? mn.phai - mn.x0 : 0, baseG, baseN, day: mn ? Math.max(baseG + mm.duoi, baseN + mn.duoi) : baseG + mm.duoi, rong: Math.max(mm.phai - mm.x0, mn ? mn.phai - mn.x0 : 0) };
    }
    if (coLon < 24) throw new Error(`GiantSau: «${sLon}» quá dài cho hộp ${hopLon.rong}x${hopLon.cao}; rút từ ngắn hơn hoặc nới hopLon`);
    const gPenX = hopLon.x - fit.mm.x0;
    const gBaseY = hopLon.y + fit.mm.tren;
    const nPenX = fit.mn ? hopLon.x + fit.wG - fit.mn.phai : 0;
    const nBaseY = gBaseY + (fit.baseN - fit.baseG);
    // cụm từ chốt
    let coChot: number = 100;
    const baseChot: Array<{ s: string; m: Moc; x: number; dy: number }> = linesChot.map((s: string, i: number) => {
      const m = mocChu(s, KDB_SERIF_GLOW, coChot);
      // gốc bút dòng sau lùi phải 1,1 cỡ, vừa bề ngang biểu tượng nằm dưới dòng đầu
      return { s, m, x: (i === 0 ? 0 : i === 1 ? 1.1 : 1.57) * coChot, dy: 0 };
    });
    // chân cách 0,5 cỡ như gốc; chỉ giãn thêm khi dấu tiếng Việt chạm dòng trên
    baseChot.forEach((b, i) => {
      if (i === 0) return;
      const a = baseChot[i - 1];
      b.dy = a.dy + Math.max(0.5 * coChot, khoaHang(cotTai(a.m, a.x), cotTai(b.m, b.x), 5, 4, { de: 0.12 * coChot }));
    });
    const minXc = Math.min(...baseChot.map((b) => b.x + b.m.x0));
    const maxXc = Math.max(...baseChot.map((b) => b.x + b.m.phai));
    const maxYc = Math.max(...baseChot.map((b) => b.dy + b.m.duoi));
    coChot = Math.min(100 * hopChot.rong / (maxXc - minXc), 100 * hopChot.cao / (maxYc + baseChot[0].m.tren));
    if (coChot < 22) throw new Error(`GiantSau: «${chot}» quá dài cho hộp ${hopChot.rong}x${hopChot.cao}; rút chữ hoặc nới hopChot`);
    const sc = coChot / 100;
    const chotList = baseChot.map((b, i) => {
      const m = mocChu(b.s, KDB_SERIF_GLOW, coChot);
      return {
        s: b.s, co: coChot, x: hopChot.x + (b.x * sc - minXc * sc), y: hopChot.y + (i === 0 ? m.tren : baseChot[0].m.tren * sc + b.dy * sc),
        dau: i === 0, tre: i === 0 ? 9 : 9 + 3 * i, /** dòng cuối tắt trước dòng đầu một khung */ tat: i === 0 ? 2 : 1,
      };
    });
    // chỗ buộc dây của thẻ giá: sát trái dòng hai như gốc; chỉ một dòng thì ngay dưới dòng đầu, dấu nặng của dòng đầu thì né xuống
    const dau = chotList[0]; const hai = chotList[1]; const cot = baseChot[0].m.cot;
    const nang = cot.duoi.reduce((l, v, i) => (cot.dDuoi[i] ? Math.max(l, v) : l), 0) * sc;
    const the = hai ? { x: hai.x - 0.125 * coChot, y: Math.max(hai.y - 0.26 * coChot, nang ? dau.y + nang + 0.2 * coChot : 0) } : { x: dau.x + 0.967 * coChot, y: dau.y + Math.max(0.24 * coChot, nang ? nang + 0.2 * coChot : 0) };
    return { coLon, fit, gPenX, gBaseY, nPenX, nBaseY, chotList, the };
  }, [san, lon, noi, chot, hopLon.x, hopLon.y, hopLon.rong, hopLon.cao, hopChot.x, hopChot.y, hopChot.rong, hopChot.cao]);
  if (!x || k < 0) return null;
  const gRa = ktK === undefined ? -1 : k - ktK;
  const ra = (b: readonly number[]) => (ktK === undefined ? 1 : tra(b, gRa + 5));
  const dLonTo = x.coLon / 337; const dNho = x.chotList[0].co / 70.8;
  const bong = (d: number) => `0 ${(4.3 * d).toFixed(1)}px ${(5.4 * d).toFixed(1)}px rgba(0,0,0,.5)`;
  const quang = `0 0 ${(8.8 * dNho).toFixed(1)}px #fff, 0 0 ${(12.8 * dNho).toFixed(1)}px rgba(255,255,255,.82), ${bong(dNho)}`;
  const kN = k - 1; const kThe = k - 12;
  const ducL = ra(LON_RA); const ducN = kN < 0 ? 0 : tra(NOI_DUC, kN) * ra(NOI_RA);
  return (
    <>
      {ducL > 0 ? <Manh m={{ s: lon.trim(), vai: KDB_GIANT, co: x.coLon, x: x.gPenX, y: x.gBaseY, color: mauLon, textShadow: bong(dLonTo) }} dy={tra(LON_Y, k) * dLonTo} duc={ducL} /> : null}
      {noi.trim() && x.fit.mn && ducN > 0 ? <Manh m={{ s: noi.trim(), vai: KDB_GIANT_NOI, co: x.fit.coN, x: x.nPenX, y: x.nBaseY, color: "#000000", textShadow: bong(dLonTo) }} dy={tra(NOI_Y, kN) * dLonTo} duc={ducN} /> : null}
      {nguoi}
      {icon && kThe >= 0 && gRa < 2 ? <TheGia x={x.the.x} y={x.the.y} don={dNho} t={kThe} duc={tra(THE_DUC, kThe)} ma={`${id}-the`} /> : null}
      {x.chotList.map((c) => {
        const t = k - c.tre;
        if (t < 0 || gRa >= c.tat) return null;
        return <Manh key={c.s + c.tre} m={{ s: c.s, vai: KDB_SERIF_GLOW, co: c.co, x: c.x, y: c.y, color: "#FFFFFF", textShadow: quang }} dx={tra(c.dau ? CHOT1_X : CHOT2_X, t) * dNho} duc={tra(c.dau ? CHOT1_DUC : CHOT2_DUC, t)} />;
      })}
    </>
  );
};

// ───────── 2. backdrop-flip-lockup-behind-head (110 «Just a / client / Voice / memo») ─────────
export type DoiNenProps = {
  /** 2-4 dòng ngăn bằng «|»: dòng 1 serif nghiêng trắng, dòng 2 Poppins vàng/navy, dòng 3 serif nghiêng navy/mint, dòng 4 sans nghiêng mảnh navy/mint */
  cau: string;
  hop: HopChu;
  bd: number; kt?: number;
  /** đường ảnh nền trong public (ví dụ «melissaorta/nen/t-kinh.jpg»): màu chữ đổi theo độ sáng nền đúng ảnh đó; bỏ trống dùng màu nhạt cố định */
  nenAnh?: string;
  /** lớp người tách nền, đặt sau chữ */ nguoi?: React.ReactNode;
};
/** Màu chữ theo độ sáng nền ngay sau nó (0-255), đo ở lõi nét, khung 46 đến 56: [độ sáng, đỏ, lục, lam]. Nền tối ra kem / xanh ngọc, nền sáng ra vàng nghệ / xanh đậm. */
const TONG_110 = {
  vang: [[0, 255, 250, 185], [71, 254, 249, 182], [87, 253, 249, 178], [107, 250, 245, 168], [129, 245, 232, 136], [150, 236, 223, 124], [170, 223, 205, 108], [190, 212, 192, 79], [215, 202, 168, 49], [232, 192, 155, 33], [240, 188, 152, 28], [255, 184, 148, 24]],
  xanh: [[0, 191, 251, 251], [70, 188, 251, 247], [89, 184, 249, 246], [109, 179, 245, 243], [130, 166, 231, 233], [149, 141, 205, 211], [169, 111, 172, 182], [190, 81, 139, 155], [210, 52, 105, 130], [233, 28, 62, 111], [241, 24, 58, 107], [255, 20, 54, 103]],
} as const;
/** Màu nhạt lúc mới vào và màu xám ngả dần lúc ra (chỉ ngả ở nền sáng). */
const NHAT_110 = { vang: [240, 254, 180], xanh: [190, 251, 250] } as const;
const XAM_110 = { vang: [178, 165, 128], xanh: [147, 145, 146] } as const;
const NAC = 17;
/** Bảng màu 18 nấc của một kênh ở thời điểm có độ đậm `dam` (0 nhạt, 1 theo nền) và độ ngả xám `xam`. */
const bangMau = (loc: "vang" | "xanh", kenh: number, dam: number, xam: number) => Array.from({ length: NAC + 1 }, (_, i) => {
  const y = (255 * i) / NAC; const b = TONG_110[loc];
  const j = Math.max(1, b.findIndex((h) => h[0] >= y)); const [a, z] = [b[j - 1], b[j]];
  const theoNen = a[kenh + 1] + ((z[kenh + 1] - a[kenh + 1]) * (y - a[0])) / (z[0] - a[0]);
  const luc = NHAT_110[loc][kenh] * (1 - dam) + theoNen * dam; const w = xam * sat((y - 130) / 80);
  return ((luc * (1 - w) + XAM_110[loc][kenh] * w) / 255).toFixed(4);
}).join(" ");
/** Bộ lọc đổi màu theo độ sáng nền (ảnh nền đã cắt theo nét chữ), kèm bóng đổ thẳng xuống. */
const LocDoi: React.FC<{ id: string; loc: "vang" | "xanh"; dam: number; xam: number; kk: number }> = ({ id, loc, dam, xam, kk }) => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0" />
      <feComponentTransfer>
        <feFuncR type="table" tableValues={bangMau(loc, 0, dam, xam)} />
        <feFuncG type="table" tableValues={bangMau(loc, 1, dam, xam)} />
        <feFuncB type="table" tableValues={bangMau(loc, 2, dam, xam)} />
      </feComponentTransfer>
      <feDropShadow dx="0" dy={5.4 * kk} stdDeviation={2.7 * kk} floodColor="#000000" floodOpacity="0.28" />
    </filter>
  </svg>
);
/** Đường đi đo từng khung (30 hình/giây) của một mảnh, từ khung đầu tiên thấy chữ: `di` px còn cách chỗ đứng (dấu = chiều), `doc`/`ngang` độ nhoè, `duc` độ đục, `dam` độ ngả từ nhạt sang màu theo nền; `ra`, `xam` tính từ khung bắt đầu tan. */
type Duong = { truc: "x" | "y"; di: readonly number[]; doc: readonly number[]; ngang: readonly number[]; duc: readonly number[]; dam: readonly number[]; ra: readonly number[]; xam: readonly number[] };
const DUONG_JUST: Duong = { truc: "y", di: [66, 31.4, 16, 7.3, 2.2, 0.3, 0], doc: [5, 2.4, 2.4, 1.6, 0.6, 0], ngang: [0], duc: [0.1, 0.3, 0.52, 0.7, 0.85, 0.92, 0.96, 1], dam: [1], ra: [1, 0.8, 0.55, 0.4, 0.25, 0.12, 0.05, 0], xam: [0] };
const DUONG_A: Duong = { truc: "y", di: [33.6, 18, 7.5, 2.2, 0.2, 0], doc: [3.6, 2.5, 2, 1, 0.4, 0], ngang: [0], duc: [0.3, 0.58, 0.74, 0.86, 0.95, 1], dam: [1], ra: [1, 0.85, 0.6, 0.4, 0.25, 0.1, 0], xam: [0] };
const DUONG_CLIENT: Duong = {
  truc: "y", di: [226.6, 185.8, 145.9, 119.2, 96.2, 76.3, 60, 47.1, 35.8, 26.8, 19.2, 12.8, 8.2, 4.7, 2.2, 0.9, 0.1, 0],
  doc: [4.5, 3.6, 5, 5.5, 4.9, 3.8, 3.6, 3, 2.6, 2.4, 2.1, 1.9, 1.4, 1, 0.5, 0], ngang: [1.4, 1.2, 1.9, 2.3, 2.2, 1.6, 1.8, 1.7, 1.5, 1, 0.8, 0.6, 0.3, 0],
  duc: [0.12, 0.24, 0.38, 0.51, 0.62, 0.68, 0.73, 0.77, 0.81, 0.84, 0.87, 0.9, 0.93, 0.96, 0.98, 1], dam: [0.42, 0.45, 0.49, 0.52, 0.55, 0.62, 0.7, 0.77, 0.83, 0.88, 0.92, 0.95, 0.98, 1],
  ra: [1, 0.93, 0.84, 0.7, 0.5, 0.24, 0], xam: [0, 0.38, 0.63, 0.8, 1],
};
const RA_XANH = { ra: [1, 0.95, 0.85, 0.72, 0.55, 0.33, 0], xam: [0, 0.31, 0.5, 0.69, 0.85, 1] } as const;
const DUONG_VOICE: Duong = { truc: "x", di: [-147, -91, -56.3, -33.2, -17, -7.2, -1.9, -0.2, 0], ngang: [14, 9.5, 6.2, 3.8, 2, 1.6, 1, 0], doc: [1.6, 1.4, 1.3, 1, 0.8, 0.7, 0.6, 0], duc: [0.3, 0.63, 0.9, 0.95, 0.98, 0.99, 1], dam: [0.1, 0.2, 0.22, 0.43, 0.63, 0.8, 0.95, 1], ...RA_XANH };
const DUONG_MEMO: Duong = { truc: "x", di: [150, 92.7, 60.6, 33.1, 18.5, 8, 2.4, 0.4, 0], ngang: [8, 4.8, 4.6, 3.5, 2.3, 1.4, 0.9, 0], doc: [1.9, 1.3, 0.6, 0.2, 0, 0], duc: [0.25, 0.62, 0.87, 0.93, 0.95, 0.97, 1], dam: [0.1, 0.13, 0.17, 0.27, 0.41, 0.62, 0.84, 0.97, 1], ...RA_XANH };

/** `tre`: khung vào sau dòng đầu; `tan`: khung bắt đầu tan so với kt; x, base: chỗ đặt bút và chân chữ (px gốc). */
type HangDoi = { vai: TenVai; co: number; x: number; base: number; loc: "vang" | "xanh" | null; tre: number; tan: number; duong: Duong };
const ROLES: HangDoi[] = [
  { vai: KDB_SERIF4, co: 95.6, x: 113.1, base: 145, loc: null, tre: 0, tan: -7, duong: DUONG_JUST },
  { vai: KDB_CLIENT, co: 192.8, x: 242.6, base: 242.3, loc: "vang", tre: 5, tan: -1, duong: DUONG_CLIENT },
  { vai: KDB_SERIF5, co: 199.8, x: 0, base: 344.7, loc: "xanh", tre: 14, tan: 2, duong: DUONG_VOICE },
  { vai: KDB_GROT3N, co: 115.1, x: 385.4, base: 320.8, loc: "xanh", tre: 20, tan: 2, duong: DUONG_MEMO },
];
/** Dòng đầu: từ thứ hai trở đi nâng 0,274 cỡ như chữ «a» của «Just a», vào sau 8 khung, tan sau 3 khung. */
const NANG = 0.274;
/** Khe giữa dòng ba và dòng bốn (mực tới mực). */
const KHE_BON = 19.5;
/** Dấu sắc nằm sát chữ sau nó: dùng chữ t thấp (U+E000 của Khối Đứng) để dấu không đâm vào chữ t cao. */
const tThap = (s: string) => s.normalize("NFC").replace(/([áấắéếíóốớúứý])t/g, "$1\uE000");
/** Chỗ đặt bút của từ thứ j trong dòng đầu; khe từ của gốc rộng hơn dấu cách 0,046 cỡ. */
const lechTu = (tu: string[], j: number, vai: TenVai, co: number) => (j ? doChu(`${tu.slice(0, j).join(" ")} `, vai, co).rong + 0.046 * co * j : 0);

export const DoiNen: React.FC<DoiNenProps> = ({ cau, hop, bd, kt, nenAnh, nguoi }) => {
  const khung = useCurrentFrame();
  const { fps } = useVideoConfig();
  const san = useFontSan();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const k = ((khung - bd) * 30) / fps;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  const x = useMemo(() => {
    if (!san) return null;
    const lines = cau.split("|").map((s) => s.trim()).filter(Boolean);
    if (!lines.length || lines.length > ROLES.length) throw new Error(`DoiNen: cau phải 2-4 dòng ngăn bằng |, đang có ${lines.length} dòng`);
    const info = lines.map((dong, i) => {
      const r = ROLES[i]; const s = i === 1 ? tThap(dong) : dong;
      return { s, r, m: mocChu(s, r.vai, r.co), penX: r.x, words: s.split(/\s+/).filter(Boolean) };
    });
    // dòng bốn nối ngay sau dòng ba
    if (info.length >= 4) info[3].penX = info[2].penX + info[2].m.phai + KHE_BON - info[3].m.x0;
    // dòng đầu nhấc lên vừa đủ để từ khoá không che chữ và dấu tiếng Việt
    if (info.length >= 2) {
      const [a, b] = info;
      // xét từng từ: từ thứ hai trở đi đã nâng sẵn NANG nên được phép sát hơn
      const buoc = Math.max(...a.words.map((w, j) => khoaHang(cotTai(mocChu(w, a.r.vai, a.r.co), a.penX + lechTu(a.words, j, a.r.vai, a.r.co)), cotTai(b.m, b.penX), 6, 3) - (j ? NANG * a.r.co : 0)));
      info[0] = { ...a, r: { ...a.r, base: Math.min(a.r.base, b.r.base - buoc) } };
    }
    // dòng ba, bốn chỉ hạ xuống khi dấu hay đuôi chữ chạm từ khoá phía trên
    if (info.length >= 3) {
      const b = info[1];
      const can = (i: number) => b.r.base + khoaHang(cotTai(b.m, b.penX), cotTai(info[i].m, info[i].penX), 6, 3, { de: 10 });
      const ha = Math.max(0, ...info.slice(2).map((a, i) => can(i + 2) - a.r.base));
      for (let i = 2; i < info.length; i++) info[i] = { ...info[i], r: { ...info[i].r, base: info[i].r.base + ha } };
    }
    const minX = Math.min(...info.map((a) => a.penX + a.m.x0));
    const maxX = Math.max(...info.map((a) => a.penX + a.m.phai));
    const minY = Math.min(...info.map((a, i) => a.r.base - a.m.tren - (i === 0 && a.words.length > 1 ? NANG * a.r.co : 0)));
    const maxY = Math.max(...info.map((a) => a.r.base + a.m.duoi));
    const W = maxX - minX; const H = maxY - minY;
    const kk = Math.min(hop.rong / W, hop.cao / H, 1.4);
    const nhoNhat = Math.min(...info.map((a) => a.r.co * kk));
    if (nhoNhat < 20) throw new Error(`DoiNen: chữ quá dài cho hộp ${hop.rong}x${hop.cao}; rút gọn cau hoặc nới hop`);
    const gocX = hop.x + (hop.rong - W * kk) / 2;
    const gocY = hop.y + (hop.cao - H * kk) / 2;
    return info.map((a) => ({ ...a, kk, penX: gocX + (a.penX - minX) * kk, base: gocY + (a.r.base - minY) * kk, co: a.r.co * kk }));
  }, [san, cau, hop.x, hop.y, hop.rong, hop.cao]);
  if (!x || k < 0) return null;
  const bgUrl = nenAnh ? staticFile(nenAnh) : "";
  type ManhDoi = { key: string; m: ManhData; duong: Duong; tre: number; tan: number; loc: "vang" | "xanh" | null; kk: number };
  const BONG_TRANG = (kk: number) => `0 ${(7 * kk).toFixed(1)}px ${(6.4 * kk).toFixed(1)}px rgba(0,0,0,.34)`;
  const manh = x.flatMap((a, i): ManhDoi[] => {
    const { vai, loc, duong, tre, tan } = a.r;
    // dòng đầu nhiều từ thì vào từng từ: Just rồi a
    if (i === 0 && a.words.length > 1) {
      return a.words.map((w, j) => ({
        key: `w${j}`, m: { s: w, vai, co: a.co, x: a.penX + lechTu(a.words, j, vai, a.co), y: a.base - (j ? NANG * a.co : 0), color: "#FBFAFA", textShadow: BONG_TRANG(a.kk) },
        duong: j ? DUONG_A : duong, tre: j ? 8 : 0, tan: tan + (j ? 3 : 0), loc: null, kk: a.kk,
      }));
    }
    const mau: Partial<ManhData> = !loc ? { color: "#FBFAFA", textShadow: BONG_TRANG(a.kk) }
      : bgUrl ? { bg: { image: bgUrl, filter: `url(#${id}-l${i})` } }
        : { color: loc === "vang" ? "#FFF3A0" : "#A0F5E8", textShadow: "0 5px 5px rgba(0,0,0,.28)" };
    return [{ key: `l${i}`, m: { s: a.s, vai, co: a.co, x: a.penX, y: a.base, ...mau }, duong, tre, tan, loc, kk: a.kk }];
  });
  const ban = manh.flatMap((a) => {
    const kk = k - a.tre; const g = ktK === undefined ? -1 : k - (ktK + a.tan); const d = a.duong;
    if (kk < 0 || g >= d.ra.length - 1) return [];
    const di = tra(d.di, kk) * a.kk; const g0 = Math.max(0, g);
    return [{ ...a, dx: d.truc === "x" ? di : 0, dy: d.truc === "y" ? di : 0, nx: tra(d.ngang, kk) * a.kk, ny: tra(d.doc, kk) * a.kk, duc: tra(d.duc, kk) * tra(d.ra, g0), dam: tra(d.dam, kk), xam: tra(d.xam, g0) }];
  });
  const nhoe = (a: { nx: number; ny: number }) => a.nx > 0.2 || a.ny > 0.2;
  return (
    <>
      {ban.map((a) => (a.loc && bgUrl ? <LocDoi key={`loc${a.key}`} id={`${id}-${a.key}`} loc={a.loc} dam={a.dam} xam={a.xam} kk={a.kk} /> : null))}
      {ban.map((a) => (nhoe(a) ? <BoNhoe key={`b${a.key}`} id={`${id}-n${a.key}`} nx={a.nx} ny={a.ny} /> : null))}
      {ban.map((a) => <Manh key={a.key} m={a.m} duc={a.duc} dx={a.dx} dy={a.dy} blurId={nhoe(a) ? `${id}-n${a.key}` : undefined} />)}
      {nguoi}
    </>
  );
};

// ───────── 3. difference-on-chest-two-step-pop (071 «my / land», 076 «And the / REPORTED / lineup») ─────────
const vaoNhay = (huong: "trai" | "phai" | "duoi", D: number, nhay: number): Vao => ({
  D: 0, r: 0.5, mo: 3, huong: "len", nhoe: 0,
  tuDo: (k) => {
    const kk = Math.max(0, k);
    const con = D * tra([1, 0.55, 0.3, 0.14, 0.05, 0], kk);
    const e = tra([1, 0.5, 0.22, 0.1, 0.04, 0], kk);
    const x = huong === "trai" ? -con : huong === "phai" ? con : 0;
    const y = huong === "duoi" ? con : 0;
    const p = sat((kk - nhay) / 4);
    return {
      x, y,
      nhoeX: huong === "duoi" ? 0 : 22 * e, nhoeY: huong === "duoi" ? 22 * e : 0,
      co: 0.76 + 0.24 * (1 - Math.pow(1 - p, 2)),
      duc: sat(0.25 + 0.75 * (kk + 1) / 4),
    };
  },
});
/** Khe mực giữa hai từ cùng dòng. 076 «And the»: khe từ rộng hơn khe chữ cái 0,13 cỡ chữ (17,5 và 5 px, chữ hoa cao 67 px); Poppins ở đây giãn hơn gốc nên cộng lại ra 0,25. */
const KHE_TU = 0.25;
const manhDong = (d: Cum[], vai: TenVai, co: number, vao: Vao, ton: "trang" | "dao", lop: number): Nhom =>
  ngang(d.flatMap((c) => c.s.split(/\s+/).filter(Boolean).map((w) => chu(w, vai, co, vao, { ton: ton === "dao" ? DAO : { mau: "#FFFFFF" }, lop, ...(ton === "dao" ? { dam: 0.6 } : {}) }))), KHE_TU * co);
/** 071 «my / land» đo lại từng khung 01/01/2027 (dong/32/khung32.py, bang32.py), mỗi số một khung 60 hình/giây kể từ lúc hai dòng cùng vào; x, y, nhoè tính px ở cỡ gốc. «land» vào nhỏ 0,745, chúc xuống phải, trồi lên vừa phóng vừa đu ngược về thế chếch lên phải; «my» lướt từ trái. */
const CO_LAND = 257.59; const CO_MY = 150.11; const GIAN_LAND = 0.0038; const GIAN_MY = -0.0075;
const KDB_LAND = themVai("kdbLand", { ho: "MoNemXien", net: 800, nghieng: true, gian: GIAN_LAND });
const KDB_MY = themVai("kdbMy", { ho: "MoNemXien", net: 800, nghieng: true, gian: GIAN_MY });
const LAND = {
  x: [31.5, 12.8, -2, -12.2, -19.1, -23.6, -26, -26.7, -26.4, -25.5, -24.7, -24.4, -23.4, -21.3, -18.9, -16.2, -13.5, -10.7, -8, -5.5, -3.1, -0.9, 1.1, 2.7, 4.1, 5.2, 5.9, 6.3, 6.4, 6.4],
  y: [-28.8, -29.4, -29.7, -29.6, -29.6, -29.4, -28.7, -27.6, -26.2, -23.9, -20, -13, -8.3, -5.9, -4.2, -3.1, -2.1, -1.5, -1, -0.6, -0.3, -0.1, 0, 0, 0, -0.1, -0.2, -0.5, -0.8, -1.3],
  xoay: [4.5, 4.17, 3.78, 3.39, 3.18, 3.02, 2.77, 2.51, 2.23, 1.89, 1.55, 1.19, 0.84, 0.52, 0.19, -0.13, -0.48, -0.8, -1.12, -1.41, -1.7, -1.95, -2.16, -2.35, -2.51, -2.62, -2.7, -2.73, -2.74, -2.71],
  co: [0.746, 0.745, 0.744, 0.747, 0.75, 0.754, 0.76, 0.77, 0.782, 0.803, 0.838, 0.904, 0.951, 0.973, 0.987, 0.996, 1.002, 1.006, 1.008, 1.009, 1.009, 1.009, 1.009, 1.007, 1.005, 1.003, 1, 0.997, 0.993, 0.987],
  nhoe: [8, 5.7, 4, 2.9, 2.1, 1.3, 0.6, 0.7, 0.9, 1.4, 2.5, 2.7, 1.3, 1, 0.8, 0.9, 0.8, 0.8, 0.6, 0.6, 0.3, 0.1, 0],
  duc: [0.07, 0.215, 0.355, 0.5, 0.64, 0.79, 0.935, 1],
} as const;
const MY = { x: [-88.3, -61.8, -37.2, -21.4, -11.1, -4.9, -1.5, -0.15, 0], nhoe: [22.8, 12, 8, 5.5, 2.8, 1.3, 0] } as const;
const MY_RA = [0.89, 0.68, 0.43, 0];
const laNem = (m: Mieng) => m.vai.startsWith(KDB_LAND) || m.vai.startsWith(KDB_MY);
const vaoNem = (m: Mieng): Vao => ({ D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo: (k) => {
  const t = 2 * k;
  if (!m.phat) { const c = m.co / CO_MY; return { x: c * tra(MY.x, t), nhoeX: c * tra(MY.nhoe, t) }; }
  const c = m.co / CO_LAND;
  return { x: c * tra(LAND.x, t), y: c * tra(LAND.y, t), xoay: tra(LAND.xoay, t), co: tra(LAND.co, t), nhoeX: c * tra(LAND.nhoe, t), duc: tra(LAND.duc, t) };
} });
/** Từ khoá tắt phụt cùng tia sáng; chữ thường mờ nốt trong ba khung 60 hình/giây. */
const raNem = (g: number, _o: number, m: Mieng) => (!laNem(m) || m.phat || g >= 1.5 - 1e-6 ? null : { duc: tra(MY_RA, 2 * g) });
/** Mực của một hàng ở thế đứng yên: từ khoá chếch LAND.xoay quanh giữa chân chữ, nên đầu trái thấp, đầu phải cao. Mép trái mực lúc chưa chếch về 0 như `doc` xếp. */
const NGHIENG = -2.71;
const cotNghieng = (n: Nhom): Cot => doiCot(chongCot(n.mieng.map((m) => {
  if (!m.phat) return doiCot(doChu(m.s, m.vai, m.co).cot, m.x, m.y);
  const nua = doChu(m.s, m.vai, m.co).rong / 2; const g = (NGHIENG * Math.PI) / 180;
  return doiCot(doChu(m.s, m.vai, m.co, NGHIENG).cot, m.x + nua * (1 - Math.cos(g)), m.y - nua * Math.sin(g));
})), -hop(n).trai, 0);
/** Bước dòng nhỏ nhất để hai hàng không đè mực. Bước gốc `goc` giữ nguyên khi thân chữ trên không chạm (đuôi y được cài vào như «my / land»); chạm thì nới cho hở hẳn. */
const CHAM_THAN = 6; const CHAM_DUOI = 50; const HO = 5;
const buocNem = (tren: Cot, duoi: Cot, goc: number): number => {
  let than = -Infinity; let het = -Infinity;
  for (let i = 0; i < duoi.tren.length; i++) {
    const t = duoi.x0 + i - tren.x0;
    if (t < 0 || t >= tren.duoi.length || duoi.tren[i] === -Infinity || tren.duoi[t] === -Infinity) continue;
    than = Math.max(than, Math.min(0, tren.duoi[t]) + duoi.tren[i]); het = Math.max(het, tren.duoi[t] + duoi.tren[i]);
  }
  return than <= goc + CHAM_THAN && het <= goc + CHAM_DUOI ? goc : Math.max(goc, het + HO);
};
/** Dời hàng nhỏ sang chỗ trống giữa các nét cao của từ khoá. Mỗi px dời tốn 0,3 px; không thò ra ngoài từ khoá. */
const neLui = (giua: number, rong: number, rongTo: number, buoc: (lui: number) => number): number => {
  const thu = Array.from({ length: 81 }, (_, i) => giua + (i - 40) * 8).filter((l) => l === giua || (l >= 0 && l + rong <= rongTo));
  const diem = (l: number) => buoc(l) + 0.3 * Math.abs(l - giua);
  return thu.reduce((a, l) => (diem(l) < diem(a) - 1e-6 ? l : a), giua);
};
/** Khối serif: từ khoá đảo màu, chữ thường trắng ngà nằm dưới; mỗi cụm một mảnh để đu cả cụm. Chữ thường lệch trái 30 px so với giữa từ khoá. */
const khoiNem = (cau: Cum[][]): Nhom => {
  const laTo = (d: Cum[]) => d.some((c) => c.loai === "khoa");
  const hang = cau.map((d) => ngang(d.map((c) => (c.loai === "khoa" ? chu(c.s, KDB_LAND, CO_LAND, VAO_NEM, { ton: DAO, lop: 9, phat: true }) : chu(c.s, KDB_MY, CO_MY, VAO_NEM, { ton: { mau: "#ECEBEA" }, lop: 3 }))), 0.22 * CO_MY));
  const rongTo = Math.max(...hang.filter((_, i) => laTo(cau[i])).map(beNgangNhom), 0);
  const giua = hang.map((n, i) => (laTo(cau[i]) || !rongTo ? 0 : (rongTo - beNgangNhom(n)) / 2 - 29.1));
  const cot = hang.map(cotNghieng);
  // mỗi hàng nhỏ dời theo cặp với từ khoá kề nó (ưu tiên từ khoá ở dưới), rồi mới tính bước dòng
  const lui = giua.map((l, i) => (laTo(cau[i]) ? 0 : i + 1 < cau.length && laTo(cau[i + 1]) ? neLui(l, beNgangNhom(hang[i]), rongTo, (x) => buocNem(doiCot(cot[i], x, 0), cot[i + 1], 0.4715 * CO_LAND)) : l));
  return doc(hang.map((n, i): HangXep => {
    const co = laTo(cau[i]) ? CO_LAND : CO_MY; const goc = (laTo(cau[i]) ? 0.4715 : 0.8) * co;
    return { n, khe: 2, de: 0.25 * co, cat: 0, buoc: i ? buocNem(doiCot(cot[i - 1], lui[i - 1], 0), doiCot(cot[i], lui[i], 0), goc) : goc, lui: lui[i], cacLui: [] };
  }), true);
};
const VAO_NEM: Vao = { D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0 };
const diffOnChest: KieuMo = {
  nguon: "071 «my / land», 076 «And the / REPORTED» rồi «lineup»",
  dung: (cau) => {
    if (cau.some((d) => d.some((c) => c.loai === "mem"))) return khoiNem(cau);
    const khoaDau = cau.findIndex((d) => d.some((c) => c.loai === "khoa"));
    const ns = cau.map((d: Cum[], i: number): HangXep & { _w: number } => {
      const coKhoa = d.some((c) => c.loai === "khoa");
      const co = coKhoa ? (i === 0 ? 130 : 164) : 104;
      const vai = coKhoa ? (i === 0 ? KDB_POP7N : KDB_POP6) : "popManh";
      const vao = vaoNhay("duoi", 110, 8);
      const n = ngang(d.map((c) => manhDong([c], vai, co, vao, c.loai === "khoa" ? "dao" : "trang", c.loai === "khoa" ? 9 : 3)), KHE_TU * co);
      // hai màu đè nhau ra vệt đen: dấu luôn hở một sợi; dòng trên có đuôi g, y thì đo trọn đuôi, dòng dưới lùi xuống
      const duoi = i > 0 && /[gjpqy]/.test(loi(cau[i - 1])); const ho = 2 - 0.03 * co;
      return { n, khe: 2, de: duoi ? ho : Math.max(4, 0.06 * co), cat: duoi ? undefined : 0.1 * co, deDau: ho, deNang: ho, buoc: 0.74 * co, lui: 0, _w: beNgangNhom(n) };
    });
    // canh lề: dòng ngắn phía trên từ khoá lệch phải 1/4 bề ngang từ khoá (076)
    if (khoaDau > 0) {
      const wToKhoa = ns[khoaDau]._w;
      ns.forEach((h, i) => { h.lui = i < khoaDau ? Math.max(0, 0.25 * wToKhoa) : i === khoaDau ? 0 : Math.max(0, (wToKhoa - h._w) / 2); });
    }
    return doc(ns, true);
  },
  nhip: (_i, m) => (laNem(m) ? 0 : m.hang * 4), nhipGoc: true, toa: true,
  theoTre: { vao: (_o, m) => (laNem(m) ? vaoNem(m) : m.vao), ra: raNem },
  ra: "cat", raLech: () => 0, bong: [2, 3, 6, 0.3],
};

export const KIEU: Record<string, KieuMo> = {
  "difference-on-chest-two-step-pop": diffOnChest,
};
themKieu(KIEU);

// ───────── 4. metal-number-lockup (007 «2 / years / ago») ─────────
/** Ruột kim loại vẽ theo ảnh gốc 007: nền xám, một dải sáng hẹp uốn lượn từ đỉnh xuống chân, một dải phụ mờ bên phải. Khung 100 x 100 kéo khít mực chữ. */
const RUOT_KIM = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none' width='356' height='486'><defs><filter id='m' x='-50%' y='-20%' width='200%' height='140%'><feGaussianBlur stdDeviation='1.5 1'/></filter><linearGradient id='n'><stop offset='0' stop-color='#8e8e8e'/><stop offset='.55' stop-color='#a2a2a2'/><stop offset='1' stop-color='#909090'/></linearGradient></defs><rect width='100' height='100' fill='url(#n)'/><path d='M66 -5 C67 15 68 28 65 40 S58 62 58 74 S52 92 50 105' fill='none' stroke='#c6c6c6' stroke-width='8' filter='url(#m)'/><path d='M40 -5 L59 -5 C59 8 58 14 54 24 C49 34 48 42 51 52 C52 62 48 70 46 80 L39 105 L24 105 L31 80 C34 70 39 64 38 52 C36 42 28 40 30 32 C33 22 39 14 40 -5 Z' fill='#fbfbfb' filter='url(#m)'/></svg>`)}")`;
// 007 đo lại 28/12 trên video gốc 60 hình/giây, sai số dưới 1 px từ khung 3. Số thứ k = quãng còn cách chỗ yên (px gốc) ở khung k của nhịp 30.
// Đường cong: phần lên dừng ở khung 12, phần ngang còn trượt tới khung 15-16.
type DuongBay = { x: readonly number[]; y: readonly number[] };
const BAY_SO: DuongBay = { x: [288, 173, 118, 78.8, 49.7, 34.1, 24.7, 17.6, 13.5, 9.1, 7.2, 5.1, 3.5, 2, 0.5, 0], y: [230, 140, 86, 58.5, 47, 34.4, 23.3, 16.3, 9.6, 6.5, 3.4, 1.8, 0.5, 0] };
const BAY_CHU: DuongBay = { x: [330, 198, 135, 90, 56, 42.3, 28, 20.6, 15.3, 11.4, 8.3, 6.1, 4.2, 2.7, 1.5, 0.5, 0], y: [200, 120, 76, 56, 44.6, 29.9, 18.9, 12.8, 8.6, 5.5, 3.2, 1.6, 0.5, 0] };
const KIM_RO = [0.35, 0.75, 1];
/** Máy lùi trước khi cắt: còn g khung thì khối đã nhỏ đi bấy nhiêu phần trăm, nhanh dần. */
const KIM_LUI = [[0, 6.1], [0.5, 5.5], [1.5, 4.5], [2.5, 3.66], [3.5, 2.9], [4.5, 2.3], [5.5, 1.97], [7.5, 1.4], [9.5, 0.9], [11, 0.6], [13, 0.4], [15, 0.15], [17, 0]] as const;
/** Như `tra`, trước khung 0 thì kéo dài theo tốc độ đầu để khung đầu vẫn có vệt nhoè. */
const traAm = (b: readonly number[], k: number) => (k < 0 ? b[0] + (b[0] - b[1]) * -k : tra(b, k));
const traDoan = (b: ReadonlyArray<readonly [number, number]>, k: number) => {
  if (k <= b[0][0]) return b[0][1];
  const i = b.findIndex(([v]) => v >= k);
  if (i < 0) return b[b.length - 1][1];
  const [[k0, v0], [k1, v1]] = [b[i - 1], b[i]];
  return v0 + ((v1 - v0) * (k - k0)) / (k1 - k0);
};
/** Nhoè theo đúng hướng bay (chéo cũng được): vệt dài bằng quãng đi trong một khung. BoNhoe chỉ nhoè được theo ngang và dọc, bay chéo thì ra đám mờ đứng yên. */
const NhoeHuong: React.FC<{ vx: number; vy: number; children: React.ReactNode }> = ({ vx, vy, children }) => {
  const { width: W, height: H } = useVideoConfig();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const dai = Math.hypot(vx, vy);
  if (dai < 1) return <>{children}</>;
  const goc = (Math.atan2(vy, vx) * 180) / Math.PI;
  return (
    <>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={`h${id}`} filterUnits="userSpaceOnUse" x={-W} y={-H} width={3 * W} height={3 * H} colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${(dai / Math.sqrt(12)).toFixed(2)} 0`} />
        </filter>
      </svg>
      <div style={{ position: "absolute", inset: 0, transform: `rotate(${goc.toFixed(3)}deg)`, filter: `url(#h${id})` }}>
        <div style={{ position: "absolute", inset: 0, transform: `rotate(${(-goc).toFixed(3)}deg)` }}>{children}</div>
      </div>
    </>
  );
};
export type KimLoaiProps = {
  /** 3 dòng ngăn bằng «|»: «số|dòng trên|dòng dưới», ví dụ «2|năm|trước» */ cau: string;
  hop: HopChu;
  nguoi?: React.ReactNode;
  bd: number; kt?: number;
  mauChu?: string;
  /** chuyển sắc ruột số, mặc định dải kim loại xám */ ruot?: string;
};
export const KimLoai: React.FC<KimLoaiProps> = ({ cau, hop, nguoi, bd, kt, mauChu = "#FFFFFF", ruot = RUOT_KIM }) => {
  const khung = useCurrentFrame();
  const { fps } = useVideoConfig();
  const san = useFontSan();
  const k = ((khung - bd) * 30) / fps;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  const x = useMemo(() => {
    if (!san) return null;
    const lines = cau.split("|").map((s) => s.trim());
    if (lines.length !== 3 || lines.some((s) => !s)) throw new Error("KimLoai: cau phải đúng 3 dòng «số|dòng trên|dòng dưới» ngăn bằng |, ví dụ «2|năm|trước»");
    const [so, d1, d2] = lines;
    const mn = mocChu(so, KDB_KIM, 700);
    const m1 = mocChu(d1, KDB_KIM, 193);
    const m2 = mocChu(d2, KDB_KIM, 229);
    const wSo = mn.phai - mn.x0;
    const pen1 = wSo - 150 - m1.x0;
    const pen2 = pen1 + m1.x0 + (m1.phai - m1.x0) + 30 - m2.phai;
    const gap12 = Math.max(121, khoaHang(cotTai(m1, pen1), cotTai(m2, pen2), 2, Math.round(229 * 0.05)));
    const Y = { so: 176, d1: 0, d2: gap12 };
    const minX = Math.min(mn.x0, pen1 + m1.x0, pen2 + m2.x0);
    const maxX = Math.max(mn.phai, pen1 + m1.phai, pen2 + m2.phai);
    const minY = Math.min(Y.so - mn.tren, Y.d1 - m1.tren, Y.d2 - m2.tren);
    const maxY = Math.max(Y.so + mn.duoi, Y.d1 + m1.duoi, Y.d2 + m2.duoi);
    const W = maxX - minX; const H = maxY - minY;
    const kk = Math.min(hop.rong / W, hop.cao / H, 1.35);
    if (Math.min(700 * kk, 193 * kk, 229 * kk) < 24) throw new Error(`KimLoai: «${cau}» quá dài cho hộp ${hop.rong}x${hop.cao}; rút gọn số/dòng hoặc nới hop`);
    const gocX = hop.x + (hop.rong - W * kk) / 2;
    const gocY = hop.y + (hop.cao - H * kk) / 2;
    const dat = (pen: number, base: number, co: number, m: Moc, s: string, ruotM?: string): ManhData => ({
      s, vai: KDB_KIM, co: co * kk, x: gocX + (pen - minX) * kk, y: gocY + (base - minY) * kk,
      ...(ruotM ? { ruot: ruotM } : { color: mauChu, textShadow: "0 6px 26px rgba(70,80,100,.28)" }),
    });
    return {
      so: dat(0, Y.so, 700, mn, so, ruot),
      d1: dat(pen1, Y.d1, 193, m1, d1),
      d2: dat(pen2, Y.d2, 229, m2, d2),
      rong: W * kk, cao: H * kk, gocX, gocY,
    };
  }, [san, cau, hop.x, hop.y, hop.rong, hop.cao, mauChu, ruot]);
  if (!x || k < 0) return null;
  if (ktK !== undefined && k >= ktK) return null;
  const co = x.rong / 770; // khối gốc rộng 770 px
  const g = ktK === undefined ? Infinity : ktK - 1 - k; // còn mấy khung nữa thì cắt
  const coLai = 1 - traDoan(KIM_LUI, g) / 100;
  const tam = `${(x.gocX + x.rong / 2).toFixed(1)}px ${(x.gocY + x.cao).toFixed(1)}px`; // máy lùi về phía chân khối, nơi người đứng
  const nhom = (d: DuongBay, dau: 1 | -1, con: React.ReactNode) => {
    const [vx, vy] = [(traAm(d.x, k - 0.5) - traAm(d.x, k + 0.5)) * co * dau, (traAm(d.y, k + 0.5) - traAm(d.y, k - 0.5)) * co];
    return (
      <div style={{ position: "absolute", inset: 0, opacity: tra(KIM_RO, k), transformOrigin: tam, transform: `translate(${(-dau * tra(d.x, k) * co).toFixed(2)}px,${(tra(d.y, k) * co).toFixed(2)}px) scale(${coLai.toFixed(5)})` }}>
        <NhoeHuong vx={vx} vy={vy}>{con}</NhoeHuong>
      </div>
    );
  };
  return (
    <>
      {nhom(BAY_SO, 1, <Manh m={x.so} />)}
      {nhom(BAY_CHU, -1, <><Manh m={x.d1} /><Manh m={x.d2} /></>)}
      {nguoi}
    </>
  );
};
