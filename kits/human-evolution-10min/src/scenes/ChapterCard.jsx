// Chapter card — 42 frames (CONTRACTS §2.4): full-bleed dark, huge outlined chapter number,
// serif title, era + location, thin amber rule. Slow, no bounce.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONTS, TYPE} from '../theme';
import {MaskLine} from '../components/KineticText';

export const ChapterCard = ({chapter, seg, durationFrames = 42}) => {
  const frame = useCurrentFrame();
  const durationInFrames = durationFrames;
  const number = chapter?.number;
  const eyebrow = number ? `CHƯƠNG ${String(number).padStart(2, '0')}` : chapter?.kind === 'outro' ? 'KẾT' : 'LỜI MỞ';
  const title = chapter?.title || seg?.id || '';
  const meta = [chapter?.era, chapter?.location].filter(Boolean).join('  ·  ');
  const fadeOut = interpolate(frame, [Math.max(0, durationInFrames - 5), durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 42 frames total: content must be fully readable by ~frame 22, then hold
  const numOpacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(...EASE.out),
  });
  const numScale = interpolate(frame, [0, 24], [1.06, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(...EASE.out),
  });
  const numX = interpolate(frame, [0, 20], [-34, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(...EASE.out),
  });
  const ruleWidth = interpolate(frame, [8, 26], [0, 320], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(...EASE.soft),
  });
  const metaOpacity = interpolate(frame, [14, 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const glow = interpolate(frame, [0, 20], [0.35, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{background: COLORS.bg, opacity: fadeOut}}>
      {/* slow amber wash from the right — keeps the card from feeling flat */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(58% 76% at 82% 18%, rgba(201,162,39,${0.13 * glow}) 0%, rgba(201,162,39,0) 68%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(90deg, rgba(7,9,8,0.55) 0%, rgba(7,9,8,0.1) 55%, rgba(7,9,8,0.55) 100%)',
        }}
      />

      {/* outlined chapter number */}
      {number ? (
        <div
          style={{
            position: 'absolute',
            left: 118,
            top: -66,
            fontFamily: FONTS.serif,
            fontWeight: 500,
            fontSize: TYPE.chapterNumber,
            lineHeight: 1,
            color: 'transparent',
            WebkitTextStroke: '1.5px rgba(201,162,39,0.30)',
            opacity: numOpacity,
            transform: `translateX(${numX}px) scale(${numScale})`,
            transformOrigin: 'left center',
          }}
        >
          {String(number).padStart(2, '0')}
        </div>
      ) : null}

      <div style={{position: 'absolute', left: 184, top: 322, right: 220}}>
        <div
          style={{
            fontFamily: FONTS.caps,
            fontWeight: 600,
            fontSize: TYPE.chapterEyebrow,
            letterSpacing: '0.26em',
            textTransform: 'uppercase',
            color: COLORS.amber,
            opacity: numOpacity,
          }}
        >
          {eyebrow}
        </div>

        <div
          style={{
            marginTop: 20,
            fontFamily: FONTS.serif,
            fontWeight: 700,
            fontSize: TYPE.chapterTitle,
            lineHeight: 1.06,
            letterSpacing: '0.01em',
            color: COLORS.ink,
            textShadow: '0 6px 30px rgba(0,0,0,0.6)',
          }}
        >
          <MaskLine text={title} frame={frame} start={4} perChar={0.4} duration={10} />
        </div>

        <div
          style={{
            marginTop: 34,
            width: ruleWidth,
            height: 2,
            background: `linear-gradient(90deg, ${COLORS.amber} 0%, rgba(201,162,39,0) 100%)`,
            opacity: 0.8,
          }}
        />

        <div
          style={{
            marginTop: 24,
            fontFamily: FONTS.caps,
            fontWeight: 600,
            fontSize: TYPE.chapterMeta,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: COLORS.inkMuted,
            opacity: metaOpacity,
          }}
        >
          {meta}
        </div>
      </div>

      {/* bottom hairline + index */}
      <div
        style={{
          position: 'absolute',
          left: 96,
          right: 96,
          bottom: 84,
          height: 1,
          background: `linear-gradient(90deg, rgba(237,230,214,0.20), rgba(237,230,214,0.04))`,
          opacity: metaOpacity,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 96,
          bottom: 48,
          fontFamily: FONTS.caps,
          fontWeight: 600,
          fontSize: TYPE.labelSmall,
          letterSpacing: '0.2em',
          color: COLORS.inkDim,
          opacity: metaOpacity,
        }}
      >
        TỪ VƯỢN ĐẾN NGƯỜI
      </div>
    </AbsoluteFill>
  );
};
