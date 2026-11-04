import React from 'react';
import { Composition } from 'remotion';
import { MainComposition } from './Composition';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainComposition"
        component={MainComposition}
        durationInFrames={900} // 15s @ 60fps
        fps={60}
        width={1080}
        height={1920}
      />
    </>
  );
};
