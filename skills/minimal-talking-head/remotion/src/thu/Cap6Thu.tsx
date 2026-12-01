// Thử preset chữ v2 (30/11/2026) trên cặp 6 lượt 1 ("what does that mean?").
// Nền = bản hình v6 KHÔNG chữ (.bare), cắt 20,40–22,40 s → public/thu/cap6_bare.mp4. Mốc từ lấy từ luot1/plan.json (khung 622/625/628/632).
// Cap6Cu = thông số lượt 1 (Urbanist 400, 58 px, nhoè 8 px outCubic 150 ms) để chứng minh khung thử tái tạo đúng bản cũ.
// Cap6V2 = PRESET_CHU_V2. Chỉ để đo, không thuộc video nào.
import React from 'react';
import {AbsoluteFill, Composition, OffthreadVideo, staticFile} from 'remotion';
import '../gu/fonts';
import {GuText, GuWord} from '../gu/Text';
import {FONT, LH_LEAD} from '../gu/tokens';
import {PRESET_CHU_V2 as V2} from '../gu/presetChuV2';

const T0 = 612; // khung toàn cục 20,40 s
const WORDS: GuWord[] = [
  {t: 'what', f: 622 - T0},
  {t: 'does', f: 625 - T0},
  {t: 'that', f: 628 - T0},
  {t: 'mean?', f: 632 - T0},
];
const CY = 1536; // CLOSE.cy lượt 1 = Y 80 %

const Line: React.FC<{v2: boolean}> = ({v2}) => {
  const size = v2 ? V2.closeSize : 58;
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile('thu/cap6_bare.mp4')} muted />
      <div style={{position: 'absolute', left: 0, width: 1080, top: CY - (size * LH_LEAD) / 2, textAlign: 'center'}}>
        {v2 ? (
          <GuText id="cap6" role="lead" size={size} font="body" weight={V2.leadWeight} lineHeight={LH_LEAD} words={WORDS}
            wordBlur={V2.wordBlur} wordBlurMs={V2.wordBlurMs} wordBlurEase={V2.wordBlurEase} fadeMs={V2.wordFadeMs} wordFadeEase={V2.wordFadeEase} />
        ) : (
          <GuText id="cap6" role="lead" size={size} font="body" weight={FONT.leadWeightBusy} lineHeight={LH_LEAD} words={WORDS} wordBlur={8} />
        )}
      </div>
    </AbsoluteFill>
  );
};
const Cu: React.FC = () => <Line v2={false} />;
const Moi: React.FC = () => <Line v2 />;

export const Cap6ThuCompositions: React.FC = () => (
  <>
    <Composition id="Cap6Cu" component={Cu} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="Cap6V2" component={Moi} durationInFrames={60} fps={30} width={1080} height={1920} />
  </>
);
