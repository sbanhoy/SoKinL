import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Can } from "../components/Can";
import { GoldRing } from "../components/GoldRing";
import { LightSweep } from "../components/LightSweep";
import { Particles, Sparkles } from "../components/Particles";
import { MaskText } from "../v2/Text";
import { C, F } from "../theme";

export const CTAV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const can = spring({
    frame: Math.max(0, frame - 0),
    fps,
    config: { damping: 17, stiffness: 80, mass: 1.0 },
  });
  const float = Math.sin(frame * 0.08) * 6;

  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 38%, #E4262B 0%, #C9151B 46%, #8C0B10 100%)" }}>
      <div
        style={{
          position: "absolute",
          left: -70,
          top: 790,
          width: 1220,
          height: 1220,
          borderRadius: "50%",
          background: "radial-gradient(circle at 50% 40%, #FFF4DE 0%, #F3DDB8 58%, #E8C99B 100%)",
          boxShadow: "0 -30px 80px rgba(80,5,5,0.16)",
        }}
      />
      <GoldRing
        size={880}
        stroke={C.gold}
        opacity={0.38}
        rotate={frame * 0.18}
        style={{ position: "absolute", left: 100, top: 720 }}
      />
      <Particles opacity={0.75} />
      <Sparkles frame={frame} count={10} />

      <div style={{ position: "absolute", left: 76, top: 150 }}>
        <MaskText frame={frame} fps={fps} start={-10}>
          <div
            style={{
              fontFamily: F.sans,
              fontSize: 58,
              fontWeight: 700,
              letterSpacing: 8,
              color: C.goldLight,
            }}
          >
            SÁNG NAY,
          </div>
        </MaskText>
        <MaskText frame={frame} fps={fps} start={-4}>
          <div
            style={{
              fontFamily: F.sans,
              fontSize: 112,
              fontWeight: 900,
              letterSpacing: -4,
              lineHeight: 1.06,
              color: C.cream,
              marginTop: 12,
              textShadow: "0 20px 40px rgba(70,0,0,0.35)",
            }}
          >
            ĐỔI VỊ
            <br />
            THÔI.
          </div>
        </MaskText>
        <MaskText frame={frame} fps={fps} start={2}>
          <div style={{ width: 480, height: 3, background: C.gold, marginTop: 26, opacity: 0.9 }} />
        </MaskText>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          top: 720,
          width: 1080,
          height: 980,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
          transform: `translateY(${(1 - can) * 110 + float}px) scale(${0.9 + can * 0.1})`,
          transformOrigin: "50% 100%",
        }}
      >
        <Can height={850} />
      </div>

      <LightSweep start={30} duration={22} from={-280} to={1180} opacity={0.3} color="255,242,216" />
    </AbsoluteFill>
  );
};
