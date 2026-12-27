// dong-rieng-b.tsx: bốn kiểu chuyển động riêng (component) học từ @melissaortarealtor, nhóm dong-rieng-b.
// Số đo gốc: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md; ảnh gốc: work/2026-12-24-chu-melissaorta/day/<mốc>/.
// Ghi chú đọc ảnh trước khi viết: work/2026-12-24-chu-melissaorta/ma-89/soi/dong-rieng-b/ghi-chu.md.
//   numeral-with-drawn-arrow (091, «82 / State Road» → «and priced»): tên đường grotesk 600 cao hoa ~80 px, rộng ~480;
//     số «82» serif nghiêng (Bodoni) cao ~155 (che ~45), rộng ~185, nằm sau, trồi 43 px/10 khung lệch +267 ms; mũi tên
//     cọ mọc từ đỉnh số 2, vẽ 10 khung từ +367 ms, nét thon 0→10 px, đầu nhọn hai ngạnh ~50 px; đổi cứng chữ ở +1033 ms,
//     mũi tên ở lại ~700 ms rồi mờ 7 khung; tên đường có bóng mềm 0 4 12 0.5.
//   wavy-whisper-tail (022, «Shhhhhhh...»): Poppins SemiBold 600, trắng (252,248,249), tách ký tự, cỡ giảm dần
//     S ~145 → h sau ~137 → ~70 → chấm 14 px, rộng ~693, chân dốc lên 11-12°, xoay xen kẽ 9-27° ngược chiều kim đồng hồ,
//     bóng 4 4 8 0.30; vào mờ 18 khung, scaleX 0.85→1 gốc phải; giữ: sóng chạy, trái phình/tiến, giãn ~6%/s; ra mờ 11 khung.
//   type-holds-through-cut-video-fill (021, «both / sides»): hai dòng Helvetica Bold 700, x-height 142/170,
//     rộng 450/645, chân cách 178 (0.55), khe 6 px, dòng trên đè dòng dưới, bóng 0 5 8 0.35; dòng dưới background-clip
//     text với phim chạy ngang ~410 px/s; vào nháy 1,1,0,1,0,1 tới +333 ms; giữ tuyệt đối qua cắt; ra nháy đổi phiên 7 khung.
//   search-bar-list (013, «PATROCINADORES / VOLUNTARIOS / DONACIONES»): 3 thanh 523x89 bo 36, đen 0.25, khe 33;
//     chữ Inter 500 32 px hoa 23, lề trái 100; vòng tròn tối 58, kính lúp 28 nét 4, nút 71 bo 22 #1E1E1E cách phải 10,
//     mũi tên 24 nét 2; thanh trồi 38 px/18 khung + mờ 5; nút +6 khung scale 0→1/12; chữ lộ mặt nạ mềm 140 px/14 khung
//     trễ 7; kính lúp vẽ cán rồi vòng 12 khung trễ 9; giữa thanh 1000 rồi 500 ms theo lời; ra loé sáng đỏ hồng 4 khung.
import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { HopChu } from "../ChuMo";
import { khoaHang } from "../khoa";
import { type TenVai, VAI, type Vai, doChu, kheTu, useFontSan } from "../phong";

const sat = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const themVai = (ten: string, v: Vai) => { (VAI as Record<string, Vai>)[ten] = v; return ten as TenVai; };
const DRB_GROT6 = themVai("drbGrot6", { ho: "MoInterTight", net: 600, gian: -0.035 });
const DRB_BODONI = themVai("drbBodoni", { ho: "MoBodoni", net: 600, nghieng: true, gian: -0.01 });
const DRB_POP7 = themVai("drbPop7", { ho: "MoPoppins", net: 700, gian: -0.03 });
const DRB_INTER7 = themVai("drbInter7", { ho: "MoInter", net: 700, gian: -0.045 });
const DRB_INTER5 = themVai("drbInter5", { ho: "MoInter", net: 500, gian: -0.01 });

type Moc = { trai: number; phai: number; rong: number; tren: number; duoi: number; len: number; xuong: number; cot: ReturnType<typeof doChu>["cot"] };
/** Mực thật của một chữ: bề ngang mực, mép trái/phải so với gốc bút, cao/sâu nhất so với chân chữ. */
const mocChu = (s: string, vai: TenVai, co: number, xoay = 0): Moc => {
  const d = doChu(s, vai, co, xoay);
  let tren = 0; let duoi = 0;
  for (const t of d.cot.tren) if (t > tren) tren = t;
  for (const u of d.cot.duoi) if (u > duoi) duoi = u;
  const phai = d.cot.x0 + d.cot.tren.length;
  return { trai: d.cot.x0, phai, rong: phai - d.cot.x0, tren, duoi, len: d.len, xuong: d.xuong, cot: d.cot };
};

/** Một cụm chữ đặt theo gốc bút x và chân chữ bas; xoay quanh gốc bút (chân chữ). */
const Chu: React.FC<{ s: string; vai: TenVai; co: number; x: number; bas: number; mau?: string; bong?: string; xoay?: number; duc?: number; span?: React.CSSProperties }> = ({ s, vai, co, x, bas, mau = "#FFFFFF", bong, xoay = 0, duc = 1, span }) => {
  const v: Vai = VAI[vai];
  const d = doChu(s, vai, co);
  const chan = (2 * co - (d.len + d.xuong)) / 2 + d.len;
  return (
    <div style={{ position: "absolute", left: x, top: bas - chan, height: 2 * co, lineHeight: 2, opacity: sat(duc), transform: xoay ? `rotate(${xoay.toFixed(3)}deg)` : undefined, transformOrigin: `0px ${chan.toFixed(1)}px`, fontFamily: v.ho, fontWeight: v.net, fontStyle: v.nghieng ? "italic" : "normal", fontSize: co, letterSpacing: `${v.gian}em`, wordSpacing: `${kheTu(s, v)}em`, whiteSpace: "pre", color: mau, textShadow: bong }}>
      <span style={{ display: "inline-block", ...span }}>{s}</span>
    </div>
  );
};

// ───────── 1. numeral-with-drawn-arrow (091 «82 / State Road» → «and priced») ─────────
export type SoMuiTenProps = {
  /** tên đường / dòng trước, ví dụ «State Road» */ ten: string;
  /** số serif nghiêng nằm sau, ví dụ «82» */ so: string;
  /** dòng thay thế khi đổi cứng (lúc +1033 ms); bỏ trống thì giữ nguyên tên */ sau?: string;
  hop: HopChu; bd: number; kt?: number;
  /** toạ độ đầu mũi tên trên khung 1080x1920; bỏ trống thì tự tính từ số */ mui?: { x: number; y: number };
  mau?: string;
};
/** Mũi tên cọ: thân thon (đuôi 0 → giữa 10 px → ngọn nhọn), đầu nhọn hai ngạnh xoay theo tiếp tuyến. */
const NetMui: React.FC<{ x0: number; y0: number; x1: number; y1: number; p: number; sc: number; duc: number }> = ({ x0, y0, x1, y1, p, sc, duc }) => {
  if (p <= 0 || duc <= 0) return null;
  const dx = x1 - x0; const dy = y1 - y0;
  const c1x = x0 - 0.30 * dx; const c1y = y0 + 0.35 * dy;
  const c2x = x0 + 0.10 * dx; const c2y = y0 + 0.80 * dy;
  const P = (t: number): [number, number] => { const u = 1 - t; return [u * u * u * x0 + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x1, u * u * u * y0 + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y1]; };
  const T = (t: number): [number, number] => { const u = 1 - t; return [3 * u * u * (c1x - x0) + 6 * u * t * (c2x - c1x) + 3 * t * t * (x1 - c2x), 3 * u * u * (c1y - y0) + 6 * u * t * (c2y - c1y) + 3 * t * t * (y1 - c2y)]; };
  const N = 26; const L: number[] = []; const R: number[] = []; const D2: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * p; const [px, py] = P(t); const [tx, ty] = T(t);
    const mag = Math.hypot(tx, ty) || 1; const nx = -ty / mag; const ny = tx / mag;
    const w = t < 0.42 ? 6.4 * sc * (t / 0.42) : 6.4 * sc * (1 - 0.62 * ((t - 0.42) / 0.58));
    L.push(px + nx * w, py + ny * w); R.push(px - nx * w, py - ny * w);
    if (i % 4 === 0) D2.push(px + nx * 8 * sc, py + ny * 8 * sc);
  }
  let d = `M ${L[0].toFixed(2)} ${L[1].toFixed(2)}`;
  for (let i = 2; i < L.length; i += 2) d += ` L ${L[i].toFixed(2)} ${L[i + 1].toFixed(2)}`;
  for (let i = R.length - 2; i >= 0; i -= 2) d += ` L ${R[i].toFixed(2)} ${R[i + 1].toFixed(2)}`;
  d += " Z";
  let d2 = `M ${D2[0].toFixed(2)} ${D2[1].toFixed(2)}`;
  for (let i = 2; i < D2.length; i += 2) d2 += ` L ${D2[i].toFixed(2)} ${D2[i + 1].toFixed(2)}`;
  const [ex, ey] = P(p); const [tx, ty] = T(p); const mag = Math.hypot(tx, ty) || 1;
  const ang = Math.atan2(-ty / mag, -tx / mag);
  const barbLen = 52 * sc;
  const barbs = [ang + 0.55, ang - 0.55].map((a) => [ex + Math.cos(a) * barbLen, ey + Math.sin(a) * barbLen]);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: sat(duc), pointerEvents: "none" }}>
      <path d={d2} fill="none" stroke="rgba(255,255,255,.34)" strokeWidth={2.2 * sc} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="#FFFFFF" />
      {barbs.map(([bx, by], i) => <line key={i} x1={ex} y1={ey} x2={bx} y2={by} stroke="#FFFFFF" strokeWidth={Math.max(2, 5.6 * sc)} strokeLinecap="round" />)}
    </svg>
  );
};
export const SoMuiTen: React.FC<SoMuiTenProps> = ({ ten, so, sau, hop, bd, kt, mui, mau = "#FFFFFF" }) => {
  const khung = useCurrentFrame();
  const { fps } = useVideoConfig();
  const san = useFontSan();
  const k = ((khung - bd) * 30) / fps;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  const x = useMemo(() => {
    if (!san) return null;
    const t0 = ten.trim(); const s0 = so.trim(); const tS = sau?.trim();
    if (!t0 || !s0) throw new Error("SoMuiTen: thiếu ten hoặc so; ví dụ ten=\"State Road\" so=\"82\"");
    const coT = 112; const coS = 215;
    const mt = mocChu(t0, DRB_GROT6, coT);
    const ms = mocChu(s0, DRB_BODONI, coS);
    const mtS = tS ? mocChu(tS, DRB_GROT6, coT) : null;
    const W = Math.max(mt.rong, ms.rong, mtS?.rong ?? 0);
    const penT = -(mt.trai + mt.phai) / 2;
    const penSau = mtS ? -(mtS.trai + mtS.phai) / 2 : 0;
    const penS = 0.03 * W - (ms.trai + ms.phai) / 2;
    const capT = mt.tren;
    const basS = -0.47 * capT;
    const arrowSX = penS + ms.trai + ms.rong * 0.72;
    const arrowSY = basS - ms.tren * 0.92;
    const arrowEX = arrowSX + 0.95 * capT;
    const arrowEY = arrowSY - 2.30 * capT;
    const minX = Math.min(-mt.rong / 2, -ms.rong / 2, mtS ? -mtS.rong / 2 : Infinity, arrowEX - 0.55 * capT);
    const maxX = Math.max(mt.rong / 2, ms.rong / 2, mtS ? mtS.rong / 2 : -Infinity, arrowEX + 0.55 * capT);
    const minY = Math.min(basS - ms.tren, -mt.tren, arrowEY - 0.35 * capT);
    const maxY = Math.max(Math.max(mt.duoi, 0.12 * coT), basS + ms.duoi, mtS ? mtS.duoi : -Infinity);
    const Wd = maxX - minX; const Hd = maxY - minY;
    const sc = Math.min(hop.rong / Wd, hop.cao / Hd, 1.6);
    if (coT * sc < 24) throw new Error(`SoMuiTen: «${ten}» + «${so}» quá dài cho hộp ${hop.rong}x${hop.cao} (còn ${Math.round(sc * 100)}%); rút gọn hoặc nới hop`);
    const baseX = hop.x + (hop.rong - Wd * sc) / 2 - minX * sc;
    const baseY = hop.y + (hop.cao - Hd * sc) / 2 - minY * sc;
    return {
      sc, baseX, baseY, coT: coT * sc, coS: coS * sc,
      tX: baseX + penT * sc, tBas: baseY,
      sauX: baseX + penSau * sc,
      sX: baseX + penS * sc, sBas: baseY + basS * sc,
      arrowX0: baseX + arrowSX * sc, arrowY0: baseY + arrowSY * sc,
      arrowX1: mui ? mui.x : baseX + arrowEX * sc, arrowY1: mui ? mui.y : baseY + arrowEY * sc,
      daCoSau: !!mtS,
    };
  }, [san, ten, so, sau, hop.x, hop.y, hop.rong, hop.cao, mui]);
  if (!x || k < 0) return null;
  const SWAP = 31;
  const daSwap = x.daCoSau && k >= SWAP;
  const kn = k - 8;
  const showNum = !daSwap;
  const fadeChu = ktK === undefined ? 1 : sat(1 - Math.max(0, k - ktK) / 5);
  const pRise = sat(kn / 10);
  const yRise = 43 * x.sc * (1 - (1 - Math.pow(1 - pRise, 2)));
  const ducS = sat(kn / 2) * (x.daCoSau ? (showNum ? 1 : 0) : fadeChu);
  const pArrow = sat((k - 11) / 10);
  const arrowP = 1 - Math.pow(1 - pArrow, 2.2);
  const ducArrow = k < 11 ? 0 : sat(1 - Math.max(0, k - Math.min(37, ktK ?? 37)) / 8);
  return (
    <>
      {kn >= 0 && ducS > 0 ? <Chu s={so} vai={DRB_BODONI} co={x.coS} x={x.sX} bas={x.sBas + yRise} mau={mau} duc={ducS} /> : null}
      {fadeChu > 0 ? (
        daSwap
          ? <Chu s={sau!.trim()} vai={DRB_GROT6} co={x.coT} x={x.sauX} bas={x.tBas} mau={mau} bong={`0px ${(4 * x.sc).toFixed(2)}px ${(12 * x.sc).toFixed(2)}px rgba(0,0,0,0.5)`} duc={fadeChu} />
          : <Chu s={ten.trim()} vai={DRB_GROT6} co={x.coT} x={x.tX} bas={x.tBas} mau={mau} bong={`0px ${(4 * x.sc).toFixed(2)}px ${(12 * x.sc).toFixed(2)}px rgba(0,0,0,0.5)`} duc={fadeChu} />
      ) : null}
      {arrowP > 0 && ducArrow > 0 ? <NetMui x0={x.arrowX0} y0={x.arrowY0} x1={x.arrowX1} y1={x.arrowY1} p={arrowP} sc={x.sc} duc={ducArrow} /> : null}
    </>
  );
};

// ───────── 2. wavy-whisper-tail (022 «Shhhhhhh...») ─────────
const TACH = new Intl.Segmenter("vi", { granularity: "grapheme" });
export type DuoiGionProps = {
  /** câu bất kỳ, ký tự tách rời và nhỏ dần về phải, ví dụ «Suỵt...» */ cau: string;
  hop: HopChu; bd: number; kt?: number;
  mau?: string;
};
export const DuoiGion: React.FC<DuoiGionProps> = ({ cau, hop, bd, kt, mau = "#FCF8F9" }) => {
  const khung = useCurrentFrame();
  const { fps } = useVideoConfig();
  const san = useFontSan();
  const k = ((khung - bd) * 30) / fps;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  const x = useMemo(() => {
    if (!san) return null;
    const s = cau.trim();
    if (!s) throw new Error("DuoiGion: cau rỗng; truyền câu như \"Suỵt...\"");
    const seg = [...TACH.segment(s)].map((o) => o.segment);
    const coD = 190; const coCuoi = 82;
    const roi = [-15, -27, -9, -20, -24, -12, -22, -11];
    const phi = seg.filter((c) => !/^\s$/.test(c));
    const doc: number = Math.tan((11.5 * Math.PI) / 180);
    const ds: Array<{ c: string; co: number; x: number; y: number; rot: number; laDau: boolean }> = [];
    let pen = 0; let j = 0; let ri = 0;
    for (const c of seg) {
      if (/^\s$/.test(c)) { pen += 0.30 * coD; continue; }
      const laDau = /[.,!?…:;]/.test(c);
      const t = phi.length > 1 ? j / (phi.length - 1) : 0;
      const co = laDau ? coD * 0.45 : coD + (coCuoi - coD) * Math.pow(t, 0.85);
      const d = doChu(c, DRB_POP7, co);
      const rot = laDau ? -8 : roi[ri++ % roi.length];
      ds.push({ c, co, x: pen, y: -doc * pen, rot, laDau });
      pen += d.rong * 0.84;
      j++;
    }
    let minX = Infinity; let maxX = -Infinity; let minY = Infinity; let maxY = -Infinity;
    for (const g of ds) {
      const m = mocChu(g.c, DRB_POP7, g.co, g.rot);
      for (let i = 0; i < m.cot.tren.length; i++) {
        const px = g.x + m.cot.x0 + i;
        const t = m.cot.tren[i]; const u = m.cot.duoi[i];
        if (t !== -Infinity) { minX = Math.min(minX, px); minY = Math.min(minY, g.y - t); }
        if (u !== -Infinity) { maxX = Math.max(maxX, px + 1); maxY = Math.max(maxY, g.y + u); }
      }
    }
    const Wd = maxX - minX; const Hd = maxY - minY;
    const sc = Math.min(hop.rong / Wd, hop.cao / Hd, 1.6);
    const maxCo = Math.max(...ds.map((g) => g.co)) * sc;
    if (maxCo < 24) throw new Error(`DuoiGion: «${cau}» quá dài cho hộp ${hop.rong}x${hop.cao}; rút gọn câu hoặc nới hop`);
    const baseX = hop.x + (hop.rong - Wd * sc) / 2 - minX * sc;
    const baseY = hop.y + (hop.cao - Hd * sc) / 2 - minY * sc;
    const gs = ds.map((g) => ({ c: g.c, co: g.co * sc, x: baseX + g.x * sc, y: baseY + g.y * sc, rot: g.rot, laDau: g.laDau }));
    return { sc, gs, minX: baseX + minX * sc, maxX: baseX + maxX * sc, Wd: Wd * sc, baseX, baseY };
  }, [san, cau, hop.x, hop.y, hop.rong, hop.cao]);
  if (!x || k < 0) return null;
  const exitG = ktK === undefined ? -1 : k - ktK;
  if (exitG >= 11) return null;
  const ducExit = exitG < 0 ? 1 : sat(1 - exitG / 11);
  const trôi = exitG < 0 ? 0 : -12 * x.sc * sat(exitG / 11);
  const pEntry = sat(k / 18);
  const sxEntry = 0.85 + 0.15 * (1 - Math.pow(1 - pEntry, 2));
  const pDrift = sat((k - 4) / 28);
  const leftD = -0.18 * x.Wd * pDrift; const rightD = -0.065 * x.Wd * pDrift;
  const xR = x.maxX;
  return (
    <>
      {x.gs.map((g, i) => {
        const f = sat((g.x - x.minX) / Math.max(1, x.Wd));
        const dly = (1 - f) * 1.0;
        const pe = sat((k - dly) / 18);
        const ducE = pe * (2 - pe);
        const x1 = xR - (xR - g.x) * sxEntry;
        const x2 = x.minX + leftD + (x1 - x.minX) * (1 + (rightD - leftD) / Math.max(1, x.Wd)) + trôi;
        const rot = g.rot + 2.2 * Math.sin(k * 0.22 + i * 0.9) * (g.laDau ? 0.3 : 1);
        const co = g.co * (1 + 0.10 * pDrift * (1 - f));
        const y = g.y + 3 * x.sc * Math.sin(k * 0.18 + i * 0.7);
        return <Chu key={i} s={g.c} vai={DRB_POP7} co={co} x={x2} bas={y} mau={mau} bong={`${(4 * x.sc).toFixed(2)}px ${(4 * x.sc).toFixed(2)}px ${(8 * x.sc).toFixed(2)}px rgba(0,0,0,0.30)`} xoay={rot} duc={ducE * ducExit} />;
      })}
    </>
  );
};

// ───────── 3. type-holds-through-cut-video-fill (021 «both / sides») ─────────
const RUOT_SILK = "linear-gradient(105deg,#dff0f5 0%,#a3cbd8 10%,#83b0c4 20%,#6f9cb4 32%,#487590 48%,#ffffff 56%,#6f9cb4 66%,#83b0c4 78%,#a3cbd8 88%,#dff0f5 100%)";
export type HaiDongPhimProps = { /** dòng dưới bật sau mấy khung */ duoiTu?: number;
  /** đúng hai dòng ngăn bằng «|»: «dòng trắng trên|dòng ruột phim dưới», ví dụ «hai|phía» */ cau: string;
  hop: HopChu; bd: number; kt?: number;
  /** chuyển sắc/ảnh làm ruột dòng dưới; mặc định dải lụa xanh như gốc */ ruot?: string;
  /** tốc độ phim chạy ngang, px/giây (gốc ~410) */ tocDo?: number;
  /** lớp người đã tách, chèn lên trước chữ từ khung cắt */ nguoi?: React.ReactNode;
  /** khung cắt, tính từ bd */ cat?: number;
  mau?: string;
};
const nhayVao = (k: number) => { const n = Math.floor(k + 1e-6); return n === 1 || n === 3; };
export const HaiDongPhim: React.FC<HaiDongPhimProps> = ({ cau, hop, bd, kt, ruot = RUOT_SILK, tocDo = 410, nguoi, duoiTu = 6, cat, mau = "#FFFFFF" }) => {
  const khung = useCurrentFrame();
  const { fps } = useVideoConfig();
  const san = useFontSan();
  const k = ((khung - bd) * 30) / fps;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  const x = useMemo(() => {
    if (!san) return null;
    const dong = cau.split("|").map((s) => s.trim());
    if (dong.length !== 2 || !dong[0] || !dong[1]) throw new Error("HaiDongPhim: cau phải đúng 2 dòng «trên|dưới», ví dụ «hai|phía»");
    const [t0, t1] = dong;
    const coT = 240; const coB = 290;
    const mt = mocChu(t0, DRB_INTER7, coT);
    const mb = mocChu(t1, DRB_INTER7, coB);
    const g = khoaHang(mt.cot, mb.cot, 6, Math.round(coB * 0.03), { de: 60 });
    const gap = Math.max(0.55 * coB, Number.isFinite(g) ? g : 0);
    const W = Math.max(mt.rong, mb.rong);
    const minX = -W / 2; const maxX = W / 2;
    const minY = Math.min(-mt.tren, gap - mb.tren);
    const maxY = Math.max(Math.max(mt.duoi, 0), gap + mb.duoi);
    const Wd = maxX - minX; const Hd = maxY - minY;
    const sc = Math.min(hop.rong / Wd, hop.cao / Hd, 1.6);
    if (Math.min(coT, coB) * sc < 24) throw new Error(`HaiDongPhim: «${cau}» quá dài cho hộp ${hop.rong}x${hop.cao} (còn ${Math.round(sc * 100)}%); rút gọn hoặc nới hop`);
    const cx = hop.x + hop.rong / 2;
    const baseY = hop.y + (hop.cao - Hd * sc) / 2 - minY * sc;
    return {
      sc, coT: coT * sc, coB: coB * sc,
      penT: cx + (-(mt.trai + mt.phai) / 2) * sc,
      penB: cx + (-(mb.trai + mb.phai) / 2) * sc,
      basT: baseY, basB: baseY + gap * sc,
    };
  }, [san, cau, hop.x, hop.y, hop.rong, hop.cao]);
  if (!x || k < 0) return null;
  const gx = ktK === undefined ? -1 : k - ktK;
  if (gx >= 6) return null;
  // đo từng khung (v6): mỗi dòng vào nháy sáng, tắt, sáng, tắt rồi đứng, mỗi nhịp một khung
  const kd = k - duoiTu;
  const anDuoi = gx < 0 && (kd < 0 || nhayVao(kd - 1));
  // 021 đếm từng khung lúc ra: trắng, trắng, phim, trắng, trắng, phim, rồi mất cả hai
  const chiDuoi = gx >= 0 && Math.floor(gx) % 3 === 2;
  const chiTren = gx >= 0 && !chiDuoi;
  const dongTren = gx < 0 ? !nhayVao(k) : !chiDuoi;
  const dongDuoi = gx < 0 ? !anDuoi : !chiTren;
  const bong = `0px ${(5 * x.sc).toFixed(2)}px ${(8 * x.sc).toFixed(2)}px rgba(0,0,0,0.35)`;
  const viTri = -((k / 30) * tocDo + 60) * x.sc;
  return (
    <>
      {dongDuoi ? (
        <Chu s={cau.split("|")[1].trim()} vai={DRB_INTER7} co={x.coB} x={x.penB} bas={x.basB} mau="transparent"
          span={{ backgroundImage: ruot, backgroundSize: `${(520 * x.sc).toFixed(1)}px 100%`, backgroundRepeat: "repeat-x", backgroundPosition: `${viTri.toFixed(1)}px 0px`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `drop-shadow(0px ${(5 * x.sc).toFixed(2)}px ${(8 * x.sc).toFixed(2)}px rgba(0,0,0,0.35))` }} />
      ) : null}
      {dongTren ? <Chu s={cau.split("|")[0].trim()} vai={DRB_INTER7} co={x.coT} x={x.penT} bas={x.basT} mau={mau} bong={bong} /> : null}
      {nguoi && (cat === undefined || k >= cat) ? nguoi : null}
    </>
  );
};

// ───────── 4. search-bar-list (013 «PATROCINADORES / VOLUNTARIOS / DONACIONES») ─────────
const BAR_W = 523; const BAR_H = 89; const BAR_GAP = 33; const BAR_R = 36;
const BTN = 71; const BTN_R = 22; const BTN_RIGHT = 10; const PAD_L = 100; const TEXT_CO = 32;
export type ThanhTimKiemProps = {
  /** các mục ngăn bằng «|», mỗi mục một thanh, tối đa 4, ví dụ «NHÀ TÀI TRỢ|TÌNH NGUYỆN|ỦNG HỘ» */ cau: string;
  hop: HopChu; bd: number; kt?: number;
  /** khung bắt đầu từng thanh (30 hình/giây, tính từ bd); bỏ trống = [0, 30, 45, ...] theo nhịp gốc 1000/500 ms */ moc?: number[];
  mauChu?: string;
};
export const ThanhTimKiem: React.FC<ThanhTimKiemProps> = ({ cau, hop, bd, kt, moc, mauChu = "#F5FBFD" }) => {
  const khung = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const san = useFontSan();
  const k = ((khung - bd) * 30) / fps;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  const x = useMemo(() => {
    if (!san) return null;
    const muc = cau.split("|").map((s) => s.trim()).filter(Boolean);
    if (muc.length === 0) throw new Error("ThanhTimKiem: cau rỗng; truyền các mục ngăn bằng |, ví dụ \"NHÀ TÀI TRỢ|TÌNH NGUYỆN|ỦNG HỘ\"");
    if (muc.length > 4) throw new Error(`ThanhTimKiem: cau có ${muc.length} mục, tối đa 4 thanh; bớt mục hoặc chia cảnh`);
    const H = muc.length * BAR_H + (muc.length - 1) * BAR_GAP;
    const sc = Math.min(hop.rong / BAR_W, hop.cao / H, 1.6);
    if (TEXT_CO * sc < 20) throw new Error(`ThanhTimKiem: hộp ${hop.rong}x${hop.cao} làm chữ còn ${(TEXT_CO * sc).toFixed(0)} px (cần ≥ 20 px); nới hop`);
    const mocDung = moc ?? muc.map((_, i) => (i === 0 ? 0 : 30 + (i - 1) * 15));
    if (mocDung.length !== muc.length) throw new Error(`ThanhTimKiem: moc có ${mocDung.length} mốc mà có ${muc.length} mục; cho đủ hoặc bỏ moc`);
    const maxW = BAR_W - PAD_L - (BTN + BTN_RIGHT + 24);
    muc.forEach((s) => {
      const w = mocChu(s, DRB_INTER5, TEXT_CO).rong;
      if (w > maxW) throw new Error(`ThanhTimKiem: «${s}» rộng ${Math.round(w)} px, vượt ${maxW} px trong thanh ${BAR_W} px; viết ngắn hơn hoặc bớt chữ`);
    });
    return { muc, sc, moc: mocDung };
  }, [san, cau, hop.rong, hop.cao, moc]);
  if (!x || k < 0) return null;
  const gExit = ktK === undefined ? -1 : k - ktK;
  if (gExit >= 7) return null;
  const ducExit = gExit < 0 ? 1 : [1, 0.9, 0.55, 0.15][gExit] ?? 0;
  const loe = gExit < 0 ? 0 : [0.4, 0.85, 1, 1, 0.8, 0.45, 0.2][gExit] ?? 0;
  return (
    <>
      {x.muc.map((s, i) => {
        const t = k - x.moc[i];
        if (t < 0) return null;
        const sc = x.sc;
        const barY = hop.y + i * (BAR_H + BAR_GAP) * sc;
        const ducBar = sat(t / 5) * ducExit;
        if (ducBar <= 0) return null;
        const troi = 38 * sc * (1 - (1 - Math.pow(1 - sat(t / 18), 2)));
        const lt = t - 9; const pL = sat(lt / 12);
        const pCan = sat(pL / 0.42);
        const pVong = sat((pL - 0.28) / 0.72);
        const tt = t - 9; const pChu = sat(tt / 14);
        const wChu = mocChu(s, DRB_INTER5, TEXT_CO * sc).rong;
        const bt = t - 6; const scaleNut = bt < 0 ? 0 : 1 - Math.pow(1 - sat(bt / 12), 3);
        const x0 = hop.x; const wBar = BAR_W * sc; const hBar = BAR_H * sc;
        return (
          <div key={i} style={{ position: "absolute", left: x0, top: barY + troi, width: wBar, height: hBar, opacity: ducBar }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: BAR_R * sc, background: "rgba(34,42,48,0.30)" }} />
            <div style={{ position: "absolute", left: 19 * sc, top: (BAR_H / 2 - 29) * sc, width: 58 * sc, height: 58 * sc, borderRadius: "50%", background: "rgba(0,0,0,0.18)" }} />
            {lt >= 0 ? (
              <svg width={56 * sc} height={56 * sc} viewBox="0 0 56 56" style={{ position: "absolute", left: 20 * sc, top: (BAR_H / 2 - 28) * sc }}>
                <line x1="36" y1="34" x2="46" y2="44" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pCan} />
                <circle cx="27" cy="25" r="12" fill="none" stroke="#FFFFFF" strokeWidth="4" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pVong} transform="rotate(-90 27 25)" />
              </svg>
            ) : null}
            <div style={{ position: "absolute", left: PAD_L * sc, top: 0, height: hBar, display: "flex", alignItems: "center" }}>
              <span style={{ display: "inline-block", whiteSpace: "pre", fontFamily: VAI[DRB_INTER5].ho, fontWeight: VAI[DRB_INTER5].net, fontSize: TEXT_CO * sc, letterSpacing: `${VAI[DRB_INTER5].gian}em`, color: mauChu, WebkitMaskImage: `linear-gradient(90deg,#000 0px,#000 ${(pChu * wChu).toFixed(1)}px,transparent ${(Math.min(wChu + 1, pChu * wChu + 140 * sc)).toFixed(1)}px)`, maskImage: `linear-gradient(90deg,#000 0px,#000 ${(pChu * wChu).toFixed(1)}px,transparent ${(Math.min(wChu + 1, pChu * wChu + 140 * sc)).toFixed(1)}px)` }}>{s}</span>
            </div>
            {scaleNut > 0 ? (
              <div style={{ position: "absolute", left: (BAR_W - BTN_RIGHT - BTN) * sc, top: ((BAR_H - BTN) / 2) * sc, width: BTN * sc, height: BTN * sc, borderRadius: BTN_R * sc, background: "#1E1E1E", transform: `scale(${scaleNut.toFixed(4)})`, transformOrigin: "50% 50%" }}>
                <svg width="100%" height="100%" viewBox="0 0 71 71">
                  <line x1="20" y1="35.5" x2="51" y2="35.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
                  <polyline points="41,25.5 51,35.5 41,45.5" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            ) : null}
          </div>
        );
      })}
      {loe > 0 ? (
        <div style={{ position: "absolute", left: 0, top: 0, width, height, opacity: loe, pointerEvents: "none", backgroundImage: "radial-gradient(circle at 50% 27%, #ffffff 0%, #fff4f2 30%, #ffc9c4 55%, #ff9a94 85%)" }} />
      ) : null}
    </>
  );
};
