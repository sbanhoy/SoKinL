// BangMau.tsx: chữ đổi màu theo ĐỘ SÁNG của nền nằm dưới, tra theo bảng đo từ gốc (111). Một lớp duy nhất: backdrop-filter tra bảng, mặt nạ là chính nét chữ.
// Hơn cách chồng lớp mix-blend-mode ở hai chỗ: đang rõ dần hay mờ dần vẫn đúng màu; chữ đè lên chữ thì chữ trên vẫn lấy màu theo nền thật (chữ dưới bị khoét), không ra vết đen.
// Cùng luật với chữ đảo màu: từ đây tới nền không thẻ cha nào có opacity < 1, filter, mask, mix-blend-mode, isolation. Không dán được lên mặt phẳng (`dan`).
import React, { useId } from "react";
import { useVideoConfig } from "remotion";
import type { TrangThai } from "./dong";
import { VAI, type Vai, doChu, kheTu } from "./phong";
import type { Mieng } from "./xep";

/** Màu chữ [đỏ, lục, lam] khi nền có độ sáng 0, 15, 30, ... 255 (18 mức). */
export type Bang = readonly (readonly [number, number, number])[];
/** Bảng đo trên nền gốc đang bị phủ còn 0,68 độ sáng; lúc chữ bay vào, nền chưa tối mà chữ vẫn mang màu ấy, nên luôn quy nền về mức này rồi mới tra. */
const TOI_GOC = 0.68;
export type ManhBang = { m: Mieng; s: TrangThai; x: number; y: number };

/** Nét chữ của một mảnh trong mặt nạ: trắng = hiện, đen = khoét. */
const Net: React.FC<ManhBang & { mau: string; duc: number; id: string }> = ({ m, s, x, y, mau, duc, id }) => {
  const v: Vai = VAI[m.vai];
  const giua = doChu(m.s, m.vai, m.co).rong / 2;
  const xoay = s.xoay || s.co !== 1 || s.tiLe !== 1 ? `translate(${giua} 0) rotate(${s.xoay}) scale(${s.co * s.tiLe}) translate(${-giua} 0)` : "";
  const nhoe = s.nhoeX > 0.15 || s.nhoeY > 0.15;
  return (
    <g filter={nhoe ? `url(#${id})` : undefined} opacity={duc}>
      {nhoe ? <filter id={id} filterUnits="userSpaceOnUse" x={x + s.x - 90} y={y + s.y - 1.6 * m.co} width={2 * giua + 180} height={2.4 * m.co} colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={`${s.nhoeX.toFixed(2)} ${s.nhoeY.toFixed(2)}`} /></filter> : null}
      <text transform={`translate(${(x + s.x).toFixed(2)} ${(y + s.y).toFixed(2)}) ${xoay}${m.xoay ? ` rotate(${m.xoay})` : ""}${v.ep ? ` scale(${v.ep} 1)` : ""}`} fill={mau} style={{ whiteSpace: "pre", fontFamily: v.ho, fontWeight: v.net, fontStyle: v.nghieng ? "italic" : "normal", fontSize: m.co, letterSpacing: `${v.gian + (s.gian ?? 0)}em`, wordSpacing: `${kheTu(m.s, v)}em` }}>{m.s}</text>
    </g>
  );
};

export const VeBang: React.FC<ManhBang & { bang: Bang; duc: number; /** các mảnh nằm trên: khoét khỏi mảnh này */ tren: readonly ManhBang[]; /** nền đang bị phủ tối còn bao nhiêu phần sáng, 1 = không phủ */ nenCon: number }> = ({ bang, duc, tren, nenCon, ...p }) => {
  const id = "bm" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const { width, height } = useVideoConfig();
  const [r, g, b] = [0.3, 0.59, 0.11].map((x) => ((x * TOI_GOC) / nenCon).toFixed(4));
  const w = p.m.mauGoc ? (p.s.phaMau ?? 1) : 1;
  const cot = (c: number) => bang.map((x) => ((x[c] * w + (p.m.mauGoc?.[c] ?? 0) * (1 - w)) / 255).toFixed(4)).join(" ");
  return (
    <>
      <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0 }}>
        <filter id={`${id}f`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={`${r} ${g} ${b} 0 0 ${r} ${g} ${b} 0 0 ${r} ${g} ${b} 0 0 0 0 0 1 0`} />
          <feComponentTransfer><feFuncR type="table" tableValues={cot(0)} /><feFuncG type="table" tableValues={cot(1)} /><feFuncB type="table" tableValues={cot(2)} /></feComponentTransfer>
        </filter>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height} style={{ maskType: "luminance" }}>
          <Net {...p} mau="#fff" duc={p.s.duc * duc} id={`${id}n`} />
          {tren.map((t, i) => <Net key={i} {...t} mau="#000" duc={t.s.duc} id={`${id}t${i}`} />)}
        </mask>
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, width, height, backdropFilter: `url(#${id}f)`, mask: `url(#${id}m)` }} />
    </>
  );
};
