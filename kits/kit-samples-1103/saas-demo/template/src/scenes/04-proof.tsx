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

export const ProofScene: React.FC<{ script: any }> = ({ script }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isWide = width > height;

  const styleKey = (script.style || 'studio-dark') as ThemeStyle;
  const theme = STYLES[styleKey] || STYLES['studio-dark'];

  const proof = script.proof || {
    metric: '+320%',
    label: 'Tăng trưởng tương tác',
    quote: 'Tiết kiệm 85% thời gian sản xuất video mỗi tuần.',
  };

  const hasProof = Boolean(proof.metric || proof.quote);

  const popSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const scale = interpolate(popSpring, [0, 1], [0.8, 1]);
  const opacity = interpolate(popSpring, [0, 1], [0, 1]);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: theme.bg,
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
      {/* Background radial highlight */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at 50% 50%, ${theme.accentGlow} 0%, transparent 65%)`,
        }}
      />

      {/* Analytics capture plate behind */}
      <div
        style={{
          position: 'absolute',
          width: isWide ? '75%' : '90%',
          height: isWide ? '75%' : '60%',
          borderRadius: 20,
          border: `1px solid ${theme.border}`,
          overflow: 'hidden',
          opacity: 0.25,
          filter: 'blur(2px)',
        }}
      >
        <Img
          src={staticFile('captures/analytics.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>

      {/* Main Proof Card */}
      {hasProof && (
        <div
          style={{
            zIndex: 10,
            transform: `scale(${scale})`,
            opacity,
            backgroundColor: theme.surface,
            border: `2px solid ${theme.border}`,
            borderRadius: 24,
            padding: isWide ? '48px 64px' : '60px 40px',
            boxShadow: `0 28px 70px ${theme.shadow}`,
            textAlign: 'center',
            maxWidth: isWide ? 800 : 880,
          }}
        >
          <div
            style={{
              display: 'inline-block',
              padding: '4px 14px',
              borderRadius: 16,
              backgroundColor: theme.surfaceSubtle,
              border: `1px solid ${theme.border}`,
              color: theme.accent,
              fontSize: isWide ? 16 : 22,
              fontWeight: 700,
              marginBottom: 16,
            }}
          >
            BƯỚC 3: XUẤT BẢN
          </div>
          {proof.metric && (
            <div
              style={{
                fontSize: isWide ? 84 : 100,
                fontWeight: 900,
                color: theme.accent,
                lineHeight: 1,
                letterSpacing: -2,
                marginBottom: 12,
                textShadow: `0 0 40px ${theme.accentGlow}`,
              }}
            >
              {proof.metric}
            </div>
          )}

          {proof.label && (
            <div
              style={{
                fontSize: isWide ? 26 : 34,
                fontWeight: 700,
                color: theme.text,
                marginBottom: 20,
              }}
            >
              {proof.label}
            </div>
          )}

          {proof.quote && (
            <div
              style={{
                fontSize: isWide ? 20 : 26,
                color: theme.textMuted,
                fontStyle: 'italic',
                lineHeight: 1.5,
              }}
            >
              "{proof.quote}"
            </div>
          )}
        </div>
      )}
    </div>
  );
};
