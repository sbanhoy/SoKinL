import React from 'react';
import {AbsoluteFill, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import transcript from './thu/data/transcript_ms.json';
import {FONT_ACCENT, FONT_BODY, WARM_BLACK_RGB, WARM_WHITE} from './tokens';

type W = {id: string; word: string; start_ms: number};
const WORDS: W[] = (transcript as {words: W[]}).words;
const byId = (id: string) => WORDS.filter((w) => w.id === id);

const LEAD_FRAMES = 2; // vao som 2 khung
const FADE_MS = 150; // mo -> ro 150 ms

const Word: React.FC<{w: W; style?: React.CSSProperties}> = ({w, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const start = Math.round((w.start_ms * fps) / 1000) - LEAD_FRAMES;
  const opacity = interpolate(frame, [start, start + (FADE_MS * fps) / 1000], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return <span style={{opacity, ...style}}>{w.word}</span>;
};

const Line: React.FC<{words: W[]; style: React.CSSProperties}> = ({words, style}) => (
  <div style={style}>
    {words.map((w, i) => (
      <React.Fragment key={i}>
        <Word w={w} />
        {i < words.length - 1 ? ' ' : ''}
      </React.Fragment>
    ))}
  </div>
);

export const Test5s: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: `rgb(${WARM_BLACK_RGB})`}}>
    {/* (c) A-roll duoi cung */}
    <AbsoluteFill>
      <OffthreadVideo src={staticFile('aroll.mp4')} style={{width: 1080, height: 1920}} />
    </AbsoluteFill>
    {/* (d) chu SAU lung nguoi */}
    <div
      style={{
        position: 'absolute', left: 0, width: 1080, top: 280, transform: 'translateY(-50%)',
        textAlign: 'center', color: WARM_WHITE, fontFamily: `'${FONT_ACCENT}', sans-serif`,
        fontWeight: 700, fontSize: 240, lineHeight: 1, letterSpacing: '-0.02em',
      }}
    >
      <Line words={byId('behind')} style={{}} />
    </div>
    {/* lop nguoi da tach nen (VP9 co alpha, cung 150 khung voi A-roll) */}
    {/* moi video boc AbsoluteFill de chong len nhau (lan 1 quen boc: lop nguoi bi day xuong duoi khung) */}
    <AbsoluteFill>
      <OffthreadVideo src={staticFile('person.webm')} transparent muted style={{width: 1080, height: 1920}} />
    </AbsoluteFill>
    {/* chuyen sac day khung: 0% o Y1152 -> 90% o Y1920 */}
    <div
      style={{
        position: 'absolute', left: 0, top: 1152, width: 1080, height: 768,
        background: `linear-gradient(to bottom, rgba(${WARM_BLACK_RGB},0) 0%, rgba(${WARM_BLACK_RGB},0.9) 100%)`,
      }}
    />
    {/* (a)(b) khoi BODY: tam X540, tam Y1037, khong vien, khong hop */}
    <div
      style={{
        position: 'absolute', left: 0, width: 1080, top: 1037, transform: 'translateY(-50%)',
        padding: '0 80px', boxSizing: 'border-box', textAlign: 'center', color: WARM_WHITE,
      }}
    >
      <Line words={byId('lead')} style={{fontFamily: `'${FONT_BODY}', sans-serif`, fontWeight: 400, fontSize: 44, lineHeight: 1.25}} />
      <Line
        words={byId('accent')}
        style={{fontFamily: `'${FONT_ACCENT}', sans-serif`, fontWeight: 700, fontSize: 120, lineHeight: 1, marginTop: 10, letterSpacing: '-0.02em'}}
      />
    </div>
  </AbsoluteFill>
);
