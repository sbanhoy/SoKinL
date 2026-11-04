import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Stock } from "../v2/Stock";
import { MaskText } from "../v2/Text";
import { C, F } from "../theme";
import { clamp } from "../lib";

export const HookV4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 120], [1.07, 1.0], clamp);

  return (
    <AbsoluteFill style={{ background: "#120403" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 540, height: 1920, overflow: "hidden" }}>
        <Stock
          src="stock/bread-slices.mp4"
          from={35}
          duration={125}
          scale={zoom}
          position="center 45%"
          filter="contrast(1.05) saturate(0.98) brightness(0.92)"
        />
      </div>
      <div style={{ position: "absolute", left: 540, top: 0, width: 540, height: 1920, overflow: "hidden" }}>
        <Stock
          src="stock/milk-close.mp4"
          from={10}
          duration={125}
          scale={zoom}
          position="center 30%"
          filter="contrast(1.05) saturate(1.02) brightness(0.94)"
        />
      </div>
      <div style={{ position: "absolute", left: 538, top: 0, width: 4, height: 1920, background: C.gold, opacity: 0.85 }} />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(10,2,1,0.72) 0%, transparent 24%, transparent 48%, rgba(10,2,1,0.9) 100%)",
        }}
      />

      <div style={{ position: "absolute", left: 58, top: 110 }}>
        <MaskText frame={frame} fps={fps} start={58}>
          <div
            style={{
              fontFamily: F.sans,
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: 5,
              color: C.goldLight,
              opacity: 0.95,
            }}
          >
            MÓN TUỔI THƠ.
          </div>
        </MaskText>
      </div>

      <div style={{ position: "absolute", left: 58, bottom: 280 }}>
        <div style={{ width: 76, height: 2, background: C.gold, marginBottom: 26, opacity: 0.9 }} />
        <MaskText frame={frame} fps={fps} start={4}>
          <div
            style={{
              fontFamily: F.sans,
              fontSize: 108,
              fontWeight: 900,
              letterSpacing: -4,
              lineHeight: 0.95,
              color: C.cream,
              textShadow: "0 30px 60px rgba(0,0,0,0.55)",
            }}
          >
            BÁNH MÌ.
          </div>
        </MaskText>
        <MaskText frame={frame} fps={fps} start={14} style={{ marginTop: 18 }}>
          <div
            style={{
              fontFamily: F.sans,
              fontSize: 92,
              fontWeight: 900,
              letterSpacing: -3,
              lineHeight: 0.98,
              color: C.gold,
              textShadow: "0 24px 50px rgba(0,0,0,0.55)",
            }}
          >
            CHẤM SỮA.
          </div>
        </MaskText>
      </div>
    </AbsoluteFill>
  );
};
