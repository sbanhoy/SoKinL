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
import { Particles } from "../components/Particles";
import { C, F } from "../theme";
import { clamp } from "../lib";

const Clock: React.FC<{ frame: number }> = ({ frame }) => {
  const rot = frame * 0.35;
  return (
    <div style={{ position: "absolute", top: 110, left: 82, width: 190, height: 190 }}>
      <svg width="190" height="190" viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}>
        <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(255,242,216,0.16)" strokeWidth="0.6" />
        <g transform={`rotate(${rot} 50 50)`}>
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={i}
              x1="50"
              y1="4"
              x2="50"
              y2={i % 3 === 0 ? 10 : 7}
              stroke={i === 0 ? C.gold : "rgba(255,242,216,0.45)"}
              strokeWidth={i === 0 ? 1.4 : 0.7}
              transform={`rotate(${i * 30} 50 50)`}
            />
          ))}
        </g>
        <circle cx="50" cy="50" r="2" fill={C.gold} />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: C.cream,
          fontFamily: F.sans,
          fontWeight: 800,
          fontSize: 40,
          letterSpacing: -1,
        }}
      >
        07:00
      </div>
      <div
        style={{
          position: "absolute",
          right: -6,
          top: -6,
          width: 16,
          height: 16,
          borderRadius: "50%",
          background: C.redBright,
          boxShadow: `0 0 22px ${C.redBright}`,
          opacity: 0.65 + Math.sin(frame * 0.25) * 0.25,
        }}
      />
    </div>
  );
};

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const can = spring({
    frame: Math.max(0, frame - 0),
    fps,
    config: { damping: 14, stiffness: 80, mass: 1.1 },
  });
  const line = interpolate(frame, [-8, 0], [0, 1], clamp);
  const title = spring({
    frame: Math.max(0, frame + 20),
    fps,
    config: { damping: 16, stiffness: 145, mass: 0.8 },
  });
  const sub = interpolate(frame, [14, 28], [0, 1], clamp);
  const clockIn = interpolate(frame, [0, 10], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 58%, #5B100C 0%, #240705 50%, #0C0202 100%)" }}>
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          left: 90,
          top: 400,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,120,40,0.16), transparent 65%)",
          filter: "blur(20px)",
        }}
      />
      <Particles opacity={0.5} />

      <div style={{ position: "absolute", inset: 0, opacity: clockIn }}>
        <Clock frame={frame} />
      </div>

      <div style={{ position: "absolute", left: 90, top: 360 }}>
        <Kicker style={{ opacity: line }}>Sữa đặc có đường · 380g</Kicker>
      </div>

      <div
        style={{
          position: "absolute",
          left: 88,
          top: 412,
          fontFamily: F.sans,
          fontSize: 46,
          fontWeight: 700,
          letterSpacing: 10,
          color: C.gold,
          opacity: line,
          transform: `translateY(${(1 - line) * 18}px)`,
        }}
      >
        SÁNG NAY,
      </div>

      <div
        style={{
          position: "absolute",
          left: 76,
          top: 474,
          fontFamily: F.sans,
          fontSize: 156,
          fontWeight: 900,
          lineHeight: 0.92,
          letterSpacing: -7,
          color: C.cream,
          transform: `translateY(${(1 - title) * 90}px) scale(${0.94 + title * 0.06})`,
          opacity: title,
          textShadow: "0 18px 50px rgba(0,0,0,0.45)",
        }}
      >
        ĐỪNG
        <br />
        <span style={{ color: C.gold }}>VỘI.</span>
      </div>

      <div
        style={{
          position: "absolute",
          left: 94,
          top: 806,
          width: 430,
          height: 2,
          background: "linear-gradient(90deg, rgba(246,183,60,0.9), rgba(246,183,60,0))",
          transform: `scaleX(${line})`,
          transformOrigin: "left",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 94,
          top: 836,
          fontFamily: F.sans,
          fontSize: 34,
          fontWeight: 600,
          color: "rgba(255,242,216,0.92)",
          lineHeight: 1.35,
          opacity: sub,
          transform: `translateY(${(1 - sub) * 24}px)`,
        }}
      >
        Một lon. Ba phút.
        <br />
        Cả ngày khác.
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: 1080,
          height: 950,
          transform: `translateY(${(1 - can) * 640}px) rotate(${-8 + can * 5}deg) scale(${0.94 + can * 0.06})`,
          transformOrigin: "50% 100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-end",
        }}
      >
        <div
          style={{
            position: "absolute",
            bottom: 40,
            width: 560,
            height: 54,
            borderRadius: "50%",
            background: "radial-gradient(ellipse, rgba(0,0,0,0.6), transparent 70%)",
            filter: "blur(12px)",
          }}
        />
        <Can height={820} />
      </div>

      <LightSweep start={20} duration={18} from={-300} to={1100} opacity={0.28} />
      <GoldRing
        size={880}
        opacity={0.08}
        rotate={frame * 0.12}
        style={{ position: "absolute", left: 100, top: 640 }}
      />
    </AbsoluteFill>
  );
};
