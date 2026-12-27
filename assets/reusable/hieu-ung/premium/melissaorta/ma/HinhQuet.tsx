// HinhQuet.tsx: hình người kẻ sọc như màn hình, đứng sau đầu, hai bong bóng ý kiến hai bên (034, trước «While being / Uncomfortable»).
// Hiện và tan bằng ô vuông 90 px, quét từ trái sang phải: vào 6 khung, tan 7 khung. Đặt SAU nền, TRƯỚC lớp người đã tách.
//   <HinhQuet x={128} y={262} rong={817} bd={8} kt={41} />   x, y = góc trái trên; tâm đầu ở 47,7% bề ngang
import React, { useId } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

type Dau = "dung" | "sai" | "khong";
export type HinhQuetProps = { x: number; y: number; rong: number; bd: number; /** khung bắt đầu tan */ kt?: number; /** màu sáng, màu sọc xen, màu quầng */ mau?: readonly [string, string, string]; /** ký hiệu trong bong bóng; "khong" = bỏ bong bóng */ trai?: Dau; phai?: Dau };

const [R, C, O] = [860, 430, 90]; // khung vẽ và cạnh ô, đo ở clip gốc 1080 px
const SOC = 14.5;
const VAO = 7; const TAN = 7;
const ngau = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Độ hiện của ô (i, j) khi vệt quét đi được u (0 tới 1); ô ở mép vệt chỉ hiện một phần. */
const hienO = (i: number, j: number, u: number) => {
  const cho = 0.36 * (i / (R / O)) + 0.12 * (j / (C / O)) + 0.46 * ngau(i, j);
  const v = (u * 1.12 - cho) / 0.16;
  return v <= 0 ? 0 : v >= 1 ? 1 : v < 0.5 ? 0.3 : 0.65;
};
/** Ô đang dở dang thì sáng tối thất thường từng khung. */
const chapChon = (d: number, i: number, j: number, f: number) => (d <= 0 || d >= 1 ? d : ngau(i + 7 * f, j + 3 * f) < 0.4 ? 0.12 : d);
const BONG_TRAI = "M66 38 L214 23 Q242 22 248 50 L261 158 Q262 186 236 192 L190 199 L222 252 Q168 243 132 208 L82 214 Q54 214 49 186 L38 76 Q38 44 66 38 Z";
const DAU: Record<Exclude<Dau, "khong">, string> = { dung: "M119 113 L140 139 L186 95", sai: "M127 93 L178 144 M178 93 L127 144" };
const BongBong: React.FC<{ dau: Dau; lat?: boolean }> = ({ dau, lat }) => (dau === "khong" ? null : (
  <g transform={lat ? "translate(810 0) scale(-1 1)" : undefined}><path d={BONG_TRAI} fill="none" strokeWidth={14} strokeLinejoin="round" /><path d={DAU[dau]} fill="none" strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" /></g>
));

export const HinhQuet: React.FC<HinhQuetProps> = ({ x, y, rong, bd, kt, mau = ["#FFF200", "#FFC21A", "#FFB800"], trai = "dung", phai = "sai" }) => {
  const { fps } = useVideoConfig();
  const khung = useCurrentFrame();
  const id = "hq" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const k = ((khung - bd) * 30) / fps;
  const g = kt === undefined ? -1 : ((khung - kt) * 30) / fps;
  if (k < 0 || g >= TAN) return null;
  const vao = Math.min(1, (k + 1) / VAO); const tan = g < 0 ? 0 : (g + 1) / TAN;
  const o = Array.from({ length: Math.ceil(R / O) * Math.ceil(C / O) }, (_, n) => { const i = n % Math.ceil(R / O); const j = Math.floor(n / Math.ceil(R / O)); return { i, j, d: chapChon(hienO(i, j, vao) * (1 - hienO(i, j, tan)), i, j, khung) }; });
  return (
    <svg viewBox={`0 0 ${R} ${C}`} style={{ position: "absolute", left: x, top: y, width: rong, height: (rong * C) / R, overflow: "visible" }}>
      <defs>
        <pattern id={`${id}s`} width={20} height={SOC} patternUnits="userSpaceOnUse"><rect width={20} height={SOC} fill={mau[1]} /><rect width={20} height={SOC * 0.6} fill={mau[0]} /></pattern>
        <filter id={`${id}q`} x="-15%" y="-20%" width="130%" height="140%"><feGaussianBlur stdDeviation={11} /></filter>
        <mask id={`${id}o`} maskUnits="userSpaceOnUse" x={-O} y={-O} width={R + 2 * O} height={C + 2 * O}>
          {o.map(({ i, j, d }) => (d ? <rect key={`${i}-${j}`} x={i === 0 ? -O : i * O} y={j === 0 ? -O : j * O} width={i === 0 ? 2 * O : O + (i === Math.ceil(R / O) - 1 ? O : 0)} height={j === 0 ? 2 * O : O} fill="#fff" opacity={d} /> : null))}
        </mask>
        <g id={`${id}h`}>
          <path stroke="none" d="M410 24 C462 24 498 48 499 102 C511 118 511 142 503 166 C496 204 478 216 468 250 Q462 288 432 291 L388 291 Q360 288 354 250 C344 216 326 204 317 166 C309 142 309 118 321 102 C322 48 358 24 410 24 Z" />
          <path stroke="none" d="M325 292 L495 292 Q520 316 572 326 Q617 336 617 372 L617 408 L201 408 L201 372 Q201 344 236 332 Q300 316 325 292 Z" />
          <BongBong dau={trai} /><BongBong dau={phai} lat />
        </g>
      </defs>
      <g mask={`url(#${id}o)`}>
        <use href={`#${id}h`} fill={mau[2]} stroke={mau[2]} opacity={0.6} filter={`url(#${id}q)`} />
        <use href={`#${id}h`} fill={`url(#${id}s)`} stroke={`url(#${id}s)`} />
      </g>
    </svg>
  );
};
