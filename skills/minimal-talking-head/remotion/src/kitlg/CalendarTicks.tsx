// kitlg/CalendarTicks.tsx — scene type "calendar-ticks": desk calendar 12 cells (3 × 4), each cell gets a gold stamp that pops
// (spring d11 s230) + navy ✓ drawn with stroke-dashoffset, staggered `step` frames. Header counter n/12.
// Extracted 1:1 from thu2lg_v3/v3/Lich.tsx (scene 03). Use for "every month / every time / streak" beats.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CreamStage, FloorShadow, Sheen} from './Stage';
import {alpha, C, clamp01, FONT_F, lerp, shadow3, sp, tw} from './theme';

const CW = 920, CH = 1080;
const X0 = (1080 - CW) / 2, Y0 = 150;
const HEAD = 190;
const COLS = 3, ROWS = 4, PAD = 34, GAP = 18;
const cellW = (CW - 2 * PAD - (COLS - 1) * GAP) / COLS;
const cellH = (CH - HEAD - PAD - 26 - (ROWS - 1) * GAP) / ROWS;

const Tick: React.FC<{frame: number; at: number; size: number}> = ({frame, at, size}) => {
  const stamp = sp(frame, at, 11, 230);
  const draw = tw(frame, at + 2, at + 8);
  const L = 120; // độ dài đường ✓ (đơn vị viewBox)
  return (
    <div style={{position: 'absolute', width: size, height: size, transform: `scale(${stamp.toFixed(4)}) rotate(${lerp(-18, -6, clamp01(stamp))}deg)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #F7D27A 0%, ${C.GOLD_A} 55%, ${C.GOLD_D} 100%)`,
        boxShadow: `0 3px 8px ${alpha(C.GOLD_D, 0.45)}, inset 0 -3px 6px ${alpha('#7A4422', 0.25)}`}} />
      <svg width={size} height={size} viewBox="0 0 100 100" style={{position: 'absolute', inset: 0}}>
        <path d="M 24 52 L 43 70 L 78 31" fill="none" stroke={C.NAVY} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray={L} strokeDashoffset={L * (1 - draw)} />
      </svg>
    </div>
  );
};

export type CalendarTicksProps = {
  dur: number;
  /** big header line on navy band, e.g. "12 tháng" */
  title: string;
  /** small header line, e.g. "trả đúng hạn" */
  subtitle: string;
  /** exactly 12 cell labels (grid is fixed 3 × 4); default "Tháng 1" … "Tháng 12" */
  cells?: string[];
  /** frame (relative to scene start) of the first tick; default 8 */
  t0?: number;
  /** frames between ticks; default 3 (= 100 ms) */
  step?: number;
};

export const CalendarTicks: React.FC<CalendarTicksProps> = ({dur, title, subtitle, cells, t0 = 8, step = 3}) => {
  const frame = useCurrentFrame();
  const T0 = t0, STEP = step;
  const labels = cells && cells.length === 12 ? cells : Array.from({length: 12}, (_, i) => `Tháng ${i + 1}`);
  // anticipation: lún 6 px ở khung 0–2 rồi bật lên vị trí (lò xo d14 s170)
  const enter = sp(frame, 2, 14, 170);
  const dip = frame < 3 ? (frame / 3) * 6 : 0;
  const dy = lerp(140, 0, enter) + dip;
  const rx = lerp(12, 3, enter);
  const rz = lerp(-3, -1.2, enter);
  const sheen = tw(frame, 14, 44);
  return (
    <CreamStage dur={dur}>
      <FloorShadow cx={540} y={Y0 + CH + 14} w={CW * 1.02} o={0.3 * clamp01(enter)} />
      <div style={{position: 'absolute', left: X0, top: Y0, width: CW, height: CH, perspective: 1600}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${dy.toFixed(2)}px) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`,
          transformOrigin: '50% 100%', opacity: clamp01(enter * 3)}}>
          {/* giấy lịch */}
          <div style={{position: 'absolute', inset: 0, borderRadius: 28, background: C.PAPER, boxShadow: shadow3(1), overflow: 'hidden'}}>
            {/* đầu lịch navy */}
            <div style={{position: 'absolute', left: 0, top: 0, width: CW, height: HEAD, background: `linear-gradient(180deg, #2E3956 0%, ${C.NAVY} 100%)`}}>
              <div style={{position: 'absolute', left: 52, top: 62, fontFamily: FONT_F, fontWeight: 800, fontSize: 64, color: '#F6EFE4', letterSpacing: '-0.02em'}}>{title}</div>
              <div style={{position: 'absolute', left: 56, top: 138, fontFamily: FONT_F, fontWeight: 500, fontSize: 30, color: alpha('#F6EFE4', 0.62)}}>{subtitle}</div>
              <div style={{position: 'absolute', right: 52, top: 70, fontFamily: FONT_F, fontWeight: 700, fontSize: 30, color: C.GOLD_A, letterSpacing: '0.06em'}}>
                {Math.min(12, Math.max(0, Math.floor((frame - T0 - 2) / STEP) + 1))}/12
              </div>
            </div>
            {/* lưới 12 tháng */}
            {Array.from({length: 12}).map((_, i) => {
              const c = i % COLS, r = Math.floor(i / COLS);
              const x = PAD + c * (cellW + GAP), y = HEAD + 26 + r * (cellH + GAP);
              const at = T0 + i * STEP;
              const done = clamp01((frame - at) / 4);
              return (
                <div key={i} style={{position: 'absolute', left: x, top: y, width: cellW, height: cellH, borderRadius: 18,
                  background: `linear-gradient(180deg, ${alpha('#F3EADC', 1)} 0%, ${alpha('#EFE4D2', 1)} 100%)`,
                  boxShadow: `inset 0 0 0 2px ${alpha(C.NAVY, 0.06 + 0.06 * done)}`}}>
                  <div style={{position: 'absolute', left: 22, top: 16, fontFamily: FONT_F, fontWeight: 700, fontSize: 28, color: alpha(C.NAVY, 0.78), letterSpacing: '0.02em'}}>
                    {labels[i]}
                  </div>
                  {/* ngày giả lập: 4 × 7 chấm */}
                  <div style={{position: 'absolute', left: 22, top: 66, display: 'grid', gridTemplateColumns: 'repeat(6, 12px)', gap: '9px 10px', opacity: 0.32}}>
                    {Array.from({length: 18}).map((__, k) => (
                      <div key={k} style={{width: 8, height: 8, borderRadius: 4, background: C.NAVY}} />
                    ))}
                  </div>
                  <div style={{position: 'absolute', right: 18, bottom: 16}}>
                    <div style={{position: 'relative', width: 88, height: 88}}>
                      <Tick frame={frame} at={at} size={88} />
                    </div>
                  </div>
                </div>
              );
            })}
            {/* vệt sáng quét */}
            <Sheen p={sheen} from={-500} to={CW + 200} width={260} height={CH + 400} top={-200} deg={18} strength={0.28} />
          </div>
          {/* vòng gáy lịch */}
          {Array.from({length: 9}).map((_, k) => (
            <div key={k} style={{position: 'absolute', left: 90 + k * 92, top: -26, width: 22, height: 60, borderRadius: 11,
              background: 'linear-gradient(90deg, #8C8C94, #E7E7EC 45%, #7E7E86)', boxShadow: `0 3px 4px ${alpha(C.NAVY, 0.3)}`}} />
          ))}
        </div>
      </div>
    </CreamStage>
  );
};
