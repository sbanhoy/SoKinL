// luot1/Fs5.tsx — v5 (26/11, agent H1, Opus 5.5): 4 cảnh toàn màn hình NỀN KEM (dòng 07, 12, 19, 25) + thẻ kết (dòng 27).
// Căn cứ: work/p3/v5_thiet_ke.md §1–2, work/planning_document.md v5 (cột Bố cục / Chuyển động), work/p3/brief_v5_dung.md mục H1.
// Màu: 4 token qua useLook() + 4 màu phụ L12 đọc từ plan.json look.l12 (khai MỘT chỗ: hằng L12 bên dưới). Không mã hex rải rác.
// Chữ: mọi chữ qua <GuText> (tự khai manifest); đồ hoạ khai qua useGraphicLayer. Không viền chữ, không bóng cứng.
// Mốc từ: plan.json (đã trừ 67 ms của S01). Thời gian: tokens.MS hoặc số ms của bản kế hoạch (ghi tại chỗ).
// Lớp: <CreamStage> chia 2 lớp — LỚP HÌNH (nền kem + cung + cột + hàng chấm + đĩa + mũi tên) nhoè 14 → 0 px 200 ms lúc vào,
//      LỚP CHỮ (khối chữ, tên dưới đĩa, viên "threshold", nhãn) KHÔNG nhoè theo (thiết kế §5). Hai lớp cùng một phép trôi 2 %.
//      → Main.tsx KHÔNG bọc thêm nhoè vào cảnh cho 5 cảnh này (đã có ở đây).
import React, {createContext, useContext, useId} from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {GuBlock, useGraphicLayer} from '../gu/manifest';
import {StackLine, stackLayout} from '../gu/SpeechBlock';
import {GuText, GuWord} from '../gu/Text';
import {alpha, EASE, FONT, fr, H, LH_ACCENT, LH_LEAD, mix, MS, ramp, TYPE, useLook, W} from '../gu/tokens';
import assets from './assets.json';
import plan from './plan.json';

// ───────────────────────── dữ liệu (kiểu chép từ Main.tsx, không sửa Main.tsx)
type PW = {t: string; f: number; ms: number};
type PSeg = {role: 'lead' | 'accent'; words: PW[]; w100: number};
type PBlock = {from: number; to: number; lines: {segs: PSeg[]}[]};
export type PScene = {
  n: number; id: string; code: string; from: number; dur: number; punch: number | null; dark: boolean; behind: boolean;
  transitionIn: string; kind: string | null; card: {name: string; title: string} | null;
  ghost: {t: string; f: number} | null; assets: {id: string; desc: string}[]; reason: string; blocks: PBlock[];
  spoken: {w: string; f: number}[];
  chin?: number | null;
  orig?: number; part?: number;
};
type L12T = {CREAM: string; CREAM_SHADE: string; GOLD_HI: string; GOLD_LO: string};
const P = plan as unknown as {look: {l12: L12T}; m1: {labels: string[]}};
/** 4 màu phụ L12 (look.md mục v5): chỗ DUY NHẤT có mã màu ngoài 4 token. */
export const L12: L12T = P.look.l12;
const A03 = (assets as unknown as Record<string, Record<string, string | null>>).A03 ?? {};
/** M1: dopamine · norepinephrine · epinephrine — thứ tự trái → phải giữ cả video. */
const NAMES = P.m1.labels;

const Y = (p: number) => Math.round(p * H);
const X = (p: number) => Math.round(p * W);
const rel = (s: PScene, f: number) => f - s.from;
const norm = (t: string) => t.toLowerCase().replace(/[^0-9a-z]/g, '');
/** khung (tính từ đầu cảnh) lúc NÓI từ `w` (plan.spoken, đã trừ 67 ms) */
const said = (s: PScene, w: string) => rel(s, (s.spoken.find((x) => x.w === norm(w)) ?? {f: s.from}).f);
const gw = (s: PScene, ws: PW[]): GuWord[] => ws.map((w) => ({t: w.t, f: rel(s, w.f)}));
const stackLines = (s: PScene, b: PBlock): StackLine[] =>
  b.lines.map((ln) => ({segs: ln.segs.map((sg) => ({role: sg.role, w100: sg.w100, words: gw(s, sg.words)}))}));
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ───────────────────────── hằng của thế giới kem (thiết kế §1–2)
const TINT = [0.45, 0.7, 1]; // sắc đĩa = ACCENT_DARK 45 / 70 / 100 % trên CREAM (nhạt · vừa · đậm)
const COL_A = [0.4, 0.48, 0.55]; // cột: ACCENT_DARK đậm nhất 40–55 % (dải 18–55 %), theo sắc đĩa
const COL_W = 0.5; // bề ngang cột / Ø đĩa
const DISC = X(0.3); // Ø ≥ 30 % W (s07, s12, s19)
const LEAD_DIM = 0.8; // chữ dẫn Urbanist 400, độ rõ ≥ 72 % → ≥ 7:1 trên kem (look.md v5 mục 3)
const LABEL_DIM = 0.88; // tên dưới đĩa WARM_BLACK 400 (nhãn ≥ 4,5:1)
const LABEL_SIZE = 36; // F07 nhãn 30–46
const LABEL_GAP = 10; // mép dưới đĩa → đỉnh tên
const PILL_SIZE = 34, PILL_W = 220, PILL_H = 62; // viên "threshold" (M2): ACCENT_DARK, chữ WARM_WHITE
const FS_TITLE_MIN = 64; // F07 tiêu đề toàn màn hình 64–110
const BLUR_IN_PX = 14, BLUR_IN_MS = 200; // T02 v5: vào nhoè 14 → 0 px 200 ms outCubic, chỉ lớp hình
const DRIFT_PCT = 0.02; // trôi 2 % tới hết cảnh
const BREATH = 0.006, BREATH_MS = 1800; // đĩa thở ±0,6 %
const SH_ANG = (35 * Math.PI) / 180; // bóng dài 35° xuống phải (ánh sáng xiên từ trên trái)
const SHARD_MS = 400; // vỡ hàng chấm ≤ 0,4 s
const DOT = 9, DOT_STEP = 21; // hàng chấm ngưỡng
const XS = [0.22, 0.5, 0.78].map(X); // 3 cột đĩa (s07, s12, s19)
// Mép trái khối chữ: thiết kế "X 8 %" (86 px) < lề V01 90 px (Q03) → 92 px (X 8,5 %); gốc phép trôi 2 % đặt ĐÚNG mép này để chữ không trôi ra ngoài lề.
const TEXT_L = 92;

const breath = (frame: number, i: number) => 1 + BREATH * Math.sin((2 * Math.PI * frame) / fr(BREATH_MS) + i * 2.1);
const pulse = (frame: number, at: number, ms = 300) => (frame < at ? 0 : Math.sin(Math.PI * clamp01((frame - at) / fr(ms))));
/** id SVG duy nhất mỗi lần dựng (manifest hiện mọi cảnh cùng lúc → id trùng sẽ trỏ nhầm bộ lọc/chuyển sắc của cảnh khác) */
const useSvgId = (p: string) => `${p}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

// ───────────────────────── nền kem
/** Chế độ đo (Fs5Test): 0 = cảnh đủ · 1 = chỉ nền + cung (nền để đo diện tích nội dung) · 2 = chỉ nền, không cung. */
export const Fs5BgMode = createContext<number>(0);

/** 2 cung góc trên trái + 1 cung góc dưới phải, nét dày ACCENT_DARK 12–35 %, xoay chậm 4° tới hết cảnh. */
const Arcs: React.FC<{frame: number; dur: number}> = ({frame, dur}) => {
  const look = useLook();
  const u = useSvgId('fs5-arc');
  const rot = 4 * clamp01(frame / Math.max(1, dur - 1));
  // [tâm x, tâm y, bán kính, độ dày, góc đầu, góc cuối (độ, chiều kim đồng hồ từ +x), độ rõ đầu, độ rõ cuối, chiều xoay]
  const arcs: number[][] = [
    [-70, -50, 250, 46, 10, 82, 0.32, 0.14, 1],
    [-70, -50, 322, 26, 22, 70, 0.2, 0.12, 1],
    [W + 90, H + 70, 430, 60, 198, 256, 0.12, 0.3, -1],
  ];
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <filter id={`${u}-soft`} filterUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
          <feGaussianBlur stdDeviation={1.6} />
        </filter>
        {arcs.map(([cx, cy, r, , a0, a1, o0, o1, dir], i) => {
          const t0 = ((a0 + dir * rot) * Math.PI) / 180, t1 = ((a1 + dir * rot) * Math.PI) / 180;
          return (
            <linearGradient key={i} id={`${u}-g${i}`} gradientUnits="userSpaceOnUse"
              x1={cx + r * Math.cos(t0)} y1={cy + r * Math.sin(t0)} x2={cx + r * Math.cos(t1)} y2={cy + r * Math.sin(t1)}>
              <stop offset="0" stopColor={look.ACCENT_DARK} stopOpacity={o0} />
              <stop offset="1" stopColor={look.ACCENT_DARK} stopOpacity={o1} />
            </linearGradient>
          );
        })}
      </defs>
      {arcs.map(([cx, cy, r, sw, a0, a1, , , dir], i) => {
        const t0 = ((a0 + dir * rot) * Math.PI) / 180, t1 = ((a1 + dir * rot) * Math.PI) / 180;
        const d = `M ${cx + r * Math.cos(t0)} ${cy + r * Math.sin(t0)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(t1)} ${cy + r * Math.sin(t1)}`;
        return <path key={i} d={d} fill="none" stroke={`url(#${u}-g${i})`} strokeWidth={sw} strokeLinecap="round" filter={`url(#${u}-soft)`} />;
      })}
    </svg>
  );
};

/** CREAM + quầng WARM_WHITE 60 % ở giữa + mép CREAM_SHADE (+ cung).
 *  tone 'cta' (thẻ kết, gần như không có vật): quầng hẹp hơn, mép CREAM_SHADE rộng hơn để độ sáng TB còn trong 205–228. */
const Backdrop: React.FC<{arcs: boolean; frame: number; dur: number; tone?: 'fs' | 'cta'}> = ({arcs, frame, dur, tone = 'fs'}) => {
  const look = useLook();
  const cta = tone === 'cta';
  const glow = cta ? 'ellipse 56% 30% at 50% 45%' : 'ellipse 70% 46% at 50% 46%';
  const shade = cta
    ? `ellipse 84% 56% at 50% 46%, ${alpha(L12.CREAM_SHADE, 0)} 22%, ${alpha(L12.CREAM_SHADE, 0.92)} 72%, ${L12.CREAM_SHADE} 100%`
    : `ellipse 100% 74% at 50% 48%, ${alpha(L12.CREAM_SHADE, 0)} 46%, ${alpha(L12.CREAM_SHADE, 0.9)} 86%, ${L12.CREAM_SHADE} 100%`;
  return (
    <AbsoluteFill style={{backgroundColor: L12.CREAM}}>
      <AbsoluteFill style={{background: `radial-gradient(${glow}, ${alpha(look.WARM_WHITE, 0.6)} 0%, ${alpha(look.WARM_WHITE, 0.32)} 45%, ${alpha(look.WARM_WHITE, 0)} 100%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(${shade})`}} />
      {arcs ? <Arcs frame={frame} dur={dur} /> : null}
      {/* v6 (26/11): hạt sáng (trung bình ~242/255, alpha 0,06, biên ±1 mức) thay hạt xám 128 alpha 0,03 vốn kéo nền tối ~2,6 mức. sửa 1 (26/11): hạt tĩnh ±1–2 mức (seed cố định, không nhấp nháy) chống vòng bậc màu khi nền tảng nén lại */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
        <filter id="fs5-dither" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={7} />
          <feColorMatrix type="matrix" values="0.6 0 0 0 0.65  0.6 0 0 0 0.65  0.6 0 0 0 0.65  0 0 0 0 0.06" />
        </filter>
        <rect width={W} height={H} filter="url(#fs5-dither)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Sân khấu kem dùng chung: lớp hình (children) nhoè → nét 200 ms lúc vào; lớp chữ (text) không nhoè; cả hai trôi 2 %.
 *  drift 'grow' 100 → 102 % (cảnh toàn màn hình) · 'shrink' 102 → 100 % (thẻ kết). */
export const CreamStage: React.FC<{dur: number; drift?: 'grow' | 'shrink'; origin?: string; tone?: 'fs' | 'cta'; text?: React.ReactNode; children?: React.ReactNode}> = (p) => {
  const {dur, drift = 'grow', text, children} = p;
  const frame = useCurrentFrame();
  const mode = useContext(Fs5BgMode);
  const b = BLUR_IN_PX * (1 - ramp(frame, 0, BLUR_IN_MS));
  const t = clamp01(frame / Math.max(1, dur - 1));
  const z = drift === 'shrink' ? 1 + DRIFT_PCT * (1 - t) : 1 + DRIFT_PCT * t;
  const world: React.CSSProperties = {transform: `scale(${z.toFixed(5)})`, transformOrigin: p.origin ?? `${TEXT_L}px 50%`};
  return (
    <AbsoluteFill style={{backgroundColor: L12.CREAM_SHADE, overflow: 'hidden'}}>
      <AbsoluteFill style={{filter: b > 0.05 ? `blur(${b.toFixed(2)}px)` : undefined}}>
        <Backdrop arcs={mode !== 2} frame={frame} dur={dur} tone={p.tone} />
        {mode ? null : <AbsoluteFill style={world}>{children}</AbsoluteFill>}
      </AbsoluteFill>
      {mode ? null : <AbsoluteFill style={world}>{text}</AbsoluteFill>}
    </AbsoluteFill>
  );
};

// ───────────────────────── vật dùng chung
/** Đĩa chất: bề mặt vải/da bằng mã (feTurbulence sợi dọc + ngang + hạt, nổi khối bằng ánh sáng xiên trên trái),
 *  sáng xiên + viền tối trong + bóng đổ mềm dài 35° xuống phải; phân tử bóng–que thật (A03) nằm trong, rộng 78 % đĩa.
 *  KHÔNG bóng nhựa (không có điểm loá gắt). i = chỉ số M1 (0 dopamine · 1 norepinephrine · 2 epinephrine). */
export const SubstanceDisc: React.FC<{id: string; i: number; x: number; y: number; d: number; on?: number; k?: number; lit?: number}> = (p) => {
  const look = useLook();
  const ref = useGraphicLayer(p.id, 'disc');
  const d = p.d, r = d / 2;
  const on = p.on ?? 1;
  const k = (0.9 + 0.1 * on) * (p.k ?? 1);
  const base = mix(L12.CREAM, look.ACCENT_DARK, TINT[p.i]);
  const u = useSvgId(`fs5-${p.id}`);
  const L = 1.05 * d; // độ dài bóng
  const pad = Math.ceil(L + 0.3 * d);
  const sw = 2 * pad + d, c = pad + r;
  const ex = c + L * Math.cos(SH_ANG), ey = c + L * Math.sin(SH_ANG);
  const mol = A03[NAMES[p.i]];
  const seed = 11 + 7 * p.i;
  const lit = p.lit ?? 0;
  return (
    <div ref={ref} style={{position: 'absolute', left: p.x - r, top: p.y - r, width: d, height: d, opacity: on, transform: `scale(${k.toFixed(5)})`, transformOrigin: '50% 50%',
      filter: lit > 0.01 ? `brightness(${(1 + 0.07 * lit).toFixed(3)})` : undefined}}>
      <svg width={sw} height={sw} style={{position: 'absolute', left: -pad, top: -pad, overflow: 'visible'}}>
        <defs>
          <linearGradient id={`${u}-sg`} gradientUnits="userSpaceOnUse" x1={c} y1={c} x2={ex} y2={ey}>
            <stop offset="0" stopColor={look.WARM_BLACK} stopOpacity={0.17} />
            <stop offset="0.5" stopColor={look.WARM_BLACK} stopOpacity={0.06} />
            <stop offset="1" stopColor={look.WARM_BLACK} stopOpacity={0} />
          </linearGradient>
          <filter id={`${u}-sb`} filterUnits="userSpaceOnUse" x={0} y={0} width={sw} height={sw}>
            <feGaussianBlur stdDeviation={0.06 * d} />
          </filter>
          <filter id={`${u}-cb`} filterUnits="userSpaceOnUse" x={0} y={0} width={sw} height={sw}>
            <feGaussianBlur stdDeviation={0.022 * d} />
          </filter>
        </defs>
        {/* bóng dài mềm 35° xuống phải + bóng tiếp xúc sát đĩa */}
        <line x1={c} y1={c} x2={ex} y2={ey} stroke={`url(#${u}-sg)`} strokeWidth={0.9 * d} strokeLinecap="round" filter={`url(#${u}-sb)`} />
        <circle cx={c + 0.028 * d} cy={c + 0.04 * d} r={r * 0.97} fill={look.WARM_BLACK} fillOpacity={0.24} filter={`url(#${u}-cb)`} />
      </svg>
      <svg width={d} height={d} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <defs>
          <clipPath id={`${u}-c`}>
            <circle cx={r} cy={r} r={r} />
          </clipPath>
          <filter id={`${u}-t`} filterUnits="userSpaceOnUse" x={0} y={0} width={d} height={d} colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.3 0.04" numOctaves={2} seed={seed} result="v" />
            <feTurbulence type="fractalNoise" baseFrequency="0.04 0.3" numOctaves={2} seed={seed + 1} result="h" />
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={seed + 2} result="g" />
            <feComposite in="v" in2="h" operator="arithmetic" k1={0} k2={0.5} k3={0.5} k4={0} result="vh" />
            <feComposite in="vh" in2="g" operator="arithmetic" k1={0} k2={0.72} k3={0.28} k4={0} result="n" />
            <feColorMatrix in="n" type="luminanceToAlpha" result="a" />
            <feDiffuseLighting in="a" surfaceScale={2.6} diffuseConstant={1.22} lightingColor={look.WARM_WHITE} result="lit">
              <feDistantLight azimuth={225} elevation={48} />
            </feDiffuseLighting>
            <feComposite in="lit" in2="SourceGraphic" operator="arithmetic" k1={1.06} k2={0} k3={0} k4={0} result="tex" />
            <feComposite in="tex" in2="SourceGraphic" operator="in" />
          </filter>
          <radialGradient id={`${u}-l`} cx="0.3" cy="0.26" r="0.92">
            <stop offset="0" stopColor={look.WARM_WHITE} stopOpacity={0.24} />
            <stop offset="0.42" stopColor={look.WARM_WHITE} stopOpacity={0} />
            <stop offset="0.7" stopColor={look.WARM_BLACK} stopOpacity={0} />
            <stop offset="1" stopColor={look.WARM_BLACK} stopOpacity={0.24} />
          </radialGradient>
          <radialGradient id={`${u}-rim`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.84" stopColor={look.WARM_BLACK} stopOpacity={0} />
            <stop offset="0.96" stopColor={look.WARM_BLACK} stopOpacity={0.22} />
            <stop offset="1" stopColor={look.WARM_BLACK} stopOpacity={0.4} />
          </radialGradient>
        </defs>
        <g clipPath={`url(#${u}-c)`}>
          <rect x={0} y={0} width={d} height={d} fill={base} filter={`url(#${u}-t)`} />
          <rect x={0} y={0} width={d} height={d} fill={`url(#${u}-l)`} />
          <rect x={0} y={0} width={d} height={d} fill={`url(#${u}-rim)`} />
        </g>
      </svg>
      {mol ? (
        <Img src={staticFile(mol)} style={{position: 'absolute', left: 0.11 * d, top: 0.11 * d, width: 0.78 * d, height: 0.78 * d, objectFit: 'contain',
          filter: `saturate(0.9) drop-shadow(${(0.012 * d).toFixed(1)}px ${(0.02 * d).toFixed(1)}px ${(0.018 * d).toFixed(1)}px ${alpha(look.WARM_BLACK, 0.34)})`}} />
      ) : null}
    </div>
  );
};

/** Cột màu dâng từ đáy dưới một đĩa: ACCENT_DARK đậm nhất COL_A ngay dưới tên đĩa → 18 % → mờ dần về đáy; đỉnh mờ (khuất sau đĩa);
 *  mép ngang mềm + nhoè 6 px. top = tâm đĩa; fade0 = px từ đỉnh tới chỗ đậm nhất. */
export const RiseColumn: React.FC<{id: string; i: number; x: number; top: number; w: number; on?: number; fade0?: number}> = (p) => {
  const look = useLook();
  const ref = useGraphicLayer(p.id, 'column');
  const AD = look.ACCENT_DARK, WB = look.WARM_BLACK;
  const top = Math.min(H, p.top);
  const f0 = Math.round(p.fade0 ?? 0);
  const g = `linear-gradient(to bottom, ${alpha(AD, 0)} 0px, ${alpha(AD, COL_A[p.i])} ${f0}px, ${alpha(AD, 0.18)} ${f0 + 200}px, ${alpha(AD, 0.05)} ${f0 + 420}px, ${alpha(AD, 0.03)} ${f0 + 700}px, ${alpha(AD, 0.03)} 100%)`;
  const mask = `linear-gradient(to right, ${alpha(WB, 0)} 0%, ${alpha(WB, 1)} 22%, ${alpha(WB, 1)} 78%, ${alpha(WB, 0)} 100%)`;
  return (
    <div ref={ref} style={{position: 'absolute', left: p.x - p.w / 2, top, width: p.w, height: H + 40 - top, background: g,
      WebkitMaskImage: mask, maskImage: mask, filter: 'blur(6px)', opacity: p.on ?? 1}} />
  );
};

type Brk = {x0: number; x1: number; at: number; seed: string};
/** Vạch ngưỡng M2: hàng chấm tròn WARM_BLACK ngang X 6–94 %. draw = vẽ trái → phải (0–1); gap = khoảng trống cho viên;
 *  breaks = đoạn vỡ: từ khung `at` các chấm trong [x0, x1] biến thành 10–14 mảnh văng ≤ 0,4 s rồi mất (giả ngẫu nhiên theo seed). */
export const DotLine: React.FC<{id: string; y: number; draw?: number; gap?: [number, number]; breaks?: Brk[]}> = (p) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const x0 = X(0.06), x1 = X(0.94);
  const ref = useGraphicLayer(p.id, 'dots');
  const n = Math.floor((x1 - x0) / DOT_STEP) + 1;
  const draw = p.draw ?? 1;
  const dots: React.ReactNode[] = [];
  for (let k = 0; k < n; k++) {
    const x = x0 + k * DOT_STEP;
    if (p.gap && x > p.gap[0] - 8 && x < p.gap[1] + 8) continue;
    if (p.breaks?.some((b) => x >= b.x0 && x <= b.x1 && frame >= b.at)) continue;
    const o = clamp01(draw * (n + 2) - k);
    if (o <= 0) continue;
    dots.push(<circle key={k} cx={x} cy={0} r={(DOT / 2) * (0.55 + 0.45 * o)} fill={look.WARM_BLACK} fillOpacity={0.82 * o} />);
  }
  const life = fr(SHARD_MS);
  const shards: React.ReactNode[] = [];
  (p.breaks ?? []).forEach((b) => {
    if (frame < b.at || frame > b.at + life) return;
    const t = (frame - b.at) / life;
    const m = 10 + Math.floor(random(`${b.seed}-n`) * 5); // 10–14 mảnh
    const mid = (b.x0 + b.x1) / 2;
    for (let j = 0; j < m; j++) {
      const q = (key: string) => random(`${b.seed}-${key}${j}`);
      const sx = b.x0 + q('x') * (b.x1 - b.x0);
      const vx = (q('vx') - 0.5) * 200 + (sx - mid) * 0.9;
      const vy = -(80 + q('vy') * 230) * (q('d') < 0.22 ? -0.45 : 1);
      const e = EASE.outCubic(t);
      const px = sx + vx * e, py = vy * e + 120 * t * t;
      const rot = (q('r') - 0.5) * 520 * t;
      const len = 6 + q('l') * 12, th = 5 + q('t') * 3;
      const op = 0.85 * (1 - EASE.inOutCubic(t));
      shards.push(<rect key={`${b.seed}${j}`} x={-len / 2} y={-th / 2} width={len} height={th} rx={th / 2} fill={look.WARM_BLACK} fillOpacity={op}
        transform={`translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${rot.toFixed(1)})`} />);
    }
  });
  return (
    <>
      <div ref={ref} style={{position: 'absolute', left: x0 - DOT, top: p.y - DOT, width: x1 - x0 + 2 * DOT, height: 2 * DOT}} />
      <svg width={W} height={600} style={{position: 'absolute', left: 0, top: p.y - 300, overflow: 'visible'}}>
        <g transform="translate(0 300)">
          {dots}
          {shards}
        </g>
      </svg>
    </>
  );
};

/** Viên "threshold" (M2): nền ACCENT_DARK, chữ WARM_WHITE; bật 200 ms (phóng 90 → 100 % + mờ → rõ); pulse = "sáng" (phóng nhẹ 8 %). */
const ThresholdPill: React.FC<{cx: number; y: number; on?: number; pulse?: number; inFrame?: number}> = (p) => {
  const look = useLook();
  const ref = useGraphicLayer('threshold-box', 'pill');
  const on = p.on ?? 1;
  const k = (0.9 + 0.1 * on) * (1 + 0.08 * (p.pulse ?? 0));
  return (
    <div ref={ref} style={{position: 'absolute', left: p.cx - PILL_W / 2, top: p.y - PILL_H / 2, width: PILL_W, height: PILL_H, borderRadius: PILL_H / 2,
      background: look.ACCENT_DARK, opacity: on, transform: `scale(${k.toFixed(4)})`, boxShadow: `0 6px 18px ${alpha(look.WARM_BLACK, 0.2)}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <GuText id="threshold" role="label" size={PILL_SIZE} weight={FONT.strongWeight} text="threshold" inFrame={p.inFrame ?? 0} shadow={false} tracking="-0.01em" lineHeight={1.2} />
    </div>
  );
};

/** Tên dưới đĩa (WARM_BLACK 400): `text` tĩnh hoặc `words` theo mốc nói. (x, top) = tâm ngang, mép trên. */
const DiscLabel: React.FC<{id: string; x: number; top: number; text?: string; words?: GuWord[]; inFrame?: number; op?: number; weight?: number}> = (p) => {
  const look = useLook();
  return (
    <div style={{position: 'absolute', left: p.x - 300, width: 600, top: p.top, textAlign: 'center', opacity: p.op ?? 1}}>
      <GuText id={p.id} role="label" size={LABEL_SIZE} weight={p.weight ?? FONT.leadWeightBusy} color={look.WARM_BLACK} dim={LABEL_DIM}
        text={p.text} words={p.words} inFrame={p.inFrame} shadow={false} tracking="-0.01em" lineHeight={1.2} />
    </div>
  );
};

/** Mũi tên mảnh 3 px ACCENT_DARK, vẽ 200 ms (MS.strokeShort), đầu mũi hiện ở 80 % cuối. */
const InkArrow: React.FC<{id: string; x: number; y0: number; y1: number; at: number; k?: number}> = (p) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const ref = useGraphicLayer(p.id, 'arrow');
  const t = ramp(frame, p.at, MS.strokeShort);
  const top = Math.min(p.y0, p.y1) - 24, hgt = Math.abs(p.y1 - p.y0) + 48;
  const dir = Math.sign(p.y1 - p.y0), ty = p.y1 - top;
  return (
    <div ref={ref} style={{position: 'absolute', left: p.x - 24, top, width: 48, height: hgt, opacity: frame < p.at ? 0 : 1, transform: `scale(${(p.k ?? 1).toFixed(4)})`}}>
      <svg width={48} height={hgt} style={{overflow: 'visible'}}>
        <line x1={24} y1={p.y0 - top} x2={24} y2={ty} stroke={look.ACCENT_DARK} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
        <path d={`M 10 ${ty - dir * 16} L 24 ${ty} L 38 ${ty - dir * 16}`} fill="none" stroke={look.ACCENT_DARK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"
          opacity={t > 0.8 ? (t - 0.8) * 5 : 0} />
      </svg>
    </div>
  );
};

/** Khối chữ trên kem (WARM_BLACK): dẫn Urbanist 400 độ rõ LEAD_DIM, nhấn Urbanist 700 82 px; hình học tầng theo stackLayout (F10).
 *  align 'left' = mép trái `left` (X 8 %); 'center' = giữa X 50 %. Đặt theo centerY hoặc mép dưới `bottom`. */
const InkStack: React.FC<{s: PScene; b: PBlock; k: number; align?: 'left' | 'center'; left?: number; centerY?: number; bottom?: number}> = (p) => {
  const look = useLook();
  const lines = stackLines(p.s, p.b);
  const S = stackLayout({id: `k${p.k}`, lines, accentSize: TYPE.fsTitle, minAccent: FS_TITLE_MIN, centerY: p.centerY ?? 0, chinY: 0, maxBottom: H});
  const top = p.bottom !== undefined ? p.bottom - S.height : S.top;
  const left = p.align === 'center' ? 0 : p.left ?? TEXT_L;
  let nl = 0, na = 0;
  return (
    <div style={{position: 'absolute', left, top, width: p.align === 'center' ? W : undefined, textAlign: p.align === 'center' ? 'center' : 'left'}}>
      <div style={{display: 'inline-flex', flexDirection: 'column', alignItems: p.align === 'center' ? 'center' : 'flex-start', textAlign: 'left'}}>
        {lines.map((ln, i) => {
          const l = S.lines[i];
          const mt = i === 0 ? 0 : S.baseY[i] - l.asc - (S.baseY[i - 1] + S.lines[i - 1].dsc);
          return (
            <div key={i} style={{height: l.h, marginTop: mt, display: 'flex', alignItems: 'baseline', columnGap: S.gap}}>
              {ln.segs.map((sg, j) =>
                sg.role === 'accent' ? (
                  <GuText key={j} id={`k${p.k}-accent${na++ || ''}`} role="fsTitle" size={S.accentSize} font="accent" weight={FONT.accentWeight} lineHeight={LH_ACCENT}
                    words={sg.words} color={look.WARM_BLACK} shadow={false} fadeMs={MS.itemIn} align="left" />
                ) : (
                  <GuText key={j} id={`k${p.k}-lead${nl++ || ''}`} role="lead" size={TYPE.lead} font="body" weight={FONT.leadWeightBusy} lineHeight={LH_LEAD}
                    words={sg.words} color={look.WARM_BLACK} dim={LEAD_DIM} shadow={false} align="left" />
                ),
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

type DiscState = {i: number; x: number; y: number; d: number; k: number; on?: number; lit?: number; colW?: number};
const labelTop = (c: DiscState) => c.y + (c.d / 2) * c.k + LABEL_GAP;
/** cột + đĩa của một nhóm (lớp hình) */
const World: React.FC<{discs: DiscState[]; colTop?: (c: DiscState) => number; colOn?: number; line?: React.ReactNode; children?: React.ReactNode}> = ({discs, colTop, colOn, line, children}) => (
  <>
    {discs.map((c) => (
      <RiseColumn key={`c${c.i}`} id={`col${c.i + 1}`} i={c.i} x={c.x} top={colTop ? colTop(c) : c.y} w={(c.colW ?? COL_W) * c.d} on={colOn} fade0={c.d / 2 + 64} />
    ))}
    {line}
    {discs.map((c) => (
      <SubstanceDisc key={`d${c.i}`} id={`disc${c.i + 1}`} i={c.i} x={c.x} y={c.y} d={c.d} on={c.on} k={c.k} lit={c.lit} />
    ))}
    {children}
  </>
);

// ───────────────────────── dòng 07: they're **functional** // but the threshold / to access them // is **too high**
const Y_HI = [0.61, 0.52, 0.42].map(Y); // (a) bậc thang chéo, tâm ~25/61 · 50/52 · 75/42 % (X 22/50/78 % để Ø 344 không chạm nhau)
// (b) bậc thấp: thiết kế 82/75/68 %; hạ còn 75,5/68,5/61,5 % để tên dưới đĩa trái còn trên Y 87,5 % (V01/Q04: chữ ≤ 1680 px)
const Y_LO = [0.755, 0.685, 0.615].map(Y);
const LINE07 = Y(0.29); // hàng chấm Y ~29 %
const D07A = 344; // pha (a) Ø 344 (31,9 % W), máy lùi về Ø 324 (30 % W)

export const S07v5: React.FC<{s: PScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const fThere = said(s, 'there'), fBut = said(s, 'but'), fThr = said(s, 'threshold'), fToo = said(s, 'too');
  const st = Math.round(fr(MS.stagger));
  const cam = ramp(frame, fBut, 700, EASE.inOutCubic); // (b) "but": máy lùi xuống 700 ms inOutCubic
  const rise = ramp(frame, fBut + 2, 700, EASE.outCubic); // cột dâng từ đáy
  const draw = ramp(frame, fThr, MS.objectIn + MS.stagger, EASE.outCubic); // hàng chấm vẽ trái → phải 700 ms
  const pillAt = fThr + Math.round(fr(MS.objectIn + MS.stagger));
  const pill = ramp(frame, pillAt, MS.itemIn); // viên bật 200 ms
  const lineY = LINE07 - Y(0.03) * ramp(frame, fToo, MS.sweep, EASE.outExpo); // (c) "too high": nhích lên 3 % H, 300 ms outExpo
  const d = D07A + (DISC - D07A) * cam;
  const discs: DiscState[] = NAMES.map((_, i) => ({
    i, x: XS[i], y: Y_HI[i] + (Y_LO[i] - Y_HI[i]) * cam, d, k: breath(frame, i), on: 0.6 + 0.4 * ramp(frame, fThere + i * st, MS.itemIn), // v6: đĩa mờ 0,6 có ngay khung đầu, "bật" đủ lúc cũ
  }));
  const appear = (i: number) => ramp(frame, fThere + i * st, MS.itemIn); // nhãn tên vẫn vào đúng mốc cũ
  const [b1, b2, b3] = s.blocks;
  return (
    <CreamStage dur={s.dur}
      text={
        <>
          {discs.map((c) => (
            <DiscLabel key={c.i} id={`m${c.i + 1}`} x={c.x} top={labelTop(c)} text={NAMES[c.i]} inFrame={fThere + c.i * st} op={appear(c.i)} />
          ))}
          {pill > 0 ? <ThresholdPill cx={X(0.5)} y={lineY} on={pill} inFrame={pillAt} /> : null}
          <GuBlock from={0} to={rel(s, b1.to)}>
            <InkStack s={s} b={b1} k={1} align="left" centerY={Y(0.3)} />
          </GuBlock>
          <GuBlock from={rel(s, b2.from)} to={rel(s, b2.to)}>
            <InkStack s={s} b={b2} k={2} align="center" bottom={lineY - 52} />
          </GuBlock>
          <GuBlock from={rel(s, b3.from)} to={s.dur}>
            <InkStack s={s} b={b3} k={3} align="center" bottom={lineY - PILL_H / 2 - 14} />
          </GuBlock>
        </>
      }>
      <World discs={discs} colTop={(c) => H + (c.y - H) * rise} colOn={rise}
        line={draw > 0 ? <DotLine id="dots" y={lineY} draw={draw} gap={[X(0.5) - PILL_W / 2, X(0.5) + PILL_W / 2]} /> : null} />
    </CreamStage>
  );
};

// ───────────────────────── dòng 12: pushing on / 1 of **2 ends** // or **both**
const LINE12 = Y(0.26); // = vạch cuối dòng 07 (sau "too high")
const AX12 = X(0.39); // trục 2 mũi tên: khe giữa cột dopamine và cột norepinephrine (không đè cột, không đè chữ)

/** v6: bộ khung dòng 12 có từ khung đầu (trước đó nửa trên trống): dải "vùng trên ngưỡng" WARM_WHITE sáng dần lên từ vạch + trục dọc chấm mảnh
 *  nối vạch với cụm đĩa (2 mũi tên về sau chạy dọc trục này). Không đổi mốc nào của chữ / mũi tên / viên. */
const Zone12: React.FC<{lineY: number; bottom: number}> = ({lineY, bottom}) => {
  const look = useLook();
  const ref = useGraphicLayer('zone', 'zone');
  const AD = look.ACCENT_DARK;
  const WW = look.WARM_WHITE; // dải SÁNG (WARM_WHITE) thay dải tối: không kéo nền kem xuống dưới 212
  const band = `linear-gradient(to bottom, ${alpha(WW, 0)} 0px, ${alpha(WW, 0.18)} ${Math.round(lineY * 0.45)}px, ${alpha(WW, 0.55)} ${Math.round(lineY)}px, ${alpha(WW, 0.18)} ${Math.round(lineY + 45)}px, ${alpha(WW, 0)} ${Math.round(lineY + 110)}px)`;
  const y0 = lineY + 34, n = Math.max(0, Math.floor((bottom - y0) / 17));
  return (
    <div ref={ref} style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: lineY + 110, background: band}} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {Array.from({length: n}, (_, k) => <circle key={k} cx={AX12} cy={y0 + k * 17} r={2.4} fill={look.ACCENT_DARK} fillOpacity={0.3} />)}
      </svg>
    </div>
  );
};

export const S12v5: React.FC<{s: PScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const fOne = said(s, 'one'), fTwo = said(s, 'two'), fBoth = said(s, 'both');
  const g = (f: number) => ramp(frame, f, 2 * MS.itemIn, EASE.outExpo); // khe hở đổi 400 ms outExpo
  const r1 = g(fOne), r2 = g(fTwo), r3 = g(fBoth);
  const gap0 = Y_LO[2] - DISC / 2 - LINE12; // khe hở vạch ↔ đỉnh bậc thang
  const up = gap0 * (0.25 * r1 + 0.125 * r3); // "one": còn 75 % · "both": còn 25 %
  const down = gap0 * (0.25 * r2 + 0.125 * r3); // "two ends": còn 50 %
  const lineY = LINE12 + down;
  const pC = Math.max(pulse(frame, fOne), pulse(frame, fBoth)); // đầu dưới "chemicals" sáng
  const pT = Math.max(pulse(frame, fTwo), pulse(frame, fBoth)); // đầu trên "threshold" sáng
  const chem = ramp(frame, fOne, MS.itemIn);
  const discs: DiscState[] = NAMES.map((_, i) => ({i, x: XS[i], y: Y_LO[i] - up, d: DISC, k: breath(frame, i), lit: pC}));
  const UA0 = Y(0.835), UA1 = Y(0.755); // mũi tên lên, dưới đĩa
  return (
    <CreamStage dur={s.dur}
      text={
        <>
          {discs.map((c) => <DiscLabel key={c.i} id={`m${c.i + 1}`} x={c.x} top={labelTop(c)} text={NAMES[c.i]} />)}
          <ThresholdPill cx={X(0.5)} y={lineY} pulse={pT} />
          <div style={{opacity: chem, transform: `scale(${(0.9 + 0.1 * chem) * (1 + 0.06 * pC)})`, transformOrigin: `${AX12}px ${UA0 + 30}px`, position: 'absolute', inset: 0}}>
            <DiscLabel id="chemicals" x={AX12} top={UA0 + 12} text="chemicals" inFrame={fOne} weight={FONT.strongWeight} />
          </div>
          {s.blocks.map((b, i) => (
            <GuBlock key={i} from={rel(s, b.from)} to={i === s.blocks.length - 1 ? s.dur : rel(s, b.to)}>
              <InkStack s={s} b={b} k={i + 1} align="left" centerY={Y(0.19)} />
            </GuBlock>
          ))}
        </>
      }>
      <World discs={discs} line={<DotLine id="dots" y={lineY} gap={[X(0.5) - PILL_W / 2, X(0.5) + PILL_W / 2]} />}>
        <Zone12 lineY={lineY} bottom={UA1 - 26} />
        <InkArrow id="up" x={AX12} y0={UA0} y1={UA1} at={fOne} k={1 + 0.06 * pC} />
        <InkArrow id="down" x={AX12} y0={lineY - 175} y1={lineY - 18} at={fTwo} k={1 + 0.06 * pT} />
      </World>
    </CreamStage>
  );
};

// ───────────────────────── dòng 19: dopamine / epinephrine / norepinephrine (tên chất = chữ của cảnh, dưới đĩa)
const LINE19 = Y(0.45);
// đích trên vạch: bậc thang lệch 8 % H (cột cách 302 px, Ø 324 → cần ≥ 117 px để 2 đĩa không chạm); tên dưới đĩa vẫn trên hàng chấm
const Y_UP19 = [0.315, 0.235, 0.155].map(Y);
// viên ở khe cột dopamine ↔ norepinephrine (giữa khung có đĩa norepinephrine phóng qua). Viên nằm ở LỚP HÌNH, dưới đĩa:
// đĩa phóng qua thì che viên chứ không bị viên đè (viên nhoè theo lớp hình 200 ms lúc vào).
const PILL19 = X(0.36);

export const S19v5: React.FC<{s: PScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const words = s.blocks[0].lines.map((ln) => ln.segs[0].words[0]); // thứ tự NÓI: dopamine, epinephrine, norepinephrine
  const SETTLE = Y(0.02); // vừa phóng: lắng xuống 2 %
  const discs = NAMES.map((name, i) => {
    const w = words.find((x) => norm(x.t) === name);
    const at = w ? rel(s, w.f) : 0;
    const posOld = (f: number) => {
      const j = ramp(f, at, MS.nameReveal, EASE.outExpo); // (v5) phóng theo cột 500 ms outExpo
      const st = ramp(f, at + fr(MS.nameReveal), MS.sweep, EASE.inOutCubic);
      return Y_LO[i] + (Y_UP19[i] - SETTLE - Y_LO[i]) * j + SETTLE * st;
    };
    let hit = at; // khung mép trên đĩa qua hàng chấm → đoạn chấm trên cột vỡ (GIỮ ĐÚNG khung v5)
    while (hit < at + fr(MS.nameReveal) && posOld(hit) - DISC / 2 > LINE19) hit++;
    // v6 (26/11): đĩa vượt vạch mượt. Chạm vạch (mép trên đĩa = vạch) VẪN đúng khung `hit` của v5; thay vì nhảy ~3 khung, đĩa vào chậm dần:
    //  pha A (lead khung trước chạm): tăng tốc (u²) từ vị trí chờ tới điểm chạm; pha B (RISE khung sau chạm): giảm tốc outCubic tới vị trí đích.
    //  Vận tốc hai pha khớp nhau (vB = 3·quãng/RISE; vị trí chờ y0 = yc + vB·lead/2, lead = 2·(Y_LO − yc)/vB, kẹp ≤ khung chạm) → đĩa đi qua vạch ~8 khung.
    const RISE = 28, yEnd = Y_UP19[i] - SETTLE, yc = LINE19 + DISC / 2, vB = (3 * (yc - yEnd)) / RISE;
    const lead = Math.max(1, Math.min(hit, Math.round((2 * (Y_LO[i] - yc)) / vB)));
    const y0 = yc + (vB * lead) / 2;
    const pos = (f: number) => {
      const stl = ramp(f, hit + RISE, MS.sweep, EASE.inOutCubic);
      if (f <= hit - lead) return y0;
      if (f < hit) {
        const u = (f - (hit - lead)) / lead;
        return y0 + (yc - y0) * u * u;
      }
      const u = Math.min(1, (f - hit) / RISE);
      return yc + (yEnd - yc) * (1 - (1 - u) ** 3) + SETTLE * stl;
    };
    const c: DiscState = {i, x: XS[i], y: pos(frame), d: DISC, k: frame < at ? breath(frame, i) : 1 + 0.4 * (breath(frame, i) - 1), lit: ramp(frame, at, MS.itemIn)};
    return {c, w, at, hit};
  });
  const half = (COL_W * DISC) / 2 + 10;
  const breaks: Brk[] = discs.map(({c, hit}) => ({x0: c.x - half, x1: c.x + half, at: hit, seed: `s19-${c.i}`}));
  return (
    <CreamStage dur={s.dur}
      text={
        <>
          {discs.map(({c, w}) => (
            <DiscLabel key={c.i} id={`m${c.i + 1}`} x={c.x} top={labelTop(c)} words={w ? [{t: w.t, f: rel(s, w.f)}] : undefined} text={w ? undefined : NAMES[c.i]} />
          ))}
        </>
      }>
      <World discs={discs.map((x) => x.c)}
        line={<><DotLine id="dots" y={LINE19} gap={[PILL19 - PILL_W / 2, PILL19 + PILL_W / 2]} breaks={breaks} /><ThresholdPill cx={PILL19} y={LINE19} /></>} />
    </CreamStage>
  );
};

// ───────────────────────── dòng 25: more / **dopamine**
const LINE25 = Y(0.56);
const D25 = X(0.42); // đĩa dopamine Ø ≥ 42 % W (to nhất)
const D25S = 220; // 2 đĩa nhỏ (đã ở trên vạch)
const PILL25 = X(0.43); // khe cột dopamine ↔ norepinephrine

export const S25v5: React.FC<{s: PScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const fDop = said(s, 'dopamine');
  const SETTLE = Y(0.02);
  const y0 = 1340, y1 = 720; // dopamine: dưới vạch → cao nhất (mép trên 493 px, dưới khối chữ ≥ 60 px)
  const pos = (f: number) => y0 + (y1 - SETTLE - y0) * ramp(f, fDop, MS.nameReveal, EASE.outExpo) + SETTLE * ramp(f, fDop + fr(MS.nameReveal), MS.sweep, EASE.inOutCubic);
  let hit = fDop;
  while (hit < fDop + fr(MS.nameReveal) && pos(hit) - D25 / 2 > LINE25) hit++;
  const lit = ramp(frame, fDop, MS.itemIn);
  const discs: DiscState[] = [
    {i: 0, x: X(0.24), y: pos(frame), d: D25, k: frame < fDop ? breath(frame, 0) : 1 + 0.4 * (breath(frame, 0) - 1), lit, colW: 0.45},
    {i: 1, x: X(0.58), y: Y(0.44), d: D25S, k: breath(frame, 1)},
    {i: 2, x: X(0.8), y: Y(0.41), d: D25S, k: breath(frame, 2)},
  ];
  const brk = (c: DiscState, at: number): Brk => ({x0: c.x - ((c.colW ?? COL_W) * c.d) / 2 - 10, x1: c.x + ((c.colW ?? COL_W) * c.d) / 2 + 10, at, seed: `s25-${c.i}`});
  const breaks = [brk(discs[0], hit), brk(discs[1], -999), brk(discs[2], -999)]; // 2 đĩa nhỏ đã phá vạch từ trước (dòng 19)
  return (
    <CreamStage dur={s.dur}
      text={
        <>
          {discs.map((c) => <DiscLabel key={c.i} id={`m${c.i + 1}`} x={c.x} top={labelTop(c)} text={NAMES[c.i]} />)}
          <InkStack s={s} b={s.blocks[0]} k={1} align="left" centerY={Y(0.19)} />
        </>
      }>
      <World discs={discs}
        line={<><DotLine id="dots" y={LINE25} gap={[PILL25 - PILL_W / 2, PILL25 + PILL_W / 2]} breaks={breaks} /><ThresholdPill cx={PILL25} y={LINE25} /></>} />
    </CreamStage>
  );
};

// ───────────────────────── dòng 27: thẻ kết "Follow for more" (giữ chỗ; dòng liên hệ anh đưa sau)
const CTA_RULE_W = 150, CTA_DOTS = 9;
export const S27v5: React.FC<{s: PScene}> = ({s}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const call = s.blocks[0]?.lines[0].segs.map((sg) => sg.words.map((w) => w.t).join(' ')).join(' ') ?? '';
  const ruleAt = Math.round(fr(MS.bgBeforeText)); // vạch vẽ sau chữ 100 ms
  const rule = ramp(frame, ruleAt, MS.sweep); // 300 ms outCubic
  const dotsAt = ruleAt + Math.round(fr(MS.sweep));
  const ruleRef = useGraphicLayer('cta-rule', 'rule');
  const dotsRef = useGraphicLayer('cta-dots', 'dots');
  const dx0 = W / 2 - ((CTA_DOTS - 1) * DOT_STEP) / 2;
  return (
    <CreamStage dur={s.dur} drift="shrink" origin="50% 49%" tone="cta"
      text={
        <div style={{position: 'absolute', left: 0, width: W, top: Y(0.44) - (TYPE.fsTitle * 1.12) / 2, textAlign: 'center'}}>
          <GuText id="cta-call" role="cta" size={TYPE.fsTitle} font="accent" weight={FONT.accentWeight} lineHeight={1.12} text={call} inFrame={0}
            color={look.WARM_BLACK} shadow={false} />
        </div>
      }>
      <div ref={ruleRef} style={{position: 'absolute', left: W / 2 - CTA_RULE_W / 2, top: Y(0.49) - 1.5, width: CTA_RULE_W, height: 3, borderRadius: 1.5,
        background: look.ACCENT_DARK, transform: `scaleX(${rule.toFixed(4)})`, transformOrigin: '0% 50%'}} />
      <div ref={dotsRef} style={{position: 'absolute', left: dx0 - DOT, top: Y(0.515) - DOT, width: (CTA_DOTS - 1) * DOT_STEP + 2 * DOT, height: 2 * DOT}}>
        <svg width={(CTA_DOTS - 1) * DOT_STEP + 2 * DOT} height={2 * DOT} style={{overflow: 'visible'}}>
          {Array.from({length: CTA_DOTS}, (_, j) => {
            const o = ramp(frame, dotsAt + fr(40 * j), MS.itemIn); // bật so le 40 ms mỗi chấm
            return <circle key={j} cx={DOT + j * DOT_STEP} cy={DOT} r={(DOT / 2) * (0.6 + 0.4 * o)} fill={look.WARM_BLACK} fillOpacity={0.82 * o} />;
          })}
        </svg>
      </div>
    </CreamStage>
  );
};
