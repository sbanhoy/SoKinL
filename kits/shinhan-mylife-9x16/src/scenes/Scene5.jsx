import React from 'react';
import {useCurrentFrame, interpolate, spring} from 'remotion';
import {THEME} from '../theme';

export const Scene5 = () => {
  const frame = useCurrentFrame();

  // Label animation (0-15f)
  const labelOpacity = interpolate(frame, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  const labelY = interpolate(frame, [0, 12], [20, 0], {extrapolateRight: 'clamp'});

  // 0% scale slam (0-29f)
  const sprZero = spring({
    frame,
    fps: 30,
    config: {damping: 18, mass: 0.7, stiffness: 140},
  });
  const zeroScale = interpolate(sprZero, [0, 1], [1.3, 1]);
  const zeroOpacity = interpolate(frame, [0, 12], [0, 1], {extrapolateRight: 'clamp'});

  // Sub line "từ giao dịch 1.000.000đ" (15-30f)
  const lineOpacity = interpolate(frame, [15, 30], [0, 1], {extrapolateRight: 'clamp'});
  const lineY = interpolate(frame, [15, 30], [20, 0], {extrapolateRight: 'clamp'});

  // Staggered pills at frames 9, 25, 41
  const pillTimings = [9, 25, 41];
  const pills = [
    '3 THÁNG · 2,5%',
    '6 THÁNG · 4,5%',
    '9 THÁNG · 6,5%',
  ];

  // Footnote fade at frame 49
  const footOpacity = interpolate(frame, [49, 65], [0, 1], {extrapolateRight: 'clamp'});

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
      {/* Label TRẢ GÓP */}
      <div
        style={{
          position: 'absolute',
          top: 260,
          opacity: labelOpacity,
          transform: `translateY(${labelY}px)`,
          fontFamily: THEME.fonts.bvp,
          fontWeight: 800,
          fontSize: 54,
          color: THEME.colors.gold,
          letterSpacing: 6,
          textTransform: 'uppercase',
        }}
      >
        TRẢ GÓP
      </div>

      {/* 0% Big Hero Number */}
      <div
        style={{
          position: 'absolute',
          top: 330,
          opacity: zeroOpacity,
          transform: `scale(${zeroScale})`,
          fontFamily: THEME.fonts.archivo,
          fontWeight: 900,
          fontSize: 380,
          lineHeight: 1,
          letterSpacing: -4,
          backgroundImage: `linear-gradient(180deg, #FFFFFF 20%, ${THEME.colors.lightBlueGrad2} 100%)`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          filter: 'drop-shadow(0 20px 50px rgba(1, 69, 255, 0.4)) drop-shadow(0 0 35px rgba(245, 196, 81, 0.35))',
        }}
      >
        0%
      </div>

      {/* Line "từ giao dịch 1.000.000đ" */}
      <div
        style={{
          position: 'absolute',
          top: 770,
          opacity: lineOpacity,
          transform: `translateY(${lineY}px)`,
          fontFamily: THEME.fonts.bvp,
          fontWeight: 700,
          fontSize: 44,
          color: THEME.colors.white,
          letterSpacing: 1,
        }}
      >
        từ giao dịch 1.000.000đ
      </div>

      {/* 3 Pills Stacked */}
      <div
        style={{
          position: 'absolute',
          top: 880,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 22,
          width: 800,
        }}
      >
        {pills.map((text, idx) => {
          const startF = pillTimings[idx];
          const spr = spring({
            frame: frame - startF,
            fps: 30,
            config: {damping: 16, stiffness: 170},
          });
          const scale = interpolate(spr, [0, 1], [0.85, 1]);
          const opacity = interpolate(spr, [0, 1], [0, 1]);
          const translateY = interpolate(spr, [0, 1], [25, 0]);

          return (
            <div
              key={idx}
              style={{
                opacity,
                transform: `translateY(${translateY}px) scale(${scale})`,
                width: 660,
                height: 84,
                background: THEME.colors.chipBg,
                border: `1.5px solid ${THEME.colors.chipBorder}`,
                borderRadius: 24,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(12px)',
                boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
              }}
            >
              <span
                style={{
                  fontFamily: THEME.fonts.bvp,
                  fontWeight: 800,
                  fontSize: 34,
                  color: THEME.colors.white,
                  letterSpacing: 2,
                }}
              >
                {text}
              </span>
            </div>
          );
        })}
      </div>

      {/* Footnote */}
      <div
        style={{
          position: 'absolute',
          top: 1520,
          width: 900,
          opacity: footOpacity,
          fontFamily: THEME.fonts.bvp,
          fontWeight: 400,
          fontSize: 30,
          color: THEME.colors.mutedBlue,
          textAlign: 'center',
          lineHeight: 1.4,
        }}
      >
        Phí chuyển đổi theo kỳ hạn; điều kiện theo Shinhan Bank
      </div>
    </div>
  );
};
