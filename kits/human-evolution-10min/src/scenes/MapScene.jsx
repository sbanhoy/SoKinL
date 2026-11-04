// Map scene — migration route animation (CONTRACTS §2.6).
// Uses public/images/map-base.jpg when media-scout has delivered it, otherwise a stylised
// graticule + continent glow fallback so the scene always renders.
import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {COLORS, EASE, FONTS, GRADE} from '../theme';
import {CONTINENT_GLOWS, lookupPlace} from './mapGazetteer';

const PAD = {left: 150, right: 150, top: 200, bottom: 130};
const LON = {min: -180, max: 180};
const LAT = {min: -58, max: 78};
const W = 1920;
const H = 1080;

const project = ({lon, lat}) => ({
  x: PAD.left + ((lon - LON.min) / (LON.max - LON.min)) * (W - PAD.left - PAD.right),
  y: PAD.top + ((LAT.max - lat) / (LAT.max - LAT.min)) * (H - PAD.top - PAD.bottom),
});

const GRATICULE = (() => {
  const lines = [];
  for (let lon = -180; lon <= 180; lon += 30) {
    const a = project({lon, lat: LAT.max});
    const b = project({lon, lat: LAT.min});
    lines.push({key: `lon-${lon}`, x1: a.x, y1: a.y, x2: b.x, y2: b.y, major: lon % 60 === 0});
  }
  for (let lat = -60; lat <= 75; lat += 15) {
    const a = project({lon: LON.min, lat});
    const b = project({lon: LON.max, lat});
    lines.push({key: `lat-${lat}`, x1: a.x, y1: a.y, x2: b.x, y2: b.y, major: lat % 30 === 0});
  }
  return lines;
})();

const quadPoint = (p0, ctrl, p1, t) => ({
  x: (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * ctrl.x + t * t * p1.x,
  y: (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * ctrl.y + t * t * p1.y,
});

const buildRoute = (from, to, index) => {
  const p0 = project(from);
  const p1 = project(to);
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const dist = Math.hypot(dx, dy) || 1;
  const sign = index % 2 === 0 ? 1 : -1;
  const ctrl = {
    x: (p0.x + p1.x) / 2 + (-dy / dist) * dist * 0.16 * sign,
    y: (p0.y + p1.y) / 2 + (dx / dist) * dist * 0.16 * sign,
  };
  let length = 0;
  let prev = p0;
  for (let i = 1; i <= 24; i += 1) {
    const next = quadPoint(p0, ctrl, p1, i / 24);
    length += Math.hypot(next.x - prev.x, next.y - prev.y);
    prev = next;
  }
  const angle = (Math.atan2(p1.y - ctrl.y, p1.x - ctrl.x) * 180) / Math.PI;
  return {
    p0,
    p1,
    ctrl,
    length,
    angle,
    d: `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${ctrl.x.toFixed(1)} ${ctrl.y.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`,
  };
};

export const MapScene = ({shot, hasMapBase, durationFrames}) => {
  const frame = useCurrentFrame();
  const data = shot.shot?.sceneData || {};
  const routesIn = Array.isArray(data.routes) ? data.routes : [];
  const title = data.title || '';

  const routes = routesIn
    .map((route, index) => {
      const from = lookupPlace(route.from);
      const to = lookupPlace(route.to);
      if (!from || !to) return null;
      return {
        ...buildRoute(from, to, index),
        from,
        to,
        year: route.year || '',
        index,
      };
    })
    .filter(Boolean);

  const D = Math.max(30, durationFrames || 300);
  const animStart = D * 0.12;
  const animEnd = D * 0.86;
  const count = Math.max(1, routes.length);
  const stagger = count > 1 ? ((animEnd - animStart) * 0.32) / (count - 1) : 0;
  const routeDur = Math.max(16, animEnd - animStart - stagger * (count - 1));
  const fadeIn = interpolate(frame, [0, 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fadeOut = interpolate(frame, [D - 14, D], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // unique destination/source nodes for labels
  const nodes = [];
  for (const route of routes) {
    if (!nodes.find((node) => node.key === route.from.name)) nodes.push({key: route.from.name, point: route.p0});
    if (!nodes.find((node) => node.key === route.to.name)) nodes.push({key: route.to.name, point: route.p1});
  }

  return (
    <AbsoluteFill style={{background: COLORS.bgDeep, opacity: Math.min(fadeIn, fadeOut)}}>
      {/* fallback "earth" glow when no raster map is available */}
      {hasMapBase ? (
        <>
          <Img
            src={staticFile('images/map-base.jpg')}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'saturate(0.32) brightness(0.52) contrast(1.08)',
              // push the plate's own rounded border outside the frame
              transform: 'scale(1.06)',
            }}
          />
          <AbsoluteFill style={{background: 'rgba(7,9,8,0.30)'}} />
          <AbsoluteFill style={{background: 'radial-gradient(78% 82% at 50% 46%, rgba(47,69,71,0.22) 0%, rgba(7,9,8,0.55) 100%)'}} />
        </>
      ) : (
        <AbsoluteFill style={{background: 'radial-gradient(90% 90% at 50% 45%, #0e1414 0%, #070908 78%)'}}>
          {CONTINENT_GLOWS.map((glow) => {
            const p = project(glow);
            const rx = (glow.rx / (LON.max - LON.min)) * (W - PAD.left - PAD.right);
            const ry = (glow.ry / (LAT.max - LAT.min)) * (H - PAD.top - PAD.bottom);
            return (
              <div
                key={`${glow.lon}-${glow.lat}`}
                style={{
                  position: 'absolute',
                  left: p.x - rx,
                  top: p.y - ry,
                  width: rx * 2,
                  height: ry * 2,
                  borderRadius: '50%',
                  background:
                    'radial-gradient(closest-side, rgba(201,162,39,0.11) 0%, rgba(47,69,71,0.16) 45%, rgba(0,0,0,0) 100%)',
                }}
              />
            );
          })}
        </AbsoluteFill>
      )}

      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {/* graticule */}
        {GRATICULE.map((line) => (
          <line
            key={line.key}
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            stroke={line.major ? 'rgba(237,230,214,0.10)' : 'rgba(237,230,214,0.045)'}
            strokeWidth={1}
          />
        ))}
        <line
          x1={PAD.left}
          y1={project({lon: 0, lat: 0}).y}
          x2={W - PAD.right}
          y2={project({lon: 0, lat: 0}).y}
          stroke="rgba(201,162,39,0.14)"
          strokeWidth={1}
          strokeDasharray="3 12"
        />

        {/* corner brackets — diagram framing */}
        {[
          {x: PAD.left, y: PAD.top - 40, sx: 1, sy: 1},
          {x: W - PAD.right, y: PAD.top - 40, sx: -1, sy: 1},
          {x: PAD.left, y: H - PAD.bottom + 40, sx: 1, sy: -1},
          {x: W - PAD.right, y: H - PAD.bottom + 40, sx: -1, sy: -1},
        ].map((corner, index) => (
          <path
            key={`corner-${index}`}
            d={`M ${corner.x} ${corner.y + 22 * corner.sy} L ${corner.x} ${corner.y} L ${corner.x + 22 * corner.sx} ${corner.y}`}
            fill="none"
            stroke="rgba(201,162,39,0.42)"
            strokeWidth={1.5}
          />
        ))}

        {/* routes */}
        {routes.map((route) => {
          const progress = interpolate(
            frame,
            [animStart + route.index * stagger, animStart + route.index * stagger + routeDur],
            [0, 1],
            {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(...EASE.inOut)},
          );
          const dash = route.length;
          return (
            <g key={`route-${route.index}`}>
              <path
                d={route.d}
                fill="none"
                stroke="rgba(237,230,214,0.16)"
                strokeWidth={2}
                strokeDasharray="3 10"
              />
              <path
                d={route.d}
                fill="none"
                stroke="rgba(255,194,26,0.20)"
                strokeWidth={7}
                strokeLinecap="round"
                strokeDasharray={`${dash} ${dash}`}
                strokeDashoffset={dash * (1 - progress)}
              />
              <path
                d={route.d}
                fill="none"
                stroke={COLORS.accent}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeDasharray={`${dash} ${dash}`}
                strokeDashoffset={dash * (1 - progress)}
              />
              {progress > 0.97 ? (
                <g opacity={interpolate(progress, [0.97, 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}>
                  <circle cx={route.p1.x} cy={route.p1.y} r={16} fill="rgba(255,194,26,0.14)" />
                  <circle cx={route.p1.x} cy={route.p1.y} r={5} fill={COLORS.accent} />
                </g>
              ) : null}
            </g>
          );
        })}

        {/* nodes + labels */}
        {nodes.map((node, index) => {
          const pulse = 1 + 0.18 * Math.sin(frame / 7 + index);
          const hit = routes.some(
            (route) =>
              (route.from.name === node.key || route.to.name === node.key) &&
              frame >= animStart + route.index * stagger,
          );
          const labelOnRight = node.point.x < W - PAD.right - 260;
          return (
            <g key={node.key} opacity={hit ? 1 : 0.28}>
              <circle cx={node.point.x} cy={node.point.y} r={9 * pulse} fill="rgba(255,194,26,0.10)" />
              <circle cx={node.point.x} cy={node.point.y} r={3.4} fill={COLORS.ink} />
              <circle cx={node.point.x} cy={node.point.y} r={7} fill="none" stroke="rgba(237,230,214,0.28)" strokeWidth={1} />
              <text
                x={node.point.x + (labelOnRight ? 16 : -16)}
                y={node.point.y - 12}
                textAnchor={labelOnRight ? 'start' : 'end'}
                fill="rgba(237,230,214,0.9)"
                style={{
                  fontFamily: FONTS.caps,
                  fontWeight: 600,
                  fontSize: 20,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  paintOrder: 'stroke',
                  stroke: 'rgba(7,9,8,0.7)',
                  strokeWidth: 3,
                }}
              >
                {node.key}
              </text>
            </g>
          );
        })}

        {/* year labels at each destination once its route lands */}
        {routes.map((route) => {
          const progress = interpolate(
            frame,
            [animStart + route.index * stagger, animStart + route.index * stagger + routeDur],
            [0, 1],
            {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
          );
          if (progress < 0.8 || !route.year) return null;
          const opacity = interpolate(progress, [0.8, 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          const labelOnRight = route.p1.x < W - PAD.right - 260;
          return (
            <text
              key={`year-${route.index}`}
              x={route.p1.x + (labelOnRight ? 16 : -16)}
              y={route.p1.y + 14}
              textAnchor={labelOnRight ? 'start' : 'end'}
              opacity={opacity}
              fill={COLORS.accent}
              style={{
                fontFamily: FONTS.caps,
                fontWeight: 600,
                fontSize: 18,
                letterSpacing: '0.12em',
                paintOrder: 'stroke',
                stroke: 'rgba(7,9,8,0.75)',
                strokeWidth: 3,
              }}
            >
              {route.year}
            </text>
          );
        })}
      </svg>

      {/* header */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 96,
          textAlign: 'center',
          opacity: fadeIn,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.caps,
            fontWeight: 600,
            fontSize: 19,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: COLORS.amber,
          }}
        >
          Bản đồ di cư
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: FONTS.serif,
            fontWeight: 700,
            fontSize: 48,
            color: COLORS.ink,
            textShadow: '0 4px 24px rgba(0,0,0,0.8)',
          }}
        >
          {title}
        </div>
      </div>

      {/* legend */}
      <div
        style={{
          position: 'absolute',
          left: PAD.left,
          bottom: 74,
          display: 'flex',
          gap: 30,
          alignItems: 'center',
          fontFamily: FONTS.caps,
          fontWeight: 600,
          fontSize: 16,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: COLORS.inkDim,
          opacity: fadeIn,
        }}
      >
        <span style={{display: 'flex', alignItems: 'center', gap: 10}}>
          <span style={{width: 8, height: 8, borderRadius: '50%', background: COLORS.accent}} />
          Điểm mốc
        </span>
        <span style={{display: 'flex', alignItems: 'center', gap: 10}}>
          <span style={{width: 34, height: 2, background: COLORS.accent, opacity: 0.9}} />
          Tuyến di cư
        </span>
      </div>
    </AbsoluteFill>
  );
};
