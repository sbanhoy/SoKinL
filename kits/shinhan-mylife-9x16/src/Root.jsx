import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import './fonts';

export const Root = () => {
  return (
    <Composition
      id="Main"
      component={Video}
      durationInFrames={900}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
