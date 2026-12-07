// thu2lg_v3/Main.tsx — v3 (04/12): chỉ thay 6 cảnh đồ hoạ (03 06 12 15 21 29) bằng v3/*.tsx; còn lại giữ nguyên v2.
// luot3/Main.tsx — lượt 3 Kin "Trả tối thiểu thẻ tín dụng" (anh quay lại theo kịch bản 30/11). Claude Opus tự dựng 1/12/2026.
// Khung A-roll = lượt 2 (anh so mù 30/11: "preset cho text đẹp"): ARoll + WallDim + BottomGradient + SpeechStack dưới cằm + NameCard.
// Đổi so với lượt 2: preset chữ v2 (dẫn nét 300, nhoè 14 px 220 ms tuyến tính) · gạch chân vàng dưới mọi cụm nhấn (mô-típ M2, anh khen ở bản B)
// · cằm + điểm cắt nhảy đọc từ chin.json / cuts.json (không gõ tay) · 3 cảnh kem tối giản (Fs3.tsx) · B-roll anh tự quay (chưa có → A-roll tạm).
import React, {useLayoutEffect} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ARoll, BottomGradient} from '../gu/Footage';
import {GuBlock, GuScene, SceneCode, TransitionIn, useGraphicLayer} from '../gu/manifest';
import {BehindSubjectText} from '../gu/Overlays';
import {GuText} from '../gu/Text';
import {SpeechStack, SpeechStackProps, StackLine, stackLayout} from '../gu/SpeechBlock';
import {PRESET_CHU_V2 as V2} from '../gu/presetChuV2';
import {alpha, BE_VIET_VIDEO, D4, LookProvider, makeLook, MS, ramp, setVideoFont, TYPE, useLook, W} from '../gu/tokens';
import {CHIN, INNER_CUTS, P, PBlock, PScene, rel, stackLines, Y} from './common';
// v4 (07/12, preset «Đen than – xám bạc – đỏ», chat preset chọn từ @hoanganh_thrive 7710566099250728199): đúng 3 màu cho phần mặt người.
// Nền/chuyển sắc đáy #111217 · chữ + thẻ sáng #DFE5EB · nhấn #EF233C (cụm nhấn, viền nhãn BẪY, vạch thẻ tên). Bản v3 vàng/navy: work/p4/src-v3/.
// v6 (07/12, anh: «tươi sáng, không nền tối, nhấn xanh non, hallmark từ A-roll tới B-roll»): bộ 43 @hoanganh_thrive
// «Xanh navy – Trắng sương – Neon» ĐẢO VAI: nền/chuyển sắc trắng sương, chữ navy, nhấn xanh non chỉ là vạch dạ quang sau cụm nhấn
// (hallmark: chữ không mặc màu nhấn). Bản v5 tối: work/p4/src-v5/.
export const PRESET = {BG: '#FDFAFF', INK: '#0B2642', ACC: '#D3F402'} as const;
const GOLD = {hi: PRESET.INK, lo: PRESET.INK}; // cụm nhấn: cùng màu mực, nổi bằng cỡ chữ + vạch dạ quang phía sau
const LOOK_V4 = {...makeLook(PRESET.ACC), WARM_WHITE: PRESET.INK, WARM_BLACK: PRESET.BG};
import {FS_KIN2} from './Fs';
import fsmapJ from './fsmap.json';
import bayJ from './bay.json';
import {ChuCum, FsT} from './FsT';
import {Img, OffthreadVideo, interpolate, staticFile} from 'remotion';
import {KC} from './kc';

const AROLL = new Set(['HOOK', 'BODY', 'SPK', 'BR1']); // BR1: B-roll anh tự quay CHƯA có → giữ A-roll tạm (manifest vẫn khai mã BR1)
const footSrc = (s: PScene) => P.footage[String(s.punch ?? 1)];
const chinOf = (s: PScene) => Y(CHIN[String(s.n)] ?? 0.6);

const CUT_BLUR = 0, CUT_MS = 200; // bài thử 2 (task lg-thu2): CẮT THẲNG, không nhoè lớp hình ở mọi nhát
const BODY_CY = Y(0.645); // v2: Q05 (tác giả: tâm chữ Y 44–66 %) — nguồn dọc lượt 3 cằm Y 52–60 % nên kéo lên được, vẫn ≥ cằm + 40 px (Q23)
const MAX_B = Y(0.875); // đáy khối chữ ≤ 1680 px (Q04)
// Chuyển sắc đáy WARM_BLACK: áo có chữ in TRẮNG ở ngực (Y 62–85 %) → phải đặc ≥ 85 % trong dải chữ để chữ in không đọc lẫn
// v3 (1/12, anh duyệt "cách 1"): nền đã tách người + tối/mờ (l3_nen.py) → lớp tối đáy chỉ còn để đọc chữ, không phải che phòng
const GRAD = {top: Y(0.5), span: 480, strength: 0.98}; // v4: về mức v2 — v3 nhẹ hơn làm chữ trắng trên cổ/ngực chỉ 5,2–6,6:1 (Q24 cần 7:1)
const HOOK_GRAD = {top: Y(0.48), span: 480, strength: 1.02}; // v5: Q24 chữ nhấn hook 6,3:1 < 7:1
const WALLDIM = false; // v3: nền đã xử lý ở footage
const PERSON = 'luot3/person_9x16.webm'; // lớp người alpha (bản 100 %) cho chữ sau người (IMG2, ≤ 2 lần)
const HOOK_ACCENT = 100; // v5: so 6 cặp 1/12 — tác giả nhấn ~55–65 px, mình 120 px quá to (D4.hook 120)
const HOOK_TRACK = '-0.04em';
const CHIN_SAFE = 12;
const UL_H = 6; // gạch chân vàng 6 px bo tròn
const ACC_MAX = 84; // v5: chữ nhấn A-roll tối đa 84 px (tác giả ~55–65 px; v1–v4 88–120 px nhìn "to, không minimal")
const UNDERLINE_AROLL = true; // v6: bật lại dưới dạng VẠCH DẠ QUANG xanh non nằm SAU nửa dưới cụm nhấn (không phải gạch chân mảnh v1) // v3: tắt (anh 1/12 lạm dụng); tác giả KHÔNG gạch chân — nhấn bằng màu

const cutBlur = (frame: number) => CUT_BLUR * (1 - ramp(frame, 0, CUT_MS));
const blurCss = (b: number): React.CSSProperties => ({filter: b > 0.05 ? `blur(${b.toFixed(2)}px)` : undefined});

const Blocks: React.FC<{s: PScene; children: (b: PBlock, i: number) => React.ReactNode}> = ({s, children}) => (
  <>
    {s.blocks.map((b, i) => (
      <GuBlock key={i} from={Math.max(0, rel(s, b.from))} to={rel(s, b.to)}>
        {children(b, i)}
      </GuBlock>
    ))}
  </>
);

/** Footage A-roll: nhoè 14 → 0 px 200 ms ở khung 0 và ở MỌI điểm cắt nhảy giữa dòng (cuts.json). 'soft' = mở hook. */
const Foot: React.FC<{s: PScene; cut?: 'blur' | 'soft'}> = ({s, cut = 'blur'}) => {
  const frame = useCurrentFrame();
  if (cut === 'soft') return <ARoll src={footSrc(s)} startFrom={s.from} softIn softZoom />;
  let b = cutBlur(frame);
  for (const f of INNER_CUTS[String(s.n)] ?? []) {
    const at = f - s.from;
    if (frame >= at) b = Math.max(b, CUT_BLUR * (1 - ramp(frame, at, CUT_MS)));
  }
  return <ARoll src={footSrc(s)} startFrom={s.from} style={blurCss(b)} />;
};

type AOpt = {accent?: number; chinY?: number; hook?: number[]; cut?: 'blur' | 'soft'; grad?: typeof GRAD; ghost?: {text: string; word: string}};
const stackProps = (s: PScene, b: PBlock, i: number, o: AOpt): SpeechStackProps => {
  const base: SpeechStackProps = {
    id: `k${i + 1}`, lines: stackLines(s, b), gold: GOLD, maxBottom: MAX_B, centerY: BODY_CY, chinY: o.chinY ?? chinOf(s),
    leadWeight: V2.leadWeight, leadSize: V2.leadSize, wordBlur: V2.wordBlur, wordBlurMs: V2.wordBlurMs, wordBlurEase: V2.wordBlurEase,
    wordFadeEase: V2.wordFadeEase, leadFadeMs: V2.wordFadeMs, accentFadeMs: V2.wordFadeMs,
  };
  if (o.hook?.includes(i)) return {...base, variant: 'hook', accentSize: HOOK_ACCENT, minAccent: HOOK_ACCENT, accentTracking: HOOK_TRACK, letters: true};
  return {...base, accentSize: o.accent ?? ACC_MAX, minAccent: 64};
};
/** Q23: mép trên khối chữ ≥ cằm + 40 px (+12 dự phòng) ở mọi khối, đáy ≤ MAX_B; không đủ thì co chữ nhấn từng 4 px tới 80 px. */
const solveText = (s: PScene, o: AOpt): {accent?: number; chinY: number} => {
  const chin = chinOf(s);
  if (o.hook) return {chinY: chin + CHIN_SAFE};
  for (const [eff] of [[chin + CHIN_SAFE], [chin - 24]] as [number][]) {
    for (let a = ACC_MAX; a >= 64; a -= 4) {
      const ok = s.blocks.every((b, k) => {
        const S = stackLayout({...stackProps(s, b, k, {...o, accent: a}), chinY: eff});
        return S.top >= eff + 40 - 0.5 && S.bottom <= MAX_B + 0.5;
      });
      if (ok) return {accent: a, chinY: eff};
    }
  }
  console.warn(`gu-kit Q23: dòng ${s.n} KHÔNG đủ chỗ ở sàn 80 px (cằm Y ${chin})`);
  return {accent: 64, chinY: chin - 24};
};

/** Gạch chân vàng dưới cụm nhấn (mô-típ M2): vẽ trái → phải 200 ms ngay khi chữ cuối của cụm nhấn hiện. Khối căn giữa (SpeechStack). */
const Underline: React.FC<{s: PScene; b: PBlock; props: SpeechStackProps; k: number}> = ({s, b, props, k}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const ref = useGraphicLayer(`ul-${s.row}-${k}`, 'underline');
  const L = stackLayout(props);
  const li = b.lines.findIndex((ln) => ln.segs.some((g) => g.role === 'accent'));
  if (li < 0) return null;
  const segs = b.lines[li].segs;
  const lead = props.leadSize ?? 44;
  const wOf = (g: (typeof segs)[number]) => (g.w100 * (g.role === 'accent' ? L.accentSize : lead)) / 100;
  const lineW = segs.reduce((a, g) => a + wOf(g), 0) + (segs.length - 1) * L.gap;
  let off = 0;
  const si = segs.findIndex((g) => g.role === 'accent');
  for (let j = 0; j < si; j++) off += wOf(segs[j]) + L.gap;
  const ws = segs[si].words;
  const at = rel(s, ws[ws.length - 1].f) + 3;
  return (
    <div ref={ref} style={{position: 'absolute', left: (W - lineW) / 2 + off - 10, top: L.top + L.baseY[li] - Math.round(L.accentSize * 0.34), width: wOf(segs[si]) + 20,
      height: Math.round(L.accentSize * 0.44), borderRadius: 4, background: look.ACCENT_BRIGHT,
      transform: `scaleX(${ramp(frame, Math.max(0, at), MS.strokeShort)})`, transformOrigin: '0% 50%'}} />
  );
};

/** Hạ sáng tường (Q32): WARM_BLACK trong suốt quanh đầu, đặc dần ra mép/trên — vùng da không đụng. */
const WallDim: React.FC = () => {
  const look = useLook();
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
      background: `radial-gradient(ellipse 52% 56% at 56% 36%, ${alpha(look.WARM_BLACK, 0)} 38%, ${alpha(look.WARM_BLACK, 0.08)} 58%, ${alpha(look.WARM_BLACK, 0.22)} 80%, ${alpha(look.WARM_BLACK, 0.42)} 100%)`}} />
  );
};
const CARD_Y = Y(0.72); // v2: Q06 thẻ tên Y 63–75 %, dưới khối chữ hook
/** v3: thẻ tên kiểu tác giả — tên trong nhãn chữ nhật trắng, chức danh chữ nhỏ bên dưới, mép trái X 86 (Q06). Hiện ngay khung 0 (mờ → rõ 200 ms). */
const AuthorTag: React.FC<{name: string; title: string; cy: number}> = ({name, title, cy}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const box = useGraphicLayer('card-bar', 'name-bar');
  const o = ramp(frame, 0, MS.itemIn);
  return (
    <div style={{position: 'absolute', left: 92, top: cy - 44, opacity: o}}>{/* v4: 92 px (Q03 chữ ≥ 90 px mép; Q06 thẻ X 86 ± 10) */}
      <div ref={box} style={{display: 'inline-block', background: look.WARM_WHITE, padding: '4px 14px 6px', borderRadius: 4, borderLeft: `6px solid ${look.ACCENT_BRIGHT}`}}>
        <GuText id="card-name" role="name" size={36} font="body" weight={600} text={name} color={look.WARM_BLACK} shadow={false} inFrame={0} align="left" />
      </div>
      <div style={{marginTop: 6}}>
        <GuText id="card-role" role="role" size={TYPE.role} font="body" weight={400} text={title} dim={0.8} inFrame={0} align="left" />
      </div>
    </div>
  );
};
/** M2 (kin2): nhãn «BẪY 1/2» góc trên trái, đứng yên suốt đoạn bẫy (anh duyệt KICH-HINH 06/12). v4: viên than, viền + chữ đỏ preset. */
const BAY = bayJ as unknown as Record<string, string>;
const BayTag: React.FC<{n: string}> = ({n}) => (
  <div style={{position: 'absolute', left: 64, top: 150, padding: '12px 28px', borderRadius: 999, background: PRESET.ACC}}>
    <GuText id={`bay${n}`} role="label" size={42} font="accent" weight={800} color={PRESET.INK} shadow={false} inFrame={0} text={`Bẫy ${n}`} />
  </div>
);
const ARollText: React.FC<{s: PScene; o?: AOpt}> = ({s, o = {}}) => {
  // v6 (07/12, K4 anh soi v5: lớp tối đè cằm, đo 66 % ở cằm): lớp tối bắt đầu 40 px trên cằm của cảnh, chuyển trong 200 px
  // → ở cằm ≈ 3 %, đủ đậm từ ~cằm + 100 px (dưới khối chữ). Bản v5: GRAD/HOOK_GRAD top Y 48–50 %, span 480.
  const g0 = o.grad ?? GRAD;
  const g = {...g0, top: Math.max(g0.top, chinOf(s) - 40), span: 200};
  const sol = solveText(s, o);
  const oo: AOpt = {...o, accent: o.accent ?? sol.accent, chinY: o.chinY ?? sol.chinY};
  const over = (
    <>
      <BottomGradient top={g.top} span={g.span} strength={g.strength} />
      <Blocks s={s}>
        {(b, i) => {
          const sp = stackProps(s, b, i, oo);
          return (
            <>
              {UNDERLINE_AROLL && !o.hook?.includes(i) ? <Underline s={s} b={b} props={sp} k={i} /> : null}
              <SpeechStack {...sp} />
            </>
          );
        }}
      </Blocks>
      {s.card ? <AuthorTag name={s.card.name} title={s.card.title} cy={CARD_Y} /> : null}
      {BAY[String(s.n)] ? <BayTag n={BAY[String(s.n)]} /> : null}
    </>
  );
  if (o.ghost) {
    // IMG2 (v3): chữ "ma" sau người — footage → chữ lớn → lớp người alpha → chữ lời nói. Bật đúng lúc nói từ đích.
    const at = s.spoken.find((x) => x.w.toLowerCase().startsWith(o.ghost!.word))?.f ?? s.from;
    return (
      <BehindSubjectText id={`g${s.n}`} text={o.ghost.text} aroll={footSrc(s)} person={PERSON} startFrom={s.from} punch={1}
        y={430} size={420} atMs={((at - s.from) / 30) * 1000}>{/* v4: Q04 đỉnh chữ ≥ 180 px (v3: 137 px) */}
        {over}
      </BehindSubjectText>
    );
  }
  return (
    <AbsoluteFill>
      <Foot s={s} cut={o.cut} />
      {WALLDIM ? <WallDim /> : null}
      {over}
    </AbsoluteFill>
  );
};
const aroll = (o: AOpt = {}): React.FC<{s: PScene}> => ({s}) => <ARollText s={s} o={o} />;

const SCENES: Record<number, React.FC<{s: PScene}>> = {};
const FS_T: Record<string, React.FC<{s: PScene}>> = {};
// v2 (task lg-thu2c): 3 cảnh B-roll VẼ BẰNG REMOTION, mỗi cảnh một vật một hành động (bảng cảnh Team đã chốt).
// Vẫn bọc trong FsT → có thẻ người nói 900×500 ở đáy + chữ theo lời như mọi FS-T (ô Bố cục ghi `thẻ người nói`).
const FSMAP = fsmapJ as unknown as Record<string, string>; // kin2: số cảnh → tên cảnh đồ hoạ trong Fs.tsx (sinh từ canh.py)
const BROLL_V2: Record<number, React.FC<{s: PScene}>> = Object.fromEntries(Object.entries(FSMAP).map(([n, k]) => [Number(n), KC[k] ?? FS_KIN2[k]]));
for (const s of P.scenes) {
  const Fs = FS_T[s.code];
  const Br = BROLL_V2[s.n];
  // B-roll vẽ bằng mã phải XÉT TRƯỚC FS_T: cả 3 cảnh đó mang mã FS3 (có thẻ người nói) nên nếu xét FS_T trước sẽ lấy nhầm FsSaoKe2.
  SCENES[s.n] = Br ? ({s}) => <FsT s={s} Fs={Br} /> : Fs ? ({s}) => <FsT s={s} Fs={Fs} /> : aroll();
}
SCENES[1] = aroll({cut: 'soft', hook: [0], grad: HOOK_GRAD});
// v6 (07/12, anh: «ít nhất 1 B-roll Flow» + «ít nhất 1 B-roll toàn màn hình»): cảnh 30 «ảo tưởng đó là tiền của mình» = FS toàn khung,
// không thẻ người nói. Nguồn gemini-flow (project Long-Sokinl): ảnh tĩnh nano-pro work/flow/still/aotuong-a.png → clip Veo i2v khi anh duyệt.
// Phóng 1,12 neo mép trên để cắt dấu Gemini/Veo góc dưới phải. FLOW_CLIP=false: dùng ảnh tĩnh, đẩy máy chậm (lý do: dồn mắt vào gương).
const FLOW_CLIP = false;
const FsFlow: React.FC<{s: PScene}> = ({s}) => {
  const f = useCurrentFrame();
  const z = FLOW_CLIP ? 1.12 : interpolate(f, [0, s.dur], [1.12, 1.2]);
  const st: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: '42% 30%'};
  return (
    <AbsoluteFill style={{background: PRESET.BG, overflow: 'hidden'}}>
      {FLOW_CLIP ? <OffthreadVideo src={staticFile('kin2/flow-aotuong.mp4')} muted style={st} /> : <Img src={staticFile('kin2/flow-aotuong.png')} style={st} />}
      <ChuCum s={s} />
    </AbsoluteFill>
  );
};
SCENES[30] = FsFlow; // hook kin2: khối 1 kiểu hook, không chữ sau người (chưa có lớp người alpha)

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

export const Kin2Main: React.FC = () => {
  setVideoFont(BE_VIET_VIDEO);
  useLayoutEffect(() => () => setVideoFont(null), []);
  return (
    <LookProvider look={LOOK_V4}>
      <Stage />
    </LookProvider>
  );
};
export const KIN2_FRAMES = P.total;
