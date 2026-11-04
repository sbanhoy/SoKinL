import React from "react";
import { C } from "../theme";

export const GoldRing: React.FC<{
  size?: number;
  stroke?: string;
  opacity?: number;
  rotate?: number;
  dashed?: boolean;
  style?: React.CSSProperties;
}> = ({ size = 760, stroke = C.gold, opacity = 0.38, rotate = 0, dashed = true, style }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{ transform: `rotate(${rotate}deg)`, opacity, ...style }}
    >
      <circle
        cx="50"
        cy="50"
        r="48.5"
        fill="none"
        stroke={stroke}
        strokeWidth="0.45"
        strokeDasharray={dashed ? "0.6 2.2" : undefined}
      />
      <circle cx="50" cy="50" r="45.2" fill="none" stroke={stroke} strokeWidth="0.18" opacity="0.6" />
      <circle cx="50" cy="1.5" r="0.9" fill={stroke} />
      <circle cx="50" cy="98.5" r="0.6" fill={stroke} opacity="0.7" />
    </svg>
  );
};
