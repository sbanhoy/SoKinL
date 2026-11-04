import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface KineticTypographyProps {
  kicker: string;
  headlineTop: string;
  headlineBottom: string;
  badgeText: string;
  theme?: 'crimson' | 'gold' | 'espresso';
}

export const KineticTypography: React.FC<KineticTypographyProps> = ({
  kicker,
  headlineTop,
  headlineBottom,
  badgeText,
  theme = 'crimson',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterTop = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 170, mass: 0.75 },
  });

  const enterBottom = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 11, stiffness: 165, mass: 0.8 },
  });

  const yTop = interpolate(enterTop, [0, 1], [90, 0]);
  const yBottom = interpolate(enterBottom, [0, 1], [110, 0]);

  const accentColor =
    theme === 'gold' ? '#FFB703' : theme === 'espresso' ? '#F4A261' : '#FAF6EE';

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '110px 68px 120px',
        pointerEvents: 'none',
      }}
    >
      {/* Top Editorial Header */}
      <div>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 22px',
            borderRadius: 999,
            backgroundColor: 'rgba(26, 17, 11, 0.82)',
            borderTop: '1px solid rgba(255, 255, 255, 0.22)',
            color: '#FAF6EE',
            fontFamily: '"JetBrains Mono", "SF Mono", monospace',
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 2.5,
            textTransform: 'uppercase',
            marginBottom: 28,
            transform: `translateY(${yTop * 0.5}px)`,
            opacity: enterTop,
          }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: '#FFB703',
              display: 'inline-block',
            }}
          />
          {kicker}
        </div>

        <div
          style={{
            fontFamily: '"Arial Black", Impact, -apple-system, sans-serif',
            fontSize: 112,
            fontWeight: 900,
            lineHeight: 1.04,
            letterSpacing: -2.5,
            color: '#FAF6EE',
            textTransform: 'uppercase',
            transform: `translateY(${yTop}px)`,
            opacity: enterTop,
            textShadow: '0 14px 36px rgba(26, 17, 11, 0.38)',
          }}
        >
          {headlineTop}
        </div>

        <div
          style={{
            fontFamily: '"Arial Black", Impact, -apple-system, sans-serif',
            fontSize: 118,
            fontWeight: 900,
            lineHeight: 1.04,
            letterSpacing: -2.5,
            color: accentColor,
            textTransform: 'uppercase',
            transform: `translateY(${yBottom}px)`,
            opacity: enterBottom,
            textShadow: '0 14px 36px rgba(26, 17, 11, 0.45)',
          }}
        >
          {headlineBottom}
        </div>
      </div>

      {/* Bottom Tactile Spec Card */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '28px 36px',
          backgroundColor: 'rgba(26, 17, 11, 0.88)',
          borderTop: '1px solid rgba(255, 255, 255, 0.18)',
          borderRadius: 24,
          transform: `translateY(${yBottom * 0.6}px)`,
          opacity: enterBottom,
        }}
      >
        <div
          style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
            fontSize: 38,
            fontWeight: 800,
            color: '#FAF6EE',
            letterSpacing: -0.5,
          }}
        >
          {badgeText}
        </div>
        <div
          style={{
            fontFamily: '"SF Mono", Menlo, monospace',
            fontSize: 24,
            fontWeight: 700,
            color: '#FFB703',
            letterSpacing: 1.5,
          }}
        >
          380G // 100% ENERGY
        </div>
      </div>
    </div>
  );
};
