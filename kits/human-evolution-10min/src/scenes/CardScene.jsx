// Text card — used for `kind:"card"` shots and as the fallback when an image is missing
// (CONTRACTS §4: status:"missing" must never crash the render).
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONTS, TYPE} from '../theme';
import {FadeUp, MaskLine} from '../components/KineticText';

export const CardScene = ({shot, chapter, durationFrames}) => {
  const frame = useCurrentFrame();
  const data = shot.shot || {};
  const title = data.cardTitle || data.caption || chapter?.title || '';
  const sub = data.cardSub || (shot.asset ? '' : '');
  const glow = interpolate(frame, [0, 40], [0.5, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const scale = interpolate(frame, [0, durationFrames], [1.018, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(...EASE.soft),
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationFrames - 10), durationFrames],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  return (
    <AbsoluteFill style={{background: COLORS.bg, opacity: fadeOut}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(62% 82% at 50% 40%, rgba(201,162,39,${0.10 * glow}) 0%, rgba(11,14,15,0) 66%)`,
        }}
      />
      <AbsoluteFill style={{transform: `scale(${scale})`}}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '50%',
            transform: 'translateY(-52%)',
            padding: '0 260px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontFamily: FONTS.serif,
              fontWeight: 700,
              fontSize: title.length > 26 ? 72 : 92,
              lineHeight: 1.14,
              color: COLORS.ink,
              textShadow: '0 8px 40px rgba(0,0,0,0.65)',
            }}
          >
            <MaskLine text={title} frame={frame} start={8} perChar={0.9} duration={18} />
          </div>
          {sub ? (
            <FadeUp frame={frame} start={26} distance={12}>
              <div
                style={{
                  marginTop: 34,
                  fontFamily: FONTS.serifAlt,
                  fontStyle: 'italic',
                  fontWeight: 500,
                  fontSize: TYPE.caption,
                  lineHeight: 1.35,
                  color: COLORS.inkMuted,
                }}
              >
                {sub}
              </div>
            </FadeUp>
          ) : null}
          <FadeUp frame={frame} start={34} distance={8}>
            <div
              style={{
                margin: '40px auto 0',
                width: 64,
                height: 1,
                background: `linear-gradient(90deg, rgba(201,162,39,0), ${COLORS.amber}, rgba(201,162,39,0))`,
              }}
            />
          </FadeUp>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
