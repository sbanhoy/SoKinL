// gu-kit · Footage.tsx — lớp hình thật: A-roll, lớp người tách nền, clip B-roll, hạt phim.
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {BLUR_PX, EASE, fr, H, MS, ramp, useLook, W} from './tokens';

/** Hạt phim mịn (L08: độ rõ 4–8 %; L10: B-roll thêm hạt). Đổi hạt mỗi 2 khung cho giống phim. */
export const Grain: React.FC<{opacity?: number; id?: string}> = ({opacity = 0.07, id = 'gu-grain'}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(look.WARM_WHITE.slice(i, i + 2), 16) / 255);
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity, pointerEvents: 'none'}}>
      <filter id={id} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(frame / 2) + 3} />
        {/* màu = WARM_WHITE, độ rõ = nhiễu kênh R kéo tương phản */}
        <feColorMatrix type="matrix" values={`0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  2.2 0 0 0 -0.6`} />
      </filter>
      <rect width={W} height={H} filter={`url(#${id})`} />
    </svg>
  );
};

type VideoProps = {
  src?: string; // tên file trong public/ hoặc URL
  startFrom?: number; // khung bắt đầu trong file nguồn
  /** T02 / HOOK: nhoè 16 → 0 px trong 250 ms + thu 108 → 100 % trong 600 ms, outCubic. Chỉ dùng khi mở video
   *  hoặc vừa từ cảnh minh hoạ / người nói khác về. Cùng người nói thì cắt cứng (T01). */
  softIn?: boolean;
  /** N03: cắt nhảy đổi cỡ khung 1,10–1,20. 1 = nguyên khung. */
  punch?: number;
  /** Tâm phóng khi punch (0–1). Mặc định quanh mặt. */
  originX?: number;
  originY?: number;
  style?: React.CSSProperties;
};
const srcOf = (s: string) => (/^https?:|^\//.test(s) ? s : staticFile(s));

/** A-roll 9:16 kín khung. Mỗi video bọc AbsoluteFill riêng để chồng lớp đúng. */
export const ARoll: React.FC<VideoProps & {softZoom?: boolean}> = ({src = 'aroll.mp4', startFrom = 0, softIn, softZoom = true, punch = 1, originX = 0.5, originY = 0.3, style}) => {
  const frame = useCurrentFrame();
  const blur = softIn ? BLUR_PX * (1 - ramp(frame, 0, MS.blurIn)) : 0;
  // thêm 17/11 (P3): softZoom=false → T02 chỉ nhoè → nét (Rule Book T02: "kèm thu … nếu muốn")
  const zoom = softIn && softZoom ? 1.08 - 0.08 * ramp(frame, 0, MS.hookZoom) : 1;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <OffthreadVideo
        src={srcOf(src)}
        startFrom={startFrom}
        style={{
          width: W, height: H, objectFit: 'cover',
          transform: `scale(${punch * zoom})`, transformOrigin: `${originX * 100}% ${originY * 100}%`,
          filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
          ...style,
        }}
      />
    </AbsoluteFill>
  );
};

/** Lớp người đã tách nền (VP9 có alpha), CÙNG số khung và cùng punch/origin với A-roll bên dưới (IMG2, Q31). */
export const PersonLayer: React.FC<VideoProps> = ({src = 'person.webm', startFrom = 0, punch = 1, originX = 0.5, originY = 0.3}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <OffthreadVideo
      src={srcOf(src)}
      startFrom={startFrom}
      transparent
      muted
      style={{width: W, height: H, objectFit: 'cover', transform: `scale(${punch})`, transformOrigin: `${originX * 100}% ${originY * 100}%`}}
    />
  </AbsoluteFill>
);

/** Clip B-roll kín khung, chỉnh về "một bộ" (L10): hạ bão hoà 15–30 % + hạt phim.
 *  Clip tĩnh: đẩy máy 3–5 % trong 1,2 s, tuyến tính (mục 3.3). `crop` = phóng vào một vùng (chỉ để làm vật giữ chỗ). */
export const BRollClip: React.FC<{
  src: string;
  startFrom?: number;
  push?: boolean;
  desat?: number; // 0,15–0,30
  crop?: {scale: number; x: number; y: number};
  width?: number | string;
  height?: number | string;
}> = ({src, startFrom = 0, push = true, desat = 0.22, crop, width = W, height = H}) => {
  const frame = useCurrentFrame();
  const z = push ? 1 + 0.04 * Math.min(1, frame / fr(1200)) : 1; // tuyến tính (3.3)
  const c = crop ?? {scale: 1, x: 0.5, y: 0.5};
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <OffthreadVideo
        src={srcOf(src)}
        startFrom={startFrom}
        muted
        style={{
          width, height, objectFit: 'cover',
          transform: `scale(${c.scale * z})`, transformOrigin: `${c.x * 100}% ${c.y * 100}%`,
          filter: `saturate(${1 - desat})`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Ảnh tĩnh dùng như B-roll (ảnh thật, hoặc vật giữ chỗ): cùng cách chỉnh màu + đẩy máy như BRollClip. */
export const BRollImage: React.FC<{src: string; desat?: number; zoom?: number; originX?: number; originY?: number; pushMs?: number}> = ({src, desat = 0.22, zoom = 1, originX = 0.5, originY = 0.5, pushMs = 1200}) => {
  const frame = useCurrentFrame();
  const z = zoom * (1 + 0.04 * Math.min(1, frame / fr(pushMs)));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Img src={srcOf(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: `${originX * 100}% ${originY * 100}%`, filter: `saturate(${1 - desat})`}} />
    </AbsoluteFill>
  );
};

const GRAD_TOP = {aroll: 1152, broll: 960} as const; // F13: A-roll từ Y 60 %; B-roll phủ 50 % dưới khung
/** Độ rõ của chuyển sắc đáy tại toạ độ y (dùng chung cho BottomGradient và phép đo của PresetSheet). */
export const gradientAlphaAt = (kind: 'aroll' | 'broll', strength: number, y: number, top: number = GRAD_TOP[kind]) => {
  const t = (y - top) / (H - top);
  return t <= 0 ? 0 : 0.9 * strength * EASE.inOutCubic(Math.min(1, t)); // F13: tới 90 %
};

/** Chuyển sắc đáy khung thay cho hộp nền chữ (F13).
 *  kind 'aroll': WARM_BLACK 0 % ở Y 60 % → 90 % ở Y 100 %; áo tối thì strength 0,5.
 *  kind 'broll': ACCENT_DARK phủ 50 % dưới khung (45–55 %); `warm` → WARM_BLACK (F13 cho phép).
 *  `span` (px, tuỳ): đoạn chuyển dài span rồi giữ 90 % tới đáy (mặc định: chuyển hết tới đáy). */
export const BottomGradient: React.FC<{kind?: 'aroll' | 'broll'; strength?: number; top?: number; warm?: boolean; span?: number}> = ({kind = 'aroll', strength = 1, top: topIn, warm, span}) => {
  const look = useLook();
  // thêm 17/11 (P3, look.md D1): `top` (px) = Y bắt đầu chuyển sắc; cảnh cận lộ cổ dùng Y 50 % (960) cho chữ ≥ 7:1
  // thêm 18/11 (P3 sửa 2): `warm` (B-roll ACCENT_DARK trông đục → WARM_BLACK), `span` (chữ hook đè hình in áo → chuyển nhanh hơn)
  const top = topIn ?? GRAD_TOP[kind];
  const [r, g, b] = [1, 3, 5].map((i) => parseInt((kind === 'aroll' || warm ? look.WARM_BLACK : look.ACCENT_DARK).slice(i, i + 2), 16));
  const a = 0.9 * strength; // F13: tới 90 %
  // QUYẾT ĐỊNH CỦA FABLE: 5 điểm dừng theo đường cong mềm (thay vì tuyến tính) để mép trên không thành vệt ngang
  const stop = (t: number) => `rgba(${r},${g},${b},${(a * EASE.inOutCubic(t)).toFixed(3)}) ${span ? `${Math.round(t * span)}px` : `${t * 100}%`}`;
  return (
    <div
      style={{
        position: 'absolute', left: 0, top, width: W, height: H - top, pointerEvents: 'none',
        background: `linear-gradient(to bottom, ${[0, 0.25, 0.5, 0.75, 1].map(stop).join(', ')})`,
      }}
    />
  );
};
