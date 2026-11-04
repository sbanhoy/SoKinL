import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "../lib";
import { C } from "../theme";

export const CoffeeGlass: React.FC<{ width?: number; height?: number }> = ({
  width = 430,
  height = 650,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pour = interpolate(frame, [4, 34], [0, 1], clamp);
  const fill = interpolate(frame, [8, 50], [0, 1], clamp);
  const stir = frame > 70 ? Math.sin((frame - 70) * 0.22) * 9 : 0;
  const foam = interpolate(frame, [60, 90], [0, 1], clamp);

  const milkH = 16 + 12 * fill;
  const coffeeH = 42 + 8 * fill;

  const ice = [
    { left: 52, top: 380, size: 92, rot: -18, at: 48 },
    { left: 214, top: 418, size: 78, rot: 14, at: 54 },
    { left: 136, top: 320, size: 84, rot: 8, at: 60 },
  ];

  return (
    <div style={{ width, height, position: "relative" }}>
      {/* shadow */}
      <div
        style={{
          position: "absolute",
          bottom: -34,
          left: 42,
          width: width - 84,
          height: 38,
          borderRadius: "50%",
          background: "rgba(0,0,0,0.55)",
          filter: "blur(18px)",
        }}
      />

      {/* glass body */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "26px 26px 74px 74px",
          border: "10px solid rgba(255,255,255,0.55)",
          borderTop: "7px solid rgba(255,255,255,0.78)",
          overflow: "hidden",
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 60%, rgba(255,255,255,0.05) 100%)",
          boxShadow:
            "inset 0 0 55px rgba(255,255,255,0.10), inset -20px 0 40px rgba(255,255,255,0.06), 0 30px 60px rgba(0,0,0,0.35)",
        }}
      >
        {/* condensed milk at bottom */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: `${milkH}%`,
            background: "linear-gradient(180deg, #F7E3BD 0%, #E5BC82 60%, #C88B4C 100%)",
          }}
        />
        {/* coffee */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: `${milkH}%`,
            height: `${coffeeH}%`,
            background:
              "linear-gradient(180deg, #6B3216 0%, #4A1F0E 35%, #2E1008 100%)",
          }}
        />
        {/* crema / foam */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: `${milkH + coffeeH}%`,
            height: `${6 * foam}%`,
            background: "linear-gradient(180deg, #D8A46A 0%, #8A4A25 100%)",
            opacity: 0.85,
          }}
        />

        {/* swirl */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "44%",
            width: 300,
            height: 300,
            marginLeft: -150,
            marginTop: -150,
            borderRadius: "50%",
            background:
              "conic-gradient(from 0deg, rgba(247,227,189,0.0), rgba(247,227,189,0.55), rgba(180,107,53,0.0), rgba(247,227,189,0.35), rgba(247,227,189,0.0))",
            filter: "blur(3px)",
            opacity: 0.55,
            transform: `rotate(${frame * 5}deg)`,
          }}
        />

        {/* ice cubes */}
        {ice.map((c, i) => {
          const p = interpolate(frame, [c.at, c.at + 14], [0, 1], clamp);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: c.left,
                top: c.top,
                width: c.size,
                height: c.size,
                borderRadius: 20,
                border: "3px solid rgba(255,255,255,0.55)",
                background:
                  "linear-gradient(135deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.08) 45%, rgba(255,255,255,0.22) 100%)",
                boxShadow: "inset 0 0 18px rgba(255,255,255,0.25)",
                transform: `translateY(${(1 - p) * -240}px) rotate(${c.rot + (1 - p) * 40}deg)`,
                opacity: p * 0.9,
              }}
            />
          );
        })}

        {/* bubbles */}
        {Array.from({ length: 9 }).map((_, i) => {
          const bx = 50 + ((i * 83) % 320);
          const by = 470 - ((frame * (1.2 + (i % 3) * 0.4) + i * 40) % 330);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: bx,
                top: by,
                width: 5 + (i % 3) * 2,
                height: 5 + (i % 3) * 2,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.5)",
                opacity: 0.45,
              }}
            />
          );
        })}

        {/* glass shine */}
        <div
          style={{
            position: "absolute",
            left: 24,
            top: 18,
            width: 34,
            height: "82%",
            borderRadius: 20,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.42), rgba(255,255,255,0.02))",
            filter: "blur(2px)",
            opacity: 0.5,
          }}
        />
      </div>

      {/* pour stream */}
      <div
        style={{
          position: "absolute",
          left: width * 0.54,
          top: -230,
          width: 24,
          height: 240,
          borderRadius: 16,
          background:
            "linear-gradient(180deg, rgba(247,227,189,0) 0%, rgba(247,227,189,0.9) 35%, #F7E3BD 100%)",
          opacity: pour > 0.35 && pour < 0.98 ? 0.85 : 0,
          transform: `scaleY(${pour})`,
          transformOrigin: "top",
          filter: "blur(0.5px)",
        }}
      />
      {/* splash */}
      <div
        style={{
          position: "absolute",
          left: width * 0.42,
          top: 22,
          width: width * 0.34,
          height: 18,
          borderRadius: "50%",
          background: "rgba(247,227,189,0.75)",
          opacity: pour > 0.3 && pour < 0.98 ? 0.55 : 0,
          filter: "blur(3px)",
        }}
      />

      {/* stirrer */}
      <div
        style={{
          position: "absolute",
          right: 74,
          top: -82,
          width: 10,
          height: 520,
          borderRadius: 10,
          background: "linear-gradient(180deg, #FFE3A8, #C98A31)",
          transform: `rotate(${22 + stir}deg)`,
          transformOrigin: "bottom center",
          boxShadow: "0 0 12px rgba(255,200,110,0.25)",
        }}
      >
        <div
          style={{
            position: "absolute",
            bottom: -14,
            left: -7,
            width: 24,
            height: 32,
            borderRadius: "50%",
            background: "linear-gradient(180deg, #FFE3A8, #B97A2B)",
          }}
        />
      </div>

      {/* rim highlight */}
      <div
        style={{
          position: "absolute",
          top: -2,
          left: 10,
          right: 10,
          height: 9,
          borderRadius: 9,
          background: "rgba(255,255,255,0.8)",
          filter: "blur(1px)",
          opacity: 0.7,
        }}
      />
    </div>
  );
};
