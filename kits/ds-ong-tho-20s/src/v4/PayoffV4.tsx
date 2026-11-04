import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Can } from "../components/Can";
import { GoldRing } from "../components/GoldRing";
import { LightSweep } from "../components/LightSweep";
import { MaskText } from "../v2/Text";
import { C, F } from "../theme";
import { clamp } from "../lib";

export const PayoffV4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const can = spring({ frame, fps, config: { damping: 18, stiffness: 75, mass: 1.05 } });
  const scale = interpolate(frame, [0, 120], [0.97, 1.02], clamp);

  return (
    <AbsoluteFill style={{ background: "#F3E0BE" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 38%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 60%)" }} />
      <div
        style={{
          position: "absolute",
          left: 62,
          top: 610,
          width: 956,
          height: 956,
          borderRadius: "50%",
          background: "radial-gradient(circle at 42% 32%, #E93135 0%, #C9151B 55%, #920A10 100%)",
          boxShadow: "0 60px 120px rgba(120,10,10,0.2)",
        }}
      />
      <GoldRing size={900} stroke="#FFE3A8" opacity={0.5} rotate={frame * 0.16} style={{ position: "absolute", left: 90, top: 638 }} />

      <div style={{ position: "absolute", left: 64, top: 160 }}>
        <MaskText frame={frame} fps={fps} start={-10}>
          <div style={{ fontFamily: F.sans, fontSize: 62, fontWeight: 800, letterSpacing: 4, color: "#8C0F14", opacity: 0.9 }}>
            THÊM MỘT
          </div>
        </MaskText>
        <MaskText frame={frame} fps={fps} start={-6} style={{ marginTop: 8 }}>
          <div style={{ fontFamily: F.sans, fontSize: 122, fontWeight: 900, letterSpacing: -5, lineHeight: 0.95, color: "#8C0F14" }}>
            MUỖNG.
          </div>
        </MaskText>
        <MaskText frame={frame} fps={fps} start={0} style={{ marginTop: 22 }}>
          <div style={{ width: 520, height: 3, background: "#8C0F14", opacity: 0.85 }} />
        </MaskText>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          top: 690,
          width: 1080,
          height: 1200,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
          transform: `translateY(${(1 - can) * 70}px) scale(${scale})`,
          transformOrigin: "50% 30%",
        }}
      >
        <div style={{ position: "absolute", bottom: 30, width: 560, height: 44, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(80,10,10,0.3), transparent 70%)", filter: "blur(10px)" }} />
        <Can height={980} />
      </div>

      <LightSweep start={24} duration={22} from={-300} to={1150} opacity={0.35} color="255,255,255" />
    </AbsoluteFill>
  );
};
