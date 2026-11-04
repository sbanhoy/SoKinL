import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import './fonts';

/* ---------- fonts ---------- */

const T = {
  paper: '#f2ead9',
  paper2: '#e8dcc4',
  ink: '#13231d',
  teal: '#264a40',
  mint: '#1f9d74',
  amber: '#c98a00',
  soft: '#5c675f',
};

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const clamp01 = (x) => Math.max(0, Math.min(1, x));

const easeOut = (p) => 1 - Math.pow(1 - clamp01(p), 3);

const useIn = (start, dur = 14, dy = 26) => {
  const frame = useCurrentFrame();
  const p = easeOut(interpolate(frame, [start, start + dur], [0, 1], CLAMP));
  return {opacity: p, transform: `translateY(${dy * (1 - p)}px)`};
};

/* ---------- shared ---------- */
const Grain = () => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      opacity: 0.5,
      backgroundImage: 'radial-gradient(rgba(19,35,29,0.055) 1px, transparent 1px)',
      backgroundSize: '4px 4px',
      pointerEvents: 'none',
    }}
  />
);

const Beams = () => (
  <>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(115deg, rgba(31,157,116,0.11), transparent 46%)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(295deg, rgba(201,138,0,0.10), transparent 46%)',
      }}
    />
  </>
);

const LogoOnly = () => {
  const frame = useCurrentFrame();
  const p = easeOut(interpolate(frame, [0, 12], [0, 1], CLAMP));
  return (
    <div
      style={{
        position: 'absolute',
        left: 84,
        right: 84,
        top: 96,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        opacity: p,
      }}
    >
      <Img src={staticFile('brand/logo-light.png')} style={{width: 296}} />
    </div>
  );
};

const HeaderHook = () => {
  const frame = useCurrentFrame();
  const inP = easeOut(interpolate(frame, [0, 14], [0, 1], CLAMP));
  const outP = interpolate(frame, [58, 82], [0, 1], CLAMP);
  return (
    <div
      style={{
        position: 'absolute',
        left: 84,
        right: 84,
        top: 96,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <Img src={staticFile('brand/logo-light.png')} style={{width: 296}} />
      <div
        style={{
          textAlign: 'right',
          opacity: (1 - outP) * inP,
          transform: `translateY(${-14 * outP}px)`,
        }}
      >
        <div style={{fontFamily: 'BVP', fontWeight: 700, fontSize: 29, color: T.ink}}>5G vs 6G</div>
        <div
          style={{
            fontFamily: 'Mono',
            fontSize: 20,
            letterSpacing: '.12em',
            color: T.soft,
            marginTop: 6,
          }}
        >
          KHÁC NHAU Ở ĐÂU?
        </div>
      </div>
    </div>
  );
};

const Footer = () => (
  <div
    style={{
      position: 'absolute',
      left: 84,
      right: 84,
      bottom: 38,
      display: 'flex',
      justifyContent: 'space-between',
      fontFamily: 'Mono',
      fontSize: 21,
      letterSpacing: '.12em',
      color: T.soft,
    }}
  >
    <span>SoKinL AI</span>
    <span>editor.kimminso.com</span>
  </div>
);

const Ticker = () => {
  const frame = useCurrentFrame();
  const p = easeOut(interpolate(frame, [56, 72], [0, 1], CLAMP));
  const items =
    frame < 210
      ? ['TỐC ĐỘ', '·', 'ĐỘ TRỄ', '·', 'MẬT ĐỘ KẾT NỐI', '·', 'NGUỒN: ITU / 3GPP']
      : ['MYTH vs FACT', '·', '5G VS 6G', '·', 'NGUỒN: ITU / 3GPP'];
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 118,
        height: 72,
        background: T.ink,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `translateY(${36 * (1 - p)}px)`,
        opacity: p,
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: 18,
          alignItems: 'center',
          fontFamily: 'Mono',
          fontSize: 21,
          letterSpacing: '.1em',
          color: T.paper,
          whiteSpace: 'nowrap',
        }}
      >
        {items.map((s, i) => (
          <span key={i} style={{opacity: 0.92}}>
            {s}
          </span>
        ))}
      </div>
    </div>
  );
};

const Caption = ({before, hl, after, start}) => {
  const frame = useCurrentFrame();
  const p = easeOut(interpolate(frame, [start, start + 14], [0, 1], CLAMP));
  return (
    <div
      style={{
        position: 'absolute',
        left: 84,
        right: 84,
        top: 1440,
        background: T.ink,
        color: T.paper,
        borderLeft: `8px solid ${T.mint}`,
        padding: '20px 26px',
        fontFamily: 'Tahoma',
        fontWeight: 700,
        fontSize: 40,
        lineHeight: 1.28,
        letterSpacing: '-.01em',
        opacity: p,
        transform: `translateY(${30 * (1 - p)}px)`,
      }}
    >
      {before}
      {hl ? (
        <span
          style={{
            background: T.amber,
            color: T.ink,
            padding: '0 6px',
            borderRadius: 4,
          }}
        >
          {hl}
        </span>
      ) : null}
      {after}
    </div>
  );
};

/* ---------- beat 1: hook ---------- */
const Plate = ({side, name, tag, color, enter}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({
    frame: frame - enter,
    fps,
    config: {damping: 16, stiffness: 90, mass: 1},
  });
  const dir = side === 'a' ? -1 : 1;
  return (
    <div
      style={{
        position: 'absolute',
        width: 470,
        height: 600,
        top: 20,
        [side === 'a' ? 'left' : 'right']: 0,
        border: `4px solid ${color}`,
        background: 'rgba(242,234,217,0.55)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translateX(${dir * 680 * (1 - p)}px) rotate(${dir * 3}deg)`,
        boxShadow: '0 24px 60px rgba(19,35,29,0.10)',
      }}
    >
      <div
        style={{
          fontFamily: 'Mono',
          fontSize: 26,
          letterSpacing: '.24em',
          color,
          marginBottom: 10,
        }}
      >
        {tag}
      </div>
      <div
        style={{
          fontFamily: 'Archivo',
          fontWeight: 900,
          fontSize: 250,
          lineHeight: 0.9,
          letterSpacing: '-.04em',
          color,
        }}
      >
        {name}
      </div>
    </div>
  );
};

const HookBeat = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const vsP = spring({
    frame: frame - 20,
    fps,
    config: {damping: 8, stiffness: 190, mass: 0.9},
  });
  const kicker = useIn(24, 12, 14);
  const line1 = useIn(30, 14, 34);
  const line2 = useIn(37, 14, 34);

  return (
    <AbsoluteFill style={{background: T.paper}}>
      <Beams />
      <HeaderHook />
      <div style={{position: 'absolute', left: 60, right: 60, top: 380, height: 640}}>
        <Plate side="a" name="5G" tag="A · HÔM NAY" color={T.mint} enter={6} />
        <Plate side="b" name="6G" tag="B · THẾ HỆ KẾ" color={T.amber} enter={10} />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 204,
            height: 204,
            borderRadius: '50%',
            background: T.ink,
            border: `6px solid ${T.paper}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Archivo',
            fontWeight: 900,
            fontSize: 94,
            color: T.paper,
            transform: `translate(-50%, -50%) rotate(-6deg) scale(${vsP})`,
            boxShadow: '0 18px 46px rgba(19,35,29,0.28)',
          }}
        >
          VS
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 84,
          right: 84,
          top: 1090,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: 'Mono',
            fontSize: 25,
            letterSpacing: '.28em',
            color: T.soft,
            marginBottom: 18,
            ...kicker,
          }}
        >
          KHÁC NHAU Ở ĐÂU?
        </div>
        <div
          style={{
            fontFamily: 'Archivo',
            fontWeight: 900,
            fontSize: 118,
            lineHeight: 1,
            letterSpacing: '-.03em',
            color: T.ink,
            ...line1,
          }}
        >
          CHỌN CÁI
        </div>
        <div
          style={{
            fontFamily: 'Archivo',
            fontWeight: 900,
            fontSize: 118,
            lineHeight: 1,
            letterSpacing: '-.03em',
            color: T.teal,
            ...line2,
          }}
        >
          NÀO?
        </div>
      </div>

      <Caption
        before="5G đang phủ sóng — "
        hl="6G còn ở phía trước"
        after="."
        start={54}
      />
    </AbsoluteFill>
  );
};

/* ---------- beat 2: criteria ---------- */
const MeterRow = ({index, title, la, lb}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rowStart = 12 + index * 6;
  const label = useIn(rowStart, 10, 18);

  const segStyle = (on, color, i, base) => {
    const p = spring({
      frame: frame - (base + i * 0.9),
      fps,
      config: {damping: 200, stiffness: 260, mass: 0.5},
    });
    return {
      flex: 1,
      height: 40,
      background: on ? color : 'rgba(19,35,29,0.08)',
      opacity: on ? Math.min(1, p) : 1,
      transform: on ? `scaleY(${0.55 + 0.45 * Math.min(1, p)})` : 'scaleY(1)',
    };
  };

  return (
    <div style={{marginBottom: 58}}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          fontFamily: 'Mono',
          fontSize: 23,
          letterSpacing: '.14em',
          color: T.soft,
          marginBottom: 14,
          ...label,
        }}
      >
        <b style={{color: T.ink}}>{title}</b>
        <span>5G / 6G</span>
      </div>
      <div style={{display: 'flex', gap: 6, marginBottom: 10}}>
        {Array.from({length: 10}).map((_, i) => (
          <div key={`a-${i}`} style={segStyle(i < la, T.mint, i, rowStart + 2)} />
        ))}
      </div>
      <div style={{display: 'flex', gap: 6, marginBottom: 10}}>
        {Array.from({length: 10}).map((_, i) => (
          <div key={`b-${i}`} style={segStyle(i < lb, T.amber, i, rowStart + 4)} />
        ))}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: 'Mono',
          fontSize: 20,
          letterSpacing: '.1em',
          color: T.soft,
        }}
      >
        <span style={{color: T.mint}}>A · 5G</span>
        <span style={{color: T.amber}}>B · 6G</span>
      </div>
    </div>
  );
};

const CriteriaBeat = () => {
  const h2 = useIn(4, 14, 30);
  const sub = useIn(12, 12, 16);
  const method = useIn(52, 14, 16);

  return (
    <AbsoluteFill style={{background: T.paper}}>
      <Beams />
      <LogoOnly />
      <div
        style={{
          position: 'absolute',
          left: 84,
          right: 84,
          top: 236,
          textAlign: 'center',
          fontFamily: 'Archivo',
          fontWeight: 900,
          fontSize: 100,
          lineHeight: 1,
          letterSpacing: '-.02em',
          color: T.ink,
          ...h2,
        }}
      >
        SO <span style={{color: T.teal}}>3 TIÊU CHÍ</span>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 84,
          right: 84,
          top: 356,
          textAlign: 'center',
          fontFamily: 'Mono',
          fontSize: 23,
          letterSpacing: '.2em',
          color: T.soft,
          ...sub,
        }}
      >
        NGUỒN: ITU IMT-2030 · 3GPP
      </div>
      <div style={{position: 'absolute', left: 84, right: 84, top: 468}}>
        <MeterRow index={0} title="01 · TỐC ĐỘ ĐỈNH" la={3} lb={9} />
        <MeterRow index={1} title="02 · ĐỘ TRỄ" la={4} lb={8} />
        <MeterRow index={2} title="03 · MẬT ĐỘ KẾT NỐI" la={3} lb={9} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 84,
          right: 84,
          top: 1195,
          textAlign: 'center',
          fontFamily: 'BVP',
          fontSize: 27,
          color: T.soft,
          ...method,
        }}
      >
        So theo tiêu chí công bố của ITU — không phải điểm tuyệt đối.
      </div>
      <Caption
        before=""
        hl="6G chưa phải để chọn"
        after=" — là để chuẩn bị."
        start={58}
      />
    </AbsoluteFill>
  );
};

/* ---------- beat 3: myth vs fact ---------- */
const MythFactBeat = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const leftP = spring({
    frame: frame - 2,
    fps,
    config: {damping: 18, stiffness: 110, mass: 1},
  });
  const rightP = spring({
    frame: frame - 6,
    fps,
    config: {damping: 18, stiffness: 110, mass: 1},
  });
  const strikeP = easeOut(interpolate(frame, [18, 32], [0, 1], CLAMP));
  const cardP = spring({
    frame: frame - 14,
    fps,
    config: {damping: 18, stiffness: 120, mass: 1},
  });
  const bustP = spring({
    frame: frame - 36,
    fps,
    config: {damping: 8, stiffness: 170, mass: 0.8},
  });
  const bustRot = interpolate(bustP, [0, 1], [18, 8]);

  return (
    <AbsoluteFill style={{background: T.paper}}>
      <LogoOnly />
      <div style={{position: 'absolute', left: 84, right: 84, top: 300, bottom: 420, display: 'flex'}}>
        <div
          style={{
            flex: 1,
            paddingRight: 44,
            borderRight: '2px solid rgba(19,35,29,0.28)',
            transform: `translateX(${-70 * (1 - leftP)}px)`,
            opacity: leftP,
          }}
        >
          <div
            style={{
              fontFamily: 'Archivo',
              fontWeight: 900,
              fontSize: 132,
              lineHeight: 0.95,
              letterSpacing: '-.03em',
              color: 'transparent',
              WebkitTextStroke: `4px ${T.amber}`,
              transform: 'rotate(-3deg)',
              transformOrigin: 'left top',
            }}
          >
            MYTH
          </div>
          <div
            style={{
              fontFamily: 'Mono',
              fontSize: 21,
              letterSpacing: '.22em',
              color: T.amber,
              margin: '20px 0 10px',
            }}
          >
            HIỂU LẦM
          </div>
          <div
            style={{
              fontFamily: 'BVP',
              fontWeight: 700,
              fontSize: 46,
              lineHeight: 1.34,
              color: T.ink,
              textDecorationLine: 'line-through',
              textDecorationColor: T.amber,
              textDecorationThickness: 8,
              opacity: 0.35 + 0.65 * strikeP,
            }}
          >
            “6G sẽ thay 5G ngay khi ra mắt.”
          </div>
        </div>

        <div
          style={{
            flex: 1,
            paddingLeft: 44,
            transform: `translateX(${70 * (1 - rightP)}px)`,
            opacity: rightP,
          }}
        >
          <div
            style={{
              fontFamily: 'Archivo',
              fontWeight: 900,
              fontSize: 132,
              lineHeight: 0.95,
              letterSpacing: '-.03em',
              color: T.teal,
              transform: 'rotate(3deg)',
              transformOrigin: 'right top',
            }}
          >
            FACT
          </div>
          <div
            style={{
              fontFamily: 'Mono',
              fontSize: 21,
              letterSpacing: '.22em',
              color: T.mint,
              margin: '20px 0 10px',
            }}
          >
            SỰ THẬT
          </div>
          <div
            style={{
              border: `2px solid ${T.mint}`,
              background: 'rgba(31,157,116,0.09)',
              padding: '26px 24px',
              fontFamily: 'BVP',
              fontWeight: 700,
              fontSize: 38,
              lineHeight: 1.34,
              transform: `translateY(${40 * (1 - cardP)}px)`,
              opacity: cardP,
            }}
          >
            6G là thế hệ kế tiếp — cần thời gian chuẩn hoá và triển khai.
            <div
              style={{
                marginTop: 16,
                fontFamily: 'Mono',
                fontSize: 18,
                letterSpacing: '.06em',
                color: T.soft,
              }}
            >
              NGUỒN: ITU · 3GPP
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 84,
          bottom: 560,
          border: `5px solid ${T.amber}`,
          color: T.amber,
          fontFamily: 'Archivo',
          fontWeight: 900,
          fontSize: 54,
          letterSpacing: '.1em',
          padding: '10px 20px',
          background: 'rgba(242,234,217,0.55)',
          transform: `rotate(${bustRot}deg) scale(${bustP})`,
        }}
      >
        BUSTED
      </div>

      <Caption before="MYTH: thay ngay · " hl="FACT: còn ở phía trước" after="" start={62} />
    </AbsoluteFill>
  );
};

/* ---------- main ---------- */
export const Proof = () => {
  return (
    <AbsoluteFill style={{backgroundColor: T.paper}}>
      <Audio src={staticFile('audio/bed.m4a')} volume={0.9} />
      <Sequence from={0} durationInFrames={120}>
        <HookBeat />
      </Sequence>
      <Sequence from={120} durationInFrames={90}>
        <CriteriaBeat />
      </Sequence>
      <Sequence from={210} durationInFrames={90}>
        <MythFactBeat />
      </Sequence>
      <Ticker />
      <Footer />
      <Grain />
    </AbsoluteFill>
  );
};
