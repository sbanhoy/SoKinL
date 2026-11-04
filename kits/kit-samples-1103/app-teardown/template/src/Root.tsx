import React from 'react';
import { Composition, Series, Audio, staticFile } from 'remotion';
import { HeroMacro } from './scenes/01-hero-macro';
import { ExplodedView } from './scenes/02-exploded';
import { HudSpecs } from './scenes/03-hud-specs';
import { DetailCut } from './scenes/04-detail-cut';
import { OutroLogo } from './scenes/05-outro-logo';
import defaultProduct from '../data/product.json';

export const AppTeardownFilm: React.FC<{ script?: any }> = ({ script = defaultProduct }) => {
  return (
    <>
      {/* Background Bed Music (CC0) */}
      {script.music && (
        <Audio
          src={staticFile(script.music)}
          volume={0.65}
          startFrom={0}
        />
      )}

      {/* 5 Cảnh tiêu chuẩn (15s = 450 frames @ 30fps) */}
      <Series>
        {/* Cảnh 1: Hero Macro (2.5s = 75f) */}
        <Series.Sequence durationInFrames={75}>
          <Audio src={staticFile('audio/whoosh-fast.mp3')} volume={0.65} />
          <HeroMacro script={script} />
        </Series.Sequence>

        {/* Cảnh 2: Exploded View 3D Bung Lớp (4.0s = 120f) */}
        <Series.Sequence durationInFrames={120}>
          <Audio src={staticFile('audio/transition-snap.mp3')} volume={0.7} />
          <ExplodedView script={script} />
        </Series.Sequence>

        {/* Cảnh 3: HUD Telemetry & Specs Slam (3.0s = 90f) */}
        <Series.Sequence durationInFrames={90}>
          <Audio src={staticFile('audio/impact-cine.mp3')} volume={0.75} />
          <HudSpecs script={script} />
        </Series.Sequence>

        {/* Cảnh 4: Macro Detail Cuts (2.5s = 75f) */}
        <Series.Sequence durationInFrames={75}>
          <Audio src={staticFile('audio/click-camera.mp3')} volume={0.6} />
          <DetailCut script={script} />
        </Series.Sequence>

        {/* Cảnh 5: Outro Brand Logo Hold (3.0s = 90f) */}
        <Series.Sequence durationInFrames={90}>
          <Audio src={staticFile('audio/pop.mp3')} volume={0.7} />
          <OutroLogo script={script} />
        </Series.Sequence>
      </Series>
    </>
  );
};

export const Root: React.FC = () => {
  return (
    <Composition
      id="AppTeardownFilm"
      component={AppTeardownFilm}
      durationInFrames={450}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{
        script: defaultProduct,
      }}
    />
  );
};
