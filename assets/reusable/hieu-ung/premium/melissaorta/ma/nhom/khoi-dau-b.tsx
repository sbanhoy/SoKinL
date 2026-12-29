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
//     bay chéo ngược chiều nhau theo bảng BAY_SO, BAY_CHU (đo 28/12), nhoè dọc đường bay; cuối cảnh lùi 6% rồi cắt cứng.
import React, { useId, useLayoutEffect, useMemo, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { HopChu } from "../ChuMo";
import { DAO } from "../do-nghe";
import { type Vao, trangThai } from "../dong";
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
// 26/12 đo lại 024 và 110 bằng khớp điểm ảnh: Inter Tight chữ l có đuôi (cv05) khớp «million» 0,83, «client» 0,80; Poppins 500 chỉ 0,53 và 0,68.
const KDB_GIANT = themVai("kdbGiant", { ho: "KdbGrotDuoi", net: 550, gian: -0.04 });
const KDB_GIANT_NOI = themVai("kdbGiantNoi", { ho: "KdbGrotDuoi", net: 550, gian: -0.032 });
const KDB_CLIENT = themVai("kdbClient", { ho: "KdbGrotDuoi", net: 600, gian: -0.045 });
const KDB_SERIF_GLOW = themVai("kdbSerifGlow", { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.02 });
const KDB_SERIF4 = themVai("kdbSerif4", { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.065 });
const KDB_SERIF5 = themVai("kdbSerif5", { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.08 });
const KDB_SERIF9 = themVai("kdbSerif9", { ho: "MoNotoSerif", net: 900, nghieng: true, gian: -0.035 });
const KDB_POP6 = themVai("kdbPop6", { ho: "MoPoppins", net: 700, gian: -0.045 });
const KDB_POP7N = themVai("kdbPop7N", { ho: "MoPoppins", net: 700, nghieng: true, gian: -0.045 });
const KDB_GROT3N = themVai("kdbGrot3N", { ho: "MoInterTight", net: 300, nghieng: true, gian: -0.04 });
const KDB_KIM = themVai("kdbKim", { ho: "MoPoppins", net: 800, gian: -0.045 });

let duoiSan = false;
const napDuoi: Promise<void> | null = typeof document === "undefined" ? null : (() => {
  const cho = delayRender("font Inter Tight chữ l có đuôi");
  return new FontFace("KdbGrotDuoi", `url(${staticFile("melissaorta/fonts/InterTight-VF.ttf")})`, { weight: "100 900", featureSettings: '"cv05"' } as FontFaceDescriptors).load()
    .then((f) => { document.fonts.add(f); duoiSan = true; continueRender(cho); }).catch((e) => cancelRender(e));
})();
/** Như useFontSan, chờ thêm font chữ l có đuôi của tệp này. */
const useFontSanB = () => {
  const chung = useFontSan();
  const [san, datSan] = useState(duoiSan);
  useLayoutEffect(() => {
    if (san) return;
    const cho = delayRender("đo chữ Inter Tight có đuôi");
    let con = true;
    napDuoi?.then(() => { if (con) datSan(true); });
    return () => { con = false; continueRender(cho); };
  }, [san]);
  return chung && san;
};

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
    // hộp chữ hẹp hơn mực vì giãn chữ âm: nới phải 0,2 cỡ rồi kéo khít nền vào đúng khung mực, không thì chữ bị xén cạnh phải
    ...(m.ruot ? { paddingRight: 0.2 * m.co, backgroundImage: m.ruot, backgroundRepeat: "no-repeat", backgroundSize: `${(d.phai - d.x0 + 4).toFixed(1)}px ${(d.tren + d.duoi + 4).toFixed(1)}px`, backgroundPosition: `${(d.x0 - 2).toFixed(1)}px ${(chan - d.tren - 2).toFixed(1)}px`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } : null),
    ...(m.bg ? { backgroundImage: `url(${m.bg.image})`, backgroundSize: "1080px 1920px", backgroundPosition: `${-m.x - dx}px ${-top - dy}px`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: m.bg.filter } : null),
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

export const GiantSau: React.FC<GiantSauProps> = ({ lon, noi = "", chot, hopLon, hopChot, nguoi, bd, kt, icon = true, mauLon = "#2CB4EB" }) => {
  const khung = useCurrentFrame();
  const { fps } = useVideoConfig();
  const san = useFontSanB();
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
    // từ nối ăn vào chân từ lớn như gốc; từ lớn có dấu nặng thì chừa dấu ra
    const chong = m100.cot.dDuoi.some((d) => d === 1) ? -0.02 : 0.059;
    let coLon = 100 * hopLon.rong / (m100.phai - m100.x0);
    let fit = (() => {
      const mm = mocChu(sLon, KDB_GIANT, coLon);
      const coN = sNoi ? coLon * 0.34 : 0;
      const mn = coN ? mocChu(sNoi, KDB_GIANT_NOI, coN) : null;
      const wG = mm.phai - mm.x0;
      const wN = mn ? mn.phai - mn.x0 : 0;
      const baseG = mm.tren;
      const baseN = mn ? baseG + mm.duoi - chong * coLon + mn.tren : 0;
      const day = mn ? Math.max(baseG + mm.duoi, baseN + mn.duoi) : baseG + mm.duoi;
      return { mm, mn, coN, wG, wN, baseG, baseN, day, rong: Math.max(wG, wN) };
    })();
    if (fit.day > hopLon.cao) {
      coLon *= hopLon.cao / fit.day;
      const mm = mocChu(sLon, KDB_GIANT, coLon);
      const coN = sNoi ? coLon * 0.34 : 0;
      const mn = coN ? mocChu(sNoi, KDB_GIANT_NOI, coN) : null;
      const baseG = mm.tren;
      const baseN = mn ? baseG + mm.duoi - chong * coLon + mn.tren : 0;
      fit = { mm, mn, coN, wG: mm.phai - mm.x0, wN: mn ? mn.phai - mn.x0 : 0, baseG, baseN, day: mn ? Math.max(baseG + mm.duoi, baseN + mn.duoi) : baseG + mm.duoi, rong: Math.max(mm.phai - mm.x0, mn ? mn.phai - mn.x0 : 0) };
    }
    if (coLon < 24) throw new Error(`GiantSau: «${sLon}» quá dài cho hộp ${hopLon.rong}x${hopLon.cao}; rút từ ngắn hơn hoặc nới hopLon`);
    const gPenX = hopLon.x - fit.mm.x0;
    const gBaseY = hopLon.y + fit.mm.tren;
    const nPenX = fit.mn ? hopLon.x + fit.wG - fit.mn.phai : 0;
    const nBaseY = gBaseY + fit.mm.duoi - chong * coLon + (fit.mn ? fit.mn.tren : 0);
    // cụm từ chốt
    let coChot: number = 100;
    const baseChot: Array<{ s: string; m: Moc; x: number; dy: number }> = linesChot.map((s: string, i: number) => {
      const m = mocChu(s, KDB_SERIF_GLOW, coChot);
      // mép mực dòng sau lùi phải 1,18 cỡ, vừa bề ngang biểu tượng nằm dưới dòng đầu
      return { s, m, x: (i === 0 ? 0 : i === 1 ? 1.18 : 1.65) * coChot - m.x0, dy: 0 };
    });
    // chân cách 0,52 cỡ như gốc; chỉ giãn thêm khi dấu tiếng Việt chạm dòng trên
    baseChot.forEach((b, i) => {
      if (i === 0) return;
      const a = baseChot[i - 1];
      b.dy = a.dy + Math.max(0.52 * coChot, khoaHang(cotTai(a.m, a.x), cotTai(b.m, b.x), 5, 4, { de: 0.12 * coChot }));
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
        vao: i === 0 ? ({ D: 330, r: 0.71, mo: 2, huong: "phai", nhoe: 0.1 } as Vao) : ({ D: 440, r: 0.71, mo: 4, huong: "trai", nhoe: 0.1 } as Vao),
        tre: i === 0 ? 10 : 10 + 3 * i, /** dòng cuối tắt trước dòng đầu một khung */ tat: i === 0 ? 4 : 3,
      };
    });
    // biểu tượng nằm ngay dưới dòng đầu; dòng đầu có dấu nặng thì hạ xuống dưới dấu
    const dau = baseChot[0].m.cot;
    const nang = dau.duoi.reduce((l, v, i) => (dau.dDuoi[i] ? Math.max(l, v) : l), 0) * sc;
    const iconHa = Math.max(0.06 * coChot, nang ? nang + 0.08 * coChot : 0);
    return { coLon, fit, gPenX, gBaseY, nPenX, nBaseY, chotList, iconHa };
  }, [san, lon, noi, chot, hopLon.x, hopLon.y, hopLon.rong, hopLon.cao, hopChot.x, hopChot.y, hopChot.rong, hopChot.cao]);
  if (!x || k < 0) return null;
  const gRa = ktK === undefined ? -1 : k - ktK;
  const ducLon = ktK === undefined ? 1 : gRa < -4 ? 1 : gRa >= 4 ? 0 : tra([0.88, 0.76, 0.64, 0.52, 0.4, 0.27, 0.14, 0.05, 0], gRa + 4); // từ lớn nhạt trước cụm chốt 4 khung
  // nhịp đo ở 024: từ lớn đặc ngay khung đầu, từ nối trễ 5, dòng chốt đầu trễ 10, biểu tượng và dòng hai trễ 13
  const sLon = trangThai({ k, vao: vaoTuDuoi(190, 0.69, 1, 0.06) });
  const sNoi = trangThai({ k: k - 5, vao: vaoTuDuoi(170, 0.7, 8, 0.08) });
  const dLon = { s: lon.trim(), vai: KDB_GIANT, co: x.coLon, x: x.gPenX, y: x.gBaseY, color: mauLon, textShadow: "0 4px 8px rgba(0,0,0,.28)" } as ManhData;
  const dNoi = noi.trim() && x.fit.mn && x.fit.coN ? { s: noi.trim(), vai: KDB_GIANT_NOI, co: x.fit.coN, x: x.nPenX, y: x.nBaseY, color: "#000000", textShadow: "0 4px 8px rgba(0,0,0,.22)" } as ManhData : null;
  const chotDong = x.chotList.filter((c) => gRa < c.tat);
  const iconDuc = icon && gRa < 4 ? sat((k - 12) / 4) : 0; // hiện tại chỗ
  const dau = x.chotList[0];
  const iconSize = dau.co * 1.15; const iconLeft = dau.x - dau.co * 0.03; const iconTop = dau.y + x.iconHa;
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
      {iconDuc > 0 ? (
        <div style={{ position: "absolute", left: iconLeft, top: iconTop, width: iconSize, height: (iconSize * 230) / 285, opacity: iconDuc, filter: "drop-shadow(0 0 6px rgba(255,255,255,.75)) drop-shadow(0 0 12px rgba(255,255,255,.35))" }}>
          <svg viewBox="0 0 285 230" width="100%" height="100%" style={{ overflow: "visible" }}>
            <g fill="none" stroke="#FFFFFF" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 60 L190 7 L262 58 L238 122 L42 176 Z" />
              <path d="M90 172 L140 222 L272 112 L268 58" />
              <circle cx="212" cy="66" r="14" />
              <path d="M222 56 C238 40 256 36 280 36" />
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
/** Bảng 11 nấc: nền sáng dưới 0,4 ra tông nhạt, từ 0,5 ra tông đậm; đoạn chuyển hẹp để màu đổi dứt khoát như gốc. */
const bang = (nhat: number, dam: number) => [...Array<number>(5).fill(nhat), ...Array<number>(6).fill(dam)].join(" ");
/** Bộ lọc đổi màu theo độ sáng nền: lấy Y của ảnh nền rồi ánh xạ sang hai tông (vàng / xanh). */
const LocDoi: React.FC<{ id: string; vang: boolean }> = ({ id, vang }) => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0" />
      <feComponentTransfer>
        <feFuncR type="table" tableValues={bang(vang ? 1 : 0.6275, vang ? 0.7255 : 0.1294)} />
        <feFuncG type="table" tableValues={bang(vang ? 0.9529 : 0.9608, vang ? 0.6118 : 0.2588)} />
        <feFuncB type="table" tableValues={bang(vang ? 0.6275 : 0.9098, vang ? 0.1333 : 0.4784)} />
      </feComponentTransfer>
      <feDropShadow dx="3" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.22" />
    </filter>
  </svg>
);
type HangDoi = { s: string; vai: TenVai; co: number; x: number | null; right?: number; base: number; loc: "vang" | "xanh" | null; dir: "duoi" | "trai" | "phai"; D: number; delay: number; out: number; nhoe: number };
const ROLES: HangDoi[] = [
  { s: "", vai: KDB_SERIF4, co: 113, x: 92, base: 145, loc: null, dir: "duoi", D: 40, delay: 0, out: -10, nhoe: 8 },
  { s: "", vai: KDB_CLIENT, co: 196, x: 232, base: 238, loc: "vang", dir: "duoi", D: 190, delay: 6, out: -1, nhoe: 30 },
  { s: "", vai: KDB_SERIF5, co: 226, x: 0, base: 341, loc: "xanh", dir: "trai", D: 50, delay: 12, out: 3, nhoe: 35 },
  { s: "", vai: KDB_GROT3N, co: 125, x: null, right: 669, base: 319, loc: "xanh", dir: "phai", D: 60, delay: 18, out: 3, nhoe: 30 },
];

/** Dòng đầu: từ thứ hai trở đi nâng 0,26 cỡ như chữ «a» của «Just a». */
const NANG = 0.26;
/** Chỗ đặt bút của từ thứ j trong một dòng, giữ đúng khe từ. */
const lechTu = (tu: string[], j: number, vai: TenVai, co: number) => (j ? doChu(`${tu.slice(0, j).join(" ")} `, vai, co).rong : 0);

export const DoiNen: React.FC<DoiNenProps> = ({ cau, hop, bd, kt, nenAnh, nguoi }) => {
  const khung = useCurrentFrame();
  const { fps } = useVideoConfig();
  const san = useFontSanB();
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
      // xét từng từ: từ thứ hai trở đi đã nâng sẵn NANG nên được phép sát hơn
      const buoc = Math.max(...a.words.map((w, j) => khoaHang(cotTai(mocChu(w, a.r.vai, a.r.co), a.penX + lechTu(a.words, j, a.r.vai, a.r.co)), cotTai(b.m, b.penX), 6, 6) - (j ? NANG * a.r.co : 0)));
      info[0] = { ...a, r: { ...a.r, base: Math.min(a.r.base, b.r.base - buoc) } };
    }
    // dòng ba, bốn chỉ hạ xuống khi dấu hay đuôi chữ chạm từ khoá phía trên
    if (info.length >= 3) {
      const b = info[1];
      const can = (i: number) => b.r.base + khoaHang(cotTai(b.m, b.penX), cotTai(info[i].m, info[i].penX), 6, 6, { de: 10 });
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
    return info.map((a) => ({
      ...a, kk,
      penX: gocX + (a.penX - minX) * kk,
      base: gocY + (a.r.base - minY) * kk,
      co: a.r.co * kk,
    }));
  }, [san, cau, hop.x, hop.y, hop.rong, hop.cao]);
  if (!x || k < 0) return null;
  const bgUrl = nenAnh ? staticFile(nenAnh) : "";
  type ManhDoi = { key: string; m: ManhData; dir: HangDoi["dir"]; D: number; delay: number; nhoe: number; out: number; hang: number; /** màu lúc mới vào */ nhat?: string };
  const manh: ManhDoi[] = [];
  x.forEach((a, i) => {
    if (i === 0 && a.words.length > 1) {
      // dòng đầu vào từng từ: Just rồi a (cách ~267 ms)
      a.words.forEach((w, j) => {
        manh.push({
          key: `w${j}`, m: { s: w, vai: a.r.vai, co: a.co, x: a.penX + lechTu(a.words, j, a.r.vai, a.co), y: a.base - (j ? NANG * a.co : 0), color: "#FFFFFF", textShadow: "3px 4px 6px rgba(0,0,0,.28)" },
          dir: a.r.dir, D: a.r.D, delay: a.r.delay + (j === 0 ? 0 : 8), nhoe: a.r.nhoe, out: a.r.out + (j === 0 ? 0 : 4), hang: i, // «Just» tan trước «a» 4 khung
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
        nhat: loc && bgUrl ? (loc === "vang" ? "#F0E48A" : "#A0F5E8") : undefined,
      });
    }
  });
  const ban = manh.map((a) => {
    const kk = k - a.delay;
    if (kk < 0) return null;
    const g = ktK === undefined ? -1 : k - (ktK + a.out);
    if (g >= 4.5) return null;
    const xanh = a.hang >= 2; // hai dòng xanh đậm và đổi màu nhanh gấp đôi dòng vàng
    const con = a.D * Math.pow(0.755, kk);
    const nx = a.dir === "trai" || a.dir === "phai" ? Math.min(38, a.nhoe * Math.pow(0.72, kk)) : 0;
    const ny = a.dir === "duoi" ? Math.min(34, a.nhoe * Math.pow(0.72, kk)) : 0;
    const dx = a.dir === "trai" ? -con : a.dir === "phai" ? con : 0;
    const dy = a.dir === "duoi" ? con : 0;
    const duc = Math.min(1, 0.1 + 0.9 * (kk + (xanh ? 0.6 : 0)) / (xanh ? 4 : 7)) * (g >= 0 ? 1 - (g + 0.5) / 5 : 1);
    return { ...a, dx, dy, nx, ny, duc, dam: xanh ? sat((kk - 2) / 3) : sat((kk - 3) / 8) };
  }).filter(Boolean) as Array<ManhDoi & { dx: number; dy: number; nx: number; ny: number; duc: number; dam: number }>;
  return (
    <>
      {bgUrl ? <><LocDoi id={`${id}-vang`} vang /><LocDoi id={`${id}-xanh`} vang={false} /></> : null}
      {ban.map((a, i) => (a.nx > 0.2 || a.ny > 0.2 ? <BoNhoe key={`b${i}`} id={`${id}-${i}`} nx={a.nx} ny={a.ny} /> : null))}
      {ban.map((a, i) => {
        const chung = { dx: a.dx, dy: a.dy, blurId: a.nx > 0.2 || a.ny > 0.2 ? `${id}-${i}` : undefined };
        if (!a.nhat || a.dam >= 1) return <Manh key={a.key} m={a.m} duc={a.duc} {...chung} />;
        // mới vào còn ngả vàng nhạt/mint, rõ dần mới thành màu theo nền
        return <React.Fragment key={a.key}><Manh m={{ ...a.m, bg: undefined, color: a.nhat }} duc={a.duc} {...chung} /><Manh m={a.m} duc={a.duc * a.dam} {...chung} /></React.Fragment>;
      })}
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
/** 071 đo lại 27/12 (goc-lac-31-89.json, dải từng khung): «land» vào ở thế nghiêng xuống phải, đu ngược về thế nghiêng lên phải -4 độ trong 11 khung, vừa đu vừa trôi 40 px. */
const DU_GOC = [2.4, 2.2, 1.8, 1, -0.1, -0.9, -1.5, -2.2, -2.8, -3.1, -3.5, -4]; const DU_X = [-40, -40, -40, -39, -37, -33, -26, -20, -13, -7, -2, 0];
const duDua = (v: Vao): Vao => ({ ...v, tuDo: (k) => { const s = v.tuDo!(k); return { ...s, xoay: tra(DU_GOC, k), x: (s.x ?? 0) + tra(DU_X, k) }; } });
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
        ? vaoNhay(i === 0 ? "trai" : "phai", i === 0 ? 190 : 45, nhay)
        : vaoNhay("duoi", 110, nhay);
      const cac = d.map((c) => {
        const n = manhDong([c], vai, co, serif && c.loai === "khoa" ? duDua(vao) : vao, c.loai === "khoa" ? "dao" : "trang", c.loai === "khoa" ? 9 : 3);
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
  nhip: (_i, m) => (m.vai.startsWith(KDB_SERIF9) ? (m.hang === 0 ? 0 : 1) : m.hang * 4),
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
