// kitlg/CardCut.tsx — SPECIAL scene type "card-cut": ONE card, scissors come in, open (anticipation), close sliding down the cut line
// (glowing trail), card splits in two halves (clip-path), halves fall with gravity + small bounce + rotation, scissors leave.
// Extracted 1:1 from thu2lg_v3/v3/CatThe.tsx (scene 29). Too bespoke to generalise: only last4 is a prop. Use for "stop using the card".
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {CardFront, CARD_RATIO} from './CardFront';
import {CreamStage, FloorShadow} from './Stage';
import {alpha, C, clamp01, lerp, sp, tw} from './theme';

const CW = 860, CH = CW * CARD_RATIO;
const X0 = (1080 - CW) / 2, Y0 = 300;
const CUT_T = 0.53, CUT_B = 0.47; // đường cắt hơi xiên: đỉnh x 53 %, đáy x 47 %
const SPLIT = 26;
const FLOOR = 1200;
const G = 2.2, V0 = -4, BOUNCE = 0.28;

const LEFT_POLY = `polygon(0px 0px, ${CW * CUT_T}px 0px, ${CW * CUT_B}px ${CH}px, 0px ${CH}px)`;
const RIGHT_POLY = `polygon(${CW * CUT_T}px 0px, ${CW}px 0px, ${CW}px ${CH}px, ${CW * CUT_B}px ${CH}px)`;

/** Rơi tự do có 1 lần nảy: trả về độ dời y (px) và pha (0..1 tới lúc chạm sàn lần 1). */
const fall = (t: number, dist: number) => {
  if (t <= 0) return {y: 0, p: 0, landed: false};
  const th = (-V0 + Math.sqrt(V0 * V0 + 2 * G * dist)) / G; // thời điểm chạm sàn
  if (t < th) return {y: V0 * t + 0.5 * G * t * t, p: t / th, landed: false};
  const vb = (V0 + G * th) * BOUNCE;
  const t2 = t - th;
  const tb = (2 * vb) / G;
  if (t2 < tb) return {y: dist - (vb * t2 - 0.5 * G * t2 * t2), p: 1, landed: true};
  return {y: dist, p: 1, landed: true};
};

/** Kéo: tâm chốt ở (0,0), lưỡi chĩa xuống (+y). θ = nửa góc mở (độ). */
const Scissors: React.FC<{theta: number}> = ({theta}) => {
  const half = (sgn: 1 | -1) => (
    <g transform={`rotate(${(sgn * theta).toFixed(2)})`}>
      {/* lưỡi */}
      <path d={`M 0 -14 C ${-sgn * 22} 30, ${-sgn * 16} 170, ${-sgn * 3} 290 C ${sgn * 8} 200, ${sgn * 12} 60, ${sgn * 10} -8 Z`} fill={`url(#v3steel${sgn > 0 ? 'a' : 'b'})`}
        stroke={alpha('#5E6573', 0.6)} strokeWidth={1.5} />
      {/* cán + vòng tay cầm */}
      <path d={`M ${sgn * 2} -6 C ${sgn * 18} -50, ${sgn * 40} -90, ${sgn * 58} -120`} stroke={C.GOLD_D} strokeWidth={22} strokeLinecap="round" fill="none" />
      <ellipse cx={sgn * 74} cy={-170} rx={46} ry={58} fill="none" stroke={C.GOLD_A} strokeWidth={22} />
      <ellipse cx={sgn * 74} cy={-170} rx={46} ry={58} fill="none" stroke={alpha('#FFFFFF', 0.35)} strokeWidth={4} transform="translate(-3 -4)" />
    </g>
  );
  return (
    <svg width={420} height={560} viewBox="-210 -260 420 560" style={{overflow: 'visible', filter: `drop-shadow(0 16px 18px ${alpha(C.NAVY, 0.3)})`}}>
      <defs>
        <linearGradient id="v3steela" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F2F4F8" />
          <stop offset="0.55" stopColor="#B9BFCA" />
          <stop offset="1" stopColor="#7D8594" />
        </linearGradient>
        <linearGradient id="v3steelb" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#E6E9EF" />
          <stop offset="0.55" stopColor="#A9B0BC" />
          <stop offset="1" stopColor="#737B8A" />
        </linearGradient>
      </defs>
      {half(-1)}
      {half(1)}
      <circle cx={0} cy={0} r={11} fill="#5E6573" stroke="#E6E9EF" strokeWidth={3} />
    </svg>
  );
};

const Half: React.FC<{side: 'l' | 'r'; frame: number; cardStyle: React.CSSProperties; last4?: string}> = ({side, frame, cardStyle, last4}) => {
  const L = side === 'l';
  const t = frame - SPLIT - (L ? 0 : 3);
  const dist = FLOOR - (Y0 + CH) - (L ? 30 : 50);
  const f = fall(t, dist);
  const rot = (L ? -15 : 10) * Easing.out(Easing.quad)(clamp01(f.p)) + (f.landed ? (L ? -3 : 2.5) * clamp01((t - 18) / 12) : 0);
  const dx = (L ? -26 : 14) * Easing.out(Easing.cubic)(clamp01(t / 22)) + (L ? -8 : 8) * clamp01(Math.max(0, t) / 3);
  const cx = L ? CW * (CUT_T + CUT_B) / 4 : CW * (1 + (CUT_T + CUT_B) / 2) / 2;
  return (
    <div style={{position: 'absolute', left: X0, top: Y0, width: CW, height: CH, transform: `translate(${dx.toFixed(2)}px, ${f.y.toFixed(2)}px) rotate(${rot.toFixed(2)}deg)`,
      transformOrigin: `${cx}px ${CH / 2}px`}}>
      <div style={{position: 'absolute', inset: 0, clipPath: L ? LEFT_POLY : RIGHT_POLY, ...cardStyle}}>
        <CardFront w={CW} last4={last4} />
        {/* mép cắt sáng */}
        <svg width={CW} height={CH} style={{position: 'absolute', inset: 0}}>
          <line x1={CW * CUT_T} y1={0} x2={CW * CUT_B} y2={CH} stroke={alpha('#FFFFFF', 0.55)} strokeWidth={5} />
        </svg>
      </div>
    </div>
  );
};

export type CardCutProps = {
  dur: number;
  /** masked card number tail, default "4821" */
  last4?: string;
};

/** SPECIAL: timing is hard-wired (enter 0–14, cut 16–26, split at 26, halves fall + bounce); needs dur ≥ 50 frames. */
export const CardCut: React.FC<CardCutProps> = ({dur, last4}) => {
  const frame = useCurrentFrame();
  const enter = sp(frame, 0, 14, 150);
  // kéo: vào 2–14 (outCubic), mở rộng 12–16 (anticipation), khép + trượt 16–SPLIT, rút ra SPLIT+1 → +11 (inCubic)
  const kin = tw(frame, 2, 14, Easing.out(Easing.cubic));
  const cutP = tw(frame, 16, SPLIT, Easing.inOut(Easing.cubic));
  const kout = tw(frame, SPLIT + 1, SPLIT + 11, Easing.in(Easing.cubic));
  const theta = frame < 12 ? 18 : frame < 16 ? lerp(18, 27, tw(frame, 12, 16)) : lerp(27, 1, cutP);
  const topX = X0 + CW * CUT_T, botX = X0 + CW * CUT_B;
  const pivY0 = Y0 - 230, pivY1 = Y0 + CH - 250;
  const py = lerp(pivY0, pivY1, cutP);
  const px = lerp(topX, botX, (py + 250 - Y0) / CH) ;
  const sx = px + lerp(380, 0, kin) + lerp(0, 420, kout);
  const sy = py + lerp(-380, 0, kin) + lerp(0, -520, kout);
  // vệt cắt: từ đỉnh thẻ tới mũi kéo hiện tại
  const tipY = Math.min(Y0 + CH, Math.max(Y0, py + 280));
  const cutLen = clamp01((tipY - Y0) / CH) * (frame >= 16 ? 1 : 0);
  const cardStyle: React.CSSProperties = {filter: `drop-shadow(0 18px 30px ${alpha(C.NAVY, 0.28)}) drop-shadow(0 2px 3px ${alpha(C.NAVY, 0.25)})`};
  const split = frame >= SPLIT;
  // trước khi tách: thẻ nhún 6 px đúng lúc kéo khép (follow-through ngược)
  const nudge = frame >= 16 && frame < SPLIT ? 4 * Math.sin(((frame - 16) / (SPLIT - 16)) * Math.PI) : 0;
  return (
    <CreamStage dur={dur}>
      <FloorShadow cx={540} y={split ? FLOOR + 6 : Y0 + CH + 40} w={split ? 980 : CW * 1.05} o={split ? 0.26 * clamp01((frame - SPLIT) / 16) : 0.24} />
      {!split ? (
        <div style={{position: 'absolute', left: X0, top: Y0 + lerp(90, 0, enter) + nudge, width: CW, height: CH, opacity: clamp01(enter * 2.5),
          transform: `scale(${lerp(0.92, 1, enter).toFixed(4)}) rotate(${lerp(-4, -1.5, enter).toFixed(2)}deg)`, ...cardStyle}}>
          <CardFront w={CW} sheen={tw(frame, 0, 18)} last4={last4} />
          <svg width={CW} height={CH} style={{position: 'absolute', inset: 0}}>
            <line x1={CW * CUT_T} y1={0} x2={lerp(CW * CUT_T, CW * CUT_B, cutLen)} y2={CH * cutLen} stroke="#FFF6C8" strokeWidth={6} strokeLinecap="round"
              style={{filter: `drop-shadow(0 0 8px ${alpha('#FFF6C8', 0.9)})`}} />
          </svg>
        </div>
      ) : (
        <>
          <Half side="l" frame={frame} cardStyle={cardStyle} last4={last4} />
          <Half side="r" frame={frame} cardStyle={cardStyle} last4={last4} />
        </>
      )}
      {frame >= 2 && kout < 1 ? (
        <div style={{position: 'absolute', left: sx - 210, top: sy - 260, width: 420, height: 560, transform: `rotate(${lerp(-14, -4, kin).toFixed(2)}deg)`, transformOrigin: '210px 260px',
          opacity: clamp01(kin * 3) * (1 - kout * 0.6)}}>
          <Scissors theta={theta} />
        </div>
      ) : null}
    </CreamStage>
  );
};
