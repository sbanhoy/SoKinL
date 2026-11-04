// Global film look: 35mm grain (6 tiles cycled by frame), vignette and dust specks.
// All three are pre-baked PNGs — no per-frame blur/filter computation.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {GRADE} from '../theme';

const pseudoRandom = (seed) => {
  const value = Math.sin(seed * 91.733) * 43758.5453;
  return value - Math.floor(value);
};

export const GlobalFilmLook = () => {
  const frame = useCurrentFrame();
  const tile = (frame % GRADE.grainTiles) + 1;
  const dust = GRADE.dustOpacity * (0.5 + 0.5 * pseudoRandom(frame + 1));

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Img
        src={staticFile(`fx/grain-${tile}.png`)}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          mixBlendMode: 'overlay',
          opacity: GRADE.grainOpacity,
        }}
      />
      <Img
        src={staticFile('fx/dust.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          mixBlendMode: 'screen',
          opacity: dust,
        }}
      />
      <Img
        src={staticFile('fx/vignette.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          mixBlendMode: 'multiply',
          opacity: GRADE.vignetteOpacity,
        }}
      />
    </AbsoluteFill>
  );
};
