// kin2/kc/prims.tsx — vật liệu dùng chung cho cảnh Kallaway của Kin tập 2 (Claude Opus/Pro 06/12/2026).
// Hướng anh chốt 22:10: hình VIẾT RIÊNG bằng mã, có chiều sâu và chuyển động thật; không thẻ kem phẳng.
// Sân khấu tối ấm + đèn rọi từ trên, vật 3D (perspective), bóng đổ xuống sàn, máy quay đẩy nhẹ + trôi ngang.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp01, FONT_F, lerp, OUT_EXPO, sp, tw} from '../../kitlg/theme';
import {PScene} from '../common';

export const K = {
  // v6 (07/12, Opus, anh lệnh «tươi sáng, không nền tối, nhấn xanh non»): bộ 43 @hoanganh_thrive «Xanh navy – Trắng sương – Neon»
  // ĐẢO VAI: trắng sương #FDFAFF làm nền, navy #0B2642 làm mực, neon #D3F402 làm nhấn duy nhất. GOLD/RED giữ tên (nhiều chỗ dùng) = nhấn.
  // Chữ không mặc màu nhấn (hallmark): T tự đổi chữ màu nhấn thành chữ mực trên vạch dạ quang. Bản v5 tối: work/p4/src-v5/kc/.
  BG0: '#FDFAFF', BG1: '#F2F1F6', INK: '#0B2642', DIM: 'rgba(11,38,66,0.58)', FAINT: 'rgba(11,38,66,0.16)',
  GOLD: '#D3F402', GOLD_D: '#A6C000', RED: '#D3F402', RED_D: '#A6C000', GREEN: '#0B2642', GLASS: '#E9ECF1', SCREEN: '#FFFFFF',
  ACC: '#D3F402',
};
export const a = (hex: string, al: number) => {
  const h = hex.replace('#', '');
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${al})`;
};

const norm = (w: string) => w.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]/gu, '');
/** khung (tính từ đầu cảnh) lúc NÓI từ `w` lần thứ nth; không thấy → fb (tỉ lệ 0..1 của cảnh nếu < 1). */
export const beat = (s: PScene, w: string, nth = 0, fb = 0.3): number => {
  const h = s.spoken.filter((x) => norm(x.w) === norm(w))[nth];
  if (h) return h.f - s.from;
  return fb < 1 ? Math.round(fb * s.dur) : fb;
};
export const pop = (f: number, at: number) => sp(f, at, 13, 160);
export const ease = (f: number, a0: number, b0: number) => tw(f, a0, b0, OUT_EXPO);

/** v6 sân khấu sáng phẳng: nền trắng sương, sàn lưới mực rất nhạt; không quầng, không hạt, không viền tối; máy quay đứng yên (hallmark:
 *  máy chỉ đi khi có lý do). `tint` giữ để tương thích, chỉ còn là vũng sáng sàn rất nhẹ. Vùng vẽ y 120–1290. */
/** v7 (08/12): lớp hiệu ứng do kc/fx.tsx bơm vào — `back` vẽ SAU vật (Cover Story, Glass Typography), `fg` dời/thu vật để nhường chỗ. */
export const StageFx = React.createContext<{back?: React.ReactNode; fg?: React.CSSProperties}>({});
export const Stage: React.FC<{s: PScene; children: React.ReactNode; tint?: string}> = ({s, children, tint = K.INK}) => {
  const fx = React.useContext(StageFx); // v5: quầng nền mặc định bạc trung tính; đỏ chỉ ở cảnh báo động
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: K.BG0, fontFamily: FONT_F}}>
      <div style={{position: 'absolute', left: -200, right: -200, top: 1010, height: 700, transform: 'perspective(900px) rotateX(62deg)', transformOrigin: '50% 0%',
        background: `radial-gradient(50% 40% at 50% 10%, ${a(tint === K.INK ? K.INK : K.ACC, tint === K.INK ? 0.03 : 0.1)} 0%, rgba(0,0,0,0) 70%), repeating-linear-gradient(90deg, ${a(K.INK, 0.05)} 0 2px, transparent 2px 120px)`}} />
      {fx.back ? <div style={{position: 'absolute', inset: 0}}>{fx.back}</div> : null}
      <div style={{position: 'absolute', inset: 0, ...fx.fg}}>{children}</div>
    </div>
  );
};

/** Bóng đổ trên sàn dưới vật (elip mờ). */
export const Floor: React.FC<{x: number; y: number; w: number; k?: number}> = ({x, y, w, k = 1}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: w * 0.16, borderRadius: '50%',
    background: 'radial-gradient(closest-side, rgba(11,38,66,0.22), rgba(11,38,66,0))', opacity: k, filter: 'blur(6px)'}} />
);

export const T: React.FC<{children: React.ReactNode; size?: number; w?: number; color?: string; style?: React.CSSProperties; mono?: boolean}> = (
  {children, size = 44, w = 700, color = K.INK, style, mono}) => (
  color === K.ACC || color === K.ACC_D
    ? <div style={{fontFamily: FONT_F, fontSize: size, fontWeight: w, color: K.INK, lineHeight: 1.15, letterSpacing: size > 90 ? -2 : 0,
        fontVariantNumeric: mono ? 'tabular-nums' : undefined, whiteSpace: 'nowrap', ...style}}>
        <span style={{background: `linear-gradient(180deg, transparent 42%, ${K.ACC} 42%, ${K.ACC} 92%, transparent 92%)`, padding: '0 0.12em',
          boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}}>{children}</span>
      </div>
    : <div style={{fontFamily: FONT_F, fontSize: size, fontWeight: w, color, lineHeight: 1.15, letterSpacing: size > 90 ? -2 : 0,
        fontVariantNumeric: mono ? 'tabular-nums' : undefined, whiteSpace: 'nowrap', ...style}}>{children}</div>
);

/** Điện thoại 3D: thân kim loại, viền, màn hình tối có ánh phản chiếu. Đặt theo tâm (cx, cy). */
export const Phone: React.FC<{cx: number; cy: number; w?: number; ry?: number; rx?: number; rz?: number; k?: number; children?: React.ReactNode; glow?: string}> = (
  {cx, cy, w = 470, ry = -14, rx = 8, rz = 0, k = 1, children, glow}) => {
  const h = w * 2.05;
  return (
    <div style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, perspective: 1600}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - k) * 140}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${lerp(0.86, 1, k)})`,
        opacity: clamp01(k * 1.6), transformStyle: 'preserve-3d', borderRadius: w * 0.13,
        background: K.INK, padding: w * 0.028, boxSizing: 'border-box',
        boxShadow: `0 30px 60px ${a(K.INK, 0.16)}${glow ? `, 0 0 120px ${a(K.ACC, 0.45)}` : ''}`}}>
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: w * 0.105, overflow: 'hidden', background: K.SCREEN}}>
          {children}
          <div style={{position: 'absolute', left: '50%', top: w * 0.03, width: w * 0.28, height: w * 0.065, marginLeft: -w * 0.14, borderRadius: 99, background: K.INK}} />
          <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
            background: 'none'}} />
        </div>
      </div>
    </div>
  );
};

/** Khối 3D (hộp có mặt trên + mặt bên) — dùng cho cột hạn mức, cục tiền, khối nợ. */
export const Block: React.FC<{x: number; y: number; w: number; h: number; d?: number; color?: string; k?: number; label?: React.ReactNode}> = (
  {x, y, w, h, d = 46, color = K.GOLD, k = 1, label}) => {
  const hh = h * k;
  return (
    <div style={{position: 'absolute', left: x, top: y - hh, width: w + d, height: hh + d}}>
      <div style={{position: 'absolute', left: 0, top: d, width: w, height: hh,
        background: color}}>
        {label}
      </div>
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: d, transform: 'skewX(-45deg)', transformOrigin: '0 100%',
        background: `color-mix(in srgb, ${color} 62%, #FFFFFF)`}} />
      <div style={{position: 'absolute', left: w, top: d, width: d, height: hh, transform: 'skewY(-45deg)', transformOrigin: '0 0',
        background: `color-mix(in srgb, ${color} 72%, #0B2642)`}} />
    </div>
  );
};

/** Đồng xu nhìn nghiêng (elip vàng có cạnh). */
export const Coin: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 70, o = 1}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r * 0.38, width: r * 2, height: r * 0.76 + 16, opacity: o}}>
    <div style={{position: 'absolute', left: 0, top: 16, width: r * 2, height: r * 0.76, borderRadius: '50%', background: K.GOLD_D}} />
    <div style={{position: 'absolute', left: 0, top: 0, width: r * 2, height: r * 0.76, borderRadius: '50%',
      background: K.ACC, boxShadow: `inset 0 0 0 5px ${K.GOLD_D}`}} />
  </div>
);

/** Thẻ tối nổi (số liệu, danh sách) có viền sáng mảnh. */
export const Slab: React.FC<{x: number; y: number; w: number; h: number; k?: number; children?: React.ReactNode; edge?: string; tilt?: number}> = (
  {x, y, w, h, k = 1, children, edge = K.GOLD, tilt = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, perspective: 1400}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 34, boxSizing: 'border-box', padding: 44,
      transform: `translateY(${(1 - k) * 90}px) rotateX(${tilt + (1 - k) * 25}deg) scale(${lerp(0.9, 1, k)})`, opacity: clamp01(k * 1.5),
      background: '#FFFFFF', border: `2px solid ${edge === K.ACC ? K.INK : a(K.INK, 0.14)}`,
      boxShadow: `0 24px 50px ${a(K.INK, 0.1)}`}}>
      {children}
    </div>
  </div>
);

/** Đếm số có định dạng dấu chấm nghìn. */
export const vnd = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** Nhãn nhỏ (v6 hallmark: bỏ in hoa giãn chữ, chữ thường đậm vừa màu mực nhạt). */
export const Eyebrow: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, size = 30}) => (
  <T size={size} w={600} color={K.DIM}>{children}</T>
);

/** Nhãn "minh hoạ" góc dưới phải vùng vẽ (màn hình app tự vẽ, không phải app thật). */
export const MinhHoa: React.FC = () => (
  <div style={{position: 'absolute', right: 70, top: 1236}}><T size={24} w={500} color={K.FAINT}>minh hoạ</T></div>
);

export {clamp01, lerp};
