import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { GoldRing } from "../components/GoldRing";
import { Kicker } from "../components/Kicker";
import { LightSweep } from "../components/LightSweep";
import { Particles } from "../components/Particles";
import { C, F } from "../theme";
import { clamp, rise } from "../lib";

export const Taste: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const t1 = rise(frame, fps, -6, 46);
  const t2 = rise(frame, fps, -20, 60);
  const t3 = rise(frame, fps, 4, 26);
  const zoom = interpolate(frame, [0, 120], [1.02, 1.1], clamp);
  const ribbon = interpolate(frame, [0, 60], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: "linear-gradient(145deg, #240604 0%, #5A0F0B 48%, #180302 100%)" }}>
      <div
        style={{
          position: "absolute",
          width: 1100,
          height: 1100,
          left: -120,
          top: 520,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(246,183,60,0.15), transparent 66%)",
          filter: "blur(10px)",
        }}
      />

      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, opacity: 0.22 }}
      >
        <path
          d="M -80 780 C 220 600, 420 980, 700 820 S 1120 980, 1180 1180"
          fill="none"
          stroke={C.cream}
          strokeWidth="110"
          strokeLinecap="round"
          strokeDasharray="1500"
          strokeDashoffset={1500 * (1 - ribbon)}
          opacity="0.32"
        />
      </svg>

      <Particles opacity={0.5} />
      <GoldRing
        size={940}
        stroke={C.gold}
        opacity={0.22}
        rotate={frame * 0.1}
        style={{ position: "absolute", left: 70, top: 620 }}
      />

      <div style={{ position: "absolute", left: 84, top: 126 }}>
        <Kicker color={C.goldLight} lineColor={C.goldLight} style={t1}>
          Vị ngọt đậm đà
        </Kicker>
      </div>

      <div
        style={{
          position: "absolute",
          left: 78,
          top: 182,
          fontFamily: F.sans,
          fontSize: 142,
          fontWeight: 900,
          lineHeight: 0.92,
          letterSpacing: -6,
          color: C.cream,
          ...t2,
        }}
      >
        NGỌT ĐẬM.
      </div>

      <div
        style={{
          position: "absolute",
          left: 80,
          top: 336,
          fontFamily: F.serif,
          fontSize: 138,
          fontWeight: 700,
          lineHeight: 0.96,
          letterSpacing: -3,
          color: C.gold,
          ...t2,
        }}
      >
        Đầu lưỡi.
      </div>

      <div
        style={{
          position: "absolute",
          left: 86,
          top: 520,
          fontFamily: F.sans,
          fontSize: 30,
          fontWeight: 500,
          color: "rgba(255,242,216,0.66)",
          ...t3,
        }}
      >
        Sánh mịn đến giọt cuối.
      </div>

      <div
        style={{
          position: "absolute",
          left: -30,
          top: 690,
          width: 1140,
          height: 1110,
          overflow: "hidden",
          transform: `scale(${zoom})`,
          transformOrigin: "50% 22%",
          maskImage: "linear-gradient(180deg, black 0%, black 78%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(180deg, black 0%, black 78%, transparent 100%)",
        }}
      >
        <Img
          src={staticFile("images/can-top.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 18%",
            filter: "saturate(1.08) contrast(1.04) drop-shadow(0 30px 50px rgba(0,0,0,0.45))",
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 520,
          background: "linear-gradient(180deg, rgba(24,3,2,0) 0%, rgba(24,3,2,0.92) 70%, #180302 100%)",
        }}
      />

      <LightSweep start={54} duration={22} from={-360} to={1200} opacity={0.26} color="255,242,216" />
    </AbsoluteFill>
  );
};
