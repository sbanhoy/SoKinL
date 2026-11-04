import React from 'react';
import {
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Img,
} from 'remotion';
import { STYLES, ThemeStyle } from '../theme';

export const HookScene: React.FC<{ script: any }> = ({ script }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isWide = width > height;

  const styleKey = (script.style || 'studio-dark') as ThemeStyle;
  const theme = STYLES[styleKey] || STYLES['studio-dark'];

  // Spring animations
  const titleSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const previewSpring = spring({
    frame: frame - 10,
    fps,
    config: { damping: 14, stiffness: 100 },
  });

  const titleY = interpolate(titleSpring, [0, 1], [40, 0]);
  const titleOpacity = interpolate(titleSpring, [0, 1], [0, 1]);

  const previewScale = interpolate(previewSpring, [0, 1], [0.92, 1]);
  const previewOpacity = interpolate(previewSpring, [0, 1], [0, 1]);

  // Spotlight sweep
  const sweepProgress = interpolate(frame, [15, 45], [-100, 200], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: theme.bg,
        backgroundImage: `radial-gradient(circle at 50% 20%, ${theme.accentGlow} 0%, transparent 60%)`,
        display: 'flex',
        flexDirection: isWide ? 'row' : 'column',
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
          opacity: 0.8,
        }}
      />

      {/* Text / Header info */}
      <div
        style={{
          flex: isWide ? '0 0 45%' : '0 0 auto',
          textAlign: isWide ? 'left' : 'center',
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
          zIndex: 10,
          marginBottom: isWide ? 0 : 36,
          paddingRight: isWide ? 40 : 0,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '6px 18px',
            borderRadius: 20,
            backgroundColor: theme.surfaceSubtle,
            border: `1px solid ${theme.border}`,
            color: theme.accent,
            fontSize: isWide ? 20 : 26,
            fontWeight: 700,
            letterSpacing: 1,
            textTransform: 'uppercase',
            marginBottom: 16,
          }}
        >
          {script.category || 'SAAS DEMO'}
        </div>

        <h1
          style={{
            fontSize: isWide ? 56 : 68,
            fontWeight: 800,
            lineHeight: 1.15,
            color: theme.text,
            margin: '0 0 16px 0',
            letterSpacing: -1,
          }}
        >
          {script.name || 'Nếp Studio'}
        </h1>

        <p
          style={{
            fontSize: isWide ? 24 : 32,
            color: theme.textMuted,
            margin: 0,
            lineHeight: 1.4,
            maxWidth: isWide ? 600 : 800,
          }}
        >
          {script.headline || script.tagline || 'Tự Động Hóa Video Ngắn Cho Creator'}
        </p>
      </div>

      {/* Real Screenshot Preview Mockup */}
      <div
        style={{
          flex: isWide ? '0 0 55%' : '1 1 auto',
          width: isWide ? '100%' : '90%',
          maxHeight: isWide ? '85%' : '65%',
          opacity: previewOpacity,
          transform: `scale(${previewScale})`,
          borderRadius: 16,
          border: `1px solid ${theme.border}`,
          boxShadow: `0 24px 60px ${theme.shadow}`,
          overflow: 'hidden',
          backgroundColor: theme.surface,
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          zIndex: 5,
        }}
      >
        {/* Browser header bar */}
        <div
          style={{
            height: 38,
            backgroundColor: theme.surfaceSubtle,
            borderBottom: `1px solid ${theme.border}`,
            display: 'flex',
            alignItems: 'center',
            padding: '0 16px',
            gap: 8,
          }}
        >
          <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#ef4444' }} />
          <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#f59e0b' }} />
          <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#10b981' }} />
          <div
            style={{
              marginLeft: 12,
              fontSize: 12,
              color: theme.textMuted,
              backgroundColor: theme.bg,
              padding: '2px 16px',
              borderRadius: 6,
              border: `1px solid ${theme.border}`,
            }}
          >
            nepstudio.ai
          </div>
        </div>

        {/* Real captured image */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          <Img
            src={staticFile('captures/hero.png')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'top center',
            }}
          />

          {/* Spotlight sheen overlay */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(105deg, transparent ${sweepProgress - 40}%, rgba(255,255,255,0.25) ${sweepProgress}%, transparent ${sweepProgress + 40}%)`,
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>
    </div>
  );
};
