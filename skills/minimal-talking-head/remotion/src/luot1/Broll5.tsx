// luot1/Broll5.tsx — v5 (26/11/2026, agent H2b, Opus 5.5): 8 cảnh B-roll dòng 03, 05, 14, 17, 17b, 20, 22, 23
// theo work/p3/v5_thiet_ke.md §3 + bảng cảnh work/planning_document.md (v5). Chữ + mốc từ plan.json (không gõ lại).
// v7 (29/11/2026, agent v7): đổi clip dòng 17b → A13_1 (đặt 2 quả tạ, Pexels 8456975) và dòng 22 → A14_1 (dội nước lên đầu sau khi chạy,
// Pexels 8533108); grade + vị trí chữ/đồ hoạ 2 cảnh này tính lại theo clip mới. KHÔNG đổi mốc (vào cảnh, vẽ, chữ). Nguồn: work/p3/SOURCES_v7.md.
// v8 (29/11): s17 thêm khung góc bám người chạy (bỏ gạch chân 0,2 s); ② dò lại từng khung; A09/A13/A14 cắt lại 25 → 30 fps bằng nội suy
// chuyển động (A09_4, A13_2, A14_2; bản cũ giữ); chữ s22 lùi lề 12 px. Toạ độ dò trên file clip phải qua VID (lớp video phóng 1,03).
//
// Mỗi cảnh = 4 lớp:
//  1. Lớp HÌNH (theo máy: đẩy 4–6 % hoặc lia 3 %, tuyến tính cả cảnh): clip + grade bằng CSS (sepia → bão hoà → sáng → tương phản)
//     + phủ ACCENT_DARK "multiply" (ép sáng/ấm) + "screen" (nâng vùng tối thành nâu). Nhoè vào 14 → 0 px 200 ms outCubic
//     (§5, T02) + nhoè ống kính riêng (dòng 03, 14) CHỈ ở lớp này — chữ không nhoè theo.
//  2. Viền tối + chuyển sắc WARM_BLACK cục bộ sau chữ (không theo máy).
//  3. Đồ hoạ chỉ dẫn WARM_WHITE 2,5 px, 1 loại / cảnh, vẽ bằng dash 300–500 ms, bám chủ thể (khung toạ độ của clip,
//     cùng biến đổi máy). Tự khai vào manifest (useGraphicLayer).
//  4. Chữ: dẫn WARM_WHITE Urbanist 400 44 px, nhấn Urbanist 700 ≤ 96 px vàng chuyển sắc GOLD_HI → GOLD_LO (manifest
//     color = GOLD_LO, look.md v5 mục 1). Từng từ: nhoè 8 → 0 px + mờ 0 → 1 trong 150 ms (mốc trong plan.json đã sớm 67 ms).
//     Khối căn trái X 8 % ở vùng trống; khối thay tại chỗ bằng GuBlock (` // `).
// Màu: 4 token qua useLook() + màu phụ L12 đọc từ plan.json look.l12 (không gõ mã màu).
// Grade đo bằng máy trên khung ra (qc/v5_dung/h2b.md): độ sáng TB 33–45 (Rec.709 trên RGB 0–255), R ≥ G ≥ B.
// Ghép vào Main: BROLL_V5[row] nhận {s: PScene} như các cảnh trong Main.tsx; Main KHÔNG bọc thêm nhoè vào cho các cảnh này.
import React from 'react';
import {AbsoluteFill, getInputProps, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {Grain} from '../gu/Footage';
import {BARE_MODE, GuBlock, useGraphicLayer} from '../gu/manifest';
import {StackLine, stackLayout} from '../gu/SpeechBlock';
import {GuText, GuWord} from '../gu/Text';
import {alpha, D4, EASE, FONT, fr, H, LH_ACCENT, LH_LEAD, MS, ramp, TYPE, useLook, W} from '../gu/tokens';
import assets from './assets.json';
import plan from './plan.json';

// ───────────────────────── dữ liệu (kiểu chép từ Main.tsx, không import Main)
type PW = {t: string; f: number; ms?: number};
type PSeg = {role: 'lead' | 'accent'; words: PW[]; w100: number};
type PBlock = {from: number; to: number; lines: {segs: PSeg[]}[]};
export type PScene5 = {
  n: number; row?: string; id: string; code: string; from: number; dur: number; dark: boolean; behind: boolean;
  transitionIn: string; kind: string | null; reason: string; blocks: PBlock[]; spoken: {w: string; f: number}[];
  assets: {id: string; desc: string}[];
};
type L12 = {CREAM: string; CREAM_SHADE: string; GOLD_HI: string; GOLD_LO: string};
const P = plan as unknown as {look: {ACCENT_BRIGHT: string; ACCENT_DARK: string; l12: L12}; m1: {labels: string[]; boxEm600: number}};
const C12 = P.look.l12; // màu phụ L12 (v5): chỉ dùng GOLD_HI, GOLD_LO ở file này
type Slot = {src?: string | null; kind?: string; startFrom?: number; src2?: string | null; startFrom2?: number};
const A = assets as unknown as Record<string, Slot>;

const Y = (p: number) => Math.round(p * H);
const X = (p: number) => Math.round(p * W);
const rel = (s: PScene5, f: number) => f - s.from;
const LEFT = 92; // chữ căn trái ~X 8,5 % (26/11 điều phối: X 8 % = 86 px < lề V01/Q03 90 px; như H1 dùng 92)
const gw = (s: PScene5, ws: PW[]): GuWord[] => ws.map((w) => ({t: w.t, f: rel(s, w.f)}));
const linesOf = (s: PScene5, b: PBlock): StackLine[] => b.lines.map((ln) => ({segs: ln.segs.map((sg) => ({role: sg.role, w100: sg.w100, words: gw(s, sg.words)}))}));
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Tham số thử (chỉ composition Br5-* lúc dò grade): inputProps {h2b: {grade: {<dòng>: {...}}}}. Bản thật không truyền gì.
const TUNE: {grade?: Record<string, Partial<Grade>>} = (() => {
  try {
    return ((getInputProps() as {h2b?: object}).h2b ?? {}) as {grade?: Record<string, Partial<Grade>>};
  } catch {
    return {};
  }
})();

/** Nội suy nhiều mốc [khung, v1, v2, …] → [v1, v2, …] (inOutCubic từng đoạn). */
const kf = (frame: number, keys: number[][], ease: (t: number) => number = EASE.inOutCubic): number[] => {
  const fs = keys.map((k) => k[0]);
  return keys[0].slice(1).map((_, j) => (keys.length === 1 ? keys[0][j + 1] : interpolate(frame, fs, keys.map((k) => k[j + 1]), {...clamp, easing: ease})));
};
/** "bám nhẹ": đi theo chủ thể một phần (k) quanh vị trí lúc vẽ xong. */
const soft = (base: number[], v: number[], k = 0.7) => v.map((x, i) => base[i] + (x - base[i]) * k);

// ───────────────────────── 1. lớp hình: clip + grade + máy
type Grade = {
  sep: number; // sepia 0–1: kéo sắc lạ (đỏ, xanh cửa sổ) về nâu
  sat: number; // bão hoà
  b: number; // độ sáng (đầu cảnh)
  bEnd?: number; // độ sáng cuối cảnh (clip sáng dần: hạ tuyến tính b → bEnd)
  c: number; // tương phản
  mul: number; // phủ ACCENT_DARK multiply (ép sáng + nhuộm nâu) 0–1
  lift: number; // phủ ACCENT_DARK screen (nâng vùng tối) 0–1
  vig: number; // viền tối WARM_BLACK 0–1
};
type Cam = {push?: number; ox?: number; oy?: number; pan?: number; z?: number};
const camStyle = (c: Cam, t: number): React.CSSProperties =>
  c.pan !== undefined
    ? {transform: `translateX(${(c.pan * (0.5 - t) * W).toFixed(2)}px) scale(${c.z ?? 1.04})`, transformOrigin: '50% 50%'}
    : {transform: `scale(${(1 + (c.push ?? 0.05) * t).toFixed(5)})`, transformOrigin: `${(c.ox ?? 0.5) * 100}% ${(c.oy ?? 0.5) * 100}%`};
const BLUR_IN = 14; // §5: nhoè vào 14 → 0 px, 200 ms outCubic (T02)
const BLUR_IN_MS = 200;

const Clip: React.FC<{slot: string; second?: boolean; startFrom?: number; g: Grade; lens?: number}> = ({slot, second, startFrom, g, lens = 0}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const a = A[slot] ?? {};
  const src = (second ? a.src2 : a.src) as string;
  const sf = startFrom ?? ((second ? a.startFrom2 : a.startFrom) as number) ?? 0;
  const bIn = BLUR_IN * (1 - ramp(frame, 0, BLUR_IN_MS));
  const bl = Math.max(bIn, lens);
  return (
    <AbsoluteFill style={{filter: bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : undefined}}>
      <AbsoluteFill style={{isolation: 'isolate', backgroundColor: look.WARM_BLACK}}>
        <OffthreadVideo src={staticFile(src)} startFrom={sf} muted
          style={{width: W, height: H, objectFit: 'cover', transform: 'scale(1.03)', // dư mép cho nhoè (mép mờ nằm ngoài khung)
            filter: `sepia(${g.sep}) saturate(${g.sat}) brightness(${g.b}) contrast(${g.c})`}} />
        {g.mul > 0 ? <AbsoluteFill style={{backgroundColor: look.ACCENT_DARK, mixBlendMode: 'multiply', opacity: g.mul}} /> : null}
        {g.lift > 0 ? <AbsoluteFill style={{backgroundColor: look.ACCENT_DARK, mixBlendMode: 'screen', opacity: g.lift}} /> : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Khung cảnh B-roll: hình theo máy → viền tối + bóng sau chữ → đồ hoạ theo máy → hạt phim → chữ. */
const Stage: React.FC<{s: PScene5; row: string; slot: string; second?: boolean; g: Grade; cam: Cam; lens?: number; shade?: React.ReactNode; gfx?: React.ReactNode; children: React.ReactNode}> = (p) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const t = Math.max(0, Math.min(1, frame / Math.max(1, p.s.dur - 1)));
  const g0 = {...p.g, ...(TUNE.grade?.[p.row] ?? {})};
  const g = {...g0, b: g0.bEnd === undefined ? g0.b : g0.b + (g0.bEnd - g0.b) * t};
  const cam = camStyle(p.cam, t);
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: look.WARM_BLACK}}>
      <AbsoluteFill style={cam}>
        <Clip slot={p.slot} second={p.second} g={g} lens={p.lens} />
      </AbsoluteFill>
      {g.vig > 0 ? (
        <AbsoluteFill style={{background: `radial-gradient(ellipse 78% 62% at 50% 46%, ${alpha(look.WARM_BLACK, 0)} 52%, ${alpha(look.WARM_BLACK, g.vig)} 100%)`}} />
      ) : null}
      {p.shade}
      <AbsoluteFill style={cam}>{p.gfx}</AbsoluteFill>
      <Grain opacity={0.05} id={`gu-grain-${p.s.id}`} />
      {p.children}
    </AbsoluteFill>
  );
};

/** Chuyển sắc WARM_BLACK cục bộ sau chữ (thay hộp nền, F13): từ cạnh `side` vào trong, đậm `a` ở cạnh, mềm 5 điểm dừng. */
const Shade: React.FC<{side: 'top' | 'bottom'; span: number; a: number; edge?: number}> = ({side, span, a, edge = 0}) => {
  const look = useLook();
  const st = [0, 0.25, 0.5, 0.75, 1].map((t) => `${alpha(look.WARM_BLACK, a * (1 - EASE.inOutCubic(t)))} ${Math.round(edge + t * span)}px`).join(', ');
  return <div style={{position: 'absolute', left: 0, width: W, top: 0, height: H, background: `linear-gradient(${side === 'top' ? 'to bottom' : 'to top'}, ${alpha(look.WARM_BLACK, a)} 0px, ${st})`}} />;
};
/** Quầng tối mềm cục bộ (elip) sau một khối chữ. */
const Scrim: React.FC<{cx: number; cy: number; rx: number; ry: number; a: number}> = ({cx, cy, rx, ry, a}) => {
  const look = useLook();
  const st = [0, 0.25, 0.5, 0.75, 1].map((t) => `${alpha(look.WARM_BLACK, a * (1 - EASE.inOutCubic(t)))} ${t * 100}%`).join(', ');
  return <div style={{position: 'absolute', left: cx - rx, top: cy - ry, width: 2 * rx, height: 2 * ry, background: `radial-gradient(closest-side, ${st})`}} />;
};

/** v7: chuyển sắc WARM_BLACK từ mép trái/phải vào trong (hạ vùng nền sáng cạnh chủ thể — cùng ý dimwin của A-roll). */
const SideShade: React.FC<{side: 'left' | 'right'; span: number; a: number}> = ({side, span, a}) => {
  const look = useLook();
  const st = [0, 0.25, 0.5, 0.75, 1].map((t) => `${alpha(look.WARM_BLACK, a * (1 - EASE.inOutCubic(t)))} ${Math.round(t * span)}px`).join(', ');
  return <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, background: `linear-gradient(${side === 'left' ? 'to right' : 'to left'}, ${st})`}} />;
};

// ───────────────────────── 3. đồ hoạ chỉ dẫn (WARM_WHITE 2,5 px, vẽ dash)
const SW = 2.5;
type Box = {x: number; y: number; w: number; h: number};
const Gfx: React.FC<{id: string; kind: string; box: Box; on: boolean; children: React.ReactNode}> = ({id, kind, box, on, children}) => {
  const look = useLook();
  const ref = useGraphicLayer(id, kind);
  return (
    <div ref={ref} style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, opacity: on ? 1 : 0}}>
      <svg width={box.w} height={box.h} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
        style={{display: 'block', overflow: 'visible', filter: `drop-shadow(0 1px 12px ${alpha(look.WARM_BLACK, 0.6)})`}}>
        {children}
      </svg>
    </div>
  );
};
const useStroke = () => {
  const look = useLook();
  return {fill: 'none', stroke: look.WARM_WHITE, strokeWidth: SW, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
};

/** Khung 4 góc (P07/P09 của tác giả, tự dựng): 4 góc chữ L vẽ dash cùng lúc. */
const Corners: React.FC<{id: string; cx: number; cy: number; w: number; h: number; p: number; arm?: number}> = ({id, cx, cy, w, h, p, arm}) => {
  const st = useStroke();
  const a = arm ?? Math.round(Math.min(w, h) * 0.17);
  const [x0, y0, x1, y1] = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
  const d = [
    `M ${x0} ${y0 + a} L ${x0} ${y0} L ${x0 + a} ${y0}`, `M ${x1 - a} ${y0} L ${x1} ${y0} L ${x1} ${y0 + a}`,
    `M ${x1} ${y1 - a} L ${x1} ${y1} L ${x1 - a} ${y1}`, `M ${x0 + a} ${y1} L ${x0} ${y1} L ${x0} ${y1 - a}`,
  ];
  return (
    <Gfx id={id} kind="corners" box={{x: x0 - 4, y: y0 - 4, w: w + 8, h: h + 8}} on={p > 0.001}>
      {d.map((dd, i) => <path key={i} d={dd} {...st} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />)}
    </Gfx>
  );
};
/** Vòng tròn mảnh vẽ dash từ đỉnh, theo chiều kim đồng hồ. */
const Ring: React.FC<{id: string; cx: number; cy: number; r: number; p: number}> = ({id, cx, cy, r, p}) => {
  const st = useStroke();
  return (
    <Gfx id={id} kind="ring" box={{x: cx - r - 4, y: cy - r - 4, w: 2 * r + 8, h: 2 * r + 8}} on={p > 0.001}>
      <circle cx={cx} cy={cy} r={r} transform={`rotate(-90 ${cx} ${cy})`} {...st} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </Gfx>
  );
};
/** v6: vòng sáng mềm (elip WARM_WHITE mờ dần ra ngoài, không nét viền) — thay khung 4 góc ở dòng 05. */
const Halo: React.FC<{id: string; cx: number; cy: number; rx: number; ry: number; p: number}> = ({id, cx, cy, rx, ry, p}) => {
  const look = useLook();
  const u = `halo-${id}`;
  return (
    <Gfx id={id} kind="glow" box={{x: cx - rx, y: cy - ry, w: 2 * rx, h: 2 * ry}} on={p > 0.001}>
      <defs>
        <radialGradient id={u} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={look.WARM_WHITE} stopOpacity={0} />
          <stop offset="0.62" stopColor={look.WARM_WHITE} stopOpacity={0.05 * p} />
          <stop offset="0.82" stopColor={look.WARM_WHITE} stopOpacity={0.24 * p} />
          <stop offset="1" stopColor={look.WARM_WHITE} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${u})`} />
    </Gfx>
  );
};
/** v6: gạch chân mảnh vẽ trái → phải (dòng 17, dưới "learning"). */
const Underline: React.FC<{id: string; x: number; y: number; w: number; p: number}> = ({id, x, y, w, p}) => {
  const st = useStroke();
  return (
    <Gfx id={id} kind="underline" box={{x: x - 6, y: y - 8, w: w + 12, h: 16}} on={p > 0.001}>
      <path d={`M ${x} ${y} L ${x + w} ${y}`} {...st} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </Gfx>
  );
};
/** v6: huy hiệu đếm "1" / "2" (vòng mảnh + số vẽ bằng nét) — dòng 17b "for 2 reasons". p: 0–0,55 vẽ vòng, 0,45–1 vẽ số. */
const NumBadge: React.FC<{id: string; n: 1 | 2; cx: number; cy: number; r: number; p: number; k?: number}> = ({id, n, cx, cy, r, p, k = 1}) => {
  const st = useStroke();
  const pr = Math.min(1, p / 0.55), pn = Math.max(0, (p - 0.45) / 0.55);
  const s = r / 40;
  const d = n === 1
    ? `M ${-9 * s} ${-12 * s} L ${3 * s} ${-23 * s} L ${3 * s} ${22 * s}`
    : `M ${-14 * s} ${-10 * s} Q ${-14 * s} ${-24 * s} 0 ${-24 * s} Q ${14 * s} ${-24 * s} ${14 * s} ${-10 * s} Q ${14 * s} ${2 * s} ${-14 * s} ${22 * s} L ${14 * s} ${22 * s}`;
  return (
    <Gfx id={id} kind="badge" box={{x: cx - r - 6, y: cy - r - 6, w: 2 * r + 12, h: 2 * r + 12}} on={p > 0.001}>
      <g transform={`translate(${cx} ${cy}) scale(${k.toFixed(4)}) translate(${-cx} ${-cy})`}>
        <circle cx={cx} cy={cy} r={r} transform={`rotate(-90 ${cx} ${cy})`} {...st} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pr} />
        <path d={d} transform={`translate(${cx} ${cy})`} {...st} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pn} />
      </g>
    </Gfx>
  );
};
/** Mũi tên cong mảnh (Bezier bậc 2), đầu mũi tên hiện ở 85 % cuối. */
const CurveArrow: React.FC<{id: string; a: number[]; b: number[]; bend: number; p: number}> = ({id, a, b, bend, p}) => {
  const st = useStroke();
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const cx = (a[0] + b[0]) / 2 - dy * bend, cy = (a[1] + b[1]) / 2 + dx * bend;
  const ang = Math.atan2(b[1] - cy, b[0] - cx);
  const hd = (s: number) => `${b[0] - 20 * Math.cos(ang + s)} ${b[1] - 20 * Math.sin(ang + s)}`;
  const xs = [a[0], b[0], cx], ys = [a[1], b[1], cy];
  const box = {x: Math.min(...xs) - 24, y: Math.min(...ys) - 24, w: Math.max(...xs) - Math.min(...xs) + 48, h: Math.max(...ys) - Math.min(...ys) + 48};
  return (
    <Gfx id={id} kind="arrow" box={box} on={p > 0.001}>
      <path d={`M ${a[0]} ${a[1]} Q ${cx} ${cy} ${b[0]} ${b[1]}`} {...st} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <path d={`M ${hd(0.45)} L ${b[0]} ${b[1]} L ${hd(-0.45)}`} {...st} opacity={Math.max(0, (p - 0.85) / 0.15)} />
    </Gfx>
  );
};
/** Vạch dẫn thẳng + chấm tròn ở đầu chủ thể. */
const Lead: React.FC<{id: string; a: number[]; b: number[]; p: number}> = ({id, a, b, p}) => {
  const look = useLook();
  const st = useStroke();
  const box = {x: Math.min(a[0], b[0]) - 10, y: Math.min(a[1], b[1]) - 10, w: Math.abs(b[0] - a[0]) + 20, h: Math.abs(b[1] - a[1]) + 20};
  return (
    <Gfx id={id} kind="line" box={box} on={p > 0.001}>
      <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} {...st} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <circle cx={b[0]} cy={b[1]} r={5} fill={look.WARM_WHITE} opacity={Math.max(0, (p - 0.9) / 0.1)} />
    </Gfx>
  );
};

// ───────────────────────── 4. chữ
const WORD_BLUR = 8; // §4: nhoè 8 → 0 px + mờ 0 → 1 trong 150 ms
const goldFill = (): React.CSSProperties =>
  BARE_MODE
    ? {}
    : {
        backgroundImage: `linear-gradient(180deg, ${C12.GOLD_HI} 22%, ${C12.GOLD_LO} 84%)`,
        WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextFillColor: 'transparent',
        // hộp tô phải phủ cả nét thòng / mép chữ (line-height 1,0 cắt mất nếu không đệm), đệm rồi trừ lại bằng lề âm
        padding: '0.14em 0.08em 0.14em 0.02em', margin: '-0.14em -0.08em -0.14em -0.02em',
      };
/** Một đoạn chữ (dẫn hoặc nhấn) qua GuText (manifest đúng: chữ, từ, mốc, màu, cỡ) nhưng tự vẽ từng từ. */
const Words: React.FC<{id: string; role: string; size: number; words: GuWord[]; gold?: boolean; lh: number; weight?: number; color?: string; tracking?: string}> = (p) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const fade = fr(MS.wordFade);
  const shadow = `drop-shadow(0 2px 18px ${alpha(look.WARM_BLACK, 0.38)})`; // F06 bóng mềm (chữ vàng: tô nền nên bóng phải là filter)
  const parts = p.words.map((w, i) => {
    const f0 = w.f ?? 0;
    const k = frame < f0 ? 0 : interpolate(frame, [f0, f0 + fade], [0, 1], clamp);
    const b = WORD_BLUR * (1 - EASE.outCubic(k));
    const fl = [b > 0.05 ? `blur(${b.toFixed(2)}px)` : '', p.gold && !BARE_MODE ? shadow : ''].filter(Boolean).join(' ');
    return (
      <React.Fragment key={i}>
        <span style={{display: 'inline-block', whiteSpace: 'pre', opacity: k, filter: fl || undefined, ...(p.gold ? goldFill() : {})}}>{w.t}</span>
        {i < p.words.length - 1 ? ' ' : ''}
      </React.Fragment>
    );
  });
  return (
    <GuText id={p.id} role={p.role} size={p.size} font={p.gold ? 'accent' : 'body'} weight={p.weight ?? (p.gold ? FONT.accentWeight : FONT.leadWeightBusy)}
      color={p.gold ? C12.GOLD_LO : p.color} words={p.words} shadow={!p.gold} lineHeight={p.lh} tracking={p.tracking} align="left" render={<>{parts}</>} />
  );
};

/** Khối chữ căn trái X 8 % (hoặc `right`: căn phải, mép phải = W − right) — hình học tầng theo stackLayout của gu-kit
 *  (F10, co nhấn ≤ 864 px). `top` hoặc `bottom` (px). */
export const LeftBlock: React.FC<{id: string; lines: StackLine[]; x?: number; right?: number; top?: number; bottom?: number; accentSize?: number}> = (p) => {
  const S = stackLayout({id: p.id, lines: p.lines, variant: 'broll', accentSize: p.accentSize ?? TYPE.accentBroll, chinY: 0, centerY: H / 2, maxBottom: 1e6});
  const top = p.top ?? (p.bottom ?? H / 2) - S.height;
  let nl = 0, na = 0;
  const side = p.right !== undefined ? {right: p.right} : {left: p.x ?? LEFT};
  return (
    <div style={{position: 'absolute', ...side, top, display: 'flex', flexDirection: 'column', alignItems: p.right !== undefined ? 'flex-end' : 'flex-start'}}>
      {p.lines.map((ln, i) => {
        const l = S.lines[i];
        const mt = i === 0 ? 0 : S.baseY[i] - l.asc - (S.baseY[i - 1] + S.lines[i - 1].dsc);
        return (
          <div key={i} style={{height: l.h, marginTop: mt, display: 'flex', alignItems: 'baseline', columnGap: S.gap}}>
            {ln.segs.map((sg, j) =>
              sg.role === 'accent' ? (
                <Words key={j} id={`${p.id}-accent${na++ || ''}`} role="accent" size={S.accentSize} gold lh={LH_ACCENT} words={sg.words} />
              ) : (
                <Words key={j} id={`${p.id}-lead${nl++ || ''}`} role="lead" size={TYPE.lead} lh={LH_LEAD} words={sg.words} />
              ),
            )}
          </div>
        );
      })}
    </div>
  );
};
/** Hình học khối (để đặt đồ hoạ theo chữ). */
const blockGeom = (lines: StackLine[], accentSize: number = TYPE.accentBroll) =>
  stackLayout({id: 'g', lines, variant: 'broll', accentSize, chinY: 0, centerY: H / 2, maxBottom: 1e6});
const segW = (sg: {role: string; w100?: number}, aSize: number) => ((sg.w100 ?? 0) * (sg.role === 'accent' ? aSize : TYPE.lead)) / 100;
const lineW = (ln: StackLine, aSize: number) => ln.segs.reduce((a, sg) => a + segW(sg, aSize), 0) + Math.max(0, ln.segs.length - 1) * Math.round(0.12 * aSize);

/** Các khối của cảnh, thay tại chỗ (GuBlock). `pos(i)` = vị trí khối i. */
const Blocks: React.FC<{s: PScene5; pos: (i: number) => {top?: number; bottom?: number; x?: number; right?: number}}> = ({s, pos}) => (
  <>
    {s.blocks.map((b, i) => (
      <GuBlock key={i} from={rel(s, b.from)} to={rel(s, b.to)}>
        <LeftBlock id={`k${i + 1}`} lines={linesOf(s, b)} {...pos(i)} />
      </GuBlock>
    ))}
  </>
);

// ───────────────────────── grade từng clip (dò bằng máy, số đo ở qc/v5_dung/h2b.md)
const G: Record<string, Grade> = {
  '03': {sep: 0.3, sat: 0.8, b: 2.0, c: 0.95, mul: 0, lift: 0.1, vig: 0.3},
  '05': {sep: 0.55, sat: 0.6, b: 1.33, bEnd: 1.1, c: 0.95, mul: 0, lift: 0.07, vig: 0.3}, // cuối đoạn tay lớn, sáng dần
  '14': {sep: 0.35, sat: 0.7, b: 0.85, c: 0.95, mul: 0, lift: 0, vig: 0.35},
  '17': {sep: 0.4, sat: 0.75, b: 1.97, c: 0.95, mul: 0, lift: 0.08, vig: 0.3}, // v8: 2.0 → 1.97 (A09_4 + khung góc: khung cuối 45,02 > trần 45)
  '17b': {sep: 0.75, sat: 0.75, b: 0.56, c: 1.3, mul: 0.5, lift: 0, vig: 0.4}, // v7: A13_1 ngoài trời nắng → ép sáng + tăng tương phản (đen sâu như các cảnh khác)
  '20': {sep: 1, sat: 1, b: 0.62, c: 1, mul: 1, lift: 0, vig: 0.35},
  '22': {sep: 0.45, sat: 0.8, b: 0.85, c: 1.5, mul: 0.3, lift: 0, vig: 0.4}, // v7: A14_1 sân chạy nắng; nền sân bên phải hạ thêm bằng SideShade
  '23': {sep: 0.35, sat: 0.85, b: 0.55, c: 1.12, mul: 0, lift: 0, vig: 0.35},
};

// ───────────────────────── 8 cảnh
/** Dòng 03 "it's an / inability to focus": người trước laptop ban đêm, mất nét 4 → 12 px; khung 4 góc "săn" nét quanh laptop / rèm,
 *  trôi, không bắt được (vẽ lúc "inability"). Chữ dưới trái Y 58–70 %. Máy đẩy 5 %. */
export const S03v5: React.FC<{s: PScene5}> = ({s}) => {
  const frame = useCurrentFrame();
  const at = rel(s, s.blocks[0].lines[1].segs[0].words[0].f); // "inability"
  const lens = 4 + 8 * Math.min(1, frame / Math.max(1, s.dur - 1));
  const p = ramp(frame, at, 450);
  // đường trôi (toạ độ clip): quanh laptop + ô rèm sáng; "săn": cỡ khung co giãn ±4 % nhịp 0,6 s, không đứng yên
  const [cx, cy, w, h] = kf(frame, [[0, 0.4, 0.24, 0.44, 0.2], [at + 14, 0.34, 0.29, 0.4, 0.18], [at + 30, 0.47, 0.21, 0.46, 0.21], [s.dur - 1, 0.39, 0.27, 0.42, 0.19]]);
  const hunt = 1 + 0.04 * Math.sin((frame / fr(600)) * 2 * Math.PI);
  return (
    <Stage s={s} row="03" slot="A01" g={G['03']} cam={{push: 0.05, ox: 0.4, oy: 0.3}} lens={lens}
      shade={<Shade side="bottom" edge={H - Y(0.55)} span={300} a={0.45} />}
      gfx={<Corners id="hunt" cx={X(cx)} cy={Y(cy)} w={X(w) * hunt} h={Y(h) * hunt} p={p} />}>
      <Blocks s={s} pos={() => ({top: Y(0.585)})} />
    </Stage>
  );
};

/** Dòng 05 "if they're doing // something they / really like": tay chơi bass (máy cầm tay, tay đàn chạy khắp khung);
 *  khung 4 góc ôm vùng tay đàn trên cần đàn (vẽ lúc "something", bám tay nhẹ) + mũi tên cong từ khối 2 xuống khung (vẽ lúc "really").
 *  LỆCH bản kế hoạch (chữ "dưới trái Y 62–75 %"): đo trên A02_1 (startFrom 0) vùng dưới trái có tay đi qua (điểm sáng p90 tới 165/255)
 *  → chữ lên TRÊN PHẢI (căn phải X 92 %, Y 12–20 %: p90 ≤ 33 suốt cảnh), mũi tên đổi chiều (từ chữ xuống tay). Máy lia 3 % theo tay. */
export const S05v5: React.FC<{s: PScene5}> = ({s}) => {
  const frame = useCurrentFrame();
  const b2 = s.blocks[1];
  const fSome = rel(s, b2.lines[0].segs[0].words[0].f), fReally = rel(s, b2.lines[1].segs[0].words[0].f);
  const pBox = ramp(frame, fSome, 400), pArr = ramp(frame, fReally, MS.sweep);
  // vùng tay đàn trên cần đàn (toạ độ clip, đo trên A02_1 mỗi 0,25 s, làm mượt)
  const keys = [[0, 0.45, 0.62], [22, 0.6, 0.6], [37, 0.52, 0.57], [52, 0.58, 0.51], [74, 0.68, 0.55]];
  const [cx, cy] = soft(kf(fSome + 12, keys), kf(frame, keys), 0.6);
  const BW = X(0.5), BH = Y(0.27);
  const RIGHT = 92; // mép phải 988 px ≤ 990 (lề V01/Q03; X 92 % = 994 px vượt lề)
  const top = Y(0.125);
  const g2 = blockGeom(linesOf(s, b2));
  const aFrom = [X(0.84), top + g2.height + 26];
  const aTo = [X(cx) + BW * 0.12, Y(cy) - BH / 2 - 24];
  return (
    <Stage s={s} row="05" slot="A02" g={G['05']} cam={{pan: 0.03}} shade={<Shade side="top" edge={Y(0.2)} span={260} a={0.35} />}
      gfx={
        <>
          <Halo id="hand" cx={X(cx)} cy={Y(cy)} rx={BW * 0.62} ry={BH * 0.72} p={pBox} />
          <CurveArrow id="arrow" a={aFrom} b={aTo} bend={0.22} p={pArr} />
        </>
      }>
      <Blocks s={s} pos={() => ({top, right: RIGHT})} />
    </Stage>
  );
};

/** Dòng 14 "you need to focus": tay ghi chép dưới đèn; nét rõ đúng lúc "focus" (nhoè 10 → 0); vòng tròn mảnh quanh đầu bút
 *  vẽ lúc "focus", bám đầu bút nhẹ. Chữ trên trái Y 12–22 %. Máy đẩy 4 % về đầu bút. */
export const S14v5: React.FC<{s: PScene5}> = ({s}) => {
  const frame = useCurrentFrame();
  const seg = s.blocks[0].lines[0].segs;
  const fFocus = rel(s, seg[seg.length - 1].words[0].f);
  const lens = 10 * (1 - Math.min(1, frame / Math.max(1, fFocus)));
  const p = ramp(frame, fFocus, 400);
  const keys = [[0, 0.51, 0.66], [23, 0.35, 0.63], [46, 0.58, 0.7]];
  const [cx, cy] = soft(kf(fFocus + 12, keys), kf(frame, keys), 0.6);
  return (
    <Stage s={s} row="14" slot="A06" g={G['14']} cam={{push: 0.04, ox: 0.5, oy: 0.66}} lens={lens}
      shade={<Shade side="top" edge={Y(0.21)} span={300} a={0.6} />}
      gfx={<Ring id="tip" cx={X(cx)} cy={Y(cy)} r={92} p={p} />}>
      <Blocks s={s} pos={() => ({top: Y(0.13)})} />
    </Stage>
  );
};

/** Dòng 17 "exercise makes you / better at learning": người chạy máy quay lưng.
 *  v8 (29/11): gạch chân "learning" của v6 chỉ hiện 0,2 s cuối (61/67 khung không có chỉ dẫn) → đổi thành khung 4 góc ôm thân người chạy
 *  (vai → hông), vẽ lúc nói "exercise" (khung 13) và giữ tới hết cảnh (1,8 s), bám thân nhẹ (k 0,6). Đỉnh khung Y ≈ 520 dưới đầu người
 *  (đầu nằm sát khối chữ, khung không trùm đầu để khỏi chạm chữ). Khung góc giờ ở 2 cảnh (s03, s17) ≤ 2; mỗi cảnh 1 loại đồ hoạ nên bỏ gạch chân.
 *  Chữ trên trái Y 10–22 %. Máy đẩy 4 %, tâm ở mép trên. Clip A09_4 = A09_2 cắt lại 25 → 30 fps bằng nội suy chuyển động (hết lặp khung). */
// tâm thân (vai → hông) [khung cảnh, X, Y] trên A09_2/A09_4 startFrom 10 (soi khung 10, 23, 40, 58, 76), đã đổi sang toạ độ đồ hoạ (VID)
const A09_TORSO: number[][] = [[0, 602, 808], [13, 590, 808], [30, 584, 808], [48, 535, 808], [66, 596, 808]];
export const S17v5: React.FC<{s: PScene5}> = ({s}) => {
  const frame = useCurrentFrame();
  const fEx = rel(s, s.blocks[0].lines[0].segs[0].words[0].f);
  const p = ramp(frame, fEx, 400);
  const [cx, cy] = soft(kf(fEx + 12, A09_TORSO, EASE.linear), kf(frame, A09_TORSO, EASE.linear), 0.6);
  return (
    <Stage s={s} row="17" slot="A09" g={G['17']} cam={{push: 0.04, ox: 0.47, oy: 0}}
      shade={<Shade side="top" edge={Y(0.18)} span={260} a={0.6} />}
      gfx={<Corners id="runner" cx={cx} cy={cy} w={484} h={572} p={p} />}>
      <Blocks s={s} pos={() => ({top: 186})} />
    </Stage>
  );
};

/** Dòng 17b "for 2 reasons" (v7, 29/11): tay đặt quả tạ thứ hai xuống cạnh quả thứ nhất trên thảm (A13_1, Pexels 8456975, lật ngang)
 *  — "hai lý do" thành hai vật đếm được, người chuẩn bị buổi tập có chủ đích, không lộ mặt. Huy hiệu ① trên mặt tạ 1 (vẽ lúc "for"),
 *  ② trên mặt tạ 2 đúng lúc nó chạm thảm (vẽ lúc "two"); huy hiệu dán vào lỗ giữa mặt tạ, đi theo tạ (tạ 2 lăn nhẹ sang trái).
 *  Chữ dẫn dưới trái Y 68 % (dưới tạ, vùng bóng). Máy lia 3 %. Mốc vẽ giữ như v5/v6. Bản v6 (người chèo, A09_3): ~/claude-bridge/bak/v6-src.
 *  v8: clip A13_2 = cùng đoạn A13_1 nhưng 25 → 30 fps bằng nội suy chuyển động (A13_1 lặp 9 khung → giật); đường bám dò lại từng khung. */
// v8 (29/11): tâm lỗ trục giữa mặt tạ [khung cảnh, X, Y], DÒ TỪNG KHUNG bằng máy trên A13_2 (startFrom 22; cau-mac/mth/v8_hole.py: đĩa sáng
// bị vây tối 4 phía, cụm tròn 80–600 px), lấy mỗi 2 khung, đã đổi sang toạ độ đồ hoạ (VID: lớp video phóng 1,03 quanh tâm). v7 thiếu bước đổi này
// + mốc thưa → ② lệch 15–20 px. Tạ 2 chạm thảm khung 13–14 (lúc "two" = khung 12).
const A13_HOLE1: number[][] = [[0, 289, 1034], [2, 288, 1034], [4, 286, 1033], [6, 286, 1032], [8, 284, 1030], [10, 284, 1029], [12, 283, 1027], [14, 282, 1027], [16, 282, 1027], [18, 282, 1026], [20, 282, 1025], [22, 282, 1024], [24, 283, 1022], [26, 283, 1020], [28, 283, 1019], [30, 283, 1017], [32, 282, 1017], [34, 281, 1017], [36, 280, 1016], [38, 279, 1016], [40, 278, 1015], [42, 277, 1015], [44, 276, 1015], [46, 275, 1015], [48, 274, 1015], [50, 273, 1015], [52, 273, 1015], [54, 272, 1015], [56, 271, 1015], [57, 271, 1015]];
const A13_HOLE2: number[][] = [[2, 921, 895], [4, 912, 919], [6, 906, 942], [8, 900, 963], [10, 892, 981], [12, 885, 995], [14, 877, 1002], [16, 869, 999], [18, 861, 996], [20, 850, 991], [22, 841, 991], [24, 835, 992], [26, 829, 989], [28, 826, 987], [30, 823, 986], [32, 821, 985], [34, 819, 985], [36, 819, 985], [38, 817, 984], [40, 816, 984], [42, 816, 984], [44, 815, 984], [46, 814, 984], [48, 813, 983], [50, 812, 983], [52, 812, 983], [54, 811, 983], [56, 810, 983], [57, 810, 983]];
export const S17bv5: React.FC<{s: PScene5}> = ({s}) => {
  const frame = useCurrentFrame();
  const ws = s.blocks[0].lines[0].segs[0].words;
  const f1 = Math.max(rel(s, ws[0].f), Math.round(fr(BLUR_IN_MS))), f2 = rel(s, ws[1].f);
  const p1 = ramp(frame, f1, 450), p2 = ramp(frame, f2, 450);
  const [x1, y1] = kf(frame, A13_HOLE1, EASE.linear);
  const [x2, y2] = kf(frame, A13_HOLE2, EASE.linear);
  const r = 46;
  return (
    <Stage s={s} row="17b" slot="A13" g={G['17b']} cam={{pan: 0.03}}
      shade={<><Shade side="top" edge={0} span={520} a={0.45} /><Shade side="bottom" edge={H - Y(0.65)} span={300} a={0.5} /></>}
      gfx={
        <>
          <NumBadge id="badge1" n={1} cx={x1} cy={y1} r={r} p={p1} />
          <NumBadge id="badge2" n={2} cx={x2} cy={y2} r={r} p={p2} />
        </>
      }>
      <Blocks s={s} pos={() => ({top: Y(0.68)})} />
    </Stage>
  );
};
// Dòng 20: bóng người đấm gió ngược sáng (A12_1, Pexels 7187515). Dò bằng máy trên A12_1.mp4 (track_a12, mỗi 3 khung từ startFrom):
// [khung cảnh, tâm đầu X, tâm đầu Y, mép trái thắt lưng X, thắt lưng Y] (toạ độ clip 1080×1920)
const A12_TRACK: number[][] = [
  [0, 806, 301, 819, 677], [3, 800, 315, 820, 689], [6, 753, 316, 793, 693], [9, 729, 322, 769, 695], [12, 724, 325, 741, 699],
  [15, 691, 312, 695, 689], [18, 674, 315, 692, 688], [21, 651, 321, 683, 696], [24, 660, 331, 700, 703], [27, 675, 328, 700, 704],
  [30, 755, 375, 717, 751], [33, 795, 365, 764, 741], [36, 816, 316, 802, 692], [39, 839, 318, 830, 695], [42, 860, 337, 844, 714],
  [45, 873, 331, 857, 708], [48, 868, 322, 881, 698], [51, 832, 335, 860, 709], [54, 785, 331, 823, 704], [57, 751, 339, 787, 709],
  [60, 711, 359, 707, 730], [63, 654, 373, 669, 741], [66, 623, 408, 569, 783], [69, 623, 451, 518, 823], [72, 644, 421, 568, 795],
  [75, 692, 405, 606, 780], [78, 724, 432, 643, 808], [81, 743, 422, 631, 798], [84, 720, 390, 672, 765], [87, 683, 393, 689, 765],
];
const trackAt = (frame: number) => {
  const sm = (j: number) => A12_TRACK.map((r, i, a) => [r[0], (a[Math.max(0, i - 1)][j] + 2 * r[j] + a[Math.min(a.length - 1, i + 1)][j]) / 4]);
  return [1, 2, 3, 4].map((j) => interpolate(frame, sm(j).map((r) => r[0]), sm(j).map((r) => r[1]), clamp));
};

/** Dòng 20 (BR2) "45–75 / minutes // of hard training": số lăn vàng chuyển sắc là chữ lớn nhất (trên trái Y 14–26 %), "minutes" ngay dưới,
 *  khối 2 hiện thêm ở Y 31–38 %; 2 vạch mảnh nối chữ tới bóng người (vạch 1 lúc "minutes" tới cạnh đầu, vạch 2 lúc "hard" tới thắt lưng).
 *  Máy đẩy 5 %, tâm mép trái (người trôi dần sang phải, xa chữ). */
export const S20v5: React.FC<{s: PScene5}> = ({s}) => {
  const frame = useCurrentFrame();
  const look = useLook();
  const [b1, b2] = s.blocks;
  const num = b1.lines[0].segs[0].words[0]; // "45–75"
  const sp = (w: string) => rel(s, (s.spoken.find((x) => x.w === w) ?? {f: s.from}).f);
  const f45 = rel(s, num.f), f75 = sp('75');
  const minutes = b1.lines[1].segs[0];
  const fMin = rel(s, minutes.words[0].f), fHard = rel(s, b2.lines[0].segs[1].words[0].f);
  const SIZE = D4.bigNumberSolo; // FS2/BR2: số là chữ lớn nhất cảnh (156 > nhấn 96)
  const TOP = Y(0.14);
  // hình học dòng số → "minutes" theo F10 (nhấn → dẫn: nét thòng 0 + 8 px (mép trên F10, 4 px trông dính) + đỉnh mực "minutes")
  const base = TOP + ((LH_ACCENT - (FONT.accent.ascent + FONT.accent.descent)) / 2 + FONT.accent.ascent) * SIZE;
  const mBase = base + 8 + 0.75 * TYPE.lead;
  const mTop = mBase - ((LH_LEAD - (FONT.body.ascent + FONT.body.descent)) / 2 + FONT.body.ascent) * TYPE.lead;
  const b2Top = Y(0.315);
  const L2 = linesOf(s, b2);
  const g2 = blockGeom(L2);
  // vạch nối: bám đầu + thắt lưng bóng người (toạ độ clip, cùng biến đổi máy)
  const [hx, hy, wl, wy] = trackAt(frame);
  const p1 = ramp(frame, fMin, 400), p2 = ramp(frame, fHard, 400);
  const a1 = [LEFT + Math.round(segW(minutes, 96)) + 22, mTop + 0.55 * TYPE.lead * LH_LEAD];
  const e1 = [hx - 96, hy + 18];
  const a2 = [LEFT + Math.round(lineW(L2[0], g2.accentSize)) + 22, b2Top + g2.baseY[0] - 0.3 * g2.accentSize];
  const e2 = [Math.min(wl, hx) - 26, wy];
  const gold = goldFill();
  const chars = Array.from(num.t);
  // sửa 1 (26/11): bỏ lăn số (AI lỏ số 1) — "45", "–", "75" vào như chữ khác: nhoè 8 → 0 px + mờ 0 → 1 trong 150 ms, đúng mốc cũ (45 lúc nói 45, "–75" lúc nói 75)
  const roll = chars.map((c, i) => {
    const at = i < 2 ? f45 : f75;
    const k = ramp(frame, at, MS.wordFade, EASE.linear);
    const b = 8 * (1 - EASE.outCubic(k));
    const common = {display: 'inline-block', height: '1em', verticalAlign: 'top', opacity: frame < at ? 0 : k, filter: b > 0.05 ? `blur(${b.toFixed(2)}px)` : undefined} as React.CSSProperties;
    if (/\d/.test(c)) {
      return <span key={i} style={{...common, width: `${FONT.accent.digitW}em`, textAlign: 'center', ...gold, padding: 0, margin: 0}}>{c}</span>;
    }
    return <span key={i} style={{...common, ...gold, padding: 0, margin: 0}}>{c}</span>;
  });  return (
    <Stage s={s} row="20" slot="A12" g={G['20']} cam={{push: 0.05, ox: 0, oy: 0.3}} shade={<Scrim cx={X(0.3)} cy={Y(0.24)} rx={560} ry={360} a={0.4} />}
      gfx={
        <>
          <Lead id="line1" a={a1} b={e1} p={p1} />
          <Lead id="line2" a={a2} b={e2} p={p2} />
        </>
      }>
      <GuBlock from={rel(s, b1.from)} to={rel(s, b1.to)}>
        <div style={{position: 'absolute', left: LEFT, top: TOP, filter: BARE_MODE ? undefined : `drop-shadow(0 2px 18px ${alpha(look.WARM_BLACK, 0.38)})`}}>
          <GuText id="k1-number" role="number" size={SIZE} font="accent" lineHeight={LH_ACCENT} text={num.t} inFrame={f45} shadow={false} color={C12.GOLD_LO} align="left"
            render={<>{roll}</>} />
        </div>
        <div style={{position: 'absolute', left: LEFT, top: mTop}}>
          <Words id="k1-lead" role="lead" size={TYPE.lead} lh={LH_LEAD} words={gw(s, minutes.words)} />
        </div>
      </GuBlock>
      <GuBlock from={rel(s, b2.from)} to={rel(s, b2.to)}>
        <LeftBlock id="k2" lines={L2} top={b2Top} />
      </GuBlock>
    </Stage>
  );
};

/** Dòng 22 "you'll come out / more alert" (v7, 29/11): chạy xong, người dội bình nước lạnh lên đầu giữa sân chạy (A14_1, Pexels 8533108,
 *  cắt dọc bám đầu) — khoảnh khắc tỉnh lại sau buổi tập; mặt cúi, thấy rõ nhưng không nhìn máy. Vòng mảnh bám chỗ dòng nước chạm đỉnh đầu
 *  (nước lạnh = tỉnh), vẽ ngay sau vào cảnh như v5/v6, nằm trên chân tóc (không vẽ ngang mặt). Chữ TRÊN PHẢI (căn phải mép 988 px, Y 10 %)
 *  trên nền cây/nhà — dưới là mặt, trên-trái là bình. Máy đẩy 4 % về miệng bình. Bản v6 (A10_1): ~/claude-bridge/bak/v6-src. */
// chỗ nước chạm đỉnh đầu [khung cảnh, X, Y] (soi khung 15, 21, 36, 51, 67 của A14_1 — miệng bình + ~(−15, +35) px; v8: đổi sang toạ độ đồ hoạ VID,
// clip A14_2 = cùng đoạn, 25 → 30 fps nội suy chuyển động)
const A14_WATER: number[][] = [[0, 367, 589], [6, 355, 605], [21, 391, 569], [36, 391, 553], [52, 357, 630]];
export const S22v5: React.FC<{s: PScene5}> = ({s}) => {
  const frame = useCurrentFrame();
  const at = Math.round(fr(BLUR_IN_MS));
  const p = ramp(frame, at, 400);
  const [cx, cy] = soft(kf(at + 12, A14_WATER, EASE.linear), kf(frame, A14_WATER, EASE.linear), 0.7);
  return (
    <Stage s={s} row="22" slot="A14" g={G['22']} cam={{push: 0.04, ox: 0.35, oy: 0.3}}
      shade={<><Shade side="top" edge={Y(0.2)} span={300} a={0.6} /><SideShade side="right" span={X(0.45)} a={0.5} /></>}
      gfx={<Ring id="water" cx={cx} cy={cy} r={110} p={p} />}>
      {/* v8: lùi khỏi lề 12 px (mép phải 988 → 976, đỉnh 192 → 204) */}
      <Blocks s={s} pos={() => ({top: Y(0.1) + 12, right: 104})} />
    </Stage>
  );
};

/** Kẹp 3 tầng dòng 23–24 (v5: tâm Y 60 %): dẫn trên-trái → viên M1 đúng ô + cỡ viên dòng 06 → đuôi dưới-phải.
 *  Xuất ra để dòng 24 (Main) dựng ĐÚNG cùng vị trí + cỡ. */
export const SANDWICH5 = (() => {
  const PS = D4.pillText;
  const bw = Math.round((P.m1.boxEm600 + 1.2) * PS); // = m1Box của Main ("cùng ô")
  const ph = Math.round(PS * 1.9);
  const cy = Y(0.6);
  const left = Math.round((W - bw) / 2);
  return {PS, bw, ph, cy, left, gap: 6, leadTop: Math.round(cy - ph / 2 - 6 - TYPE.lead * LH_LEAD), tailTop: Math.round(cy + ph / 2 + 6)};
})();

/** Viên thuốc M1 (ACCENT_DARK đặc, chữ WARM_WHITE 600): nền quét trái → phải 300 ms outCubic, chữ sau nền 100 ms (M03). */
const Pill5: React.FC<{id: string; words: GuWord[]; sweepAt: number}> = ({id, words, sweepAt}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const {PS, bw, ph} = SANDWICH5;
  const sweep = ramp(frame, sweepAt, MS.sweep);
  const ref = useGraphicLayer(`${id}-box`, 'pill');
  const clip = `inset(0 ${((1 - sweep) * 100).toFixed(2)}% 0 0 round ${ph / 2}px)`;
  return (
    <div ref={ref} style={{position: 'relative', display: 'flex', height: ph, width: bw}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: ph / 2, background: look.ACCENT_DARK, clipPath: clip, boxShadow: `0 10px 30px ${alpha(look.WARM_BLACK, 0.35)}`}} />
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', height: ph, width: bw, clipPath: sweep < 1 ? clip : undefined}}>
        <Words id={id} role="accent" size={PS} lh={1.2} weight={FONT.strongWeight} tracking="-0.01em" words={words} />
      </div>
    </div>
  );
};

/** Dòng 23 "because: more / adrenaline / in your body": cận vai đẫm mồ hôi; kẹp 3 tầng căn giữa tâm Y 60 %, viên "adrenaline"
 *  quét vào lúc nói; vạch dẫn từ viên tới vai vẽ ngay sau viên. Máy lia 3 %. */
export const S23v5: React.FC<{s: PScene5}> = ({s}) => {
  const frame = useCurrentFrame();
  const b = s.blocks[0];
  const [lead, acc, tail] = [b.lines[0].segs[0], b.lines[1].segs[0], b.lines[2].segs[0]];
  const {bw, ph, cy, left, leadTop, tailTop} = SANDWICH5;
  const at = rel(s, acc.words[0].f);
  const pLine = ramp(frame, at + Math.round(fr(MS.sweep)), 400);
  const a = [left + bw + 14, cy];
  const e = [X(0.8), Y(0.4)]; // vai sáng (toạ độ clip; lia theo máy)
  return (
    <Stage s={s} row="23" slot="A11" g={G['23']} cam={{pan: -0.03}}
      shade={<Scrim cx={W / 2} cy={cy} rx={560} ry={250} a={0.7} />}
      gfx={<Lead id="lead" a={a} b={e} p={pLine} />}>
      <GuBlock from={rel(s, b.from)} to={rel(s, b.to)}>
        <div style={{position: 'absolute', left, top: leadTop}}>
          <Words id="k1-lead" role="lead" size={TYPE.lead} lh={LH_LEAD} words={gw(s, lead.words)} />
        </div>
        <div style={{position: 'absolute', left, top: cy - ph / 2}}>
          <Pill5 id="k1-accent" sweepAt={at} words={[{t: acc.words[0].t, f: at + Math.round(fr(MS.bgBeforeText))}]} />
        </div>
        <div style={{position: 'absolute', right: W - left - bw, top: tailTop}}>
          <Words id="k1-lead1" role="lead" size={TYPE.lead} lh={LH_LEAD} words={gw(s, tail.words)} />
        </div>
      </GuBlock>
    </Stage>
  );
};

/** Bảng cảnh theo số dòng v5 (plan.json `row`) — Main nối: `BROLL_V5[s.row]`. */
export const BROLL_V5: Record<string, React.FC<{s: PScene5}>> = {
  '03': S03v5, '05': S05v5, '14': S14v5, '17': S17v5, '17b': S17bv5, '20': S20v5, '22': S22v5, '23': S23v5,
};
export const BROLL_V5_ROWS = ['03', '05', '14', '17', '17b', '20', '22', '23']; // thứ tự video (Object.keys xếp khoá số lên trước)
