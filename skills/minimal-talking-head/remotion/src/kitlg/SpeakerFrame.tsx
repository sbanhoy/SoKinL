// kitlg/SpeakerFrame.tsx — FS-T frame: full-screen-top graphic + speaker card 900×500 at the bottom + one-word caption above the card.
// Extracted 1:1 from thu2lg_v3/FsT.tsx (TheNguoiNoi + ChuTheoLoi); data (footage, face track, transcript) come in as props.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {GuText} from '../gu/Text';
import {useLook} from '../gu/tokens';
import {alpha, C, FPS, SPEAKER} from './theme';

export type FacePoint = {x: number; y: number; c: number};
/** Word with absolute times in ms on the episode timeline. */
export type CaptionWord = {w: string; t0: number; t1: number};

export type SpeakerCardProps = {
  /** footage path under public/ (blurred-background A-roll, same timeline as the episode) */
  src: string;
  /** absolute frame of the episode where this scene starts (= startFrom of the footage) */
  absFrom: number;
  /** face track, one point per ABSOLUTE frame; omit → static default face */
  face?: FacePoint[];
};

const faceAt = (face: FacePoint[] | undefined, f: number): FacePoint => {
  if (!face || face.length === 0) return SPEAKER.defaultFace;
  return face[Math.max(0, Math.min(face.length - 1, Math.round(f)))] ?? SPEAKER.defaultFace;
};

export const SpeakerCard: React.FC<SpeakerCardProps> = ({src, absFrom, face}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const {card: CARD, zoom: Z, srcW, srcH} = SPEAKER;
  const cover = CARD.w / srcW;
  const fa = faceAt(face, absFrom + frame);
  const fgW = srcW * Z, fgH = srcH * Z;
  const bgH = srcH * cover;
  return (
    <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, boxSizing: 'border-box',
      borderRadius: CARD.r, border: '2px solid #FFFFFF', overflow: 'hidden', background: C.NAVY,
      boxShadow: '0 16px 40px rgba(60,40,0,0.18)'}}>
      <div style={{position: 'absolute', left: 0, top: CARD.h * 0.5 - fa.y * cover, width: CARD.w, height: bgH, filter: 'blur(34px) brightness(1.06) saturate(0.7)', transform: 'scale(1.06)', opacity: 0.95}}>
        <OffthreadVideo src={staticFile(src)} startFrom={absFrom} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${alpha(look.WARM_BLACK, 0.26)} 0%, ${alpha(look.WARM_BLACK, 0)} 45%, ${alpha(look.WARM_BLACK, 0.34)} 100%)`}} />
      <div style={{position: 'absolute', left: (CARD.w - fgW) / 2, top: CARD.h * 0.45 - fa.y * Z, width: fgW, height: fgH}}>
        <OffthreadVideo src={staticFile(src)} startFrom={absFrom} muted style={{width: '100%', height: '100%'}} />
      </div>
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
        background: `linear-gradient(90deg, ${alpha(look.WARM_WHITE, 0.12)} 0%, ${alpha(look.WARM_WHITE, 0)} 14%, ${alpha(look.WARM_WHITE, 0)} 86%, ${alpha(look.WARM_WHITE, 0.1)} 100%)`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 1,
        background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.5) 20%, rgba(255,255,255,0.72) 50%, rgba(255,255,255,0.5) 80%, rgba(255,255,255,0) 100%)'}} />
    </div>
  );
};

/** Word under the playhead (binary search on t0; disappears 400 ms after t1). */
export const wordAt = (words: CaptionWord[], f: number): CaptionWord | null => {
  const ms = (f / FPS) * 1000;
  let lo = 0, hi = words.length - 1, idx = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (words[mid].t0 <= ms) { idx = mid; lo = mid + 1; } else { hi = mid - 1; }
  }
  if (idx < 0) return null;
  const w = words[idx];
  if (ms > w.t1 + 400) return null;
  return w;
};

/** One spoken word at a time, centred at y 1352 above the speaker card. */
export const WordCaption: React.FC<{absFrom: number; words: CaptionWord[]}> = ({absFrom, words}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const w = wordAt(words, absFrom + frame);
  if (!w) return null;
  const relMs = w.t0 - (absFrom / FPS) * 1000;
  const S = SPEAKER.captionSize;
  return (
    <div style={{position: 'absolute', left: 0, top: SPEAKER.captionY - S * 0.62, width: 1080, height: S * 1.25,
      display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap'}}>
      <GuText id="fst-word" role="label" size={S} font="body" weight={600} color={look.WARM_BLACK} shadow={false}
        words={[{t: w.w, ms: relMs}]} wordBlur={14} wordBlurMs={220} wordBlurEase="linear" wordFadeEase="outQuad" fadeMs={150} />
    </div>
  );
};

/** FS-T: graphic (children, drawn on CreamStage) + speaker card + word caption. Without `speaker` → full-screen graphic only. */
export const SpeakerFrame: React.FC<{speaker?: SpeakerCardProps & {words?: CaptionWord[]}; children: React.ReactNode}> = ({speaker, children}) => (
  <AbsoluteFill>
    {children}
    {speaker ? <SpeakerCard src={speaker.src} absFrom={speaker.absFrom} face={speaker.face} /> : null}
    {speaker?.words ? <WordCaption absFrom={speaker.absFrom} words={speaker.words} /> : null}
  </AbsoluteFill>
);
