import React from "react";
import { spring } from "remotion";

export const MaskText: React.FC<{
  children: React.ReactNode;
  frame: number;
  fps: number;
  start?: number;
  style?: React.CSSProperties;
  innerStyle?: React.CSSProperties;
}> = ({ children, frame, fps, start = 0, style, innerStyle }) => {
  const p = spring({
    frame: Math.max(0, frame - start),
    fps,
    config: { damping: 18, stiffness: 120, mass: 0.8 },
  });
  return (
    <div style={{ overflow: "hidden", paddingTop: 30, paddingBottom: 30, marginTop: -30, marginBottom: -30, ...style }}>
      <div
        style={{
          transform: `translateY(${(1 - p) * 108}%)`,
          opacity: Math.min(1, p * 1.5),
          ...innerStyle,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const FadeText: React.FC<{
  children: React.ReactNode;
  frame: number;
  fps: number;
  start?: number;
  style?: React.CSSProperties;
}> = ({ children, frame, fps, start = 0, style }) => {
  const p = spring({
    frame: Math.max(0, frame - start),
    fps,
    config: { damping: 20, stiffness: 90 },
  });
  return <div style={{ opacity: p, ...style }}>{children}</div>;
};
