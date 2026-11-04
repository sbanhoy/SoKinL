import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Can } from "../components/Can";
import { GoldRing } from "../components/GoldRing";
import { Kicker } from "../components/Kicker";
import { LightSweep } from "../components/LightSweep";
import { Particles, Sparkles } from "../components/Particles";
import { C, F } from "../theme";
import { clamp, rise } from "../lib";

export const CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const t1 = rise(frame, fps, -6, 40);
  const t2 = rise(frame, fps, -20, 56);
  const t3 = rise(frame, fps, -20, 56);
  const t4 = rise(frame, fps, 8, 40);
  const pill = spring({
    frame: Math.max(0, frame - 34),
    fps,
    config: { damping: 11, stiffness: 170, mass: 0.8 },
  });
  const can = spring({
    frame: Math.max(0, frame - 0),
    fps,
    config: { damping: 16, stiffness: 90, mass: 1.0 },
  });
  const float = Math.sin(frame * 0.09) * 7;

  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 38%, #E4262B 0%, #C9151B 45%, #8C0B10 100%)" }}>
      <div
        style={{
          position: "absolute",
          left: -80,
          top: 820,
          width: 1240,
          height: 1240,
          borderRadius: "50%",
          background: "radial-gradient(circle at 50% 42%, #FFF4DE 0%, #F3DDB8 58%, #E8C99B 100%)",
          boxShadow: "0 -30px 80px rgba(80,5,5,0.18)",
        }}
      />
      <GoldRing
        size={880}
        stroke={C.gold}
        opacity={0.4}
        rotate={frame * 0.22}
        style={{ position: "absolute", left: 100, top: 760 }}
      />
      <Particles opacity={0.8} />
      <Sparkles frame={frame} count={12} />

      <div style={{ position: "absolute", left: 84, top: 126 }}>
        <Kicker color={C.goldLight} lineColor={C.goldLight} style={t1}>
          Sữa đặc Ông Thọ
        </Kicker>
      </div>

      <div
        style={{
          position: "absolute",
          left: 76,
          top: 186,
          fontFamily: F.sans,
          fontSize: 152,
          fontWeight: 900,
          lineHeight: 0.92,
          letterSpacing: -7,
          color: C.cream,
          ...t2,
        }}
      >
        VỊ NGỌT
      </div>
      <div
        style={{
          position: "absolute",
          left: 78,
          top: 330,
          fontFamily: F.sans,
          fontSize: 138,
          fontWeight: 900,
          lineHeight: 0.94,
          letterSpacing: -6,
          color: C.cream,
          ...t3,
        }}
      >
        ĐÁNH THỨC
      </div>
      <div
        style={{
          position: "absolute",
          left: 82,
          top: 484,
          fontFamily: F.serif,
          fontSize: 128,
          fontWeight: 700,
          lineHeight: 1,
          color: C.gold,
          ...t4,
        }}
      >
        ngày mới.
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          top: 760,
          width: 1080,
          height: 900,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
          transform: `translateY(${(1 - can) * 120 + float}px) scale(${0.9 + can * 0.1})`,
          transformOrigin: "50% 100%",
        }}
      >
        <Can height={830} />
      </div>

      <div
        style={{
          position: "absolute",
          left: 260,
          top: 1636,
          width: 560,
          height: 112,
          borderRadius: 60,
          background: C.gold,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 18,
          transform: `scale(${pill})`,
          boxShadow: "0 20px 40px rgba(60,0,0,0.28)",
        }}
      >
        <span style={{ fontFamily: F.sans, fontSize: 34, fontWeight: 900, letterSpacing: 2, color: "#4A1200" }}>
          THỬ HÔM NAY
        </span>
        <span style={{ fontFamily: F.sans, fontSize: 40, fontWeight: 700, color: "#4A1200" }}>→</span>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          top: 1790,
          width: 1080,
          textAlign: "center",
          fontFamily: F.sans,
          fontSize: 22,
          fontWeight: 600,
          letterSpacing: 5,
          color: "rgba(90,25,8,0.78)",
          opacity: t4.opacity,
        }}
      >
        380G · SỮA ĐẶC CÓ ĐƯỜNG
      </div>

      <LightSweep start={40} duration={24} from={-300} to={1200} opacity={0.3} color="255,242,216" />
    </AbsoluteFill>
  );
};
