// Kinetic typography helpers (self-contained; replaces mg-styles-15 port until src/vendor lands).
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {EASE} from '../theme';

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

/** Per-character mask reveal — cheaper than blur filters, reads as premium TV typography. */
export const MaskLine = ({
  text,
  frame,
  start = 0,
  perChar = 0.9,
  duration = 16,
  style,
  charStyle,
}) => {
  const chars = [...String(text ?? '')];
  return (
    <span style={{display: 'inline-block', whiteSpace: 'pre', ...style}}>
      {chars.map((char, index) => {
        const p = clamp01((frame - start - index * perChar) / duration);
        const eased = easeOutCubic(p);
        return (
          // NOTE: never use overflow:hidden here — Vietnamese horns (Ư/Ừ/Ử/Ự) and stacked
          // diacritics paint outside the advance box and would be clipped. clip-path keeps the
          // mask reveal (bottom edge) while allowing paint outside the box (negative insets).
          <span
            key={`${char}-${index}`}
            style={{
              display: 'inline-block',
              verticalAlign: 'bottom',
              clipPath: 'inset(-45% -14% 0 -14%)',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                transform: `translateY(${((1 - eased) * 108).toFixed(2)}%)`,
                opacity: p <= 0 ? 0 : 1,
                ...charStyle,
              }}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          </span>
        );
      })}
    </span>
  );
};

/** Fade + soft rise. `start`/`duration` are absolute frames, no bounce. */
export const FadeUp = ({frame, start = 0, duration = 18, distance = 16, style, children}) => {
  const p = interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(...EASE.out),
  });
  if (p <= 0) return null;
  return (
    <div style={{opacity: p, transform: `translateY(${(1 - p) * distance}px)`, ...style}}>
      {children}
    </div>
  );
};

/** Letter-spacing tracking-in (title hero). Values in px for the current font size. */
export const TrackingIn = ({
  frame,
  start = 0,
  duration = 34,
  spacingFrom = 54,
  spacingTo = 2,
  style,
  children,
}) => {
  const p = interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(...EASE.soft),
  });
  if (p <= 0) return null;
  return (
    <div
      style={{
        opacity: Math.min(1, p * 1.6),
        letterSpacing: `${(spacingFrom + (spacingTo - spacingFrom) * p).toFixed(2)}px`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Simple opacity fade helper for solid layers. */
export const fadeOpacity = (frame, start, end, from = 0, to = 1) =>
  interpolate(frame, [start, end], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
