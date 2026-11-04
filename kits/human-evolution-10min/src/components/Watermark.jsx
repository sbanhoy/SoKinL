// SoKinL AI watermark: logo mark 28 px + wordmark, bottom-right, 55 % opacity, on for the whole film.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {COLORS, FONTS, LAYOUT} from '../theme';

export const Watermark = () => (
  <div
    style={{
      position: 'absolute',
      right: LAYOUT.watermarkRight,
      bottom: LAYOUT.watermarkBottom,
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      opacity: 0.55,
      pointerEvents: 'none',
    }}
  >
    <Img src={staticFile('brand/logo-mark.png')} style={{height: 28, width: 'auto'}} />
    <span
      style={{
        fontFamily: FONTS.caps,
        fontWeight: 600,
        fontSize: 16,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        color: COLORS.ink,
        textShadow: '0 1px 6px rgba(0,0,0,0.8)',
      }}
    >
      SoKinL AI
    </span>
  </div>
);
