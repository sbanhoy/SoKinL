import React from 'react';
import {useCurrentFrame, interpolate, spring} from 'remotion';
import {THEME} from '../theme';

export const Scene3 = () => {
  const frame = useCurrentFrame();

  // Top Label motion
  const labelOpacity = interpolate(frame, [0, 10], [0, 1], {extrapolateRight: 'clamp'});
  const labelY = interpolate(frame, [0, 10], [20, 0], {extrapolateRight: 'clamp'});

  // 10% count up (0 to 10)
  const count = Math.min(10, Math.floor(interpolate(frame, [0, 24], [0, 10], {extrapolateRight: 'clamp'})));

  // Spring scale 1.25 -> 1
  const sprNum = spring({
    frame,
    fps: 30,
    config: {damping: 18, mass: 0.7, stiffness: 140},
  });
  const numScale = interpolate(sprNum, [0, 1], [1.25, 1]);
  const numOpacity = interpolate(frame, [0, 10], [0, 1], {extrapolateRight: 'clamp'});

  // Gold glow pulsing with beat
  const glowPulse = 30 + Math.sin(frame / 8) * 15;

  // Staggered chips (local frames 14, 47, 80, 113)
  const chipTimings = [14, 47, 80, 113];
  const chips = [
    'DI CHUYỂN',
    'SIÊU THỊ & CỬA HÀNG TIỆN LỢI',
    'ĂN UỐNG',
    'GIẢI TRÍ',
  ];

  // Footer fade at frame 44
  const footerOpacity = interpolate(frame, [44, 60], [0, 1], {extrapolateRight: 'clamp'});
  const footerY = interpolate(frame, [44, 60], [20, 0], {extrapolateRight: 'clamp'});

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Top Label */}
      <div
        style={{
          position: 'absolute',
          top: 270,
          opacity: labelOpacity,
          transform: `translateY(${labelY}px)`,
          fontFamily: THEME.fonts.bvp,
          fontWeight: 800,
          fontSize: 48,
          color: THEME.colors.gold,
          letterSpacing: 4,
          textTransform: 'uppercase',
        }}
      >
        TÍCH ĐIỂM
      </div>

      {/* 10% Big Hero Number */}
      <div
        style={{
          position: 'absolute',
          top: 340,
          opacity: numOpacity,
          transform: `scale(${numScale})`,
          fontFamily: THEME.fonts.archivo,
          fontWeight: 900,
          fontSize: 410,
          lineHeight: 1,
          letterSpacing: -6,
          backgroundImage: `linear-gradient(180deg, #FFFFFF 20%, ${THEME.colors.lightBlueGrad2} 100%)`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          filter: `drop-shadow(0 0 ${glowPulse}px rgba(245, 196, 81, 0.5)) drop-shadow(0 20px 50px rgba(1, 69, 255, 0.4))`,
        }}
      >
        {count}%
      </div>

      {/* 4 Chips Grid (2x2) */}
      <div
        style={{
          position: 'absolute',
          top: 860,
          width: 920,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 20,
        }}
      >
        {chips.map((text, idx) => {
          const startF = chipTimings[idx];
          const spr = spring({
            frame: frame - startF,
            fps: 30,
            config: {damping: 16, stiffness: 170},
          });
          const scale = interpolate(spr, [0, 1], [0.8, 1]);
          const opacity = interpolate(spr, [0, 1], [0, 1]);

          return (
            <div
              key={idx}
              style={{
                opacity,
                transform: `scale(${scale})`,
                background: THEME.colors.chipBg,
                border: `1.5px solid ${THEME.colors.chipBorder}`,
                borderRadius: 24,
                padding: '24px 20px',
                minHeight: 140,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                backdropFilter: 'blur(12px)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
              }}
            >
              <div
                style={{
                  fontFamily: THEME.fonts.bvp,
                  fontWeight: 800,
                  fontSize: text.length > 20 ? 30 : 36,
                  color: THEME.colors.white,
                  lineHeight: 1.25,
                  letterSpacing: 0.5,
                }}
              >
                {text}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer info */}
      <div
        style={{
          position: 'absolute',
          top: 1400,
          width: 940,
          opacity: footerOpacity,
          transform: `translateY(${footerY}px)`,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: THEME.fonts.bvp,
            fontWeight: 700,
            fontSize: 36,
            color: THEME.colors.white,
            lineHeight: 1.35,
          }}
        >
          Tối đa 1.200.000 điểm/kỳ sao kê
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: THEME.fonts.bvp,
            fontWeight: 400,
            fontSize: 30,
            lineHeight: 1.35,
            color: THEME.colors.mutedBlue,
          }}
        >
          Chi tiêu khác: 0,4% · Điều kiện áp dụng theo Shinhan Bank
        </div>
      </div>
    </div>
  );
};
