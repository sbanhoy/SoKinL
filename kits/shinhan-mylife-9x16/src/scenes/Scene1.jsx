import React from 'react';
import {useCurrentFrame, interpolate, spring, staticFile, Img} from 'remotion';
import {THEME} from '../theme';

export const Scene1 = () => {
  const frame = useCurrentFrame();

  // Kicker motion (0-8f)
  const kickerOpacity = interpolate(frame, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  const kickerY = interpolate(frame, [0, 8], [25, 0], {extrapolateRight: 'clamp'});

  // Logo motion (0-12f)
  const logoOpacity = interpolate(frame, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  const logoY = interpolate(frame, [0, 12], [20, 0], {extrapolateRight: 'clamp'});

  // Gold hairline wipe (20-40f)
  const lineWidth = interpolate(frame, [20, 40], [0, 360], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // SHINHAN rise (10-22f)
  const shinhanOpacity = interpolate(frame, [10, 22], [0, 1], {extrapolateRight: 'clamp'});
  const shinhanY = interpolate(frame, [10, 22], [35, 0], {extrapolateRight: 'clamp'});

  // MYLIFE scale spring (10-30f)
  const sprLife = spring({
    frame: frame - 10,
    fps: 30,
    config: {damping: 18, mass: 0.7, stiffness: 140},
  });
  const lifeScale = interpolate(sprLife, [0, 1], [1.18, 1]);
  const lifeOpacity = interpolate(frame, [10, 18], [0, 1], {extrapolateRight: 'clamp'});

  // Light sweep on MYLIFE (30-65f)
  const sweepPos = interpolate(frame, [30, 65], [-100, 200], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // Subtitle (25-40f)
  const subOpacity = interpolate(frame, [25, 40], [0, 1], {extrapolateRight: 'clamp'});
  const subY = interpolate(frame, [25, 40], [20, 0], {extrapolateRight: 'clamp'});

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
      {/* Top Logo & Hairline */}
      <div
        style={{
          position: 'absolute',
          top: 160,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: logoOpacity,
          transform: `translateY(${logoY}px)`,
        }}
      >
        <Img
          src={staticFile('assets/shinhan/logo_shinhan_white_transparent.png')}
          style={{width: 360, height: 'auto'}}
        />
        <div
          style={{
            marginTop: 24,
            width: lineWidth,
            height: 2,
            background: THEME.colors.gold,
            borderRadius: 1,
          }}
        />
      </div>

      {/* Main Typography Block */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          marginTop: 80,
        }}
      >
        {/* Kicker */}
        <div
          style={{
            opacity: kickerOpacity,
            transform: `translateY(${kickerY}px)`,
            fontFamily: THEME.fonts.bvp,
            fontWeight: 800,
            fontSize: 40,
            color: THEME.colors.gold,
            letterSpacing: 6,
            marginBottom: 28,
            textTransform: 'uppercase',
          }}
        >
          THẺ TÍN DỤNG MỚI
        </div>

        {/* SHINHAN */}
        <div
          style={{
            opacity: shinhanOpacity,
            transform: `translateY(${shinhanY}px)`,
            fontFamily: THEME.fonts.archivo,
            fontWeight: 900,
            fontSize: 96,
            color: THEME.colors.white,
            letterSpacing: 4,
            lineHeight: 1,
            textShadow: '0 10px 30px rgba(0,0,0,0.5)',
          }}
        >
          SHINHAN
        </div>

        {/* MYLIFE with gradient and light sweep */}
        <div
          style={{
            position: 'relative',
            opacity: lifeOpacity,
            transform: `scale(${lifeScale})`,
            marginTop: 8,
            fontFamily: THEME.fonts.archivo,
            fontWeight: 900,
            fontSize: 210,
            lineHeight: 1,
            letterSpacing: 4,
            backgroundImage: `linear-gradient(180deg, #FFFFFF 20%, ${THEME.colors.lightBlueGrad} 100%)`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 15px 40px rgba(1,69,255,0.4))',
          }}
        >
          MYLIFE
          {/* Subtle light sweep reflection */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: `${sweepPos}%`,
              width: '60px',
              height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
              transform: 'skewX(-25deg)',
              pointerEvents: 'none',
              mixBlendMode: 'overlay',
            }}
          />
        </div>

        {/* Subtitle */}
        <div
          style={{
            opacity: subOpacity,
            transform: `translateY(${subY}px)`,
            marginTop: 40,
            fontFamily: THEME.fonts.bvp,
            fontWeight: 700,
            fontSize: 44,
            color: THEME.colors.mutedBlue,
            letterSpacing: 1.5,
          }}
        >
          Ra mắt 13.07.2026
        </div>
      </div>
    </div>
  );
};
