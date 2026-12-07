// kin2/DemoChartGrow.tsx — xem thử B-roll «Chart Grow» (cảnh n=26 LaiKep) trong khung FS-T thật:
// biểu đồ 3D phía trên + thẻ người nói + phụ đề CỤM 2–4 từ (luật 11 mới, thay ChuTheoLoi 1 chữ/khung).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FONT_F, clamp01} from '../kitlg/theme';
import {P, PScene} from './common';
import {TheNguoiNoi} from './FsT';
import WORDS from './transcript.json';
import {LaiKepChartGrow} from './kc/chartgrow';
import {LaiKepH} from './kc/laikep-h';
import {LaiKepChartGrowH} from './kc/chartgrow-h';

type Wd = {w: string; t0: number; t1: number};
const CAP_Y = 1352, CAP = 44;

/** Chia lời trong cảnh thành cụm 2–5 từ theo nhịp nói: ngắt sau dấu câu, trước «thì / mà / là», khi ngừng > 0,9 s
 *  hoặc đủ 5 từ; cụm 1 chữ gộp vào cụm trước (luật 11). transcript.json có t1 = t0 + 40 ms nên chỉ dùng t0. */
const NOI = new Set(['thì', 'mà', 'là']);
const chunks = (s: PScene): Wd[][] => {
  const a0 = (s.from / 30) * 1000, a1 = ((s.from + s.dur) / 30) * 1000;
  const ws = (WORDS as Wd[]).filter((w) => w.t0 >= a0 - 50 && w.t0 < a1);
  const out: Wd[][] = [];
  let cur: Wd[] = [];
  ws.forEach((w, i) => {
    const prev = ws[i - 1];
    const brk = cur.length > 0 && (cur.length >= 5 || /[,.?!]$/.test(prev.w) || w.t0 - prev.t0 > 900 || (NOI.has(w.w.toLowerCase()) && cur.length >= 2));
    if (brk) { out.push(cur); cur = []; }
    cur.push({...w, w: w.w.replace(/[,.?!]+$/, '')});
  });
  if (cur.length) out.push(cur);
  return out.reduce<Wd[][]>((acc, c) => (c.length < 2 && acc.length ? [...acc.slice(0, -1), [...acc[acc.length - 1], ...c]] : [...acc, c]), []);
};

const ChuCum: React.FC<{s: PScene}> = ({s}) => {
  const f = useCurrentFrame();
  const ms = ((s.from + f) / 30) * 1000;
  const cs = chunks(s);
  const i = cs.findIndex((c, k) => ms >= c[0].t0 - 60 && (k === cs.length - 1 || ms < cs[k + 1][0].t0 - 60));
  if (i < 0) return null;
  const c = cs[i];
  if (ms > c[c.length - 1].t1 + 500) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: CAP_Y - CAP * 0.65, height: CAP * 1.3, display: 'flex',
      justifyContent: 'center', alignItems: 'center', gap: 12, fontFamily: FONT_F, fontSize: CAP, fontWeight: 600, whiteSpace: 'nowrap'}}>
      {c.map((w, k) => {
        const t = clamp01((ms - w.t0 + 60) / 180);
        return <span key={k} style={{color: '#F4F1EA', opacity: t, filter: `blur(${(1 - t) * 6}px)`,
          transform: `translateY(${(1 - t) * 6}px)`, display: 'inline-block'}}>{w.w}</span>;
      })}
    </div>
  );
};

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
