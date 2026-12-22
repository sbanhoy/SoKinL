// phu.tsx: mảnh nhỏ chép từ src/tap50/dot2-chung.tsx + dot2-ui.tsx (bylucus-kit) để engine tự đứng.
import React from "react";
import { TOKEN } from "./he-thong";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Dấu tick vẽ dần (p 0..1). */
export const DauTick: React.FC<{ x: number; y: number; co?: number; p: number; mau?: string; day?: number }> = ({ x, y, co = 44, p, mau = TOKEN.mau.nhan, day = 6 }) => {
  if (p <= 0) return null;
  const dai = co * 1.9;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={co} height={co}>
      <path d={`M ${co * 0.08} ${co * 0.55} L ${co * 0.4} ${co * 0.86} L ${co * 0.95} ${co * 0.16}`} fill="none" stroke={mau} strokeWidth={day}
        strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dai} strokeDashoffset={dai * (1 - p)} />
    </svg>
  );
};
