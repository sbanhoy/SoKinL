// kitlg/StatementCount.tsx — scene type "statement-count": paper statement slides up in perspective (spring d16 s120),
// big number revealed by mask on its spoken word, highlighter sweeps one line, a number counts up and lands with a punch.
// Extracted 1:1 from thu2lg_v3/v3/SaoKe.tsx (scene 06). Use for "your bill says X, minimum is Y" style beats.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {CreamStage, FloorShadow, Sheen, Txt} from './Stage';
import {alpha, C, clamp01, fmtVND, FONT_F, lerp, OUT_EXPO, shadow3, sp, tw} from './theme';

const PW = 880, PH = 1090;
const X0 = (1080 - PW) / 2, Y0 = 150;
const PADL = 64;

/** Faux text bars (blurred transaction lines). */
const Faux: React.FC<{y: number; w1: number; w2: number; o?: number}> = ({y, w1, w2, o = 0.12}) => (
  <>
    <div style={{position: 'absolute', left: PADL, top: y, width: w1, height: 14, borderRadius: 7, background: alpha(C.NAVY, o)}} />
    <div style={{position: 'absolute', right: PADL, top: y, width: w2, height: 14, borderRadius: 7, background: alpha(C.NAVY, o)}} />
  </>
);

export type StatementCountProps = {
  dur: number;
  /** small caps header, e.g. "SAO KÊ THẺ TÍN DỤNG" */
  header: string;
  /** pill top-right; keep "minh hoạ" when numbers are illustrative */
  badge: string;
  /** label above the big number, e.g. "Dư nợ cuối kỳ" */
  topLabel: string;
  /** big number text shown as-is, e.g. "30.000.000đ" (≤ 11 chars at 112 px) */
  topValue: string;
  /** highlighted line, e.g. "Thanh toán tối thiểu (5 %)" */
  hlLabel: string;
  /** target of the count-up number, e.g. 1500000 */
  countTo: number;
  /** suffix after the counted number, default "đ" */
  unit?: string;
  /** rounding step while counting, default 1000 */
  roundTo?: number;
  /** beats (frames relative to scene start) */
  beats: {
    /** big top number reveals (mask slides up 12 frames) */
    reveal: number;
    /** lower half un-dims + highlighter sweeps the hlLabel line */
    highlight: number;
    /** count-up starts */
    countStart: number;
    /** count lands = punch (squash + 1.09 pop + gold glow + underline) */
    countEnd: number;
  };
};

export const StatementCount: React.FC<StatementCountProps> = ({dur, header, badge, topLabel, topValue, hlLabel, countTo, unit = 'đ', roundTo = 1000, beats}) => {
  const frame = useCurrentFrame();
  const t30 = beats.reveal;
  const tToi = beats.highlight;
  const tRuoi = beats.countEnd;
  const tCount = beats.countStart;

  // giấy: trượt lên 360 px + rotateX 16° → 4°, lò xo d16 s120; sau đó nghiêng dần về 2° (sống)
  const e = sp(frame, 0, 16, 120);
  const dy = lerp(360, 0, e);
  const rx = lerp(16, 4, e) - 2 * tw(frame, 20, dur, Easing.inOut(Easing.sin));
  const sheen = tw(frame, 10, 40);

  // dư nợ: lộ bằng mặt nạ trượt lên, outExpo 400 ms
  const due = tw(frame, t30, t30 + 12, OUT_EXPO);
  // staging: nửa dưới mờ 35 % tới "tối thiểu"
  const low = 0.35 + 0.65 * tw(frame, tToi - 4, tToi + 4);
  // bút dạ: quét trái → phải 14 khung, inOutCubic
  const hl = tw(frame, tToi + 2, tToi + 16, Easing.inOut(Easing.cubic));
  // số tối thiểu: đếm từ tCount tới đúng "rưỡi" (outCubic), rồi đấm
  const c = tw(frame, tCount, tRuoi, Easing.bezier(0.3, 0, 0.45, 1)); // chữ số cuối còn lăn tới sát "rưỡi"
  const val = Math.round((countTo * c) / roundTo) * roundTo;
  const showNum = frame >= tCount - 2;
  const ft = frame - tRuoi;
  const squash = ft < 0 ? 1 - 0.04 * tw(frame, tRuoi - 4, tRuoi, Easing.in(Easing.cubic)) : 1;
  const punch = ft < 0 ? 0 : ft < 3 ? Easing.out(Easing.cubic)(ft / 3) : Math.exp(-(ft - 3) / 3.2) * Math.cos((ft - 3) * 0.55);
  const scale = squash * (1 + 0.09 * punch);
  const glow = ft < 0 ? 0 : Math.exp(-ft / 8);
  const ul = tw(frame, tRuoi + 3, tRuoi + 11, OUT_EXPO);

  return (
    <CreamStage dur={dur}>
      <FloorShadow cx={540} y={Y0 + PH + 10} w={PW * 1.04} o={0.28 * clamp01(e)} />
      <div style={{position: 'absolute', left: X0, top: Y0, width: PW, height: PH, perspective: 1800}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${dy.toFixed(2)}px) rotateX(${rx.toFixed(2)}deg)`, transformOrigin: '50% 100%',
          borderRadius: 20, background: C.PAPER, boxShadow: shadow3(1), overflow: 'hidden'}}>
          {/* dải màu đầu trang */}
          <div style={{position: 'absolute', left: 0, top: 0, width: PW, height: 14, background: `linear-gradient(90deg, ${C.NAVY}, #3B4A6E)`}} />
          <div style={{position: 'absolute', left: PADL, top: 58}}>
            <Txt id="kit-stmt-header" text={header} size={30} weight={700} dim={0.62} style={{letterSpacing: '0.1em'}} />
          </div>
          <div style={{position: 'absolute', right: PADL, top: 50, padding: '4px 18px 6px', borderRadius: 22, border: `2px solid ${alpha(C.NAVY, 0.3)}`}}>
            <Txt id="kit-stmt-badge" text={badge} size={26} dim={0.7} />
          </div>
          <Faux y={124} w1={300} w2={180} />
          <div style={{position: 'absolute', left: PADL, right: PADL, top: 176, height: 2, background: alpha(C.NAVY, 0.1)}} />

          {/* dư nợ */}
          <div style={{position: 'absolute', left: PADL, top: 214}}>
            <Txt id="kit-stmt-top-label" text={topLabel} size={38} dim={0.66} />
          </div>
          <div style={{position: 'absolute', left: PADL - 6, top: 268, height: 130, width: PW - 2 * PADL + 12, overflow: 'hidden'}}>
            <div style={{transform: `translateY(${lerp(120, 0, due).toFixed(2)}px)`, opacity: due, fontFamily: FONT_F, fontWeight: 800, fontSize: 112, lineHeight: '130px',
              color: C.NAVY, letterSpacing: '-0.03em', paddingLeft: 6}}>
              {topValue}
            </div>
          </div>
          <div style={{position: 'absolute', left: PADL, right: PADL, top: 424, height: 2, background: alpha(C.NAVY, 0.1)}} />

          <div style={{opacity: low}}>
            <Faux y={466} w1={240} w2={150} />
            <Faux y={506} w1={330} w2={120} />
            {/* bút dạ vàng: lớp nhân màu sau chữ, đầu bút xiên */}
            <div style={{position: 'absolute', left: PADL - 16, top: 580, width: (PW - 2 * PADL + 32) * hl, height: 66, borderRadius: '10px 26px 22px 8px',
              background: `linear-gradient(180deg, ${alpha('#FFD84A', 0.62)}, ${alpha('#FFCB2E', 0.72)})`, transform: 'skewX(-6deg) rotate(-0.6deg)', mixBlendMode: 'multiply'}} />
            <div style={{position: 'absolute', left: PADL, top: 586}}>
              <Txt id="kit-stmt-hl-label" text={hlLabel} size={46} weight={600} />
            </div>
            {/* số tối thiểu đếm lên + đấm */}
            <div style={{position: 'absolute', left: PADL - 30, top: 660, width: 760, height: 220}}>
              <div style={{position: 'absolute', left: 20, top: 30, width: 600, height: 170, borderRadius: 90,
                background: `radial-gradient(ellipse at 40% 50%, ${alpha(C.GOLD_A, 0.55 * glow)} 0%, ${alpha(C.GOLD_A, 0)} 70%)`}} />
              <div style={{position: 'absolute', left: 30, top: 34, transform: `scale(${scale.toFixed(4)})`, transformOrigin: '0% 60%',
                fontFamily: FONT_F, fontWeight: 800, fontSize: 118, lineHeight: '160px', letterSpacing: '-0.035em', color: C.NAVY,
                fontVariantNumeric: 'tabular-nums', opacity: showNum ? 1 : 0}}>
                {fmtVND(val)}{unit}
              </div>
            </div>
            {/* gạch vàng dưới số (theo sau cú đấm) */}
            <div style={{position: 'absolute', left: PADL, top: 872, width: 560 * ul, height: 12, borderRadius: 6, background: `linear-gradient(90deg, ${C.GOLD_A}, ${C.GOLD_D})`}} />
            <Faux y={940} w1={280} w2={140} o={0.09} />
            <Faux y={980} w1={210} w2={170} o={0.09} />
            <Faux y={1020} w1={320} w2={110} o={0.09} />
          </div>
          {/* vệt sáng quét giấy */}
          <Sheen p={sheen} from={-500} to={PW + 200} width={280} height={PH + 600} top={-300} deg={20} strength={0.5} />
        </div>
      </div>
    </CreamStage>
  );
};
