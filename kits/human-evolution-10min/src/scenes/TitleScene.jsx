// Title sequence (brief §4.1): montage of 8 archival shots + kinetic type
// "7.000.000 NĂM" → "TỪ VƯỢN ĐẾN NGƯỜI" → "Một bộ phim tài liệu của SoKinL AI".
import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {COLORS, EASE, FONTS, GRADE} from '../theme';
import {MaskLine, TrackingIn, FadeUp} from '../components/KineticText';
import {assetUrl} from '../lib/static';

const phaseOpacity = (frame, inStart, inEnd, outStart, outEnd) =>
  Math.min(
    interpolate(frame, [inStart, inEnd], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
    outEnd ? interpolate(frame, [outStart, outEnd], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1,
  );

const MontageLayer = ({images, durationFrames}) => {
  const frame = useCurrentFrame();
  const count = images.length;
  if (!count) return null;
  const step = durationFrames / count;
  return (
    <AbsoluteFill>
      {images.map((image, index) => {
        const start = index * step;
        const fade = Math.min(14, step * 0.4);
        const opacity = interpolate(frame, [Math.max(0, start - fade), start + fade], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const drift = interpolate(frame, [start, start + step + fade], [1.02, 1.08], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        return (
          <AbsoluteFill key={`${image.id}-${index}`} style={{opacity}}>
            <Img
              src={image.src}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: GRADE.cssFilter,
                transform: `scale(${drift})`,
              }}
            />
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

export const TitleScene = ({seg, durationFrames}) => {
  const frame = useCurrentFrame();
  const D = Math.max(60, durationFrames || seg?.durationFrames || 840);
  const images = (seg?.shots || [])
    .map((entry) => ({id: entry.id, src: assetUrl(entry.asset?.file)}))
    .filter((entry) => entry.src)
    .slice(0, 8);

  // phases overlap 6-8 % of the segment so the type never leaves a dark gap
  const p1In = Math.round(D * 0.02);
  const p1Out = Math.round(D * 0.36);
  const p2In = Math.round(D * 0.28);
  const p2Out = Math.round(D * 0.8);
  const p3In = Math.round(D * 0.72);
  const fadeAll = interpolate(frame, [D - 12, D], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // montage must stay visible under the type; real Commons photos need even more light than placeholders
  const veil = interpolate(frame, [0, Math.round(D * 0.25), Math.round(D * 0.6), D], [0.30, 0.36, 0.44, 0.56], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{background: COLORS.bgDeep, opacity: fadeAll}}>
      <MontageLayer images={images} durationFrames={D} />

      {/* scrims + centre veil so type stays readable over any image */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(7,9,8,0.58) 0%, rgba(7,9,8,0.10) 30%, rgba(7,9,8,0.16) 70%, rgba(7,9,8,0.72) 100%)`,
        }}
      />
      <AbsoluteFill style={{background: `rgba(5,7,7,${veil})`}} />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(72% 64% at 50% 48%, rgba(0,0,0,0) 0%, rgba(4,6,6,0.55) 100%)',
        }}
      />

      {/* PHASE 1 — 7.000.000 NĂM */}
      <AbsoluteFill
        style={{
          opacity: phaseOpacity(frame, p1In, p1In + 16, Math.round(D * 0.28), p1Out),
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div style={{textAlign: 'center', transform: 'translateY(-12px)'}}>
          <div
            style={{
              fontFamily: FONTS.serif,
              fontWeight: 500,
              fontSize: 214,
              lineHeight: 1,
              letterSpacing: '0.02em',
              color: COLORS.ink,
              textShadow: '0 10px 60px rgba(0,0,0,0.7)',
              textIndent: '0.06em',
            }}
          >
            <MaskLine text="7.000.000" frame={frame} start={p1In + 4} perChar={1.1} duration={18} />
          </div>
          <FadeUp frame={frame} start={p1In + 34} duration={20} distance={10}>
            <div
              style={{
                marginTop: 26,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 30,
              }}
            >
              <span style={{width: 96, height: 1, background: 'rgba(201,162,39,0.6)'}} />
              <span
                style={{
                  fontFamily: FONTS.caps,
                  fontWeight: 700,
                  fontSize: 64,
                  letterSpacing: '0.42em',
                  textTransform: 'uppercase',
                  color: COLORS.amber,
                  textIndent: '0.42em',
                }}
              >
                Năm
              </span>
              <span style={{width: 96, height: 1, background: 'rgba(201,162,39,0.6)'}} />
            </div>
          </FadeUp>
        </div>
      </AbsoluteFill>

      {/* PHASE 2 — TỪ VƯỢN ĐẾN NGƯỜI */}
      <AbsoluteFill
        style={{
          opacity: phaseOpacity(frame, p2In, Math.round(D * 0.36), Math.round(D * 0.72), p2Out),
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div style={{textAlign: 'center'}}>
          <FadeUp frame={frame} start={p2In + 4} duration={22} distance={10}>
            <div
              style={{
                fontFamily: FONTS.caps,
                fontWeight: 600,
                fontSize: 24,
                letterSpacing: '0.34em',
                textTransform: 'uppercase',
                color: COLORS.amber,
                marginBottom: 34,
                textIndent: '0.34em',
              }}
            >
              Bảy triệu năm · một câu chuyện
            </div>
          </FadeUp>
          <div
            style={{
              fontFamily: FONTS.serif,
              fontWeight: 700,
              fontSize: 128,
              lineHeight: 1.06,
              color: COLORS.ink,
              textShadow: '0 10px 60px rgba(0,0,0,0.72)',
            }}
          >
            <div>
              <MaskLine text="TỪ VƯỢN" frame={frame} start={p2In + 16} perChar={1.4} duration={20} />
            </div>
            <div style={{marginTop: 4}}>
              <MaskLine text="ĐẾN NGƯỜI" frame={frame} start={p2In + 34} perChar={1.4} duration={20} />
            </div>
          </div>
          <FadeUp frame={frame} start={p2In + 46} duration={24} distance={8}>
            <div
              style={{
                margin: '38px auto 0',
                width: 320,
                height: 1,
                background:
                  'linear-gradient(90deg, rgba(201,162,39,0), rgba(201,162,39,0.85), rgba(201,162,39,0))',
              }}
            />
          </FadeUp>
        </div>
      </AbsoluteFill>

      {/* PHASE 3 — SoKinL AI credit line */}
      <AbsoluteFill
        style={{
          opacity: phaseOpacity(frame, p3In, p3In + 18, null, null),
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 26,
            transform: 'translateY(20px)',
          }}
        >
          <Img src={staticFile('brand/logo-mark.png')} style={{height: 58, width: 'auto', opacity: 0.92}} />
          <TrackingIn
            frame={frame}
            start={p3In + 4}
            duration={24}
            spacingFrom={26}
            spacingTo={10}
            style={{
              fontFamily: FONTS.sans,
              fontWeight: 600,
              fontSize: 32,
              color: COLORS.ink,
              textAlign: 'center',
              textShadow: '0 4px 24px rgba(0,0,0,0.85)',
            }}
          >
            Một bộ phim tài liệu của SoKinL AI
          </TrackingIn>
          <FadeUp frame={frame} start={p3In + 28} duration={22} distance={6}>
            <div
              style={{
                fontFamily: FONTS.caps,
                fontWeight: 600,
                fontSize: 18,
                letterSpacing: '0.3em',
                textTransform: 'uppercase',
                color: COLORS.inkDim,
              }}
            >
              2026
            </div>
          </FadeUp>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
