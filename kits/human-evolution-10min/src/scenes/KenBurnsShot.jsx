// Ken Burns shot: archival image + slow camera grammar + cinema grade.
// Shot overlays (caption + 6 s source line) are rendered on top; era/location come from the segment.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {assetUrl} from '../lib/static';
import {FilmImage} from '../components/FilmImage';
import {ShotCaption, SourceLine} from '../components/Overlays';

export const KenBurnsShot = ({shot, durationFrames}) => {
  useCurrentFrame();
  const src = assetUrl(shot.asset?.file);
  if (!src) return null;
  const data = shot.shot || {};
  return (
    <AbsoluteFill>
      <FilmImage
        src={src}
        camera={data.camera}
        focus={data.focus}
        durationFrames={durationFrames}
        letterbox={Boolean(data.letterbox)}
      />
      <ShotCaption caption={data.caption} durationFrames={durationFrames} />
      <SourceLine asset={shot.asset} durationFrames={durationFrames} />
    </AbsoluteFill>
  );
};
