// Composition thử của agent H2b (v5, 26/11): mỗi cảnh B-roll một composition `Br5-<dòng>` (dài đúng cảnh, khung 0 = đầu cảnh),
// + `Br5-Noi` nối 8 cảnh liền nhau để xem nhanh. Bọc LookProvider như Main; GuScene để xuất manifest / bản nền không chữ được.
import React from 'react';
import {AbsoluteFill, Composition, Series} from 'remotion';
import {GuScene, SceneCode, TransitionIn} from '../gu/manifest';
import {LookProvider, makeLook, useLook} from '../gu/tokens';
import {BROLL_V5, BROLL_V5_ROWS, PScene5} from './Broll5';
import plan from './plan.json';

const P = plan as unknown as {look: {ACCENT_BRIGHT: string; ACCENT_DARK: string}; scenes: PScene5[]};
const sceneOf = (row: string) => P.scenes.find((s) => s.row === row)!;

const Bg: React.FC<{children: React.ReactNode}> = ({children}) => {
  const look = useLook();
  return <AbsoluteFill style={{backgroundColor: look.WARM_BLACK}}>{children}</AbsoluteFill>;
};
const Scene: React.FC<{row: string}> = ({row}) => {
  const s = sceneOf(row);
  const C = BROLL_V5[row];
  return (
    <GuScene id={s.id} code={s.code as SceneCode} from={0} durationInFrames={s.dur} dark={s.dark} transitionIn={s.transitionIn as TransitionIn} reason={s.reason}>
      <C s={s} />
    </GuScene>
  );
};
const One: React.FC<{row: string}> = ({row}) => (
  <LookProvider look={makeLook(P.look.ACCENT_BRIGHT, P.look.ACCENT_DARK)}>
    <Bg>
      <Scene row={row} />
    </Bg>
  </LookProvider>
);
const All: React.FC = () => (
  <LookProvider look={makeLook(P.look.ACCENT_BRIGHT, P.look.ACCENT_DARK)}>
    <Bg>
      <Series>
        {BROLL_V5_ROWS.map((row) => (
          <Series.Sequence key={row} durationInFrames={sceneOf(row).dur}>
            <Scene row={row} />
          </Series.Sequence>
        ))}
      </Series>
    </Bg>
  </LookProvider>
);
const ALL_FRAMES = BROLL_V5_ROWS.reduce((a, r) => a + sceneOf(r).dur, 0);

export const Broll5TestCompositions: React.FC = () => (
  <>
    {BROLL_V5_ROWS.map((row) => (
      <Composition key={row} id={`Br5-${row}`} component={One} defaultProps={{row}} durationInFrames={sceneOf(row).dur} fps={30} width={1080} height={1920} />
    ))}
    <Composition id="Br5-Noi" component={All} durationInFrames={ALL_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
