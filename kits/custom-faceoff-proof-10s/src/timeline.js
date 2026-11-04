import vo from '../data/vo-timing.json';

export const FPS = 30;
const fr = (s) => Math.round(s * FPS);

export const FACE = (() => {
  const d = vo.faceoff;
  const scenes = [];
  let t = 0;
  const push = (id, secs) => {
    const frames = fr(secs);
    scenes.push({id, start: t, frames});
    t += frames;
  };
  push('hook', d['face-hook'] + 0.9);
  push('five', d['face-5g'] + 1.0);
  push('six', d['face-6g'] + 1.1);
  const critStart = t;
  const intro = 6;
  const gap = 14;
  const crit1 = intro + fr(d['face-crit-intro']) + gap;
  const crit2 = crit1 + fr(d['face-crit-1']) + gap;
  const crit3 = crit2 + fr(d['face-crit-2']) + gap;
  const critDur = crit3 + fr(d['face-crit-3']) + 30;
  scenes.push({id: 'criteria', start: critStart, frames: critDur});
  t += critDur;
  push('insight', d['face-insight'] + 1.7);
  push('cta', d['face-cta'] + 2.0);
  const byId = Object.fromEntries(scenes.map((s) => [s.id, s]));
  return {
    scenes,
    byId,
    totalFrames: t,
    lines: [
      {id: 'face-hook', scene: 'hook', start: byId.hook.start + 10, frames: fr(d['face-hook'])},
      {id: 'face-5g', scene: 'five', start: byId.five.start + 12, frames: fr(d['face-5g'])},
      {id: 'face-6g', scene: 'six', start: byId.six.start + 12, frames: fr(d['face-6g'])},
      {id: 'face-crit-intro', scene: 'criteria', start: byId.criteria.start + intro, frames: fr(d['face-crit-intro'])},
      {id: 'face-crit-1', scene: 'criteria', start: byId.criteria.start + crit1, frames: fr(d['face-crit-1'])},
      {id: 'face-crit-2', scene: 'criteria', start: byId.criteria.start + crit2, frames: fr(d['face-crit-2'])},
      {id: 'face-crit-3', scene: 'criteria', start: byId.criteria.start + crit3, frames: fr(d['face-crit-3'])},
      {id: 'face-insight', scene: 'insight', start: byId.insight.start + 12, frames: fr(d['face-insight'])},
      {id: 'face-cta', scene: 'cta', start: byId.cta.start + 15, frames: fr(d['face-cta'])},
    ],
    crit: {crit1, crit2, crit3},
  };
})();

export const MYTH = (() => {
  const d = vo.myth;
  const scenes = [];
  let t = 0;
  const push = (id, secs) => {
    const frames = fr(secs);
    scenes.push({id, start: t, frames});
    t += frames;
  };
  push('myth1', d['myth-1'] + 1.2);
  push('fact1', d['myth-fact-1'] + 1.0);
  push('myth2', d['myth-2'] + 1.2);
  push('fact2', d['myth-fact-2'] + 1.1);
  push('cta', d['myth-cta'] + 2.0);
  const byId = Object.fromEntries(scenes.map((s) => [s.id, s]));
  return {
    scenes,
    byId,
    totalFrames: t,
    lines: [
      {id: 'myth-1', scene: 'myth1', start: byId.myth1.start + 8, frames: fr(d['myth-1'])},
      {id: 'myth-fact-1', scene: 'fact1', start: byId.fact1.start + 8, frames: fr(d['myth-fact-1'])},
      {id: 'myth-2', scene: 'myth2', start: byId.myth2.start + 8, frames: fr(d['myth-2'])},
      {id: 'myth-fact-2', scene: 'fact2', start: byId.fact2.start + 8, frames: fr(d['myth-fact-2'])},
      {id: 'myth-cta', scene: 'cta', start: byId.cta.start + 12, frames: fr(d['myth-cta'])},
    ],
  };
})();
