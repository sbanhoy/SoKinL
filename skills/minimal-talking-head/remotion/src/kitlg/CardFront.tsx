// kitlg/CardFront.tsx — FRONT face of a credit card (85.6 : 54), chip + contactless + masked number + 2 network circles, NO magstripe.
// Extracted 1:1 from thu2lg_v3/v3/kit.tsx. Rule (motion-plan v3): cards are always shown from the FRONT; no real bank logo.
import React from 'react';
import {alpha, C, clamp01, FONT_F, lerp} from './theme';

/** Contactless symbol (4 arcs). */
export const Contactless: React.FC<{size: number; color: string; sw?: number}> = ({size, color, sw = 0.09}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block'}}>
    {[0, 1, 2, 3].map((i) => {
      const r = 16 + i * 14;
      const a = 0.62; // nửa góc cung (rad)
      const x0 = 22 + i * 7;
      return (
        <path key={i} d={`M ${x0} ${50 - r * Math.sin(a)} A ${r} ${r} 0 0 1 ${x0} ${50 + r * Math.sin(a)}`} fill="none" stroke={color}
          strokeWidth={sw * 100} strokeLinecap="round" />
      );
    })}
  </svg>
);

/** Mặt TRƯỚC thẻ tín dụng, tỉ lệ 85,6 : 54. Chip + không tiếp xúc + số che + 2 vòng mạng. KHÔNG dải từ.
 *  sheen: 0..1 vị trí vệt sáng quét chéo (−1 = tắt). */
export const CARD_RATIO = 54 / 85.6;
export type CardFrontProps = {w: number; sheen?: number; style?: React.CSSProperties; last4?: string; holder?: string; expiry?: string};
export const CardFront: React.FC<CardFrontProps> = ({w, sheen = -1, style, last4 = '4821', holder = 'NGUYEN VAN A', expiry = '08/29'}) => {
  const h = w * CARD_RATIO;
  const u = w / 100; // đơn vị = 1 % bề ngang
  const sx = lerp(-60, 160, clamp01(sheen));
  return (
    <div style={{position: 'relative', width: w, height: h, borderRadius: 4.2 * u, overflow: 'hidden',
      background: `linear-gradient(128deg, #3E4C70 0%, #2A3452 38%, ${C.NAVY} 62%, #151A28 100%)`, ...style}}>
      {/* hoa văn sóng mờ */}
      <svg width={w} height={h} viewBox="0 0 100 63" preserveAspectRatio="none" style={{position: 'absolute', inset: 0, opacity: 0.16}}>
        {Array.from({length: 9}).map((_, i) => (
          <path key={i} d={`M -5 ${18 + i * 6} C 25 ${4 + i * 6}, 55 ${40 + i * 5}, 105 ${12 + i * 6}`} fill="none" stroke="#9FB2E0" strokeWidth={0.35} />
        ))}
      </svg>
      {/* viền sáng trong */}
      <div style={{position: 'absolute', inset: 0, borderRadius: 4.2 * u, boxShadow: `inset 0 0 0 ${0.25 * u}px ${alpha('#FFFFFF', 0.14)}, inset 0 ${0.6 * u}px ${1.2 * u}px ${alpha('#FFFFFF', 0.12)}`}} />
      {/* tên ngân hàng giả lập: chỉ một vạch chữ, không logo */}
      <div style={{position: 'absolute', left: 7 * u, top: 6.5 * u, width: 22 * u, height: 2.2 * u, borderRadius: u, background: alpha('#EAF0FF', 0.55)}} />
      <div style={{position: 'absolute', left: 7 * u, top: 10.2 * u, width: 13 * u, height: 1.4 * u, borderRadius: u, background: alpha('#EAF0FF', 0.28)}} />
      {/* chip */}
      <div style={{position: 'absolute', left: 8 * u, top: 21 * u, width: 12.5 * u, height: 9.6 * u, borderRadius: 1.6 * u,
        background: `linear-gradient(135deg, #F6E3A6 0%, #D8B45E 45%, #B48A36 70%, #EBD08A 100%)`,
        boxShadow: `inset 0 0 0 ${0.18 * u}px ${alpha('#6B4E16', 0.55)}, 0 ${0.2 * u}px ${0.5 * u}px ${alpha('#000', 0.35)}`}}>
        <svg width="100%" height="100%" viewBox="0 0 125 96" style={{position: 'absolute', inset: 0}}>
          <g fill="none" stroke="#7A5A1C" strokeWidth={3} opacity={0.7}>
            <path d="M 0 32 H 40 M 0 64 H 40 M 85 32 H 125 M 85 64 H 125 M 40 12 V 84 M 85 12 V 84" />
            <rect x={40} y={30} width={45} height={36} rx={8} />
          </g>
        </svg>
      </div>
      {/* không tiếp xúc */}
      <div style={{position: 'absolute', left: 23 * u, top: 21.6 * u}}>
        <Contactless size={8.6 * u} color={alpha('#EAF0FF', 0.85)} />
      </div>
      {/* số che */}
      <div style={{position: 'absolute', left: 8 * u, top: 37 * u, display: 'flex', gap: 4.2 * u, fontFamily: FONT_F, fontWeight: 600,
        fontSize: 5.6 * u, letterSpacing: '0.08em', color: alpha('#EEF2FF', 0.92), textShadow: `0 ${0.15 * u}px 0 ${alpha('#000', 0.45)}`}}>
        <span>••••</span><span>••••</span><span>••••</span><span>{last4}</span>
      </div>
      <div style={{position: 'absolute', left: 8 * u, top: 48.5 * u, fontFamily: FONT_F, fontWeight: 600, fontSize: 3.2 * u, letterSpacing: '0.12em', color: alpha('#EEF2FF', 0.7)}}>
        {holder}
      </div>
      <div style={{position: 'absolute', left: 50 * u, top: 48.5 * u, fontFamily: FONT_F, fontWeight: 600, fontSize: 3.2 * u, letterSpacing: '0.1em', color: alpha('#EEF2FF', 0.7)}}>
        {expiry}
      </div>
      {/* 2 vòng mạng (không logo hãng) */}
      <div style={{position: 'absolute', right: 6.5 * u, bottom: 5.5 * u, display: 'flex'}}>
        <div style={{width: 9.5 * u, height: 9.5 * u, borderRadius: '50%', background: alpha(C.GOLD_A, 0.95)}} />
        <div style={{width: 9.5 * u, height: 9.5 * u, borderRadius: '50%', background: alpha('#D9694B', 0.88), marginLeft: -3.8 * u, mixBlendMode: 'screen'}} />
      </div>
      {/* vệt sáng quét */}
      {sheen >= 0 ? (
        <div style={{position: 'absolute', top: -20 * u, left: `${sx}%`, width: 26 * u, height: h + 40 * u, transform: 'rotate(22deg)',
          background: `linear-gradient(90deg, ${alpha('#FFFFFF', 0)} 0%, ${alpha('#FFFFFF', 0.22)} 50%, ${alpha('#FFFFFF', 0)} 100%)`}} />
      ) : null}
      {/* ánh sáng chung từ trên trái */}
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(160deg, ${alpha('#FFFFFF', 0.12)} 0%, ${alpha('#FFFFFF', 0)} 40%)`}} />
    </div>
  );
};

