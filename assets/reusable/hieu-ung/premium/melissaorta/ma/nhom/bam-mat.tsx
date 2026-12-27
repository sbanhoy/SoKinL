// bam-mat.tsx: đồ nghề cho lượt chấm 27/12 của anh Long (cảnh 40, 41, 51). Tệp mới, chỉ thêm, không kiểu nào khác đụng tới.
import React, { useId } from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { useFontSan } from "../phong";
import { type Bang, theoBang } from "./chuyen-dong-goc";

const DAY: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: 1080, height: 1920 };
/** Chữ ăn sáng tối và vân của mặt nằm dưới, nhìn như dán lên mặt đó. `mat` = chính lớp nền, `chu` = chính lớp chữ, vẽ lại lần hai;
 *  `sang` nâng nền sao cho chỗ sáng nhất gần trắng, nhờ vậy chữ chỉ tối đi ở chỗ mặt tối. KHÔNG dùng cho chữ đảo màu. */
export const AnMat: React.FC<{ mat: React.ReactNode; chu: React.ReactNode; sang?: number; tuongPhan?: number; dam?: number }> = ({ mat, chu, sang = 1.4, tuongPhan = 1, dam = 1 }) => (
  <>
    {chu}
    <div style={{ ...DAY, mixBlendMode: "multiply", isolation: "isolate", overflow: "hidden", opacity: dam }}>
      <div style={{ ...DAY, filter: `grayscale(1) contrast(${tuongPhan}) brightness(${sang})` }}>{mat}</div>
      <div style={{ ...DAY, background: "#fff", mixBlendMode: "screen", isolation: "isolate" }}><div style={{ ...DAY, filter: "brightness(0)" }}>{chu}</div></div>
    </div>
  </>
);

/** 066: người viền sáng lên (6 khung), cháy trắng cùng cả phòng, rồi phòng hiện lại không còn ai, chỗ người đứng còn gợn. Đặt sau cùng, ngay trên lớp chữ.
 *  `sach` = ảnh nền đã xoá người. Khung tính từ `luc` = khung cháy trắng. */
const VIEN: Bang = [[-7, 0], [-4, 0.7], [-1, 1], [1, 1]];
const NGUOI: Bang = [[-7, 1], [-1, 0.72], [1, 0.6], [3, 0.35], [5, 0]];
const CHAY: Bang = [[0, 0], [1, 0.3], [2, 0.42], [3, 0.5], [5, 0.54], [7, 0.48], [10, 0.34], [13, 0.2], [16, 0.05]];
const GON: Bang = [[4, 90], [9, 46], [14, 14], [16, 0]];
export const nguoiConDo = (k: number) => k < -7;
export const NenSauTan: React.FC<{ sach: string; luc: number; /** vùng người từng đứng: tâm x, y và nửa rộng, nửa cao */ vung: readonly [number, number, number, number] }> = ({ sach, luc, vung: [x, y, a, b] }) => {
  const id = "gon" + useId().replace(/[^a-zA-Z0-9]/g, ""); const k = useCurrentFrame() - luc; const g = theoBang(GON, k);
  if (k < -7) return null;
  const mat = `radial-gradient(ellipse ${a}px ${b}px at ${x}px ${y}px,#000 60%,transparent)`;
  return <><Img src={staticFile(sach)} style={DAY} />{k >= 4 && g > 0.5 ? <><svg width="0" height="0" style={{ position: "absolute" }}><filter id={id}><feTurbulence type="fractalNoise" baseFrequency="0.006 0.011" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale={g} xChannelSelector="R" yChannelSelector="G" /></filter></svg>
    <div style={{ ...DAY, maskImage: mat, WebkitMaskImage: mat }}><Img src={staticFile(sach)} style={{ ...DAY, filter: `url(#${id})` }} /></div></> : null}</>;
};
export const NguoiTan: React.FC<{ nguoi: string; luc: number }> = ({ nguoi, luc }) => {
  const k = useCurrentFrame() - luc; const v = theoBang(VIEN, k); const d = theoBang(NGUOI, k); const c = Math.round(255 * theoBang(CHAY, k));
  const quang = v > 0.01 ? `contrast(${1 - 0.5 * v}) brightness(${1 + 0.75 * v}) drop-shadow(0 0 ${3 * v}px #fff) drop-shadow(0 0 ${5 * v}px #fff) drop-shadow(0 0 ${20 * v}px rgba(190,230,255,${0.95 * v}))` : undefined;
  return <>{d > 0 ? <Img src={staticFile(nguoi)} style={{ ...DAY, opacity: d, filter: quang }} /> : null}{c > 0 ? <div style={{ ...DAY, left: -200, width: 1480, background: `rgb(${c},${c},${c})`, mixBlendMode: "color-dodge" }} /> : null}</>;
};

/** 029: chữ nhỏ trước ngực dưới biển neon. `doan` theo khung của cảnh: hiện [tu, den), dời dọc theo bảng, tắt đúng các khung `tat` (chớp). */
export type DoanNho = { s: string; tu: number; den: number; troi?: Bang; mo?: Bang; tat?: readonly number[]; x?: number };
const TROI_TU: Bang = [[0, 216], [1, 114], [2, 77], [3, 54], [4, 40], [5, 28], [6, 20], [7, 11], [8, 6], [11, 0]];
const nho = (co: number, net: number): React.CSSProperties => ({ position: "absolute", top: 0, whiteSpace: "pre", fontFamily: "MoInterTight", fontStyle: "italic", fontWeight: net, fontSize: co, lineHeight: 1.3, letterSpacing: "-0.045em", color: "#fff", textShadow: "2px 4px 7px rgba(0,0,0,.6), 0 0 22px rgba(0,0,0,.6)" });
export const ChuTruocNgu: React.FC<{ doan: DoanNho[]; x: number; y: number; co: number }> = ({ doan, x, y, co }) => {
  const f = useCurrentFrame(); if (!useFontSan()) return null;
  return <>{doan.map((d) => (f < d.tu || f >= d.den || d.tat?.includes(f) ? null : <div key={d.s + d.tu} style={{ ...nho(co, 740), left: x, top: y + (d.troi ? theoBang(d.troi, f - d.tu) : 0), transform: "translateX(-50%)", opacity: d.mo ? theoBang(d.mo, f - d.tu) : 1 }}>{d.s}</div>))}</>;
};
/** 029 đoạn cuối: «Contact me» trồi từng từ, rồi «Today» chữ viết vàng trồi lên và sáng dần. x, y = tâm ngang và chân dòng trên. */
const VANG: Bang = [[0, 245], [1, 176], [2, 128], [3, 85], [4, 57], [5, 37], [6, 23], [7, 9], [10, 0]];
export const KyVang: React.FC<{ tren: string; ky: string; x: number; y: number; coTren: number; coKy: number; bd: number; /** khung chữ viết vào, tính từ bd */ tre?: number }> = ({ tren, ky, x, y, coTren, coKy, bd, tre = 6 }) => {
  const k = useCurrentFrame() - bd; if (!useFontSan() || k < 0) return null;
  const g = k - tre; const s = theoBang([[1, 0], [5, 0.55], [9, 1]], g);
  return <>
    {g >= 0 ? <div style={{ position: "absolute", left: x, top: y - 0.42 * coKy + theoBang(VANG, g), transform: "translateX(-50%)", whiteSpace: "pre", fontFamily: "MoGreatVibes", fontSize: coKy, lineHeight: 1.6, padding: "0 .3em", color: "transparent", WebkitTextStroke: "2.5px transparent",
      backgroundImage: "linear-gradient(96deg,#E9A20C 12%,#FFC81E 26%,#B87408 42%,#A56404 52%,#FFE000 66%,#FFF600 88%)", WebkitBackgroundClip: "text", backgroundClip: "text", filter: `drop-shadow(0 2px 3px rgba(60,25,0,.6)) drop-shadow(0 0 ${6 + 6 * s}px rgba(255,214,0,${0.35 + 0.4 * s})) drop-shadow(0 0 ${26 * s}px rgba(255,190,0,${0.6 * s}))` }}>{ky}</div> : null}
    <div style={{ position: "absolute", left: x, top: y - 0.95 * coTren, transform: "translateX(-50%)", display: "flex", gap: `${0.2 * coTren}px` }}>{tren.split(" ").map((w, i) => { const q = k - 2 * i; return <span key={i} style={{ ...nho(coTren, 560), position: "relative", opacity: q < 0 ? 0 : theoBang([[0, 0.6], [2, 0.85], [4, 1]], q), transform: `translateY(${theoBang(TROI_TU, Math.max(0, q))}px)` }}>{w}</span>; })}</div>
  </>;
};
