import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Stock } from "../v2/Stock";
import { MaskText } from "../v2/Text";
import { C, F } from "../theme";
import { clamp } from "../lib";

export const PayoffV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = interpolate(frame, [0, 120], [1.0, 1.06], clamp);
  const inset = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.8 },
  });
  const float = Math.sin(frame * 0.08) * 5;

  return (
    <AbsoluteFill style={{ background: "#1A0705" }}>
      <Stock
        src="stock/breakfast.mp4"
        from={12}
        duration={130}
        scale={scale}
        position="center 46%"
        filter="contrast(1.05) saturate(0.86) brightness(0.9) sepia(0.04)"
      />
      <AbsoluteFill style={{ background: "rgba(55,8,3,0.16)" }} />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(12,3,1,0.88) 0%, rgba(12,3,1,0.35) 38%, transparent 62%, rgba(12,3,1,0.6) 100%)",
        }}
      />

      <div style={{ position: "absolute", left: 72, top: 110 }}>
        <MaskText frame={frame} fps={fps} start={-10}>
          <div
            style={{
              fontFamily: F.sans,
              fontSize: 112,
              fontWeight: 900,
              letterSpacing: -4,
              lineHeight: 0.95,
              color: C.cream,
              textShadow: "0 24px 50px rgba(0,0,0,0.6)",
            }}
          >
            ĐẬM
          </div>
        </MaskText>
        <MaskText frame={frame} fps={fps} start={-4}>
          <div
            style={{
              fontFamily: F.serif,
              fontSize: 92,
              fontWeight: 700,
              lineHeight: 0.98,
              color: C.gold,
              marginTop: 14,
              textShadow: "0 24px 50px rgba(0,0,0,0.6)",
            }}
          >
            đến giọt cuối.
          </div>
        </MaskText>
      </div>

      <div
        style={{
          position: "absolute",
          right: 66,
          bottom: 120 + float,
          width: 336,
          height: 336,
          borderRadius: "50%",
          background: "radial-gradient(circle at 42% 32%, #FFF4DE, #F0D6AE)",
          border: "3px solid rgba(255,217,138,0.9)",
          boxShadow: "0 28px 60px rgba(0,0,0,0.45)",
          transform: `scale(${inset})`,
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Img
          src={staticFile("images/can.png")}
          style={{
            height: 314,
            width: "auto",
            filter: "drop-shadow(0 16px 18px rgba(0,0,0,0.35)) saturate(1.04)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
