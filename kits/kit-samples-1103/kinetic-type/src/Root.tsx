import React from 'react';
import { Composition, Series, Audio, staticFile } from 'remotion';
import { HookWord } from './scenes/01-hook-word';
import { QuoteAssemble } from './scenes/02-quote-assemble';
import { NumberSlam } from './scenes/03-number-slam';
import { Payoff } from './scenes/04-payoff';
import { Outro } from './scenes/05-outro';
import defaultScript from '../data/storyboard.json';

export const KineticTypeFilm: React.FC<{ script?: any }> = ({ script = defaultScript }) => {
  // Use music track from script/storyboard, or fallback to the master 10s music-only bed
  const musicTrack = script?.music || 'audio/music/bgm.m4a';

  return (
    <>
      {/* Background Music Bed (Music-only 10s track, -14 LUFS) */}
      {musicTrack && (
        <Audio
          src={staticFile(musicTrack)}
          volume={1.0}
          startFrom={0}
        />
      )}

      {/* 5 scenes total = 45 + 75 + 60 + 60 + 60 = 300 frames (10.0s @ 30fps) */}
      <Series>
        <Series.Sequence durationInFrames={45}>
          <HookWord script={script} />
        </Series.Sequence>

        <Series.Sequence durationInFrames={75}>
          <QuoteAssemble script={script} />
        </Series.Sequence>

        <Series.Sequence durationInFrames={60}>
          <NumberSlam script={script} />
        </Series.Sequence>

        <Series.Sequence durationInFrames={60}>
          <Payoff script={script} />
        </Series.Sequence>

        <Series.Sequence durationInFrames={60}>
          <Outro script={script} />
        </Series.Sequence>
      </Series>
    </>
  );
};

export const Root: React.FC = () => {
  return (
    <Composition
      id="KineticTypePromo"
      component={KineticTypeFilm}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{
        script: defaultScript,
      }}
    />
  );
};
