import { spring } from "remotion";

export const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export const rise = (
  frame: number,
  fps: number,
  start: number,
  distance = 46,
  config = { damping: 16, stiffness: 120, mass: 0.8 }
) => {
  const local = Math.max(0, frame - start);
  const p = spring({ frame: local, fps, config });
  return {
    opacity: p,
    transform: `translateY(${(1 - p) * distance}px)`,
  };
};

export const pop = (frame: number, fps: number, start: number) => {
  const local = Math.max(0, frame - start);
  const p = spring({
    frame: local,
    fps,
    config: { damping: 11, stiffness: 190, mass: 0.7 },
  });
  return { opacity: Math.min(1, p * 1.25), transform: `scale(${0.86 + p * 0.14})` };
};

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
