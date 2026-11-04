import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  T,
  CLAMP,
  easeOut,
  Grain,
  Beams,
  LogoOnly,
  Footer,
  Ticker,
  CaptionCues,
} from './ui';
import {VIDEO, TL, CONTENT, HIGHLIGHTS, lineOf, firstLineOf, localStart, textLines} from './data';

// Myth vs Fact 9:16 — style 03B. All copy comes from data/video.json; timing from data/timeline.json.
// Layout constants below are STYLE, not content: do not change them per video.
const C = CONTENT;
const PAIRS = C.pairs ?? [];

const MobRow = ({pair}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - 2, fps, config: {damping: 18, stiffness: 110}});
  const line = lineOf(pair.mythLineId);
  const strikeAfter = Math.max(18, Math.round(line.frames * 0.35));
  const bustAfter = Math.max(34, Math.round(line.frames * 0.78));
  const bust = spring({frame: frame - bustAfter, fps, config: {damping: 8, stiffness: 170, mass: 0.8}});
  const strike = frame > strikeAfter;
  return (
    <>
      <Beams />
      <LogoOnly />
      <div style={{position: 'absolute', left: 84, right: 84, top: 280, opacity: p, transform: `translateY(${24 * (1 - p)}px)`}}>
        <div style={{fontFamily: 'Mono', fontSize: 24, letterSpacing: '.24em', color: T.amber, marginBottom: 26}}>HIỂU LẦM #{pair.n}</div>
        <div style={{fontFamily: 'BVP', fontWeight: 800, fontSize: 96, lineHeight: 1.2, color: T.ink, textDecorationLine: strike ? 'line-through' : 'none', textDecorationColor: T.amber, textDecorationThickness: 12}}>
          “{pair.myth}”
        </div>
        <div style={{marginTop: 34, fontFamily: 'Mono', fontSize: 21, letterSpacing: '.2em', color: T.soft}}>SAI · ĐÃ ĐỐI CHIẾU</div>
      </div>
      <div style={{position: 'absolute', right: 84, top: 760, border: `5px solid ${T.amber}`, color: T.amber, fontFamily: 'Archivo', fontWeight: 900, fontSize: 54, letterSpacing: '.1em', padding: '10px 20px', background: 'rgba(242,234,217,0.55)', transform: `rotate(${interpolate(bust, [0, 1], [18, 8])}deg) scale(${bust})`}}>BUSTED</div>
      <CaptionCues text={line.text} start={localStart(line)} frames={line.frames} highlights={HIGHLIGHTS} />
    </>
  );
};

const FactExtra = ({pair}) => {
  const frame = useCurrentFrame();
  if (pair.factType === 'date') {
    const p = easeOut(interpolate(frame, [18, 34], [0, 1], CLAMP));
    return (
      <div style={{marginTop: 28, display: 'flex', alignItems: 'baseline', gap: 20, opacity: p, transform: `translateY(${16 * (1 - p)}px)`}}>
        <span style={{fontFamily: 'Archivo', fontWeight: 900, fontSize: 96, color: T.teal, lineHeight: 1}}>{pair.date}</span>
        <span style={{fontFamily: 'Mono', fontSize: 20, letterSpacing: '.08em', color: T.soft}}>
          {textLines(pair.dateLabel).map((text, i) => (
            <React.Fragment key={`d-${i}`}>
              {i > 0 ? <br /> : null}
              {text}
            </React.Fragment>
          ))}
        </span>
      </div>
    );
  }
  if (pair.factType === 'chips') {
    return (
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 26}}>
        {(pair.chips ?? []).map((chip, i) => {
          const p = easeOut(interpolate(frame, [20 + i * 5, 32 + i * 5], [0, 1], CLAMP));
          return (
            <span key={chip} style={{fontFamily: 'Mono', fontSize: 20, letterSpacing: '.1em', border: `2px solid ${T.teal}`, color: T.teal, padding: '10px 14px', opacity: p, transform: `translateY(${12 * (1 - p)}px)`}}>{chip}</span>
          );
        })}
      </div>
    );
  }
  return null;
};

const Fact = ({pair}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - 4, fps, config: {damping: 18, stiffness: 100}});
  const line = lineOf(pair.factLineId);
  return (
    <>
      <Beams />
      <LogoOnly />
      <div style={{position: 'absolute', left: 84, right: 84, top: 300, opacity: p, transform: `translateY(${26 * (1 - p)}px)`}}>
        <div style={{fontFamily: 'Mono', fontSize: 24, letterSpacing: '.24em', color: T.mint, marginBottom: 22}}>SỰ THẬT #{pair.n}</div>
        <div style={{border: `3px solid ${T.mint}`, background: 'rgba(31,157,116,0.09)', padding: '36px 34px', fontFamily: 'BVP', fontWeight: 700, fontSize: 50, lineHeight: 1.3, color: T.ink}}>
          {pair.fact}
          <FactExtra pair={pair} />
        </div>
        <div style={{marginTop: 26, fontFamily: 'Mono', fontSize: 20, letterSpacing: '.06em', color: T.soft}}>{pair.sourceLine}</div>
      </div>
      <CaptionCues text={line.text} start={localStart(line)} frames={line.frames} highlights={HIGHLIGHTS} />
    </>
  );
};

const Cta = () => {
  const frame = useCurrentFrame();
  const p = spring({frame: frame - 4, fps: 30, config: {damping: 18, stiffness: 110}});
  const line = firstLineOf('cta');
  const cta = C.cta ?? {};
  const ctaLines = cta.lines ?? [];
  return (
    <>
      <Beams />
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p, transform: `translateY(${28 * (1 - p)}px)`}}>
        <img src={staticFile('brand/logo-light.png')} style={{width: 500}} />
        <div style={{marginTop: 54, fontFamily: 'Archivo', fontWeight: 900, fontSize: 72, lineHeight: 1.08, textAlign: 'center', letterSpacing: '-.02em', color: T.ink}}>
          {ctaLines.flatMap((text, i) =>
            textLines(text).map((line, j) => (
              <React.Fragment key={`cta-${i}-${j}`}>
                {i > 0 || j > 0 ? <br /> : null}
                {line}
              </React.Fragment>
            ))
          )}
        </div>
        <div style={{marginTop: 40, fontFamily: 'Mono', fontSize: 20, letterSpacing: '.08em', color: T.soft, textAlign: 'center', lineHeight: 1.6}}>
          {textLines(cta.source).map((text, i) => (
            <React.Fragment key={`src-${i}`}>
              {i > 0 ? <br /> : null}
              {text}
            </React.Fragment>
          ))}
        </div>
      </div>
      <CaptionCues text={line.text} start={localStart(line)} frames={line.frames} highlights={HIGHLIGHTS} />
    </>
  );
};

const SCENES = {
  myth1: () => <MobRow pair={PAIRS[0]} />,
  fact1: () => <Fact pair={PAIRS[0]} />,
  myth2: () => <MobRow pair={PAIRS[1]} />,
  fact2: () => <Fact pair={PAIRS[1]} />,
  cta: () => <Cta />,
};

export const MythFact = () => {
  return (
    <AbsoluteFill style={{backgroundColor: T.paper}}>
      <Audio src={staticFile('audio/bed-myth.m4a')} volume={0.16} />
      {TL.lines.map((l) => (
        <Sequence key={l.id} from={l.start} durationInFrames={l.frames + 8}>
          <Audio src={staticFile(`audio/vo/${l.id}.wav`)} volume={1} />
        </Sequence>
      ))}
      {TL.scenes.map((s) => {
        const render = SCENES[s.id];
        return (
          <Sequence key={s.id} from={s.start} durationInFrames={s.frames}>
            {render ? render() : null}
          </Sequence>
        );
      })}
      <Ticker items={VIDEO.ticker ?? []} from={40} />
      <Footer brand={VIDEO.brand} />
      <Grain />
    </AbsoluteFill>
  );
};
