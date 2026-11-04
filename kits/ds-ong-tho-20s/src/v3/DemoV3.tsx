import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Stock } from "../v2/Stock";
import { MaskText } from "../v2/Text";
import { C, F } from "../theme";
import { clamp } from "../lib";

export const DemoV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = interpolate(frame, [0, 165], [1.0, 1.045], clamp);

  return (
    <AbsoluteFill style={{ background: "#140604" }}>
      <Stock
        src="stock/milk-pour.mp4"
        from={18}
        duration={180}
        scale={scale}
        position="center 42%"
        filter="contrast(1.05) saturate(1.04) brightness(0.95)"
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(8,2,1,0.78) 0%, rgba(8,2,1,0.28) 34%, transparent 58%, rgba(8,2,1,0.28) 100%)",
        }}
      />
      <div style={{ position: "absolute", left: 72, top: 110 }}>
        <MaskText frame={frame} fps={fps} start={0}>
          <div
            style={{
              fontFamily: F.sans,
              fontSize: 116,
              fontWeight: 900,
              letterSpacing: -5,
              lineHeight: 1.05,
              color: C.cream,
              textShadow: "0 24px 50px rgba(0,0,0,0.55)",
            }}
          >
            MỘT MUỖNG.
          </div>
        </MaskText>
        <MaskText frame={frame} fps={fps} start={5} style={{ marginTop: 52 }}>
          <div
            style={{
              fontFamily: F.sans,
              fontSize: 116,
              fontWeight: 900,
              letterSpacing: -5,
              lineHeight: 1.05,
              color: C.gold,
              textShadow: "0 24px 50px rgba(0,0,0,0.55)",
            }}
          >
            CẢ LY ĐỔI VỊ.
          </div>
        </MaskText>
        <MaskText frame={frame} fps={fps} start={10}>
          <div style={{ width: 420, height: 2, background: C.gold, marginTop: 28, opacity: 0.8 }} />
        </MaskText>
      </div>
    </AbsoluteFill>
  );
};
