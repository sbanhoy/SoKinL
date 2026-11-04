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
import { C, F } from "../theme";
import { clamp, rise } from "../lib";

export const Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const can = spring({
    frame: Math.max(0, frame - 3),
    fps,
    config: { damping: 15, stiffness: 85, mass: 1.0 },
  });
  const text1 = rise(frame, fps, -6, 40);
  const text2 = rise(frame, fps, -20, 60);
  const text3 = rise(frame, fps, 4, 30);
  const badge = spring({
    frame: Math.max(0, frame - 30),
    fps,
    config: { damping: 10, stiffness: 180, mass: 0.7 },
  });
  const badgeRot = interpolate(frame, [30, 70], [-14, 3], clamp);

  return (
    <AbsoluteFill style={{ background: "#F4E2C2" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 55%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 84,
          top: 590,
          width: 912,
          height: 912,
          borderRadius: "50%",
          background: "radial-gradient(circle at 42% 34%, #E93135 0%, #C9151B 55%, #9C0B11 100%)",
          boxShadow: "0 60px 120px rgba(120,10,10,0.22)",
        }}
      />
      <GoldRing
        size={860}
        stroke="#FFE3A8"
        opacity={0.55}
        rotate={frame * 0.18}
        style={{ position: "absolute", left: 110, top: 616 }}
      />

      <div style={{ position: "absolute", left: 84, top: 82 }}>
        <Kicker color={C.redDeep} lineColor={C.redDeep} style={text1}>
          Sữa đặc có đường · 380g
        </Kicker>
      </div>

      <div
        style={{
          position: "absolute",
          left: 78,
          top: 145,
          fontFamily: F.sans,
          fontSize: 54,
          fontWeight: 800,
          letterSpacing: 4,
          color: C.red,
          ...text2,
        }}
      >
        MỘT LON.
      </div>

      <div
        style={{
          position: "absolute",
          left: 72,
          top: 225,
          fontFamily: F.sans,
          fontSize: 150,
          fontWeight: 900,
          letterSpacing: -7,
          lineHeight: 0.95,
          color: "#8C0F14",
          ...text2,
        }}
      >
        ÔNG THỌ.
      </div>

      <div
        style={{
          position: "absolute",
          left: 80,
          top: 415,
          width: 660,
          height: 3,
          background: "#8C0F14",
          opacity: 0.85,
          transform: `scaleX(${text3.opacity})`,
          transformOrigin: "left",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 442,
          fontFamily: F.sans,
          fontSize: 36,
          fontWeight: 500,
          color: "#5B2A16",
          ...text3,
        }}
      >
        Sánh mịn. Ngọt đậm. Tan ngay đầu lưỡi.
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          top: 690,
          width: 1080,
          height: 1150,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
          transform: `translateX(${(1 - can) * 190}px) rotate(${(1 - can) * 7}deg) scale(${0.9 + can * 0.1})`,
          transformOrigin: "50% 40%",
        }}
      >
        <div
          style={{
            position: "absolute",
            bottom: 34,
            width: 600,
            height: 48,
            borderRadius: "50%",
            background: "radial-gradient(ellipse, rgba(80,10,10,0.35), transparent 70%)",
            filter: "blur(10px)",
          }}
        />
        <Can height={1010} />
      </div>

      <div
        style={{
          position: "absolute",
          right: 96,
          top: 640,
          width: 150,
          height: 150,
          borderRadius: "50%",
          background: C.gold,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${badge}) rotate(${badgeRot}deg)`,
          boxShadow: "0 16px 30px rgba(80,20,0,0.28)",
          border: "3px solid rgba(255,255,255,0.35)",
        }}
      >
        <div style={{ fontFamily: F.sans, fontWeight: 900, fontSize: 46, color: "#5B1A00", lineHeight: 1 }}>380g</div>
        <div style={{ fontFamily: F.sans, fontWeight: 700, fontSize: 15, letterSpacing: 2, color: "#7A2A00", marginTop: 6 }}>
          LON
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 74,
          width: 1080,
          textAlign: "center",
          fontFamily: F.sans,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: 8,
          color: "rgba(80,30,10,0.62)",
          opacity: text3.opacity,
        }}
      >
        ĐẬM VỊ · SÁNH MỊN · TRỌN NGÀY
      </div>

      <LightSweep start={86} duration={22} from={-320} to={1150} opacity={0.45} color="255,255,255" />
    </AbsoluteFill>
  );
};
