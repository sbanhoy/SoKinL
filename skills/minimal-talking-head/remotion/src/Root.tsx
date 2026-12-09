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
  </>
);
