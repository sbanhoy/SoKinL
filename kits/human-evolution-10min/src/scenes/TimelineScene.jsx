// Timeline scene — horizontal axis + animated chapter markers (CONTRACTS §2.6).
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONTS} from '../theme';
import {FadeUp} from '../components/KineticText';

const AXIS = {x1: 250, x2: 1670, y: 640};

export const TimelineScene = ({shot, durationFrames}) => {
  const frame = useCurrentFrame();
  const data = shot.shot?.sceneData || {};
  const markers = Array.isArray(data.markers) ? data.markers : [];
  const title = data.title || '';
  const D = Math.max(30, durationFrames || 300);

  const fadeIn = interpolate(frame, [0, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fadeOut = interpolate(frame, [D - 12, D], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const axisGrow = interpolate(frame, [6, 34], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(...EASE.inOut),
  });
  const axisEnd = AXIS.x1 + (AXIS.x2 - AXIS.x1) * axisGrow;

  const count = Math.max(1, markers.length);
  const step = (AXIS.x2 - AXIS.x1 - 40) / Math.max(1, count - 1);
  const staggerStart = 18;
  const stagger = Math.min(6.5, Math.max(3, (D * 0.42) / count));

  return (
    <AbsoluteFill style={{background: COLORS.bg, opacity: Math.min(fadeIn, fadeOut)}}>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(70% 80% at 50% 46%, rgba(47,69,71,0.26) 0%, rgba(7,9,8,0) 72%)',
        }}
      />

      {/* header */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 104, textAlign: 'center', opacity: fadeIn}}>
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
          Dòng thời gian
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: FONTS.serif,
            fontWeight: 700,
            fontSize: 48,
            color: COLORS.ink,
          }}
        >
          {title}
        </div>
      </div>

      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {/* faint full track */}
        <line
          x1={AXIS.x1}
          y1={AXIS.y}
          x2={AXIS.x2}
          y2={AXIS.y}
          stroke="rgba(237,230,214,0.10)"
          strokeWidth={1}
        />
        {/* bright animated track */}
        <line
          x1={AXIS.x1}
          y1={AXIS.y}
          x2={axisEnd}
          y2={AXIS.y}
          stroke="rgba(201,162,39,0.55)"
          strokeWidth={1.6}
        />
        {[AXIS.x1, AXIS.x2].map((x, index) => (
          <rect
            key={`cap-${index}`}
            x={x - 3}
            y={AXIS.y - 3}
            width={6}
            height={6}
            fill="rgba(201,162,39,0.7)"
            transform={`rotate(45 ${x} ${AXIS.y})`}
          />
        ))}

        {markers.map((marker, index) => {
          const x = AXIS.x1 + 20 + step * index;
          const appear = staggerStart + index * stagger;
          const p = interpolate(frame, [appear, appear + 16], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.bezier(...EASE.out),
          });
          if (p <= 0) return null;
          const above = index % 2 === 0;
          const tickDir = above ? -1 : 1;
          const tickLength = 40 * p;
          const labelY = AXIS.y + tickDir * (58 + (above ? 0 : 26));
          return (
            <g key={`marker-${index}`} opacity={p}>
              <line
                x1={x}
                y1={AXIS.y}
                x2={x}
                y2={AXIS.y + tickDir * tickLength}
                stroke="rgba(237,230,214,0.34)"
                strokeWidth={1}
              />
              <circle cx={x} cy={AXIS.y} r={13 * p} fill="rgba(255,194,26,0.10)" />
              <circle cx={x} cy={AXIS.y} r={4.4 * p} fill={COLORS.accent} />
              <text
                x={x}
                y={labelY}
                textAnchor="middle"
                fill="rgba(237,230,214,0.94)"
                style={{
                  fontFamily: FONTS.sans,
                  fontWeight: 600,
                  fontSize: 25,
                  letterSpacing: '0.01em',
                }}
              >
                {marker.label}
              </text>
              {marker.year ? (
                <text
                  x={x}
                  y={labelY + (above ? -34 : 34)}
                  textAnchor="middle"
                  fill={COLORS.accent}
                  style={{
                    fontFamily: FONTS.caps,
                    fontWeight: 600,
                    fontSize: 18,
                    letterSpacing: '0.1em',
                  }}
                >
                  {marker.year}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>

      <FadeUp frame={frame} start={D * 0.55} distance={8}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 96,
            textAlign: 'center',
            fontFamily: FONTS.caps,
            fontWeight: 600,
            fontSize: 16,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: COLORS.inkDim,
          }}
        >
          Mốc thời gian ước tính theo tư liệu Wikimedia
        </div>
      </FadeUp>
    </AbsoluteFill>
  );
};
