import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { getTheme, SAFE_BOX } from '../theme';
import { SoKinLMark } from '../fixtures/Brand';
import { KineticBackground } from '../fixtures/KineticBackground';

export interface OutroProps {
  script: any;
}

export const Outro: React.FC<OutroProps> = ({ script }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = getTheme(script.style);
  const typeScale = theme.typography;

  // Resolve scene data from storyboard or script
  const scene4 = script.scenes?.[4];
  const questionText =
    scene4?.text ||
    script.outro?.tagline ||
    scene4?.lines?.[0]?.text ||
    'Bạn từng mua lại món nào?';

  const brandName = script.outro?.brand || 'SoKinL AI';
  const urlHandle = scene4?.handle || script.outro?.url || '@sokinl';

  const topOpacity = interpolate(frame, [0, 8], [0.6, 1], { extrapolateRight: 'clamp' });
  const topY = interpolate(frame, [0, 8], [10, 0], { extrapolateRight: 'clamp' });

  // Logo mark reveals in first 14 frames, then holds steadily
  const logoSpring = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 180 },
  });

  const logoScale = interpolate(logoSpring, [0, 1], [0.75, 1]);
  const logoOpacity = interpolate(frame, [0, 6], [0.4, 1], { extrapolateRight: 'clamp' });
  const textOpacity = interpolate(frame, [0, 10], [0.5, 1], { extrapolateRight: 'clamp' });
  const textY = interpolate(frame, [0, 10], [12, 0], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <KineticBackground theme={theme} sceneIndex="05" variant="outro" />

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
            {`[ GÓC THẢO LUẬN & ĐỒNG HÀNH ]`}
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

        {/* Center Card & Interaction Question */}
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
            padding: '36px 24px',
            boxShadow: `0 8px 0px ${theme.ink}`,
            textAlign: 'center',
          }}
        >
          {/* Logo Mark (Màu Ink) */}
          <div
            style={{
              opacity: logoOpacity,
              transform: `scale(${logoScale})`,
              marginBottom: 20,
            }}
          >
            <SoKinLMark
              size={140}
              tone={script.style === 'ink-editorial' ? 'light' : 'dark'}
              frameColor={theme.ink}
              cutColor={theme.ink}
            />
          </div>

          {/* Outro Headline / Interaction Question (Màu Ink) */}
          <div
            style={{
              opacity: textOpacity,
              transform: `translateY(${textY}px)`,
              fontSize: typeScale.outroText,
              fontWeight: 900,
              color: theme.ink,
              letterSpacing: '-0.015em',
              lineHeight: 1.18,
              marginBottom: 18,
              textAlign: 'center',
              maxWidth: 800,
            }}
          >
            {questionText}
          </div>

          {/* Brand Name (Màu Mute) */}
          <div
            style={{
              opacity: textOpacity,
              fontSize: 34,
              fontWeight: 700,
              fontFamily: '"JetBrains Mono", monospace',
              color: theme.mute,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            {brandName}
          </div>
        </div>

        {/* Bottom CTA URL Pill & Copyright */}
        <div
          style={{
            width: '100%',
            opacity: textOpacity,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {/* ĐIỂM NHẤN DUY NHẤT CỦA CẢNH 5: Nút CTA URL dùng theme.accent */}
          <div
            style={{
              padding: '16px 52px',
              borderRadius: 48,
              backgroundColor: theme.surface,
              border: `3px solid ${theme.accent}`,
              boxShadow: `0 6px 0px ${theme.ink}`,
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontSize: 38,
                fontWeight: 900,
                color: theme.accent,
                fontFamily: '"JetBrains Mono", monospace',
                letterSpacing: '0.06em',
              }}
            >
              {urlHandle}
            </div>
          </div>

          {/* Bottom Copyright */}
          <div
            style={{
              marginTop: 16,
              fontSize: 20,
              fontWeight: 700,
              fontFamily: '"JetBrains Mono", monospace',
              color: theme.mute,
              letterSpacing: '0.15em',
            }}
          >
            © 2026 SOKINL AI · KINETIC TYPOGRAPHY
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
