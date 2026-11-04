import React from "react";
import { useCurrentFrame } from "remotion";
import { C } from "../theme";

const P = Array.from({ length: 22 }, (_, i) => {
  const seed = (i * 9301 + 49297) % 233280;
  const r = seed / 233280;
  const r2 = ((i * 7919 + 104729) % 233280) / 233280;
  return {
    x: 40 + r * 1000,
    y: 80 + r2 * 1750,
    size: 3 + ((i * 7) % 9),
    speed: 0.25 + ((i * 13) % 17) / 30,
    phase: r * Math.PI * 2,
    star: i % 5 === 0,
    opacity: 0.18 + ((i * 3) % 10) / 35,
  };
});

export const Particles: React.FC<{ color?: string; opacity?: number }> = ({
  color = C.goldLight,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", opacity }}>
      {P.map((p, i) => {
        const y = ((p.y - frame * p.speed) % 1920 + 1920) % 1920;
        const x = p.x + Math.sin(frame * 0.02 + p.phase) * 18;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: p.size,
              height: p.size,
              borderRadius: p.star ? 0 : "50%",
              background: color,
              opacity: p.opacity,
              boxShadow: `0 0 ${p.size * 3}px ${color}`,
              transform: p.star ? "rotate(45deg)" : undefined,
            }}
          />
        );
      })}
    </div>
  );
};

export const Sparkles: React.FC<{ frame: number; count?: number }> = ({ frame, count = 10 }) => {
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const x = 100 + ((i * 137) % 880);
        const y = 300 + ((i * 211) % 1200);
        const p = (Math.sin(frame * 0.15 + i) + 1) / 2;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              fontSize: 18 + (i % 4) * 6,
              color: C.goldLight,
              opacity: p * 0.55,
              transform: `scale(${0.7 + p * 0.5})`,
            }}
          >
            ✦
          </div>
        );
      })}
    </div>
  );
};
