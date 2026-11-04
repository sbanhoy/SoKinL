import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Theme, SAFE_BOX } from '../theme';

export interface KineticBackgroundProps {
  theme: Theme;
  sceneIndex?: string;
  variant?: 'hook' | 'quote' | 'metric' | 'payoff' | 'outro' | string;
  density?: 'normal' | 'dense' | 'light';
  accent?: string;
}

export const KineticBackground: React.FC<KineticBackgroundProps> = ({
  theme,
  sceneIndex = '01',
  variant,
  density = 'normal',
  accent,
}) => {
  const accentColor = accent || theme.accent;
  const { left, right, top, bottom, width, height } = SAFE_BOX;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <svg
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 1080,
          height: 1920,
        }}
      >
        <defs>
          {/* Subtle grid pattern inside safe margins */}
          <pattern id="kinetic-grid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path
              d="M 60 0 L 0 0 0 60"
              fill="none"
              stroke={theme.ink}
              strokeWidth="0.8"
              opacity="0.08"
            />
          </pattern>
        </defs>

        {/* Structured Safe Canvas Area (x: 88..992, y: 368..1608) */}
        <rect
          x={left}
          y={top}
          width={width}
          height={height}
          fill="url(#kinetic-grid)"
        />

        {/* Large Asymmetric Architectural Accent Block (within Safe Area) */}
        <polygon
          points={`660,${top} ${right},${top} ${right},700`}
          fill={accentColor}
          opacity="0.12"
        />
        <polygon
          points={`${left},1276 ${left},${bottom} 420,${bottom}`}
          fill={theme.accent2}
          opacity="0.10"
        />

        {/* Editorial Safe-Box Registration Brackets (x: 88..992, y: 368..1608) */}
        {/* Top-Left Bracket */}
        <path
          d={`M ${left} ${top + 50} L ${left} ${top} L ${left + 50} ${top}`}
          fill="none"
          stroke={theme.ink}
          strokeWidth="3.5"
          opacity="0.65"
        />
        {/* Top-Right Bracket */}
        <path
          d={`M ${right - 50} ${top} L ${right} ${top} L ${right} ${top + 50}`}
          fill="none"
          stroke={theme.ink}
          strokeWidth="3.5"
          opacity="0.65"
        />
        {/* Bottom-Left Bracket */}
        <path
          d={`M ${left} ${bottom - 50} L ${left} ${bottom} L ${left + 50} ${bottom}`}
          fill="none"
          stroke={theme.ink}
          strokeWidth="3.5"
          opacity="0.65"
        />
        {/* Bottom-Right Bracket */}
        <path
          d={`M ${right - 50} ${bottom} L ${right} ${bottom} L ${right} ${bottom - 50}`}
          fill="none"
          stroke={theme.ink}
          strokeWidth="3.5"
          opacity="0.65"
        />

        {/* Vertical Safe Guide Rails (x: 88, x: 992) */}
        <line
          x1={left}
          y1={top + 70}
          x2={left}
          y2={bottom - 70}
          stroke={theme.ink}
          strokeWidth="1.5"
          strokeDasharray="6 10"
          opacity="0.25"
        />
        <line
          x1={right}
          y1={top + 70}
          x2={right}
          y2={bottom - 70}
          stroke={theme.ink}
          strokeWidth="1.5"
          strokeDasharray="6 10"
          opacity="0.25"
        />

        {/* Safe Zone Studio Marker (bottom right within safe zone) */}
        <text
          x={right - 16}
          y={bottom - 10}
          textAnchor="end"
          fill={theme.mute}
          fontSize="20"
          fontFamily='"JetBrains Mono", monospace'
          fontWeight="700"
          letterSpacing="0.15em"
          opacity={0.5}
        >
          SOKINL AI STUDIO
        </text>
      </svg>
    </AbsoluteFill>
  );
};
