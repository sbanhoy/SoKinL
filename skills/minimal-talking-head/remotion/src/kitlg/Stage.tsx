// kitlg/Stage.tsx — cream stage + slow camera push, floor shadow, light sheen, static label text.
// Extracted 1:1 from thu2lg_v3/v3/kit.tsx (Stage, FloorShadow, Txt) — same numbers, no redesign.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {GuText} from '../gu/Text';
import {alpha, C, PUSH, ZONE} from './theme';

/** Cream background + camera push 1.00 → 1.05 for the whole scene (inOut sine) around (540, ZONE.cy). */
export const CreamStage: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, Math.max(1, dur - 1)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
  const z = 1 + PUSH * t;
  return (
    <AbsoluteFill style={{backgroundColor: C.CREAM_SHADE, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 60% at 50% 36%, ${C.CREAM_HI} 0%, ${C.CREAM} 45%, ${C.CREAM_SHADE} 100%)`}} />
      <AbsoluteFill style={{transform: `scale(${z.toFixed(5)})`, transformOrigin: `50% ${ZONE.cy}px`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Soft elliptical floor shadow under an object (cx = centre x, y = floor line, w = width). */
export const FloorShadow: React.FC<{cx: number; y: number; w: number; o?: number}> = ({cx, y, w, o = 0.22}) => (
  <div style={{position: 'absolute', left: cx - w / 2, top: y - w * 0.06, width: w, height: w * 0.12, borderRadius: '50%',
    background: `radial-gradient(ellipse at 50% 50%, ${alpha(C.NAVY, o)} 0%, ${alpha(C.NAVY, 0)} 70%)`}} />
);

/** Diagonal light sheen sweeping across a surface. p 0..1 = progress; from/to = left px range. */
export const Sheen: React.FC<{p: number; from: number; to: number; width: number; height: number; top: number; deg: number; strength: number}> = (q) => (
  <div style={{position: 'absolute', top: q.top, left: q.from + (q.to - q.from) * q.p, width: q.width, height: q.height, transform: `rotate(${q.deg}deg)`,
    background: `linear-gradient(90deg, ${alpha('#FFFFFF', 0)}, ${alpha('#FFFFFF', q.strength)}, ${alpha('#FFFFFF', 0)})`}} />
);

/** Static label text registered in the gu manifest (GuText). weight ≥ 700 → accent font. */
export const Txt: React.FC<{id: string; text: string; size: number; weight?: number; color?: string; dim?: number; align?: 'left' | 'center' | 'right'; tabular?: boolean; style?: React.CSSProperties; role?: string}> = (p) => (
  <GuText id={p.id} role={p.role ?? 'label'} size={p.size} font={p.weight && p.weight >= 700 ? 'accent' : 'body'} weight={p.weight ?? 500}
    text={p.text} color={p.color ?? C.NAVY} dim={p.dim} shadow={false} inFrame={0} align={p.align ?? 'left'} tabular={p.tabular} style={p.style} />
);
