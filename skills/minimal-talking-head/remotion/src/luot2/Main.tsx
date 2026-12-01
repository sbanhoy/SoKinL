// luot2/Main.tsx — lượt 2 "Trả tối thiểu thẻ tín dụng" (30/11/2026, Sonnet, pha P3 dưới điều phối Opus). Bản dựng THỬ nội bộ.
// Ráp 45 dòng bản kế hoạch P2 (work/planning_document.md → plan.json) theo work/p2/thiet_ke_luot2.md và brief_p3_luot2.md (D2, 30/11).
// Mẫu: luot1/Main.tsx v5 (đường A-roll: ARoll + BottomGradient + SpeechStack + NameCard) — KHÔNG sửa src/luot1/*.
//  · A-roll (HOOK / BODY): footage đúng cỡ khung theo `punch` (100/110 % → public/luot2/preprocessed_9x16{,_z110}.mp4), chuyển sắc WARM_BLACK đáy
//    đặc ≥ 85 % trong dải chữ (D2 mục 4), khối chữ dưới cằm + 40 px (V04) — cằm lấy từ cột Bố cục của bản kế hoạch (CHIN trong common.ts).
//  · Chữ: dẫn WARM_WHITE 400, nhấn Be Vietnam Pro 800 vàng chuyển sắc GOLD_HI → GOLD_LO; từng từ nhoè 8 → 0 px + mờ 0 → 1 trong 150 ms.
//  · Vào cảnh: mọi điểm cắt trừ khung 0 → lớp HÌNH nhoè 14 → 0 px 200 ms (T02), chữ không nhoè theo. Cộng 4 điểm cắt NGẮN trong dòng (D2 mục 2).
//  · Cảnh kem (FS, thẻ kết, thẻ nổi M2) = ./Fs2.tsx. Font Be Vietnam Pro đặt theo video bằng setVideoFont (tokens.ts) — lượt 1 vẫn Urbanist.
import React, {useLayoutEffect} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ARoll, BottomGradient} from '../gu/Footage';
import {GuBlock, GuScene, SceneCode, TransitionIn} from '../gu/manifest';
import {NameCard} from '../gu/NameCard';
import {SpeechStack, SpeechStackProps, StackLine, stackLayout} from '../gu/SpeechBlock';
import {GuWord} from '../gu/Text';
import {alpha, BE_VIET_VIDEO, BLUR_PX, D4, fr, LookProvider, makeLook, MS, ramp, setVideoFont, useLook} from '../gu/tokens';
import {CHIN, GOLD, INNER_CUTS, P, PBlock, PScene, rel, stackLines, Y} from './common';
import {M2_FIT, M2Card, m2ShownCount, S08, S10, S12, S15, S18, S20, S26, S37, S45} from './Fs2';

const AROLL = new Set(['HOOK', 'BODY', 'SPK']);
const footSrc = (s: PScene) => P.footage[String(s.punch ?? 1)];
const chinOf = (s: PScene) => Y(CHIN[s.n] ?? 0.75);

// ───────────────────────── hằng
const CUT_BLUR = 14, CUT_MS = 200; // T02: lớp hình vào nhoè 14 → 0 px 200 ms outCubic
const WORD_BLUR = 8; // từng từ nhoè 8 → 0 px + mờ 0 → 1 trong 150 ms
const BODY_CY = Y(0.74); // tâm khối chữ mong muốn; stackLayout đẩy xuống dưới cằm + 40 px (V04) và kéo lên cho đáy ≤ Y 87,5 %
const MAX_B = Y(0.875); // đáy khối chữ A-roll ≤ Y 87,5 % = 1680 px (Q04; v5 thử 90 % bị điều phối rút lại) — nguồn quay thấp, cằm tới Y 84 %
// Chuyển sắc đáy: WARM_BLACK từ Y 50 % → 94,5 % (0,9 × 1,05) ở Y 76 %, giữ tới đáy → chữ ở Y 76–87 % nằm trên nền ≥ 85 % (D2 mục 4)
const GRAD = {top: Y(0.5), span: 500, strength: 1.05};
const HOOK_GRAD = {top: Y(0.45), span: 480, strength: 1.09};
const HOOK_ACCENT = D4.hook; // "tháng nào" 120 px; tracking −4 % (F11)
const HOOK_TRACK = '-0.04em';

const cutBlur = (frame: number) => CUT_BLUR * (1 - ramp(frame, 0, CUT_MS));
const blurCss = (b: number): React.CSSProperties => ({filter: b > 0.05 ? `blur(${b.toFixed(2)}px)` : undefined});

// ───────────────────────── viên gạch dùng chung
const Blocks: React.FC<{s: PScene; children: (b: PBlock, i: number) => React.ReactNode}> = ({s, children}) => (
  <>
    {s.blocks.map((b, i) => (
      <GuBlock key={i} from={rel(s, b.from)} to={rel(s, b.to)}>
        {children(b, i)}
      </GuBlock>
    ))}
  </>
);

/** Nhoè CẢ khung đầu/cuối cảnh (T03 dòng 27 → 28, chuyển cảnh có hiệu ứng duy nhất). */
const Fx: React.FC<{s: PScene; blurIn?: number; blurOut?: number; children: React.ReactNode}> = ({s, blurIn, blurOut, children}) => {
  const frame = useCurrentFrame();
  let b = 0;
  if (blurIn) b = Math.max(b, BLUR_PX * (1 - ramp(frame, 0, blurIn)));
  if (blurOut) b = Math.max(b, BLUR_PX * ramp(frame, s.dur - fr(blurOut), blurOut));
  return <AbsoluteFill style={blurCss(b)}>{children}</AbsoluteFill>;
};

/** Footage A-roll đúng cỡ khung. 'blur' = lớp hình nhoè 14 → 0 px 200 ms ở khung 0 VÀ ở các điểm cắt ngắn trong dòng (INNER_CUTS, D2 mục 2);
 *  'soft' = khung 0 hook (16 → 0 px 250 ms + thu 108 → 100 % 600 ms); 'none' = không nhoè riêng (cảnh đã nằm trong Fx T03). */
const Foot: React.FC<{s: PScene; cut?: 'blur' | 'soft' | 'none'}> = ({s, cut = 'blur'}) => {
  const frame = useCurrentFrame();
  if (cut === 'soft') return <ARoll src={footSrc(s)} startFrom={s.from} softIn softZoom />;
  let b = cut === 'blur' ? cutBlur(frame) : 0;
  const inner = INNER_CUTS[s.n];
  if (cut === 'blur' && inner !== undefined) b = Math.max(b, CUT_BLUR * (1 - ramp(frame, inner - s.from, CUT_MS)) * (frame >= inner - s.from ? 1 : 0));
  return <ARoll src={footSrc(s)} startFrom={s.from} style={blurCss(b)} />;
};

// ───────────────────────── khuôn cảnh A-roll
type AOpt = {accent?: number; low?: boolean; chinY?: number; minA?: number; hook?: number[]; cut?: 'blur' | 'soft' | 'none'; grad?: typeof GRAD; mod?: (w: GuWord) => GuWord; cardUntil?: number};
const stackProps = (s: PScene, b: PBlock, i: number, o: AOpt): SpeechStackProps => {
  const base = {id: `k${i + 1}`, gold: GOLD, wordBlur: WORD_BLUR, accentFadeMs: MS.wordFade, maxBottom: MAX_B, centerY: BODY_CY, chinY: o.chinY ?? chinOf(s)};
  const lines: StackLine[] = stackLines(s, b, undefined, o.mod);
  if (o.hook?.includes(i)) return {...base, lines, variant: 'hook', accentSize: HOOK_ACCENT, minAccent: HOOK_ACCENT, accentTracking: HOOK_TRACK, letters: true};
  const centerY = o.low ? MAX_B : BODY_CY; // low: khối lời bám đáy (chừa chỗ cho thẻ M2 phía trên)
  return {...base, lines, centerY, accentSize: o.accent, minAccent: o.minA ?? (o.accent ? 80 : undefined)};
};
/** Thẻ tên "Kin / người làm ngân hàng" (anh xác nhận 30/11): vạch có sẵn từ khung 0, chữ lộ sau vạch 500 ms; Y 68–74 %, X 86. Hiện đủ 2,5–3,5 s
 *  vì dòng 01 chỉ dài 1,63 s → thẻ kéo sang dòng 02 tới giây 3,0 (cardUntil = số khung của dòng 02 còn thẻ). */
const CARD_Y = Y(0.71);
/** v5 (phiếu chấm tầng 2, Q23): mép trên khối chữ ≥ cằm thật + 40 px (+ 12 px dự phòng sai số đo) ở MỌI khung, đáy ≤ Y 90 %. Không đủ chỗ thì co chữ nhấn
 *  từng 4 px tới sàn 80 px (QUYẾT ĐỊNH CỦA SONNET: dưới sàn F07 96 px, theo lời điều phối 30/11). Trả về cỡ nhấn đầu tiên thoả (undefined = mặc định 120 vừa). */
const CHIN_SAFE = 12;
type Solved = {accent?: number; chinY: number; gap: number};
const solveText = (s: PScene, o: AOpt): Solved => {
  const chin = chinOf(s);
  if (o.hook) return {accent: undefined, chinY: chin + CHIN_SAFE, gap: 40};
  // ưu tiên: hở cằm ≥ 40 px (+ dự phòng) và đáy ≤ 1680 → co chữ nhấn tới sàn 80 px → hạ chuẩn hở cằm còn ≥ 16 px (thử lại từ 120 px)
  for (const [eff, gap] of [[chin + CHIN_SAFE, 40], [chin - 24, 16]] as [number, number][]) {
    for (let a = 120; a >= 80; a -= 4) {
      const ok = s.blocks.every((b, k) => {
        const S = stackLayout({...stackProps(s, b, k, {...o, accent: a}), chinY: eff});
        return S.top >= eff + 40 - 0.5 && S.bottom <= MAX_B + 0.5;
      });
      if (ok) {
        if (gap < 40 || a < 120) console.warn(`gu-kit Q23: dòng ${s.n} chữ nhấn ${a} px, hở cằm ≥ ${gap} px (cằm Y ${chin})`);
        return {accent: a === 120 ? undefined : a, chinY: eff, gap};
      }
    }
  }
  console.warn(`gu-kit Q23: dòng ${s.n} KHÔNG đủ chỗ ở sàn 80 px, hở cằm < 16 px (cằm Y ${chin})`);
  return {accent: 80, chinY: chin - 24, gap: 16};
};
/** Vignette hạ sáng tường (Q32, v5): WARM_BLACK trong suốt quanh đầu, đặc dần ra hai mép / trên → tường −20…−30 % sáng; vùng da (giữa khung) không đụng. */
const WallDim: React.FC = () => {
  const look = useLook();
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
      background: `radial-gradient(ellipse 52% 58% at 50% 42%, ${alpha(look.WARM_BLACK, 0)} 38%, ${alpha(look.WARM_BLACK, 0.07)} 58%, ${alpha(look.WARM_BLACK, 0.2)} 80%, ${alpha(look.WARM_BLACK, 0.4)} 100%)`}} />
  );
};
const ARollText: React.FC<{s: PScene; o?: AOpt; children?: React.ReactNode}> = ({s, o = {}, children}) => {
  const g = o.grad ?? GRAD;
  const sol = solveText(s, o);
  const oo: AOpt = {...o, accent: o.accent ?? sol.accent, chinY: o.chinY ?? sol.chinY};
  return (
    <AbsoluteFill>
      <Foot s={s} cut={o.cut} />
      <WallDim />
      <BottomGradient top={g.top} span={g.span} strength={g.strength} />
      <Blocks s={s}>{(b, i) => <SpeechStack {...stackProps(s, b, i, oo)} />}</Blocks>
      {s.card ? <NameCard id="card" name={s.card.name} title={s.card.title} barInstant centerY={CARD_Y} startFrame={-Math.round(fr(MS.bgBeforeText))} /> : null}
      {o.cardUntil ? (
        <GuBlock from={0} to={o.cardUntil}>
          <NameCard id="card" name={P.scenes[0].card!.name} title={P.scenes[0].card!.title} barInstant centerY={CARD_Y} startFrame={-60} />
        </GuBlock>
      ) : null}
      {children}
    </AbsoluteFill>
  );
};
const aroll = (o: AOpt = {}): React.FC<{s: PScene}> => ({s}) => <ARollText s={s} o={o} />;
/** A-roll có thẻ nổi M2 (dòng 31–36, 38–40) — v5: khối lời bám đáy (≤ Y 90 %, ≥ cằm + 40), thẻ ở NGAY TRÊN khối lời với khe ≥ 24 px, đỉnh thẻ không cao hơn
 *  cằm − 60 px (vùng hàm/cổ, dưới miệng). Không đủ chỗ cho mọi hàng → thu nhỏ hàng (28→26 px), rồi bỏ hàng cũ nhất; không đủ cho 1 hàng → ẩn thẻ trong dòng đó. */
const M2_GAP_TEXT = 24;
const arollM2 = (_fadeOut?: boolean, o: AOpt = {}): React.FC<{s: PScene}> => ({s}) => {
  const n = m2ShownCount(s);
  const chin = chinOf(s);
  const oo: AOpt = {...o, low: true};
  const sol = solveText(s, oo);
  const acc = sol.accent;
  const textTop = Math.min(...s.blocks.map((b, i) => stackLayout({...stackProps(s, b, i, {...oo, accent: acc}), chinY: sol.chinY}).top));
  const bottom = textTop - M2_GAP_TEXT;
  const avail = bottom - (chin - 60);
  let fit = -1, last = 0;
  for (let k = 0; k < M2_FIT.length && fit < 0; k++) {
    const f = M2_FIT[k];
    const cnt = Math.min(n, Math.floor((avail + f.gap) / (f.row + f.gap)));
    if ((cnt >= n || k === M2_FIT.length - 1) && cnt >= 1) { fit = k; last = cnt; }
  }
  const f = M2_FIT[Math.max(0, fit)];
  const h = last * f.row + Math.max(0, last - 1) * f.gap;
  return (
    <ARollText s={s} o={{...oo, accent: acc, chinY: sol.chinY}}>
      {fit >= 0 && n > 0 ? <M2Card s={s} mode="aroll" top={bottom - h} fit={fit} last={last} /> : null}
    </ARollText>
  );
};

// ───────────────────────── bảng 45 cảnh (khoá = `n` của plan.json = cột # của bản kế hoạch)
const SCENES: Record<number, React.FC<{s: PScene}>> = {};
for (const s of P.scenes) SCENES[s.n] = aroll();
Object.assign(SCENES, {
  1: aroll({cut: 'soft', hook: [0], grad: HOOK_GRAD}),
  2: ({s}: {s: PScene}) => <ARollText s={s} o={{cardUntil: 90 - s.from}} />, // thẻ tên còn tới giây 3,0 (tổng 3,0 s trong khoảng 2,5–3,5)
  8: S08, 10: S10, 12: S12, 15: S15, 18: S18, 20: S20, 26: S26, 37: S37, 45: S45,
  27: ({s}: {s: PScene}) => <Fx s={s} blurOut={MS.itemIn}><ARollText s={s} /></Fx>, // T03: nửa ra của chuyển cảnh duy nhất (nửa vào ở dòng 28)
  28: ({s}: {s: PScene}) => <Fx s={s} blurIn={MS.itemIn}><ARollText s={s} o={{cut: 'none'}} /></Fx>,
  31: arollM2(), 32: arollM2(), 33: arollM2(), 34: arollM2(), 35: arollM2(), 36: arollM2(),
  38: arollM2(), 39: arollM2(), 40: arollM2(true),
  30: aroll({minA: 88}), // "giảm được dư nợ?" rộng 851 em-% : ở sàn F07 96 px tràn 864 px (Q03) → hạ sàn còn 88 px (QUYẾT ĐỊNH CỦA SONNET)
  44: aroll({hook: [1]}), // khép vòng: khối 2 lặp kiểu chữ hook ("nợ hoài", nhoè theo chữ cái như dòng 5)
});

const Stage: React.FC = () => {
  const look = useLook();
  return (
  <AbsoluteFill style={{backgroundColor: look.WARM_BLACK}}>
    {P.scenes.map((s) => {
      const C = SCENES[s.n];
      return (
        <GuScene key={s.id} id={s.id} code={s.code as SceneCode} kind={s.kind ?? undefined} from={s.from} durationInFrames={s.dur}
          dark={s.dark} behindSubject={s.behind} transitionIn={s.transitionIn as TransitionIn} reason={s.reason}
          punch={AROLL.has(s.code) ? s.punch ?? 1 : undefined}>
          <C s={s} />
        </GuScene>
      );
    })}
  </AbsoluteFill>
  );
};

export const Luot2Main: React.FC = () => {
  // Be Vietnam Pro cho MỌI chữ của lượt 2 (dẫn 400 · nhấn 800); gọi ngay trong thân component để mọi con đọc đúng font. Lượt 1 không gọi → Urbanist.
  setVideoFont(BE_VIET_VIDEO);
  useLayoutEffect(() => () => setVideoFont(null), []);
  return (
    <LookProvider look={makeLook(P.look.ACCENT_BRIGHT, P.look.ACCENT_DARK)}>
      <Stage />
    </LookProvider>
  );
};
export const LUOT2_FRAMES = P.total;
