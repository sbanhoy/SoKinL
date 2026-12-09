// kitlg/BarCompare.tsx — scene type "bar-compare": two tall bars (navy base vs gold compare) on a drawn axis, compare bar grows on its
// spoken word with a count, dashed level line + bracket "more than 2/3 of …", optional pill on top and footnote.
// Extracted 1:1 from thu2lg_v3/v3/Bars.tsx (scene 21). Ratio MUST come from a re-runnable source (AGENTS §5).
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {CreamStage, Txt} from './Stage';
import {alpha, C, clamp01, FONT_F, lerp, OUT_EXPO, shadow3, sp, tw} from './theme';

const BASE = 1150, HMAX = 690, BW = 300;
const XG = 130, XL = 650;

const Bar: React.FC<{x: number; h: number; k: number; gold?: boolean; label: string; id: string}> = ({x, h, k, gold, label, id}) => (
  <div style={{position: 'absolute', left: x, top: BASE - h, width: BW, height: h, transform: `scaleY(${Math.max(0, k).toFixed(4)})`, transformOrigin: '50% 100%'}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: '26px 26px 6px 6px', boxShadow: shadow3(0.7),
      background: gold ? `linear-gradient(180deg, #F5C65A 0%, ${C.GOLD_A} 40%, ${C.GOLD_D} 100%)` : `linear-gradient(180deg, #3A4766 0%, ${C.NAVY} 55%, #1A2032 100%)`}} />
    <div style={{position: 'absolute', left: 10, right: 10, top: 6, height: 3, borderRadius: 2, background: alpha('#FFFFFF', gold ? 0.5 : 0.22)}} />
    <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 70, borderRadius: '26px 0 0 6px', background: `linear-gradient(90deg, ${alpha('#FFFFFF', 0.12)}, ${alpha('#FFFFFF', 0)})`}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 28, textAlign: 'center'}}>
      <Txt id={id} text={label} size={40} weight={700} color={gold ? C.NAVY : '#F6EFE4'} align="center" />
    </div>
  </div>
);

export type BarCompareProps = {
  dur: number;
  /** pill at the top: pre (dim) + strong (bold) + post (dim), e.g. "hơn" "8 năm" "mới trả hết"; omit → no pill */
  pill?: {pre: string; strong: string; post: string};
  /** left navy bar (full height). value counts 0 → value; text = `${n}${unit}` */
  base: {label: string; value: number; unit: string};
  /** right gold bar. ratio = height vs base (0.2–1, from a sourced number); prefix (e.g. "hơn") fades in when the count lands */
  compare: {label: string; value: number; unit: string; ratio: number; prefix?: string};
  /** bracket text between the bars, e.g. "hơn" "2/3" "nợ gốc"; omit → no bracket */
  bracket?: {pre: string; strong: string; post: string};
  /** footnote under the axis (assumptions of the example), ≤ 60 chars */
  caption?: string;
  /** beats (frames relative to scene start) */
  beats: {pill: number; compare: number; land: number};
};

export const BarCompare: React.FC<BarCompareProps> = ({dur, pill: pillT, base, compare, bracket, caption, beats}) => {
  const frame = useCurrentFrame();
  const LAI = compare.ratio;
  const tNam = beats.pill;
  const tTien = beats.compare;
  const t20 = beats.land;
  // trục đáy vẽ trước
  const axis = tw(frame, 0, 8, OUT_EXPO);
  // cột gốc: lún 0,98 (anticipation) rồi mọc, lò xo d15 s90
  const kg = sp(frame, 4, 15, 90);
  const cg = clamp01(kg);
  const kl = sp(frame, tTien + 2, 15, 90);
  const cl = clamp01(tw(frame, tTien + 2, t20 + 4, Easing.out(Easing.cubic)));
  const laiTxt = frame >= t20 + 4 ? `${compare.value}${compare.unit}` : `${Math.round(compare.value * cl)}${compare.unit}`;
  const prefix = compare.prefix ?? '';
  const hon = tw(frame, t20 + 2, t20 + 8);
  const pill = tw(frame, tNam - 4, tNam + 8, OUT_EXPO);
  const br = tw(frame, t20 + 10, t20 + 22, Easing.inOut(Easing.cubic));
  const brTxt = tw(frame, t20 + 18, t20 + 26, OUT_EXPO);
  const hl = HMAX * LAI;
  const yLai = BASE - hl;
  return (
    <CreamStage dur={dur}>
      {/* viên "hơn 8 năm mới trả hết" */}
      {pillT ? <div style={{position: 'absolute', left: 0, width: 1080, top: 170, display: 'flex', justifyContent: 'center', opacity: pill,
        transform: `translateY(${lerp(-24, 0, pill).toFixed(2)}px)`}}>
        <div style={{padding: '14px 34px 18px', borderRadius: 50, background: alpha(C.NAVY, 0.07), boxShadow: `inset 0 0 0 2px ${alpha(C.NAVY, 0.12)}`, display: 'flex', alignItems: 'baseline', gap: 14}}>
          <Txt id="kit-bar-pill-a" text={pillT.pre} size={40} dim={0.7} />
          <Txt id="kit-bar-pill-b" text={pillT.strong} size={52} weight={800} />
          <Txt id="kit-bar-pill-c" text={pillT.post} size={40} dim={0.7} />
        </div>
      </div> : null}
      {/* số trên cột gốc */}
      <div style={{position: 'absolute', left: XG - 40, width: BW + 80, top: BASE - HMAX * cg - 110, textAlign: 'center', opacity: clamp01(kg * 2)}}>
        <div style={{fontFamily: FONT_F, fontWeight: 800, fontSize: 76, lineHeight: '96px', color: C.NAVY, letterSpacing: '-0.03em'}}>{Math.round(base.value * cg)}{base.unit}</div>
      </div>
      <Bar x={XG} h={HMAX} k={frame < 4 ? 0 : kg} label={base.label} id="kit-bar-base" />
      {/* cột lãi */}
      {frame >= tTien ? (
        <>
          <div style={{position: 'absolute', left: XL - 80, width: BW + 160, top: BASE - hl * clamp01(kl) - 110, textAlign: 'center'}}>
            <div style={{fontFamily: FONT_F, fontWeight: 800, fontSize: 76, lineHeight: '96px', color: C.GOLD_D, letterSpacing: '-0.03em', whiteSpace: 'nowrap'}}>
              <span style={{opacity: hon, fontSize: 52, marginRight: hon * 12}}>{hon > 0 && prefix ? `${prefix} ` : ''}</span>{laiTxt}
            </div>
          </div>
          <Bar x={XL} h={hl} k={kl} gold label={compare.label} id="kit-bar-compare" />
        </>
      ) : (
        <div style={{position: 'absolute', left: XL, top: BASE - 120, width: BW, height: 120, borderRadius: '26px 26px 6px 6px', border: `3px dashed ${alpha(C.NAVY, 0.18)}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_F, fontWeight: 800, fontSize: 64, color: alpha(C.NAVY, 0.22)}}>?</div>
      )}
      {/* trục đáy */}
      <div style={{position: 'absolute', left: 90, top: BASE, width: 900 * axis, height: 4, borderRadius: 2, background: alpha(C.NAVY, 0.35)}} />
      {/* ngoặc: mức cột lãi kéo ngang sang cột gốc + ngoặc đứng ở khe giữa */}
      {bracket && br > 0 ? (
        <svg width={1080} height={1300} style={{position: 'absolute', left: 0, top: 0}}>
          <line x1={XL} x2={lerp(XL, XG, br)} y1={yLai} y2={yLai} stroke={C.GOLD_A} strokeWidth={5} strokeDasharray="14 12" strokeLinecap="round" />
          <path d={`M ${XG + BW + 30} ${BASE - 4} h 22 V ${yLai + 4} h -22`} fill="none" stroke={C.GOLD_D} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={1200} strokeDashoffset={1200 * (1 - br)} />
        </svg>
      ) : null}
      {bracket ? <div style={{position: 'absolute', left: XG + BW + 60, width: XL - XG - BW - 66, top: (BASE + yLai) / 2 - 70, textAlign: 'center', opacity: brTxt,
        transform: `translateX(${lerp(-16, 0, brTxt).toFixed(2)}px)`}}>
        <div><Txt id="kit-bar-bracket-a" text={bracket.pre} size={34} dim={0.75} align="center" /></div>
        <div><Txt id="kit-bar-bracket-b" text={bracket.strong} size={60} weight={800} color={C.GOLD_D} align="center" /></div>
        <div><Txt id="kit-bar-bracket-c" text={bracket.post} size={30} dim={0.75} align="center" /></div>
      </div> : null}
      {/* chú thích (giữ v2) */}
      {caption ? <div style={{position: 'absolute', left: 90, width: 900, top: BASE + 34, textAlign: 'center'}}>
        <Txt id="kit-bar-caption" role="caption" text={caption} size={30} dim={0.72} align="center" />
      </div> : null}
    </CreamStage>
  );
};
