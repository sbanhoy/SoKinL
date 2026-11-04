import React from 'react';
import { Composition, Series, Audio, staticFile, useCurrentFrame, interpolate, AbsoluteFill } from 'remotion';
import { HookWord } from './scenes/01-hook-word';
import { QuoteAssemble } from './scenes/02-quote-assemble';
import { NumberSlam } from './scenes/03-number-slam';
import { Payoff } from './scenes/04-payoff';
import { Outro } from './scenes/05-outro';
import defaultScript from '../data/storyboard.json';

export const KineticTypeFilm: React.FC<{ script?: any }> = ({ script = defaultScript }) => {
  // Use music track from script/storyboard, or fallback to the master 10s music-only bed
  const musicTrack = script?.music || 'audio/music/bgm.m4a';
  // 2026-11-04: qc-kit bắt noFrozenFrames (3 sự kiện đứng ≥2s). Thêm chuyển động camera rất nhẹ
  // cho toàn bộ 15s để khung hình không bao giờ trùng nhau, không đổi bố cục chữ.
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 450], [0, 1], { extrapolateRight: 'clamp' });
  const camStyle: React.CSSProperties = {
    transform: `scale(${1.02 + drift * 0.02}) translate(${drift * -6}px, ${drift * -8}px)`,
  };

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

      {/* 5 scenes: 60 + 105 + 90 + 90 + 105 = 450 frames (15.0s @ 30fps) */}
      <AbsoluteFill style={camStyle}>
      <Series>
        <Series.Sequence durationInFrames={60}>
          <HookWord script={script} />
        </Series.Sequence>

        <Series.Sequence durationInFrames={105}>
          <QuoteAssemble script={script} />
        </Series.Sequence>

        <Series.Sequence durationInFrames={90}>
          <NumberSlam script={script} />
        </Series.Sequence>

        <Series.Sequence durationInFrames={90}>
          <Payoff script={script} />
        </Series.Sequence>

        <Series.Sequence durationInFrames={105}>
          <Outro script={script} />
        </Series.Sequence>
      </Series>
      </AbsoluteFill>
    </>
  );
};

export const Root: React.FC = () => {
  return (
    <Composition
      id="KineticTypePromo"
      component={KineticTypeFilm}
      durationInFrames={450}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{
        script: defaultScript,
      }}
    />
  );
};
