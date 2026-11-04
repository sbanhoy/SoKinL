// Grade layers + reusable film image frame (image + camera move + grade + optional letterbox).
import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, GRADE} from '../theme';
import {imageFilter} from '../lib/grade';
import {getCameraTransform} from '../lib/camera';
import {HEIGHT, WIDTH} from '../config';

export const GradeLayers = () => (
  <>
    {/* warm highlights / teal shadows (soft-light keeps the image visible) */}
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${GRADE.warm} 0%, rgba(11,14,15,0) 36%, rgba(11,14,15,0) 58%, ${GRADE.teal} 100%)`,
        mixBlendMode: 'soft-light',
      }}
    />
    {/* cool shadow wrap */}
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(118% 92% at 50% 44%, rgba(0,0,0,0) 54%, rgba(4,6,7,0.42) 100%)',
        mixBlendMode: 'multiply',
      }}
    />
    {/* tiny amber rim so highlights stay warm on every image */}
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(90deg, rgba(47,69,71,0.10) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 72%, rgba(201,162,39,0.07) 100%)',
        mixBlendMode: 'soft-light',
      }}
    />
  </>
);

const LETTERBOX_BAR = Math.round((HEIGHT - WIDTH / 2.39) / 2);

export const Letterbox = () => (
  <>
    <AbsoluteFill style={{height: LETTERBOX_BAR, background: '#050606'}} />
    <AbsoluteFill
      style={{top: 'auto', bottom: 0, height: LETTERBOX_BAR, background: '#050606'}}
    />
  </>
);

/**
 * Full-bleed archival image with a Ken Burns camera move and the film grade.
 * Image loading is handled by Remotion's <Img> (delayRender), no blank frames.
 */
export const FilmImage = ({
  src,
  camera = 'push-in',
  focus,
  durationFrames,
  letterbox = false,
  imageStyle,
  style,
}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const cameraStyle = getCameraTransform({
    camera,
    focus,
    frame,
    durationFrames: Math.max(2, durationFrames),
    width,
    height,
  });

  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: COLORS.bgDeep, ...style}}>
      <Img
        src={src}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: imageFilter(),
          ...cameraStyle,
          ...imageStyle,
        }}
      />
      <GradeLayers />
      {letterbox ? <Letterbox /> : null}
    </AbsoluteFill>
  );
};
