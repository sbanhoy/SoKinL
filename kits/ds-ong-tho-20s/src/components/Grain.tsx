import React from "react";
import { AbsoluteFill } from "remotion";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="4" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)" opacity="0.55"/></svg>`;
const noise = `data:image/svg+xml,${encodeURIComponent(svg)}`;

export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.085 }) => {
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity,
        mixBlendMode: "overlay",
        backgroundImage: `url("${noise}")`,
        backgroundSize: "260px 260px",
        zIndex: 50,
      }}
    />
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.72 }) => {
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        zIndex: 49,
        background: `radial-gradient(ellipse at 50% 45%, transparent 42%, rgba(0,0,0,${strength}) 100%)`,
      }}
    />
  );
};

export const FrameBorder: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      zIndex: 48,
      border: "1px solid rgba(255, 217, 138, 0.18)",
      inset: 26,
    }}
  />
);
