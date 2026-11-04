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

export const FeatureAssembleScene: React.FC<{ script: any }> = ({ script }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isWide = width > height;

  const styleKey = (script.style || 'studio-dark') as ThemeStyle;
  const theme = STYLES[styleKey] || STYLES['studio-dark'];

  const features = script.features || [
    { id: 'feat-1', title: 'Smart Script Engine', desc: 'Tự động phân tích và tạo nhịp chuyển động 5 màn' },
    { id: 'feat-2', title: 'Multi-Aspect Export', desc: 'Xuất đồng thời 9:16 dọc và 16:9 ngang từ 1 kịch bản' },
    { id: 'feat-3', title: 'Auto CSS 3D Motion', desc: 'Chuyển động mượt mà không cần render Three.js nặng nề' },
  ];

  const captures = [
    'captures/hero.png',
    'captures/features.png',
    'captures/analytics.png',
  ];

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: theme.bg,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: isWide ? '40px 80px' : '80px 40px',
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
          backgroundSize: '36px 36px',
        }}
      />

      {/* Section Header */}
      <div style={{ textAlign: 'center', marginBottom: isWide ? 36 : 48, zIndex: 10 }}>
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
            marginBottom: 10,
          }}
        >
          BƯỚC 2: CHỌN LOOK
        </div>
        <h2
          style={{
            fontSize: isWide ? 38 : 52,
            fontWeight: 800,
            color: theme.text,
            margin: 0,
            letterSpacing: -0.5,
          }}
        >
          Xem Thử Màu Sắc Studio
        </h2>
      </div>

      {/* 3 Assembled Feature Cards */}
      <div
        style={{
          width: '100%',
          maxWidth: isWide ? 1400 : 920,
          display: 'grid',
          gridTemplateColumns: isWide ? 'repeat(3, 1fr)' : '1fr',
          gap: isWide ? 28 : 24,
          zIndex: 10,
        }}
      >
        {features.slice(0, 3).map((feat: any, idx: number) => {
          const cardSpring = spring({
            frame: frame - idx * 8,
            fps,
            config: { damping: 14, stiffness: 120 },
          });

          const scale = interpolate(cardSpring, [0, 1], [0.85, 1]);
          const translateY = interpolate(cardSpring, [0, 1], [40, 0]);
          const opacity = interpolate(cardSpring, [0, 1], [0, 1]);

          const captureImg = captures[idx % captures.length];

          return (
            <div
              key={feat.id || idx}
              style={{
                backgroundColor: theme.surface,
                border: `1px solid ${theme.border}`,
                borderRadius: 18,
                padding: isWide ? 24 : 26,
                boxShadow: `0 16px 40px ${theme.shadow}`,
                transform: `translateY(${translateY}px) scale(${scale})`,
                opacity,
                display: 'flex',
                flexDirection: isWide ? 'column' : 'row',
                alignItems: isWide ? 'stretch' : 'center',
                gap: isWide ? 16 : 20,
              }}
            >
              {/* Feature Preview Cutout */}
              <div
                style={{
                  width: isWide ? '100%' : 200,
                  height: isWide ? 150 : 120,
                  borderRadius: 12,
                  overflow: 'hidden',
                  border: `1px solid ${theme.border}`,
                  flexShrink: 0,
                  backgroundColor: '#000',
                }}
              >
                <Img
                  src={staticFile(captureImg)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              </div>

              {/* Text content */}
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: isWide ? 14 : 18,
                    fontWeight: 700,
                    color: theme.accent,
                    marginBottom: 4,
                  }}
                >
                  0{idx + 1}. MODULE
                </div>
                <div
                  style={{
                    fontSize: isWide ? 22 : 28,
                    fontWeight: 700,
                    color: theme.text,
                    marginBottom: 6,
                  }}
                >
                  {feat.title}
                </div>
                <div
                  style={{
                    fontSize: isWide ? 14 : 18,
                    color: theme.textMuted,
                    lineHeight: 1.4,
                  }}
                >
                  {feat.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
