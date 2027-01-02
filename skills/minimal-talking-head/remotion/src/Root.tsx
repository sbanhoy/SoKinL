import React from 'react';
import {Composition} from 'remotion';
import './fonts';
import './gu/fonts';
import {GalleryCompositions} from './gu/Gallery';
import {PresetCompositions} from './gu/PresetSheet';
import {Luot1Main, LUOT1_FRAMES} from './luot1/Main';
import {Fs5TestCompositions} from './luot1/Fs5Test';
import {Luot2Main, LUOT2_FRAMES} from './luot2/Main';
import {Broll5TestCompositions} from './luot1/Broll5Test';
import {Test5s} from './Test5s';
import {TypeSpecimen} from './TypeSpecimen';
import {Cap6ThuCompositions} from './thu/Cap6Thu';
import {DshCap12Compositions} from './thu/DshCap12';
import {KitDemo, KITDEMO_FRAMES} from './kitlg/KitDemo';
import {Globe, globeSchema} from './bylucus/Globe';
import {KitBylucusCompositions} from './bylucus/KitBylucus';
import {Vid1214SkillCon, VID1214_SKILLCON_FRAMES} from './thu/Vid1214SkillCon';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Test5s" component={Test5s} durationInFrames={150} fps={30} width={1080} height={1920} />
    <Composition id="TypeSpecimen" component={TypeSpecimen} durationInFrames={1} fps={30} width={1800} height={1500} />
    {/* gu-kit: trang trưng bày các component theo Rule Book 1.1 */}
    <GalleryCompositions />
    {/* gu-kit: ảnh "preset" L14 (Preset-ARoll, Preset-BRoll, Preset-Dark, PresetSheet): chạy node src/gu/preset.mjs */}
    <PresetCompositions />
    {/* P3 lượt 1 (18/11): video thật, 31 cảnh theo work/planning_document.md (plan.json) */}
    {/* v5 (26/11): composition thử của agent H1 (Fs5-*) và H2b (Br5-*) */}
    <Fs5TestCompositions />
    <Broll5TestCompositions />
    <Composition id="Luot1" component={Luot1Main} durationInFrames={LUOT1_FRAMES} fps={30} width={1080} height={1920} />
    {/* P3 lượt 2 (30/11): "Trả tối thiểu thẻ tín dụng", 45 dòng theo luot2/plan.json */}
    <Composition id="Luot2" component={Luot2Main} durationInFrames={LUOT2_FRAMES} fps={30} width={1080} height={1920} />
    {/* 30/11: thu preset chu v2 cap 6 (thu/Cap6Thu.tsx) */}
    <Cap6ThuCompositions />
    <DshCap12Compositions />
    {/* kitlg (05/12, Opus): component tái dùng từ bài thử 2 v3 (nhánh minimal-long-ghep); demo dựng lại 6 cảnh từ kitlg/demo.v3.json */}
    <Composition id="kitlg-demo" component={KitDemo} durationInFrames={KITDEMO_FRAMES} fps={30} width={1080} height={1920} />
    {/* bylucus (18/12, Opus): Style 04 Globe từ kit 7 style; luật ở skill_knowledge/animation-bylucus-7-style.md */}
    <Composition
      id="bylucus-globe"
      component={Globe}
      schema={globeSchema}
      durationInFrames={105}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{fromName: 'Hà Nội', fromLat: 21.0285, fromLon: 105.8542, toName: 'TP. Hồ Chí Minh', toLat: 10.7769, toLon: 106.7009, line: 'Từ nơi em lớn lên tới nơi em quay'}}
    />
    {/* 30/12: 5 style bylucus còn lại (01, 03, 05, 06, 07) */}
    <KitBylucusCompositions />
    {/* 18/12: chạy thử cấu trúc skill con trên vid1214 (A-roll Cover Story + B-roll bylucus 02) */}
    <Composition id="vid1214-skillcon" component={Vid1214SkillCon} durationInFrames={VID1214_SKILLCON_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
