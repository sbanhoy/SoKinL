import React from 'react';
import {
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Img,
} from 'remotion';
import { STYLES, ThemeStyle } from '../theme';

export const PageTourScene: React.FC<{ script: any }> = ({ script }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const isWide = width > height;

  const styleKey = (script.style || 'studio-dark') as ThemeStyle;
  const theme = STYLES[styleKey] || STYLES['studio-dark'];

  // Camera glide interpolations
  const rotX = interpolate(frame, [0, durationInFrames], [20, 4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const rotY = interpolate(frame, [0, durationInFrames], [-14, 2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const translateY = interpolate(frame, [0, durationInFrames], [-40, 20], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const cursorProgress = interpolate(frame, [10, durationInFrames - 15], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const cursorX = interpolate(cursorProgress, [0, 0.4, 1], [isWide ? 200 : 120, isWide ? 620 : 440, isWide ? 780 : 520]);
  const cursorY = interpolate(cursorProgress, [0, 0.4, 1], [isWide ? 150 : 200, isWide ? 380 : 540, isWide ? 460 : 700]);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: theme.bg,
        perspective: 1600,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: isWide ? 40 : 50,
        boxSizing: 'border-box',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      {/* Background radial glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at 60% 40%, ${theme.accentGlow} 0%, transparent 60%)`,
        }}
      />

      {/* Floating HUD Tour Tag */}
      <div
        style={{
          position: 'absolute',
          top: isWide ? 40 : 80,
          left: isWide ? 80 : 60,
          zIndex: 30,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '8px 20px',
          backgroundColor: theme.surface,
          border: `1px solid ${theme.border}`,
          borderRadius: 30,
          boxShadow: `0 8px 24px ${theme.shadow}`,
        }}
      >
        <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: theme.accent }} />
        <span style={{ fontSize: isWide ? 18 : 22, fontWeight: 700, color: theme.text }}>
          BƯỚC 1: CHỌN KIT
        </span>
        <span style={{ fontSize: isWide ? 14 : 18, color: theme.textMuted }}>
          Mẫu SaaS Demo 9:16
        </span>
      </div>

      {/* 3D Tilted Web Canvas */}
      <div
        style={{
          width: isWide ? '85%' : '92%',
          height: isWide ? '75%' : '70%',
          transformStyle: 'preserve-3d',
          transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(${translateY}px)`,
          borderRadius: 18,
          border: `2px solid ${theme.border}`,
          boxShadow: `0 36px 90px ${theme.shadow}`,
          overflow: 'hidden',
          backgroundColor: theme.surface,
          position: 'relative',
        }}
      >
        {/* Real screenshot capture */}
        <Img
          src={staticFile('captures/hero.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center top',
          }}
        />

        {/* Highlighting pulse circle */}
        <div
          style={{
            position: 'absolute',
            left: cursorX,
            top: cursorY,
            width: 44,
            height: 44,
            borderRadius: '50%',
            border: `2px solid ${theme.accent}`,
            boxShadow: `0 0 20px ${theme.accent}`,
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
          }}
        />

        {/* Virtual cursor SVG */}
        <svg
          style={{
            position: 'absolute',
            left: cursorX,
            top: cursorY,
            width: 32,
            height: 32,
            filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.4))',
            pointerEvents: 'none',
          }}
          viewBox="0 0 24 24"
          fill="none"
        >
          <path
            d="M3 3l7 18 3-7 7-3L3 3z"
            fill={theme.accent}
            stroke="#ffffff"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};
