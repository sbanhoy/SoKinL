// gu-kit · FSTwo.tsx — FS1 (mục 3.9): hai thẻ bo góc xếp DỌC trên nền WARM_BLACK, khe ~1 %.
// Thẻ trên Y 1–45 % (hình minh hoạ, đổi clip theo vế), thẻ dưới Y 46–99 % (người nói vẫn đang nói);
// chữ ở đáy thẻ trên, ngay trên khe (Y 37–42 %), không đè lên khe. Cắt cứng vào. Anh ghi "phối hợp" (P07-A15).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {SpeechBlock, speechLayout} from './SpeechBlock';
import {GuWord} from './Text';
import {alpha, H, ramp, useLook, W} from './tokens';

const INSET = 14; // QUYẾT ĐỊNH CỦA FABLE: thẻ cách mép trái/phải 14 px (Rule Book chỉ ghi khe ~1 %)
const GAP = 19; // khe ~1 % H
const RADIUS = 32; // bán kính ~3 % W

export const FSTwo: React.FC<{
  id: string;
  top: React.ReactNode; // hình minh hoạ (clip / ảnh thật), tự phủ kín thẻ
  bottom: React.ReactNode; // người nói
  lead?: GuWord[][];
  accent?: GuWord[][];
  split?: number; // Y của mép dưới thẻ trên (px). Mặc định 45 % = 864
  splitFromY?: number; // nếu có: mép chia trôi từ đây về `split` trong 700 ms outCubic (P07-A01)
}> = ({id, top, bottom, lead, accent, split = 864, splitFromY}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const s = splitFromY === undefined ? split : splitFromY + (split - splitFromY) * ramp(frame, 0, 700);
  const cw = W - 2 * INSET;
  const card = (y: number, h: number, child: React.ReactNode, overlay?: React.ReactNode) => (
    <div style={{position: 'absolute', left: INSET, top: y, width: cw, height: h, borderRadius: RADIUS, overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${alpha(look.WARM_WHITE, 0.14)}`}}>
      <div style={{position: 'absolute', left: -INSET, top: 0, width: W, height: h}}>{child}</div>
      {overlay}
      <div style={{position: 'absolute', inset: 0, borderRadius: RADIUS, boxShadow: `inset 0 0 0 1px ${alpha(look.WARM_WHITE, 0.14)}`}} />
    </div>
  );
  const topH = s - 19;
  // chữ: mép dưới khối ở Y 42 % (806 px) hoặc cách khe 44 px, cái nào cao hơn
  const blockBottom = Math.min(806, s - 44);
  return (
    <div style={{position: 'absolute', inset: 0, background: look.WARM_BLACK}}>
      {card(19, topH, top, (
        // chuyển sắc ACCENT_DARK ở nửa dưới thẻ trên để chữ nổi (F13 cho B-roll)
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: topH * 0.55, background: `linear-gradient(to bottom, ${alpha(look.ACCENT_DARK, 0)}, ${alpha(look.ACCENT_DARK, 0.88)})`}} />
      ))}
      {card(s + GAP, H - 19 - (s + GAP), bottom)}
      <SpeechBlock id={`${id}-text`} lead={lead} accent={accent} variant="broll" chinY={0} centerY={blockBottom - speechLayout({lead, accent, variant: 'broll', chinY: 0}).height / 2} />
    </div>
  );
};
