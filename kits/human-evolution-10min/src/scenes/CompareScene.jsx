// Compare scene — two images side by side in an archival "light table" frame (CONTRACTS §2.6).
// A missing side degrades to an empty plate instead of crashing.
import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  useCurrentFrame,
} from 'remotion';
import {COLORS, EASE, FONTS, GRADE} from '../theme';
import {assetUrl} from '../lib/static';
import {GradeLayers} from '../components/FilmImage';
import {imageFilter} from '../lib/grade';

const PANEL = {width: 764, height: 532, top: 224, gap: 96};

const Panel = ({entry, side, frame, appear}) => {
  const src = assetUrl(entry?.file);
  const sides = side === 'left' ? -1 : 1;
  const p = interpolate(frame, [appear, appear + 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(...EASE.out),
  });
  const drift = interpolate(frame, [appear, appear + 600], [1.0, 1.045], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        top: PANEL.top,
        width: PANEL.width,
        height: PANEL.height,
        left: side === 'left' ? 1920 / 2 - PANEL.gap / 2 - PANEL.width : 1920 / 2 + PANEL.gap / 2,
        opacity: p,
        transform: `translateX(${(1 - p) * 34 * sides}px)`,
      }}
    >
      {/* matte frame */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          border: '1px solid rgba(237,230,214,0.30)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
        }}
      />
      <div style={{position: 'absolute', inset: 12, overflow: 'hidden', background: '#0b0c0b'}}>
        {src ? (
          <>
            <Img
              src={src}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: imageFilter(),
                transform: `scale(${drift})`,
              }}
            />
            <GradeLayers />
          </>
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONTS.caps,
              fontSize: 18,
              letterSpacing: '0.18em',
              color: COLORS.inkDim,
            }}
          >
            HÌNH ẢNH CHƯA CÓ
          </div>
        )}
      </div>
      {/* corner tape ticks */}
      {[
        {left: 0, top: 0, dx: 1, dy: 1},
        {right: 0, top: 0, dx: -1, dy: 1},
        {left: 0, bottom: 0, dx: 1, dy: -1},
        {right: 0, bottom: 0, dx: -1, dy: -1},
      ].map((corner, index) => (
        <div
          key={`tape-${side}-${index}`}
          style={{
            position: 'absolute',
            width: 26,
            height: 2,
            background: 'rgba(201,162,39,0.7)',
            ...(corner.left != null ? {left: corner.left} : {right: corner.right}),
            ...(corner.top != null ? {top: corner.top} : {bottom: corner.bottom}),
          }}
        />
      ))}
    </div>
  );
};

export const CompareScene = ({shot, durationFrames}) => {
  const frame = useCurrentFrame();
  const data = shot.shot?.sceneData || {};
  const leftMeta = data.left || {};
  const rightMeta = data.right || {};
  const D = Math.max(20, durationFrames || 240);
  const fadeOut = interpolate(frame, [D - 12, D], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const labelP = interpolate(frame, [30, 48], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // labels sit under their own panel: left panel label left-aligned, right panel label right-aligned
  const metaLine = (meta, side) => (
    <div
      style={{
        position: 'absolute',
        top: PANEL.top + PANEL.height + 26,
        width: PANEL.width,
        left: side === 'left' ? 1920 / 2 - PANEL.gap / 2 - PANEL.width : 1920 / 2 + PANEL.gap / 2,
        textAlign: side === 'left' ? 'left' : 'right',
        opacity: labelP,
        transform: `translateY(${(1 - labelP) * 10}px)`,
      }}
    >
      <div
        style={{
          fontFamily: FONTS.caps,
          fontWeight: 600,
          fontSize: 22,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color: COLORS.amber,
        }}
      >
        {meta.label || ''}
      </div>
      <div
        style={{
          marginTop: 10,
          fontFamily: FONTS.serifAlt,
          fontStyle: 'italic',
          fontWeight: 500,
          fontSize: 27,
          color: COLORS.inkMuted,
        }}
      >
        {meta.sub || ''}
      </div>
    </div>
  );

  return (
    <AbsoluteFill style={{background: COLORS.bg, opacity: fadeOut}}>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(66% 80% at 50% 42%, rgba(47,69,71,0.30) 0%, rgba(7,9,8,0) 70%)',
        }}
      />

      {/* header */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 88, textAlign: 'center', opacity: labelP}}>
        <div
          style={{
            fontFamily: FONTS.caps,
            fontWeight: 600,
            fontSize: 19,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: COLORS.amber,
          }}
        >
          So sánh
        </div>
        {data.title ? (
          <div
            style={{
              marginTop: 12,
              fontFamily: FONTS.serif,
              fontWeight: 700,
              fontSize: 44,
              color: COLORS.ink,
            }}
          >
            {data.title}
          </div>
        ) : null}
      </div>

      <Panel entry={shot.leftAsset} side="left" frame={frame} appear={4} />
      <Panel entry={shot.rightAsset} side="right" frame={frame} appear={12} />

      {/* centre divider */}
      <div
        style={{
          position: 'absolute',
          left: 1920 / 2 - 0.5,
          top: PANEL.top,
          width: 1,
          height: PANEL.height,
          background:
            'linear-gradient(180deg, rgba(237,230,214,0), rgba(237,230,214,0.28) 20%, rgba(237,230,214,0.28) 80%, rgba(237,230,214,0))',
          opacity: labelP,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 1920 / 2 - 5,
          top: PANEL.top + PANEL.height / 2 - 5,
          width: 10,
          height: 10,
          background: COLORS.amber,
          transform: 'rotate(45deg)',
          opacity: labelP,
        }}
      />

      {metaLine(leftMeta, 'left')}
      {metaLine(rightMeta, 'right')}
    </AbsoluteFill>
  );
};
