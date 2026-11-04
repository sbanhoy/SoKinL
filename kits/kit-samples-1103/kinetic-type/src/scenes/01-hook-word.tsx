import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { getTheme, SAFE_BOX } from '../theme';
import { KineticBackground } from '../fixtures/KineticBackground';

export interface HookWordProps {
  script: any;
}

export const HookWord: React.FC<HookWordProps> = ({ script }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = getTheme(script.style);
  const typeScale = theme.typography;

  // Resolve content from either script.json or storyboard.json
  const scene0 = script.scenes?.[0];
  const hookWord =
    script.hook?.word ||
    scene0?.word ||
    scene0?.lines?.[0]?.text ||
    'MUA RẺ';

  const subText =
    script.hook?.sub ||
    scene0?.sub ||
    scene0?.lines?.[1]?.text ||
    'rồi mua lại lần 2';

  const kicker =
    script.hook?.kicker ||
    scene0?.kicker ||
    'CHI PHÍ ẨN';

  const words = hookWord.split(' ');

  // Spring animation for main word pop
  const scaleSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.8 },
  });

  const scale = interpolate(scaleSpring, [0, 1], [0.7, 1]);
  const opacity = interpolate(frame, [0, 6], [0.2, 1], { extrapolateRight: 'clamp' });
  const blur = interpolate(frame, [0, 8], [8, 0], { extrapolateRight: 'clamp' });

  // Guard against blank frames at frame 0 (ink coverage >= 0.8% immediately)
  const kickerOpacity = interpolate(frame, [0, 10], [0.5, 1], { extrapolateRight: 'clamp' });
  const kickerY = interpolate(frame, [0, 10], [12, 0], { extrapolateRight: 'clamp' });

  // Single Accent Element: Dynamic underline marker
  const lineWidth = interpolate(frame, [4, 18], [0, 560], {
    extrapolateRight: 'clamp',
  });

  const bottomOpacity = interpolate(frame, [0, 14], [0.4, 1], { extrapolateRight: 'clamp' });
  const bottomY = interpolate(frame, [0, 14], [12, 0], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <KineticBackground theme={theme} sceneIndex="01" variant="hook" />

      {/* Main Safe-Box Content Canvas (x: 88..992, y: 368..1608) */}
      <div
        style={{
          position: 'absolute',
          top: SAFE_BOX.top,
          left: SAFE_BOX.left,
          width: SAFE_BOX.width,
          height: SAFE_BOX.height,
          paddingLeft: SAFE_BOX.paddingX,
          paddingRight: SAFE_BOX.paddingX,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: '"Be Vietnam Pro", sans-serif',
          zIndex: 2,
        }}
      >
        {/* Top Kicker Bar (Màu Ink/Mute - không dùng Accent) */}
        <div
          style={{
            width: '100%',
            opacity: kickerOpacity,
            transform: `translateY(${kickerY}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              fontSize: typeScale.kicker,
              fontWeight: 800,
              color: theme.mute,
              letterSpacing: '0.20em',
              textTransform: 'uppercase',
              marginBottom: 12,
              textAlign: 'center',
              lineHeight: 1.1,
            }}
          >
            {`[ ${kicker} ]`}
          </div>
          <div
            style={{
              width: '100%',
              height: 2,
              backgroundColor: theme.ink,
              opacity: 0.35,
            }}
          />
        </div>

        {/* Center Hero Word Cluster */}
        <div
          style={{
            opacity,
            transform: `scale(${scale})`,
            filter: `blur(${blur}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            minHeight: 650,
          }}
        >
          {words.map((w: string, idx: number) => (
            <div
              key={idx}
              style={{
                fontSize: typeScale.hookWord,
                fontWeight: 900,
                color: theme.ink,
                letterSpacing: '-0.02em',
                lineHeight: 1.04,
                textAlign: 'center',
                textTransform: 'uppercase',
              }}
            >
              {w}
            </div>
          ))}

          {/* ĐIỂM NHẤN DUY NHẤT CỦA CẢNH 1: Thanh Marker gạch chân Accent */}
          <div
            style={{
              marginTop: 32,
              width: lineWidth,
              height: 14,
              borderRadius: 7,
              backgroundColor: theme.accent,
            }}
          />
        </div>

        {/* Bottom Context Callout & Stamp (Màu Ink / Mute) */}
        <div
          style={{
            width: '100%',
            opacity: bottomOpacity,
            transform: `translateY(${bottomY}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: '100%',
              height: 2,
              backgroundColor: theme.ink,
              marginBottom: 14,
              opacity: 0.3,
            }}
          />
          <div
            style={{
              fontSize: 38,
              fontWeight: 800,
              color: theme.ink,
              letterSpacing: '0.04em',
              textAlign: 'center',
              lineHeight: 1.25,
            }}
          >
            {subText}
          </div>
          <div
            style={{
              marginTop: 8,
              fontSize: 20,
              fontWeight: 700,
              fontFamily: '"JetBrains Mono", monospace',
              color: theme.mute,
              letterSpacing: '0.15em',
            }}
          >
            SYS // HOOK 01 // KINETIC TYPE
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
