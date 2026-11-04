import React from 'react';
import {Composition} from 'remotion';
import video from '../data/video.json';
import timeline from '../data/timeline.json';
import {FaceOff} from './FaceOff';
import {MythFact} from './MythFact';

// 1 project = 1 video. The composition is chosen by data/video.json.format.
const COMPONENTS = {
  faceoff: {id: 'FaceOff', component: FaceOff},
  mythfact: {id: 'MythFact', component: MythFact},
};

export const Root = () => {
  const cfg = COMPONENTS[video.format];
  if (!cfg) {
    throw new Error(`data/video.json: unsupported format "${video.format}" (expected "faceoff" | "mythfact")`);
  }
  return (
    <Composition
      id={cfg.id}
      component={cfg.component}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps || 30}
      width={1080}
      height={1920}
    />
  );
};
