// Composition thử của agent H1 (v5, 26/11): mỗi cảnh nền kem một composition "Fs5-S07" … "Fs5-S27", khung 0 = đầu cảnh.
// Props đo (truyền bằng --props / inputProps): bg 0 = cảnh đủ · 1 = chỉ nền + cung · 2 = chỉ nền (đo diện tích nội dung, độ sáng).
// Stub do điều phối tạo; GIỮ tên export Fs5TestCompositions (đã đăng ký trong Root.tsx).
import React from 'react';
import {AbsoluteFill, Composition} from 'remotion';
import {GuScene, SceneCode, TransitionIn} from '../gu/manifest';
import {LookProvider, makeLook} from '../gu/tokens';
import {Fs5BgMode, L12, PScene, S07v5, S12v5, S19v5, S25v5, S27v5} from './Fs5';
import plan from './plan.json';

const P = plan as unknown as {look: {ACCENT_BRIGHT: string; ACCENT_DARK: string}; scenes: PScene[]};
const LIST: [string, React.FC<{s: PScene}>][] = [['s07', S07v5], ['s12', S12v5], ['s19', S19v5], ['s25', S25v5], ['s27', S27v5]];
const sceneOf = (sid: string) => P.scenes.find((x) => x.id === sid) as PScene;

const One: React.FC<{sid: string; bg?: number}> = ({sid, bg = 0}) => {
  const s = sceneOf(sid);
  const C = (LIST.find((x) => x[0] === sid) ?? LIST[0])[1];
  return (
    <LookProvider look={makeLook(P.look.ACCENT_BRIGHT, P.look.ACCENT_DARK)}>
      <Fs5BgMode.Provider value={bg}>
        <AbsoluteFill style={{backgroundColor: L12.CREAM_SHADE}}>
          <GuScene id={s.id} code={s.code as SceneCode} kind={s.kind ?? undefined} from={0} durationInFrames={s.dur} dark={s.dark}
            transitionIn={s.transitionIn as TransitionIn} reason={s.reason}>
            <C s={s} />
          </GuScene>
        </AbsoluteFill>
      </Fs5BgMode.Provider>
    </LookProvider>
  );
};

export const Fs5TestCompositions: React.FC = () => (
  <>
    {LIST.map(([sid]) => (
      <Composition key={sid} id={`Fs5-${sid.toUpperCase()}`} component={One} durationInFrames={sceneOf(sid).dur} fps={30} width={1080} height={1920}
        defaultProps={{sid, bg: 0}} />
    ))}
  </>
);
