import React from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { STYLES, ThemeStyle } from '../theme';

export const CtaOutroScene: React.FC<{ script: any }> = ({ script }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isWide = width > height;

  const styleKey = (script.style || 'studio-dark') as ThemeStyle;
  const theme = STYLES[styleKey] || STYLES['studio-dark'];

  // Spring entrance
  const entranceSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const scale = interpolate(entranceSpring, [0, 1], [0.85, 1]);
  const opacity = interpolate(entranceSpring, [0, 1], [0, 1]);

  // Sparkle / pulse effect on CTA button
  const pulse = Math.sin(frame / 6) * 0.05 + 1;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: theme.bg,
        backgroundImage: `radial-gradient(circle at 50% 50%, ${theme.accentGlow} 0%, transparent 60%)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: isWide ? '60px 100px' : '100px 60px',
        boxSizing: 'border-box',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      {/* Background grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `linear-gradient(${theme.grid} 1px, transparent 1px), linear-gradient(90deg, ${theme.grid} 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Main Outro Content */}
      <div
        style={{
          transform: `scale(${scale})`,
          opacity,
          textAlign: 'center',
          zIndex: 10,
        }}
      >
        {/* App Logo Mark */}
        <div
          style={{
            width: isWide ? 84 : 110,
            height: isWide ? 84 : 110,
            borderRadius: 24,
            background: `linear-gradient(135deg, ${theme.accent}, #ffc21a)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: isWide ? 44 : 58,
            fontWeight: 800,
            color: '#ffffff',
            boxShadow: `0 16px 40px ${theme.shadow}`,
            margin: '0 auto 24px auto',
          }}
        >
          S
        </div>

        {/* Product Name */}
        <h1
          style={{
            fontSize: isWide ? 64 : 76,
            fontWeight: 900,
            color: theme.text,
            margin: '0 0 12px 0',
            letterSpacing: -1,
          }}
        >
          {script.name || 'Nếp Studio'}
        </h1>

        {/* Tagline */}
        <p
          style={{
            fontSize: isWide ? 24 : 32,
            color: theme.textMuted,
            margin: '0 0 32px 0',
            maxWidth: 700,
          }}
        >
          {script.tagline || 'Tự Động Hóa Video Ngắn Cho Creator'}
        </p>

        {/* Call to action button */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            padding: isWide ? '14px 36px' : '18px 48px',
            backgroundColor: theme.accent,
            color: '#ffffff',
            borderRadius: 14,
            fontSize: isWide ? 22 : 28,
            fontWeight: 700,
            boxShadow: `0 12px 30px ${theme.accentGlow}`,
            transform: `scale(${pulse})`,
            marginBottom: 28,
          }}
        >
          {script.cta?.label || 'Bắt đầu dùng thử miễn phí'}
        </div>

        {/* Domain name */}
        <div
          style={{
            fontSize: isWide ? 20 : 26,
            fontWeight: 700,
            color: theme.accent,
            letterSpacing: 1.5,
          }}
        >
          {script.cta?.url || 'nepstudio.ai'}
        </div>
      </div>

      {/* Signature & Watermark Footer (SoKinL AI) - Guaranteed hold >= 1.0s */}
      <div
        style={{
          position: 'absolute',
          bottom: isWide ? 40 : 120,
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          opacity: 0.9,
        }}
      >
        <span
          style={{
            fontSize: isWide ? 14 : 18,
            color: theme.textMuted,
            letterSpacing: 1,
            textTransform: 'uppercase',
          }}
        >
          Powered by
        </span>
        <span
          style={{
            fontSize: isWide ? 16 : 22,
            fontWeight: 800,
            color: theme.text,
            letterSpacing: 0.5,
          }}
        >
          SoKinL AI
        </span>
      </div>
    </div>
  );
};
