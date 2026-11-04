import React from 'react';
import {useCurrentFrame, interpolate, spring, staticFile, Img} from 'remotion';
import {THEME} from '../theme';

export const Scene2 = () => {
  const frame = useCurrentFrame();

  // KV card spring in (0-28f)
  const sprCard = spring({
    frame,
    fps: 30,
    config: {damping: 18, mass: 0.7, stiffness: 140},
  });
  const cardScale = interpolate(sprCard, [0, 1], [0.94, 1]);
  const cardTranslateY = interpolate(sprCard, [0, 1], [80, 0]);
  const cardOpacity = interpolate(frame, [0, 15], [0, 1], {extrapolateRight: 'clamp'});

  // Float sin wave (6px)
  const floatY = Math.sin(frame / 12) * 6;

  // Chip pop at frame 8
  const sprChip = spring({
    frame: frame - 8,
    fps: 30,
    config: {damping: 15, stiffness: 180},
  });
  const chipScale = interpolate(sprChip, [0, 1], [0.7, 1]);
  const chipOpacity = interpolate(sprChip, [0, 1], [0, 1]);

  // Bottom text fade-up at frame 22
  const textOpacity = interpolate(frame, [22, 38], [0, 1], {extrapolateRight: 'clamp'});
  const textY = interpolate(frame, [22, 38], [30, 0], {extrapolateRight: 'clamp'});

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
      {/* Top Chip above KV */}
      <div
        style={{
          position: 'absolute',
          top: 480,
          left: 100,
          opacity: chipOpacity,
          transform: `scale(${chipScale})`,
          background: 'rgba(255, 255, 255, 0.1)',
          border: '1.5px solid rgba(245, 196, 81, 0.6)',
          borderRadius: 40,
          padding: '14px 28px',
          backdropFilter: 'blur(16px)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
          zIndex: 10,
        }}
      >
        <span
          style={{
            fontFamily: THEME.fonts.bvp,
            fontWeight: 800,
            fontSize: 36,
            color: THEME.colors.white,
            letterSpacing: 2,
          }}
        >
          HẠNG BẠCH KIM · VISA
        </span>
      </div>

      {/* Official KV Card */}
      <div
        style={{
          position: 'absolute',
          top: 570,
          opacity: cardOpacity,
          transform: `translateY(${cardTranslateY + floatY}px) scale(${cardScale}) rotate(-5deg)`,
          width: 880,
          height: 495,
          borderRadius: 28,
          border: '2px solid rgba(245, 196, 81, 0.35)',
          overflow: 'hidden',
          boxShadow: '0 35px 80px rgba(0, 0, 0, 0.75), 0 0 50px rgba(1, 69, 255, 0.3)',
        }}
      >
        <Img
          src={staticFile('assets/shinhan/card_mylife_platinum.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </div>

      {/* Text below KV */}
      <div
        style={{
          position: 'absolute',
          top: 1220,
          width: 920,
          opacity: textOpacity,
          transform: `translateY(${textY}px)`,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: THEME.fonts.bvp,
            fontWeight: 800,
            fontSize: 48,
            color: THEME.colors.white,
            lineHeight: 1.35,
            letterSpacing: 0.5,
            textShadow: '0 8px 24px rgba(0,0,0,0.6)',
          }}
        >
          TÍCH ĐIỂM CHO 4 NHÓM CHI TIÊU HẰNG NGÀY
        </div>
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
        Nguồn: Shinhan Bank
      </div>
    </div>
  );
};
