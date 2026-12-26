// LoeTrang.tsx: loé trắng phủ nền (sau người) lúc đổi cụm chữ, tắt trong 5 khung (006). Tối đa một lần mỗi 2-3 giây; không dùng cho video minimal.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

const SANG = [0.96, 0.82, 0.55, 0.3, 0.14, 0.05];
export const LoeTrang: React.FC<{ bd: number }> = ({ bd }) => {
  const { fps } = useVideoConfig();
  const k = ((useCurrentFrame() - bd) * 30) / fps;
  const d = k < 0 ? 0 : SANG[Math.floor(k)] ?? 0;
  return d ? <AbsoluteFill style={{ backgroundColor: "#fff", opacity: d }} /> : null;
};
