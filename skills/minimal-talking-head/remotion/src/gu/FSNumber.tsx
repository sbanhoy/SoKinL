// gu-kit · FSNumber.tsx — FS2 (mục 3.10): con số và biểu đồ trên nền tối.
// CỨNG: số trên màn hình phải là số thật có nguồn (Q28). Không có số thật → biểu đồ không trục, không số.
// Chữ, trục, đường: WARM_WHITE + đúng 1 màu nhấn (L09). Mỗi cảnh một động tác chính (M07).
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {DarkStage, Depth, FSTitle} from './DarkStage';
import {GuText, GuWord} from './Text';
import {alpha, drift, EASE, FONT, fr, MS, POS, ramp, SAFE, TYPE, useLook, W} from './tokens';

/** Vạch màu nhấn 4 px: mô-típ lặp của bộ kit (thẻ tên, số lớn, CTA — M09). Vẽ trái → phải 300 ms outCubic. */
export const AccentRule: React.FC<{x: number; y: number; width?: number; startFrame?: number; origin?: 'left' | 'center'}> = ({x, y, width = 120, startFrame = 0, origin = 'left'}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width, height: 4, background: look.ACCENT_BRIGHT,
        transform: `scaleX(${ramp(frame, startFrame, MS.sweep)})`, transformOrigin: origin === 'left' ? '0% 50%' : '50% 50%',
      }}
    />
  );
};

export type CountMode = 'settle' | 'rising';
/** Giá trị bộ đếm theo khung. 'settle' = "cán đích": outCubic 1,2 s rồi đứng đúng số được nói (giữ ≥ 300 ms).
 *  'rising' = "vẫn đang tăng": chạy đều tới lúc cắt, không hãm. Chọn theo NGHĨA câu nói (mục 3.10). */
export const useCount = (to: number, from: number, mode: CountMode, startFrame = 0, decimals = 0) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = mode === 'settle' ? ramp(frame, startFrame, MS.countSettle, EASE.outCubic) : Math.max(0, Math.min(1, (frame - startFrame) / Math.max(1, durationInFrames - 1 - startFrame)));
  const v = from + (to - from) * t;
  return v.toLocaleString('en-US', {minimumFractionDigits: decimals, maximumFractionDigits: decimals});
};

export type FSNumberProps = {
  id: string;
  lead?: GuWord[][];
  accent?: GuWord[][];
  value: number; // số THẬT người nói đã nói
  from?: number;
  mode?: CountMode;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label?: string; // dòng con nhỏ
  startFrame?: number;
  depth?: Depth;
};

/** MỘT số lớn ở tâm + nhãn nhỏ (P05-A11, P03-A14). */
export const FSNumber: React.FC<FSNumberProps> = ({id, lead, accent, value, from = 0, mode = 'settle', decimals = 0, prefix = '', suffix = '', label, startFrame = 0, depth}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const shown = useCount(value, from, mode, startFrame, decimals);
  // QUYẾT ĐỊNH CỦA FABLE: số đứng một mình ở tâm dùng mép trên khoảng F07 (180 px; bảng chốt 136 cho số đi kèm biểu đồ).
  const size = 180;
  const cy = POS.fsObjectY;
  const labelIn = Math.round(startFrame + fr(mode === 'settle' ? MS.countSettle * 0.6 : 300));
  return (
    <DarkStage depth={depth} glowY={cy}>
      <div style={{position: 'absolute', left: 0, width: W, top: cy - size * 0.62, textAlign: 'center', transform: `scale(${drift(frame, durationInFrames)})`}}>
        <GuText id={`${id}-number`} role="number" size={size} font="accent" lineHeight={1} text={`${prefix}${shown}${suffix}`} tabular inFrame={startFrame} shadow={false} />
      </div>
      <AccentRule x={W / 2 - 60} y={cy + size * 0.5} startFrame={labelIn} origin="center" />
      {label ? (
        <div style={{position: 'absolute', left: 0, width: W, top: cy + size * 0.5 + 34, textAlign: 'center'}}>
          <GuText id={`${id}-label`} role="label" size={TYPE.label} font="body" weight={FONT.leadWeightBusy} dim={0.7} text={label} inFrame={labelIn + Math.round(fr(MS.bgBeforeText))} shadow={false} />
        </div>
      ) : null}
      <FSTitle id={`${id}-title`} lead={lead} accent={accent} />
    </DarkStage>
  );
};

export type ChartDatum = {label?: string; value: number; highlight?: boolean};
export type FSChartProps = {
  id: string;
  lead?: GuWord[][];
  accent?: GuWord[][];
  kind: 'bars' | 'line';
  data: ChartDatum[]; // ≤ 8 cột; không có số thật thì bỏ label và big
  big?: {value: number; label?: string; prefix?: string; suffix?: string; mode?: CountMode}; // số lớn căn phải Y 62–68 %
  depth?: Depth;
};

const CH = {left: SAFE.left + 18, right: W - SAFE.right - 18, top: 768, bottom: 1075}; // biểu đồ Y 40–56 %

/** Biểu đồ + số lớn (P06-A23): tiêu đề Y 19–36 %, biểu đồ Y 40–56 %, số lớn căn phải Y 62–68 %, dòng con Y 70–76 %. */
export const FSChart: React.FC<FSChartProps> = ({id, lead, accent, kind, data, big, depth}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const cw = CH.right - CH.left;
  const ch = CH.bottom - CH.top;
  const max = Math.max(...data.map((d) => d.value));
  const n = data.length;
  const axis = ramp(frame, 0, MS.sweep); // M06: trục cũng được VẼ trái → phải
  const bigShown = useCount(big?.value ?? 0, 0, big?.mode ?? 'settle', Math.round(fr(300)));
  const bigIn = Math.round(fr(300));
  const hasLabels = data.some((d) => d.label);
  // điểm của đường
  const pts = data.map((d, i) => [CH.left + (n === 1 ? 0 : (cw * i) / (n - 1)), CH.bottom - (d.value / max) * ch * 0.94] as const);
  const path = pts.reduce((acc, p, i) => {
    if (i === 0) return `M ${p[0]} ${p[1]}`;
    const q = pts[i - 1];
    const mx = (q[0] + p[0]) / 2;
    return `${acc} C ${mx} ${q[1]}, ${mx} ${p[1]}, ${p[0]} ${p[1]}`; // cong mềm, tiếp tuyến ngang
  }, '');
  const draw = ramp(frame, Math.round(fr(MS.bgBeforeText)), MS.strokeLong, EASE.outCubic); // đường vẽ trái → phải 1,0 s outCubic
  const pitch = cw / n;
  return (
    <DarkStage depth={depth} glowY={920}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${drift(frame, durationInFrames, 0.02)})`, transformOrigin: '50% 48%'}}>
        <svg width={W} height={1200} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {/* trục: WARM_WHITE độ rõ 60 % (L09: 50–70 %), nét 2 px; không lưới (lỗi "lưới/trục dày đặc") */}
          <line x1={CH.left} y1={CH.bottom + 1} x2={CH.left + cw * axis} y2={CH.bottom + 1} stroke={alpha(look.WARM_WHITE, 0.6)} strokeWidth={2} />
          {kind === 'bars'
            ? data.map((d, i) => {
                const g = ramp(frame, Math.round(fr(MS.bgBeforeText + i * MS.stagger)), 500, EASE.outCubic); // cột mọc so le 100 ms
                const bh = (d.value / max) * ch * 0.94 * g;
                const bw = Math.min(96, pitch * 0.52);
                const x = CH.left + pitch * i + (pitch - bw) / 2;
                return <rect key={i} x={x} y={CH.bottom - bh} width={bw} height={bh} rx={6} fill={d.highlight ? look.ACCENT_BRIGHT : alpha(look.WARM_WHITE, 0.2)} />;
              })
            : (
              <>
                <path d={path} fill="none" stroke={look.ACCENT_BRIGHT} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
                {data.map((d, i) =>
                  d.highlight ? (
                    <circle key={i} cx={pts[i][0]} cy={pts[i][1]} r={9 * ramp(frame, Math.round(fr(MS.bgBeforeText + MS.strokeLong * (n === 1 ? 0 : i / (n - 1)) * 0.8)), MS.itemIn)} fill={look.WARM_WHITE} />
                  ) : null,
                )}
              </>
            )}
        </svg>
        {hasLabels
          ? data.map((d, i) => {
              if (!d.label) return null;
              const cx = kind === 'bars' ? CH.left + pitch * (i + 0.5) : pts[i][0];
              return (
                <div key={i} style={{position: 'absolute', left: cx - 150, width: 300, top: CH.bottom + 18, textAlign: 'center'}}>
                  <GuText id={`${id}-x${i}`} role="label" size={TYPE.role} font="body" weight={d.highlight ? FONT.strongWeight : FONT.leadWeightBusy} dim={d.highlight ? undefined : 0.6} upper tracking="0.04em" text={d.label} inFrame={Math.round(fr(MS.bgBeforeText + i * MS.stagger + 200))} shadow={false} />
                </div>
              );
            })
          : null}
        {big ? (
          <>
            <div style={{position: 'absolute', right: W - CH.right, top: 1248 - TYPE.bigNumber * 0.6, textAlign: 'right'}}>
              <GuText id={`${id}-big`} role="number" size={TYPE.bigNumber} font="accent" lineHeight={1} text={`${big.prefix ?? ''}${bigShown}${big.suffix ?? ''}`} tabular inFrame={bigIn} align="right" shadow={false} />
            </div>
            {big.label ? (
              <div style={{position: 'absolute', right: W - CH.right, top: 1344, textAlign: 'right'}}>
                <GuText id={`${id}-biglabel`} role="caption" size={TYPE.label} font="body" weight={FONT.leadWeightBusy} dim={0.7} text={big.label} inFrame={bigIn + Math.round(fr(MS.countSettle * 0.6))} align="right" shadow={false} />
              </div>
            ) : null}
          </>
        ) : null}
      </div>
      <FSTitle id={`${id}-title`} lead={lead} accent={accent} />
    </DarkStage>
  );
};
