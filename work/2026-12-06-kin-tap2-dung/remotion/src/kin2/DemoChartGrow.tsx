// kin2/DemoChartGrow.tsx — xem thử B-roll «Chart Grow» (cảnh n=26 LaiKep) trong khung FS-T thật:
// biểu đồ 3D phía trên + thẻ người nói + phụ đề CỤM 2–4 từ (luật 11 mới, thay ChuTheoLoi 1 chữ/khung).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {P, PScene} from './common';
import {ChuCum, TheNguoiNoi} from './FsT';
import {LaiKepChartGrow} from './kc/chartgrow';
import {LaiKepH} from './kc/laikep-h';
import {LaiKepChartGrowH} from './kc/chartgrow-h';

const S26 = P.scenes.find((x) => x.n === 26)!;
export const DEMO_CG_FRAMES = S26.dur;
export const DemoChartGrow: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <LaiKepChartGrow s={S26} />
    <TheNguoiNoi s={S26} />
    <ChuCum s={S26} />
  </AbsoluteFill>
);

/** LaiKep làm lại theo hallmark (PICKS.md) — cùng khung FS-T, cùng phụ đề cụm. */
export const DemoLaiKepH: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <LaiKepH s={S26} />
    <TheNguoiNoi s={S26} />
    <ChuCum s={S26} />
  </AbsoluteFill>
);

/** Chart Grow v3 cho qua luật sàn hallmark (anh chọn v3, 07/12). */
export const DemoChartGrowH: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <LaiKepChartGrowH s={S26} />
    <TheNguoiNoi s={S26} />
    <ChuCum s={S26} />
  </AbsoluteFill>
);
