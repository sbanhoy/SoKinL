import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Can } from "../components/Can";
import { CoffeeGlass } from "../components/CoffeeGlass";
import { Kicker } from "../components/Kicker";
import { LightSweep } from "../components/LightSweep";
import { Particles } from "../components/Particles";
import { C, F } from "../theme";
import { clamp, rise } from "../lib";

const chips = [
  { label: "SỮA ĐẶC", sub: "Ông Thọ", color: C.gold },
  { label: "CÀ PHÊ", sub: "đậm", color: C.cream },
  { label: "ĐÁ", sub: "lạnh", color: "#BFE3FF" },
];

export const Demo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = rise(frame, fps, -20, 50);
  const title2 = rise(frame, fps, -20, 60);
  const bottom1 = rise(frame, fps, 66, 36);
  const bottom2 = rise(frame, fps, 76, 36);
  const canIn = spring({
    frame: Math.max(0, frame - 60),
    fps,
    config: { damping: 16, stiffness: 110, mass: 0.9 },
  });

  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 64% 42%, #4A180A 0%, #220805 48%, #0B0202 100%)" }}>
      <div
        style={{
          position: "absolute",
          left: 470,
          top: 480,
          width: 640,
          height: 640,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(246,183,60,0.18), transparent 66%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 500,
          top: 510,
          width: 580,
          height: 580,
          borderRadius: "50%",
          border: "1px solid rgba(255,217,138,0.18)",
        }}
      />
      <Particles opacity={0.55} />

      <div style={{ position: "absolute", left: 82, top: 112 }}>
        <Kicker color={C.goldLight} lineColor={C.goldLight} style={title}>
          Công thức 3 bước
        </Kicker>
      </div>

      <div
        style={{
          position: "absolute",
          left: 78,
          top: 162,
          fontFamily: F.sans,
          fontSize: 138,
          fontWeight: 900,
          lineHeight: 0.9,
          letterSpacing: -5,
          color: C.cream,
          ...title,
        }}
      >
        KHUẤY
      </div>
      <div
        style={{
          position: "absolute",
          left: 76,
          top: 292,
          fontFamily: F.sans,
          fontSize: 138,
          fontWeight: 900,
          lineHeight: 0.9,
          letterSpacing: -5,
          color: C.gold,
          ...title2,
        }}
      >
        3 VÒNG.
      </div>
      <div
        style={{
          position: "absolute",
          left: 82,
          top: 452,
          fontFamily: F.sans,
          fontSize: 28,
          fontWeight: 500,
          color: "rgba(255,242,216,0.6)",
          letterSpacing: 1,
          ...title2,
        }}
      >
        Rót đá. Khuấy đều. Xong.
      </div>

      <div style={{ position: "absolute", left: 70, top: 620, width: 300 }}>
        {chips.map((c, i) => {
          const p = spring({
            frame: Math.max(0, frame - (0 + i * 7)),
            fps,
            config: { damping: 16, stiffness: 130 },
          });
          return (
            <div
              key={c.label}
              style={{
                height: 76,
                marginBottom: 18,
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "0 22px",
                border: "1px solid rgba(255,242,216,0.18)",
                borderRadius: 14,
                background: "rgba(20,5,3,0.35)",
                opacity: p,
                transform: `translateX(${(1 - p) * -40}px)`,
              }}
            >
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: c.color, boxShadow: `0 0 12px ${c.color}` }} />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontFamily: F.sans, fontSize: 22, fontWeight: 800, letterSpacing: 2, color: C.cream }}>
                  {c.label}
                </span>
                <span style={{ fontFamily: F.sans, fontSize: 17, fontWeight: 400, color: "rgba(255,242,216,0.5)" }}>
                  {c.sub}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", left: 548, top: 540 }}>
        <CoffeeGlass width={440} height={660} />
      </div>

      <div
        style={{
          position: "absolute",
          right: 50,
          top: 1310,
          height: 430,
          transform: `translateY(${(1 - canIn) * 90}px) rotate(${-11 + canIn * 3}deg) scale(${0.92 + canIn * 0.08})`,
          transformOrigin: "50% 100%",
          opacity: 0.98,
        }}
      >
        <Can height={430} />
      </div>

      <div
        style={{
          position: "absolute",
          left: 84,
          top: 1470,
          fontFamily: F.sans,
          fontSize: 86,
          fontWeight: 900,
          lineHeight: 0.98,
          letterSpacing: -3,
          color: C.cream,
          ...bottom1,
        }}
      >
        ĐẬM VỊ.
      </div>
      <div
        style={{
          position: "absolute",
          left: 84,
          top: 1572,
          fontFamily: F.sans,
          fontSize: 86,
          fontWeight: 900,
          lineHeight: 0.98,
          letterSpacing: -3,
          color: C.gold,
          ...bottom2,
        }}
      >
        SÁNH MỊN.
      </div>

      <LightSweep start={74} duration={20} from={-280} to={1200} opacity={0.22} />
    </AbsoluteFill>
  );
};
