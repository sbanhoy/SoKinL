// Main composition: renders public/data/timeline.json → segments → shots, then the global
// film layers (grain / vignette / karaoke / watermark) in the CONTRACTS §4 layer order.
import React, {useMemo} from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS} from './theme';
import {buildTimeline} from './lib/buildTimeline';
import {setBakedGrade} from './lib/grade';
import {useProjectData} from './data/useProjectData';
import {GlobalFilmLook} from './components/GlobalFilmLook';
import {Karaoke} from './components/Karaoke';
import {Watermark} from './components/Watermark';
import {BottomScrim, EraLocationLabel, ShotCaption, SourceLine, TopScrim} from './components/Overlays';
import {ChapterCard} from './scenes/ChapterCard';
import {TitleScene} from './scenes/TitleScene';
import {CreditsScene} from './scenes/CreditsScene';
import {KenBurnsShot} from './scenes/KenBurnsShot';
import {MapScene} from './scenes/MapScene';
import {TimelineScene} from './scenes/TimelineScene';
import {CompareScene} from './scenes/CompareScene';
import {CardScene} from './scenes/CardScene';
import {QuoteScene} from './scenes/QuoteScene';

const ShotView = ({shot, chapter, hasMapBase}) => {
  const props = {shot, chapter, durationFrames: shot.durationFrames};
  switch (shot.scene) {
    case 'kenburns':
      return <KenBurnsShot {...props} />;
    case 'map':
      return (
        <AbsoluteFill>
          <MapScene shot={shot} hasMapBase={hasMapBase} durationFrames={shot.durationFrames} />
          <ShotCaption caption={shot.shot?.caption} durationFrames={shot.durationFrames} />
        </AbsoluteFill>
      );
    case 'timeline':
      return (
        <AbsoluteFill>
          <TimelineScene shot={shot} durationFrames={shot.durationFrames} />
          <ShotCaption caption={shot.shot?.caption} durationFrames={shot.durationFrames} />
        </AbsoluteFill>
      );
    case 'compare':
      return (
        <AbsoluteFill>
          <CompareScene shot={shot} durationFrames={shot.durationFrames} />
          <SourceLine asset={shot.leftAsset || shot.rightAsset} durationFrames={shot.durationFrames} />
        </AbsoluteFill>
      );
    case 'quote':
      return <QuoteScene {...props} />;
    case 'card':
    default:
      return (
        <AbsoluteFill>
          <CardScene {...props} />
          <SourceLine asset={shot.asset} durationFrames={shot.durationFrames} />
        </AbsoluteFill>
      );
  }
};

const SegmentView = ({seg, hasMapBase, assetsList}) => {
  if (seg.kind === 'title') {
    return <TitleScene seg={seg} durationFrames={seg.durationFrames} />;
  }
  if (seg.kind === 'credits') {
    return <CreditsScene durationFrames={seg.durationFrames} assetsList={assetsList} />;
  }

  return (
    <AbsoluteFill>
      {seg.cardFrames > 0 ? (
        <Sequence durationInFrames={seg.cardFrames}>
          <ChapterCard
            chapter={seg.chapter}
            seg={seg}
            durationFrames={seg.cardFrames}
          />
        </Sequence>
      ) : null}

      {seg.shots.map((shot) => (
        <Sequence
          key={shot.id}
          from={Math.max(0, shot.startFrame - seg.startFrame)}
          durationInFrames={shot.durationFrames}
        >
          <ShotView shot={shot} chapter={seg.chapter} hasMapBase={hasMapBase} />
        </Sequence>
      ))}


    </AbsoluteFill>
  );
};

// Era/location overlay lives at composition level (global frame) so it is always painted above
// the segment images and can never be dropped by nested-Sequence timing.
const ChapterOverlay = ({segments}) => {
  const frame = useCurrentFrame();
  const seg = segments.find(
    (candidate) => frame >= candidate.startFrame && frame < candidate.startFrame + candidate.durationFrames,
  );
  if (!seg || !seg.chapter || ['title', 'credits'].includes(seg.kind)) return null;
  if (frame - seg.startFrame < seg.cardFrames) return null;
  return (
    <>
      <TopScrim />
      <EraLocationLabel
        era={seg.chapter.era}
        location={seg.chapter.location}
        startOffset={seg.startFrame + seg.cardFrames}
      />
    </>
  );
};

const KaraokeOverlay = ({segments, lines}) => {
  const frame = useCurrentFrame();
  const seg = segments.find(
    (candidate) => frame >= candidate.startFrame && frame < candidate.startFrame + candidate.durationFrames,
  );
  // Lead-accepted behaviour: narration starts at segment start, so captions stay on during the
  // 1.4 s chapter card (subtitle must follow the voice, card is a visual overlay only).
  const enabled = seg ? !['title', 'credits'].includes(seg.kind) : false;
  return <Karaoke lines={lines} enabled={enabled} />;
};

const EdgeFade = ({totalFrames}) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 14], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fadeOut = interpolate(frame, [Math.max(0, totalFrames - 28), totalFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const opacity = Math.max(fadeIn, fadeOut);
  if (opacity <= 0) return null;
  return <AbsoluteFill style={{background: '#000', opacity}} />;
};

export const Video = ({dataDir = 'data'}) => {
  const {fps} = useVideoConfig();
  const {data} = useProjectData(dataDir);

  // baked images (render scripts) already carry the grade → don't filter twice
  setBakedGrade(Boolean(data?.assets?.baked));

  const built = useMemo(() => {
    if (!data?.script || !data?.timeline) return null;
    return buildTimeline(data, fps);
  }, [data, fps]);

  if (!built || !built.segments.length) {
    return (
      <AbsoluteFill style={{background: COLORS.bgDeep, justifyContent: 'center', alignItems: 'center'}}>
        <div style={{color: COLORS.inkDim, fontFamily: 'sans-serif', fontSize: 22}}>
          Chưa có public/data/script.json + timeline.json — chạy scripts/render/render-segment.mjs
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{background: COLORS.bgDeep, overflow: 'hidden'}}>
      {built.segments.map((seg) => (
        <Sequence
          key={seg.id}
          from={seg.startFrame}
          durationInFrames={Math.max(1, seg.durationFrames)}
        >
          <SegmentView seg={seg} hasMapBase={data.hasMapBase} assetsList={data.assets} />
        </Sequence>
      ))}

      <GlobalFilmLook />
      <ChapterOverlay segments={built.segments} />
      <BottomScrim />
      <KaraokeOverlay segments={built.segments} lines={built.captions.lines} />
      <Watermark />
      <EdgeFade totalFrames={built.totalFrames} />
    </AbsoluteFill>
  );
};
