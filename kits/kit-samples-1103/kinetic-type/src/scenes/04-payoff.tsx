import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { getTheme, SAFE_BOX } from '../theme';
import { KineticBackground } from '../fixtures/KineticBackground';

export interface PayoffProps {
  script: any;
}

export const Payoff: React.FC<PayoffProps> = ({ script }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = getTheme(script.style);
  const typeScale = theme.typography;

  // Resolve headline from storyboard or script
  const scene3 = script.scenes?.[3];
  const headline =
    scene3?.text ||
    script.payoff?.headline ||
    scene3?.lines?.[0]?.text ||
    'Rẻ là một cái giá';

  const sub = scene3?.sub || script.payoff?.sub || '';

  const topOpacity = interpolate(frame, [0, 8], [0.6, 1], { extrapolateRight: 'clamp' });
  const topY = interpolate(frame, [0, 8], [10, 0], { extrapolateRight: 'clamp' });

  const headlineSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  const headlineScale = interpolate(headlineSpring, [0, 1], [0.85, 1]);
  const headlineOpacity = interpolate(frame, [0, 6], [0.4, 1], { extrapolateRight: 'clamp' });

  const bottomOpacity = interpolate(frame, [0, 12], [0.5, 1], { extrapolateRight: 'clamp' });
  const bottomY = interpolate(frame, [0, 12], [10, 0], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <KineticBackground theme={theme} sceneIndex="04" variant="payoff" />

      {/* Main Safe-Box Content Canvas (x: 88..992, y: 368..1608) */}
      <div
        style={{
          position: 'absolute',
          top: SAFE_BOX.top,
          left: SAFE_BOX.left,
          width: SAFE_BOX.width,
          height: SAFE_BOX.height,
          paddingLeft: SAFE_BOX.paddingX,
          paddingRight: SAFE_BOX.paddingX,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: '"Be Vietnam Pro", sans-serif',
          zIndex: 2,
        }}
      >
        {/* Top Kicker Bar (Màu Mute/Ink - không dùng Accent) */}
        <div
          style={{
            width: '100%',
            opacity: topOpacity,
            transform: `translateY(${topY}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              fontSize: typeScale.kicker,
              fontWeight: 800,
              color: theme.mute,
              letterSpacing: '0.20em',
              textTransform: 'uppercase',
              marginBottom: 12,
              textAlign: 'center',
              lineHeight: 1.1,
            }}
          >
            {`[ KẾT LUẬN & ĐÚC KẾT ]`}
          </div>
          <div
            style={{
              width: '100%',
              height: 2,
              backgroundColor: theme.ink,
              opacity: 0.35,
            }}
          />
        </div>

        {/* Center Headline Card */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            maxWidth: 856,
            backgroundColor: theme.surface,
            border: `3px solid ${theme.ink}`,
            borderRadius: 24,
            padding: '48px 24px',
            boxShadow: `0 8px 0px ${theme.ink}`,
            textAlign: 'center',
          }}
        >
          {/* Quote Icon (Màu Mute) */}
          <div
            style={{
              fontSize: 96,
              fontWeight: 900,
              color: theme.mute,
              lineHeight: 0.8,
              marginBottom: 16,
              opacity: 0.35,
            }}
          >
            “
          </div>

          {/* ĐIỂM NHẤN DUY NHẤT CỦA CẢNH 4: Tiêu đề payoff dùng theme.accent */}
          <div
            style={{
              opacity: headlineOpacity,
              transform: `scale(${headlineScale})`,
              fontSize: typeScale.headline,
              fontWeight: 900,
              color: theme.accent,
              lineHeight: 1.18,
              letterSpacing: '-0.025em',
              maxWidth: 800,
              width: '100%',
              textTransform: 'none',
            }}
          >
            {headline}
          </div>

          {/* Subline nếu có (Màu Ink) */}
          {sub ? (
            <div
              style={{
                marginTop: 24,
                fontSize: 38,
                fontWeight: 700,
                color: theme.ink,
                lineHeight: 1.25,
                letterSpacing: '0.01em',
              }}
            >
              {sub}
            </div>
          ) : null}
        </div>

        {/* Bottom Callout & Stamp (Màu Ink / Mute) */}
        <div
          style={{
            width: '100%',
            opacity: bottomOpacity,
            transform: `translateY(${bottomY}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: '100%',
              backgroundColor: theme.surface,
              border: `3px solid ${theme.ink}`,
              borderRadius: 16,
              padding: '16px 24px',
              textAlign: 'center',
              boxShadow: `0 6px 0px ${theme.ink}`,
            }}
          >
            <div
              style={{
                fontSize: 32,
                fontWeight: 800,
                color: theme.ink,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              CHẤT LƯỢNG LÀ KHOẢN ĐẦU TƯ TIẾT KIỆM NHẤT
            </div>
          </div>

          <div
            style={{
              marginTop: 10,
              fontSize: 20,
              fontWeight: 700,
              fontFamily: '"JetBrains Mono", monospace',
              color: theme.mute,
              letterSpacing: '0.15em',
            }}
          >
            SYS // PAYOFF 04 // FINAL CALL
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
