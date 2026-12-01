// gu-kit · DarkStage.tsx — nền cảnh toàn màn hình (anh chốt 16/11: "theo bản gốc" = nền TỐI).
// L07: WARM_BLACK phủ kín + MỘT quầng elip mềm ACCENT_DARK sau vật chính (rộng 60–80 % W, độ rõ 35–55 %, mép nhoè hết).
// L08: thêm đúng MỘT lớp chiều sâu cho cả video: 'grain' (hạt phim 4–8 %) | 'edge' (2–3 vật mờ ở mép, nhoè 20–40 px,
//      độ rõ ≤ 30 %) | 'dots' (lưới chấm WARM_WHITE 4–6 %). L09: chữ trên nền này dùng WARM_WHITE. Q27.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Grain} from './Footage';
import {SpeechBlock, SpeechLayoutIn} from './SpeechBlock';
import {alpha, FONT, H, POS, TYPE, useLook, W} from './tokens';

export type Depth = 'grain' | 'edge' | 'dots';
export type DarkStageProps = {
  depth?: Depth; // chọn MỘT kiểu cho cả video
  glowX?: number; // tâm quầng (px) — đặt sau vật chính
  glowY?: number;
  glowW?: number; // bề rộng nhìn thấy của quầng, tỉ lệ W (0,6–0,8)
  glowAlpha?: number; // 0,35–0,55
  children?: React.ReactNode;
};

export const DarkStage: React.FC<DarkStageProps> = ({depth = 'grain', glowX = W / 2, glowY = POS.fsObjectY, glowW = 0.72, glowAlpha = 0.5, children}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = Math.min(1, frame / Math.max(1, durationInFrames - 1));
  // QUYẾT ĐỊNH CỦA FABLE: phần tử quầng rộng gấp 1,5 lần bề rộng "nhìn thấy" vì mép nhoè về 0; elip cao hơn rộng 1,3 lần
  // cho hợp khung dọc; quầng thở 4 % suốt cảnh để nền không đứng chết (Q26).
  const gw = glowW * W * 1.5;
  const gh = gw * 1.3;
  const breathe = 1 + 0.04 * t;
  return (
    <AbsoluteFill style={{backgroundColor: look.WARM_BLACK, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute', left: glowX - gw / 2, top: glowY - gh / 2, width: gw, height: gh,
          transform: `scale(${breathe})`,
          background: `radial-gradient(closest-side, ${alpha(look.ACCENT_DARK, glowAlpha)} 0%, ${alpha(look.ACCENT_DARK, glowAlpha * 0.62)} 32%, ${alpha(look.ACCENT_DARK, glowAlpha * 0.22)} 64%, ${alpha(look.ACCENT_DARK, 0)} 100%)`,
        }}
      />
      {depth === 'dots' ? (
        <div
          style={{
            position: 'absolute', left: -27, top: -27 - 10 * t, width: W + 54, height: H + 108,
            // QUYẾT ĐỊNH CỦA FABLE: lưới chấm pitch 54 px (5 % W), chấm 4 px, WARM_WHITE độ rõ 10 %.
            // L08 ghi 4–6 %, nhưng chấm chỉ phủ < 1 % diện tích nên 6 % gần như không thấy trên điện thoại.
            backgroundImage: `radial-gradient(circle, ${alpha(look.WARM_WHITE, 0.1)} 0 2px, transparent 2.6px)`,
            backgroundSize: '54px 54px',
            // mờ dần về 4 góc để lưới không thành hoa văn nền slide
            WebkitMaskImage: 'radial-gradient(ellipse 75% 60% at 50% 50%, #000 30%, transparent 100%)',
            maskImage: 'radial-gradient(ellipse 75% 60% at 50% 50%, #000 30%, transparent 100%)',
          }}
        />
      ) : null}
      {children}
      {depth === 'edge' ? (
        // vật mờ ở mép làm TIỀN CẢNH (bản gốc: "blurred edge depth elements"): nằm trên nội dung, trôi ngược chiều nhau
        <>
          <div style={{position: 'absolute', left: -230 + 26 * t, top: 1330 - 40 * t, width: 520, height: 520, borderRadius: '50%', background: alpha(look.ACCENT_DARK, 0.3), filter: 'blur(38px)'}} />
          <div style={{position: 'absolute', left: 820 - 30 * t, top: -170 + 30 * t, width: 440, height: 440, borderRadius: '50%', background: alpha(look.ACCENT_DARK, 0.26), filter: 'blur(32px)'}} />
          <div style={{position: 'absolute', left: 960 - 18 * t, top: 1560 - 24 * t, width: 260, height: 260, borderRadius: '50%', background: alpha(look.WARM_WHITE, 0.05), filter: 'blur(24px)'}} />
        </>
      ) : null}
      {depth === 'grain' ? <Grain opacity={0.07} id="gu-grain-stage" /> : null}
    </AbsoluteFill>
  );
};

/** Tiêu đề cảnh toàn màn hình: chính lời nói, NHỎ, ở Y 19–36 % (tâm 26 %), không chép lời bằng chữ to (S07).
 *  Dòng dẫn 44 px nét 300 (nền tối sạch, L14) + dòng đậm 82 px (F07), dính nhau như khối lời nói (F10). */
export const FSTitle: React.FC<Pick<SpeechLayoutIn, 'lead' | 'accent' | 'centerY'> & {id: string}> = ({id, lead, accent, centerY = POS.fsTitleY}) => (
  <SpeechBlock id={id} lead={lead} accent={accent} accentSize={TYPE.fsTitle} centerY={centerY} chinY={0} leadWeight={FONT.leadWeight} accentRole="fsTitle" />
);
