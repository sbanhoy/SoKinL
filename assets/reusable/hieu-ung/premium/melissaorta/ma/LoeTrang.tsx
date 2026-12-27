// LoeTrang.tsx: cú loé lúc đổi cụm chữ (006): nền cháy sáng và nhoè chứ không phủ trắng phẳng, vẫn thấy hình nhà; người cũng sáng và nhoè nhẹ hơn.
// Tối đa một lần mỗi 2-3 giây; không dùng cho video minimal. <LoeTrang> đặt SAU nền và chữ, TRƯỚC người; <LoeNguoi> bọc lớp người.
// Lúc đang loé, bộ lọc nền tạo lớp riêng: đừng để từ đảo màu chạy đúng các khung đó.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

/** Từng khung kể từ đỉnh loé: [độ sáng nền, nhoè nền px, độ sáng người, nhoè người px]. */
const LOE = [[2.45, 13, 1.9, 6], [2.05, 6, 1.6, 2.5], [1.9, 2.5, 1.4, 1], [1.8, 1, 1.28, 0], [1.66, 0, 1.2, 0], [1.56, 0, 1.15, 0], [1.5, 0, 1.12, 0], [1.45, 0, 1.1, 0], [1.38, 0, 1.08, 0], [1.3, 0, 1.06, 0], [1.2, 0, 1.04, 0], [1.1, 0, 1.02, 0]] as const; // đo độ sáng tường khung 43-54 của bản gốc
const useLoe = (bd: number) => {
  const { fps } = useVideoConfig();
  const k = ((useCurrentFrame() - bd) * 30) / fps;
  return k < 0 ? undefined : LOE[Math.floor(k)];
};
const loc = (sang: number, nhoe: number) => `brightness(${sang})${nhoe ? ` blur(${nhoe}px)` : ""}`;

export const LoeTrang: React.FC<{ bd: number }> = ({ bd }) => {
  const l = useLoe(bd);
  return l ? <AbsoluteFill style={{ backdropFilter: loc(l[0], l[1]) }} /> : null;
};
/** Như <LoeTrang> nhưng BỌC nền và chữ: dùng khi khung hình đang xoay, vì backdrop-filter lúc ấy soi gương mép và sinh bóng chữ giả. Không bọc từ đảo màu. */
export const LoeSau: React.FC<{ bd: number; children: React.ReactNode }> = ({ bd, children }) => {
  const l = useLoe(bd);
  return <AbsoluteFill style={l ? { filter: loc(l[0], l[1]) } : undefined}>{children}</AbsoluteFill>;
};
export const LoeNguoi: React.FC<{ bd: number; children: React.ReactNode }> = ({ bd, children }) => {
  const l = useLoe(bd);
  return <AbsoluteFill style={l ? { filter: loc(l[2], l[3]) } : undefined}>{children}</AbsoluteFill>;
};
