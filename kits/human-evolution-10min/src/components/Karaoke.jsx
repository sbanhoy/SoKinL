// Karaoke subtitle — CONTRACTS §4 / brief §4.1:
// max 2 lines, active word #FFC21A + scale 1.02 (smooth, no bounce), read #EDE6D6,
// unread #EDE6D6 @45 %, soft shadow only (no solid box), bottom 12 % of frame.
import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONTS, LAYOUT, TYPE} from '../theme';

const clamp01 = (value) => Math.min(1, Math.max(0, value));

const splitFallbackWords = (line) => {
  const tokens = String(line.text || '')
    .split(/\s+/)
    .filter(Boolean);
  if (!tokens.length) return [];
  const span = Math.max(0.2, (line.e ?? 0) - (line.s ?? 0));
  const step = span / tokens.length;
  return tokens.map((token, index) => ({
    w: token,
    s: (line.s ?? 0) + step * index,
    e: (line.s ?? 0) + step * (index + 1),
  }));
};

// Last line that has already started (lines are sorted & non-overlapping per CONTRACTS §2.5).
const findLine = (lines, t) => {
  let lo = 0;
  let hi = lines.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if ((lines[mid].s ?? 0) <= t) {
      found = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return found;
};

export const Karaoke = ({lines = [], enabled = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  if (!enabled || !lines.length) return null;

  const index = findLine(lines, t);
  if (index === -1) return null;

  const line = lines[index];
  const next = lines[index + 1];
  const start = line.s ?? 0;
  const end = line.e ?? start + 1;
  const nextStart = next?.s ?? end + 0.4;

  // hide while waiting for the next line after a pause
  if (t > nextStart) return null;
  // and never leave a ghost line hanging during a long silence
  if (t > end + 0.9) return null;

  const fadeIn = interpolate(t, [start, start + 0.14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fadeOut = interpolate(t, [nextStart - 0.12, nextStart], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lineOpacity = Math.min(fadeIn, t < end ? 1 : Math.max(0.55, fadeOut));
  const lift = (1 - clamp01(fadeIn)) * 6;

  const words =
    Array.isArray(line.words) && line.words.length ? line.words : splitFallbackWords(line);

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        transform: 'translateX(-50%)',
        bottom: LAYOUT.karaokeBottom,
        width: LAYOUT.karaokeMaxWidth,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'flex-end',
        rowGap: 2,
        columnGap: 0,
        maxHeight: TYPE.karaoke * 1.5 * 2 + 6, // never more than 2 rows
        overflow: 'hidden',
        opacity: lineOpacity,
        marginTop: lift,
        pointerEvents: 'none',
      }}
    >
      {words.map((word, wordIndex) => {
        const ws = word.s ?? start;
        const we = word.e ?? ws + 0.2;
        const isActive = t >= ws && t < we;
        const isRead = t >= we;
        const scaleIn = interpolate(t, [ws, ws + 0.07], [1, 1.02], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const scaleOut = interpolate(t, [Math.max(ws, we), we + 0.1], [1.02, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const scale = isActive ? scaleIn : isRead ? scaleOut : 1;
        const color = isActive ? COLORS.accent : COLORS.ink;
        const opacity = isActive || isRead ? 1 : 0.45;
        const glow = isActive ? '0 0 20px rgba(255,194,26,0.34)' : '';
        return (
          <span
            key={`${word.w}-${wordIndex}`}
            style={{
              display: 'inline-block',
              fontFamily: FONTS.sans,
              fontWeight: 600,
              fontSize: TYPE.karaoke,
              lineHeight: 1.42,
              letterSpacing: '0.004em',
              color,
              opacity,
              transform: `scale(${scale.toFixed(4)})`,
              textShadow: `0 2px 22px rgba(0,0,0,0.94), 0 1px 3px rgba(0,0,0,0.9)${glow ? `, ${glow}` : ''}`,
              whiteSpace: 'pre',
              marginRight: wordIndex === words.length - 1 ? 0 : 12,
            }}
          >
            {word.w}
          </span>
        );
      })}
    </div>
  );
};
