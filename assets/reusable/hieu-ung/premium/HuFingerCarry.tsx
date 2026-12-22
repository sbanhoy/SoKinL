// finger-carry (22/12/2026): chữ mọc ra ở đầu ngón trỏ, đi theo tay; tay vuốt về thì kéo cả câu ra. Clip anh Long tự quay 22/12.
// Bám tay: work/2026-12-22-kieu-chu/src/bam_tay.py (mediapipe chạy trên máy) + từ khung 60 đọc đầu ngón trỏ bằng mắt: bàn tay xoay che ngón trỏ nên mediapipe nhảy sang đầu ngón đang gập.
import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ChuKieu } from "./kieu-chu";
import "./chu"; // nạp font
import tay from "./tay-chi.json";

export const FINGER_CARRY_DURATION = 112;
const kep = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const em = { ...kep, easing: Easing.bezier(0.2, 0.9, 0.25, 1) };
const RA = 30; // ngón tay vừa dựng thẳng
const VE = 75; // tay tới mép phải, bắt đầu vuốt về
const CO1 = 170;
/** vị trí đầu ngón ở khung lẻ; chữ trễ sau tay một chút như có sức nặng */
const ngon = (g: number): [number, number] => {
  const a = Math.max(tay.dau, Math.min(tay.ngon.length - 1.001, g)); const i = Math.floor(a); const t = a - i;
  return [0, 1].map((k) => tay.ngon[i][k] * (1 - t) + tay.ngon[i + 1][k] * t) as [number, number];
};
export const HuFingerCarry: React.FC<{ kieu: string }> = ({ kieu }) => {
  const f = useCurrentFrame();
  const vt = (g: number) => {
    const [x, y] = ngon(g - 1);
    const len = interpolate(g, [72, 79], [0, 1], { ...kep, easing: Easing.inOut(Easing.cubic) }); // lên hàng trên, nhường hàng dưới cho câu
    const dau = interpolate(g, [80, 91], [0, 1], { ...kep, easing: Easing.inOut(Easing.cubic) }); // đỗ về lề trái
    return { x: (x + 4) * (1 - dau) + 228 * dau, y: (y - 26) * (1 - len) + 212 * len };
  };
  const p = vt(f); const v = p.x - vt(f - 1).x;
  const moc = interpolate(f, [RA, RA + 9], [0, 1], em);
  const nhun = interpolate(f, [RA, RA + 7, RA + 13], [0.2, 1.08, 1], kep);
  const xNgon = ngon(f)[0];
  const mep = f < VE ? 1200 : Math.min(xNgon, ngon(f - 1)[0]) + 30 - interpolate(f, [84, 92], [0, 240], kep);
  const mat = `linear-gradient(90deg,transparent ${mep - 60}px,black ${mep + 90}px)`;
  return (
    <AbsoluteFill style={{ backgroundColor: "#1F1A14" }}>
      <OffthreadVideo src={staticFile("premium50/tay-chi.mp4")} muted />
      {f >= VE ? (
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 700, maskImage: mat, WebkitMaskImage: mat }}>
          <div style={{ position: "absolute", left: 78, top: 196 }}><ChuKieu kieu={kieu} chot="theo tay." co={212} bd={VE - 1} rong={930} cao={212} /></div>
        </div>
      ) : null}
      {f >= RA ? (
        <div style={{ position: "absolute", left: p.x, top: p.y, opacity: Math.min(1, moc * 2) }}>
          <svg width="0" height="0" style={{ position: "absolute" }}><filter id="fc" x="-40%" y="-20%" width="180%" height="140%"><feGaussianBlur stdDeviation={`${Math.min(14, Math.abs(v) * 0.13).toFixed(1)} 0`} /></filter></svg>
          <div style={{ transform: `translate(-50%,-100%) rotate(${Math.max(-9, Math.min(9, v * 0.12))}deg) scale(${nhun})`, transformOrigin: "50% 100%", filter: Math.abs(v) > 6 ? "url(#fc)" : undefined, fontFamily: "PlayfairP50, serif", fontStyle: "italic", fontWeight: 400, fontStretch: "87.5%", letterSpacing: "-0.045em", fontSize: CO1, lineHeight: 0.92, color: "#1F1A14", whiteSpace: "nowrap", padding: "0.2em 0.1em 0" }}>chữ</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
