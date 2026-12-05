// kitlg/KitDemo.tsx — composition "kitlg-demo": reproduces the 6 graphic scenes of v3 (kin_longghep.v3-opus.mp4) from
// kitlg/demo.v3.json using ONLY the kit. Scenes sit at the same absolute frames as v3, so still frames compare 1:1.
// New episode: copy demo.v3.json, fill it, and point a composition at it with makeKitEpisode(json).
import React, {useLayoutEffect} from 'react';
import {AbsoluteFill} from 'remotion';
import {GuScene} from '../gu/manifest';
import {BE_VIET_VIDEO, LookProvider, makeLook, setVideoFont, useLook} from '../gu/tokens';
import {FACE_TRACKS, TRANSCRIPTS} from './data-refs';
import {KitScene} from './KitScene';
import {episodeFrames, KitEpisode, validateEpisode} from './schema';
import {LOOK_ACCENT} from './theme';
import demo from './demo.v3.json';

const Episode: React.FC<{ep: KitEpisode}> = ({ep}) => {
  const look = useLook();
  const sp = ep.speaker
    ? {src: ep.speaker.src, face: ep.speaker.faceRef ? FACE_TRACKS[ep.speaker.faceRef] : undefined, words: ep.speaker.wordsRef ? TRANSCRIPTS[ep.speaker.wordsRef] : undefined}
    : undefined;
  return (
    <AbsoluteFill style={{backgroundColor: look.WARM_BLACK}}>
      {ep.scenes.map((s) => (
        <GuScene key={s.id} id={s.id} code={s.code ?? 'FS3'} from={s.start} durationInFrames={s.end - s.start} transitionIn="cut">
          <KitScene scene={s} speaker={sp} />
        </GuScene>
      ))}
    </AbsoluteFill>
  );
};

/** Build a composition component from an episode JSON. Throws (render fails loudly) when the JSON breaks the schema. */
export const makeKitEpisode = (ep: KitEpisode): {Component: React.FC; frames: number} => {
  const errors = validateEpisode(ep);
  const Component: React.FC = () => {
    setVideoFont(BE_VIET_VIDEO);
    useLayoutEffect(() => () => setVideoFont(null), []);
    if (errors.length) throw new Error('kitlg: JSON sai schema:\n- ' + errors.join('\n- '));
    return (
      <LookProvider look={makeLook(LOOK_ACCENT.bright, LOOK_ACCENT.dark)}>
        <Episode ep={ep} />
      </LookProvider>
    );
  };
  return {Component, frames: errors.length ? 1 : episodeFrames(ep)};
};

const DEMO = makeKitEpisode(demo as unknown as KitEpisode);
export const KitDemo = DEMO.Component;
export const KITDEMO_FRAMES = DEMO.frames;
