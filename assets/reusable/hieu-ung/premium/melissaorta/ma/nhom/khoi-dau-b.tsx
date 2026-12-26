// khoi-dau-b.tsx: bốn kiểu khối chữ học từ @melissaortarealtor, nhóm khởi đầu B.
// Số đo gốc: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md; ảnh gốc: work/2026-12-24-chu-melissaorta/day/<mốc>/.
// Đọc trước khi viết (ghi lại từ ảnh gốc + mô tả):
//   giant-word-behind-small-front (024): một từ khổng lồ #3BC0EA rộng 855/1080 px, chữ x ~188, cao nét lên ~253;
//     từ nối đen 0,34 cỡ canh mép phải trùng từ lớn, chồng ~20 px vào chân từ lớn; từ chốt serif nghiêng trắng 0,2 cỡ
//     trước ngực, hai từ so le ~85 px ngang và ~45 px dọc, quầng trắng 8-12 px, kèm biểu tượng thẻ giá nét trắng ~4 px.
//     Vào: từ lớn/nối từ dưới, chốt từ trái/phải; ra: lớp sau mờ 6 khung, lớp trước cắt.
//   backdrop-flip-lockup-behind-head (110): Just a (serif nghiêng 100, trắng), client (Poppins 600, cỡ 192,
//     vàng nghệ #B99C22 trên nền sáng / kem #FFF3A0 trên nền tối), Voice (serif nghiêng 500, cỡ 205, navy #21427A /
//     mint #A0F5E8), memo (sans nghiêng mảnh 125, navy/mint); bốn dòng so le x 92/232/0/669-669-trừ-bề-ngang, chân cách
//     145/238/341/319 px; vào từ dưới/trái/phải 40-190 px, 6-14 khung; ra mờ từng cụm 170-230 ms.
//   difference-on-chest-two-step-pop (071, 076): chữ trắng difference trên ngực, cỡ ~0,75 lúc vào rồi phóng 0,75→1
//     trong 4 khung; 071 serif nghiêng 900 (my trắng / land đảo màu, cỡ 140/236), 076 sans (And the mảnh, REPORTED
//     đậm nghiêng, lineup đậm) — Việt hoá dùng _..._ cho lối serif, *...* cho từ đảo màu.
//   metal-number-lockup (007): số kim loại cao 420 px (#949494, dải sáng #FDFDFD ~50 px nghiêng ~6 độ, dải phụ #C0C0C0),
//     hai dòng trắng Poppins 800 x-height 108/128, chân cách 121 px, dòng đầu ăn vào số ~95 px và đè lên trên; vào:
//     số (-290,+230), chữ (+300,+230), còn ~0,68 mỗi khung, 15 khung, nhoè ~150 px; ra cắt cứng 1 khung.
import React, { useId, useMemo } from "react";
import { useCurrentFrame, useVideoConfig, staticFile } from "remotion";
import type { HopChu } from "../ChuMo";
import { DAO } from "../do-nghe";
import { type TrangThai, type Vao, trangThai } from "../dong";
import { khoaHang, type Cum } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import { type TenVai, VAI, type Vai, doChu, kheTu, useFontSan } from "../phong";
import { type HangXep, type Nhom, beNgangNhom, chu, doc, ngang } from "../xep";

const sat = (v: number) => Math.min(1, Math.max(0, v));
/** Trị số ở khung lẻ của một bảng; hết bảng giữ số cuối. */
const tra = (b: readonly number[], k: number) => {
  const i = Math.min(b.length - 1, Math.max(0, Math.floor(k)));
  const sau = b[Math.min(b.length - 1, i + 1)];
  return b[i] + (sau - b[i]) * Math.min(1, Math.max(0, k - i));
};
const themVai = (ten: string, v: Vai) => { (VAI as Record<string, Vai>)[ten] = v; return ten as TenVai; };
const KDB_GIANT = themVai("kdbGiant", { ho: "MoPoppins", net: 700, gian: -0.05 });
const KDB_GIANT_NOI = themVai("kdbGiantNoi", { ho: "MoPoppins", net: 700, gian: -0.045 });
const KDB_SERIF_GLOW = themVai("kdbSerifGlow", { ho: "MoNotoSerif", net: 500, nghieng: true, gian: -0.02 });
const KDB_SERIF4 = themVai("kdbSerif4", { ho: "MoNotoSerif", net: 400, nghieng: true, gian: -0.025 });
const KDB_SERIF5 = themVai("kdbSerif5", { ho: "MoNotoSerif", net: 500, nghieng: true, gian: -0.03 });
const KDB_SERIF9 = themVai("kdbSerif9", { ho: "MoNotoSerif", net: 900, nghieng: true, gian: -0.035 });
const KDB_POP6 = themVai("kdbPop6", { ho: "MoPoppins", net: 700, gian: -0.045 });
const KDB_POP7N = themVai("kdbPop7N", { ho: "MoPoppins", net: 700, nghieng: true, gian: -0.045 });
const KDB_GROT3N = themVai("kdbGrot3N", { ho: "MoInterTight", net: 300, nghieng: true, gian: -0.04 });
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
  const style: React.CSSProperties = {
    display: "inline-block", whiteSpace: "pre", fontFamily: v.ho, fontWeight: v.net, fontStyle: v.nghieng ? "italic" : "normal",
    fontSize: m.co, lineHeight: 2, letterSpacing: `${v.gian}em`, wordSpacing: `${kheTu(m.s, v)}em`,
    color: m.color ?? "#fff", textShadow: m.textShadow,
    ...(m.ruot ? { backgroundImage: m.ruot, backgroundSize: "cover", backgroundPosition: "center", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } : null),
    ...(m.bg ? { backgroundImage: `url(${m.bg.image})`, backgroundSize: "1080px 1920px", backgroundPosition: `${-m.x}px ${-top}px`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: m.bg.filter } : null),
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
const vaoTuDuoi = (D: number, r: number, mo: number, nhoe: number): Vao => ({ D, r, mo, huong: "len", nhoe });

export const GiantSau: React.FC<GiantSauProps> = ({ lon, noi = "", chot, hopLon, hopChot, nguoi, bd, kt, icon = true, mauLon = "#3BC0EA" }) => {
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
    let coLon = 100 * hopLon.rong / (m100.phai - m100.x0);
    let fit = (() => {
      const mm = mocChu(sLon, KDB_GIANT, coLon);
      const coN = sNoi ? coLon * 0.34 : 0;
      const mn = coN ? mocChu(sNoi, KDB_GIANT_NOI, coN) : null;
      const wG = mm.phai - mm.x0;
      const wN = mn ? mn.phai - mn.x0 : 0;
      const baseG = mm.tren;
      const baseN = mn ? baseG + mm.duoi - 0.059 * coLon + mn.tren : 0;
      const day = mn ? Math.max(baseG + mm.duoi, baseN + mn.duoi) : baseG + mm.duoi;
      return { mm, mn, coN, wG, wN, baseG, baseN, day, rong: Math.max(wG, wN) };
    })();
    if (fit.day > hopLon.cao) {
      coLon *= hopLon.cao / fit.day;
      const mm = mocChu(sLon, KDB_GIANT, coLon);
      const coN = sNoi ? coLon * 0.34 : 0;
      const mn = coN ? mocChu(sNoi, KDB_GIANT_NOI, coN) : null;
      const baseG = mm.tren;
      const baseN = mn ? baseG + mm.duoi - 0.059 * coLon + mn.tren : 0;
      fit = { mm, mn, coN, wG: mm.phai - mm.x0, wN: mn ? mn.phai - mn.x0 : 0, baseG, baseN, day: mn ? Math.max(baseG + mm.duoi, baseN + mn.duoi) : baseG + mm.duoi, rong: Math.max(mm.phai - mm.x0, mn ? mn.phai - mn.x0 : 0) };
    }
    if (coLon < 24) throw new Error(`GiantSau: «${sLon}» quá dài cho hộp ${hopLon.rong}x${hopLon.cao}; rút từ ngắn hơn hoặc nới hopLon`);
    const gPenX = hopLon.x - fit.mm.x0;
    const gBaseY = hopLon.y + fit.mm.tren;
    const nPenX = fit.mn ? hopLon.x + fit.wG - fit.mn.phai : 0;
    const nBaseY = gBaseY + fit.mm.duoi - 0.059 * coLon + (fit.mn ? fit.mn.tren : 0);
    // cụm từ chốt
    let coChot: number = 100;
    const baseChot: Array<{ s: string; m: Moc; x: number; dy: number }> = linesChot.map((s: string, i: number) => {
      const m = mocChu(s, KDB_SERIF_GLOW, coChot);
      return { s, m, x: i === 0 ? 0 : (i === 1 ? 1.1 * coChot : 0.55 * coChot), dy: i * 0.58 * coChot };
    });
    // dòng thứ ba (nếu có) lệch phải thêm một chút để không trùng dòng hai
    if (baseChot.length >= 3) baseChot[2].x = 1.65 * coChot;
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
        vao: i === 0 ? ({ D: 300, r: 0.7, mo: 2, huong: "phai", nhoe: 0.28 } as Vao) : ({ D: 400, r: 0.7, mo: 4, huong: "trai", nhoe: 0.2 } as Vao), tre: i,
      };
    });
    return { coLon, fit, gPenX, gBaseY, nPenX, nBaseY, chotList };
  }, [san, lon, noi, chot, hopLon.x, hopLon.y, hopLon.rong, hopLon.cao, hopChot.x, hopChot.y, hopChot.rong, hopChot.cao]);
  if (!x || k < 0) return null;
  const gRa = ktK === undefined ? -1 : k - ktK;
  const ducLon = ktK === undefined ? 1 : gRa < 0 ? 1 : gRa >= 6 ? 0 : tra([0.85, 0.65, 0.5, 0.35, 0.15, 0.03, 0], gRa);
  if (ktK !== undefined && gRa >= 6) return null;
  const sLon = trangThai({ k, vao: vaoTuDuoi(120, 0.74, 9, 0.25) });
  const sNoi = trangThai({ k, vao: vaoTuDuoi(150, 0.74, 6, 0.2) });
  const dLon = { s: lon.trim(), vai: KDB_GIANT, co: x.coLon, x: x.gPenX, y: x.gBaseY, color: mauLon, textShadow: "0 4px 8px rgba(0,0,0,.28)" } as ManhData;
  const dNoi = noi.trim() && x.fit.mn && x.fit.coN ? { s: noi.trim(), vai: KDB_GIANT_NOI, co: x.fit.coN, x: x.nPenX, y: x.nBaseY, color: "#000000", textShadow: "0 4px 8px rgba(0,0,0,.22)" } as ManhData : null;
  const chotDong = x.chotList.filter((c) => k < (ktK ?? Infinity) + c.tre);
  const iconDong = icon && chotDong.length === 0 ? false : icon;
  const iconVao = trangThai({ k, vao: { D: 300, r: 0.7, mo: 2, huong: "phai", nhoe: 0.28 } });
  const iconSize = x.chotList[0] ? x.chotList[0].co * 0.98 : 0;
  const iconLeft = x.chotList[0] ? x.chotList[0].x - x.chotList[0].co * 0.72 : 0;
  const iconTop = x.chotList[0] ? x.chotList[0].y - x.chotList[0].co * 1.05 : 0;
  return (
    <>
      {sLon && ducLon > 0 ? <Manh m={dLon} dx={sLon.x} dy={sLon.y} duc={sLon.duc * ducLon} blurId={sLon.nhoeY > 0.2 ? `${id}-lon` : undefined} /> : null}
      {dNoi && sNoi && ducLon > 0 ? <Manh m={dNoi} dx={sNoi.x} dy={sNoi.y} duc={sNoi.duc * ducLon} blurId={sNoi.nhoeY > 0.2 ? `${id}-noi` : undefined} /> : null}
      {sLon && sLon.nhoeY > 0.2 ? <BoNhoe id={`${id}-lon`} nx={sLon.nhoeX} ny={sLon.nhoeY} /> : null}
      {sNoi && dNoi && sNoi.nhoeY > 0.2 ? <BoNhoe id={`${id}-noi`} nx={sNoi.nhoeX} ny={sNoi.nhoeY} /> : null}
      {nguoi}
      {chotDong.map((c) => {
        const s = trangThai({ k: k - c.tre, vao: c.vao });
        if (!s) return null;
        const d: ManhData = { s: c.s, vai: KDB_SERIF_GLOW, co: c.co, x: c.x, y: c.y, color: "#FFFFFF", textShadow: "0 0 9px rgba(255,255,255,.9), 0 0 20px rgba(255,255,255,.5)" };
        return <Manh key={c.s + c.tre} m={d} dx={s.x} dy={s.y} duc={s.duc} />;
      })}
      {iconDong && sLon && iconVao ? (
        <div style={{ position: "absolute", left: iconLeft, top: iconTop, width: iconSize, height: iconSize * 0.82, opacity: sat(iconVao.duc), transform: `translate(${iconVao.x.toFixed(2)}px,${iconVao.y.toFixed(2)}px) rotate(-12deg)`, filter: "drop-shadow(0 0 7px rgba(255,255,255,.9)) drop-shadow(0 0 16px rgba(255,255,255,.45))" }}>
          <svg viewBox="0 0 100 82" width="100%" height="100%">
            <g fill="none" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 26 L40 6 H88 V56 L62 76 L32 56 Z" />
              <circle cx="66" cy="28" r="7" />
              <path d="M48 34 v20 M54 38 c-2 -3 -12 -3 -12 3 c0 7 12 4 12 10 c0 5 -10 6 -13 2" />
            </g>
          </svg>
        </div>
      ) : null}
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
/** Bộ lọc đổi màu theo độ sáng nền: lấy Y của ảnh nền rồi ánh xạ sang hai tông (vàng / xanh). */
const LocDoi: React.FC<{ id: string; vang: boolean }> = ({ id, vang }) => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0" />
      <feComponentTransfer>
        <feFuncR type="table" tableValues={vang ? "1 1 0.9085 0.817 0.7255 0.7255" : "0.6275 0.6275 0.4614 0.2954 0.1294 0.1294"} />
        <feFuncG type="table" tableValues={vang ? "0.9529 0.9529 0.8392 0.7255 0.6118 0.6118" : "0.9608 0.9608 0.7268 0.4928 0.2588 0.2588"} />
        <feFuncB type="table" tableValues={vang ? "0.6275 0.6275 0.4627 0.2980 0.1333 0.1333" : "0.9098 0.9098 0.7660 0.6222 0.4784 0.4784"} />
      </feComponentTransfer>
      <feDropShadow dx="3" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.22" />
    </filter>
  </svg>
);
type HangDoi = { s: string; vai: TenVai; co: number; x: number | null; right?: number; base: number; loc: "vang" | "xanh" | null; dir: "duoi" | "trai" | "phai"; D: number; delay: number; out: number; nhoe: number };
const ROLES: HangDoi[] = [
  { s: "", vai: KDB_SERIF4, co: 100, x: 92, base: 145, loc: null, dir: "duoi", D: 40, delay: 0, out: 0, nhoe: 8 },
  { s: "", vai: KDB_POP6, co: 192, x: 232, base: 238, loc: "vang", dir: "duoi", D: 190, delay: 6, out: 4, nhoe: 30 },
  { s: "", vai: KDB_SERIF5, co: 205, x: 0, base: 341, loc: "xanh", dir: "trai", D: 50, delay: 16, out: 8, nhoe: 35 },
  { s: "", vai: KDB_GROT3N, co: 125, x: null, right: 669, base: 319, loc: "xanh", dir: "phai", D: 60, delay: 21, out: 8, nhoe: 35 },
];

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
    const info = lines.map((s, i) => {
      const r = ROLES[i];
      const m = mocChu(s, r.vai, r.co);
      const penX = r.x !== null ? r.x : (r.right ?? 0) - m.phai;
      return { s, r, m, penX, words: s.split(/\s+/).filter(Boolean) };
    });
    if (info.length >= 4) {
      const canh = info[2].penX + info[2].m.phai + 24;
      const penMoi = canh - info[3].m.x0;
      if (penMoi > info[3].penX) info[3].penX = penMoi;
    }
    // dòng đầu nhấc lên vừa đủ để từ khoá không che chữ và dấu tiếng Việt
    if (info.length >= 2) {
      const [a, b] = info;
      const buoc = khoaHang(cotTai(a.m, a.penX), cotTai(b.m, b.penX), 6, 6);
      info[0] = { ...a, r: { ...a.r, base: Math.min(a.r.base, b.r.base - buoc) } };
    }
    const minX = Math.min(...info.map((a) => a.penX + a.m.x0));
    const maxX = Math.max(...info.map((a) => a.penX + a.m.phai));
    const minY = Math.min(...info.map((a) => a.r.base - a.m.tren));
    const maxY = Math.max(...info.map((a) => a.r.base + a.m.duoi));
    const W = maxX - minX; const H = maxY - minY;
    const kk = Math.min(hop.rong / W, hop.cao / H, 1.4);
    const nhoNhat = Math.min(...info.map((a) => a.r.co * kk));
    if (nhoNhat < 20) throw new Error(`DoiNen: chữ quá dài cho hộp ${hop.rong}x${hop.cao}; rút gọn cau hoặc nới hop`);
    const gocX = hop.x + (hop.rong - W * kk) / 2;
    const gocY = hop.y + (hop.cao - H * kk) / 2;
    return info.map((a) => ({
      ...a, kk,
      penX: gocX + (a.penX - minX) * kk,
      base: gocY + (a.r.base - minY) * kk,
      co: a.r.co * kk,
    }));
  }, [san, cau, hop.x, hop.y, hop.rong, hop.cao]);
  if (!x || k < 0) return null;
  const bgUrl = nenAnh ? staticFile(nenAnh) : "";
  type ManhDoi = { key: string; m: ManhData; dir: HangDoi["dir"]; D: number; delay: number; nhoe: number; out: number; hang: number };
  const manh: ManhDoi[] = [];
  x.forEach((a, i) => {
    if (i === 0 && a.words.length > 1) {
      // dòng đầu vào từng từ: Just rồi a (cách ~267 ms)
      let prefix = "";
      a.words.forEach((w, j) => {
        const off = prefix ? doChu(prefix, a.r.vai, a.co).rong : 0;
        prefix += w + " "; // giữ dấu cách, không thì hai từ dính nhau
        manh.push({
          key: `w${j}`, m: { s: w, vai: a.r.vai, co: a.co, x: a.penX + off, y: a.base, color: "#FFFFFF", textShadow: "3px 4px 6px rgba(0,0,0,.28)" },
          dir: a.r.dir, D: a.r.D, delay: a.r.delay + (j === 0 ? 0 : 8), nhoe: a.r.nhoe, out: a.r.out, hang: i,
        });
      });
    } else {
      const loc = a.r.loc;
      manh.push({
        key: `l${i}`,
        m: {
          s: a.s, vai: a.r.vai, co: a.co, x: a.penX, y: a.base,
          ...(loc && bgUrl ? { bg: { image: bgUrl, filter: `url(#${id}-${loc})` } } : null),
          ...(loc && !bgUrl ? { color: loc === "vang" ? "#FFF3A0" : "#A0F5E8", textShadow: "3px 4px 5px rgba(0,0,0,.25)" } : null),
          ...(!loc ? { color: "#FFFFFF", textShadow: "3px 4px 6px rgba(0,0,0,.28)" } : null),
        },
        dir: a.r.dir, D: a.r.D, delay: a.r.delay, nhoe: a.r.nhoe, out: a.r.out, hang: i,
      });
    }
  });
  const ban = manh.map((a) => {
    const kk = k - a.delay;
    if (kk < 0) return null;
    const g = ktK === undefined ? -1 : k - (ktK + a.out);
    if (g >= 6) return null;
    const con = a.D * Math.pow(0.755, kk);
    const nx = a.dir === "trai" || a.dir === "phai" ? Math.min(38, a.nhoe * Math.pow(0.72, kk)) : 0;
    const ny = a.dir === "duoi" ? Math.min(34, a.nhoe * Math.pow(0.72, kk)) : 0;
    const dx = a.dir === "trai" ? -con : a.dir === "phai" ? con : 0;
    const dy = a.dir === "duoi" ? con : 0;
    const duc = Math.min(1, 0.1 + 0.9 * kk / 7) * (g >= 0 ? 1 - g / 6 : 1);
    return { ...a, dx, dy, nx, ny, duc };
  }).filter(Boolean) as Array<ManhDoi & { dx: number; dy: number; nx: number; ny: number; duc: number }>;
  return (
    <>
      {bgUrl ? <><LocDoi id={`${id}-vang`} vang /><LocDoi id={`${id}-xanh`} vang={false} /></> : null}
      {ban.map((a, i) => (a.nx > 0.2 || a.ny > 0.2 ? <BoNhoe key={`b${i}`} id={`${id}-${i}`} nx={a.nx} ny={a.ny} /> : null))}
      {ban.map((a, i) => <Manh key={a.key} m={a.m} dx={a.dx} dy={a.dy} duc={a.duc} blurId={a.nx > 0.2 || a.ny > 0.2 ? `${id}-${i}` : undefined} />)}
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
const manhDong = (d: Cum[], vai: TenVai, co: number, vao: Vao, ton: "trang" | "dao", lop: number): Nhom =>
  ngang(d.flatMap((c) => c.s.split(/\s+/).filter(Boolean).map((w) => chu(w, vai, co, vao, { ton: ton === "dao" ? DAO : { mau: "#FFFFFF" }, lop, ...(ton === "dao" ? { dam: 0.6 } : {}) }))), 0.06 * co);
const diffOnChest: KieuMo = {
  nguon: "071 «my / land», 076 «And the / REPORTED» rồi «lineup»",
  dung: (cau) => {
    const serif = cau.some((d) => d.some((c) => c.loai === "mem"));
    const coTheo = (d: Cum[], i: number) => serif
      ? (d.some((c) => c.loai === "khoa") ? 236 : 140)
      : (d.some((c) => c.loai === "khoa") ? (i === 0 ? 130 : 164) : 104);
    const vaiTheo = (d: Cum[], i: number): TenVai => serif ? KDB_SERIF9 : (d.some((c) => c.loai === "khoa") ? (i === 0 ? KDB_POP7N : KDB_POP6) : "popManh");
    const khoaDau = cau.findIndex((d) => d.some((c) => c.loai === "khoa"));
    const ns = cau.map((d: Cum[], i: number): HangXep & { _w: number } => {
      const co = coTheo(d, i);
      const vai = vaiTheo(d, i);
      const nhay = serif ? 4 : 8;
      const vao = serif
        ? vaoNhay(i === 0 ? "trai" : "phai", i === 0 ? 75 : 45, nhay)
        : vaoNhay("duoi", 110, nhay);
      const cac = d.map((c) => {
        const n = manhDong([c], vai, co, vao, c.loai === "khoa" ? "dao" : "trang", c.loai === "khoa" ? 9 : 3);
        return { n, rong: beNgangNhom(n) };
      });
      const khe = 0.055 * co;
      const n = ngang(cac.map((a) => a.n), khe);
      const w = beNgangNhom(n);
      const buoc = serif ? (i === 1 ? 0.52 * co : 0.58 * co) : 0.74 * co;
      return { n, khe: 2, de: Math.max(4, 0.06 * co), cat: 0.1 * co, buoc, lui: 0, _w: w };
    });
    // canh lề: dòng ngắn phía trên từ khoá lệch trái 40 px (071) hoặc lệch phải 1/4 bề ngang từ khoá (076)
    if (khoaDau > 0) {
      const wToKhoa = ns[khoaDau]._w;
      ns.forEach((h, i) => {
        if (i < khoaDau) h.lui = serif ? Math.max(0, (wToKhoa - h._w) / 2 - 40) : Math.max(0, 0.25 * wToKhoa);
        else h.lui = i === khoaDau ? 0 : Math.max(0, (wToKhoa - h._w) / 2);
      });
    }
    return doc(ns, true);
  },
  nhip: (_i, m) => (m.vai.startsWith(KDB_SERIF9) ? (m.hang === 0 ? 1 : 0) : m.hang * 4),
  ra: "cat", raLech: () => 0, bong: [2, 3, 6, 0.3],
};

export const KIEU: Record<string, KieuMo> = {
  "difference-on-chest-two-step-pop": diffOnChest,
};
themKieu(KIEU);

// ───────── 4. metal-number-lockup (007 «2 / years / ago») ─────────
const RUOT_KIM = "linear-gradient(96deg,#8c8c8c 0%,#949494 26%,#c0c0c0 35%,#fdfdfd 44%,#fdfdfd 57%,#d4d4d4 63%,#949494 74%,#8c8c8c 100%)";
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
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const k = ((khung - bd) * 30) / fps;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  const x = useMemo(() => {
    if (!san) return null;
    const lines = cau.split("|").map((s) => s.trim());
    if (lines.length !== 3 || lines.some((s) => !s)) throw new Error("KimLoai: cau phải đúng 3 dòng «số|dòng trên|dòng dưới» ngăn bằng |, ví dụ «2|năm|trước»");
    const [so, d1, d2] = lines;
    const mn = mocChu(so, KDB_KIM, 600);
    const m1 = mocChu(d1, KDB_KIM, 193);
    const m2 = mocChu(d2, KDB_KIM, 229);
    const wSo = mn.phai - mn.x0;
    const pen1 = wSo - 95 - m1.x0;
    const pen2 = pen1 + m1.x0 + (m1.phai - m1.x0) + 30 - m2.phai;
    const gap12 = Math.max(121, khoaHang(cotTai(m1, pen1), cotTai(m2, pen2), 22, Math.round(229 * 0.05)));
    const Y = { so: 141, d1: 0, d2: gap12 };
    const minX = Math.min(mn.x0, pen1 + m1.x0, pen2 + m2.x0);
    const maxX = Math.max(mn.phai, pen1 + m1.phai, pen2 + m2.phai);
    const minY = Math.min(Y.so - mn.tren, Y.d1 - m1.tren, Y.d2 - m2.tren);
    const maxY = Math.max(Y.so + mn.duoi, Y.d1 + m1.duoi, Y.d2 + m2.duoi);
    const W = maxX - minX; const H = maxY - minY;
    const kk = Math.min(hop.rong / W, hop.cao / H, 1.35);
    if (Math.min(600 * kk, 193 * kk, 229 * kk) < 24) throw new Error(`KimLoai: «${cau}» quá dài cho hộp ${hop.rong}x${hop.cao}; rút gọn số/dòng hoặc nới hop`);
    const gocX = hop.x + (hop.rong - W * kk) / 2;
    const gocY = hop.y + (hop.cao - H * kk) / 2;
    const dat = (pen: number, base: number, co: number, m: Moc, s: string, ruotM?: string): ManhData => ({
      s, vai: KDB_KIM, co: co * kk, x: gocX + (pen - minX) * kk, y: gocY + (base - minY) * kk,
      ...(ruotM ? { ruot: ruotM } : { color: mauChu, textShadow: "0 6px 26px rgba(70,80,100,.28)" }),
    });
    return {
      so: dat(0, Y.so, 600, mn, so, ruot),
      d1: dat(pen1, Y.d1, 193, m1, d1),
      d2: dat(pen2, Y.d2, 229, m2, d2),
      rong: W * kk, cao: H * kk, gocX, gocY,
    };
  }, [san, cau, hop.x, hop.y, hop.rong, hop.cao, mauChu, ruot]);
  if (!x || k < 0) return null;
  if (ktK !== undefined && k >= ktK) return null;
  const vaoKim = (dx: number, dy: number): Vao => ({
    D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0,
    tuDo: (kk) => {
      const t = Math.max(0, kk);
      const q = Math.pow(0.68, t);
      return {
        x: dx * q, y: dy * q,
        nhoeX: Math.min(45, Math.abs(dx) * 0.35 * q), nhoeY: Math.min(42, Math.abs(dy) * 0.35 * q),
        duc: Math.min(1, 0.3 + 0.7 * Math.min(1, t / 2)),
      };
    },
  });
  const sSo = trangThai({ k, vao: vaoKim(-290, 230) });
  const sChu = trangThai({ k, vao: vaoKim(300, 230) });
  if (!sSo || !sChu) return null;
  const coLai = ktK === undefined ? 1 : 1 - 0.015 * sat((k - (ktK - 5)) / 5);
  const tam = `${(x.gocX + x.rong / 2).toFixed(1)}px ${(x.gocY + x.cao / 2).toFixed(1)}px`;
  const nhom = (s: TrangThai, ten: string, con: React.ReactNode) => (
    <>
      {s.nhoeX > 0.2 || s.nhoeY > 0.2 ? <BoNhoe id={`${id}-${ten}`} nx={s.nhoeX} ny={s.nhoeY} /> : null}
      <div style={{ position: "absolute", inset: 0, opacity: s.duc, transformOrigin: tam, transform: `translate(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px) scale(${coLai.toFixed(4)})`, filter: s.nhoeX > 0.2 || s.nhoeY > 0.2 ? `url(#${id}-${ten})` : undefined }}>
        {con}
      </div>
    </>
  );
  return (
    <>
      {nhom(sSo, "so", <Manh m={x.so} />)}
      {nhom(sChu, "chu", <><Manh m={x.d1} /><Manh m={x.d2} /></>)}
      {nguoi}
    </>
  );
};
