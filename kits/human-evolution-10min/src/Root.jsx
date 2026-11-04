import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import {
  DATA_DIR,
  DEMO_COMPOSITION,
  DEMO_FRAMES,
  FPS,
  HEIGHT,
  LONGFORM_COMPOSITION,
  LONGFORM_FRAMES,
  WIDTH,
} from './config';
import './fonts';

// The composition bakes nothing: every scene reads public/data/*.json at render time
// (scripts/render/*.mjs copies data/ → public/data/ before each render).
const defaultProps = {dataDir: DATA_DIR};

export const Root = () => {
  return (
    <>
      {/* Final film: 600.0 s = 18000 frames (CONTRACTS §2.4) */}
      <Composition
        id={LONGFORM_COMPOSITION}
        component={Video}
        durationInFrames={LONGFORM_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={defaultProps}
      />
      {/* Milestone 1 look-dev: first 20 s of whatever data is copied into public/data */}
      <Composition
        id={DEMO_COMPOSITION}
        component={Video}
        durationInFrames={DEMO_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={defaultProps}
      />
    </>
  );
};
