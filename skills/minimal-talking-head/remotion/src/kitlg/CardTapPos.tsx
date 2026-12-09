// kitlg/CardTapPos.tsx — scene type "card-tap-pos": card (front face) winds up, flies on a Bézier arc, taps the POS reader:
// 1-frame shake, POS dips, 3 gold contactless rings, screen turns green ✓. Extracted 1:1 from thu2lg_v3/v3/QuetThe.tsx (scene 12).
// Use for "the moment you swipe / pay by card" beats.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {CardFront, CARD_RATIO, Contactless} from './CardFront';
import {CreamStage, FloorShadow} from './Stage';
import {alpha, C, clamp01, FONT_F, lerp, shadow3, sp, tw} from './theme';

const CW = 760, CH = CW * CARD_RATIO;
const TX = 400, TY = 650, TW = 470, TH = 620; // máy POS
const READ = {x: TX + TW / 2, y: TY + 110};
const A_END = 7; // wind-up 0–7, then Bézier flight A_END → tap
const P0 = {x: 70, y: 300, r: -26}, PA = {x: 20, y: 250, r: -32}, P1 = {x: 560, y: 560, r: -9};
const CTRL = {x: 520, y: 140};

const bez = (a: number, c: number, b: number, t: number) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * b;

export type CardTapPosProps = {
  dur: number;
  /** amount on the POS screen before the tap, e.g. "30.000.000đ" (≤ 12 chars) */
  amount: string;
  /** small hint under the amount, e.g. "chạm thẻ" */
  hint: string;
  /** frame (relative) the card hits the reader; default 30 (flight needs ≥ 20 frames after wind-up) */
  tap?: number;
  /** masked card number tail, default "4821" */
  last4?: string;
};

export const CardTapPos: React.FC<CardTapPosProps> = ({dur, amount, hint, tap = 30, last4}) => {
  const frame = useCurrentFrame();
  const TAP = Math.max(A_END + 8, tap);
  // pha 1: lấy đà (lùi + nghiêng thêm), outCubic
  const a = tw(frame, 0, A_END);
  // pha 2: bay theo cung Bézier, inOutCubic
  const f = tw(frame, A_END, TAP, Easing.inOut(Easing.cubic));
  let x = lerp(P0.x, PA.x, a), y = lerp(P0.y, PA.y, a), r = lerp(P0.r, PA.r, a);
  if (frame >= A_END) {
    x = bez(PA.x, CTRL.x, P1.x, f);
    y = bez(PA.y, CTRL.y, P1.y, f);
    r = lerp(PA.r, P1.r, f);
  }
  // chạm: ép 10 px + squash rồi lò xo về; rung 1 khung
  const hit = frame >= TAP ? sp(frame, TAP, 12, 260) : 0;
  const press = frame >= TAP ? 10 * (1 - hit) + 10 * Math.max(0, 1 - (frame - TAP) / 2) * 0 : 0;
  const shake = frame === TAP + 1 ? 6 : frame === TAP + 2 ? -3 : 0;
  const sq = frame >= TAP ? 1 - 0.03 * Math.max(0, 1 - (frame - TAP) / 4) : 1;
  const ry = lerp(22, 6, f);
  const rx = lerp(10, 4, f);
  // máy POS nhún 4 px khi chạm (secondary)
  const posDip = frame >= TAP ? 4 * Math.exp(-(frame - TAP) / 3) * Math.cos((frame - TAP) * 0.9) : 0;
  const ok = tw(frame, TAP + 6, TAP + 11, Easing.out(Easing.cubic));
  const okPop = frame >= TAP + 6 ? sp(frame, TAP + 6, 11, 240) : 0;
  const tick = tw(frame, TAP + 9, TAP + 15);
  const sheen = tw(frame, 6, 28);
  // vệt mờ bóng thẻ theo độ cao (xa máy = bóng to, nhạt)
  const lift = 1 - f;

  return (
    <CreamStage dur={dur}>
      <FloorShadow cx={TX + TW / 2} y={TY + TH + 8} w={TW * 1.25} o={0.32} />
      {/* máy POS */}
      <div style={{position: 'absolute', left: TX + shake * 0.3, top: TY + posDip, width: TW, height: TH, borderRadius: 54,
        background: 'linear-gradient(160deg, #3A3F4D 0%, #262A35 55%, #1B1E27 100%)', boxShadow: shadow3(0.8)}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 54, boxShadow: `inset 0 2px 0 ${alpha('#FFFFFF', 0.14)}, inset 0 -6px 14px ${alpha('#000', 0.35)}`}} />
        {/* đầu đọc */}
        <div style={{position: 'absolute', left: 40, right: 40, top: 34, height: 170, borderRadius: 30, background: 'linear-gradient(180deg, #4A5062, #343947)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Contactless size={110} color={alpha('#DCE3F5', 0.55)} />
        </div>
        {/* màn hình */}
        <div style={{position: 'absolute', left: 40, right: 40, top: 230, height: 200, borderRadius: 22, overflow: 'hidden',
          background: '#10141D', boxShadow: `inset 0 0 0 3px ${alpha('#000', 0.5)}`}}>
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${alpha(C.GREEN, 1)}, #23814F)`, opacity: ok}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontFamily: FONT_F, fontWeight: 800, fontSize: 52, color: '#E9EEF8', opacity: 1 - ok,
            letterSpacing: '-0.02em'}}>{amount}</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 118, textAlign: 'center', fontFamily: FONT_F, fontWeight: 500, fontSize: 28, color: alpha('#E9EEF8', 0.55), opacity: 1 - ok}}>
            {hint}
          </div>
          <div style={{position: 'absolute', left: (TW - 80) / 2 - 60, top: 40, width: 120, height: 120, transform: `scale(${okPop.toFixed(4)})`}}>
            <svg width={120} height={120} viewBox="0 0 100 100">
              <circle cx={50} cy={50} r={44} fill={alpha('#FFFFFF', 0.18)} />
              <path d="M 28 52 L 44 67 L 74 35" fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray={110} strokeDashoffset={110 * (1 - tick)} />
            </svg>
          </div>
        </div>
        {/* bàn phím 3 × 3 */}
        {Array.from({length: 9}).map((_, i) => {
          const c = i % 3, rr = Math.floor(i / 3);
          return (
            <div key={i} style={{position: 'absolute', left: 52 + c * 128, top: 452 + rr * 56, width: 110, height: 46, borderRadius: 14,
              background: 'linear-gradient(180deg, #4B5163, #3A3F4E)', boxShadow: `0 3px 0 #15181F, inset 0 1px 0 ${alpha('#FFFFFF', 0.12)}`}} />
          );
        })}
      </div>

      {/* 3 vòng sóng: nằm giữa máy và thẻ */}
      {[0, 4, 8].map((d, i) => {
        const t = tw(frame, TAP + d, TAP + d + 13, Easing.out(Easing.cubic));
        if (frame < TAP + d) return null;
        const R = lerp(220, 560, t);
        return (
          <div key={i} style={{position: 'absolute', left: READ.x - R, top: READ.y - R, width: 2 * R, height: 2 * R, borderRadius: '50%',
            border: `${lerp(10, 3, t).toFixed(1)}px solid ${alpha(C.GOLD_A, 0.85 * (1 - t))}`}} />
        );
      })}

      {/* thẻ */}
      <div style={{position: 'absolute', left: x - CW / 2 + shake, top: y - CH / 2 + press, width: CW, height: CH, perspective: 1400}}>
        <div style={{transform: `rotateZ(${r.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) scaleY(${sq.toFixed(4)})`, transformOrigin: '50% 50%',
          borderRadius: 32, boxShadow: `0 ${8 + 40 * lift}px ${20 + 60 * lift}px ${alpha(C.NAVY, 0.22 + 0.1 * (1 - lift))}, 0 2px 4px ${alpha(C.NAVY, 0.25)}`}}>
          <CardFront w={CW} sheen={sheen} last4={last4} />
        </div>
      </div>
      {/* dải sáng chạm (1 khung) */}
      {frame === TAP || frame === TAP + 1 ? (
        <div style={{position: 'absolute', left: READ.x - 300, top: READ.y - 300, width: 600, height: 600, borderRadius: '50%',
          background: `radial-gradient(circle, ${alpha('#FFF6C8', 0.5)} 0%, ${alpha('#FFF6C8', 0)} 60%)`, opacity: clamp01(1)}} />
      ) : null}
    </CreamStage>
  );
};
