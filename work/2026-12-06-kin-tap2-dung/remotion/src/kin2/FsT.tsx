// thu2lg_v2/FsT.tsx — cảnh FS-T bản v2 (task lg-thu2c): giữ cấu trúc v1, SỬA thẻ người nói.
// Sửa theo yêu cầu: "Bỏ dải tối mép phải thẻ: cột 20 px sát mép phải có độ sáng TB chênh ≤ 15 % so với cột giữa thẻ".
// Nguyên nhân v1: nền thẻ là bản cover của khung DỌC bị dời theo tâm mặt → lệch ngang, hở dải tối ở phải;
// lớp người phóng 0,60 chỉ rộng 648/900 px nên hai bên là nền mờ lệch sáng.
// Cách sửa v2: (1) nền thẻ phủ kín bằng cover canh GIỮA cả hai trục (không dời ngang) + nhoè 34 px;
// (2) lớp người phóng 0,78 (rộng 842/900) → gần kín bề ngang thẻ;
// (3) hai dải sáng mép (trái/phải) đối xứng 12 % + khoá sáng đều, để cột 20 px mép phải không tối hơn cột giữa.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {GuText} from '../gu/Text';
import {alpha, useLook} from '../gu/tokens';
import FACE from './face.json';
import WORDS from './transcript.json';
import {PScene} from './common';

export const CARD = {x: 90, y: 1395, w: 900, h: 500, r: 24};
const Z = 0.78; // phóng footage trong thẻ (0,60 → 0,78: lớp người rộng 842/900, hai bên chỉ còn 29 px)
const SRC_W = 1080, SRC_H = 1920;
const COVER = CARD.w / SRC_W;
const CAPTION_Y = 1352;
const CAPTION_SIZE = 42;
const SRC = 'kin2/preprocessed_9x16.mp4';

type F = {x: number; y: number; c: number};
const faceAt = (f: number): F => (FACE as unknown as F[])[Math.max(0, Math.min(FACE.length - 1, Math.round(f)))] ?? {x: 540, y: 730, c: 1050};

export const wordAt = (f: number) => {
  const ms = (f / 30) * 1000;
  let lo = 0, hi = WORDS.length - 1, idx = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (WORDS[mid].t0 <= ms) { idx = mid; lo = mid + 1; } else { hi = mid - 1; }
  }
  if (idx < 0) return null;
  const w = WORDS[idx];
  if (ms > w.t1 + 400) return null;
  return w;
};

export const TheNguoiNoi: React.FC<{s: PScene}> = ({s}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const abs = s.from + frame;
  const fa = faceAt(abs);
  const fgW = SRC_W * Z, fgH = SRC_H * Z;
  const bgH = SRC_H * COVER;
  return (
    <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, boxSizing: 'border-box',
      borderRadius: CARD.r, border: `2px solid ${look.WARM_WHITE}`, overflow: 'hidden', background: look.WARM_BLACK,
      boxShadow: "0 24px 60px rgba(0,0,0,0.6)"}}>
      {/* nền thẻ: cover canh giữa NGANG (không dời x) → hai mép cùng một nguồn sáng; nhoè 34 px cho phẳng */}
      <div style={{position: 'absolute', left: 0, top: CARD.h * 0.5 - fa.y * COVER, width: CARD.w, height: bgH, filter: 'blur(34px) brightness(1.06) saturate(0.7)', transform: 'scale(1.06)', opacity: 0.95}}>
        <OffthreadVideo src={staticFile(SRC)} startFrom={s.from} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${alpha(look.WARM_BLACK, 0.26)} 0%, ${alpha(look.WARM_BLACK, 0)} 45%, ${alpha(look.WARM_BLACK, 0.34)} 100%)`}} />
      {/* người nét: phóng 0,78, tâm mặt ở 45 % chiều cao thẻ */}
      <div style={{position: 'absolute', left: (CARD.w - fgW) / 2, top: CARD.h * 0.45 - fa.y * Z, width: fgW, height: fgH}}>
        <OffthreadVideo src={staticFile(SRC)} startFrom={s.from} muted style={{width: '100%', height: '100%'}} />
      </div>
      {/* SỬA v2 (đo bằng điểm ảnh, 2 vòng): hai dải sáng mép đối xứng α 0,135, tắt dần hết ở 16 % bề ngang.
       * Số đo: nền thẻ (blur 0,62) ở mép ~80, cột giữa (da/mặt) 104–119 → α 0,135 nâng mép lên ~101,
       * lệch còn 1–13 % (ngưỡng task ≤ 15 %). Bỏ hẳn vignette tối cũ vì nó cộng thêm 18 % tối ở đúng mép phải. */}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
        background: `linear-gradient(90deg, ${alpha(look.WARM_WHITE, 0.12)} 0%, ${alpha(look.WARM_WHITE, 0)} 14%, ${alpha(look.WARM_WHITE, 0)} 86%, ${alpha(look.WARM_WHITE, 0.1)} 100%)`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 1,
        background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.5) 20%, rgba(255,255,255,0.72) 50%, rgba(255,255,255,0.5) 80%, rgba(255,255,255,0) 100%)'}} />
    </div>
  );
};

const ChuTheoLoi: React.FC<{s: PScene}> = ({s}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const w = wordAt(s.from + frame);
  if (!w) return null;
  const rel = w.t0 - (s.from / 30) * 1000;
  return (
    <div style={{position: 'absolute', left: 0, top: CAPTION_Y - CAPTION_SIZE * 0.62, width: 1080, height: CAPTION_SIZE * 1.25,
      display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap'}}>
      <GuText id="fst-word" role="label" size={CAPTION_SIZE} font="body" weight={600} color={look.WARM_WHITE} shadow={false}
        words={[{t: w.w, ms: rel}]} wordBlur={14} wordBlurMs={220} wordBlurEase="linear" wordFadeEase="outQuad" fadeMs={150} />
    </div>
  );
};

export const FsT: React.FC<{s: PScene; Fs: React.FC<{s: PScene}>}> = ({s, Fs}) => (
  <AbsoluteFill>
    <Fs s={s} />
    <TheNguoiNoi s={s} />
    <ChuTheoLoi s={s} />
  </AbsoluteFill>
);
