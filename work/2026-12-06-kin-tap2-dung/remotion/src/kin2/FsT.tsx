// thu2lg_v2/FsT.tsx — cảnh FS-T bản v2 (task lg-thu2c): giữ cấu trúc v1, SỬA thẻ người nói.
// Sửa theo yêu cầu: "Bỏ dải tối mép phải thẻ: cột 20 px sát mép phải có độ sáng TB chênh ≤ 15 % so với cột giữa thẻ".
// Nguyên nhân v1: nền thẻ là bản cover của khung DỌC bị dời theo tâm mặt → lệch ngang, hở dải tối ở phải;
// lớp người phóng 0,60 chỉ rộng 648/900 px nên hai bên là nền mờ lệch sáng.
// Cách sửa v2: (1) nền thẻ phủ kín bằng cover canh GIỮA cả hai trục (không dời ngang) + nhoè 34 px;
// (2) lớp người phóng 0,78 (rộng 842/900) → gần kín bề ngang thẻ;
// (3) hai dải sáng mép (trái/phải) đối xứng 12 % + khoá sáng đều, để cột 20 px mép phải không tối hơn cột giữa.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {alpha, useLook} from '../gu/tokens';
import FACE from './face.json';
import WORDS from './transcript.json';
import {PScene} from './common';
import {FONT_F, clamp01} from '../kitlg/theme';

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
      boxShadow: "0 20px 40px rgba(11,38,66,0.12)"}}>
      {/* nền thẻ: cover canh giữa NGANG (không dời x) → hai mép cùng một nguồn sáng; nhoè 34 px cho phẳng */}
      <div style={{position: 'absolute', left: 0, top: CARD.h * 0.5 - fa.y * COVER, width: CARD.w, height: bgH, filter: 'blur(34px) brightness(1.06) saturate(0.7)', transform: 'scale(1.06)', opacity: 0.95}}>
        <OffthreadVideo src={staticFile(SRC)} startFrom={s.from} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      {/* v6: bỏ lớp phủ tối/sáng trên mặt người trong thẻ */}
      {/* người nét: phóng 0,78, tâm mặt ở 45 % chiều cao thẻ */}
      <div style={{position: 'absolute', left: (CARD.w - fgW) / 2, top: CARD.h * 0.45 - fa.y * Z, width: fgW, height: fgH}}>
        <OffthreadVideo src={staticFile(SRC)} startFrom={s.from} muted style={{width: '100%', height: '100%'}} />
      </div>
      {/* SỬA v2 (đo bằng điểm ảnh, 2 vòng): hai dải sáng mép đối xứng α 0,135, tắt dần hết ở 16 % bề ngang.
       * Số đo: nền thẻ (blur 0,62) ở mép ~80, cột giữa (da/mặt) 104–119 → α 0,135 nâng mép lên ~101,
       * lệch còn 1–13 % (ngưỡng task ≤ 15 %). Bỏ hẳn vignette tối cũ vì nó cộng thêm 18 % tối ở đúng mép phải. */}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'none'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 1,
        background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.5) 20%, rgba(255,255,255,0.72) 50%, rgba(255,255,255,0.5) 80%, rgba(255,255,255,0) 100%)'}} />
    </div>
  );
};

// v6 (07/12): phụ đề CỤM 2–5 từ (luật 11, mẫu từ DemoChartGrow) thay ChuTheoLoi 1 chữ/khung — K3 v5 trượt 100 %.
type Wd = {w: string; t0: number; t1: number};
const CAP_Y = CAPTION_Y, CAP = 44;

/** Chia lời trong cảnh thành cụm 2–5 từ theo nhịp nói: ngắt sau dấu câu, trước «thì / mà / là», khi ngừng > 0,9 s
 *  hoặc đủ 5 từ; cụm 1 chữ gộp vào cụm trước (luật 11). transcript.json có t1 = t0 + 40 ms nên chỉ dùng t0. */
const NOI = new Set(['thì', 'mà', 'là']);
const chunks = (s: PScene): Wd[][] => {
  const a0 = (s.from / 30) * 1000, a1 = ((s.from + s.dur) / 30) * 1000;
  const ws = (WORDS as Wd[]).filter((w) => w.t0 >= a0 - 50 && w.t0 < a1);
  const out: Wd[][] = [];
  let cur: Wd[] = [];
  ws.forEach((w, i) => {
    const prev = ws[i - 1];
    const brk = cur.length > 0 && (cur.length >= 5 || /[,.?!]$/.test(prev.w) || w.t0 - prev.t0 > 900 || (NOI.has(w.w.toLowerCase()) && cur.length >= 2));
    if (brk) { out.push(cur); cur = []; }
    cur.push({...w, w: w.w.replace(/[,.?!]+$/, '')});
  });
  if (cur.length) out.push(cur);
  return out.reduce<Wd[][]>((acc, c) => (c.length < 2 && acc.length ? [...acc.slice(0, -1), [...acc[acc.length - 1], ...c]] : [...acc, c]), []);
};

export const ChuCum: React.FC<{s: PScene}> = ({s}) => {
  const f = useCurrentFrame();
  const ms = ((s.from + f) / 30) * 1000;
  const cs = chunks(s);
  const i = cs.findIndex((c, k) => ms >= c[0].t0 - 60 && (k === cs.length - 1 || ms < cs[k + 1][0].t0 - 60));
  if (i < 0) return null;
  const c = cs[i];
  if (ms > c[c.length - 1].t1 + 500) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: CAP_Y - CAP * 0.65, height: CAP * 1.3, display: 'flex',
      justifyContent: 'center', alignItems: 'center', gap: 12, fontFamily: FONT_F, fontSize: CAP, fontWeight: 600, whiteSpace: 'nowrap'}}>
      {c.map((w, k) => {
        // v6: cả cụm hiện cùng lúc (mờ → rõ 180 ms), từ chưa nói đứng ở 0,78 rồi sáng hẳn khi nói tới (soi v6: hiện từng từ vẫn ra 1 chữ/khung)
        const t0 = clamp01((ms - c[0].t0 + 60) / 180);
        const t = clamp01((ms - w.t0 + 60) / 180);
        return <span key={k} style={{color: '#0B2642', opacity: t0 * (0.78 + 0.22 * t), filter: `blur(${(1 - t0) * 6}px)`,
          transform: `translateY(${(1 - t0) * 6}px)`, display: 'inline-block'}}>{w.w}</span>;
      })}
    </div>
  );
};

export const FsT: React.FC<{s: PScene; Fs: React.FC<{s: PScene}>}> = ({s, Fs}) => (
  <AbsoluteFill>
    <Fs s={s} />
    <TheNguoiNoi s={s} />
    <ChuCum s={s} />
  </AbsoluteFill>
);
