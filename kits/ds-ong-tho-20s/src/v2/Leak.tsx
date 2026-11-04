import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { clamp } from "../lib";

const cuts = [90, 195, 360, 480];

export const Leaks: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {cuts.map((at, i) => {
        const o = interpolate(frame, [at - 2, at, at + 3, at + 11], [0, 0.55, 0.3, 0], clamp);
        return (
          <AbsoluteFill
            key={i}
            style={{
              opacity: o,
              mixBlendMode: "screen",
              zIndex: 40,
              pointerEvents: "none",
              background:
                "radial-gradient(circle at 62% 38%, rgba(255,205,140,0.95) 0%, rgba(255,120,55,0.35) 35%, transparent 70%)",
            }}
          />
        );
      })}
    </>
  );
};
