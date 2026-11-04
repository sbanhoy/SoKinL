import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Stock } from "../v2/Stock";
import { MaskText } from "../v2/Text";
import { C, F } from "../theme";
import { clamp } from "../lib";

export const HookV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 90], [1.07, 1.0], clamp);
  const strike = interpolate(frame, [12, 26], [0, 1], clamp);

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
            "linear-gradient(180deg, rgba(10,2,1,0.55) 0%, transparent 28%, transparent 48%, rgba(10,2,1,0.88) 100%)",
        }}
      />
      <div style={{ position: "absolute", left: 76, bottom: 390 }}>
        <div style={{ width: 86, height: 2, background: C.gold, marginBottom: 26, opacity: 0.9 }} />
        <MaskText frame={frame} fps={fps} start={4}>
          <div
            style={{
              fontFamily: F.sans,
              fontSize: 150,
              fontWeight: 900,
              letterSpacing: -6,
              lineHeight: 0.95,
              color: C.cream,
              textShadow: "0 30px 60px rgba(0,0,0,0.55)",
            }}
          >
            SỮA.
          </div>
        </MaskText>
        <MaskText frame={frame} fps={fps} start={12}>
          <div
            style={{
              fontFamily: F.sans,
              fontSize: 54,
              fontWeight: 700,
              letterSpacing: 1,
              color: C.gold,
              marginTop: 20,
              textShadow: "0 20px 40px rgba(0,0,0,0.55)",
            }}
          >
            KHÔNG PHẢI{" "}
            <span style={{ position: "relative", display: "inline-block" }}>
              KEM ĐẶC.
              <span
                style={{
                  position: "absolute",
                  left: -4,
                  right: -4,
                  top: "52%",
                  height: 5,
                  borderRadius: 4,
                  background: "#FF4D3A",
                  boxShadow: "0 0 16px rgba(255,77,58,0.75)",
                  transform: `rotate(-1.5deg) scaleX(${strike})`,
                  transformOrigin: "left",
                }}
              />
            </span>
          </div>
        </MaskText>
      </div>
    </AbsoluteFill>
  );
};
