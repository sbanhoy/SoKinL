// kitlg/KitScene.tsx — renders ONE scene of the schema: picks the component by `type`, wraps it in the FS-T frame
// (speaker card + word caption) unless frame = "full". Durations come from start/end.
import React from 'react';
import {BarCompare} from './BarCompare';
import {CalendarTicks} from './CalendarTicks';
import {CardCut} from './CardCut';
import {CardTapPos} from './CardTapPos';
import {OdometerRange} from './OdometerRange';
import {StatementCount} from './StatementCount';
import {CaptionWord, FacePoint, SpeakerFrame} from './SpeakerFrame';
import type {KitScene as KitSceneSpec} from './schema';

export const SceneGraphic: React.FC<{scene: KitSceneSpec}> = ({scene}) => {
  const dur = scene.end - scene.start;
  switch (scene.type) {
    case 'calendar-ticks':
      return <CalendarTicks dur={dur} {...scene.props} />;
    case 'statement-count':
      return <StatementCount dur={dur} {...scene.props} />;
    case 'card-tap-pos':
      return <CardTapPos dur={dur} {...scene.props} />;
    case 'odometer-range':
      return <OdometerRange dur={dur} {...scene.props} />;
    case 'bar-compare':
      return <BarCompare dur={dur} {...scene.props} />;
    case 'card-cut':
      return <CardCut dur={dur} {...scene.props} />;
    default:
      return null;
  }
};

export const KitScene: React.FC<{scene: KitSceneSpec; speaker?: {src: string; face?: FacePoint[]; words?: CaptionWord[]}}> = ({scene, speaker}) => {
  const fst = (scene.frame ?? 'fst') === 'fst' && speaker;
  return (
    <SpeakerFrame speaker={fst ? {...speaker, absFrom: scene.start} : undefined}>
      <SceneGraphic scene={scene} />
    </SpeakerFrame>
  );
};
