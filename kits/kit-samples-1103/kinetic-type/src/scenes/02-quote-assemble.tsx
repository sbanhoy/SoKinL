import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { getTheme, SAFE_BOX } from '../theme';
import { KineticBackground } from '../fixtures/KineticBackground';

export interface QuoteAssembleProps {
  script: any;
}

export const QuoteAssemble: React.FC<QuoteAssembleProps> = ({ script }) => {
  const frame = useCurrentFrame();
  const theme = getTheme(script.style);
  const typeScale = theme.typography;

  // Resolve lines and emphasis from storyboard or script
  const scene1 = script.scenes?.[1];
  let quoteLines: string[] = [];
  let emphasisWords: string[] = [];

  if (scene1?.lines && Array.isArray(scene1.lines)) {
    if (typeof scene1.lines[0] === 'string') {
      quoteLines = scene1.lines;
    } else if (typeof scene1.lines[0]?.text === 'string') {
      quoteLines = scene1.lines.map((l: any) => l.text);
    }
  } else if (script.lines?.[0]) {
    quoteLines = [script.lines[0].text];
    emphasisWords = script.lines[0].emphasis || [];
  }

  if (scene1?.emphasis) {
    emphasisWords = scene1.emphasis;
  }

  if (quoteLines.length === 0) {
    quoteLines = ['Không hỏng ngay', 'hỏng đúng lúc'];
    emphasisWords = ['đúng lúc'];
  }

  const topOpacity = interpolate(frame, [0, 8], [0.6, 1], { extrapolateRight: 'clamp' });
  const topY = interpolate(frame, [0, 8], [10, 0], { extrapolateRight: 'clamp' });

  const bottomOpacity = interpolate(frame, [0, 12], [0.5, 1], { extrapolateRight: 'clamp' });
  const bottomY = interpolate(frame, [0, 12], [10, 0], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <KineticBackground theme={theme} sceneIndex="02" variant="quote" />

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
            {`[ INSIGHT CỐT LÕI ]`}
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

        {/* Center Quote Block Card — hiện diện từ frame 0 để giữ độ phủ mực vững chắc */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            maxWidth: 856,
            backgroundColor: theme.surface,
            border: `3px solid ${theme.ink}`,
            borderRadius: 24,
            padding: '36px 24px',
            boxShadow: `0 8px 0px ${theme.ink}`,
          }}
        >
          {/* Quote Mark (Màu Mute) */}
          <div
            style={{
              fontSize: 96,
              fontWeight: 900,
              color: theme.mute,
              lineHeight: 0.8,
              marginBottom: 16,
              opacity: 0.4,
            }}
          >
            “
          </div>

          {/* Staggered Quote Lines */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              gap: 16,
              textAlign: 'center',
            }}
          >
            {quoteLines.map((lineText: string, lineIdx: number) => {
              const words = lineText.split(' ');
              return (
                <div
                  key={lineIdx}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: '10px 16px',
                  }}
                >
                  {words.map((word: string, wordIdx: number) => {
                    const globalWordIdx = lineIdx * 4 + wordIdx;
                    const wordDelay = 2 + globalWordIdx * 4;
                    const wordProgress = interpolate(frame, [wordDelay, wordDelay + 6], [0, 1], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    });

                    const scale = interpolate(wordProgress, [0, 1], [1.15, 1]);
                    const opacity = interpolate(wordProgress, [0, 1], [0.15, 1]);

                    const cleanWord = word.replace(/[.,!?;:]/g, '');
                    const isEmphasis = emphasisWords.some(
                      (em: string) => cleanWord.toLowerCase() === em.toLowerCase(),
                    );

                    return (
                      <span
                        key={wordIdx}
                        style={{
                          display: 'inline-block',
                          opacity,
                          transform: `scale(${scale})`,
                          fontSize: typeScale.quoteBody,
                          fontWeight: isEmphasis ? 900 : 800,
                          // ĐIỂM NHẤN DUY NHẤT CỦA CẢNH 2: Từ khoá emphasis dùng theme.accent
                          color: isEmphasis ? theme.accent : theme.ink,
                          letterSpacing: '-0.02em',
                          lineHeight: 1.18,
                          textDecoration: isEmphasis ? 'underline' : 'none',
                          textDecorationColor: theme.accent,
                          textUnderlineOffset: '10px',
                        }}
                      >
                        {word}
                      </span>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Subtitle / Context Callout (Màu Ink / Mute) */}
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
            Tập trung vào thông điệp — giữ nhịp người xem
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
            SYS // QUOTE 02 // ESSENTIAL CLARITY
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
