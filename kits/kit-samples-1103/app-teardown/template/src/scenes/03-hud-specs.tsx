import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { getTheme } from '../theme';
import { SafeZone } from '../components/SafeZone';

export const HudSpecs: React.FC<{ script: any }> = ({ script }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = getTheme(script.style);

  // 3 hoặc 4 thông số kỹ thuật chuẩn
  const specs = script.specs || [
    { label: 'Tiến trình vi kiến trúc', value: 'quang khắc hiện đại' },
    { label: 'Hiệu năng tính toán NPU', value: 'tối ưu cho AI biên' },
    { label: 'Băng thông bộ nhớ hợp nhất', value: 'mức cao' },
    { label: 'Hệ thống tản nhiệt buồng hơi', value: 'Buồng hơi kép' },
  ];

  // Khung khóa tâm HUD lao vào cực nhanh để tại 6.8s (frame 9) đã đạt 100% hiển thị
  const lockSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 160 },
  });

  const reticleScale = interpolate(lockSpring, [0, 0.8, 1], [1.4, 0.98, 1.0]);
  const heroOpacity = interpolate(frame, [0, 6], [0.3, 1], { extrapolateRight: 'clamp' });
  const camDrift = interpolate(frame, [0, 90], [1.0, 1.025], { extrapolateRight: 'clamp' });
  const camPanY = interpolate(frame, [0, 90], [5, -5], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg, overflow: 'hidden' }}>
      <SafeZone>
        {/* Nền lưới tọa độ kỹ thuật */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `radial-gradient(circle, ${theme.accentGlow} 1.5px, transparent 1.5px)`,
            backgroundSize: '40px 40px',
            opacity: 0.75,
          }}
        />

        {/* Quầng sáng lớn trung tâm */}
        <div
          style={{
            position: 'absolute',
            top: '35%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 800,
            height: 600,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${theme.accentGlow} 0%, rgba(56,189,248,0.2) 40%, transparent 70%)`,
            filter: 'blur(40px)',
            opacity: 0.8,
          }}
        />

        {/* Header HUD đo lường trong Safe Zone */}
        <div
          style={{
            position: 'absolute',
            top: 15,
            left: 20,
            right: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 22,
            fontWeight: 700,
            color: theme.accent,
            borderBottom: `1px solid ${theme.border}`,
            paddingBottom: 12,
          }}
        >
          <span>[03] TELEMETRY BENCHMARK</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: '#00f5d4',
                boxShadow: '0 0 10px #00f5d4',
              }}
            />
            <span style={{ color: '#00f5d4' }}>STATUS: LOCKED_ON</span>
          </div>
        </div>

        {/* KHU VỰC SỐ CHỦ ĐẠO ≥ 300px VÀ TÂM NGẮM FUI HUD */}
        <div
          style={{
            position: 'absolute',
            top: 60,
            left: 20,
            right: 20,
            height: 520,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: heroOpacity,
            transform: `scale(${reticleScale * camDrift}) translateY(${camPanY}px)`,
          }}
        >
          {/* FUI Reticle 4 góc chữ L */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
            }}
          >
            {/* Top-Left */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 20,
                width: 56,
                height: 56,
                borderTop: `4px solid ${theme.accent}`,
                borderLeft: `4px solid ${theme.accent}`,
                boxShadow: `0 0 16px ${theme.accentGlow}`,
              }}
            />
            {/* Top-Right */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                right: 20,
                width: 56,
                height: 56,
                borderTop: `4px solid ${theme.accent}`,
                borderRight: `4px solid ${theme.accent}`,
                boxShadow: `0 0 16px ${theme.accentGlow}`,
              }}
            />
            {/* Bottom-Left */}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 20,
                width: 56,
                height: 56,
                borderBottom: `4px solid ${theme.accent}`,
                borderLeft: `4px solid ${theme.accent}`,
                boxShadow: `0 0 16px ${theme.accentGlow}`,
              }}
            />
            {/* Bottom-Right */}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                right: 20,
                width: 56,
                height: 56,
                borderBottom: `4px solid ${theme.accent}`,
                borderRight: `4px solid ${theme.accent}`,
                boxShadow: `0 0 16px ${theme.accentGlow}`,
              }}
            />
          </div>

          {/* Kicker nhãn trên số */}
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 24,
              fontWeight: 700,
              color: theme.accent,
              letterSpacing: '0.18em',
              marginBottom: 8,
              textShadow: `0 0 10px ${theme.accentGlow}`,
            }}
          >
            ● PEAK NPU COMPUTE POWER
          </span>

          {/* SỐ CHỦ ĐẠO KHỔNG LỒ ≥ 300px RỰC RỠ TRẮNG / CYAN */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'center',
              lineHeight: 0.9,
            }}
          >
            <span
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 150,
                fontWeight: 900,
                color: '#ffffff',
                letterSpacing: '-0.05em',
                textShadow: `0 0 35px ${theme.accentGlow}, 0 0 70px rgba(56, 189, 248, 0.45)`,
              }}
            >
              MẪU
            </span>
            <span
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 68,
                fontWeight: 800,
                color: '#00f5d4',
                marginLeft: 14,
                letterSpacing: '0.05em',
                textShadow: '0 0 20px #00f5d4',
              }}
            >
              DEMO
            </span>
          </div>

          {/* Subtitle dưới số */}
          <div
            style={{
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: 28,
              fontWeight: 600,
              color: '#cbd5e1',
              marginTop: 18,
              textShadow: '0 2px 4px rgba(0,0,0,0.8)',
            }}
          >
            Hiệu năng điện toán biên NPU thế hệ mới
          </div>
        </div>

        {/* 3 DÒNG THÔNG SỐ LỚN BÊN DƯỚI — HIỆN DIỆN NGAY LẬP TỨC */}
        <div
          style={{
            position: 'absolute',
            bottom: 15,
            left: 20,
            right: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          {specs
            .filter((_: any, i: number) => i !== 1) // Tránh lặp lại spec đã làm hero lớn
            .slice(0, 3)
            .map((item: any, idx: number) => {
              const specProgress = spring({
                frame: frame - (2 + idx * 2),
                fps,
                config: { damping: 14, stiffness: 130 },
              });

              return (
                <div
                  key={item.label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '22px 28px',
                    borderRadius: 16,
                    backgroundColor: theme.surface,
                    border: `1.5px solid ${idx === 0 ? theme.accent : theme.border}`,
                    boxShadow: `0 8px 25px ${theme.shadow}`,
                    opacity: specProgress,
                    transform: `translateY(${(1 - specProgress) * 15}px)`,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: 'JetBrains Mono, monospace',
                        fontSize: 20,
                        fontWeight: 700,
                        color: theme.accent,
                        marginBottom: 4,
                      }}
                    >
                      SPEC 0{idx + 1}
                    </div>
                    <div
                      style={{
                        fontFamily: 'Be Vietnam Pro, sans-serif',
                        fontSize: 32,
                        fontWeight: 700,
                        color: '#ffffff',
                      }}
                    >
                      {item.label}
                    </div>
                  </div>

                  <div
                    style={{
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 48,
                      fontWeight: 800,
                      color: idx === 0 ? '#00f5d4' : '#ffffff',
                      textShadow: idx === 0 ? '0 0 15px rgba(0,245,212,0.6)' : `0 0 10px ${theme.accentGlow}`,
                    }}
                  >
                    {item.value}
                  </div>
                </div>
              );
            })}
        </div>
      </SafeZone>
    </AbsoluteFill>
  );
};
