// gu-kit · Gallery.tsx — trang trưng bày: mỗi component một composition "Gallery-<tên>" (1080×1920).
// Chữ mẫu nói về chính bộ Gu (ít mà chất) và số liệu thật của Rule Book 1.1 (11 video, 56 video, 303 khung…).
// Vật mẫu: clip A-roll 5 s của anh Long + person.webm; chỗ nào là vật giữ chỗ có nhãn "giữ chỗ".
import React from 'react';
import {AbsoluteFill, Composition} from 'remotion';
import {BRollLabel, BRollText} from './BRoll';
import {CtaCard} from './CtaCard';
import {DarkStage, Depth, FSTitle} from './DarkStage';
import {ARoll, BottomGradient, BRollClip, BRollImage} from './Footage';
import {BehindSubjectText, FloatingCard, TransitionCard} from './Overlays';
import {FSNodes} from './FSNodes';
import {FSChart, FSNumber} from './FSNumber';
import {FSObject} from './FSObject';
import {FSTwo} from './FSTwo';
import {GuScene, SceneCode} from './manifest';
import {NameCard, nameCardY} from './NameCard';
import {SpeechBlock, speechLayout} from './SpeechBlock';
import {GuText, spread} from './Text';
import {FPS, H, LOOK_A, LookProvider, POS, SAFE, TYPE, W} from './tokens';

/** Cằm của anh Long trong clip thử (quay cận): ~Y 58 %. Video thật: đo lại trên khung thật. */
export const CHIN_TEST = 1110;

export const Stage: React.FC<{id: string; code: SceneCode; kind?: string; dur: number; dark?: boolean; behind?: boolean; children: React.ReactNode}> = (p) => (
  <LookProvider look={LOOK_A}>
    <AbsoluteFill style={{backgroundColor: LOOK_A.WARM_BLACK}}>
      <GuScene id={p.id} code={p.code} kind={p.kind} from={0} durationInFrames={p.dur} dark={p.dark} behindSubject={p.behind} reason="trang trưng bày">
        {p.children}
      </GuScene>
    </AbsoluteFill>
  </LookProvider>
);

/** Nhãn "giữ chỗ" cho vật mẫu chưa phải asset thật (chỉ có ở trang trưng bày). */
export const Placeholder: React.FC<{x?: number; y?: number; text?: string}> = ({x = SAFE.left, y = SAFE.top, text = 'giữ chỗ'}) => (
  <div style={{position: 'absolute', left: x, top: y}}>
    <GuText id={`placeholder-${x}-${y}`} role="note" size={TYPE.min} font="body" weight={500} dim={0.7} text={text} tracking="0.02em" />
  </div>
);

// ───────────────────────── Cụm 1
const D1 = 120;
const body = {lead: [spread('Every effect needs', 300, 260)], accent: [spread('a reason', 1150, 300)]};
const GSpeech: React.FC = () => (
  <Stage id="speech" code="BODY" dur={D1}>
    <ARoll />
    <BottomGradient strength={0.5} />
    <SpeechBlock id="b1" {...body} chinY={CHIN_TEST} />
  </Stage>
);
const bodyVi = {lead: [spread('Mỗi hiệu ứng cần', 300, 240)], accent: [spread('một lý do', 1300, 260)]};
const GSpeechVi: React.FC = () => (
  <Stage id="speech-vi" code="BODY" dur={D1}>
    <ARoll />
    <BottomGradient strength={0.5} />
    <SpeechBlock id="b1" {...bodyVi} chinY={CHIN_TEST} />
  </Stage>
);
const hook = {lead: [spread('Stop adding', 0, 300)], accent: [spread('effects', 620, 300)], variant: 'hook' as const, chinY: CHIN_TEST};
const GHook: React.FC = () => {
  const L = speechLayout(hook);
  return (
    <Stage id="hook" code="HOOK" dur={D1}>
      <ARoll softIn />
      <BottomGradient strength={0.5} />
      <SpeechBlock id="h1" {...hook} />
      <NameCard id="spk" name="Long" title="Makes videos with AI" centerY={nameCardY(L.bottom)} startFrame={3} />
    </Stage>
  );
};
const GName: React.FC = () => (
  <Stage id="namecard" code="SPK" dur={105}>
    <ARoll />
    <BottomGradient strength={0.5} />
    <NameCard id="spk" name="Long" title="Makes videos with AI" startFrame={3} />
  </Stage>
);

// ───────────────────────── Cụm 2: cảnh toàn màn hình nền tối
const FILL = {width: '100%', height: '100%'} as const;
/** Vật giữ chỗ cho B-roll: chính clip A-roll, phóng vào góc tường + máy lạnh, hạ bão hoà (L10). */
const PlaceholderBRoll: React.FC<{which?: 0 | 1; h?: number | string}> = ({which = 0, h = '100%'}) => (
  <BRollClip src="aroll.mp4" crop={which === 0 ? {scale: 2.4, x: 0.98, y: 0.02} : {scale: 2.6, x: 0.02, y: 0.3}} width="100%" height={h} />
);
const stageDemo = (depth: Depth, name: string): React.FC => () => (
  <Stage id={`stage-${depth}`} code="FS3" dur={90} dark>
    <DarkStage depth={depth}>
      <FSTitle id="t" lead={[spread('Depth layer:', 0, 200)]} accent={[spread(name, 500, 250)]} centerY={POS.fsObjectY} />
    </DarkStage>
  </Stage>
);
const GFSObject: React.FC = () => (
  <Stage id="fsobject" code="FS3" dur={105} dark>
    <FSObject id="o" lead={[spread('The raw clip,', 200, 250)]} accent={[spread('before the edit', 1000, 280)]} widthPct={0.7} aspect={1}>
      <ARoll style={{...FILL, objectPosition: '50% 18%'}} />
    </FSObject>
  </Stage>
);
const GFSNumber: React.FC = () => (
  <Stage id="fsnumber" code="FS2" dur={105} dark>
    <FSNumber id="n" lead={[spread('From 56 videos', 100, 250)]} accent={[spread('he picked', 900, 280)]} value={303} label="frames worth studying" startFrame={8} />
  </Stage>
);
// Số thật: Rule Book 1.1 mục 6.1 — 303 khung "Đẹp" chia theo 5 mục
const PICKS = [
  {label: 'Hook', value: 31}, {label: 'Body', value: 70}, {label: 'B-roll', value: 81}, {label: 'Image', value: 38}, {label: 'Full', value: 83, highlight: true},
];
const GFSChartBars: React.FC = () => (
  <Stage id="fschart-bars" code="FS2" dur={120} dark>
    <FSChart id="c" kind="bars" lead={[spread('303 picks,', 100, 300)]} accent={[spread('by scene type', 800, 260)]} data={PICKS} big={{value: 83, label: 'full-screen frames'}} />
  </Stage>
);
// Số thật: Rule Book 1.1 mục 6.1 — số khung anh chọn ở từng video P06 … P02
const PER_VIDEO = [12, 10, 9, 9, 8, 7, 6, 5, 4, 3, 2].map((value, i, a) => ({value, label: i === 0 ? 'P06' : i === a.length - 1 ? 'P02' : undefined, highlight: i === 0}));
const GFSChartLine: React.FC = () => (
  <Stage id="fschart-line" code="FS2" dur={120} dark>
    <FSChart id="c" kind="line" lead={[spread('Picks per video,', 100, 260)]} accent={[spread('top to bottom', 900, 260)]} data={PER_VIDEO} big={{value: 12, label: 'frames from one video'}} />
  </Stage>
);
const GFSNodes: React.FC = () => (
  <Stage id="fsnodes" code="FS4" dur={120} dark>
    <FSNodes id="g" variant="3d" lead={[spread('Four tokens,', 100, 300)]} accent={[spread('one look', 900, 300)]} nodes={[{label: 'Bright'}, {label: 'Dark'}, {label: 'White'}, {label: 'Black'}]} centerLabel="the whole video" />
  </Stage>
);
const GFSTwo: React.FC = () => (
  <Stage id="fstwo" code="FS1" dur={105} dark>
    <FSTwo id="two" top={<PlaceholderBRoll />} bottom={<ARoll style={{...FILL, objectPosition: '50% 12%'}} />} lead={[spread('Picture on top,', 100, 260)]} accent={[spread('voice below', 900, 300)]} />
    <Placeholder y={60} x={60} />
  </Stage>
);
const GCta: React.FC = () => (
  <Stage id="cta" code="TRANS" kind="cta" dur={75} dark>
    <CtaCard id="cta" call={['Want the full', 'workflow?']} contact="Zalo 0933.522.175 · Long" />
  </Stage>
);
const GCtaVi: React.FC = () => (
  <Stage id="cta-vi" code="TRANS" kind="cta" dur={75} dark>
    <CtaCard id="cta" call={['Muốn xem trọn', 'quy trình?']} contact="Zalo 0933.522.175 · Long" />
  </Stage>
);

// ───────────────────────── Cụm 3: lớp trên footage (thêm 17/11; nền B-roll đều là vật giữ chỗ)
// BR1: một cụm 3 clip (1,5 + 1,3 + 1,2 s), lớp chữ bắc qua 2 điểm cắt, cụm nhấn mọc ra ở clip thứ hai.
const GBRollText: React.FC = () => (
  <Stage id="brolltext" code="BR1" dur={120}>
    <BRollText
      id="br"
      clips={[
        {node: <PlaceholderBRoll which={0} />, frames: 45},
        {node: <BRollImage src="gu/broll_placeholder.jpg" />, frames: 40},
        {node: <PlaceholderBRoll which={1} />, frames: 35},
      ]}
      lead={[spread('Let the picture', 200, 260)]}
      accent={[spread('do the talking', 1500, 300)]}
    />
    <Placeholder />
  </Stage>
);
// BR2: 2 nhãn viên thuốc, nhãn đầu có mũi tên cong tới vật được nói tới.
const GBRollLabel: React.FC = () => (
  <Stage id="brolllabel" code="BR2" dur={105}>
    <BRollLabel
      id="lab"
      clip={<BRollImage src="gu/broll_placeholder.jpg" />}
      labels={[
        {text: 'Air conditioner', x: 120, y: 600, atMs: 300, target: {x: 620, y: 820}},
        {text: 'Bare wall', x: 960, y: 1240, anchor: 'right', atMs: 1300},
      ]}
    />
    <Placeholder />
  </Stage>
);
// IMG2: con số "ma" sau người (56 = số video anh có khung "Đẹp"), khối lời nói vẫn ở trên cùng.
const GBehind: React.FC = () => (
  <Stage id="behind" code="IMG2" dur={105} behind>
    <BehindSubjectText id="ghost" text="56" atMs={400}>
      <BottomGradient strength={0.5} />
      <SpeechBlock id="b1" lead={[spread('videos made', 700, 260)]} accent={[spread('the cut', 1400, 300)]} chinY={CHIN_TEST} />
    </BehindSubjectText>
  </Stage>
);
// BODY biến thể "bảng nổi": 3 mục bật lần lượt, đặt dưới cằm ≥ 40 px (V04), thay cho khối chữ của đoạn đó.
const GFloating: React.FC = () => (
  <Stage id="floating" code="BODY" kind="floating" dur={120}>
    <ARoll />
    <BottomGradient strength={0.5} />
    <FloatingCard
      id="fc"
      top={CHIN_TEST + SAFE.chinGap}
      width={520}
      items={[{text: 'One accent colour', atMs: 300}, {text: 'Two font families', atMs: 1100}, {text: 'No stray effects', atMs: 1900}]}
    />
  </Stage>
);
// T04: thẻ chuyển ý 0,8 s, có ngay khung đầu, cắt cứng vào/ra.
const GTransition: React.FC = () => (
  <Stage id="transition" code="TRANS" kind="t04" dur={24}>
    <TransitionCard id="tc" text="Step two · the plan" />
  </Stage>
);

export type GalleryItem = {id: string; C: React.FC; dur: number; w?: number; h?: number};
export const GALLERY: GalleryItem[] = [
  {id: 'Gallery-SpeechBlock', C: GSpeech, dur: D1},
  {id: 'Gallery-SpeechBlockVi', C: GSpeechVi, dur: D1},
  {id: 'Gallery-Hook', C: GHook, dur: D1},
  {id: 'Gallery-NameCard', C: GName, dur: 105},
  {id: 'Gallery-DarkStageGrain', C: stageDemo('grain', 'film grain'), dur: 90},
  {id: 'Gallery-DarkStageEdge', C: stageDemo('edge', 'edge blur'), dur: 90},
  {id: 'Gallery-DarkStageDots', C: stageDemo('dots', 'dot grid'), dur: 90},
  {id: 'Gallery-FSObject', C: GFSObject, dur: 105},
  {id: 'Gallery-FSNumber', C: GFSNumber, dur: 105},
  {id: 'Gallery-FSChartBars', C: GFSChartBars, dur: 120},
  {id: 'Gallery-FSChartLine', C: GFSChartLine, dur: 120},
  {id: 'Gallery-FSNodes', C: GFSNodes, dur: 120},
  {id: 'Gallery-FSTwo', C: GFSTwo, dur: 105},
  {id: 'Gallery-CtaCard', C: GCta, dur: 75},
  {id: 'Gallery-CtaCardVi', C: GCtaVi, dur: 75},
  {id: 'Gallery-BRollText', C: GBRollText, dur: 120},
  {id: 'Gallery-BRollLabel', C: GBRollLabel, dur: 105},
  {id: 'Gallery-BehindSubject', C: GBehind, dur: 105},
  {id: 'Gallery-FloatingCard', C: GFloating, dur: 120},
  {id: 'Gallery-TransitionCard', C: GTransition, dur: 24},
];

export const GalleryCompositions: React.FC = () => (
  <>
    {GALLERY.map((g) => (
      <Composition key={g.id} id={g.id} component={g.C} durationInFrames={g.dur} fps={FPS} width={g.w ?? W} height={g.h ?? H} />
    ))}
  </>
);
