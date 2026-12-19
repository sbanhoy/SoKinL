// Style 04 · /GLOBE — kit bylucus, dựng theo «quality brief»:
// chiều sâu thật, nhiều lớp chuyển động cùng lúc, chuyển động vượt nhẹ rồi lắng,
// nhãn nhỏ chi tiết, không khung nào đứng yên, đọc được dưới 3 giây.
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { geoContains, geoDistance, geoInterpolate, geoOrthographic, geoPath, geoGraticule10 } from "d3-geo";
import { feature } from "topojson-client";
import land110 from "world-atlas/land-110m.json";
import { z } from "zod";

export const globeSchema = z.object({
  fromName: z.string(),
  fromLat: z.number(),
  fromLon: z.number(),
  toName: z.string(),
  toLat: z.number(),
  toLon: z.number(),
  line: z.string(),
});
export type GlobeProps = z.infer<typeof globeSchema>;

const ORANGE = "#FF6A1A";
const INK = "#E9EEF5";
const MUTED = "rgba(233,238,245,0.55)";
const BG = "#05070C";
const MONO = "Menlo, 'SF Mono', monospace";

const fontFace = `@font-face{font-family:'InterV';src:url(${staticFile("fonts/inter-var.ttf")}) format('truetype');font-weight:100 900;}`;

// Lưới chấm đất liền: tính 1 lần cho mỗi tab render.
const useLandDots = () =>
  useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const land = feature(land110 as any, (land110 as any).objects.land);
    const dots: [number, number][] = [];
    const step = 1.25;
    for (let lat = -84; lat <= 84; lat += step) {
      const lonStep = step / Math.max(0.25, Math.cos((lat * Math.PI) / 180));
      for (let lon = -180; lon < 180; lon += lonStep) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if (geoContains(land as any, [lon, lat])) dots.push([lon, lat]);
      }
    }
    return dots;
  }, []);

const haversineKm = (a: [number, number], b: [number, number]) => geoDistance(a, b) * 6371.0088;

export const Globe: React.FC<GlobeProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const dots = useLandDots();

  const A: [number, number] = [p.fromLon, p.fromLat];
  const B: [number, number] = [p.toLon, p.toLat];
  const mid = geoInterpolate(A, B)(0.5);
  const km = haversineKm(A, B);

  // Camera: xoay từ xa vào vùng, zoom có vượt nhẹ rồi lắng (spring damping thấp).
  const camT = interpolate(frame, [0, 54], [0, 1], { extrapolateRight: "clamp", easing: Easing.bezier(0.6, 0, 0.2, 1) });
  const zoomS = spring({ frame: frame - 18, fps, config: { damping: 11, stiffness: 70, mass: 0.9 } });
  const drift = frame * 0.06; // không bao giờ đứng yên
  const rotLon = interpolate(camT, [0, 1], [-mid[0] + 95, -mid[0]]) + drift;
  const rotLat = interpolate(camT, [0, 1], [-mid[1] + 25, -mid[1] - 6]);
  const baseR = 430;
  const R = baseR * interpolate(zoomS, [0, 1], [0.78, 1.55]);
  const cx = width / 2;
  const cy = height * 0.47;

  const proj = geoOrthographic().scale(R).translate([cx, cy]).rotate([rotLon, rotLat]).clipAngle(90);
  const path = geoPath(proj);
  const center: [number, number] = [-rotLon, -rotLat];

  // Arc nâng lên khỏi mặt cầu, tự vẽ.
  const arcT = interpolate(frame, [34, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.45, 0, 0.15, 1) });
  const gi = geoInterpolate(A, B);
  const N = 90;
  const arcPts: { x: number; y: number }[] = [];
  for (let i = 0; i <= Math.round(N * arcT); i++) {
    const t = i / N;
    const g = gi(t);
    const pt = geoOrthographic().scale(R).translate([cx, cy]).rotate([rotLon, rotLat])(g);
    if (!pt) continue;
    const lift = 1 + 0.16 * Math.sin(Math.PI * t);
    arcPts.push({ x: cx + (pt[0] - cx) * lift, y: cy + (pt[1] - cy) * lift });
  }
  const arcD = arcPts.map((q, i) => `${i ? "L" : "M"}${q.x.toFixed(1)},${q.y.toFixed(1)}`).join("");
  const head = arcPts[arcPts.length - 1];

  const pA = proj(A);
  const pB = proj(B);

  // Đếm km: chạy theo arc, vượt nhẹ.
  const kmShown = Math.round(km * interpolate(frame, [36, 74], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }));

  const pulse = (delay: number) => {
    const t = ((frame - delay) % 30) / 30;
    return frame < delay ? 0 : t;
  };

  const labelIn = (delay: number) => spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 140 } });

  const L1 = labelIn(30);
  const L2 = labelIn(68);
  const T = labelIn(8);
  const K = labelIn(40);
  const outro = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });

  const visible = dots.filter((d) => geoDistance(d, center) < Math.PI / 2 - 0.02);

  return (
    <AbsoluteFill style={{ background: BG, fontFamily: "InterV, sans-serif", opacity: outro }}>
      <style>{fontFace}</style>

      {/* Lớp 1: sao trôi chậm (parallax) */}
      <svg width={width} height={height} style={{ position: "absolute" }}>
        {Array.from({ length: 140 }).map((_, i) => {
          const sx = ((i * 7919) % width + frame * (0.15 + (i % 5) * 0.08)) % width;
          const sy = (i * 104729) % height;
          return <circle key={i} cx={sx} cy={sy} r={(i % 3) * 0.5 + 0.6} fill={INK} opacity={0.08 + (i % 4) * 0.05} />;
        })}
      </svg>

      {/* Lớp 2: quầng khí quyển + quả cầu */}
      <svg width={width} height={height} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="atmo" cx="50%" cy="50%" r="50%">
            <stop offset="78%" stopColor="#3A6BFF" stopOpacity="0" />
            <stop offset="88%" stopColor="#3A6BFF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#3A6BFF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sphere" cx="38%" cy="32%" r="75%">
            <stop offset="0%" stopColor="#16223A" />
            <stop offset="70%" stopColor="#0A1020" />
            <stop offset="100%" stopColor="#05070C" />
          </radialGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <circle cx={cx} cy={cy} r={R * 1.14} fill="url(#atmo)" />
        <circle cx={cx} cy={cy} r={R} fill="url(#sphere)" />
        <path d={path(geoGraticule10()) ?? ""} stroke={INK} strokeOpacity={0.06} fill="none" strokeWidth={1} />
        {visible.map((d, i) => {
          const q = proj(d);
          if (!q) return null;
          // chấm gần mép nhỏ + mờ hơn → cảm giác cầu thật
          const edge = 1 - geoDistance(d, center) / (Math.PI / 2);
          return <circle key={i} cx={q[0]} cy={q[1]} r={1.1 + edge * 2.1 * (R / baseR / 1.3)} fill={INK} opacity={0.18 + edge * 0.55} />;
        })}

        {/* Arc cam */}
        {arcPts.length > 1 && (
          <>
            <path d={arcD} stroke={ORANGE} strokeWidth={5} fill="none" strokeLinecap="round" filter="url(#glow)" />
            <circle cx={head.x} cy={head.y} r={7} fill="#fff" filter="url(#glow)" />
          </>
        )}

        {/* Chấm đầu/cuối nhịp đập */}
        {[{ pt: pA, d: 30 }, { pt: pB, d: 68 }].map(({ pt, d }, i) =>
          pt && frame >= d ? (
            <g key={i}>
              <circle cx={pt[0]} cy={pt[1]} r={8 + pulse(d) * 34} fill="none" stroke={ORANGE} strokeWidth={2.5} opacity={1 - pulse(d)} />
              <circle cx={pt[0]} cy={pt[1]} r={8 * labelIn(d)} fill={ORANGE} />
            </g>
          ) : null,
        )}
      </svg>

      {/* Lớp 3: nhãn số có đường dẫn */}
      {pA && <PinLabel x={pA[0]} y={pA[1]} s={L1} n="01" name={p.fromName} sub={`${p.fromLat.toFixed(4)}° N · ${p.fromLon.toFixed(4)}° E`} side="left" />}
      {pB && <PinLabel x={pB[0]} y={pB[1]} s={L2} n="02" name={p.toName} sub={`${p.toLat.toFixed(4)}° N · ${p.toLon.toFixed(4)}° E`} side="right" />}

      {/* Lớp 4: tiêu đề trên + bộ đếm km dưới */}
      <div style={{ position: "absolute", top: 150, left: 80, right: 80, transform: `translateY(${(1 - T) * 30}px)`, opacity: T }}>
        <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: 6, color: ORANGE }}>04 · /GLOBE</div>
        <div style={{ height: 1, background: "rgba(233,238,245,0.18)", margin: "18px 0", width: `${T * 100}%` }} />
        <div style={{ fontFamily: MONO, fontSize: 20, color: MUTED, letterSpacing: 2 }}>GREAT-CIRCLE · WGS84 · R=6371 KM</div>
      </div>

      <div style={{ position: "absolute", bottom: 260, left: 0, right: 0, textAlign: "center", opacity: K, transform: `scale(${0.9 + K * 0.1})` }}>
        <div style={{ fontSize: 168, fontWeight: 800, color: INK, letterSpacing: -6, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
          {kmShown.toLocaleString("vi-VN")}
          <span style={{ fontSize: 64, fontWeight: 500, color: ORANGE, marginLeft: 14, letterSpacing: 0 }}>km</span>
        </div>
        <div style={{ marginTop: 26, fontSize: 40, fontWeight: 500, color: MUTED, opacity: L2 }}>{p.line}</div>
      </div>

      {/* Vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 47%, transparent 55%, rgba(0,0,0,0.75) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

const PinLabel: React.FC<{ x: number; y: number; s: number; n: string; name: string; sub: string; side: "left" | "right" }> = ({ x, y, s, n, name, sub, side }) => {
  const dx = side === "left" ? -1 : 1;
  const len = (side === "right" ? 70 : 150) * s;
  const ex = x + dx * len;
  const ey = y - 90 * s;
  return (
    <>
      <svg style={{ position: "absolute", inset: 0 }} width="100%" height="100%">
        <polyline points={`${x},${y} ${x + dx * 40 * s},${ey} ${ex},${ey}`} fill="none" stroke={INK} strokeOpacity={0.7} strokeWidth={1.5} />
      </svg>
      <div
        style={{
          position: "absolute",
          top: ey - 112,
          left: side === "right" ? ex + 12 : undefined,
          right: side === "left" ? 1080 - ex + 12 : undefined,
          textAlign: side === "left" ? "right" : "left",
          opacity: s,
          transform: `translateY(${(1 - s) * 16}px)`,
          whiteSpace: "nowrap",
        }}
      >
        <div style={{ display: "inline-block", fontFamily: MONO, fontSize: 20, color: BG, background: ORANGE, padding: "3px 8px", borderRadius: 4 }}>{n}</div>
        <div style={{ fontSize: 40, fontWeight: 700, color: INK, marginTop: 6 }}>{name}</div>
        <div style={{ fontFamily: MONO, fontSize: 18, color: MUTED, marginTop: 2 }}>{sub}</div>
      </div>
    </>
  );
};
