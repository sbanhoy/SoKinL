// gu-kit · SpeechBlock.tsx — khối chữ lời nói: dòng dẫn nhỏ + cụm nhấn lớn dính thành MỘT khối.
// Luật: F07 (cỡ), F09 (tỉ lệ 2,5–3), F10 (khoảng dòng âm), F12 (căn giữa X 50 %), L05/L06 (chữ TRẮNG, từ khoá
// chỉ đổi font), N10/N11 (≤ 6 từ, nhấn ≤ 3 từ), M01/M02 (vào bằng độ mờ, không hiệu ứng ra), S01 (sớm 2 khung),
// V02/V04/V05 (không dưới Y 76 %, dưới cằm ≥ 40 px, ngang ≤ 864 px).
import React from 'react';
import {GuText, GuWord} from './Text';
import {F10_GAP, F10_GAP_MAX, FONT, hasDescender, inkTop, LH_ACCENT, LH_LEAD, MS, POS, SAFE, TRACKING, TYPE, W} from './tokens';

export type SpeechVariant = 'body' | 'hook' | 'broll';
const ACCENT_SIZE: Record<SpeechVariant, number> = {body: TYPE.accent, hook: TYPE.hook, broll: TYPE.accentBroll};
const join = (l?: GuWord[][]) => (l ?? []).map((ws) => ws.map((w) => w.t).join(' ')).join(' ');

export type SpeechLayoutIn = {
  lead?: GuWord[][]; // các dòng dẫn (thường 1 dòng)
  accent?: GuWord[][]; // các dòng nhấn (thường 1 dòng; tràn 864 px thì TÁCH DÒNG, không thu nhỏ dưới F07)
  variant?: SpeechVariant;
  accentSize?: number; // trong khoảng cho phép của F07 (96–160; hook 120–190)
  centerY?: number; // tâm khối mong muốn (mặc định Y 54 %)
  chinY?: number; // Y của cằm người nói (px). Footage cận: đo trên khung thật rồi truyền vào.
};
/** Tính hình học của khối (thuần số, không đo DOM) để thẻ tên / đồ hoạ khác xếp theo. */
export const speechLayout = (p: SpeechLayoutIn) => {
  const variant = p.variant ?? 'body';
  const aSize = p.accentSize ?? ACCENT_SIZE[variant];
  const nLead = p.lead?.length ?? 0;
  const nAcc = p.accent?.length ?? 0;
  const leadH = nLead * TYPE.lead * LH_LEAD;
  const accH = nAcc * aSize * LH_ACCENT;
  // F10: đường chân dòng dẫn cuối ↔ đỉnh mực dòng nhấn đầu = gap (−4…+8; tiếng Việt ≥ 6 tới dấu cao nhất)
  let overlap = 0;
  if (nLead && nAcc) {
    const fb = FONT.body, fa = FONT.accent;
    const leadBelow = ((LH_LEAD - (fb.ascent + fb.descent)) / 2 + fb.descent) * TYPE.lead; // từ đường chân tới đáy hộp dòng dẫn
    const ink = inkTop(p.accent![0].map((w) => w.t).join(' '), fa);
    const accAbove = ((LH_ACCENT - (fa.ascent + fa.descent)) / 2 + fa.ascent - ink.top) * aSize; // từ đỉnh hộp dòng nhấn tới đỉnh mực
    const lastLead = p.lead![nLead - 1].map((w) => w.t).join(' ');
    const gap = hasDescender(lastLead) ? Math.max(ink.gap, F10_GAP_MAX) : ink.gap;
    overlap = gap - leadBelow - accAbove; // thường âm: hai hộp dòng lồng vào nhau
  }
  const height = leadH + accH + overlap;
  let top = (p.centerY ?? POS.speechY) - height / 2;
  const chin = p.chinY ?? POS.chinDefault;
  // QUYẾT ĐỊNH CỦA FABLE: V04 (CỨNG, không che mặt) thắng dải Y 44–66 % (MẶC ĐỊNH) khi footage quay cận;
  // V02 (không dưới Y 76 %) là chặn cuối. Khi tâm khối ra ngoài dải 44–66 % thì cảnh báo để ghi vào bản kế hoạch.
  top = Math.max(top, chin + SAFE.chinGap);
  top = Math.min(top, SAFE.speechMaxY - height);
  const centerY = top + height / 2;
  return {top, height, bottom: top + height, centerY, overlap, accentSize: aSize, inBand: centerY >= POS.speechBand[0] && centerY <= POS.speechBand[1]};
};

export type SpeechBlockProps = SpeechLayoutIn & {
  id: string;
  /** Nét dòng dẫn: 400 trên nền nhiều chi tiết (A-roll, B-roll), 300 trên nền tối sạch (L14). */
  leadWeight?: number;
  /** Vai trò ghi vào manifest cho dòng nhấn (mặc định accent / hook). FSTitle truyền 'fsTitle'. */
  accentRole?: string;
  shadow?: boolean;
};

// ───────────────────────── Thêm 17/11 (P3 lượt 1): SpeechStack
// Bản kế hoạch ghi chữ theo dòng ` / ` và cho cụm nhấn **…** nằm GIỮA dòng ("they're **functional**",
// "**foundational** things", "can **learn** to"). SpeechBlock chỉ có "các dòng dẫn rồi các dòng nhấn" nên viết thêm
// SpeechStack: mỗi dòng ` / ` là MỘT tầng, các đoạn dẫn/nhấn trên cùng tầng đứng chung đường chân (baseline).
// Khoảng giữa 2 tầng theo F10 như SpeechBlock (dẫn → nhấn: chân dòng dẫn cách đỉnh mực nhấn 4 px, 8 px nếu dòng dẫn có
// nét thòng); nhấn → dẫn (đuôi "kẹp 3 tầng"): cách nét thòng của dòng nhấn + 4 px; dẫn → dẫn: LH 1,2.
// Co cỡ chữ nhấn cho dòng dài nhất ≤ 864 px (V05) nhưng không dưới sàn F07 (`minAccent`).
export type StackSeg = {role: 'lead' | 'accent'; words: GuWord[]; w100?: number};
export type StackLine = {segs: StackSeg[]; align?: 'left' | 'center' | 'right'; dx?: number}; // dx (px, v4 25/11): dời ngang tầng để né vật trong hình
export type SpeechStackProps = {
  id: string;
  lines: StackLine[];
  variant?: SpeechVariant;
  accentSize?: number; // mặc định theo variant (F07)
  minAccent?: number; // sàn khi co cho vừa 864 px (F07: nhấn 96, hook 120)
  centerY?: number;
  chinY?: number; // 0 = không né cằm
  maxBottom?: number; // mặc định SAFE.speechMaxY (V02); cảnh cận của bản kế hoạch (lệch V02 có ghi) truyền số lớn hơn
  leadWeight?: number;
  accentRole?: string;
  accentFadeMs?: number; // mặc định MS.itemIn (bản kế hoạch: cụm nhấn mờ → rõ 200 ms)
  letters?: boolean; // nhoè theo chữ cái cho cụm nhấn (hook, câu khép vòng)
  accentTracking?: string;
  shadow?: boolean;
  /** Thêm 26/11 (v5, H2a): cụm nhấn tô chuyển sắc hi → lo (vàng GOLD_HI → GOLD_LO); manifest color = lo. */
  gold?: {hi: string; lo: string};
  /** Thêm 26/11 (v5, H2a): nhoè từng từ wordBlur → 0 px (cả dẫn lẫn nhấn; hook `letters` giữ nhoè theo chữ cái). */
  wordBlur?: number;
  /** Thêm 26/11 (v5, H2a): cỡ chữ dẫn (mặc định TYPE.lead 44; cận cảnh v5: 56–60). */
  leadSize?: number;
  /** Thêm 30/11 (preset chữ v2; DSH thử skill báo SpeechStack chưa truyền được): chuyển thẳng xuống <GuText> của mọi từ
   *  (dẫn lẫn nhấn). `leadFadeMs` = độ rõ của từ dẫn (nhấn vẫn dùng accentFadeMs). Không ghi = như cũ (lượt 1, lượt 2 không đổi). */
  wordBlurMs?: number;
  wordBlurEase?: 'outCubic' | 'linear';
  wordFadeEase?: 'linear' | 'outQuad';
  leadFadeMs?: number;
};
const DESC_INK = 0.21; // độ sâu nét thòng (g p y) của Urbanist / Montserrat, tỉ lệ font-size (đo bằng fontTools 17/11)
const segText = (s: StackSeg) => s.words.map((w) => w.t).join(' ');

export const stackLayout = (p: SpeechStackProps) => {
  const variant = p.variant ?? 'body';
  const fb = FONT.body, fa = FONT.accent;
  const trackA = parseFloat(p.accentTracking ?? TRACKING) - parseFloat(TRACKING); // chênh tracking (em) so với lúc đo w100
  let aSize = p.accentSize ?? ACCENT_SIZE[variant];
  const LS = p.leadSize ?? TYPE.lead;
  const minA = p.minAccent ?? (variant === 'hook' ? TYPE.hook - 30 : variant === 'broll' ? TYPE.accentBroll : 96);
  const gapOf = (a: number) => Math.round(0.12 * a);
  const lineW = (ln: StackLine, a: number) =>
    ln.segs.reduce((acc, s) => {
      const size = s.role === 'accent' ? a : LS;
      const w = (s.w100 ?? 0) * (size / 100) + (s.role === 'accent' ? trackA * segText(s).length * size : 0);
      return acc + w;
    }, 0) + Math.max(0, ln.segs.length - 1) * gapOf(a);
  const widest = (a: number) => Math.max(0, ...p.lines.map((ln) => lineW(ln, a)));
  if (widest(aSize) > SAFE.maxTextW) {
    // co tuyến tính phần nhấn cho vừa, giữ sàn F07
    let lo = minA, hi = aSize;
    for (let k = 0; k < 20; k++) {
      const mid = (lo + hi) / 2;
      if (widest(mid) > SAFE.maxTextW) hi = mid; else lo = mid;
    }
    aSize = Math.max(minA, Math.floor(lo));
  }
  const L = p.lines.map((ln) => {
    const segs = ln.segs.map((s) => {
      const acc = s.role === 'accent';
      const size = acc ? aSize : LS;
      const lh = acc ? LH_ACCENT : LH_LEAD;
      const f = acc ? fa : fb;
      const base = ((lh - (f.ascent + f.descent)) / 2 + f.ascent) * size; // từ đỉnh hộp tới đường chân
      return {size, lh, base, below: lh * size - base, ink: inkTop(segText(s), f).top * size, desc: hasDescender(segText(s)) ? DESC_INK * size : 0};
    });
    const asc = Math.max(...segs.map((s) => s.base));
    const dsc = Math.max(...segs.map((s) => s.below));
    return {
      asc, dsc, h: asc + dsc,
      hasAcc: ln.segs.some((s) => s.role === 'accent'),
      ink: Math.max(...segs.map((s) => s.ink)),
      desc: Math.max(...segs.map((s) => s.desc)),
      lastLeadText: ln.segs.filter((s) => s.role === 'lead').map(segText).join(' '),
      accText: ln.segs.filter((s) => s.role === 'accent').map(segText).join(' '),
    };
  });
  // đường chân từng tầng (tính từ đỉnh tầng đầu)
  const baseY: number[] = [];
  L.forEach((l, i) => {
    if (i === 0) {
      baseY.push(l.asc);
      return;
    }
    const u = L[i - 1];
    let b: number;
    if (!u.hasAcc && l.hasAcc) {
      // dẫn → nhấn: F10 như SpeechBlock
      const ink = inkTop(l.accText, fa);
      const gap = hasDescender(u.lastLeadText) ? Math.max(ink.gap, F10_GAP_MAX) : ink.gap;
      b = baseY[i - 1] + gap + l.ink;
    } else if (u.hasAcc && !l.hasAcc) {
      // nhấn → dẫn (đuôi): tránh nét thòng của tầng nhấn
      b = baseY[i - 1] + u.desc + F10_GAP + l.ink;
    } else {
      // cùng loại: xếp hộp dòng liền nhau (LH 1,2 dẫn · 1,0 nhấn)
      b = baseY[i - 1] + u.dsc + l.asc;
    }
    baseY.push(b);
  });
  const height = baseY[L.length - 1] + L[L.length - 1].dsc;
  let top = (p.centerY ?? POS.speechY) - height / 2;
  const chin = p.chinY ?? POS.chinDefault;
  if (chin > 0) top = Math.max(top, chin + SAFE.chinGap); // V04 CỨNG
  top = Math.min(top, (p.maxBottom ?? SAFE.speechMaxY) - height);
  const centerY = top + height / 2;
  return {top, height, bottom: top + height, centerY, accentSize: aSize, lines: L, baseY, gap: gapOf(aSize), widest: widest(aSize),
    inBand: centerY >= POS.speechBand[0] && centerY <= POS.speechBand[1]};
};

export const SpeechStack: React.FC<SpeechStackProps> = (p) => {
  const S = stackLayout(p);
  if (S.widest > SAFE.maxTextW + 1) console.warn(`gu-kit V05: khối "${p.id}" rộng ~${Math.round(S.widest)} px > ${SAFE.maxTextW} ở sàn cỡ nhấn ${S.accentSize}`);
  const n = p.lines.reduce((a, ln) => a + ln.segs.reduce((b, s) => b + s.words.filter((w) => /\w/.test(w.t)).length, 0), 0);
  if (n > 7) console.warn(`gu-kit N10: khối "${p.id}" có ${n} từ/tiếng (> 6 từ Anh / 7 tiếng Việt)`);
  const role = p.accentRole ?? (p.variant === 'hook' ? 'hook' : 'accent');
  let nl = 0, na = 0;
  return (
    <div style={{position: 'absolute', left: 0, top: S.top, width: W, textAlign: 'center'}}>
      <div style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', textAlign: 'left'}}>
        {p.lines.map((ln, i) => {
          const l = S.lines[i];
          const mt = i === 0 ? 0 : S.baseY[i] - l.asc - (S.baseY[i - 1] + S.lines[i - 1].dsc);
          return (
            <div key={i} style={{height: l.h, marginTop: mt, display: 'flex', alignItems: 'baseline', columnGap: S.gap,
              alignSelf: ln.align === 'left' ? 'flex-start' : ln.align === 'right' ? 'flex-end' : 'center', ...(ln.dx ? {position: 'relative' as const, left: ln.dx} : {})}}>
              {ln.segs.map((s, j) =>
                s.role === 'accent' ? (
                  <GuText key={j} id={`${p.id}-accent${na++ || ''}`} role={role} size={S.accentSize} font="accent" lineHeight={LH_ACCENT}
                    words={s.words} shadow={p.shadow} fadeMs={p.accentFadeMs ?? MS.itemIn} letters={p.letters} tracking={p.accentTracking} align="left"
                    gold={p.gold} color={p.gold?.lo} wordBlur={p.letters ? undefined : p.wordBlur}
                    wordBlurMs={p.wordBlurMs} wordBlurEase={p.wordBlurEase} wordFadeEase={p.wordFadeEase} />
                ) : (
                  <GuText key={j} id={`${p.id}-lead${nl++ || ''}`} role="lead" size={p.leadSize ?? TYPE.lead} font="body" weight={p.leadWeight ?? FONT.leadWeightBusy}
                    lineHeight={LH_LEAD} words={s.words} shadow={p.shadow} align="left" wordBlur={p.wordBlur}
                    fadeMs={p.leadFadeMs} wordBlurMs={p.wordBlurMs} wordBlurEase={p.wordBlurEase} wordFadeEase={p.wordFadeEase} />
                ),
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Khối dẫn + nhấn. Mỗi dòng không tự xuống dòng: người viết bản kế hoạch chia dòng (N12). */
export const SpeechBlock: React.FC<SpeechBlockProps> = (p) => {
  const L = speechLayout(p);
  if (!L.inBand && p.chinY !== 0) console.warn(`gu-kit V04/Q05: khối "${p.id}" tâm Y ${Math.round(L.centerY)} ngoài dải 845–1267 (do né cằm) → ghi lý do trong bản kế hoạch`);
  const n = (join(p.lead) + ' ' + join(p.accent)).trim().split(/\s+/).length;
  if (n > 7) console.warn(`gu-kit N10: khối "${p.id}" có ${n} từ/tiếng (> 6 từ Anh / 7 tiếng Việt)`);
  const role = p.accentRole ?? (p.variant === 'hook' ? 'hook' : 'accent');
  return (
    <div style={{position: 'absolute', left: 0, top: L.top, width: W, textAlign: 'center'}}>
      {(p.lead ?? []).map((ws, i) => (
        <div key={'l' + i} style={{height: TYPE.lead * LH_LEAD}}>
          <GuText id={`${p.id}-lead${i || ''}`} role="lead" size={TYPE.lead} font="body" weight={p.leadWeight ?? FONT.leadWeightBusy} lineHeight={LH_LEAD} words={ws} shadow={p.shadow} />
        </div>
      ))}
      {(p.accent ?? []).map((ws, i) => (
        <div key={'a' + i} style={{height: L.accentSize * LH_ACCENT, marginTop: i === 0 ? L.overlap : 0}}>
          {/* L06 chế độ TRẮNG: từ khoá đổi font / nét, vẫn WARM_WHITE */}
          <GuText id={`${p.id}-accent${i || ''}`} role={role} size={L.accentSize} font="accent" lineHeight={LH_ACCENT} words={ws} shadow={p.shadow} />
        </div>
      ))}
    </div>
  );
};
