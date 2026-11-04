import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Stock } from "./Stock";
import { MaskText } from "./Text";
import { C, F } from "../theme";
import { clamp } from "../lib";

export const HookV2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 90], [1.07, 1.0], clamp);

  return (
    <AbsoluteFill style={{ background: "#120403" }}>
      <Stock
        src="stock/coffee-pour.mp4"
        from={20}
        duration={100}
        scale={zoom}
        position="center 48%"
        filter="contrast(1.06) saturate(1.05) brightness(0.92)"
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(10,2,1,0.55) 0%, transparent 28%, transparent 52%, rgba(10,2,1,0.82) 100%)",
        }}
      />
      <div style={{ position: "absolute", left: 76, bottom: 430 }}>
        <div
          style={{
            width: 86,
            height: 2,
            background: C.gold,
            marginBottom: 28,
            opacity: 0.9,
          }}
        />
        <MaskText frame={frame} fps={fps} start={4}>
          <div
            style={{
              fontFamily: F.sans,
              fontSize: 112,
              fontWeight: 900,
              letterSpacing: -4,
              lineHeight: 0.95,
              color: C.cream,
              textShadow: "0 30px 60px rgba(0,0,0,0.55)",
            }}
          >
            MỘT MUỖNG.
          </div>
        </MaskText>
        <MaskText frame={frame} fps={fps} start={16}>
          <div
            style={{
              fontFamily: F.serif,
              fontSize: 82,
              fontWeight: 700,
              color: C.gold,
              marginTop: 18,
              textShadow: "0 20px 40px rgba(0,0,0,0.5)",
            }}
          >
            là đủ.
          </div>
        </MaskText>
      </div>
    </AbsoluteFill>
  );
};
