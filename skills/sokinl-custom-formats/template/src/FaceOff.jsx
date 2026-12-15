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
  colorOf,
  Grain,
  Beams,
  LogoOnly,
  HeaderTitle,
  Footer,
  Ticker,
  CaptionCues,
} from './ui';
import {VIDEO, TL, CONTENT, HIGHLIGHTS, sceneOf, lineOf, linesOfScene, firstLineOf, localStart, textLines} from './data';

// Face-off 9:16 — style 03B. All copy comes from data/video.json; timing from data/timeline.json.
// Layout constants below are STYLE, not content: do not change them per video.
const C = CONTENT;
const PLATES = C.hook?.plates ?? [];
const DEF_BY_SIDE = Object.fromEntries((C.definitions ?? []).map((d) => [d.side, d]));
const plateName = (side) => DEF_BY_SIDE[side]?.name ?? '';

const plateStyle = (dir, color) => ({
  position: 'absolute',
  width: 470,
  height: 600,
  top: 20,
  [dir === 'a' ? 'left' : 'right']: 0,
  border: `4px solid ${color}`,
  background: 'rgba(242,234,217,0.55)',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  transform: `rotate(${dir === 'a' ? -3 : 3}deg)`,
  boxShadow: '0 24px 60px rgba(19,35,29,0.10)',
});

const Hook = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const vs = spring({frame: frame - 20, fps, config: {damping: 8, stiffness: 190, mass: 0.9}});
  const line = firstLineOf('hook');
  const questionLines = (C.hook?.questionLines?.length ? C.hook.questionLines : [VIDEO.meta?.hookQuestion ?? '']).filter(Boolean);
  const plates = PLATES.slice(0, 2);
  const plateIn = (i) => spring({frame: frame - (6 + i * 4), fps, config: {damping: 16, stiffness: 90}});
  return (
    <>
      <Beams />
      <HeaderTitle title={VIDEO.meta?.title} sub={VIDEO.meta?.sub} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 380, height: 640}}>
        {plates.map((plate, i) => {
          const dir = i === 0 ? 'a' : 'b';
          const p = plateIn(i);
          const color = colorOf(plate.color);
          return (
            <div
              key={`plate-${i}`}
              style={{
                ...plateStyle(dir, color),
                transform: `translateX(${(dir === 'a' ? -680 : 680) * (1 - p)}px) rotate(${dir === 'a' ? -3 : 3}deg)`,
              }}
            >
              <div style={{fontFamily: 'Mono', fontSize: 26, letterSpacing: '.24em', color, marginBottom: 10}}>{plate.tag}</div>
              <div style={{fontFamily: 'Archivo', fontWeight: 900, fontSize: 250, lineHeight: 0.9, letterSpacing: '-.04em', color}}>{plate.name}</div>
            </div>
          );
        })}
        <div style={{position: 'absolute', left: '50%', top: '50%', width: 204, height: 204, borderRadius: '50%', background: T.ink, border: `6px solid ${T.paper}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Archivo', fontWeight: 900, fontSize: 94, color: T.paper, transform: `translate(-50%, -50%) rotate(-6deg) scale(${vs})`, boxShadow: '0 18px 46px rgba(19,35,29,0.28)'}}>VS</div>
      </div>
      <div style={{position: 'absolute', left: 84, right: 84, top: 1090, textAlign: 'center'}}>
        <div style={{fontFamily: 'Mono', fontSize: 25, letterSpacing: '.28em', color: T.soft, marginBottom: 18}}>{C.hook?.caption}</div>
        {questionLines.map((q, i) => {
          const p = easeOut(interpolate(frame, [28 + i * 6, 44 + i * 6], [0, 1], CLAMP));
          const color = i === questionLines.length - 1 ? T.teal : T.ink;
          return (
            <div
              key={`q-${i}`}
              style={{fontFamily: 'Archivo', fontWeight: 900, fontSize: 118, lineHeight: 1, letterSpacing: '-.03em', color, opacity: p, transform: `translateY(${30 * (1 - p)}px)`}}
            >
              {q}
            </div>
          );
        })}
      </div>
      <CaptionCues text={line.text} start={localStart(line)} frames={line.frames} highlights={HIGHLIGHTS} />
    </>
  );
};

const DefScene = ({def}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 18, stiffness: 90}});
  const line = lineOf(def.lineId);
  const dir = def.side === 'a' ? -1 : 1;
  const color = colorOf(def.color);
  return (
    <>
      <Beams />
      <LogoOnly />
      <div style={{position: 'absolute', left: 84, top: 300, width: 420, transform: `translateX(${dir * 70 * (1 - p)}px)`, opacity: p}}>
        <div style={{fontFamily: 'Mono', fontSize: 24, letterSpacing: '.24em', color, marginBottom: 18}}>{def.label}</div>
        <div style={{fontFamily: 'Archivo', fontWeight: 900, fontSize: 300, lineHeight: 0.82, letterSpacing: '-.05em', color}}>{def.name}</div>
        <div style={{marginTop: 28, fontFamily: 'Mono', fontSize: 21, letterSpacing: '.12em', color: T.soft}}>{def.source}</div>
      </div>
      <div style={{position: 'absolute', left: 600, right: 84, top: 330, opacity: easeOut(interpolate(frame, [8, 26], [0, 1], CLAMP)), transform: `translateY(${20 * (1 - p)}px)`}}>
        <div style={{fontFamily: 'Mono', fontSize: 23, letterSpacing: '.18em', color: T.soft, marginBottom: 20}}>ĐỊNH NGHĨA</div>
        <div style={{fontFamily: 'BVP', fontWeight: 700, fontSize: 44, lineHeight: 1.34, color: T.ink}}>{def.body}</div>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 34}}>
          {(def.chips ?? []).map((c, i) => (
            <span key={i} style={{fontFamily: 'Mono', fontSize: 20, letterSpacing: '.12em', border: `2px solid ${color}`, color, padding: '10px 14px', opacity: easeOut(interpolate(frame, [18 + i * 6, 28 + i * 6], [0, 1], CLAMP))}}>{c}</span>
          ))}
        </div>
      </div>
      <CaptionCues text={line.text} start={localStart(line)} frames={line.frames} highlights={HIGHLIGHTS} />
    </>
  );
};

const Row = ({start, label, note, aValue, bValue, aLevel, bLevel, dashedB, aColor, bColor}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const appear = easeOut(interpolate(frame, [0, 10], [0, 1], CLAMP));
  const barP = (i) => spring({frame: frame - start - 4 - i * 1.2, fps, config: {damping: 200, stiffness: 220}});
  return (
    <div style={{position: 'absolute', left: 84, right: 84, top: 0, opacity: appear}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontFamily: 'Mono', fontSize: 23, letterSpacing: '.16em', color: T.soft, marginBottom: 16}}>
        <b style={{color: T.ink}}>{label}</b>
        <span>{note}</span>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <span style={{width: 96, fontFamily: 'Mono', fontSize: 19, color: aColor}}>A · {plateName('a')}</span>
          <div style={{flex: 1, display: 'flex', gap: 5}}>
            {Array.from({length: 10}).map((_, i) => (
              <div key={`a${i}`} style={{flex: 1, height: 32, background: i < aLevel ? aColor : 'rgba(19,35,29,0.08)', opacity: i < aLevel ? Math.min(1, barP(i)) : 1, transform: `scaleY(${i < aLevel ? 0.5 + 0.5 * Math.min(1, barP(i)) : 1})`}} />
            ))}
          </div>
          <span style={{width: 186, textAlign: 'right', fontFamily: 'Mono', fontSize: 21, color: aColor}}>{aValue}</span>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <span style={{width: 96, fontFamily: 'Mono', fontSize: 19, color: bColor}}>B · {plateName('b')}</span>
          <div style={{flex: 1, display: 'flex', gap: 5, opacity: dashedB ? 0.55 : 1}}>
            {Array.from({length: 10}).map((_, i) => (
              <div key={`b${i}`} style={{flex: 1, height: 32, border: dashedB ? `1px dashed ${bColor}` : 'none', background: i < bLevel ? bColor : 'rgba(19,35,29,0.08)', opacity: i < bLevel ? Math.min(1, barP(i)) : 1, transform: `scaleY(${i < bLevel ? 0.5 + 0.5 * Math.min(1, barP(i)) : 1})`}} />
            ))}
          </div>
          <span style={{width: 186, textAlign: 'right', fontFamily: 'Mono', fontSize: 21, color: bColor}}>{bValue}</span>
        </div>
      </div>
    </div>
  );
};

const Criteria = () => {
  const frame = useCurrentFrame();
  const scene = sceneOf('criteria');
  const cues = linesOfScene('criteria');
  const criteria = C.criteria ?? {};
  const h2 = easeOut(interpolate(frame, [4, 20], [0, 1], CLAMP));
  const aColor = colorOf(PLATES[0]?.color);
  const bColor = colorOf(PLATES[1]?.color);
  // Row i animates when its criterion voice line starts (face-crit-1..3 by default).
  const rows = (criteria.rows ?? []).map((row, i) => {
    const rowLineId = row.lineId ?? `face-crit-${i + 1}`;
    const start = lineOf(rowLineId).start - scene.start;
    return {start, label: row.label, note: row.note, aValue: row.a?.value, bValue: row.b?.value, aLevel: row.a?.level ?? 0, bLevel: row.b?.level ?? 0, dashedB: Boolean(row.b?.dashed), aColor, bColor};
  });

  const title = criteria.title ?? '';
  const accent = criteria.titleAccent ?? '';
  const accentAt = accent ? title.indexOf(accent) : -1;
  const titleNode =
    accentAt >= 0 ? (
      <>
        {title.slice(0, accentAt)}
        <span style={{color: T.teal}}>{accent}</span>
        {title.slice(accentAt + accent.length)}
      </>
    ) : (
      title
    );

  return (
    <>
      <Beams />
      <LogoOnly />
      <div style={{position: 'absolute', left: 84, right: 84, top: 200, textAlign: 'center', fontFamily: 'Archivo', fontWeight: 900, fontSize: 100, lineHeight: 1, letterSpacing: '-.02em', color: T.ink, opacity: h2, transform: `translateY(${26 * (1 - h2)}px)`}}>
        {titleNode}
      </div>
      <div style={{position: 'absolute', left: 84, right: 84, top: 320, textAlign: 'center', fontFamily: 'Mono', fontSize: 22, letterSpacing: '.18em', color: T.soft}}>
        {criteria.source}
      </div>
      <div style={{position: 'absolute', left: 84, right: 84, top: 410, height: 760}}>
        {rows.map((r, i) => (
          <div key={i} style={{position: 'absolute', left: 0, right: 0, top: [0, 250, 500][i]}}>
            <Row {...r} />
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 84, right: 84, top: 1210, fontFamily: 'Mono', fontSize: 20, letterSpacing: '.06em', color: T.soft}}>
        {criteria.footnote}
      </div>
      {cues.map((l) => (
        <CaptionCues key={l.id} text={l.text} start={l.start - scene.start} frames={l.frames} highlights={HIGHLIGHTS} />
      ))}
    </>
  );
};

const Insight = () => {
  const frame = useCurrentFrame();
  const line = firstLineOf('insight');
  const insight = C.insight ?? {};
  const statements = insight.lines ?? [];
  const marks = insight.timeline ?? [];
  return (
    <>
      <Beams />
      <LogoOnly />
      {statements.map((text, i) => {
        const p = easeOut(interpolate(frame, [6 + i * 10, 24 + i * 10], [0, 1], CLAMP));
        const color = i === statements.length - 1 ? T.teal : T.ink;
        return (
          <div key={`s-${i}`} style={{position: 'absolute', left: 84, right: 84, top: 360 + i * 240, textAlign: 'center', fontFamily: 'Archivo', fontWeight: 900, fontSize: 92, lineHeight: 1.02, letterSpacing: '-.03em', color, opacity: p, transform: `translateY(${26 * (1 - p)}px)`}}>
            {text}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 84, right: 84, top: 900, display: 'flex', justifyContent: 'space-between'}}>
        {marks.map((m, i) => {
          const p = easeOut(interpolate(frame, [16 + i * 8, 30 + i * 8], [0, 1], CLAMP));
          return (
            <div key={i} style={{width: 290, borderTop: `2px solid ${T.rule || '#c9bda4'}`, paddingTop: 16, opacity: p, transform: `translateY(${16 * (1 - p)}px)`}}>
              <div style={{fontFamily: 'Mono', fontSize: 22, letterSpacing: '.14em', color: T.soft, marginBottom: 10}}>{m.t}</div>
              <div style={{fontFamily: 'BVP', fontWeight: 700, fontSize: 26, lineHeight: 1.3}}>{m.l}</div>
            </div>
          );
        })}
      </div>
      <CaptionCues text={line.text} start={localStart(line)} frames={line.frames} highlights={HIGHLIGHTS} />
    </>
  );
};

const Outro = () => {
  const frame = useCurrentFrame();
  const line = firstLineOf('cta');
  const cta = C.cta ?? {};
  const p = spring({frame: frame - 6, fps: 30, config: {damping: 18, stiffness: 110}});
  const ctaLines = cta.lines ?? [];
  return (
    <>
      <Beams />
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p, transform: `translateY(${30 * (1 - p)}px)`}}>
        <img src={staticFile('brand/logo-light.png')} style={{width: 520}} />
        <div style={{marginTop: 60, fontFamily: 'Archivo', fontWeight: 900, fontSize: 74, lineHeight: 1.06, letterSpacing: '-.02em', textAlign: 'center', color: T.ink}}>
          {ctaLines.map((text, i) => (
            <React.Fragment key={`cta-${i}`}>
              {i > 0 ? <br /> : null}
              {text}
            </React.Fragment>
          ))}
        </div>
        <div style={{marginTop: 46, fontFamily: 'Mono', fontSize: 21, letterSpacing: '.08em', color: T.soft, textAlign: 'center', lineHeight: 1.6}}>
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
  hook: () => <Hook />,
  five: () => <DefScene def={DEF_BY_SIDE.a} />,
  six: () => <DefScene def={DEF_BY_SIDE.b} />,
  criteria: () => <Criteria />,
  insight: () => <Insight />,
  cta: () => <Outro />,
};

export const FaceOff = () => {
  return (
    <AbsoluteFill style={{backgroundColor: T.paper}}>
      <Audio src={staticFile('audio/bed-face.m4a')} volume={0.16} />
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
      <Ticker items={VIDEO.ticker ?? []} from={50} />
      <Footer brand={VIDEO.brand} />
      <Grain />
    </AbsoluteFill>
  );
};
