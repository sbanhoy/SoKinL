// System overlays shared by every shot: era label, location label, source line, caption.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, LAYOUT, TYPE} from '../theme';
import {SOURCE_LINE_FRAMES} from '../config';

const easeOut = (frame, start, duration) =>
  interpolate(frame, [start, start + duration], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** Top-left: amber dot + era, location underneath (brief §4.1). */
export const EraLocationLabel = ({era, location, startOffset = 0}) => {
  const frame = useCurrentFrame();
  const p = easeOut(frame - startOffset, 0, 16);
  if (!era && !location) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: LAYOUT.safeX,
        top: LAYOUT.safeTop,
        opacity: p,
        transform: `translateY(${(1 - p) * 12}px)`,
      }}
    >
      {era ? (
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: COLORS.amber,
              boxShadow: '0 0 14px rgba(201,162,39,0.85)',
            }}
          />
          <span
            style={{
              fontFamily: FONTS.caps,
              fontWeight: 600,
              fontSize: TYPE.label,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              color: COLORS.ink,
              textShadow: '0 2px 14px rgba(0,0,0,0.9)',
            }}
          >
            {era}
          </span>
        </div>
      ) : null}
      {location ? (
        <div
          style={{
            marginTop: 9,
            marginLeft: 25,
            fontFamily: FONTS.caps,
            fontWeight: 600,
            fontSize: TYPE.labelSmall,
            letterSpacing: '0.13em',
            textTransform: 'uppercase',
            color: COLORS.inkMuted,
            textShadow: '0 2px 10px rgba(0,0,0,0.85)',
          }}
        >
          {location}
        </div>
      ) : null}
    </div>
  );
};

/** Dark top scrim so era/location stay legible over bright archival photos. */
export const TopScrim = () => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: '100%',
      height: 260,
      background: 'linear-gradient(180deg, rgba(7,9,8,0.62) 0%, rgba(7,9,8,0) 100%)',
      pointerEvents: 'none',
    }}
  />
);

/** Bottom-left source credit, visible for the first 6 s of every image (brief §4.1). */
export const SourceLine = ({asset, durationFrames}) => {
  const frame = useCurrentFrame();
  const label = asset?.sourceLabel || (asset ? 'Wikimedia Commons' : null);
  if (!label) return null;
  const fadeIn = interpolate(frame, [0, 12], [0, 0.4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fadeOut =
    durationFrames > SOURCE_LINE_FRAMES + 4
      ? interpolate(frame, [SOURCE_LINE_FRAMES - 14, SOURCE_LINE_FRAMES], [0.4, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
      : 0.4;
  const opacity = Math.min(fadeIn, fadeOut);
  if (opacity <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: LAYOUT.safeX,
        bottom: LAYOUT.sourceBottom,
        opacity,
        fontFamily: FONTS.caps,
        fontWeight: 600,
        fontSize: TYPE.labelSmall,
        letterSpacing: '0.11em',
        textTransform: 'uppercase',
        color: COLORS.ink,
        textShadow: '0 2px 8px rgba(0,0,0,0.9)',
      }}
    >
      {label}
    </div>
  );
};

/** Scientific name / date caption: sits above the subtitle, below the era label. */
export const ShotCaption = ({caption, durationFrames}) => {
  const frame = useCurrentFrame();
  if (!caption) return null;
  const fadeIn = interpolate(frame, [0, 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const hasFadeOut = durationFrames > 26;
  const fadeOut = hasFadeOut
    ? interpolate(frame, [durationFrames - 12, durationFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
    : 1;
  const opacity = Math.min(fadeIn, fadeOut);
  if (opacity <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: LAYOUT.safeX,
        top: 150,
        maxWidth: 820,
        opacity,
        fontFamily: FONTS.serifAlt,
        fontStyle: 'italic',
        fontWeight: 500,
        fontSize: TYPE.caption,
        lineHeight: 1.28,
        color: 'rgba(237,230,214,0.92)',
        textShadow: '0 2px 16px rgba(0,0,0,0.92)',
      }}
    >
      {caption}
    </div>
  );
};

/** Bottom scrim used under karaoke subtitles (soft, never a solid box). */
export const BottomScrim = () => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      bottom: 0,
      width: '100%',
      height: 300,
      background: 'linear-gradient(0deg, rgba(7,9,8,0.72) 0%, rgba(7,9,8,0) 100%)',
      pointerEvents: 'none',
    }}
  />
);
