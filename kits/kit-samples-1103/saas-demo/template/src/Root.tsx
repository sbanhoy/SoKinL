import React from 'react';
import { Composition, Series, Audio, staticFile } from 'remotion';
import { HookScene } from './scenes/01-hook';
import { PageTourScene } from './scenes/02-page-tour';
import { FeatureAssembleScene } from './scenes/03-feature-assemble';
import { ProofScene } from './scenes/04-proof';
import { CtaOutroScene } from './scenes/05-cta-outro';
import defaultProduct from '../data/product.json';

export const SaasDemoFilm: React.FC<{ script?: any }> = ({ script = defaultProduct }) => {
  return (
    <>
      {/* Background Bed Music (Royalty Free) */}
      {script.music && (
        <Audio
          src={staticFile(script.music)}
          volume={0.55}
          startFrom={0}
        />
      )}

      {/* 5 Standard Scenes (12.0s = 360 frames @ 30fps) */}
      <Series>
        {/* Scene 1: Hook (2.0s = 60f) */}
        <Series.Sequence durationInFrames={60}>
          <Audio src={staticFile('audio/whoosh-fast.mp3')} volume={0.4} />
          <HookScene script={script} />
        </Series.Sequence>

        {/* Scene 2: Page Tour (2.67s = 80f) */}
        <Series.Sequence durationInFrames={80}>
          <Audio src={staticFile('audio/transition-soft.mp3')} volume={0.4} />
          <PageTourScene script={script} />
        </Series.Sequence>

        {/* Scene 3: Feature Assemble (3.0s = 90f) */}
        <Series.Sequence durationInFrames={90}>
          <Audio src={staticFile('audio/transition-snap.mp3')} volume={0.4} />
          <FeatureAssembleScene script={script} />
        </Series.Sequence>

        {/* Scene 4: Proof & Metrics (2.33s = 70f) */}
        <Series.Sequence durationInFrames={70}>
          <Audio src={staticFile('audio/impact-cine.mp3')} volume={0.4} />
          <ProofScene script={script} />
        </Series.Sequence>

        {/* Scene 5: CTA Outro (2.0s = 60f, hold >= 1.0s) */}
        <Series.Sequence durationInFrames={60}>
          <Audio src={staticFile('audio/sparkle.mp3')} volume={0.4} />
          <CtaOutroScene script={script} />
        </Series.Sequence>
      </Series>
    </>
  );
};

export const SaasDemoFilmWide: React.FC<{ script?: any }> = ({ script = defaultProduct }) => {
  return (
    <>
      {/* Background Bed Music */}
      {script.music && (
        <Audio
          src={staticFile(script.music)}
          volume={0.55}
          startFrom={0}
        />
      )}

      {/* 5 Standard Scenes (8.0s = 240 frames @ 30fps) */}
      <Series>
        {/* Scene 1: Hook (1.5s = 45f) */}
        <Series.Sequence durationInFrames={45}>
          <Audio src={staticFile('audio/whoosh-fast.mp3')} volume={0.4} />
          <HookScene script={script} />
        </Series.Sequence>

        {/* Scene 2: Page Tour (1.67s = 50f) */}
        <Series.Sequence durationInFrames={50}>
          <Audio src={staticFile('audio/transition-soft.mp3')} volume={0.4} />
          <PageTourScene script={script} />
        </Series.Sequence>

        {/* Scene 3: Feature Assemble (2.0s = 60f) */}
        <Series.Sequence durationInFrames={60}>
          <Audio src={staticFile('audio/transition-snap.mp3')} volume={0.4} />
          <FeatureAssembleScene script={script} />
        </Series.Sequence>

        {/* Scene 4: Proof & Metrics (1.33s = 40f) */}
        <Series.Sequence durationInFrames={40}>
          <Audio src={staticFile('audio/impact-cine.mp3')} volume={0.4} />
          <ProofScene script={script} />
        </Series.Sequence>

        {/* Scene 5: CTA Outro (1.5s = 45f, hold >= 1.0s) */}
        <Series.Sequence durationInFrames={45}>
          <Audio src={staticFile('audio/sparkle.mp3')} volume={0.4} />
          <CtaOutroScene script={script} />
        </Series.Sequence>
      </Series>
    </>
  );
};

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="SaasDemoFilm"
        component={SaasDemoFilm}
        durationInFrames={360}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          script: defaultProduct,
        }}
      />
      <Composition
        id="SaasDemoFilmWide"
        component={SaasDemoFilmWide}
        durationInFrames={240}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          script: defaultProduct,
        }}
      />
    </>
  );
};
