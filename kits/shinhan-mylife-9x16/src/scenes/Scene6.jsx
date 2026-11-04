import React from 'react';
import {useCurrentFrame, interpolate, spring} from 'remotion';
import {THEME} from '../theme';

export const Scene6 = () => {
  const frame = useCurrentFrame();

  // Title fade (0-15f)
  const titleOpacity = interpolate(frame, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  const titleY = interpolate(frame, [0, 12], [20, 0], {extrapolateRight: 'clamp'});

  // Stagger 3 rows (frames 8, 20, 32)
  const rowTimings = [8, 20, 32];

  // Footnote fade — fully visible by local frame 70 (global 692, before global 700)
  const footOpacity = interpolate(frame, [55, 70], [0, 1], {extrapolateRight: 'clamp'});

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
      {/* Title */}
      <div
        style={{
          position: 'absolute',
          top: 270,
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
          fontFamily: THEME.fonts.bvp,
          fontWeight: 800,
          fontSize: 44,
          color: THEME.colors.gold,
          letterSpacing: 4,
          textTransform: 'uppercase',
        }}
      >
        QUYỀN LỢI ĐI KÈM
      </div>

      {/* 3 Rows Cards */}
      <div
        style={{
          position: 'absolute',
          top: 380,
          width: 900,
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
        }}
      >
        {/* Row 1: Bảo hiểm du lịch */}
        {(() => {
          const spr = spring({
            frame: frame - rowTimings[0],
            fps: 30,
            config: {damping: 16, stiffness: 160},
          });
          const opacity = interpolate(spr, [0, 1], [0, 1]);
          const translateY = interpolate(spr, [0, 1], [40, 0]);

          return (
            <div
              style={{
                opacity,
                transform: `translateY(${translateY}px)`,
                background: THEME.colors.chipBg,
                border: `1.5px solid ${THEME.colors.chipBorder}`,
                borderRadius: 28,
                padding: '30px 36px',
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                backdropFilter: 'blur(16px)',
                boxShadow: '0 12px 35px rgba(0,0,0,0.3)',
              }}
            >
              {/* Shield Icon SVG */}
              <div style={{flexShrink: 0, width: 64, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#F5C451" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </div>
              <div
                style={{
                  fontFamily: THEME.fonts.bvp,
                  fontWeight: 800,
                  fontSize: 48,
                  color: THEME.colors.white,
                  letterSpacing: 1,
                }}
              >
                BẢO HIỂM DU LỊCH
              </div>
            </div>
          );
        })()}

        {/* Row 2: Chứng minh tài chính VISA Hàn Quốc */}
        {(() => {
          const spr = spring({
            frame: frame - rowTimings[1],
            fps: 30,
            config: {damping: 16, stiffness: 160},
          });
          const opacity = interpolate(spr, [0, 1], [0, 1]);
          const translateY = interpolate(spr, [0, 1], [40, 0]);

          return (
            <div
              style={{
                opacity,
                transform: `translateY(${translateY}px)`,
                background: THEME.colors.chipBg,
                border: `1.5px solid ${THEME.colors.chipBorder}`,
                borderRadius: 28,
                padding: '30px 36px',
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                backdropFilter: 'blur(16px)',
                boxShadow: '0 12px 35px rgba(0,0,0,0.3)',
              }}
            >
              {/* Passport / Globe Icon SVG */}
              <div style={{flexShrink: 0, width: 64, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#F5C451" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              </div>
              <div
                style={{
                  fontFamily: THEME.fonts.bvp,
                  fontWeight: 800,
                  fontSize: 42,
                  color: THEME.colors.white,
                  lineHeight: 1.35,
                  letterSpacing: 0.5,
                }}
              >
                HỖ TRỢ CHỨNG MINH TÀI CHÍNH VISA HÀN QUỐC
              </div>
            </div>
          );
        })()}

        {/* Row 3: 4 hạng thẻ */}
        {(() => {
          const spr = spring({
            frame: frame - rowTimings[2],
            fps: 30,
            config: {damping: 16, stiffness: 160},
          });
          const opacity = interpolate(spr, [0, 1], [0, 1]);
          const translateY = interpolate(spr, [0, 1], [40, 0]);

          return (
            <div
              style={{
                opacity,
                transform: `translateY(${translateY}px)`,
                background: THEME.colors.chipBg,
                border: `1.5px solid ${THEME.colors.chipBorder}`,
                borderRadius: 28,
                padding: '30px 36px',
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                backdropFilter: 'blur(16px)',
                boxShadow: '0 12px 35px rgba(0,0,0,0.3)',
              }}
            >
              {/* 4 Cards Grid Icon SVG */}
              <div style={{flexShrink: 0, width: 64, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#F5C451" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                </svg>
              </div>
              <div
                style={{
                  fontFamily: THEME.fonts.bvp,
                  fontWeight: 800,
                  fontSize: 38,
                  color: THEME.colors.white,
                  lineHeight: 1.35,
                  letterSpacing: 0.5,
                }}
              >
                4 HẠNG THẺ: BẠCH KIM · E-CARD · VÀNG · CHUẨN
              </div>
            </div>
          );
        })()}
      </div>

      {/* Footnotes */}
      <div
        style={{
          position: 'absolute',
          top: 1440,
          width: 920,
          opacity: footOpacity,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div
          style={{
            fontFamily: THEME.fonts.bvp,
            fontWeight: 400,
            fontSize: 28,
            color: THEME.colors.mutedBlue,
            lineHeight: 1.35,
          }}
        >
          Phí thường niên từ 110.000đ/năm, đã gồm VAT
        </div>
        <div
          style={{
            fontFamily: THEME.fonts.bvp,
            fontWeight: 400,
            fontSize: 28,
            color: THEME.colors.mutedBlue,
            lineHeight: 1.35,
          }}
        >
          Lãi suất thông thường 30,8%/năm (hạng Bạch Kim)
        </div>
        <div
          style={{
            fontFamily: THEME.fonts.bvp,
            fontWeight: 400,
            fontSize: 28,
            color: THEME.colors.mutedBlue,
            lineHeight: 1.35,
          }}
        >
          Quyền lợi theo điều kiện chương trình
        </div>
      </div>
    </div>
  );
};
