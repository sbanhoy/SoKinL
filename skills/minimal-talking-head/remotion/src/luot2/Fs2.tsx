// luot2/Fs2.tsx — các cảnh toàn màn hình NỀN KEM của lượt 2 (dòng 08, 10, 12, 15, 18, 20, 26, 37) + thẻ kết (45) + thẻ nổi M2 trên A-roll.
// Căn cứ: work/p2/thiet_ke_luot2.md §2–4, work/planning_document.md (cột Bố cục / Chuyển động), brief_p3_luot2.md (điều phối D2, 30/11).
// Nền kem + phép trôi 2 % + nhoè vào lớp hình 200 ms: dùng lại <CreamStage> của lượt 1 (luot1/Fs5.tsx, KHÔNG sửa) — hai lớp, chữ không nhoè.
// Màu: 4 token qua useLook() + L12 (plan.json look.l12). Chữ: mọi chữ qua <GuText>; đồ hoạ khai qua useGraphicLayer. Font: Be Vietnam Pro (setVideoFont ở Main).
// Số tiền TRÊN ĐỒ HOẠ viết đủ kiểu Việt (D2 mục 3): 30.000.000đ · 1.500.000đ · 28.500.000đ · +900.000đ · 29.400.000đ; chữ tiêu đề giữ dạng lời nói.
// QUYẾT ĐỊNH CỦA SONNET (ngoài Rule Book): ghi ở chú thích từng chỗ, tổng hợp ở RESULT_p3.md.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {GuBlock, useGraphicLayer} from '../gu/manifest';
import {FloatingCard} from '../gu/Overlays';
import {stackLayout} from '../gu/SpeechBlock';
import {GuText} from '../gu/Text';
import {alpha, EASE, FONT, fr, H, LH_ACCENT, LH_LEAD, mix, MS, ramp, TYPE, useLook, W} from '../gu/tokens';
import {CreamStage} from '../luot1/Fs5';
import {blockWordAbs, GOLD, L12, P, PBlock, PScene, rel, spokenAbs, stackLines, X, Y} from './common';

const TEXT_L = 92; // mép trái khối chữ (X 8,5 %: ≥ lề V01 90 px)
const LEAD_DIM = 0.8; // chữ dẫn trên kem: WARM_BLACK độ rõ ≥ 72 % → ≥ 7:1
const TITLE_CY = Y(0.245); // tiêu đề FS: Y 19–30 % (bản kế hoạch dòng 08/10)
const ALREADY = -7; // khung vào "đã hiện từ trước" (chữ / hàng đã ở trạng thái cuối ngay khung 0 của cảnh — không nhấp nháy lúc cắt)

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const fmtVN = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// ───────────────────────── tiêu đề trên kem
/** Khối chữ tiêu đề trên kem: dẫn WARM_BLACK 400 (độ rõ LEAD_DIM), nhấn ACCENT_DARK 800 (thiết kế §2); hình học tầng theo stackLayout (F10). */
const Title: React.FC<{s: PScene; b: PBlock; k: number; accent?: number; cy?: number; align?: 'left' | 'center'}> = ({s, b, k, accent = TYPE.fsTitle, cy = TITLE_CY, align = 'left'}) => {
  const look = useLook();
  const lines = stackLines(s, b);
  const S = stackLayout({id: `k${k}`, lines, accentSize: accent, minAccent: 64, centerY: cy, chinY: 0, maxBottom: H});
  let nl = 0, na = 0;
  return (
    <div style={{position: 'absolute', left: align === 'left' ? TEXT_L : 0, top: S.top, width: align === 'center' ? W : undefined, textAlign: align}}>
      <div style={{display: 'inline-flex', flexDirection: 'column', alignItems: align === 'center' ? 'center' : 'flex-start', textAlign: 'left'}}>
        {lines.map((ln, i) => {
          const l = S.lines[i];
          const mt = i === 0 ? 0 : S.baseY[i] - l.asc - (S.baseY[i - 1] + S.lines[i - 1].dsc);
          return (
            <div key={i} style={{height: l.h, marginTop: mt, display: 'flex', alignItems: 'baseline', columnGap: S.gap}}>
              {ln.segs.map((sg, j) =>
                sg.role === 'accent' ? (
                  <GuText key={j} id={`k${k}-accent${na++ || ''}`} role="fsTitle" size={S.accentSize} font="accent" weight={FONT.accentWeight} lineHeight={LH_ACCENT}
                    words={sg.words} color={look.ACCENT_DARK} shadow={false} fadeMs={MS.itemIn} align="left" />
                ) : (
                  <GuText key={j} id={`k${k}-lead${nl++ || ''}`} role="lead" size={TYPE.lead} font="body" weight={FONT.leadWeightBusy} lineHeight={LH_LEAD}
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
/** Mọi khối chữ của cảnh, thay tại chỗ (GuBlock); khối đầu có từ khung 0, khối cuối giữ tới hết cảnh. */
const Titles: React.FC<{s: PScene; accent?: number; cy?: number; align?: 'left' | 'center'}> = ({s, accent, cy, align}) => (
  <>
    {s.blocks.map((b, i) => (
      <GuBlock key={i} from={i === 0 ? 0 : rel(s, b.from)} to={i === s.blocks.length - 1 ? s.dur : rel(s, b.to)}>
        <Title s={s} b={b} k={i + 1} accent={accent} cy={cy} align={align} />
      </GuBlock>
    ))}
  </>
);

/** Chú thích nhỏ cuối đồ hoạ: "*ví dụ minh hoạ" (+ "· lãi tuỳ ngân hàng"). WARM_BLACK độ rõ 0,7, cỡ 28 (F08 ≥ 26). */
const Footnote: React.FC<{text: string; y?: number}> = ({text, y = Y(0.72)}) => {
  const look = useLook();
  return (
    <div style={{position: 'absolute', left: 0, width: W, top: y, textAlign: 'center'}}>
      <GuText id="foot" role="caption" size={28} font="body" weight={FONT.leadWeightBusy} color={look.WARM_BLACK} dim={0.7} tracking="0em" text={text} inFrame={ALREADY} shadow={false} />
    </div>
  );
};

/** Chip "minh hoạ" (viên viền ACCENT_DARK, chữ WARM_BLACK 26 px): đặt ở góc vật minh hoạ. (right, top) = mép phải, mép trên. */
const Chip: React.FC<{id: string; right: number; top: number; inFrame?: number}> = ({id, right, top, inFrame = ALREADY}) => {
  const look = useLook();
  const ref = useGraphicLayer(`${id}-box`, 'chip');
  return (
    <div ref={ref} style={{position: 'absolute', left: right - 150, top, width: 150, height: 40, borderRadius: 20, boxSizing: 'border-box',
      border: `2px solid ${alpha(look.ACCENT_DARK, 0.55)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: alpha(look.WARM_WHITE, 0.7)}}>
      <GuText id={id} role="label" size={TYPE.min} font="body" weight={FONT.strongWeight} color={look.WARM_BLACK} dim={0.8} tracking="0em" lineHeight={1} text="minh hoạ" inFrame={inFrame} shadow={false} />
    </div>
  );
};

// ───────────────────────── bộ đếm số lớn (cán đích)
/** Số lớn đếm lên: `final` là chuỗi cuối (vd "1.500.000đ", "28–30 %*"); mỗi cụm chữ số + dấu chấm là một số đếm từ fromValues[i] (mặc định 0)
 *  tới giá trị của chính cụm đó. Vẽ MỌI ký tự của chuỗi cuối ngay từ đầu (số chữ số cố định, mỗi chữ số một ô rộng digitW em → không rung),
 *  chữ số đầu còn là 0 thì ẩn. Manifest ghi `text` = chuỗi cuối. */
const CountNumber: React.FC<{id: string; final: string; at: number; ms?: number; fromValues?: number[]; cy: number; size: number; color: string; hold?: number; dur: number; step?: number}> = (p) => {
  const frame = useCurrentFrame();
  const def = FONT.accent;
  // cán đích 1000–1500 ms (countSettle), nhưng cảnh ngắn thì rút lại để còn giữ số ≥ 300 ms (countHold) trước khi cắt
  const room = ((p.dur - p.at) / 30) * 1000 - MS.countHold - 100;
  const ms = Math.max(300, Math.min(p.ms ?? 1000, room));
  const k = ramp(frame, p.at, ms, EASE.outCubic);
  const runs = p.final.match(/[\d.]+/g) ?? [];
  const targets = runs.map((r) => parseInt(r.replace(/\./g, ''), 10));
  let ri = -1;
  let inRun = false;
  const out: React.ReactNode[] = [];
  const chars = Array.from(p.final);
  const runInfo: {digits: string; shownFrom: number}[] = targets.map((t, i) => {
    const from = p.fromValues?.[i] ?? 0;
    const raw = from + (t - from) * k;
    const stp = p.step ?? 1; // tiền: mỗi khung là số hợp lệ, làm tròn về bội step (10.000đ) — không có số lẻ giữa chừng
    const v = k >= 1 ? t : Math.round(raw / stp) * stp;
    const n = String(t).length;
    return {digits: String(Math.round(v)).padStart(n, '0'), shownFrom: 0};
  });
  let di = 0; // chỉ số chữ số trong cụm hiện tại
  chars.forEach((c, i) => {
    const isNum = /[\d.]/.test(c);
    if (isNum && !inRun) {
      inRun = true;
      ri++;
      di = 0;
    }
    if (!isNum) inRun = false;
    if (isNum) {
      const info = runInfo[ri];
      const nDigits = info.digits.length;
      if (c === '.') {
        // dấu chấm hiện khi chữ số đứng ngay trước nó đã hiện (không còn là số 0 đứng đầu)
        const lead = info.digits.search(/[1-9]/);
        const vis = lead >= 0 && lead < di;
        out.push(<span key={i} style={{opacity: vis ? 1 : 0}}>.</span>);
      } else {
        const d = info.digits[di];
        const lead = info.digits.search(/[1-9]/);
        const vis = di >= (lead < 0 ? nDigits - 1 : lead); // chữ số cuối luôn hiện (không bao giờ trống hẳn)
        out.push(<span key={i} style={{display: 'inline-block', width: `${def.digitW}em`, textAlign: 'center', opacity: vis ? 1 : 0}}>{d}</span>);
        di++;
      }
    } else {
      out.push(<span key={i}>{c}</span>);
    }
  });
  return (
    <div style={{position: 'absolute', left: 0, width: W, top: p.cy - p.size / 2, textAlign: 'center', opacity: frame < p.at ? 0 : 1}}>
      <GuText id={p.id} role="number" size={p.size} font="accent" weight={FONT.accentWeight} lineHeight={1} color={p.color} text={p.final} inFrame={p.at} shadow={false} render={out} />
    </div>
  );
};

/** Số lớn KHÔNG đếm: bật vào (phóng 90 → 100 % + mờ → rõ 200 ms) đúng lúc nói — dùng cho "28–30 %*" (khoảng, không phải số đếm được). */
const PopNumber: React.FC<{id: string; text: string; at: number; cy: number; size: number; color: string; until?: number}> = (p) => {
  const frame = useCurrentFrame();
  const k = ramp(frame, p.at, MS.itemIn);
  if (p.until !== undefined && frame >= p.until) return null; // đổi giá trị = thay TẠI CHỖ (không lăn, không chồng)
  return (
    <div style={{position: 'absolute', left: 0, width: W, top: p.cy - p.size / 2, textAlign: 'center', opacity: k, transform: `scale(${(0.96 + 0.04 * k).toFixed(4)})`, transformOrigin: '50% 50%'}}>
      <GuText id={p.id} role="number" size={p.size} font="accent" weight={FONT.accentWeight} lineHeight={1} color={p.color} text={p.text} inFrame={p.at} shadow={false} />
    </div>
  );
};
// ───────────────────────── A01 — thẻ tin nhắn sao kê CHUNG CHUNG (dòng 08, 10)
const CARD = {x: X(0.14), w: X(0.72), top: Y(0.33), h: Y(0.24)}; // v5: bỏ dòng "Hạn thanh toán ngày 15" (không có trong lời) → thẻ thấp còn 2 hàng // bản kế hoạch: rộng 72 % W, Y 33–66 %
const STMT_ROWS = [
  {label: 'Dư nợ', value: '30.000.000đ'},
  {label: 'Thanh toán tối thiểu', value: '1.500.000đ'},
];
const StatementCard: React.FC<{s: PScene; enterAt: number; lit?: {at: number; shineAt: number}}> = ({s, enterAt, lit}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const ref = useGraphicLayer('stmt', 'card');
  const p = ramp(frame, enterAt, 600, EASE.outExpo); // thẻ vào chỗ 600 ms outExpo (T/FS3: không trượt từ mép → trượt lên 70 px từ dưới)
  const t = clamp01(frame / Math.max(1, s.dur - 1));
  const z = 1 + 0.025 * t; // trôi chậm 2–3 % tới hết cảnh
  const HEAD = 96, ROW = (CARD.h - HEAD - 28) / 2;
  const sweep = lit ? ramp(frame, lit.at, MS.sweep) : 0; // hộp vàng quét trái → phải 300 ms outCubic (nền vào trước chữ ~100 ms)
  const shine = lit ? ramp(frame, lit.shineAt, 250, EASE.linear) : 0; // vệt sáng quét 1 lần 250 ms
  const inF = Math.round(enterAt);
  return (
    <div ref={ref} style={{position: 'absolute', left: CARD.x, top: CARD.top + (1 - p) * 70, width: CARD.w, height: CARD.h, opacity: p, transform: `scale(${z.toFixed(5)})`, transformOrigin: '50% 50%',
      borderRadius: 28, background: look.WARM_WHITE, boxShadow: `0 28px 60px ${alpha(look.WARM_BLACK, 0.2)}, inset 0 0 0 2px ${alpha(look.ACCENT_DARK, 0.14)}`}}>
      {/* đầu thẻ: tên loại tin nhắn chung chung (KHÔNG tên / logo ngân hàng, KHÔNG giả giao diện app thật) */}
      <div style={{position: 'absolute', left: 44, top: 0, height: HEAD, display: 'flex', alignItems: 'center'}}>
        <GuText id="stmt-head" role="label" size={TYPE.role} font="body" weight={FONT.strongWeight} color={look.WARM_BLACK} dim={0.7} tracking="0.02em" text="Tin nhắn sao kê thẻ" inFrame={inF} shadow={false} align="left" />
      </div>
      <div style={{position: 'absolute', left: 44, right: 44, top: HEAD, height: 2, background: alpha(look.ACCENT_DARK, 0.16)}} />
      {STMT_ROWS.map((r, i) => {
        const top = HEAD + 14 + i * ROW;
        const isLit = lit && i === 1;
        return (
          <div key={i} style={{position: 'absolute', left: 16, right: 16, top, height: ROW - 6}}>
            {isLit ? (
              <>
                <div style={{position: 'absolute', inset: 0, borderRadius: 20, clipPath: `inset(0 ${((1 - sweep) * 100).toFixed(2)}% 0 0 round 20px)`,
                  background: `linear-gradient(180deg, ${GOLD.hi} 0%, ${GOLD.lo} 100%)`}} />
                {shine > 0 && shine < 1 ? (
                  <div style={{position: 'absolute', top: 0, bottom: 0, left: `${(shine * 130 - 15).toFixed(1)}%`, width: '14%', borderRadius: 20,
                    background: `linear-gradient(90deg, ${alpha(look.WARM_WHITE, 0)}, ${alpha(look.WARM_WHITE, 0.55)}, ${alpha(look.WARM_WHITE, 0)})`}} />
                ) : null}
              </>
            ) : null}
            <div style={{position: 'absolute', left: 28, top: 12}}>
              <GuText id={`stmt-l${i}`} role="label" size={TYPE.role + 2} font="body" weight={FONT.leadWeightBusy} color={look.WARM_BLACK} dim={isLit ? 0.9 : 0.7} tracking="0em" text={r.label} inFrame={inF} shadow={false} align="left" />
            </div>
            <div style={{position: 'absolute', left: 28, top: 52}}>
              <GuText id={`stmt-v${i}`} role="number" size={60} font="accent" weight={FONT.accentWeight} lineHeight={1.1} color={look.WARM_BLACK} text={r.value} inFrame={inF} shadow={false} align="left" />
            </div>
          </div>
        );
      })}
      <Chip id="stmt-chip" right={CARD.w - 28} top={28} inFrame={inF} />
    </div>
  );
};

export const S08: React.FC<{s: PScene}> = ({s}) => {
  const enterAt = Math.max(0, rel(s, spokenAbs(8, 'tin')));
  return (
    <CreamStage dur={s.dur} text={<><Titles s={s} /><Footnote text="*ví dụ minh hoạ" /></>}>
      <StatementCard s={s} enterAt={enterAt} />
    </CreamStage>
  );
};
export const S10: React.FC<{s: PScene}> = ({s}) => {
  const toi = rel(s, spokenAbs(10, 'tối')), thieu = rel(s, spokenAbs(10, 'thiểu'));
  return (
    <CreamStage dur={s.dur} text={<><Titles s={s} /><Footnote text="*ví dụ minh hoạ" /></>}>
      <StatementCard s={s} enterAt={ALREADY} lit={{at: toi - Math.round(fr(MS.bgBeforeText)), shineAt: thieu}} />
    </CreamStage>
  );
};

// ───────────────────────── M1 — thanh nợ (A02): cùng vị trí, cùng tỉ lệ ở mọi lần
const BAR = {x: X(0.1), w: X(0.8), h: Y(0.05), cy: Y(0.44)}; // thanh ngang rộng 80 % W, cao 5 % H, Y 44 % = 30 triệu
const BAR_TOP = BAR.cy - Math.round(BAR.h / 2);
const PER_M = BAR.w / 30; // px mỗi triệu
const PIECE_W = Math.round(1.5 * PER_M); // 5 % = 1,5 triệu
const BASE_W = BAR.w - PIECE_W; // 28,5 triệu
const INT_W = Math.round(0.9 * PER_M); // đoạn lãi 900 ngàn
const R = 28; // bo góc đầu thanh

const BarSeg: React.FC<{id: string; x: number; w: number; top?: number; h?: number; color: string; rl?: number; rr?: number; op?: number; dy?: number}> = (p) => {
  const ref = useGraphicLayer(p.id, 'bar');
  const h = p.h ?? BAR.h;
  return (
    <div ref={ref} style={{position: 'absolute', left: p.x, top: (p.top ?? BAR_TOP) + (p.dy ?? 0), width: Math.max(0, p.w), height: h, background: p.color,
      borderRadius: `${p.rl ?? 0}px ${p.rr ?? 0}px ${p.rr ?? 0}px ${p.rl ?? 0}px`, opacity: p.op ?? 1}} />
  );
};
/** Nhãn WARM_WHITE trong thanh nợ (đồ hoạ tính là nhãn, F07 30–46). centerX = tâm ngang của nhãn. */
const BarLabel: React.FC<{id: string; text: string; centerX: number; op?: number; inFrame?: number}> = ({id, text, centerX, op = 1, inFrame = ALREADY}) => {
  const look = useLook();
  return (
    <div style={{position: 'absolute', left: centerX - 300, width: 600, top: BAR.cy - 30, height: 60, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: op}}>
      <GuText id={id} role="label" size={TYPE.label + 4} font="accent" weight={FONT.accentWeight} lineHeight={1.2} tracking="-0.01em" color={look.WARM_WHITE} text={text} inFrame={inFrame} shadow={false} />
    </div>
  );
};
/** Nhãn WARM_BLACK trên đoạn nhỏ (+900.000đ), căn phải vào mép phải thanh, nằm trên thanh. */
const PieceTag: React.FC<{id: string; text: string; op: number; inFrame: number}> = ({id, text, op, inFrame}) => {
  const look = useLook();
  return (
    <div style={{position: 'absolute', left: BAR.x + BAR.w - 520, width: 520, top: BAR_TOP - 74, display: 'flex', justifyContent: 'flex-end', opacity: op}}>
      <GuText id={id} role="label" size={TYPE.label + 4} font="accent" weight={FONT.accentWeight} lineHeight={1.2} color={look.WARM_BLACK} text={text} inFrame={inFrame} shadow={false} align="right" />
    </div>
  );
};
const NUM_CY = Y(0.62); // số lớn căn giữa Y 62 %
const NUM_SIZE = 120; // "28.500.000đ" ≈ 6,8 em ≈ 816 px ≤ 864 (V05) — bảng F07: số lớn 110–180

export const S12: React.FC<{s: PScene}> = ({s}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const five = rel(s, spokenAbs(12, '5')); // "5" → đoạn 5 % tách ra
  const tr = rel(s, spokenAbs(12, 'triệu'));
  const split = ramp(frame, five, 500);
  const tint = mix(look.ACCENT_DARK, GOLD.lo, split);
  return (
    <CreamStage dur={s.dur} text={<><Titles s={s} /><Footnote text="*ví dụ minh hoạ" /></>}>
      <BarSeg id="bar-a" x={BAR.x} w={BASE_W} color={look.ACCENT_DARK} rl={R} rr={0} />
      <BarSeg id="bar-cut" x={BAR.x + BASE_W + split * 14} w={PIECE_W} color={tint} rl={0} rr={R} dy={-split * 64} />
      <BarLabel id="bar-lab" text="30.000.000đ" centerX={BAR.x + BASE_W / 2} />
      <PopNumber id="num" text="1.500.000đ" at={tr} cy={NUM_CY} size={NUM_SIZE} color={look.ACCENT_DARK} />
    </CreamStage>
  );
};

export const S15: React.FC<{s: PScene}> = ({s}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const con = rel(s, spokenAbs(15, 'còn')), n28 = rel(s, spokenAbs(15, '28')), trieu = rel(s, spokenAbs(15, 'triệu'));
  const fly = ramp(frame, con, 500); // đoạn 1,5 triệu bay ra phải 500 ms outCubic
  const shrink = ramp(frame, n28, 700, EASE.inOutCubic); // thanh co về 28,5 triệu 700 ms
  const swap = ramp(frame, n28, 250, EASE.linear);
  return (
    <CreamStage dur={s.dur} text={<><Titles s={s} /><Footnote text="*ví dụ minh hoạ" /></>}>
      <BarSeg id="bar-a" x={BAR.x} w={BASE_W} color={look.ACCENT_DARK} rl={R} rr={R * shrink} />
      <BarSeg id="bar-cut" x={BAR.x + BASE_W + fly * 260} w={PIECE_W} color={mix(look.ACCENT_DARK, GOLD.lo, fly)} rl={0} rr={R} op={1 - fly} dy={-fly * 40} />
      <BarLabel id="bar-lab" text="30.000.000đ" centerX={BAR.x + BASE_W / 2} op={1 - swap} />
      <PopNumber id="num" text="28.500.000đ" at={trieu} cy={NUM_CY} size={NUM_SIZE} color={look.ACCENT_DARK} />
    </CreamStage>
  );
};

export const S18: React.FC<{s: PScene}> = ({s}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const n28 = rel(s, spokenAbs(18, '28')), n900 = rel(s, spokenAbs(18, '900'));
  const grow = ramp(frame, n900 - Math.round(fr(MS.bgBeforeText)), 600, EASE.outExpo); // đoạn lãi mọc 600 ms outExpo (nền trước nhãn ~100 ms)
  const swap = ramp(frame, n900 - 4, 250, EASE.linear); // số lớn 28.500.000đ → +900.000đ
  const drift = 1 + 0.02 * clamp01(frame / Math.max(1, s.dur - 1));
  void drift;
  return (
    <CreamStage dur={s.dur} text={<><Titles s={s} /><Footnote text="*ví dụ minh hoạ · lãi tuỳ ngân hàng" /></>}>
      <BarSeg id="bar-a" x={BAR.x} w={BASE_W} color={look.ACCENT_DARK} rl={R} rr={0} />
      <BarSeg id="bar-int" x={BAR.x + BASE_W} w={INT_W * grow} color={GOLD.lo} rl={0} rr={R} />
      <PopNumber id="num" text="28.500.000đ" at={n28} until={n900 - 1} cy={NUM_CY} size={NUM_SIZE} color={look.ACCENT_DARK} />
      <PopNumber id="num2" text="+900.000đ" at={n900} cy={NUM_CY} size={NUM_SIZE} color={look.ACCENT_DARK} />
    </CreamStage>
  );
};

export const S20: React.FC<{s: PScene}> = ({s}) => {
  const look = useLook();
  const n29 = rel(s, spokenAbs(20, '29'));
  return (
    <CreamStage dur={s.dur} text={<><Titles s={s} /><Footnote text="*ví dụ minh hoạ · lãi tuỳ ngân hàng" /></>}>
      <BarSeg id="bar-a" x={BAR.x} w={BASE_W} color={look.ACCENT_DARK} rl={R} rr={0} />
      <BarSeg id="bar-int" x={BAR.x + BASE_W} w={INT_W} color={GOLD.lo} rl={0} rr={R} />
      <PieceTag id="tag-int" text="+900.000đ" op={1} inFrame={ALREADY} />
      <PopNumber id="num" text="29.400.000đ" at={Math.max(0, n29)} cy={NUM_CY} size={NUM_SIZE} color={look.ACCENT_DARK} />
    </CreamStage>
  );
};

// ───────────────────────── A03 — 3 viên thẻ nhựa (dòng 26)
const CARD_W = 250, CARD_H = 158;
const TIERS = [
  {name: 'Classic', xp: 0.22, say: 'classic'},
  {name: 'Gold', xp: 0.5, say: 'gold'},
  {name: 'Platinum', xp: 0.78, say: 'platinum'},
];
const PlasticCard: React.FC<{id: string; i: number; at: number}> = ({id, i, at}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const ref = useGraphicLayer(id, 'plastic-card');
  const p = ramp(frame, at, MS.itemIn); // phóng 90 → 100 % + mờ → rõ 200 ms
  const cx = X(TIERS[i].xp), cy = Y(0.37);
  // 3 mặt thẻ chỉ dùng 4 token + L12: classic = ACCENT_DARK 45 % trên kem · gold = GOLD_HI → GOLD_LO · platinum = ACCENT_DARK đặc (QUYẾT ĐỊNH CỦA SONNET)
  const face =
    i === 0 ? `linear-gradient(135deg, ${mix(L12.CREAM, look.ACCENT_DARK, 0.38)}, ${mix(L12.CREAM, look.ACCENT_DARK, 0.55)})`
    : i === 1 ? `linear-gradient(135deg, ${GOLD.hi}, ${GOLD.lo})`
    : `linear-gradient(135deg, ${mix(look.ACCENT_DARK, look.WARM_BLACK, 0.12)}, ${look.ACCENT_DARK})`;
  const chip = i === 2 ? alpha(look.WARM_WHITE, 0.55) : alpha(look.WARM_BLACK, 0.28);
  return (
    <>
      <div ref={ref} style={{position: 'absolute', left: cx - CARD_W / 2, top: cy - CARD_H / 2, width: CARD_W, height: CARD_H, borderRadius: 18, background: face,
        opacity: p, transform: `scale(${(0.9 + 0.1 * p).toFixed(4)})`, boxShadow: `0 18px 40px ${alpha(look.WARM_BLACK, 0.22)}, inset 0 0 0 2px ${alpha(look.WARM_WHITE, 0.25)}`}}>
        <div style={{position: 'absolute', left: 22, top: 26, width: 44, height: 34, borderRadius: 7, background: chip}} />
        <div style={{position: 'absolute', left: 22, bottom: 24, width: 120, height: 8, borderRadius: 4, background: alpha(look.WARM_WHITE, i === 0 ? 0.5 : 0.35)}} />
        <div style={{position: 'absolute', left: 22, bottom: 44, width: 80, height: 8, borderRadius: 4, background: alpha(look.WARM_WHITE, i === 0 ? 0.5 : 0.35)}} />
      </div>
      <div style={{position: 'absolute', left: cx - 150, width: 300, top: cy + CARD_H / 2 + 16, textAlign: 'center', opacity: p}}>
        <GuText id={`${id}-name`} role="label" size={TYPE.label - 2} font="body" weight={FONT.strongWeight} color={look.WARM_BLACK} dim={0.88} tracking="-0.01em" text={TIERS[i].name} inFrame={at} shadow={false} />
      </div>
    </>
  );
};
export const S26: React.FC<{s: PScene}> = ({s}) => {
  const look = useLook();
  const gold = rel(s, spokenAbs(26, 'gold')), plat = rel(s, spokenAbs(26, 'platinum')), n28 = rel(s, spokenAbs(26, '28'));
  const k = ramp(useCurrentFrame(), n28, Math.max(300, Math.min(1000, ((s.dur - n28) / 30) * 1000 - 400)), EASE.outCubic);
  void k;
  return (
    <CreamStage dur={s.dur} text={<>
      <Titles s={s} />
      <Footnote text="*tuỳ ngân hàng, tuỳ loại thẻ · ví dụ minh hoạ" y={Y(0.74)} />
    </>}>
      <PlasticCard id="c-classic" i={0} at={ALREADY} />
      <PlasticCard id="c-gold" i={1} at={gold} />
      <PlasticCard id="c-plat" i={2} at={plat} />
      <Chip id="cards-chip" right={X(0.88)} top={Y(0.37) - CARD_H / 2 - 62} />
      <PopNumber id="num" text="28–30 %*" at={n28} cy={Y(0.58)} size={156} color={look.ACCENT_DARK} />
    </CreamStage>
  );
};

// ───────────────────────── A04 — "Sao kê 5 triệu → trả 7 · 10 · 20 triệu" (dòng 37)
const PILL_X = X(0.54), PILL_W = X(0.92) - X(0.54), PILL_H = 120, PILL_GAP = 30, PILL_TOP = Y(0.4);
export const S37: React.FC<{s: PScene}> = ({s}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const n5 = rel(s, spokenAbs(37, '5')), tra = rel(s, spokenAbs(37, 'trả')), at = [rel(s, spokenAbs(37, '7')), rel(s, spokenAbs(37, '10')), rel(s, spokenAbs(37, '20'))];
  const lit = ramp(frame, n5, 200);
  const arrow = ramp(frame, at[0] - 6, MS.strokeShort);
  const leftRef = useGraphicLayer('stmt5', 'card');
  const vals = ['7 triệu', '10 triệu', '20 triệu'];
  return (
    <CreamStage dur={s.dur} text={<>
      <Titles s={s} accent={70} />
      <Footnote text="*ví dụ minh hoạ" />
      <M2Card s={s} />
    </>}>
      {/* thẻ nhỏ "Sao kê": số lớn 5 triệu, bật sáng 200 ms lúc "5" */}
      <div ref={leftRef} style={{position: 'absolute', left: TEXT_L, top: PILL_TOP, width: X(0.46) - TEXT_L, height: Y(0.12), borderRadius: 24, background: look.WARM_WHITE,
        boxShadow: `0 22px 50px ${alpha(look.WARM_BLACK, 0.18)}, inset 0 0 0 2px ${alpha(look.ACCENT_DARK, 0.14)}`}}>
        <div style={{position: 'absolute', left: 36, top: 24}}>
          <GuText id="stmt5-label" role="label" size={TYPE.role + 2} font="body" weight={FONT.strongWeight} color={look.WARM_BLACK} dim={0.7} tracking="0.02em" text="Sao kê" inFrame={ALREADY} shadow={false} align="left" />
        </div>
        <div style={{position: 'absolute', left: 36, top: 76, opacity: 0.55 + 0.45 * lit}}>
          <GuText id="stmt5-value" role="number" size={96} font="accent" weight={FONT.accentWeight} lineHeight={1.1} color={look.ACCENT_DARK} text="5 triệu" inFrame={ALREADY} shadow={false} align="left" />
        </div>
      </div>
      {/* mũi tên mảnh 3 px ACCENT_DARK từ thẻ sao kê sang 3 viên (200 ms, lúc "trả") */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <g opacity={frame < tra ? 0 : 1}>
          <line x1={X(0.465)} y1={PILL_TOP + 115} x2={X(0.465) + 50 * arrow} y2={PILL_TOP + 115} stroke={look.ACCENT_DARK} strokeWidth={3} strokeLinecap="round" />
          <path d={`M ${X(0.465) + 50 * arrow - 12} ${PILL_TOP + 103} L ${X(0.465) + 50 * arrow} ${PILL_TOP + 115} L ${X(0.465) + 50 * arrow - 12} ${PILL_TOP + 127}`} fill="none" stroke={look.ACCENT_DARK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={arrow > 0.8 ? 1 : 0} />
        </g>
      </svg>
      {vals.map((v, i) => {
        const p = ramp(frame, at[i], MS.itemIn); // 3 viên so le theo lời: phóng 90 → 100 % + mờ → rõ 200 ms
        return (
          <PillBox key={i} id={`pay${i + 1}`} top={PILL_TOP + i * (PILL_H + PILL_GAP)} p={p} text={v} at={at[i]} size={60 + i * 4} />
        );
      })}
    </CreamStage>
  );
};
const PillBox: React.FC<{id: string; top: number; p: number; text: string; at: number; size: number}> = ({id, top, p, text, at, size}) => {
  const look = useLook();
  const ref = useGraphicLayer(`${id}-box`, 'pill');
  return (
    <div ref={ref} style={{position: 'absolute', left: PILL_X, top, width: PILL_W, height: PILL_H, borderRadius: PILL_H / 2, background: look.ACCENT_DARK, opacity: p,
      transform: `scale(${(0.9 + 0.1 * p).toFixed(4)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 16px 36px ${alpha(look.WARM_BLACK, 0.22)}`}}>
      <GuText id={id} role="label" size={size} font="accent" weight={FONT.accentWeight} lineHeight={1.1} color={look.WARM_WHITE} text={text} inFrame={at} shadow={false} />
    </div>
  );
};

// ───────────────────────── A06 — thẻ kết (dòng 45): CTA nền kem + thanh nợ nhỏ
export const S45: React.FC<{s: PScene}> = ({s}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const draw = ramp(frame, 0, 800); // thanh nợ vẽ trái → phải 800 ms outCubic
  const barW = X(0.3), top = Y(0.3), h = 36;
  const baseW = Math.round(barW * (28.5 / 29.4));
  const ref = useGraphicLayer('end-bar', 'bar');
  const call = s.blocks[0].lines[0].segs.flatMap((g) => g.words.map((w) => w.t)).join(' ');
  const sub = s.blocks[1].lines[0].segs.flatMap((g) => g.words.map((w) => w.t)).join(' ');
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  return (
    <CreamStage dur={s.dur} drift="shrink" tone="cta" text={<>
      <div style={{position: 'absolute', left: 0, width: W, top: Y(0.46) - 56, textAlign: 'center'}}>
        <GuText id="cta-call" role="cta" size={TYPE.fsTitle} font="accent" weight={FONT.accentWeight} lineHeight={1.12} color={look.WARM_BLACK} text={cap(call)} inFrame={Math.round(fr(MS.bgBeforeText))} shadow={false} />
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: Y(0.54) - 31, textAlign: 'center'}}>
        <GuText id="cta-sub" role="contact" size={TYPE.contact} font="body" weight={FONT.leadWeightBusy} lineHeight={1.2} color={look.WARM_BLACK} dim={0.8} tracking="-0.01em" text={cap(sub)} inFrame={Math.round(fr(600))} shadow={false} />
      </div>
    </>}>
      <div ref={ref} style={{position: 'absolute', left: (W - barW) / 2, top, width: barW, height: h, clipPath: `inset(0 ${((1 - draw) * 100).toFixed(2)}% 0 0)`}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: baseW, height: h, background: look.ACCENT_DARK, borderRadius: `${h / 2}px 0 0 ${h / 2}px`}} />
        <div style={{position: 'absolute', left: baseW, top: 0, width: barW - baseW, height: h, background: GOLD.lo, borderRadius: `0 ${h / 2}px ${h / 2}px 0`}} />
      </div>
    </CreamStage>
  );
};

// ───────────────────────── M2 — thẻ nổi "2 cách" trên A-roll / cảnh kem (dòng 31–40)
/** Mốc M2 (khung TUYỆT ĐỐI của video): hàng ① hiện lúc "Một," · chữ ① lúc "trả vô liền" · hàng ② lúc "trả nhiều vô" · hàng ③ lúc "chuyển" · tắt cuối dòng 40. */
const M2_AT = {one: spokenAbs(31, 'một'), oneText: blockWordAbs(34, 'trả'), two: blockWordAbs(36, 'trả'), three: spokenAbs(38, 'chuyển')};
const M2_X = 660, M2_W = 330, M2_TOP = 184; // sát mép trên vùng an toàn V01 để tránh mắt (QUYẾT ĐỊNH CỦA SONNET: ảnh tĩnh thấy thẻ Y 20 % đè kính)
const msFrom = (s: PScene, absFrame: number) => ((absFrame - s.from) / 30) * 1000;
/** M2 v5 (30/11, phiếu chấm tầng 2): hàng chỉ vẽ khi CHỮ của hàng đã hiện (hết pill rỗng "1"); hàng ① lúc "trả vô liền", ② lúc "trả nhiều vô", ③ lúc "chuyển".
 *  Trả về các hàng đã hiện tới hết cảnh s, theo thứ tự ①②③, kèm atMs tương đối cảnh (≤ −234 = đã hiện từ trước, không nhấp nháy lúc cắt). */
const m2Items = (s: PScene) => {
  const IN_MS = -234;
  const at = (a: number) => (a <= s.from ? IN_MS : msFrom(s, a));
  const all = [
    {long: 'Có tiền\nlà trả liền', short: 'Có tiền là trả liền', badge: '1', atMs: at(M2_AT.oneText), h2: 100},
    {long: 'Trả nhiều hơn\nmức tối thiểu', short: 'Trả nhiều hơn mức tối thiểu', badge: '2', atMs: at(M2_AT.two), h2: 100},
    {long: 'hoặc: trả góp\n0 % (có phí\nchuyển đổi)', short: 'hoặc: trả góp 0 % (có phí chuyển đổi)', badge: '3', atMs: at(M2_AT.three), h2: 136},
  ];
  return all.filter((it) => it.atMs < (s.dur / 30) * 1000);
};
export const m2ShownCount = (s: PScene) => m2Items(s).length;
export const M2_FIT = [{row: 56, gap: 12, size: 28}, {row: 44, gap: 8, size: 26}]; // thứ tự thử: cỡ chuẩn rồi thu nhỏ (sàn chữ 26 px, F08)
/** Thẻ nổi M2. mode 'fs' (cảnh kem, không có mặt): góc phải trên, hàng 2 dòng. mode 'aroll': trên A-roll, căn trái X 92, hàng 1 dòng; Main tính `top`, cỡ hàng
 *  (`fit` ∈ M2_FIT) và `last` = chỉ vẽ `last` hàng mới nhất (không đủ chỗ thì bỏ hàng cũ, khe tới khối lời ≥ 24 px do Main bảo đảm). */
export const M2Card: React.FC<{s: PScene; mode?: 'fs' | 'aroll'; top?: number; fit?: number; last?: number}> = ({s, mode = 'fs', top, fit = 0, last}) => {
  const aroll = mode === 'aroll';
  const all = m2Items(s);
  const rows = aroll && last !== undefined ? all.slice(Math.max(0, all.length - last)) : all;
  const f = M2_FIT[fit];
  const items = rows.map((it) => ({text: aroll ? it.short : it.long, badge: it.badge, atMs: it.atMs, h: aroll ? f.row : it.h2}));
  if (!items.length) return null;
  return aroll ? (
    <FloatingCard id="m2" items={items} x={TEXT_L} top={top ?? 1300} width={700} size={f.size} rowH={f.row} bgAlpha={0.88} driftPct={0} gap={f.gap} />
  ) : (
    <FloatingCard id="m2" items={items} x={M2_X} top={M2_TOP} width={M2_W} size={30} rowH={100} bgAlpha={0.88} driftPct={0} />
  );
};