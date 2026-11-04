import React from 'react';
import {Composition} from 'remotion';
import {Proof} from './Proof';
import {FaceOff5G6G} from './FaceOff';
import {MythFact5G6G} from './MythFact';
import {FACE, MYTH} from './timeline';

export const Root = () => {
  return (
    <>
      <Composition id="FaceOffProof" component={Proof} durationInFrames={300} fps={30} width={1080} height={1920} />
      <Composition id="FaceOff5G6G" component={FaceOff5G6G} durationInFrames={FACE.totalFrames} fps={30} width={1080} height={1920} />
      <Composition id="MythFact5G6G" component={MythFact5G6G} durationInFrames={MYTH.totalFrames} fps={30} width={1080} height={1920} />
    </>
  );
};
