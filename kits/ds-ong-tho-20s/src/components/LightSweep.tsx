import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { clamp } from "../lib";

export const LightSweep: React.FC<{
  start: number;
  duration?: number;
  from?: number;
  to?: number;
  width?: number;
  opacity?: number;
  angle?: number;
  color?: string;
}> = ({
  start,
  duration = 18,
  from = -350,
  to = 1150,
  width = 220,
  opacity = 0.34,
  angle = -18,
  color = "255,242,216",
}) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [start, start + duration], [from, to], clamp);
  const o = interpolate(frame, [start, start + 4, start + duration - 4, start + duration], [0, opacity, opacity, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top: -200,
        left: x,
        width,
        height: 2300,
        transform: `rotate(${angle}deg)`,
        background: `linear-gradient(90deg, rgba(${color},0) 0%, rgba(${color},${o}) 45%, rgba(${color},0) 100%)`,
        filter: "blur(10px)",
        pointerEvents: "none",
      }}
    />
  );
};
