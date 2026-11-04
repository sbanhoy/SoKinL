import React from 'react';
import {Sequence, useCurrentFrame, staticFile, Audio} from 'remotion';
import {THEME} from './theme';
import {Scene1} from './scenes/Scene1';
import {Scene2} from './scenes/Scene2';
import {Scene3} from './scenes/Scene3';
import {Scene4} from './scenes/Scene4';
import {Scene5} from './scenes/Scene5';
import {Scene6} from './scenes/Scene6';
import {Scene7} from './scenes/Scene7';

export const Video = () => {
  const frame = useCurrentFrame();

  // Progress line width (out of 840px track width)
  const progressWidth = Math.min(840, (frame / 900) * 840);

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        background: `linear-gradient(160deg, ${THEME.colors.bgFrom} 0%, ${THEME.colors.bgTo} 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Background Radial Glows */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 1080,
          height: 1920,
          background: `
            radial-gradient(circle at 85% 12%, ${THEME.colors.glowBlue} 0%, transparent 60%),
            radial-gradient(circle at 12% 90%, ${THEME.colors.glowCyan} 0%, transparent 50%)
          `,
          pointerEvents: 'none',
        }}
      />

      {/* Top Gold Progress Line */}
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 120,
          width: 840,
          height: 4,
          background: 'rgba(255, 255, 255, 0.12)',
          borderRadius: 2,
          zIndex: 100,
        }}
      >
        <div
          style={{
            width: progressWidth,
            height: 4,
            background: THEME.colors.gold,
            borderRadius: 2,
            boxShadow: '0 0 10px rgba(245, 196, 81, 0.6)',
          }}
        />
      </div>

      {/* 7 Scenes Sequences */}
      <Sequence from={0} durationInFrames={98}>
        <Scene1 />
      </Sequence>

      <Sequence from={98} durationInFrames={98}>
        <Scene2 />
      </Sequence>

      <Sequence from={196} durationInFrames={164}>
        <Scene3 />
      </Sequence>

      <Sequence from={360} durationInFrames={131}>
        <Scene4 />
      </Sequence>

      <Sequence from={491} durationInFrames={131}>
        <Scene5 />
      </Sequence>

      <Sequence from={622} durationInFrames={131}>
        <Scene6 />
      </Sequence>

      <Sequence from={753} durationInFrames={147}>
        <Scene7 />
      </Sequence>

      {/* Audio Mix */}
      <Audio src={staticFile('audio/mix.m4a')} />
    </div>
  );
};
