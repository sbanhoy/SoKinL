// gu-kit · BRoll.tsx — lớp chữ / nhãn trên B-roll.
// BRollText = BR1 (mục 3.3): clip tràn khung + chuyển sắc đáy ACCENT_DARK 45–55 %, chữ NHỎ để hình nói,
//   CỨNG: lớp chữ KHÔNG reset khi đổi clip trong cùng một cụm (khối giữ nguyên vị trí qua điểm cắt, chỉ mọc thêm từ).
// BRollLabel = BR2 (mục 3.4): nhãn viên thuốc + mũi tên / đường dẫn mảnh 2 px.
import React from 'react';
import {AbsoluteFill, Series, useCurrentFrame} from 'remotion';
import {BottomGradient} from './Footage';
import {SpeechBlock} from './SpeechBlock';
import {GuText, GuWord} from './Text';
import {alpha, EASE, FONT, fr, MS, POS, ramp, TYPE, useLook, W} from './tokens';

export type BRollTextProps = {
  id: string;
  /** Các clip của MỘT cụm (2–5 clip, ≤ 6 s; mỗi clip 0,9–2,0 s). Điểm cắt là cắt cứng (T01). */
  clips: {node: React.ReactNode; frames: number}[];
  lead?: GuWord[][]; // mốc ms tính từ đầu CỤM, không phải đầu từng clip (S04: câu là đơn vị của chữ)
  accent?: GuWord[][];
  centerY?: number; // Y 37–66 %, mặc định 54 %
  gradient?: boolean;
};
export const BRollText: React.FC<BRollTextProps> = ({id, clips, lead, accent, centerY = POS.speechY, gradient = true}) => (
  <AbsoluteFill>
    <Series>
      {clips.map((c, i) => (
        <Series.Sequence key={i} durationInFrames={c.frames}>
          {c.node}
        </Series.Sequence>
      ))}
    </Series>
    {gradient ? <BottomGradient kind="broll" /> : null}
    {/* lớp chữ nằm NGOÀI Series nên bắc qua mọi điểm cắt */}
    <SpeechBlock id={id} lead={lead} accent={accent} variant="broll" centerY={centerY} chinY={0} />
  </AbsoluteFill>
);

export type BRollLabelItem = {
  text: string;
  x: number; // mép trái (anchor 'left') hoặc mép phải (anchor 'right') của viên thuốc, px
  y: number; // tâm Y, px
  anchor?: 'left' | 'right';
  atMs?: number; // đúng lúc nói ý đó (S02)
  target?: {x: number; y: number}; // có thì vẽ mũi tên cong tới điểm này
};
const PILL_H = 74;

/** Nhãn viên thuốc. Nền quét trái → phải 300 ms outCubic, chữ vào sau ~100 ms (M03); cả viên dịch 24 px + nhoè 400 ms outExpo. */
export const Pill: React.FC<{id: string; item: BRollLabelItem; tone?: 'dark' | 'bright'}> = ({id, item, tone = 'dark'}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const t0 = Math.round(fr(item.atMs ?? 0));
  const sweep = ramp(frame, t0, MS.sweep);
  const move = ramp(frame, t0, 400, EASE.outExpo);
  const right = item.anchor === 'right';
  // QUYẾT ĐỊNH CỦA FABLE: mặc định viên thuốc nền ACCENT_DARK + chữ WARM_WHITE (tương phản ~9:1 với bảng màu A).
  // Nền ACCENT_BRIGHT + chữ trắng chỉ đạt ~3:1 (< 4,5:1 của Q24) nên kiểu 'bright' dùng chữ WARM_BLACK.
  // Viên thuốc chỉ dịch 24 px trong khung (không trượt từ ngoài mép như P09-A11) theo tiêu chí "không trượt từ ngoài khung".
  const bg = tone === 'dark' ? look.ACCENT_DARK : look.ACCENT_BRIGHT;
  const fg = tone === 'dark' ? look.WARM_WHITE : look.WARM_BLACK;
  return (
    <div
      style={{
        position: 'absolute', top: item.y - PILL_H / 2, ...(right ? {right: W - item.x} : {left: item.x}),
        height: PILL_H, transform: `translateX(${(right ? 1 : -1) * 24 * (1 - move)}px)`, filter: move < 0.98 ? `blur(${8 * (1 - move)}px)` : undefined,
      }}
    >
      <div style={{position: 'absolute', inset: 0, borderRadius: PILL_H / 2, background: bg, clipPath: `inset(0 ${(1 - sweep) * 100}% 0 0 round ${PILL_H / 2}px)`, boxShadow: `0 10px 30px ${alpha(look.WARM_BLACK, 0.35)}`}} />
      <div style={{position: 'relative', height: PILL_H, padding: '0 30px', display: 'flex', alignItems: 'center'}}>
        <GuText id={id} role="label" size={TYPE.label} font="body" weight={FONT.strongWeight} color={fg} tracking="-0.01em" text={item.text} inFrame={t0 + Math.round(fr(MS.bgBeforeText))} shadow={false} />
      </div>
    </div>
  );
};

/** Mũi tên cong mảnh 2 px WARM_WHITE, vẽ 200 ms đúng lúc nói từ khoá (P09-A02). Lỗi: mũi tên dày > 3 px. */
export const CurvedArrow: React.FC<{from: {x: number; y: number}; to: {x: number; y: number}; startFrame?: number; bend?: number}> = ({from, to, startFrame = 0, bend = 0.28}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const p = ramp(frame, startFrame, MS.strokeShort);
  const dx = to.x - from.x, dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const cx = (from.x + to.x) / 2 - (dy / len) * len * bend;
  const cy = (from.y + to.y) / 2 + (dx / len) * len * bend;
  const ang = Math.atan2(to.y - cy, to.x - cx);
  const head = (a: number) => `${to.x - 22 * Math.cos(ang + a)} ${to.y - 22 * Math.sin(ang + a)}`;
  const headOn = ramp(frame, startFrame + Math.round(fr(MS.strokeShort * 0.8)), 100);
  return (
    <svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0, filter: `drop-shadow(0 2px 8px ${alpha(look.WARM_BLACK, 0.5)})`}}>
      <path d={`M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`} fill="none" stroke={look.WARM_WHITE} strokeWidth={2} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <path d={`M ${head(0.45)} L ${to.x} ${to.y} L ${head(-0.45)}`} fill="none" stroke={look.WARM_WHITE} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" opacity={headOn} />
    </svg>
  );
};

export const BRollLabel: React.FC<{id: string; clip: React.ReactNode; labels: BRollLabelItem[]; tone?: 'dark' | 'bright'; children?: React.ReactNode}> = ({id, clip, labels, tone, children}) => (
  <AbsoluteFill>
    {clip}
    {labels.map((l, i) => {
      if (!l.target) return null;
      const right = l.anchor === 'right';
      // mũi tên xuất phát từ mép dưới viên thuốc, phía gần đích
      const from = {x: l.x + (right ? -60 : 60), y: l.y + PILL_H / 2 + 10};
      return <CurvedArrow key={'a' + i} from={from} to={l.target} startFrame={Math.round(fr((l.atMs ?? 0) + MS.sweep))} bend={right ? -0.22 : 0.22} />;
    })}
    {labels.map((l, i) => (
      <Pill key={i} id={`${id}-pill${i}`} item={l} tone={tone} />
    ))}
    {children}
  </AbsoluteFill>
);
