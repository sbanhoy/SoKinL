import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { getTheme } from '../theme';
import { SafeZone } from '../components/SafeZone';

export const OutroLogo: React.FC<{ script: any }> = ({ script }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = getTheme(script.style);

  // Logo và khối nội dung hiện ra ngay từ frame 0, không độ trễ âm (loại bỏ hoàn toàn black frames)
  const enterSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const logoOpacity = interpolate(enterSpring, [0, 1], [0.35, 1.0]);
  const logoScale = interpolate(enterSpring, [0, 1], [0.92, 1.0]);

  // Camera drift chuyển động liên tục 90 frames tránh đứng hình (freezedetect >= 2s)
  const camScale = interpolate(frame, [0, 90], [0.98, 1.03], { extrapolateRight: 'clamp' });
  const camPanY = interpolate(frame, [0, 90], [6, -6], { extrapolateRight: 'clamp' });

  // Nhịp thở ánh sáng hào quang trung tâm (Continuous Ambient Bloom Pulse)
  const bloomScale = 1 + 0.08 * Math.sin((frame / 90) * Math.PI * 4);
  const bloomOpacity = 0.8 + 0.15 * Math.sin(frame * 0.08);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg, overflow: 'hidden' }}>
      <SafeZone>
        {/* Nền lưới kỹ thuật tối giản */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(${theme.grid} 1px, transparent 1px), linear-gradient(90deg, ${theme.grid} 1px, transparent 1px)`,
            backgroundSize: '48px 48px',
            opacity: 0.75,
          }}
        />

        {/* Ánh sáng hào quang kép trung tâm (Dual Bloom) sáng rực từ frame 0 */}
        <div
          style={{
            position: 'absolute',
            top: '55%',
            left: '50%',
            transform: `translate(-50%, -50%) scale(${bloomScale})`,
            width: 760,
            height: 760,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(0, 245, 212, 0.45) 0%, rgba(56, 189, 248, 0.3) 35%, transparent 70%)`,
            opacity: bloomOpacity,
            filter: 'blur(36px)',
          }}
        />

        {/* Khối thương hiệu gom gọn chuẩn xác trong y 700 - 1500 (SafeZone top: 380..1210) */}
        <div
          style={{
            position: 'absolute',
            top: 380,
            left: 20,
            right: 20,
            bottom: 110,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            opacity: logoOpacity,
            transform: `scale(${logoScale * camScale}) translateY(${camPanY}px)`,
          }}
        >
          {/* Top Indicator Badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 18px',
              borderRadius: 20,
              backgroundColor: 'rgba(0, 245, 212, 0.15)',
              border: '1px solid #00f5d4',
              boxShadow: `0 0 ${12 + 6 * Math.sin(frame * 0.15)}px rgba(0, 245, 212, 0.4)`,
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: '#00f5d4',
                boxShadow: `0 0 ${8 + 4 * Math.sin(frame * 0.2)}px #00f5d4`,
              }}
            />
            <span
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 19,
                fontWeight: 700,
                color: '#00f5d4',
                letterSpacing: '0.12em',
              }}
            >
              HARDWARE TEARDOWN VERIFIED
            </span>
          </div>

          {/* Logo Icon Mark */}
          <div
            style={{
              width: 144,
              height: 144,
              borderRadius: 36,
              background: 'linear-gradient(135deg, #00f5d4 0%, #38bdf8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 20px 50px rgba(0,0,0,0.85), 0 0 ${40 + 15 * Math.sin(frame * 0.1)}px rgba(0, 245, 212, 0.6)`,
            }}
          >
            <svg width="84" height="84" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2L2 7L12 12L22 7L12 2Z"
                stroke="#09090d"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M2 17L12 22L22 17"
                stroke="#09090d"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M2 12L12 17L22 12"
                stroke="#09090d"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Tên thương hiệu SoKinL AI */}
          <div style={{ textAlign: 'center' }}>
            <h2
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 82,
                fontWeight: 800,
                color: '#ffffff',
                letterSpacing: '-0.03em',
                margin: '0 0 8px 0',
                textShadow: `0 0 30px ${theme.accentGlow}, 0 2px 4px rgba(0,0,0,0.8)`,
              }}
            >
              SoKinL AI
            </h2>

            {/* Nhãn định danh Teardown Lab */}
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 22,
                fontWeight: 700,
                color: theme.accent,
                letterSpacing: '0.18em',
                padding: '6px 20px',
                borderRadius: 8,
                backgroundColor: theme.surfaceSubtle,
                border: `1px solid ${theme.border}`,
                display: 'inline-block',
              }}
            >
              HARDWARE TEARDOWN LAB
            </div>
          </div>

          {/* Slogan */}
          <p
            style={{
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: 32,
              color: '#cbd5e1',
              margin: 0,
              fontWeight: 500,
              textAlign: 'center',
              textShadow: '0 2px 4px rgba(0,0,0,0.8)',
            }}
          >
            {script.outro?.tagline || 'Khám phá chiều sâu công nghệ phần cứng.'}
          </p>

          {/* URL website Pill */}
          <div
            style={{
              padding: '12px 36px',
              borderRadius: 30,
              backgroundColor: theme.surface,
              border: `2px solid ${theme.accent}`,
              boxShadow: `0 0 ${22 + 8 * Math.sin(frame * 0.12)}px ${theme.accentGlow}`,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 28,
                fontWeight: 700,
                color: '#ffffff',
                letterSpacing: '0.06em',
                textShadow: `0 0 10px ${theme.accent}`,
              }}
            >
              {script.outro?.url || 'sokinl.ai'}
            </span>
          </div>

          {/* Footer Chứng nhận phần cứng */}
          <div
            style={{
              textAlign: 'center',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 19,
              fontWeight: 600,
              color: theme.accent,
              letterSpacing: '0.08em',
              opacity: 0.85,
            }}
          >
            PRODUCED WITH SOKINL AI MOTION ENGINE
          </div>
        </div>
      </SafeZone>
    </AbsoluteFill>
  );
};
