// gu-kit · Text.tsx — <GuText>: MỌI chữ trên khung đi qua component này.
// Một chỗ lo: font + màu từ tokens, không viền / không hộp / bóng mềm (F06), khoảng chữ khít (F11),
// sàn 26 px (F08), hiện từng từ bằng độ mờ (M01, S01) và tự khai báo vào manifest.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {BARE_MODE, useTextLayer} from './manifest';
import {alpha, EASE, FONT, FontRole, fr, MS, ramp, softShadow, TRACKING, TYPE, useLook, WORD_FROM, wordFrame, wordOpacity} from './tokens';

/** Một từ + mốc vào. `ms` = mốc bắt đầu của từ trong transcript, tính từ ĐẦU CẢNH (tự trừ 2 khung, S01).
 *  `f` = khung vào ghi thẳng (ưu tiên hơn ms). Không ghi gì = có từ khung 0. */
export type GuWord = {
  t: string;
  ms?: number;
  f?: number;
  /** Thêm 17/11 (P3): "từ chờ" (bảng 4.1) — độ rõ TRƯỚC mốc vào (vd 0,4), sáng lên đúng lúc nói. Không ghi = ẩn tới mốc. */
  wait?: number;
  /** Thêm 17/11 (P3): màu (token) cho ký tự cuối của từ, vd dấu chấm ACCENT_BRIGHT ở câu khép vòng. */
  lastColor?: string;
};
const wf = (w: GuWord) => (w.f !== undefined ? w.f : w.ms !== undefined ? wordFrame(w.ms) : 0);
/** Tiện cho chữ mẫu: rải các từ cách đều nhau. Video thật lấy mốc từ transcript_ms.json. */
export const spread = (text: string, startMs: number, stepMs: number): GuWord[] =>
  text.split(' ').map((t, i) => ({t, ms: startMs + i * stepMs}));

export type GuTextProps = {
  id: string;
  role: string; // tên vai trò ghi vào manifest (lead, accent, hook, name, role, label, fsTitle, number, caption, ghost, cta, contact)
  size: number; // font-size px, lấy từ TYPE
  text?: string; // chữ tĩnh (được có \n)
  words?: GuWord[]; // hoặc hiện từng từ
  font?: FontRole;
  weight?: number;
  dim?: number; // L09: nhãn phụ dùng WARM_WHITE độ rõ 0,5–0,7
  color?: string; // mặc định WARM_WHITE (L05, L09). Chỉ truyền token của look.
  upper?: boolean; // F05: CHỮ HOA cho nhãn, thẻ
  tracking?: string;
  lineHeight?: number;
  shadow?: boolean; // F06 bóng mềm (mặc định bật; tắt trên nền tối phẳng)
  inFrame?: number; // khung vào của chữ tĩnh (mờ → rõ 150 ms)
  bleed?: boolean; // V03
  behindSubject?: boolean; // IMG2
  align?: 'left' | 'center' | 'right';
  tabular?: boolean; // bộ đếm: mỗi chữ số một ô rộng bằng nhau
  style?: React.CSSProperties;
  /** Thêm 17/11 (P3): thời lượng mờ → rõ của từ (mặc định MS.wordFade 150; cụm nhấn của bản kế hoạch dùng MS.itemIn 200). */
  fadeMs?: number;
  /** Thêm 17/11 (P3): "nhoè → nét theo chữ cái, trái → phải" (bảng 4.1: 350 ms outCubic) cho từng từ, từ mốc của từ. */
  letters?: boolean;
  /** Thêm 17/11 (P3): vẽ nội dung riêng (vd lăn chữ số) — manifest vẫn ghi `text`, hộp đo theo phần vẽ thật. */
  render?: React.ReactNode;
  /** Thêm 26/11 (v5, H2a): nhoè từng từ — mỗi từ nhoè `wordBlur` → 0 px (outCubic) + mờ 0 → 1 (tuyến tính) trong fadeMs
   *  (thiết kế v5 §4: 8 px, 150 ms). Không ghi = như cũ (mờ WORD_FROM → 1, không nhoè). */
  wordBlur?: number;
  /** Thêm 26/11 (v5, H2a): tô chữ chuyển sắc dọc hi (trên) → lo (dưới) — cụm nhấn vàng GOLD_HI → GOLD_LO (look.md v5).
   *  Manifest vẫn ghi `color` (người gọi truyền GOLD_LO = mép tối hơn, ca khó cho Q24). Bóng mềm F06 chuyển sang filter
   *  drop-shadow (text-shadow vẽ đè lên phần tô nền). Không ghi = như cũ. */
  gold?: {hi: string; lo: string};
  /** Thêm 30/11 (preset chữ v2, anh so 12 cặp): thời lượng NHOÈ riêng (mặc định = fadeMs) + đường cong nhoè/độ rõ.
   *  Tác giả đo: từ còn nhoè mà đã thấy ~6 khung (~200 ms), độ rõ lên nhanh (~0,3 ở khung 1). Bản cũ (8 px, outCubic, 150 ms)
   *  chỉ nhoè thấy được 1 khung. Không ghi 3 tham số này = như cũ (lượt 1, lượt 2 không đổi). */
  wordBlurMs?: number;
  wordBlurEase?: 'outCubic' | 'linear';
  wordFadeEase?: 'linear' | 'outQuad';
};
// QUYẾT ĐỊNH CỦA OPUS (P3 17/11): nhoè theo chữ cái — mỗi chữ nhoè 12 → 0 px + mờ → rõ trong 60 % của 350 ms,
// các chữ bắt đầu so le đều trong 40 % còn lại (bảng 4.1 chỉ ghi tổng 350 ms, outCubic, trái → phải).
const LETTER_MS = 350;
const LETTER_BLUR = 12;
/** Thêm 26/11 (v5): tô chuyển sắc theo hộp từng từ/chữ cái; đệm rồi trừ lại bằng lề âm để phần tô phủ cả mép/nét thòng
 *  (line-height 1,0 cắt mất nếu không đệm) — cùng cách Broll5.tsx (H2b) đã soi nét. BARE_MODE: không tô (chữ trong suốt). */
const goldFill = (g?: {hi: string; lo: string}): React.CSSProperties =>
  !g || BARE_MODE
    ? {}
    : {
        backgroundImage: `linear-gradient(180deg, ${g.hi} 22%, ${g.lo} 84%)`,
        WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextFillColor: 'transparent',
        padding: '0.14em 0.08em 0.14em 0.02em', margin: '-0.14em -0.08em -0.14em -0.02em',
      };
const joinFilter = (...f: string[]) => f.filter(Boolean).join(' ') || undefined;

export const GuText: React.FC<GuTextProps> = (p) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const def = FONT[p.font ?? 'body'];
  const weight = p.weight ?? (p.font === 'accent' ? FONT.accentWeight : FONT.leadWeight);
  if (p.size < TYPE.min) console.warn(`gu-kit F08: "${p.id}" cỡ ${p.size} < ${TYPE.min} px, đã nâng lên ${TYPE.min}`);
  const size = Math.max(TYPE.min, p.size);
  const text = p.text ?? (p.words ?? []).map((w) => w.t).join(' ');
  const missing = Array.from(new Set(Array.from(text).filter((c) => def.missing.includes(c))));
  if (missing.length) console.warn(`gu-kit F04: font ${def.family} thiếu ký tự ${missing.join(' ')} ở "${p.id}" → báo anh Long`);
  const base = p.color ?? look.WARM_WHITE;
  const inFrame = p.words ? Math.min(...p.words.map(wf)) : p.inFrame ?? 0;
  const ref = useTextLayer({
    id: p.id, role: p.role, text, fontSize: size, fontFamily: def.family, fontWeight: weight, fontStyle: def.style,
    color: p.dim !== undefined ? `${base}@${p.dim}` : base, inFrame,
    words: p.words?.map((w) => ({w: w.t, inFrame: wf(w)})),
    bleed: !!p.bleed, behindSubject: !!p.behindSubject, missingGlyphs: missing, upper: !!p.upper,
  });
  const fadeF = fr(p.fadeMs ?? MS.wordFade);
  // độ rõ của một từ: ẩn (hoặc "từ chờ" w.wait) trước mốc → WORD_FROM (hoặc wait) → 1 trong fadeMs, tuyến tính (bảng 4.1)
  // v5 (wordBlur): ẩn → 0 → 1 trong fadeMs (thiết kế v5 §4 "mờ 0 → 1"), kèm nhoè wordBlur → 0 px outCubic
  const wK = (w: GuWord) => {
    const s = wf(w);
    return frame < s ? -1 : interpolate(frame, [s, s + fadeF], [0, 1], {extrapolateRight: 'clamp'});
  };
  const wOp = (w: GuWord) => {
    const s = wf(w);
    if (frame < s) return w.wait ?? 0;
    const lo = p.wordBlur !== undefined ? w.wait ?? 0 : Math.max(WORD_FROM, w.wait ?? 0);
    if (p.wordFadeEase === 'outQuad') {
      const k = interpolate(frame, [s, s + fadeF], [0, 1], {extrapolateRight: 'clamp'});
      return lo + (1 - lo) * (1 - (1 - k) * (1 - k));
    }
    return interpolate(frame, [s, s + fadeF], [lo, 1], {extrapolateRight: 'clamp'});
  };
  const blurF = fr(p.wordBlurMs ?? p.fadeMs ?? MS.wordFade);
  const wBlur = (w: GuWord) => {
    if (!p.wordBlur) return '';
    const s0 = wf(w);
    const k = p.wordBlurMs === undefined ? wK(w) : frame < s0 ? -1 : interpolate(frame, [s0, s0 + blurF], [0, 1], {extrapolateRight: 'clamp'});
    if (k < 0) return w.wait ? '' : `blur(${p.wordBlur}px)`;
    const b = p.wordBlur * (1 - (p.wordBlurEase === 'linear' ? k : EASE.outCubic(k)));
    return b > 0.05 ? `blur(${b.toFixed(2)}px)` : '';
  };
  // chữ vàng: bóng mềm F06 bằng filter (cùng thông số softShadow)
  const goldShadow = p.gold && !BARE_MODE && p.shadow !== false ? `drop-shadow(0 2px 18px ${alpha(look.WARM_BLACK, 0.38)})` : '';
  const lastStyle = (w: GuWord): React.CSSProperties =>
    BARE_MODE ? {color: 'transparent'} : {color: w.lastColor, WebkitTextFillColor: w.lastColor, backgroundImage: 'none'};
  // nhoè theo chữ cái: chữ thứ i bắt đầu ở s + i/(n−1)·40 % tổng, mỗi chữ nhoè → nét trong 60 % tổng, outCubic
  const letterStyle = (w: GuWord, i: number, n: number): React.CSSProperties => {
    const s = wf(w) + (n > 1 ? (i / (n - 1)) * 0.4 : 0) * fr(LETTER_MS);
    const k = ramp(frame, s, LETTER_MS * 0.6, EASE.outCubic);
    const last = !!w.lastColor && i === n - 1;
    return {opacity: frame < s ? 0 : k, filter: joinFilter(k < 0.99 ? `blur(${(LETTER_BLUR * (1 - k)).toFixed(2)}px)` : '', goldShadow), display: 'inline-block', whiteSpace: 'pre',
      ...(last ? {} : goldFill(p.gold))};
  };
  const wordBody = (w: GuWord) => {
    const chars = Array.from(w.t);
    if (p.letters) {
      return chars.map((c, i) => (
        <span key={i} style={{...letterStyle(w, i, chars.length), ...(w.lastColor && i === chars.length - 1 ? lastStyle(w) : {})}}>{c}</span>
      ));
    }
    if (w.lastColor && chars.length > 1) {
      return (
        <>
          {chars.slice(0, -1).join('')}
          <span style={lastStyle(w)}>{chars[chars.length - 1]}</span>
        </>
      );
    }
    return w.t;
  };
  // v5: từ có nhoè / tô vàng → hộp inline-block riêng (filter + background-clip chạy trên hộp của từ)
  const fancy = !p.letters && (p.wordBlur !== undefined || !!p.gold);
  const wordStyle = (w: GuWord): React.CSSProperties =>
    fancy
      ? {display: 'inline-block', whiteSpace: 'pre', opacity: wOp(w), filter: joinFilter(wBlur(w), goldShadow), ...goldFill(p.gold)}
      : {opacity: p.letters ? 1 : wOp(w)};
  return (
    <span
      ref={ref}
      style={{
        display: 'inline-block',
        whiteSpace: 'pre',
        fontFamily: `'${def.family}'`,
        fontWeight: weight,
        fontStyle: def.style,
        fontSize: size,
        lineHeight: p.lineHeight ?? 1.2,
        letterSpacing: p.tracking ?? TRACKING,
        // BARE_MODE (đo nền sau chữ, L14/Q24): chữ trong suốt, không bóng, vẫn chiếm đúng chỗ
        color: BARE_MODE ? 'transparent' : p.dim !== undefined ? alpha(base, p.dim) : base,
        textShadow: BARE_MODE || p.shadow === false || p.gold ? 'none' : softShadow(look),
        textTransform: p.upper ? 'uppercase' : 'none',
        textAlign: p.align ?? 'center',
        fontKerning: 'normal',
        ...p.style,
      }}
    >
      {p.render !== undefined ? (
        p.render
      ) : p.words ? (
        p.words.map((w, i) =>
          fancy ? (
            <React.Fragment key={i}>
              <span style={wordStyle(w)}>{wordBody(w)}</span>
              {i < p.words!.length - 1 ? ' ' : ''}
            </React.Fragment>
          ) : (
            <span key={i} style={wordStyle(w)}>
              {wordBody(w)}
              {i < p.words!.length - 1 ? ' ' : ''}
            </span>
          ),
        )
      ) : (
        <span style={{opacity: p.inFrame === undefined ? 1 : wordOpacity(frame, p.inFrame),
          ...(p.gold ? {display: 'inline-block', whiteSpace: 'pre', filter: joinFilter(goldShadow), ...goldFill(p.gold)} : {})}}>
          {p.tabular
            ? Array.from(text).map((c, i) =>
                /\d/.test(c) ? (
                  <span key={i} style={{display: 'inline-block', width: `${def.digitW}em`, textAlign: 'center'}}>{c}</span>
                ) : (
                  c
                ),
              )
            : text}
        </span>
      )}
    </span>
  );
};
