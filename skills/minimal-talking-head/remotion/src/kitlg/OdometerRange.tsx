// kitlg/OdometerRange.tsx — scene type "odometer-range": giant "lo–hi %" spanning the frame width, digits roll like a mechanical
// odometer following the REAL count (0 → lo on word lo, lo → hi on word hi), gold underline, bottom label rises, faint curve chart.
// Extracted 1:1 from thu2lg_v3/v3/Pct.tsx (scene 15, v3b). Fixed layout: 2+2 digits, 190 px, block 820 px (safe margin ≥ 60 px incl. push).
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {CreamStage, Txt} from './Stage';
import {alpha, C, clamp01, FONT_F, lerp, OUT_EXPO, sp, tw} from './theme';

// v3b (anh Long 04/12): cả cụm nằm gọn lề an toàn ≥ 60 px kể cả khi máy quay đẩy 1,05 → bề rộng cụm 820 px (x 130–950 → 107–973 sau đẩy)
const F = 190;
const DW = Math.round(F * 0.68), DASH = Math.round(F * 0.55), GAP = 18, PCT = Math.round(F * 0.95);
const H = Math.round(F * 1.1);
const W20 = 2 * DW;
const WALL = 4 * DW + DASH + GAP + PCT;
const TOP = 330;

/** Cột chữ số kiểu đồng hồ cơ: `pos` liên tục (0..10), dải 0–9,0. Chỉ quay khi số ĐẾM thật đi qua → khung nào cũng đọc ra số đang đếm
 *  (13, 17, 20–24…), không còn "00" hay chữ số vô nghĩa. Nhoè theo tốc độ cột. */
const Digit: React.FC<{pos: number; vel: number; color?: string; opacity?: number}> = ({pos, vel, color = C.NAVY as string, opacity = 1}) => (
  <div style={{position: 'relative', width: DW, height: H, overflow: 'hidden', opacity}}>
    <div style={{position: 'absolute', left: 0, top: -pos * H, width: DW, filter: vel > 0.25 ? `blur(${Math.min(5, vel * 4).toFixed(1)}px)` : undefined}}>
      {Array.from({length: 11}).map((_, i) => (
        <div key={i} style={{height: H, lineHeight: `${H}px`, textAlign: 'center', fontFamily: FONT_F, fontWeight: 800, fontSize: F, color}}>{i % 10}</div>
      ))}
    </div>
  </div>
);
/** Số đếm v → vị trí 2 cột (hàng chục chỉ quay khi hàng đơn vị đi qua 9 → 10). */
const cols = (v: number) => {
  const u = v % 10;
  return {tens: Math.floor(v / 10) + Math.max(0, u - 9), units: u};
};
const Odo: React.FC<{v: number; vPrev: number; hideLeadZero?: boolean}> = ({v, vPrev, hideLeadZero}) => {
  const c = cols(v), p = cols(vPrev);
  return (
    <>
      <Digit pos={c.tens} vel={Math.abs(c.tens - p.tens)} opacity={hideLeadZero ? clamp01(c.tens) : 1} />
      <Digit pos={c.units} vel={Math.abs(v - vPrev)} />
    </>
  );
};

export type OdometerRangeProps = {
  dur: number;
  /** first number (counts 0 → lo), integer 10–99 */
  lo: number;
  /** second number (counts lo → hi), integer 10–99, > lo */
  hi: number;
  /** symbol after the range, gold, default "%" (1 glyph) */
  suffix?: string;
  /** small label above the numbers, e.g. "lãi thẻ" */
  topLabel: string;
  /** label that rises under the underline, e.g. "một năm" */
  bottomLabel: string;
  /** draw the faint rising curve chart in the lower half (default true) */
  curve?: boolean;
  /** beats (frames relative to scene start) — put each 4 frames BEFORE the spoken word, label exactly on its word */
  beats: {lo: number; hi: number; label: number};
};

export const OdometerRange: React.FC<OdometerRangeProps> = ({dur, lo, hi, suffix = '%', topLabel, bottomLabel, curve: showCurve = true, beats}) => {
  const frame = useCurrentFrame();
  const t20 = beats.lo;
  const t30 = beats.hi;
  const tMot = beats.label;
  // cụm số: "20" đứng giữa → trượt trái khi "–30 %" vào (inOutCubic 400 ms)
  const slide = tw(frame, t30 - 10, t30 + 2, Easing.inOut(Easing.cubic)); // v3b: trượt xong trước khi "–30" lăn → cụm không chạm lề phải
  const x0 = lerp((1080 - W20) / 2, (1080 - WALL) / 2, slide);
  const in20 = tw(frame, t20 - 9, t20 - 5);
  // đếm 0 → 20 cán đích ở lời "20"; 20 → 30 cán đích ở lời "30" (outCubic)
  const v1 = (f: number) => lo * tw(f, t20 - 8, t20 + 5, Easing.out(Easing.cubic));
  const v2 = (f: number) => lo + (hi - lo) * tw(f, t30 - 3, t30 + 6, Easing.out(Easing.cubic));
  const in30 = tw(frame, t30 - 3, t30 + 5, OUT_EXPO);
  const pctPop = sp(frame, t30 + 8, 11, 220);
  const ul = tw(frame, t30 + 14, t30 + 26, OUT_EXPO);
  const mot = tw(frame, tMot - 2, tMot + 13, OUT_EXPO);
  // đường cong lãi: vẽ dần cả cảnh
  const curve = tw(frame, 0, dur - 10, Easing.inOut(Easing.sin));
  const L = 1100;
  return (
    <CreamStage dur={dur}>
      {/* nền: lưới mờ + đường cong lãi tăng */}
      {showCurve ? <svg width={1080} height={1300} viewBox="0 0 1080 1300" style={{position: 'absolute', left: 0, top: 0}}>{/* biểu đồ nhỏ dưới cụm số: y 820–1240 */}
        <defs>
          <linearGradient id="v3pctfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.GOLD_A} stopOpacity={0.22} />
            <stop offset="1" stopColor={C.GOLD_A} stopOpacity={0} />
          </linearGradient>
          <clipPath id="v3pctclip">
            <rect x={0} y={0} width={80 + 920 * curve} height={1300} />
          </clipPath>
        </defs>
        {[860, 980, 1100, 1220].map((y) => (
          <line key={y} x1={80} x2={1000} y1={y} y2={y} stroke={alpha(C.NAVY, 0.07)} strokeWidth={2} />
        ))}
        <g clipPath="url(#v3pctclip)">
          <path d="M 100 1220 C 460 1210, 760 1130, 980 830 L 980 1220 Z" fill="url(#v3pctfill)" />
        </g>
        <path d="M 100 1220 C 460 1210, 760 1130, 980 830" fill="none" stroke={alpha(C.GOLD_D, 0.8)} strokeWidth={8} strokeLinecap="round"
          strokeDasharray={L} strokeDashoffset={L * (1 - curve)} />
      </svg> : null}
      {/* cụm số */}
      <div style={{position: 'absolute', left: x0, top: TOP, height: H, display: 'flex', alignItems: 'center',
        filter: `drop-shadow(0 10px 22px ${alpha(C.NAVY, 0.16)})`}}>
        <div style={{display: 'flex', opacity: in20, transform: `translateY(${lerp(24, 0, in20).toFixed(2)}px)`}}>
          <Odo v={v1(frame)} vPrev={v1(frame - 1)} hideLeadZero />
        </div>
        {frame >= t30 - 2 ? (
          <div style={{display: 'flex', alignItems: 'center', opacity: in30, transform: `translateX(${lerp(70, 0, in30).toFixed(2)}px)`}}>
            <div style={{width: DASH, textAlign: 'center', fontFamily: FONT_F, fontWeight: 700, fontSize: F, lineHeight: `${H}px`, color: alpha(C.NAVY, 0.55)}}>–</div>
            <Odo v={v2(frame)} vPrev={v2(frame - 1)} />
            <div style={{width: GAP}} />
            <div style={{width: PCT, textAlign: 'center', fontFamily: FONT_F, fontWeight: 800, fontSize: F, lineHeight: `${H}px`, color: C.GOLD_D,
              transform: `scale(${pctPop.toFixed(4)})`, transformOrigin: '30% 70%'}}>{suffix}</div>
          </div>
        ) : null}
      </div>
      {/* gạch chân */}
      <div style={{position: 'absolute', left: (1080 - WALL) / 2 + 8, top: TOP + H + 10, width: (WALL - 16) * ul, height: 16, borderRadius: 8,
        background: `linear-gradient(90deg, ${C.GOLD_A}, ${C.GOLD_D})`, boxShadow: `0 4px 10px ${alpha(C.GOLD_D, 0.3)}`}} />
      {/* "một năm" */}
      <div style={{position: 'absolute', left: 0, width: 1080, top: TOP + H + 62, opacity: mot, transform: `translateY(${lerp(34, 0, mot).toFixed(2)}px)`, textAlign: 'center'}}>
        <Txt id="kit-odo-bottom" text={bottomLabel} size={76} weight={600} align="center" />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: TOP - 120, opacity: clamp01(in20), textAlign: 'center'}}>
        <Txt id="kit-odo-top" text={topLabel} size={44} dim={0.6} align="center" style={{letterSpacing: '0.02em'}} />
      </div>
    </CreamStage>
  );
};
