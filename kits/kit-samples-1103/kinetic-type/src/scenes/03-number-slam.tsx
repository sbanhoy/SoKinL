import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { getTheme, SAFE_BOX } from '../theme';
import { KineticBackground } from '../fixtures/KineticBackground';

export interface NumberSlamProps {
  script: any;
}

export const NumberSlam: React.FC<NumberSlamProps> = ({ script }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = getTheme(script.style);
  const typeScale = theme.typography;

  // Resolve scene data from storyboard or script
  const scene2 = script.scenes?.[2];
  let heroNum = {
    value: '2 LẦN',
    label: 'tiền cho một món',
    kicker: 'CHI PHÍ ẨN',
  };

  if (scene2?.value) {
    heroNum = {
      value: scene2.value,
      label: scene2.label || 'tiền cho một món',
      kicker: scene2.kicker || 'CHI PHÍ ẨN',
    };
  } else if (script.numbers?.[0]) {
    heroNum = {
      value: script.numbers[0].value,
      label: script.numbers[0].label,
      kicker: script.numbers[0].kicker || 'CHI PHÍ ẨN',
    };
  }

  const topOpacity = interpolate(frame, [0, 8], [0.6, 1], { extrapolateRight: 'clamp' });
  const topY = interpolate(frame, [0, 8], [10, 0], { extrapolateRight: 'clamp' });

  // Spring animation for hero metric slam
  const heroSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.9 },
  });
  const heroScale = interpolate(heroSpring, [0, 1], [0.65, 1]);
  const heroOpacity = interpolate(frame, [0, 6], [0.4, 1], { extrapolateRight: 'clamp' });

  const bottomOpacity = interpolate(frame, [0, 12], [0.5, 1], { extrapolateRight: 'clamp' });
  const bottomY = interpolate(frame, [0, 12], [10, 0], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <KineticBackground theme={theme} sceneIndex="03" variant="metric" />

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
        {/* Top Kicker Bar (Màu Mute/Ink - không dùng Accent) */}
        <div
          style={{
            width: '100%',
            opacity: topOpacity,
            transform: `translateY(${topY}px)`,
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
            {`[ ${heroNum.kicker} ]`}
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

        {/* Hero Metric Card — hiện diện từ frame 0 để chống blank gap */}
        <div
          style={{
            width: '100%',
            maxWidth: 856,
            opacity: heroOpacity,
            transform: `scale(${heroScale})`,
            backgroundColor: theme.surface,
            border: `3px solid ${theme.ink}`,
            borderRadius: 28,
            padding: '36px 24px',
            boxShadow: `0 8px 0px ${theme.ink}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* ĐIỂM NHẤN DUY NHẤT CỦA CẢNH 3: Con số hero dùng theme.accent */}
          <div
            style={{
              fontSize: typeScale.metricValue,
              fontWeight: 900,
              color: theme.accent,
              fontFamily: '"JetBrains Mono", monospace',
              letterSpacing: '-0.03em',
              lineHeight: 1.04,
              textAlign: 'center',
            }}
          >
            {heroNum.value}
          </div>

          {/* Label đi kèm dùng màu Ink đậm */}
          <div
            style={{
              marginTop: 18,
              fontSize: typeScale.label,
              fontWeight: 800,
              color: theme.ink,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              textAlign: 'center',
              lineHeight: 1.25,
            }}
          >
            {heroNum.label}
          </div>
        </div>

        {/* Bottom Metadata Callout (Màu Ink / Mute) */}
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
              fontSize: 34,
              fontWeight: 700,
              color: theme.ink,
              lineHeight: 1.25,
              letterSpacing: '0.02em',
              textAlign: 'center',
            }}
          >
            Con số biết nói — minh chứng rõ ràng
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
            SYS // METRICS 03 // DATA PROOF
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
