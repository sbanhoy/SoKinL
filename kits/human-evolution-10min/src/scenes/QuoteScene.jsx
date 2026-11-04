// Quote card — large serif italic quotation (optional shot kind).
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {COLORS, FONTS} from '../theme';
import {FadeUp} from '../components/KineticText';

export const QuoteScene = ({shot, durationFrames}) => {
  const frame = useCurrentFrame();
  const data = shot.shot?.sceneData || {};
  const text = data.text || shot.shot?.caption || '';
  const attribution = data.attribution || '';
  const fadeOut =
    durationFrames > 16
      ? interpolate(frame, [durationFrames - 12, durationFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
      : 1;

  return (
    <AbsoluteFill style={{background: COLORS.bg, opacity: fadeOut}}>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(56% 74% at 50% 46%, rgba(47,69,71,0.30) 0%, rgba(11,14,15,0) 70%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 260,
          right: 260,
          top: '50%',
          transform: 'translateY(-50%)',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: FONTS.serif,
            fontWeight: 500,
            fontSize: 90,
            lineHeight: 1,
            color: COLORS.amber,
            opacity: 0.55,
          }}
        >
          “
        </div>
        <FadeUp frame={frame} start={8} distance={18}>
          <div
            style={{
              fontFamily: FONTS.serifAlt,
              fontStyle: 'italic',
              fontWeight: 500,
              fontSize: 62,
              lineHeight: 1.32,
              color: COLORS.ink,
            }}
          >
            {text}
          </div>
        </FadeUp>
        {attribution ? (
          <FadeUp frame={frame} start={26} distance={10}>
            <div
              style={{
                marginTop: 34,
                fontFamily: FONTS.caps,
                fontWeight: 600,
                fontSize: 22,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: COLORS.inkMuted,
              }}
            >
              {attribution}
            </div>
          </FadeUp>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
