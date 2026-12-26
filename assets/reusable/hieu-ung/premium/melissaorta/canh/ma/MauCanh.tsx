// MauCanh.tsx: cuộn mẫu 8 chuyển cảnh trên clip thô thật (xem nội bộ; clip không vào git).
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { ChuyenCanh, type Nguon } from "./ChuyenCanh";
import { CHUYEN, type Huong } from "./nhip";

export const DAI = 72; export const BD = 28;
const v = (t: string): Nguon => ({ video: `canh-melissa/${t}.mp4` });
export const CANH: Array<{ kieu: string; a: Nguon; b: Nguon; huong?: Huong }> = [
  { kieu: "mirror-edge-whip-pan", a: v("pho"), b: v("noi"), huong: "trai" },
  { kieu: "zoom-radial-blur-cut", a: v("toa-nha"), b: v("vao-nha") },
  { kieu: "spin-vortex-blur-cut", a: v("noi"), b: v("troi") },
  { kieu: "overexposure-flash-decay", a: v("vao-nha"), b: v("tuong") },
  { kieu: "film-burn-light-leak", a: v("troi"), b: v("pho") },
  { kieu: "defocus-bloom-with-violet-shadows", a: v("cua"), b: v("san") },
  { kieu: "vertical-streak-curtain-wipe", a: v("san"), b: v("noi") },
  { kieu: "paper-sheet-flips-over-printed-next-scene", a: v("tuong"), b: v("toa-nha") },
];
export const MauCanh: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#111" }}>
    {CANH.map((c, i) => (
      <Sequence key={c.kieu} from={i * DAI} durationInFrames={DAI}>
        <ChuyenCanh {...c} bd={BD} />
        <div style={{ position: "absolute", left: 48, bottom: 56, padding: "14px 24px", borderRadius: 14, background: "rgba(12,12,12,.72)", color: "#fff", font: "600 34px 'Inter Tight', Helvetica" }}>{i + 1}. {CHUYEN[c.kieu].ten}</div>
      </Sequence>
    ))}
  </AbsoluteFill>
);
