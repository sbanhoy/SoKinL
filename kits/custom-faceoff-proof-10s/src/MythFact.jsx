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
  HeaderTitle,
  Footer,
  Ticker,
  CaptionCues,
} from './ui';
import {MYTH} from './timeline';
import voLines from '../data/vo-lines.json';

const textOf = (id) => voLines.myth.find((l) => l.id === id).text;
const lineOf = (id) => MYTH.lines.find((l) => l.id === id);
const sceneOf = (id) => MYTH.byId[id];

const MobRow = ({n, text, lineId, sceneId}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - 2, fps, config: {damping: 18, stiffness: 110}});
  const bust = spring({frame: frame - 22, fps, config: {damping: 8, stiffness: 170, mass: 0.8}});
  const line = lineOf(lineId);
  const localStart = line.start - sceneOf(sceneId).start;
  const strike = frame > 14;
  return (
    <>
      <Beams />
      <LogoOnly />
      <div style={{position: 'absolute', left: 84, right: 84, top: 280, opacity: p, transform: `translateY(${24 * (1 - p)}px)`}}>
        <div style={{fontFamily: 'Mono', fontSize: 24, letterSpacing: '.24em', color: T.amber, marginBottom: 26}}>HIỂU LẦM #{n}</div>
        <div style={{fontFamily: 'BVP', fontWeight: 800, fontSize: 96, lineHeight: 1.2, color: T.ink, textDecorationLine: strike ? 'line-through' : 'none', textDecorationColor: T.amber, textDecorationThickness: 12}}>
          “{text}”
        </div>
        <div style={{marginTop: 34, fontFamily: 'Mono', fontSize: 21, letterSpacing: '.2em', color: T.soft}}>SAI · CẦN KIỂM CHỨNG</div>
      </div>
      <div style={{position: 'absolute', right: 84, top: 760, border: `5px solid ${T.amber}`, color: T.amber, fontFamily: 'Archivo', fontWeight: 900, fontSize: 54, letterSpacing: '.1em', padding: '10px 20px', background: 'rgba(242,234,217,0.55)', transform: `rotate(${interpolate(bust, [0, 1], [18, 8])}deg) scale(${bust})`}}>BUSTED</div>
      <CaptionCues text={textOf(lineId)} start={localStart} frames={line.frames} />
    </>
  );
};

const Fact = ({n, lineId, sceneId, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - 4, fps, config: {damping: 18, stiffness: 100}});
  const line = lineOf(lineId);
  const localStart = line.start - sceneOf(sceneId).start;
  return (
    <>
      <Beams />
      <LogoOnly />
      <div style={{position: 'absolute', left: 84, right: 84, top: 300, opacity: p, transform: `translateY(${26 * (1 - p)}px)`}}>
        <div style={{fontFamily: 'Mono', fontSize: 24, letterSpacing: '.24em', color: T.mint, marginBottom: 22}}>SỰ THẬT #{n}</div>
        <div style={{border: `3px solid ${T.mint}`, background: 'rgba(31,157,116,0.09)', padding: '36px 34px', fontFamily: 'BVP', fontWeight: 700, fontSize: 50, lineHeight: 1.3, color: T.ink}}>
          {children}
        </div>
        <div style={{marginTop: 26, fontFamily: 'Mono', fontSize: 20, letterSpacing: '.06em', color: T.soft}}>NGUỒN: ITU · 3GPP (đọc 23/10/2026)</div>
      </div>
      <CaptionCues text={textOf(lineId)} start={localStart} frames={line.frames} />
    </>
  );
};

const FactOne = () => {
  const frame = useCurrentFrame();
  const p = easeOut(interpolate(frame, [18, 34], [0, 1], CLAMP));
  return (
    <Fact n={1} lineId="myth-fact-1" sceneId="fact1">
      3GPP dự kiến chốt chuẩn kỹ thuật 6G vào tháng 12 năm 2028.
      <div style={{marginTop: 28, display: 'flex', alignItems: 'baseline', gap: 20, opacity: p, transform: `translateY(${16 * (1 - p)}px)`}}>
        <span style={{fontFamily: 'Archivo', fontWeight: 900, fontSize: 96, color: T.teal, lineHeight: 1}}>12/2028</span>
        <span style={{fontFamily: 'Mono', fontSize: 20, letterSpacing: '.08em', color: T.soft}}>STAGE-3 FREEZE<br />THEO 3GPP REL-21</span>
      </div>
    </Fact>
  );
};

const scenarios = ['IC', 'HRLLC', 'MC', 'UC', 'AIAC', 'ISAC'];

const FactTwo = () => {
  const frame = useCurrentFrame();
  return (
    <Fact n={2} lineId="myth-fact-2" sceneId="fact2">
      IMT-2030 có sáu nhóm ứng dụng mới, gồm AI và cảm biến tích hợp.
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 26}}>
        {scenarios.map((s, i) => {
          const p = easeOut(interpolate(frame, [20 + i * 5, 32 + i * 5], [0, 1], CLAMP));
          return (
            <span key={s} style={{fontFamily: 'Mono', fontSize: 20, letterSpacing: '.1em', border: `2px solid ${T.teal}`, color: T.teal, padding: '10px 14px', opacity: p, transform: `translateY(${12 * (1 - p)}px)`}}>{s}</span>
          );
        })}
      </div>
    </Fact>
  );
};

const Cta = () => {
  const frame = useCurrentFrame();
  const p = spring({frame: frame - 4, fps: 30, config: {damping: 18, stiffness: 110}});
  const line = lineOf('myth-cta');
  const scene = sceneOf('cta');
  return (
    <>
      <Beams />
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p, transform: `translateY(${28 * (1 - p)}px)`}}>
        <img src={staticFile('brand/logo-light.png')} style={{width: 500}} />
        <div style={{marginTop: 54, fontFamily: 'Archivo', fontWeight: 900, fontSize: 76, lineHeight: 1.08, textAlign: 'center', letterSpacing: '-.02em', color: T.ink}}>HIỂU ĐÚNG<br />TRƯỚC KHI CHỜ 6G.</div>
        <div style={{marginTop: 40, fontFamily: 'Mono', fontSize: 20, letterSpacing: '.08em', color: T.soft, textAlign: 'center', lineHeight: 1.6}}>
          Nguồn: ITU-R M.2160 · 3GPP Rel-21 · M.2410<br />Đọc ngày 23/10/2026
        </div>
      </div>
      <CaptionCues text={textOf('myth-cta')} start={line.start - scene.start} frames={line.frames} />
    </>
  );
};

export const MythFact5G6G = () => {
  const scene = (id) => {
    if (id === 'myth1') return <MobRow n={1} text="6G sẽ thay 5G ngay khi ra mắt." lineId="myth-1" sceneId="myth1" />;
    if (id === 'fact1') return <FactOne />;
    if (id === 'myth2') return <MobRow n={2} text="6G chỉ là 5G nhanh hơn." lineId="myth-2" sceneId="myth2" />;
    if (id === 'fact2') return <FactTwo />;
    return <Cta />;
  };
  return (
    <AbsoluteFill style={{backgroundColor: T.paper}}>
      <Audio src={staticFile('audio/bed-myth.m4a')} volume={0.16} />
      {MYTH.lines.map((l) => (
        <Sequence key={l.id} from={l.start} durationInFrames={l.frames + 8}>
          <Audio src={staticFile(`audio/vo/${l.id}.wav`)} volume={1} />
        </Sequence>
      ))}
      {MYTH.scenes.map((s) => (
        <Sequence key={s.id} from={s.start} durationInFrames={s.frames}>
          {scene(s.id)}
        </Sequence>
      ))}
      <Ticker items={['MYTH vs FACT', '·', '5G VS 6G', '·', 'NGUỒN: ITU · 3GPP']} from={40} />
      <Footer />
      <Grain />
    </AbsoluteFill>
  );
};
