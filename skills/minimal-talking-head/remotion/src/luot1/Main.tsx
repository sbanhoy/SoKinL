// luot1/Main.tsx — v5 (26/11/2026, agent H2a, Opus 5.5): ráp 29 dòng bản kế hoạch v5 (work/planning_document.md, plan.json sinh bằng
// work/p3/build_plan_json.py) theo work/p3/v5_thiet_ke.md §4 (chữ A-roll) + §5 (vào cảnh). Clip podcast Chris Williamson × Andrew Huberman,
// CHỈ thử nội bộ. Bản v4 (31 dòng cũ, khoá theo `orig ?? n`): ../../Main.v5pre.tsx.bak (ngoài src).
//
// Nối cảnh: bảng SCENES khoá theo `row` của plan.json ('01' … '14b' … '17b' … '27'), KHÔNG theo `n` (n lệch số dòng từ 14b).
//  · nền kem dòng 07, 12, 19, 25, 27 = Fs5.tsx (H1) · B-roll dòng 03, 05, 14, 17, 17b, 20, 22, 23 = Broll5.tsx (H2b).
//    Hai file đó đã có nhoè vào 14 → 0 px 200 ms ở lớp hình → Main KHÔNG bọc nhoè vào cho các cảnh đó (chỉ import + nối).
//  · A-roll (HOOK / SPK / BODY) dựng ở đây.
// Chữ A-roll (§4): dẫn WARM_WHITE Urbanist 400; nhấn Urbanist 700 VÀNG chuyển sắc GOLD_HI → GOLD_LO (manifest color = GOLD_LO);
//  từng từ nhoè 8 → 0 px + mờ 0 → 1 trong 150 ms (mốc trong plan.json đã sớm 67 ms); trung cảnh tâm khối Y 60 %, mép trên ≥ cằm + 60 px;
//  cận cảnh (08, 18, 21) 1 dòng 58 px tâm Y ~80 % (lệch V02/Q05 có căn cứ trong bản kế hoạch).
// Vào cảnh (§5): mọi điểm cắt trừ khung 0 → lớp HÌNH nhoè 14 → 0 px 200 ms outCubic, chữ không nhoè theo. Riêng 07 → 08 (blur2, T03):
//  nhoè hai đầu cả khung 200 + 200 ms. Dòng 01 (khung 0) và 26 (khép vòng hook): nhoè 16 → 0 px 250 ms + thu 108 → 100 % 600 ms.
// Màu: 4 token qua useLook() + màu phụ L12 đọc từ plan.json look.l12 (một hằng GOLD bên dưới). Thời gian: tokens.MS hoặc số ms bản kế hoạch.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ARoll, BottomGradient} from '../gu/Footage';
import {GuBlock, GuScene, SceneCode, TransitionIn, useGraphicLayer} from '../gu/manifest';
import {NameCard} from '../gu/NameCard';
import {SpeechStack, SpeechStackProps, StackLine, stackLayout} from '../gu/SpeechBlock';
import {GuText, GuWord} from '../gu/Text';
import {alpha, BLUR_PX, D4, EASE, FONT, fr, H, LH_LEAD, LookProvider, makeLook, MS, ramp, SAFE, TYPE, useLook, W} from '../gu/tokens';
import {BROLL_V5, SANDWICH5} from './Broll5';
import {S07v5, S12v5, S19v5, S25v5, S27v5} from './Fs5';
import plan from './plan.json';

// ───────────────────────── dữ liệu
type PW = {t: string; f: number; ms: number};
type PSeg = {role: 'lead' | 'accent'; words: PW[]; w100: number};
type PBlock = {from: number; to: number; lines: {segs: PSeg[]}[]};
type PScene = {
  n: number; row: string; id: string; code: string; from: number; dur: number; punch: number | null; dark: boolean; behind: boolean;
  transitionIn: string; kind: string | null; card: {name: string; title: string} | null;
  ghost: {t: string; f: number} | null; assets: {id: string; desc: string}[]; reason: string; blocks: PBlock[];
  spoken: {w: string; f: number}[];
  chin?: number | null; // cằm max trong dòng (đúng cỡ khung) / H — face_track v5
  orig?: number; part?: number;
};
type L12 = {CREAM: string; CREAM_SHADE: string; GOLD_HI: string; GOLD_LO: string};
const P = plan as unknown as {
  total: number; look: {ACCENT_BRIGHT: string; ACCENT_DARK: string; l12: L12}; footage: Record<string, string>;
  m1: {labels: string[]; boxEm600: number}; scenes: PScene[];
};
/** Cụm nhấn vàng (look.md v5 mục 1): GOLD_HI trên → GOLD_LO dưới. Chỗ DUY NHẤT của Main lấy màu L12. */
const GOLD = {hi: P.look.l12.GOLD_HI, lo: P.look.l12.GOLD_LO};

const AROLL = new Set(['HOOK', 'BODY', 'SPK']);
const Y = (p: number) => Math.round(p * H); // % H của bản kế hoạch → px
const rel = (s: PScene, f: number) => f - s.from;
const gw = (s: PScene, ws: PW[]): GuWord[] => ws.map((w) => ({t: w.t, f: rel(s, w.f)}));
const stackLines = (s: PScene, b: PBlock, align?: StackLine['align'][], mod?: (w: GuWord) => GuWord): StackLine[] =>
  b.lines.map((ln, i) => ({
    align: align?.[i],
    segs: ln.segs.map((sg) => ({role: sg.role, w100: sg.w100, words: gw(s, sg.words).map((w) => (mod ? mod(w) : w))})),
  }));
/** v4: dời ngang từng tầng (px) để né vật trong hình / dấu chạm chữ; không đổi chữ, không đổi mốc. */
const withDx = (ls: StackLine[], dx?: number[]): StackLine[] => (dx ? ls.map((l, i) => ({...l, dx: dx[i]})) : ls);
const footSrc = (s: PScene) => P.footage[String(s.punch ?? 1)];
/** Y (px) cằm người nói: plan.json scene.chin (face_track v5, đúng cỡ khung); không có thì số dự phòng `d`. */
const chinOf = (s: PScene, d: number) => (typeof s.chin === 'number' && s.chin > 0 ? Y(s.chin) : Y(d));

// ───────────────────────── hằng v5
const T = {t03: MS.itemIn, ghostIn: MS.itemIn}; // T03 nhoè hai đầu 200 + 200 ms · "focus" mờ → rõ 200 ms
const CUT_BLUR = 14, CUT_MS = 200; // §5: lớp hình vào nhoè 14 → 0 px 200 ms outCubic (T02)
const WORD_BLUR = 8; // §4: từng từ nhoè 8 → 0 px + mờ 0 → 1 trong 150 ms (MS.wordFade)
const MID_Y = Y(0.6); // §4: trung cảnh tâm khối Y 60 % (trong dải 44–66 %)
const CHIN_PAD = 20; // §4: mép trên ≥ cằm + 60 px = V04 (40 px, trong SpeechStack) + 20
const CLOSE = {size: 58, cy: Y(0.8), maxB: Y(0.875)}; // §4 cận cảnh: 1 dòng 56–60 px, Y 78–83 %, mép dưới ≤ Y 87,5 %
const HOOK_ACCENT = D4.hook; // D4: "memory & focus?" 120 px (150 px rộng 1134 > 864), tracking −4 % (F11)
const HOOK_TRACK = '-0.04em';
// v2–v4 (giữ): chữ hook đè hình in áo Chris + logo 'MODERN | WISDOM' góc trái dưới nguồn (Q30) → chuyển sắc WARM_BLACK từ Y 45 %,
// tới 90 % ở Y 55 % rồi giữ tới đáy (dòng 01; dòng 26 "giống hook" dùng cùng chuyển sắc)
const HOOK_GRAD = Y(0.45), HOOK_GSPAN = Y(0.1);

const cutBlur = (frame: number) => CUT_BLUR * (1 - ramp(frame, 0, CUT_MS));
const blurCss = (b: number): React.CSSProperties => ({filter: b > 0.05 ? `blur(${b.toFixed(2)}px)` : undefined});

// ───────────────────────── viên gạch dùng chung
const Blocks: React.FC<{s: PScene; keep?: boolean; children: (b: PBlock, i: number) => React.ReactNode}> = ({s, keep, children}) => (
  <>
    {s.blocks.map((b, i) => (
      <GuBlock key={i} from={rel(s, b.from)} to={keep ? s.dur : rel(s, b.to)}>
        {children(b, i)}
      </GuBlock>
    ))}
  </>
);

/** Nhoè CẢ khung đầu/cuối cảnh (T03 dòng 07 → 08, chuyển cảnh có hiệu ứng duy nhất). */
const Fx: React.FC<{s: PScene; blurIn?: number; blurOut?: number; children: React.ReactNode}> = ({s, blurIn, blurOut, children}) => {
  const frame = useCurrentFrame();
  let b = 0;
  if (blurIn) b = Math.max(b, BLUR_PX * (1 - ramp(frame, 0, blurIn)));
  if (blurOut) b = Math.max(b, BLUR_PX * ramp(frame, s.dur - fr(blurOut), blurOut));
  return <AbsoluteFill style={blurCss(b)}>{children}</AbsoluteFill>;
};

/** Footage A-roll đúng cỡ khung. cut 'blur' = §5 (lớp hình nhoè 14 → 0 px 200 ms) · 'soft' = khung 0 hook (16 → 0 px 250 ms + thu
 *  108 → 100 % 600 ms) · 'none' = không nhoè riêng (cảnh đã nằm trong Fx T03). */
const Foot: React.FC<{s: PScene; cut?: 'blur' | 'soft' | 'none'}> = ({s, cut = 'blur'}) => {
  const frame = useCurrentFrame();
  if (cut === 'soft') return <ARoll src={footSrc(s)} startFrom={s.from} softIn softZoom />;
  return <ARoll src={footSrc(s)} startFrom={s.from} style={cut === 'blur' ? blurCss(cutBlur(frame)) : undefined} />;
};

/** Viên thuốc M1: nền ACCENT_DARK đặc quét trái → phải 300 ms outCubic, chữ WARM_WHITE vào sau ~100 ms (M03), chữ cắt theo phần nền đã quét.
 *  soft = khuôn viên dòng 23 (Broll5 Pill5: bóng mềm dưới viên + bóng chữ) để dòng 24 trùng y hệt. */
const Pill: React.FC<{id: string; size: number; words?: GuWord[]; text?: string; sweepAt?: number; boxW?: number; role?: string; font?: 'body' | 'accent'; weight?: number; big?: boolean; soft?: boolean; h?: number}> = (p) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const sweep = p.sweepAt === undefined ? 1 : ramp(frame, p.sweepAt, MS.sweep);
  // viên nhãn cao 1,9 em, đệm 0,6 em; viên chứa chữ nhấn lớn cao 1,32 em, đệm 0,32 em (v3–v4)
  const h = p.h ?? Math.round(p.size * (p.big ? 1.32 : 1.9));
  const pad = Math.round(p.size * (p.big ? 0.32 : 0.6));
  const ref = useGraphicLayer(`${p.id}-box`, 'pill');
  const clip = `inset(0 ${((1 - sweep) * 100).toFixed(2)}% 0 0 round ${h / 2}px)`;
  return (
    <div ref={ref} style={{position: 'relative', display: 'inline-flex', height: h, width: p.boxW}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: h / 2, background: look.ACCENT_DARK, clipPath: clip,
        boxShadow: p.soft ? `0 10px 30px ${alpha(look.WARM_BLACK, 0.35)}` : undefined}} />
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', height: h, width: p.boxW, padding: p.boxW ? 0 : `0 ${pad}px`, boxSizing: 'border-box', clipPath: sweep < 1 ? clip : undefined}}>
        <GuText id={p.id} role={p.role ?? 'label'} size={p.size} font={p.font ?? 'body'} weight={p.weight ?? FONT.strongWeight} words={p.words} text={p.text}
          shadow={!!p.soft} tracking="-0.01em" lineHeight={1.2} wordBlur={WORD_BLUR} style={{position: 'relative'}} />
      </div>
    </div>
  );
};
const m1Box = (size: number) => Math.round((P.m1.boxEm600 + 1.2) * size); // "cùng ô": rộng theo nhãn dài nhất
const pillH = (size: number) => Math.round(size * 1.9);

/** Gạch chân mảnh 2 px ACCENT_BRIGHT, vẽ trái → phải 200 ms outCubic (dòng 04). */
const Underline: React.FC<{x: number; y: number; w: number; at: number}> = ({x, y, w, at}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const ref = useGraphicLayer('underline', 'underline');
  return <div ref={ref} style={{position: 'absolute', left: x, top: y, width: w, height: 2, background: look.ACCENT_BRIGHT, transform: `scaleX(${ramp(frame, at, MS.strokeShort)})`, transformOrigin: '0% 50%'}} />;
};

// ───────────────────────── khuôn cảnh A-roll
type AOpt = {
  chin: number; cy?: number; maxB?: number; close?: boolean; grad?: number; gspan?: number; gstr?: number; cut?: 'blur' | 'soft' | 'none';
  hook?: number[]; align?: StackLine['align'][]; mod?: (w: GuWord) => GuWord; dx?: number[]; cardScrim?: boolean;
};
/** Thông số khối chữ (dùng chung cho dựng + đo hình học, vd gạch chân dòng 04). */
const stackProps = (s: PScene, b: PBlock, i: number, o: AOpt): SpeechStackProps => {
  const base = {id: `k${i + 1}`, gold: GOLD, wordBlur: WORD_BLUR, accentFadeMs: MS.wordFade, maxBottom: o.maxB};
  if (o.hook?.includes(i))
    return {...base, lines: stackLines(s, b, o.align, o.mod), variant: 'hook', accentSize: HOOK_ACCENT, minAccent: HOOK_ACCENT, accentTracking: HOOK_TRACK,
      letters: true, centerY: o.cy ?? MID_Y, chinY: o.chin + CHIN_PAD};
  if (o.close)
    return {...base, lines: withDx(stackLines(s, b, o.align, o.mod), o.dx), leadSize: CLOSE.size, accentSize: CLOSE.size, minAccent: CLOSE.size,
      centerY: o.cy ?? CLOSE.cy, chinY: o.chin, maxBottom: o.maxB ?? CLOSE.maxB};
  return {...base, lines: withDx(stackLines(s, b, o.align, o.mod), o.dx), centerY: o.cy ?? MID_Y, chinY: o.chin + CHIN_PAD};
};
/** v4: dải tối mềm CỤC BỘ sau thẻ tên (elip WARM_BLACK 90 % → 0) — lon nước sáng lướt sau chữ "neuroscientist" (dòng 02). */
const CardScrim: React.FC = () => {
  const look = useLook();
  const a = 0.9;
  const st = [0, 0.25, 0.5, 0.75, 1].map((t) => `${alpha(look.WARM_BLACK, a * (1 - EASE.inOutCubic(t)))} ${t * 100}%`).join(', ');
  return <div style={{position: 'absolute', left: 320 - 680, top: 1336 - 210, width: 1360, height: 420, background: `radial-gradient(closest-side, ${st})`}} />;
};
/** A-roll: footage đúng cỡ khung (vào nhoè lớp hình) + chuyển sắc đáy + khối chữ thay tại chỗ + thẻ tên (nếu có). */
const ARollText: React.FC<{s: PScene; o: AOpt; children?: React.ReactNode}> = ({s, o, children}) => (
  <AbsoluteFill>
    <Foot s={s} cut={o.cut} />
    <BottomGradient top={o.grad ?? (o.close ? Y(0.5) : undefined)} span={o.gspan} strength={o.gstr} />
    {s.card && o.cardScrim ? <CardScrim /> : null}
    <Blocks s={s}>{(b, i) => <SpeechStack {...stackProps(s, b, i, o)} />}</Blocks>
    {/* 26/11 điều phối: chữ thẻ tên lộ ngay từ điểm cắt (vạch đã có sẵn) để thẻ Huberman đủ 2,5 s trong dòng 02 dài 2,50 s (Q07) */}
    {s.card ? <NameCard id="card" name={s.card.name} title={s.card.title} barInstant startFrame={-fr(MS.bgBeforeText)} /> : null}
    {children}
  </AbsoluteFill>
);

// ───────────────────────── cảnh A-roll riêng
/** Dòng 04: gạch chân 2 px ACCENT_BRIGHT dưới "can focus", vẽ ngay sau "focus". */
const S04: React.FC<{s: PScene}> = ({s}) => {
  const o: AOpt = {chin: chinOf(s, 0.464)};
  const b2 = s.blocks[1];
  const L2 = stackLayout(stackProps(s, b2, 1, o));
  const seg = b2.lines[0].segs[0];
  const w = (seg.w100 * L2.accentSize) / 100;
  const fFocus = rel(s, seg.words[seg.words.length - 1].f);
  return (
    <ARollText s={s} o={o}>
      <GuBlock from={rel(s, b2.from)} to={s.dur}>
        <Underline x={(W - w) / 2} y={L2.top + L2.baseY[0] + 14} w={w} at={fFocus + Math.round(fr(MS.bgBeforeText))} />
      </GuBlock>
    </ARollText>
  );
};

/** Dòng 06 (cận cảnh, cằm 69,3 %): 3 viên M1 xếp dọc, cùng ô, cụm dưới cằm + 40 px, đáy ≤ Y 87,5 %. */
const S06: React.FC<{s: PScene}> = ({s}) => {
  const b = s.blocks[0];
  const chin = chinOf(s, 0.693);
  const isClose = chin > Y(0.56);
  const PS = isClose ? D4.pillTextSmall : D4.pillText;
  const bw = m1Box(PS), ph = pillH(PS), GAP = isClose ? 12 : 18;
  const total = 3 * ph + 2 * GAP;
  const top = Math.min(Math.max(MID_Y - total / 2, chin + SAFE.chinGap), Y(0.875) - total);
  return (
    <AbsoluteFill>
      <Foot s={s} />
      <BottomGradient top={Y(0.5)} />
      {b.lines.map((ln, i) => {
        const w = ln.segs[0].words[0];
        const at = rel(s, w.f);
        return (
          <div key={i} style={{position: 'absolute', left: (W - bw) / 2, top: top + i * (ph + GAP)}}>
            <Pill id={`p${i + 1}`} size={PS} boxW={bw} sweepAt={at} words={[{t: w.t, f: at + Math.round(fr(MS.bgBeforeText))}]} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Dòng 18 (cận cảnh, cằm 68,9 %): dòng dẫn 58 px "1. it increases" tâm ~Y 78 % + tầng 2 "the" + viên ACCENT_DARK "catecholamines"
 *  tâm ~Y 83 %; cả cụm trong Y 76–86 %, đáy ≤ Y 87,5 %, viên ≤ 80 % W (bản kế hoạch dòng 18). */
const S18: React.FC<{s: PScene}> = ({s}) => {
  const b = s.blocks[0];
  const l1 = b.lines[0].segs[0];
  const [the, cat] = b.lines[1].segs;
  const at = rel(s, cat.words[0].f);
  const LS = CLOSE.size, LB = LS * LH_LEAD, GAPV = 4;
  const theW = (the.w100 * LS) / 100;
  const want = Y(0.83) - (Y(0.78) + LB / 2 + GAPV); // nửa chiều cao viên để tâm viên ở Y 83 % mà không chạm dòng dẫn
  const fitW = (sz: number) => (cat.w100 / 100 + 0.64) * sz + Math.round(0.12 * sz) + theW; // "the" + khe + viên (đệm 0,32 em × 2)
  let size = Math.floor((2 * want) / 1.32);
  while (size > 40 && fitW(size) > SAFE.maxTextW) size--;
  const ph = Math.round(size * 1.32);
  const gap = Math.round(0.12 * size);
  const top = Math.min(Math.max(Y(0.78) - LB / 2, chinOf(s, 0.689) + SAFE.chinGap), Y(0.875) - (LB + GAPV + ph));
  return (
    <AbsoluteFill>
      <Foot s={s} />
      <BottomGradient top={Y(0.5)} />
      <div style={{position: 'absolute', left: 0, width: W, top, textAlign: 'center'}}>
        <div style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left'}}>
          <div style={{height: LB}}>
            <GuText id="k1-lead" role="lead" size={LS} weight={FONT.leadWeightBusy} lineHeight={LH_LEAD} words={gw(s, l1.words)} align="left" wordBlur={WORD_BLUR} />
          </div>
          <div style={{marginTop: GAPV, display: 'flex', justifyContent: 'flex-start', alignItems: 'baseline', columnGap: gap}}>
            <GuText id="k1-lead1" role="lead" size={LS} weight={FONT.leadWeightBusy} lineHeight={LH_LEAD} words={gw(s, the.words)} wordBlur={WORD_BLUR} />
            <Pill id="k1-accent" role="accent" size={size} big font="accent" weight={FONT.accentWeight} sweepAt={at}
              words={[{t: cat.words[0].t, f: at + Math.round(fr(MS.bgBeforeText))}]} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Dòng 24: kẹp 3 tầng y hệt dòng 23 (Broll5 SANDWICH5: tâm Y 60 %, viên đúng ô + cỡ + chỗ): "more" trên-trái → viên
 *  "norepinephrine" → đuôi dưới-phải. Viên dùng khuôn Pill5 (bóng mềm) để hai dòng trùng nhau. */
const S24: React.FC<{s: PScene}> = ({s}) => {
  const b = s.blocks[0];
  const [lead, acc, tail] = [b.lines[0].segs[0], b.lines[1].segs[0], b.lines[2].segs[0]];
  const {PS, bw, ph, cy, left, leadTop, tailTop} = SANDWICH5;
  const at = rel(s, acc.words[0].f);
  return (
    <AbsoluteFill>
      <Foot s={s} />
      <BottomGradient />
      <Blocks s={s}>
        {() => (
          <>
            <div style={{position: 'absolute', left, top: leadTop}}>
              <GuText id="k1-lead" role="lead" size={TYPE.lead} weight={FONT.leadWeightBusy} lineHeight={LH_LEAD} words={gw(s, lead.words)} align="left" wordBlur={WORD_BLUR} />
            </div>
            <div style={{position: 'absolute', left, top: cy - ph / 2}}>
              <Pill id="k1-accent" role="accent" size={PS} boxW={bw} h={ph} soft sweepAt={at} words={[{t: acc.words[0].t, f: at + Math.round(fr(MS.bgBeforeText))}]} />
            </div>
            <div style={{position: 'absolute', right: W - left - bw, top: tailTop}}>
              <GuText id="k1-lead1" role="lead" size={TYPE.lead} weight={FONT.leadWeightBusy} lineHeight={LH_LEAD} words={gw(s, tail.words)} align="left" wordBlur={WORD_BLUR} />
            </div>
          </>
        )}
      </Blocks>
    </AbsoluteFill>
  );
};

// ───────────────────────── dòng 10–11: "focus" sau đầu (lời anh 18/11: che ~1/5 lúc hiện, rồi đầu chuyển động 3D xuống lộ chữ)
// v5 (26/11): footage v5 (có hơi thở) → lớp người MỚI public/luot1/person_v5 (Apple Vision, cau-mac/mth/p3v5_matte.sh: khung tuyệt đối
// 730–769 bản 100 %, 770–844 bản 110 %); số TY đo lại bằng cau-mac/mth/p3v5_focus.py (log ~/claude-bridge/mth/p3v5-focus.log).
// Dòng 10 (100 %, không có điểm cắt máy): đỉnh tóc ở footage gốc Y 7,4–7,6 % (lớp người khung 730–744) → dòng chữ trên đầu sẽ đè tóc.
//  Theo bản kế hoạch ("đỉnh đầu ở Y ≥ 18,7 %, dòng chữ không chạm tóc"): từ khung đầu dòng 10 (điểm cắt, có nhoè vào che) footage hạ
//  sẵn TYA = 216 px (đỉnh tóc → Y ~18,9 %), mép trên footage mờ vào WARM_BLACK (mặt nạ 140 px) → dòng chữ nằm trên nền tối.
//  400 ms trước "focus": footage + lớp người HẠ MỀM TYA → TY0 (+ phóng SC); "focus" vàng chuyển sắc hiện sau đầu đúng lúc nói
//  (mờ → rõ 200 ms, che ≤ 1/5), rồi footage + lớp người chuyển động 3D hướng xuống (TY0 → TY1, rotateX 0 → RX, 600 ms outCubic)
//  lộ trọn chữ, xong ở khung cuối dòng 10.
// Dòng 11 (110 %): "focus" bắc qua điểm cắt (không nhoè, không hiện lại), footage z110 + lớp người giữ TY2 / RX; "focus" mờ dần
//  300 ms lúc "in" (khối 2). Lớp hình (footage + lớp người) vào nhoè 14 → 0 px 200 ms như mọi điểm cắt.
// Số đo 26/11 (p3v5_focus.py, chữ Y 13,0–29,7 %): lúc vào TY0 415 → che tối đa 17,5 % (745–751); sau chuyển động TY1 450 → 0,00 %
//  (765–769); dòng 11 TY2 460 → tối đa 1,65 % (khung 802), TB 0,64 % — TY2 lớn hơn thì cằm (face_track, đã hạ: 1333 px ở TY2 460)
//  chạm khối chữ dòng 11 (đáy ≤ Y 80 % theo bản kế hoạch, mép trên ≥ cằm + 40). Mép bên footage kín (−0,4 px) ở mọi TY.
// Dòng chữ dòng 10: "people can learn to" 1 dòng (dẫn 44 px + "learn" vàng 58 px) sát trên "focus", mép trên 182 px (V01 180), tâm ~Y 10,9 %.
const FOCUS = {TOP: 244, TYA: 216, TY0: 415, TY1: 450, TY2: 460, RX: 3, SC: 1.06, PERSP: 1800, CHIN11: 1333};
const LINE_TOP = 212, LINE_ACCENT = 58;
const PRE_MS = 400, MOVE_MS = 600;
const GH = Math.floor((D4.ghostWord * 900) / 868 * 0.85); // "focus" rộng ≤ 900 px (V01); sửa 1 (26/11): thu 15 % cho vàng ≤ 5 % khung (Q13)
const personSrc = (abs: number) => staticFile(`luot1/person_v5/f${String(abs).padStart(4, '0')}.png`);
const focusLayer = (dy: number, rx: number, sc: number): React.CSSProperties => ({
  position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '50% 100%',
  transform: `perspective(${FOCUS.PERSP}px) translateY(${dy.toFixed(2)}px) rotateX(${rx.toFixed(3)}deg) scale(${sc.toFixed(5)})`,
});

const S10: React.FC<{s: PScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const look = useLook();
  const gin = rel(s, s.ghost!.f);
  const onAt = gin - Math.round(fr(PRE_MS));
  const on = frame >= onAt;
  const pre = ramp(frame, onAt, PRE_MS, EASE.inOutCubic);
  const m0 = gin + Math.round(fr(T.ghostIn)); // chữ rõ hẳn rồi mới chuyển động
  const p = ramp(frame, m0, MOVE_MS, EASE.linear); // v6: tuyến tính → lộ trọn sau ~0,5 s (outCubic lộ trong ~0,3 s)
  const dy = FOCUS.TYA + (FOCUS.TY0 - FOCUS.TYA) * pre + (FOCUS.TY1 - FOCUS.TY0) * p;
  const layer = focusLayer(dy, FOCUS.RX * p, 1 + (FOCUS.SC - 1) * pre);
  // mép trên footage hoà vào nền (140 px khi hạ sẵn, nới tới 220 px khi hạ sâu)
  const feather = `linear-gradient(to bottom, ${alpha(look.WARM_BLACK, 0)} 0px, black ${(140 + 80 * pre).toFixed(1)}px)`;
  const bl = blurCss(cutBlur(frame));
  const S = stackLayout({id: 'k1', lines: stackLines(s, s.blocks[0]), accentSize: LINE_ACCENT, minAccent: LINE_ACCENT, chinY: 0, maxBottom: 1e6});
  return (
    <AbsoluteFill style={{backgroundColor: look.WARM_BLACK}}>
      <AbsoluteFill style={bl}>
        <div style={{...layer, WebkitMaskImage: feather, maskImage: feather}}>
          <ARoll src={footSrc(s)} startFrom={s.from} />
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 0, width: W, top: FOCUS.TOP, textAlign: 'center'}}>
        <GuText id="ghost" role="ghost" size={GH} font="accent" lineHeight={1} tracking={HOOK_TRACK} words={[{t: s.ghost!.t, f: gin}]} fadeMs={T.ghostIn}
          behindSubject shadow={false} gold={GOLD} color={GOLD.lo} />
      </div>
      {on ? (
        <AbsoluteFill style={bl}>
          <div style={layer}>
            <Img src={personSrc(s.from + frame)} style={{position: 'absolute', left: 0, top: 0, width: W, height: H}} />
          </div>
        </AbsoluteFill>
      ) : null}
      <BottomGradient top={Y(0.62)} />
      <Blocks s={s}>
        {(b, i) => (
          <SpeechStack id={`k${i + 1}`} lines={stackLines(s, b)} gold={GOLD} wordBlur={WORD_BLUR} accentFadeMs={MS.wordFade} accentSize={LINE_ACCENT} minAccent={LINE_ACCENT}
            centerY={LINE_TOP + S.height / 2} chinY={0} maxBottom={1e6} />
        )}
      </Blocks>
    </AbsoluteFill>
  );
};

const S11: React.FC<{s: PScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const look = useLook();
  const fOut = rel(s, s.blocks[1]?.from ?? s.from + s.dur); // "in" (khối 2): "focus" mờ dần 300 ms
  const outF = Math.round(fr(MS.sweep));
  const op = 1 - ramp(frame, fOut, MS.sweep, EASE.linear);
  const layer = focusLayer(FOCUS.TY2, FOCUS.RX, FOCUS.SC);
  const feather = `linear-gradient(to bottom, ${alpha(look.WARM_BLACK, 0)} 0px, black 220px)`;
  const bl = blurCss(cutBlur(frame));
  return (
    <AbsoluteFill style={{backgroundColor: look.WARM_BLACK}}>
      <AbsoluteFill style={bl}>
        <div style={{...layer, WebkitMaskImage: feather, maskImage: feather}}>
          <ARoll src={footSrc(s)} startFrom={s.from} />
        </div>
      </AbsoluteFill>
      <GuBlock from={0} to={Math.min(s.dur, fOut + outF)}>
        <div style={{position: 'absolute', left: 0, width: W, top: FOCUS.TOP, textAlign: 'center', opacity: op}}>
          <GuText id="ghost" role="ghost" size={GH} font="accent" lineHeight={1} tracking={HOOK_TRACK} text={s.ghost!.t} behindSubject shadow={false} gold={GOLD} color={GOLD.lo} />
        </div>
      </GuBlock>
      <AbsoluteFill style={bl}>
        <div style={layer}>
          <Img src={personSrc(s.from + frame)} style={{position: 'absolute', left: 0, top: 0, width: W, height: H}} />
        </div>
      </AbsoluteFill>
      <BottomGradient top={Y(0.62)} />
      <Blocks s={s}>
        {(b, i) => (
          <SpeechStack id={`k${i + 1}`} lines={stackLines(s, b)} gold={GOLD} wordBlur={WORD_BLUR} accentFadeMs={MS.wordFade} centerY={Y(0.75)} chinY={FOCUS.CHIN11} maxBottom={Y(0.8)} />
        )}
      </Blocks>
    </AbsoluteFill>
  );
};

// ───────────────────────── bảng 29 cảnh (khoá = cột # của bản kế hoạch = plan.json `row`)
const SCENES: Record<string, React.FC<{s: PScene}>> = {
  '01': ({s}) => <ARollText s={s} o={{chin: chinOf(s, 0.467), cut: 'soft', hook: [1], grad: HOOK_GRAD, gspan: HOOK_GSPAN, gstr: 1.09}} />, // E1: chuyển sắc ~98 % che logo nguồn
  '02': ({s}) => <ARollText s={s} o={{chin: chinOf(s, 0.455), gspan: 460, cardScrim: true}} />,
  '03': BROLL_V5['03'],
  '04': S04,
  '05': BROLL_V5['05'],
  '06': S06,
  '07': ({s}) => <Fx s={s} blurOut={T.t03}><S07v5 s={s} /></Fx>, // T03 nhoè hai đầu: nửa ra (nửa vào ở dòng 08)
  '08': ({s}) => <Fx s={s} blurIn={T.t03}><ARollText s={s} o={{chin: chinOf(s, 0.674), close: true, cut: 'none'}} /></Fx>,
  '09': ({s}) => <ARollText s={s} o={{chin: chinOf(s, 0.426)}} />,
  '10': S10,
  '11': S11,
  '12': S12v5,
  '13': ({s}) => <ARollText s={s} o={{chin: chinOf(s, 0.47)}} />,
  '14': BROLL_V5['14'],
  '14b': ({s}) => <ARollText s={s} o={{chin: chinOf(s, 0.417)}} />,
  '15': ({s}) => <ARollText s={s} o={{chin: chinOf(s, 0.458), dx: [-26, 0]}} />, // v4: dấu phẩy "to focus," rời đỉnh chữ "l" của "alert"
  '16': ({s}) => <ARollText s={s} o={{chin: chinOf(s, 0.446)}} />,
  '17': BROLL_V5['17'],
  '17b': BROLL_V5['17b'],
  '18': S18,
  '19': S19v5,
  '20': BROLL_V5['20'],
  '21': ({s}) => <ARollText s={s} o={{chin: chinOf(s, 0.637), close: true}} />,
  '22': BROLL_V5['22'],
  '23': BROLL_V5['23'],
  '24': S24,
  '25': S25v5,
  '26': ({s}) => {
    const look = useLook();
    return <ARollText s={s} o={{chin: chinOf(s, 0.417), cut: 'soft', hook: [1], grad: HOOK_GRAD, gspan: HOOK_GSPAN, mod: (w) => (w.t.endsWith('.') ? {...w, lastColor: look.ACCENT_BRIGHT} : w)}} />;
  },
  '27': S27v5,
};

const Stage: React.FC = () => {
  const look = useLook();
  return (
    <AbsoluteFill style={{backgroundColor: look.WARM_BLACK}}>
      {P.scenes.map((s) => {
        const C = SCENES[s.row];
        if (!C) throw new Error(`luot1/Main v5: chưa có cảnh cho dòng ${s.row} (${s.id})`);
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

export const Luot1Main: React.FC = () => (
  <LookProvider look={makeLook(P.look.ACCENT_BRIGHT, P.look.ACCENT_DARK)}>
    <Stage />
  </LookProvider>
);
export const LUOT1_FRAMES = P.total;
