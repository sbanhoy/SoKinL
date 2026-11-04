import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Can } from "../components/Can";
import { GoldRing } from "../components/GoldRing";
import { LightSweep } from "../components/LightSweep";
import { MaskText } from "../v2/Text";
import { C, F } from "../theme";
import { clamp } from "../lib";

export const RevealV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const can = spring({
    frame: Math.max(0, frame - 0),
    fps,
    config: { damping: 18, stiffness: 70, mass: 1.1 },
  });
  const scale = interpolate(frame, [0, 105], [0.96, 1.02], clamp);

  return (
    <AbsoluteFill style={{ background: "#F3E0BE" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 38%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 60%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 62,
          top: 548,
          width: 956,
          height: 956,
          borderRadius: "50%",
          background: "radial-gradient(circle at 42% 32%, #E93135 0%, #C9151B 55%, #920A10 100%)",
          boxShadow: "0 60px 120px rgba(120,10,10,0.2)",
        }}
      />
      <GoldRing
        size={900}
        stroke="#FFE3A8"
        opacity={0.5}
        rotate={frame * 0.16}
        style={{ position: "absolute", left: 90, top: 576 }}
      />

      <div style={{ position: "absolute", left: 64, top: 140 }}>
        <MaskText frame={frame} fps={fps} start={-10}>
          <div
            style={{
              fontFamily: F.sans,
              fontSize: 168,
              fontWeight: 900,
              letterSpacing: -7,
              lineHeight: 0.95,
              color: "#8C0F14",
            }}
          >
            ÔNG THỌ.
          </div>
        </MaskText>
        <MaskText frame={frame} fps={fps} start={-6}>
          <div
            style={{
              width: 600,
              height: 3,
              background: "#8C0F14",
              marginTop: 26,
              opacity: 0.85,
            }}
          />
        </MaskText>
        <MaskText frame={frame} fps={fps} start={0}>
          <div
            style={{
              fontFamily: F.sans,
              fontSize: 38,
              fontWeight: 700,
              letterSpacing: 4,
              color: "#8C0F14",
              marginTop: 16,
              opacity: 0.9,
            }}
          >
            44,4% SỮA.
          </div>
        </MaskText>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          top: 610,
          width: 1080,
          height: 1250,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
          transform: `translateY(${(1 - can) * 80}px) rotate(${(1 - can) * 4}deg) scale(${scale})`,
          transformOrigin: "50% 30%",
        }}
      >
        <div
          style={{
            position: "absolute",
            bottom: 40,
            width: 600,
            height: 48,
            borderRadius: "50%",
            background: "radial-gradient(ellipse, rgba(80,10,10,0.32), transparent 70%)",
            filter: "blur(10px)",
          }}
        />
        <Can height={1010} />
      </div>

      <LightSweep start={26} duration={22} from={-320} to={1150} opacity={0.4} color="255,255,255" />
    </AbsoluteFill>
  );
};
