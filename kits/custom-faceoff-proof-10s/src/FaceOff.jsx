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
  HL,
} from './ui';
import {FACE} from './timeline';
import voLines from '../data/vo-lines.json';

const textOf = (id) => voLines.faceoff.find((l) => l.id === id).text;
const lineOf = (id) => FACE.lines.find((l) => l.id === id);
const sceneOf = (id) => FACE.byId[id];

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
  const pL = spring({frame: frame - 6, fps, config: {damping: 16, stiffness: 90}});
  const pR = spring({frame: frame - 10, fps, config: {damping: 16, stiffness: 90}});
  const q1 = easeOut(interpolate(frame, [28, 44], [0, 1], CLAMP));
  const q2 = easeOut(interpolate(frame, [34, 50], [0, 1], CLAMP));
  const line = lineOf('face-hook');
  const localStart = line.start - sceneOf('hook').start;
  return (
    <>
      <Beams />
      <HeaderTitle title="5G vs 6G" sub="KHÁC NHAU Ở ĐÂU?" />
      <div style={{position: 'absolute', left: 60, right: 60, top: 380, height: 640}}>
        <div style={{...plateStyle('a', T.mint), transform: `translateX(${-680 * (1 - pL)}px) rotate(-3deg)`}}>
          <div style={{fontFamily: 'Mono', fontSize: 26, letterSpacing: '.24em', color: T.mint, marginBottom: 10}}>A · HÔM NAY</div>
          <div style={{fontFamily: 'Archivo', fontWeight: 900, fontSize: 250, lineHeight: 0.9, letterSpacing: '-.04em', color: T.mint}}>5G</div>
        </div>
        <div style={{...plateStyle('b', T.amber), transform: `translateX(${680 * (1 - pR)}px) rotate(3deg)`}}>
          <div style={{fontFamily: 'Mono', fontSize: 26, letterSpacing: '.24em', color: T.amber, marginBottom: 10}}>B · THẾ HỆ KẾ</div>
          <div style={{fontFamily: 'Archivo', fontWeight: 900, fontSize: 250, lineHeight: 0.9, letterSpacing: '-.04em', color: T.amber}}>6G</div>
        </div>
        <div style={{position: 'absolute', left: '50%', top: '50%', width: 204, height: 204, borderRadius: '50%', background: T.ink, border: `6px solid ${T.paper}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Archivo', fontWeight: 900, fontSize: 94, color: T.paper, transform: `translate(-50%, -50%) rotate(-6deg) scale(${vs})`, boxShadow: '0 18px 46px rgba(19,35,29,0.28)'}}>VS</div>
      </div>
      <div style={{position: 'absolute', left: 84, right: 84, top: 1090, textAlign: 'center'}}>
        <div style={{fontFamily: 'Mono', fontSize: 25, letterSpacing: '.28em', color: T.soft, marginBottom: 18}}>KHÁC NHAU Ở ĐÂU?</div>
        <div style={{fontFamily: 'Archivo', fontWeight: 900, fontSize: 118, lineHeight: 1, letterSpacing: '-.03em', color: T.ink, opacity: q1, transform: `translateY(${30 * (1 - q1)}px)`}}>CHỌN CÁI</div>
        <div style={{fontFamily: 'Archivo', fontWeight: 900, fontSize: 118, lineHeight: 1, letterSpacing: '-.03em', color: T.teal, opacity: q2, transform: `translateY(${30 * (1 - q2)}px)`}}>NÀO?</div>
      </div>
      <CaptionCues text={textOf('face-hook')} start={localStart} frames={line.frames} />
    </>
  );
};

const DefScene = ({sceneId, side, name, color, label, body, chips, source, lineId}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 18, stiffness: 90}});
  const line = lineOf(lineId);
  const localStart = line.start - sceneOf(sceneId).start;
  const dir = side === 'a' ? -1 : 1;
  return (
    <>
      <Beams />
      <LogoOnly />
      <div style={{position: 'absolute', left: 84, top: 300, width: 420, transform: `translateX(${dir * 70 * (1 - p)}px)`, opacity: p}}>
        <div style={{fontFamily: 'Mono', fontSize: 24, letterSpacing: '.24em', color, marginBottom: 18}}>{label}</div>
        <div style={{fontFamily: 'Archivo', fontWeight: 900, fontSize: 300, lineHeight: 0.82, letterSpacing: '-.05em', color}}>{name}</div>
        <div style={{marginTop: 28, fontFamily: 'Mono', fontSize: 21, letterSpacing: '.12em', color: T.soft}}>{source}</div>
      </div>
      <div style={{position: 'absolute', left: 600, right: 84, top: 330, opacity: easeOut(interpolate(frame, [8, 26], [0, 1], CLAMP)), transform: `translateY(${20 * (1 - p)}px)`}}>
        <div style={{fontFamily: 'Mono', fontSize: 23, letterSpacing: '.18em', color: T.soft, marginBottom: 20}}>ĐỊNH NGHĨA</div>
        <div style={{fontFamily: 'BVP', fontWeight: 700, fontSize: 44, lineHeight: 1.34, color: T.ink}}>{body}</div>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 34}}>
          {chips.map((c, i) => (
            <span key={i} style={{fontFamily: 'Mono', fontSize: 20, letterSpacing: '.12em', border: `2px solid ${color}`, color, padding: '10px 14px', opacity: easeOut(interpolate(frame, [18 + i * 6, 28 + i * 6], [0, 1], CLAMP))}}>{c}</span>
          ))}
        </div>
      </div>
      <CaptionCues text={textOf(lineId)} start={localStart} frames={line.frames} />
    </>
  );
};

const Row = ({start, label, aLabel, bLabel, aLevel, bLevel, aValue, bValue, dashedB, note}) => {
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
          <span style={{width: 96, fontFamily: 'Mono', fontSize: 19, color: T.mint}}>A · 5G</span>
          <div style={{flex: 1, display: 'flex', gap: 5}}>
            {Array.from({length: 10}).map((_, i) => (
              <div key={`a${i}`} style={{flex: 1, height: 32, background: i < aLevel ? T.mint : 'rgba(19,35,29,0.08)', opacity: i < aLevel ? Math.min(1, barP(i)) : 1, transform: `scaleY(${i < aLevel ? 0.5 + 0.5 * Math.min(1, barP(i)) : 1})`}} />
            ))}
          </div>
          <span style={{width: 186, textAlign: 'right', fontFamily: 'Mono', fontSize: 21, color: T.mint}}>{aValue}</span>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <span style={{width: 96, fontFamily: 'Mono', fontSize: 19, color: T.amber}}>B · 6G</span>
          <div style={{flex: 1, display: 'flex', gap: 5, opacity: dashedB ? 0.55 : 1}}>
            {Array.from({length: 10}).map((_, i) => (
              <div key={`b${i}`} style={{flex: 1, height: 32, border: dashedB ? `1px dashed ${T.amber}` : 'none', background: i < bLevel ? T.amber : 'rgba(19,35,29,0.08)', opacity: i < bLevel ? Math.min(1, barP(i)) : 1, transform: `scaleY(${i < bLevel ? 0.5 + 0.5 * Math.min(1, barP(i)) : 1})`}} />
            ))}
          </div>
          <span style={{width: 186, textAlign: 'right', fontFamily: 'Mono', fontSize: 21, color: T.amber}}>{bValue}</span>
        </div>
      </div>
    </div>
  );
};

const Criteria = () => {
  const frame = useCurrentFrame();
  const scene = sceneOf('criteria');
  const cues = FACE.lines.filter((l) => l.scene === 'criteria');
  const h2 = easeOut(interpolate(frame, [4, 20], [0, 1], CLAMP));
  const rows = [
    {start: FACE.crit.crit1, label: '01 · TRẠNG THÁI', aLabel: '5G', bLabel: '6G', aLevel: 10, bLevel: 4, aValue: 'ĐANG DÙNG', bValue: 'ĐANG CHUẨN HOÁ', note: 'HIỆN TẠI'},
    {start: FACE.crit.crit2, label: '02 · TỐC ĐỘ ĐỈNH', aLabel: '5G', bLabel: '6G', aLevel: 6, bLevel: 0, aValue: '20 Gbps*', bValue: 'CHƯA CHỐT', note: 'YÊU CẦU', dashedB: true},
    {start: FACE.crit.crit3, label: '03 · ỨNG DỤNG', aLabel: '5G', bLabel: '6G', aLevel: 4, bLevel: 8, aValue: '3 NHÓM', bValue: '6 NHÓM MỚI', note: 'DANH MỤC'},
  ];
  return (
    <>
      <Beams />
      <LogoOnly />
      <div style={{position: 'absolute', left: 84, right: 84, top: 200, textAlign: 'center', fontFamily: 'Archivo', fontWeight: 900, fontSize: 100, lineHeight: 1, letterSpacing: '-.02em', color: T.ink, opacity: h2, transform: `translateY(${26 * (1 - h2)}px)`}}>
        SO <span style={{color: T.teal}}>3 TIÊU CHÍ</span>
      </div>
      <div style={{position: 'absolute', left: 84, right: 84, top: 320, textAlign: 'center', fontFamily: 'Mono', fontSize: 22, letterSpacing: '.18em', color: T.soft}}>
        NGUỒN: ITU-R M.2410 · M.2160 · 3GPP REL-21
      </div>
      <div style={{position: 'absolute', left: 84, right: 84, top: 410, height: 760}}>
        {rows.map((r, i) => (
          <div key={i} style={{position: 'absolute', left: 0, right: 0, top: [0, 250, 500][i]}}>
            <Row {...r} />
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 84, right: 84, top: 1210, fontFamily: 'Mono', fontSize: 20, letterSpacing: '.06em', color: T.soft}}>
        *20 Gbps là yêu cầu IMT-2020 (downlink), không phải tốc độ thực tế. 6G: ITU đang hoàn thiện yêu cầu kỹ thuật (TPR 02/2026).
      </div>
      {cues.map((l) => (
        <CaptionCues key={l.id} text={textOf(l.id)} start={l.start - scene.start} frames={l.frames} />
      ))}
    </>
  );
};

const Insight = () => {
  const frame = useCurrentFrame();
  const scene = sceneOf('insight');
  const line = lineOf('face-insight');
  const p1 = easeOut(interpolate(frame, [6, 24], [0, 1], CLAMP));
  const p2 = easeOut(interpolate(frame, [16, 34], [0, 1], CLAMP));
  const marks = [
    {t: '12/2026', l: 'ITU chốt yêu cầu kỹ thuật'},
    {t: '12/2028', l: '3GPP freeze chuẩn 6G'},
    {t: '2029', l: 'ITU nhận hồ sơ công nghệ'},
  ];
  return (
    <>
      <Beams />
      <LogoOnly />
      <div style={{position: 'absolute', left: 84, right: 84, top: 360, textAlign: 'center', fontFamily: 'Archivo', fontWeight: 900, fontSize: 92, lineHeight: 1.02, letterSpacing: '-.03em', color: T.ink, opacity: p1, transform: `translateY(${26 * (1 - p1)}px)`}}>
        6G CHƯA PHẢI ĐỂ CHỌN.
      </div>
      <div style={{position: 'absolute', left: 84, right: 84, top: 600, textAlign: 'center', fontFamily: 'Archivo', fontWeight: 900, fontSize: 92, lineHeight: 1.02, letterSpacing: '-.03em', color: T.teal, opacity: p2, transform: `translateY(${26 * (1 - p2)}px)`}}>
        LÀ ĐỂ CHUẨN BỊ.
      </div>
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
      <CaptionCues text={textOf('face-insight')} start={line.start - scene.start} frames={line.frames} />
    </>
  );
};

const Outro = () => {
  const frame = useCurrentFrame();
  const scene = sceneOf('cta');
  const line = lineOf('face-cta');
  const p = spring({frame: frame - 6, fps: 30, config: {damping: 18, stiffness: 110}});
  return (
    <>
      <Beams />
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p, transform: `translateY(${30 * (1 - p)}px)`}}>
        <img src={staticFile('brand/logo-light.png')} style={{width: 520}} />
        <div style={{marginTop: 60, fontFamily: 'Archivo', fontWeight: 900, fontSize: 74, lineHeight: 1.06, letterSpacing: '-.02em', textAlign: 'center', color: T.ink}}>LƯU LẠI<br />KHI CẦN QUYẾT ĐỊNH.</div>
        <div style={{marginTop: 46, fontFamily: 'Mono', fontSize: 21, letterSpacing: '.08em', color: T.soft, textAlign: 'center', lineHeight: 1.6}}>
          Nguồn: ITU-R M.2410 · M.2160 · 3GPP Rel-21<br />Đọc ngày 23/10/2026
        </div>
      </div>
      <CaptionCues text={textOf('face-cta')} start={line.start - scene.start} frames={line.frames} />
    </>
  );
};

export const FaceOff5G6G = () => {
  const scene = (id) => (id === 'hook' ? <Hook /> : id === 'five' ? (
    <DefScene sceneId="five" side="a" name="5G" color={T.mint} label="A · HÔM NAY" body="Thế hệ mạng đang được triển khai thương mại, dùng ngay trên điện thoại hiện có." chips={['ĐANG DÙNG', 'KHÔNG CẦN CHỜ']} source="ITU-R IMT-2020" lineId="face-5g" />
  ) : id === 'six' ? (
    <DefScene sceneId="six" side="b" name="6G" color={T.amber} label="B · THẾ HỆ KẾ" body="Tên chính thức là IMT-2030: thế hệ kế tiếp đang được ITU định nghĩa và chuẩn hoá." chips={['IMT-2030', 'ĐANG CHUẨN HOÁ']} source="ITU-R M.2160" lineId="face-6g" />
  ) : id === 'criteria' ? <Criteria /> : id === 'insight' ? <Insight /> : <Outro />);
  return (
    <AbsoluteFill style={{backgroundColor: T.paper}}>
      <Audio src={staticFile('audio/bed-face.m4a')} volume={0.16} />
      {FACE.lines.map((l) => (
        <Sequence key={l.id} from={l.start} durationInFrames={l.frames + 8}>
          <Audio src={staticFile(`audio/vo/${l.id}.wav`)} volume={1} />
        </Sequence>
      ))}
      {FACE.scenes.map((s) => (
        <Sequence key={s.id} from={s.start} durationInFrames={s.frames}>
          {scene(s.id)}
        </Sequence>
      ))}
      <Ticker items={['TRẠNG THÁI', '·', 'TỐC ĐỘ', '·', 'ỨNG DỤNG', '·', 'NGUỒN: ITU · 3GPP']} from={50} />
      <Footer />
      <Grain />
    </AbsoluteFill>
  );
};
