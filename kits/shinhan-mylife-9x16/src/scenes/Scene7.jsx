import React from 'react';
import {useCurrentFrame, interpolate, spring, staticFile, Img} from 'remotion';
import {THEME} from '../theme';

const LAYOUT = {
  logoTop: 150,
  logoWidth: 360,
  kickerTop: 360,
  openCardTop: 430,
  openCardSize: 84,
  shinhanTop: 540,
  shinhanSize: 96,
  mylifeTop: 660,
  mylifeSize: 118,
  pillsTop: 900,
  pillHeight: 96,
  pillGap: 18,
  pillWidth: 660,
  pillFontSize: 34,
  disclaimerTop: 1500,
  disclaimerWidth: 900,
  disclaimerFontSize: 24,
};

// Đáy khối tiêu đề (tính cả descender của "MYLIFE"), so với mép trên cột pill.
const TITLE_BOTTOM = LAYOUT.mylifeTop + Math.round(LAYOUT.mylifeSize * 1.1);
if (TITLE_BOTTOM + 40 > LAYOUT.pillsTop) {
  throw new Error(
    `Scene7 layout overlap: titleBottom ${TITLE_BOTTOM} + 40 > pillsTop ${LAYOUT.pillsTop}`,
  );
}

const PILLS = ['shinhan.com.vn', 'App Shinhan SOL', 'Hotline 1900 1577'];
const PILL_TIMINGS = [17, 25, 33];

const DISCLAIMER_LINES = [
  'Lãi suất thường 30,8%/năm (hạng Bạch Kim)',
  'Phí thường niên từ 110.000đ/năm (đã gồm VAT)',
  'Thông tin tham khảo tại 27/10/2026; điều kiện chi tiết theo Shinhan Bank',
  'Video demo — không phải ấn phẩm chính thức của Shinhan Bank Việt Nam',
];

export const Scene7 = () => {
  const frame = useCurrentFrame();

  // Logo & Kicker fade (0-12f)
  const headerOpacity = interpolate(frame, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  const headerY = interpolate(frame, [0, 12], [20, 0], {extrapolateRight: 'clamp'});

  // Text slam spring (frame 9+)
  const sprText = spring({
    frame: frame - 9,
    fps: 30,
    config: {damping: 16, mass: 0.7, stiffness: 160},
  });
  const textScale = interpolate(sprText, [0, 1], [1.2, 1]);
  const textOpacity = interpolate(frame, [9, 18], [0, 1], {extrapolateRight: 'clamp'});

  // Light sweep (107-137f)
  const sweepX = interpolate(frame, [107, 137], [-500, 1400], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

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
      {/* Logo */}
      <div
        style={{
          position: 'absolute',
          top: LAYOUT.logoTop,
          opacity: headerOpacity,
          transform: `translateY(${headerY}px)`,
        }}
      >
        <Img
          src={staticFile('assets/shinhan/logo_shinhan_white_transparent.png')}
          style={{width: LAYOUT.logoWidth, height: 'auto'}}
        />
      </div>

      {/* Kicker */}
      <div
        style={{
          position: 'absolute',
          top: LAYOUT.kickerTop,
          opacity: headerOpacity,
          transform: `translateY(${headerY}px)`,
          fontFamily: THEME.fonts.bvp,
          fontWeight: 800,
          fontSize: 40,
          color: THEME.colors.gold,
          letterSpacing: 4,
          textTransform: 'uppercase',
          lineHeight: 1,
        }}
      >
        SẴN SÀNG MỞ THẺ?
      </div>

      {/* CTA Headlines (absolute y per spec) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 1080,
          height: 1920,
          opacity: textOpacity,
          transform: `scale(${textScale})`,
          transformOrigin: 'center 640px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: LAYOUT.openCardTop,
            left: 0,
            width: 1080,
            fontFamily: THEME.fonts.archivo,
            fontWeight: 900,
            fontSize: LAYOUT.openCardSize,
            color: THEME.colors.white,
            letterSpacing: 3,
            lineHeight: 1,
            textShadow: '0 10px 30px rgba(0,0,0,0.5)',
          }}
        >
          MỞ THẺ
        </div>
        <div
          style={{
            position: 'absolute',
            top: LAYOUT.shinhanTop,
            left: 0,
            width: 1080,
            fontFamily: THEME.fonts.archivo,
            fontWeight: 900,
            fontSize: LAYOUT.shinhanSize,
            color: THEME.colors.white,
            letterSpacing: 3,
            lineHeight: 1,
            textShadow: '0 10px 30px rgba(0,0,0,0.5)',
          }}
        >
          SHINHAN
        </div>
        <div
          style={{
            position: 'absolute',
            top: LAYOUT.mylifeTop,
            left: 0,
            width: 1080,
            fontFamily: THEME.fonts.archivo,
            fontWeight: 900,
            fontSize: LAYOUT.mylifeSize,
            lineHeight: 1,
            letterSpacing: 3,
            backgroundImage: `linear-gradient(180deg, #FFFFFF 20%, ${THEME.colors.lightBlueGrad} 100%)`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 15px 40px rgba(1,69,255,0.4))',
          }}
        >
          MYLIFE
        </div>
      </div>

      {/* 3 Channel Pills */}
      <div
        style={{
          position: 'absolute',
          top: LAYOUT.pillsTop,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: LAYOUT.pillGap,
        }}
      >
        {PILLS.map((text, idx) => {
          const spr = spring({
            frame: frame - PILL_TIMINGS[idx],
            fps: 30,
            config: {damping: 16, stiffness: 170},
          });
          const scale = interpolate(spr, [0, 1], [0.85, 1]);
          const opacity = interpolate(spr, [0, 1], [0, 1]);
          const translateY = interpolate(spr, [0, 1], [30, 0]);

          return (
            <div
              key={idx}
              style={{
                opacity,
                transform: `translateY(${translateY}px) scale(${scale})`,
                width: LAYOUT.pillWidth,
                height: LAYOUT.pillHeight,
                background: THEME.colors.chipBg,
                border: '1.5px solid rgba(245, 196, 81, 0.5)',
                borderRadius: LAYOUT.pillHeight / 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(16px)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
              }}
            >
              <span
                style={{
                  fontFamily: THEME.fonts.bvp,
                  fontWeight: 800,
                  fontSize: LAYOUT.pillFontSize,
                  color: THEME.colors.white,
                  letterSpacing: 1,
                }}
              >
                {text}
              </span>
            </div>
          );
        })}
      </div>

      {/* Light sweep beam */}
      {frame >= 107 && frame <= 137 && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: sweepX,
            width: 140,
            height: '100%',
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
            transform: 'skewX(-25deg)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Disclaimer (4 separate lines) */}
      <div
        style={{
          position: 'absolute',
          top: LAYOUT.disclaimerTop,
          width: LAYOUT.disclaimerWidth,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          opacity: headerOpacity,
        }}
      >
        {DISCLAIMER_LINES.map((line, idx) => (
          <div
            key={idx}
            style={{
              fontFamily: THEME.fonts.bvp,
              fontWeight: 400,
              fontSize: LAYOUT.disclaimerFontSize,
              color: THEME.colors.disclaimerBlue,
              lineHeight: 1.5,
            }}
          >
            {line}
          </div>
        ))}
      </div>
    </div>
  );
};
