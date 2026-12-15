// Resolves data/cues.json into absolute SFX events. Each cue has `sfx`, optional `vol` (0.5) and `offset`,
// and exactly one anchor: { scene, word, nth? } spoken word onset | { beat } | { abs } seconds | { scene, at } after the cut.
// Word and beat anchors survive re-timing, so prefer them.
//
// Strict by default: a cue pointing at a scene/word that no longer exists stops the build so the data gets fixed.
// `{ lenient: true }` (CLI: --lenient) falls back to the scene start + 0.15 s instead — gộp từ fc204fed (kids-story),
// nơi dữ liệu cue viết tay thường lệch sau khi kịch bản bị rút gọn.
import { normWord, round } from "./project-io.mjs";

export function resolveSfxCues(cues, scenes, grid, { lenient = false } = {}) {
  const sceneOf = (id) => {
    const s = scenes.find((x) => x.id === id);
    if (!s) {
      if (!lenient) throw new Error(`cue: unknown scene "${id}"`);
      console.warn(`cue: unknown scene "${id}" — lenient: dùng cảnh đầu`);
      return scenes[0] || { start: 0, lines: [] };
    }
    return s;
  };
  const wordTime = (id, word, nth = 1) => {
    const s = sceneOf(id);
    const key = normWord(word);
    const hits = (s.lines || []).flatMap((l) => l.words || []).filter((w) => w[0] === key);
    if (hits.length < nth) {
      if (!lenient) throw new Error(`cue: "${word}" #${nth} not found in ${id}`);
      console.warn(`cue: "${word}" #${nth} not found in ${id} — lenient: dùng scene start + 0.15s`);
      return (s.start || 0) + 0.15;
    }
    return hits[nth - 1][2];
  };
  const known = new Set(scenes.map((s) => s.id));
  return (Array.isArray(cues) ? cues : []).filter((c) => {
    if (!c || !c.sfx) return false;
    if (!c.scene || known.has(c.scene)) return true;
    if (!lenient) return true; // strict: sceneOf() sẽ throw với thông báo rõ
    console.warn(`cue "${c.sfx}": scene "${c.scene}" is not in script.json — skipped (edit data/cues.json)`);
    return false;
  }).map((c) => {
    let t;
    if (c.word) t = wordTime(c.scene, c.word, c.nth);
    else if (c.beat != null) t = grid.beat(c.beat);
    else if (c.abs != null) t = c.abs;
    else if (c.scene) t = sceneOf(c.scene).start + (c.at || 0);
    else if (lenient) t = 0.15;
    else throw new Error(`cue for "${c.sfx}" has no anchor (word, beat, abs or scene+at)`);
    return { sfx: c.sfx, vol: c.vol ?? 0.5, t: Math.max(0, round(t + (c.offset || 0))) };
  });
}
