// DshCap12.tsx — cảnh thử "dopamine is a / critical component" (cặp 12 lượt 1) bằng preset chữ v2.
// Chép vào S/remotion/src/thu/DshCap12.tsx. Nền = bản hình v6 KHÔNG chữ (.bare) từ khung 1826, 61 khung → public/thu/cap12_bare.mp4.
// Mốc từ = khung lượt 1 − 1826 (luot1/plan.json, scene row '26'): dopamine 1834 → 8 · is 1858 → 32 · a 1862 → 36 ·
// critical 1864 → 38 · component 1875 → 49.
// Vị trí: như cảnh trung lượt 1 (luot1/Main.tsx: MID_Y = Y(0,6), CHIN_PAD = 20, chinOf → plan scene.chin 0,4174).
// Dựng 2 tầng bằng <GuText> TRỰC TIẾP (không dùng <SpeechStack>) vì SpeechStack không truyền wordBlurMs / wordBlurEase /
// wordFadeEase xuống <GuText> (SpeechBlock.tsx:189–195) mà task bắt buộc dùng đủ 3 tham số preset v2; KHÔNG sửa gu/*.
// Hình học khối vẫn lấy từ stackLayout() (hàm thuần, cùng công thức SpeechStack) để vị trí/khoảng tầng/né cằm y hệt lượt 1.
import React from 'react';
import {AbsoluteFill, Composition, OffthreadVideo, staticFile} from 'remotion';
import '../gu/fonts';
import {PRESET_CHU_V2 as V2} from '../gu/presetChuV2';
import {stackLayout, StackLine} from '../gu/SpeechBlock';
import {GuText, GuWord} from '../gu/Text';
import {LH_ACCENT, LH_LEAD, LookProvider, makeLook, W} from '../gu/tokens';

const T0 = 1826; // khung toàn cục đầu tiên của bản .bare (61 khung → tới 1886); mốc từ trừ đúng số này
const Y = (p: number) => Math.round(p * 1920);
const MID_Y = Y(0.6); // luot1/Main.tsx:66 — §4 trung cảnh tâm khối Y 60 % (trong dải 44–66 %)
const CHIN_PAD = 20; // luot1/Main.tsx:67 — V04 (40 px trong SpeechStack) + 20
const CHIN_26 = Y(0.4174); // plan.json scene '26' chin = 0,4174 → chinOf(s, 0.417) của lượt 1
// Màu: look.md v5 mục 1 / luot1/plan.json look (ACCENT_BRIGHT #EAB03E, ACCENT_DARK #7A4422, l12 GOLD_HI → GOLD_LO).
const LOOK = makeLook('#EAB03E', '#7A4422');
const GOLD = {hi: '#FFF6C8', lo: '#E6D07A'};
// Cỡ nhấn 108 px: lớn nhất còn ≤ 864 px bề ngang (V05) với w100 đo của lượt 1; trần task 96–120 px.
const ACCENT_SIZE = 108;
const LEAD_W100 = 559.7; // "dopamine is" 504,6 + "a" 55,1 (plan.json scene '26')
const ACCENT_W100 = 795.9; // "critical component" (plan.json scene '26')

const WORDS_LEAD: GuWord[] = [
  {t: 'dopamine', f: 1834 - T0},
  {t: 'is', f: 1858 - T0},
  {t: 'a', f: 1862 - T0},
];
const WORDS_ACCENT: GuWord[] = [
  {t: 'critical', f: 1864 - T0},
  {t: 'component', f: 1875 - T0},
];
const LINES: StackLine[] = [
  {segs: [{role: 'lead', words: WORDS_LEAD, w100: LEAD_W100}]},
  {segs: [{role: 'accent', words: WORDS_ACCENT, w100: ACCENT_W100}]},
];
// Cùng đầu vào stackProps cảnh trung lượt 1 (leadSize preset v2 52, nhấn 108, né cằm + 20) → top/baseY/gap như SpeechStack.
const L = stackLayout({
  id: 'dshcap12', lines: LINES, variant: 'body', accentSize: ACCENT_SIZE, minAccent: 96,
  centerY: MID_Y, chinY: CHIN_26 + CHIN_PAD, leadWeight: V2.leadWeight, leadSize: V2.leadSize, gold: GOLD, wordBlur: V2.wordBlur,
});
/** Tham số preset v2 dùng chung cho MỌI từ (dẫn lẫn nhấn): nhoè 14 px → 0 / 220 ms linear, rõ 0 → 1 / 150 ms outQuad. */
const V2_WORDS = {
  wordBlur: V2.wordBlur, wordBlurMs: V2.wordBlurMs, wordBlurEase: V2.wordBlurEase,
  fadeMs: V2.wordFadeMs, wordFadeEase: V2.wordFadeEase,
};

const Block: React.FC = () => (
  // Cấu trúc dòng giống <SpeechStack> (SpeechBlock.tsx:179–201) để hình học không lệch.
  <div style={{position: 'absolute', left: 0, top: L.top, width: W, textAlign: 'center'}}>
    <div style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', textAlign: 'left'}}>
      {LINES.map((ln, i) => {
        const l = L.lines[i];
        const mt = i === 0 ? 0 : L.baseY[i] - l.asc - (L.baseY[i - 1] + L.lines[i - 1].dsc);
        return (
          <div key={i} style={{height: l.h, marginTop: mt, display: 'flex', alignItems: 'baseline', columnGap: L.gap, alignSelf: 'center'}}>
            {ln.segs.map((s, j) =>
              s.role === 'accent' ? (
                <GuText key={j} id={`cap12-accent${j || ''}`} role="accent" size={L.accentSize} font="accent" lineHeight={LH_ACCENT}
                  words={s.words} gold={GOLD} color={GOLD.lo} align="left" {...V2_WORDS} />
              ) : (
                <GuText key={j} id={`cap12-lead${j || ''}`} role="lead" size={V2.leadSize} font="body" weight={V2.leadWeight} lineHeight={LH_LEAD}
                  words={s.words} align="left" {...V2_WORDS} />
              ),
            )}
          </div>
        );
      })}
    </div>
  </div>
);

const Cap12: React.FC = () => (
  <LookProvider look={LOOK}>
    <AbsoluteFill style={{backgroundColor: LOOK.WARM_BLACK}}>
      <OffthreadVideo src={staticFile('thu/cap12_bare.mp4')} muted />
      <Block />
    </AbsoluteFill>
  </LookProvider>
);

export const DshCap12Compositions: React.FC = () => (
  <>
    <Composition id="DshCap12" component={Cap12} durationInFrames={60} fps={30} width={1080} height={1920} />
  </>
);
