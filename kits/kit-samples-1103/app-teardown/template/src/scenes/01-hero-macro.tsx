import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile } from 'remotion';
import { getTheme } from '../theme';
import { SafeZone } from '../components/SafeZone';

export const HeroMacro: React.FC<{ script: any }> = ({ script }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = getTheme(script.style);

  // Hiệu ứng hé sáng từ bóng tối (bắt đầu ngay từ frame 0 với base opacity 0.25 để không bị black frame)
  const fadeIn = interpolate(frame, [0, 15], [0.25, 1], { extrapolateRight: 'clamp' });

  // Camera đẩy cận cảnh macro mượt mà (scale 0.96 -> 1.08)
  const camScale = interpolate(frame, [0, 75], [0.96, 1.08], { extrapolateRight: 'clamp' });
  const camPanY = interpolate(frame, [0, 75], [20, -15], { extrapolateRight: 'clamp' });

  // Dải sáng quét spotlight qua bề mặt nhôm kim loại (Sheen)
  const sheenP = interpolate(frame, [10, 55], [-120, 220], { extrapolateRight: 'clamp' });

  // Text xuất hiện nhanh, rõ ràng
  const textProgress = spring({
    frame: frame - 4,
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg, overflow: 'hidden' }}>
      <SafeZone>
        {/* Lưới kỹ thuật bàn mổ (Technical Grid) chỉ hiển thị trong Safe Zone */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(${theme.grid} 1px, transparent 1px), linear-gradient(90deg, ${theme.grid} 1px, transparent 1px)`,
            backgroundSize: '48px 48px',
            opacity: 0.9,
          }}
        />

        {/* Vòng sáng spotlight trung tâm — điểm sáng mạnh nhất khung hình */}
        <div
          style={{
            position: 'absolute',
            top: '48%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 720,
            height: 720,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${theme.accentGlow} 0%, rgba(56,189,248,0.2) 35%, transparent 70%)`,
            filter: 'blur(32px)',
            opacity: (0.35 + 0.65 * fadeIn) * 0.95,
          }}
        />

        {/* Khối chip đa tầng có chiều sâu thực tế (CSS 3D / Substrate / Traces / Pins) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${camScale}) translateY(${camPanY}px)`,
            opacity: fadeIn,
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 580,
              height: 580,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Lớp 1: Đế chip Substrate BGA viền vát cạnh kim loại */}
            <div
              style={{
                position: 'absolute',
                width: 560,
                height: 560,
                borderRadius: 32,
                background: 'linear-gradient(135deg, #101c27 0%, #1e3146 50%, #0d1722 100%)',
                border: `2px solid ${theme.accent}`,
                boxShadow: `0 30px 70px ${theme.shadow}, 0 0 45px ${theme.accentGlow}`,
              }}
            >
              {/* Lưới chân tiếp xúc mạ vàng (Gold LGA Pad Array) */}
              <div
                style={{
                  position: 'absolute',
                  inset: 12,
                  borderRadius: 24,
                  border: '1px dashed rgba(56, 189, 248, 0.35)',
                  pointerEvents: 'none',
                }}
              />

              {/* Đường vi mạch dạng path SVG phát quang */}
              <svg
                width="556"
                height="556"
                viewBox="0 0 556 556"
                style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
              >
                <path
                  d="M 40 40 L 140 40 L 180 80 M 40 516 L 140 516 L 180 476 M 516 40 L 416 40 L 376 80 M 516 516 L 416 516 L 376 476"
                  stroke={theme.accent}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.75"
                />
                <circle cx="180" cy="80" r="4" fill={theme.accent} />
                <circle cx="180" cy="476" r="4" fill={theme.accent} />
                <circle cx="376" cy="80" r="4" fill={theme.accent} />
                <circle cx="376" cy="476" r="4" fill={theme.accent} />
              </svg>
            </div>

            {/* Lớp 2: Ảnh Packshot nhân SoC chính diện */}
            <div
              style={{
                position: 'relative',
                width: 440,
                height: 440,
                borderRadius: 20,
                overflow: 'hidden',
                boxShadow: `0 15px 40px rgba(0, 0, 0, 0.7)`,
              }}
            >
              <Img
                src={staticFile(script.packshot || 'packshot/device-core.png')}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                }}
              />

              {/* Ánh sáng quét bóng bẩy vật lý (Spotlight Sheen) */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${sheenP}%`,
                  width: '45%',
                  background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)',
                  transform: 'skewX(-25deg)',
                  pointerEvents: 'none',
                }}
              />
            </div>

            {/* Huy hiệu thông số vi mô gắn trên thân chip */}
            <div
              style={{
                position: 'absolute',
                bottom: 24,
                padding: '6px 16px',
                borderRadius: 6,
                backgroundColor: 'rgba(10, 16, 22, 0.9)',
                border: `1px solid ${theme.accent}`,
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 18,
                fontWeight: 700,
                color: theme.accent,
                boxShadow: `0 4px 16px ${theme.shadow}`,
                letterSpacing: '0.08em',
              }}
            >
              MẪU DEMO // DỮ LIỆU MINH HOẠ
            </div>
          </div>
        </div>

        {/* HUD Header & Tiêu đề mở màn — tương phản cao, đọc rõ nét */}
        <div
          style={{
            position: 'absolute',
            top: 20,
            left: 20,
            right: 20,
            opacity: textProgress,
            transform: `translateY(${(1 - textProgress) * 20}px)`,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '8px 20px',
              borderRadius: 8,
              backgroundColor: theme.surfaceSubtle,
              border: `1px solid ${theme.accent}`,
              boxShadow: `0 0 20px ${theme.accentGlow}`,
              marginBottom: 16,
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: theme.accent,
                boxShadow: `0 0 10px ${theme.accent}`,
              }}
            />
            <span
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 22,
                fontWeight: 700,
                color: theme.accent,
                letterSpacing: '0.12em',
              }}
            >
              {script.category || 'HARDWARE TEARDOWN LAB'}
            </span>
          </div>

          <h1
            style={{
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: 76,
              fontWeight: 800,
              color: '#ffffff',
              margin: 0,
              letterSpacing: '-0.02em',
              lineHeight: 1.1,
              textShadow: `0 0 25px ${theme.accentGlow}, 0 2px 4px rgba(0,0,0,0.8)`,
            }}
          >
            {script.name}
          </h1>

          <p
            style={{
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: 32,
              color: '#cbd5e1',
              marginTop: 10,
              fontWeight: 500,
              textShadow: '0 2px 6px rgba(0,0,0,0.8)',
            }}
          >
            {script.tagline || 'Sức mạnh điện toán biên thế hệ mới.'}
          </p>
        </div>

        {/* Thước đo kỹ thuật đáy (Telemetry Footer) nằm an toàn trong Safe Zone */}
        <div
          style={{
            position: 'absolute',
            bottom: 15,
            left: 20,
            right: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 20,
            fontWeight: 600,
            color: theme.accent,
            borderTop: `1px solid ${theme.border}`,
            paddingTop: 12,
          }}
        >
          <span>CAM: MACRO 0.95X</span>
          <span>1080x1920 30FPS</span>
          <span>STATUS: SCAN READY</span>
        </div>
      </SafeZone>
    </AbsoluteFill>
  );
};
