import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Stock } from "../v2/Stock";
import { MaskText } from "../v2/Text";
import { C, F } from "../theme";
import { clamp } from "../lib";

const Panel: React.FC<{
  src: string;
  from: number;
  left: number;
  zoom: number;
  label: string;
  start: number;
  frame: number;
  fps: number;
}> = ({ src, from, left, zoom, label, start, frame, fps }) => (
  <div style={{ position: "absolute", left, top: 0, width: 360, height: 1920, overflow: "hidden" }}>
    <Stock src={src} from={from} duration={140} scale={zoom} position="center 44%" filter={src.includes("fruit") ? "contrast(1.05) saturate(1.05) brightness(0.84)" : src.includes("bread") ? "contrast(1.05) saturate(0.98) brightness(1.08)" : "contrast(1.05) saturate(1.02) brightness(0.95)"} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 520, background: "linear-gradient(180deg, transparent, rgba(10,2,1,0.82))" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 280, textAlign: "center" }}>
      <MaskText frame={frame} fps={fps} start={start}>
        <div style={{ fontFamily: F.sans, fontSize: 34, fontWeight: 800, letterSpacing: 3, color: C.goldLight, textShadow: "0 10px 30px rgba(0,0,0,0.6)" }}>
          {label}
        </div>
      </MaskText>
    </div>
  </div>
);

export const UsesV4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 135], [1.0, 1.05], clamp);

  return (
    <AbsoluteFill style={{ background: "#120403" }}>
      <Panel src="stock/cappuccino.mp4" from={20} left={0} zoom={zoom} label="CÀ PHÊ" start={2} frame={frame} fps={fps} />
      <Panel src="stock/fruit.mp4" from={10} left={360} zoom={zoom} label="TRÁI CÂY" start={6} frame={frame} fps={fps} />
      <Panel src="stock/bread-slices.mp4" from={35} left={720} zoom={zoom} label="BÁNH MÌ" start={10} frame={frame} fps={fps} />

      <div style={{ position: "absolute", left: 358, top: 0, width: 3, height: 1920, background: C.gold, opacity: 0.55 }} />
      <div style={{ position: "absolute", left: 718, top: 0, width: 3, height: 1920, background: C.gold, opacity: 0.55 }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 360, background: "linear-gradient(180deg, rgba(10,2,1,0.82), transparent)" }} />

      <div style={{ position: "absolute", left: 56, top: 96 }}>
        <MaskText frame={frame} fps={fps} start={-6}>
          <div style={{ fontFamily: F.sans, fontSize: 82, fontWeight: 900, letterSpacing: -3, lineHeight: 0.95, color: C.cream, textShadow: "0 20px 50px rgba(0,0,0,0.55)" }}>
            MỘT MUỖNG.
          </div>
        </MaskText>
        <MaskText frame={frame} fps={fps} start={0}>
          <div style={{ width: 420, height: 2, background: C.gold, marginTop: 20, opacity: 0.85 }} />
        </MaskText>
      </div>
    </AbsoluteFill>
  );
};
