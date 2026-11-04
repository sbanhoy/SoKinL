import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import './fonts';

// Style 03B — Broadcast Paper palette. DO NOT change: parity with the approved videos.
export const T = {
  paper: '#f2ead9',
  paper2: '#e8dcc4',
  ink: '#13231d',
  teal: '#264a40',
  mint: '#1f9d74',
  amber: '#c98a00',
  soft: '#5c675f',
};

// Named data colours -> palette token. Raw CSS colours pass through.
const COLOR_TOKENS = {paper: T.paper, paper2: T.paper2, ink: T.ink, teal: T.teal, mint: T.mint, amber: T.amber, soft: T.soft};
export const colorOf = (name) => {
  if (!name) return T.ink;
  return COLOR_TOKENS[name] ?? String(name);
};

export const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
export const easeOut = (p) => 1 - Math.pow(1 - Math.max(0, Math.min(1, p)), 3);

export const useIn = (start, dur = 14, dy = 26) => {
  const frame = useCurrentFrame();
  const p = easeOut(interpolate(frame, [start, start + dur], [0, 1], CLAMP));
  return {opacity: p, transform: `translateY(${dy * (1 - p)}px)`};
};

export const Grain = () => (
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

export const Beams = () => (
  <>
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(31,157,116,0.09), transparent 46%)'}} />
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(295deg, rgba(201,138,0,0.08), transparent 46%)'}} />
  </>
);

export const LogoOnly = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 84, right: 84, top: 96, opacity: easeOut(interpolate(frame, [0, 10], [0, 1], CLAMP))}}>
      <Img src={staticFile('brand/logo-light.png')} style={{width: 296}} />
    </div>
  );
};

export const HeaderTitle = ({title, sub}) => {
  const frame = useCurrentFrame();
  const inP = easeOut(interpolate(frame, [0, 14], [0, 1], CLAMP));
  const outP = interpolate(frame, [58, 82], [0, 1], CLAMP);
  return (
    <div style={{position: 'absolute', left: 84, right: 84, top: 96, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <Img src={staticFile('brand/logo-light.png')} style={{width: 296}} />
      <div style={{textAlign: 'right', opacity: (1 - outP) * inP, transform: `translateY(${-14 * outP}px)`}}>
        <div style={{fontFamily: 'BVP', fontWeight: 700, fontSize: 29, color: T.ink}}>{title}</div>
        <div style={{fontFamily: 'Mono', fontSize: 20, letterSpacing: '.12em', color: T.soft, marginTop: 6}}>{sub}</div>
      </div>
    </div>
  );
};

// Brand name (left) + display URL (right). `url` may include a protocol; it is stripped for display.
export const Footer = ({brand}) => {
  const name = brand?.name ?? 'SoKinL AI';
  const url = String(brand?.url ?? 'editor.kimminso.com')
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '');
  return (
    <div style={{position: 'absolute', left: 84, right: 84, bottom: 38, display: 'flex', justifyContent: 'space-between', fontFamily: 'Mono', fontSize: 21, letterSpacing: '.12em', color: T.soft}}>
      <span>{name}</span>
      <span>{url}</span>
    </div>
  );
};

export const Ticker = ({items, from = 40}) => {
  const frame = useCurrentFrame();
  const p = easeOut(interpolate(frame, [from, from + 16], [0, 1], CLAMP));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 118, height: 72, background: T.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${36 * (1 - p)}px)`, opacity: p}}>
      <div style={{display: 'flex', gap: 18, alignItems: 'center', fontFamily: 'Mono', fontSize: 21, letterSpacing: '.1em', color: T.paper, whiteSpace: 'nowrap'}}>
        {items.map((s, i) => <span key={i} style={{opacity: 0.92}}>{s}</span>)}
      </div>
    </div>
  );
};

const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const highlightRe = (words) => {
  const list = (words ?? []).filter((w) => String(w).trim());
  if (!list.length) return null;
  return new RegExp(`(?<![\\p{L}\\p{N}])(${list.map(escapeRe).join('|')})(?![\\p{L}\\p{N}])`, 'giu');
};

// Highlight keywords (from data.highlights) with the style-03B amber marker.
export const HL = ({text, highlights}) => {
  const re = highlightRe(highlights);
  if (!re) return <>{text}</>;
  const parts = String(text).split(re);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <span key={i} style={{background: T.amber, color: T.ink, padding: '0 5px', borderRadius: 3}}>{p}</span>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        )
      )}
    </>
  );
};

// MUST stay in sync with scripts/lib.mjs:chunkText (same chunker => SRT khớp caption trên hình).
const chunkWords = (text) => {
  // Ưu tiên ranh giới tự nhiên: dấu câu, dấu phẩy/em dash, connector.
  // Không cắt giữa cụm tiếng Việt (ẩn danh, lịch sử, kết nối, tên miền...).
  const clean = String(text).trim();
  if (!clean) return [];
  const MAX = 9;
  const chunks = [];
  const pushSegment = (segment) => {
    const words = segment.split(/\s+/);
    if (words.length <= MAX) {
      chunks.push(segment);
      return;
    }
    const commaParts = segment.split(/(?<=[,—–])\s+/u).map((s) => s.trim()).filter(Boolean);
    if (commaParts.length > 1) {
      let buf = '';
      for (const part of commaParts) {
        const candidate = buf ? `${buf} ${part}` : part;
        if (candidate.split(/\s+/).length <= MAX) {
          buf = candidate;
        } else {
          if (buf) chunks.push(buf);
          buf = part;
        }
      }
      if (buf) chunks.push(buf);
      return;
    }
    const connectorParts = segment
      .split(/(?<=(?:và|nhưng|nên|thì|với|để|khi|vì|nếu))\s+/u)
      .map((s) => s.trim())
      .filter(Boolean);
    if (connectorParts.length > 1) {
      let buf = '';
      for (const part of connectorParts) {
        const candidate = buf ? `${buf} ${part}` : part;
        if (candidate.split(/\s+/).length <= MAX) {
          buf = candidate;
        } else {
          if (buf) chunks.push(buf);
          buf = part;
        }
      }
      if (buf) chunks.push(buf);
      return;
    }
    for (let i = 0; i < words.length; i += MAX) {
      const part = words.slice(i, i + MAX);
      if (part.length < 3 && chunks.length) {
        chunks[chunks.length - 1] += ' ' + part.join(' ');
      } else {
        chunks.push(part.join(' '));
      }
    }
  };
  for (const clause of clean.split(/(?<=[.!?…;])\s+/u)) {
    const trimmed = clause.trim();
    if (trimmed) pushSegment(trimmed);
  }
  return chunks.length ? chunks : [clean];
};

export const CaptionCues = ({text, start, frames, highlights, top = 1440}) => {
  const frame = useCurrentFrame();
  if (!text) return null;
  const chunks = chunkWords(text);
  const totalChars = chunks.reduce((a, c) => a + c.length, 0) || 1;
  let t = start;
  const cues = chunks.map((c) => {
    const d = Math.max(10, Math.round((frames * c.length) / totalChars));
    const cue = {text: c, start: t, end: t + d};
    t += d;
    return cue;
  });
  const cue = cues.find((c) => frame >= c.start && frame < c.end);
  if (!cue) return null;
  const p = easeOut(interpolate(frame, [cue.start, cue.start + 4], [0, 1], CLAMP));
  const q = interpolate(frame, [cue.end - 3, cue.end], [1, 0], CLAMP);
  const size = cue.text.length > 34 ? 32 : 38;
  return (
    <div
      style={{
        position: 'absolute',
        left: 84,
        right: 84,
        top,
        background: T.ink,
        color: T.paper,
        borderLeft: `8px solid ${T.mint}`,
        padding: '18px 24px',
        fontFamily: 'Tahoma',
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.28,
        letterSpacing: '-.01em',
        opacity: Math.min(p, q),
        transform: `translateY(${24 * (1 - p)}px)`,
      }}
    >
      <HL text={cue.text} highlights={highlights} />
    </div>
  );
};

export const useSceneSpring = (enter = 0) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - enter, fps, config: {damping: 18, stiffness: 120, mass: 1}});
};

export {spring, interpolate, staticFile};
