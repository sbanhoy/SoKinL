import React from 'react';
import {useCurrentFrame, interpolate, spring} from 'remotion';
import {THEME} from '../theme';

export const Scene4 = () => {
  const frame = useCurrentFrame();

  // Slide-in for left and right boxes (0-30f)
  const sprL = spring({
    frame,
    fps: 30,
    config: {damping: 18, mass: 0.7, stiffness: 140},
  });
  const leftX = interpolate(sprL, [0, 1], [-220, 0]);
  const rightX = interpolate(sprL, [0, 1], [220, 0]);
  const boxOpacity = interpolate(frame, [0, 15], [0, 1], {extrapolateRight: 'clamp'});

  // Equal sign slam (5-25f)
  const sprEq = spring({
    frame: frame - 5,
    fps: 30,
    config: {damping: 14, stiffness: 200},
  });
  const eqScale = interpolate(sprEq, [0, 1], [2.4, 1]);
  const eqOpacity = interpolate(frame, [5, 15], [0, 1], {extrapolateRight: 'clamp'});

  // Coin bounce (subtle sin)
  const coinBounce = Math.sin(frame / 8) * 8;

  // Subtitle fade at frame 20
  const subOpacity = interpolate(frame, [20, 36], [0, 1], {extrapolateRight: 'clamp'});
  const subY = interpolate(frame, [20, 36], [25, 0], {extrapolateRight: 'clamp'});

  // Footnote fade at frame 35
  const footOpacity = interpolate(frame, [35, 50], [0, 1], {extrapolateRight: 'clamp'});

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* 1 ĐIỂM = 1 ĐỒNG Central Equation Block */}
      <div
        style={{
          position: 'absolute',
          top: 500,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 32,
        }}
      >
        {/* Left: 1 ĐIỂM */}
        <div
          style={{
            opacity: boxOpacity,
            transform: `translateX(${leftX}px)`,
            width: 330,
            height: 170,
            background: THEME.colors.chipBg,
            border: `2px solid ${THEME.colors.chipBorder}`,
            borderRadius: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(16px)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
          }}
        >
          <span
            style={{
              fontFamily: THEME.fonts.archivo,
              fontWeight: 900,
              fontSize: 54,
              color: THEME.colors.white,
              letterSpacing: 2,
            }}
          >
            1 ĐIỂM
          </span>
        </div>

        {/* Center: = */}
        <div
          style={{
            opacity: eqOpacity,
            transform: `scale(${eqScale})`,
            fontFamily: THEME.fonts.archivo,
            fontWeight: 900,
            fontSize: 120,
            color: THEME.colors.gold,
            lineHeight: 1,
            textShadow: '0 0 30px rgba(245, 196, 81, 0.6)',
          }}
        >
          =
        </div>

        {/* Right: 1 ĐỒNG */}
        <div
          style={{
            opacity: boxOpacity,
            transform: `translateX(${rightX}px)`,
            width: 330,
            height: 170,
            background: THEME.colors.chipBg,
            border: `2px solid ${THEME.colors.chipBorder}`,
            borderRadius: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(16px)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
          }}
        >
          <span
            style={{
              fontFamily: THEME.fonts.archivo,
              fontWeight: 900,
              fontSize: 54,
              color: THEME.colors.white,
              letterSpacing: 2,
            }}
          >
            1 ĐỒNG
          </span>
        </div>
      </div>

      {/* 3 Gold Coins SVG Stacked with gentle bounce */}
      <div
        style={{
          position: 'absolute',
          top: 790,
          transform: `translateY(${coinBounce}px)`,
          display: 'flex',
          justifyContent: 'center',
          filter: 'drop-shadow(0 15px 35px rgba(245, 196, 81, 0.35))',
        }}
      >
        <svg width="220" height="180" viewBox="0 0 220 180" fill="none">
          {/* Coin 1 (Bottom) */}
          <ellipse cx="110" cy="130" rx="75" ry="32" fill="#C99828" />
          <ellipse cx="110" cy="122" rx="75" ry="32" fill="#F5C451" stroke="#FFE799" strokeWidth="4" />
          <ellipse cx="110" cy="122" rx="52" ry="22" stroke="#D19E2B" strokeWidth="2.5" strokeDasharray="6 4" />

          {/* Coin 2 (Middle) */}
          <ellipse cx="110" cy="95" rx="75" ry="32" fill="#C99828" />
          <ellipse cx="110" cy="87" rx="75" ry="32" fill="#F5C451" stroke="#FFE799" strokeWidth="4" />
          <ellipse cx="110" cy="87" rx="52" ry="22" stroke="#D19E2B" strokeWidth="2.5" strokeDasharray="6 4" />

          {/* Coin 3 (Top) */}
          <ellipse cx="110" cy="60" rx="75" ry="32" fill="#C99828" />
          <ellipse cx="110" cy="52" rx="75" ry="32" fill="#F5C451" stroke="#FFE799" strokeWidth="4" />
          <ellipse cx="110" cy="52" rx="52" ry="22" stroke="#D19E2B" strokeWidth="2.5" strokeDasharray="6 4" />
          <text
            x="110"
            y="59"
            textAnchor="middle"
            fill="#7A5200"
            fontSize="26"
            fontFamily="Archivo, sans-serif"
            fontWeight="900"
          >
            ₫
          </text>
        </svg>
      </div>

      {/* Subtitle Pill */}
      <div
        style={{
          position: 'absolute',
          top: 1080,
          opacity: subOpacity,
          transform: `translateY(${subY}px)`,
          background: THEME.colors.chipBg,
          border: '1.5px solid rgba(245, 196, 81, 0.45)',
          borderRadius: 40,
          padding: '18px 44px',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
        }}
      >
        <span
          style={{
            fontFamily: THEME.fonts.bvp,
            fontWeight: 700,
            fontSize: 44,
            color: THEME.colors.white,
            letterSpacing: 0.5,
          }}
        >
          Quy đổi tiền mặt từ 15.000 điểm
        </span>
      </div>

      {/* Footnote */}
      <div
        style={{
          position: 'absolute',
          top: 1540,
          opacity: footOpacity,
          fontFamily: THEME.fonts.bvp,
          fontWeight: 400,
          fontSize: 28,
          color: THEME.colors.mutedBlue,
          textAlign: 'center',
        }}
      >
        Theo thông cáo Shinhan Bank
      </div>
    </div>
  );
};
