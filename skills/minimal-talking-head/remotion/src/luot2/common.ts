// luot2/common.ts — kiểu + hàm dùng chung của Main.tsx và Fs2.tsx (lượt 2, 30/11/2026, Sonnet).
// Dữ liệu: ./plan.json (P2 sinh từ work/planning_document.md qua work/p3/build_plan_json.py). Thiết kế: work/p2/thiet_ke_luot2.md.
import {StackLine} from '../gu/SpeechBlock';
import {GuWord} from '../gu/Text';
import {H, W} from '../gu/tokens';
import plan from './plan.json';

export type PW = {t: string; f: number; ms: number};
export type PSeg = {role: 'lead' | 'accent'; words: PW[]; w100: number};
export type PBlock = {from: number; to: number; lines: {segs: PSeg[]}[]};
export type PScene = {
  n: number; row: string; id: string; code: string; from: number; dur: number; punch: number | null; dark: boolean; behind: boolean;
  transitionIn: string; kind: string | null; card: {name: string; title: string} | null;
  ghost: {t: string; f: number} | null; assets: {id: string; desc: string}[]; reason: string; blocks: PBlock[];
  spoken: {w: string; f: number}[]; motif: string[];
};
export type L12 = {CREAM: string; CREAM_SHADE: string; GOLD_HI: string; GOLD_LO: string};
export const P = plan as unknown as {
  total: number; look: {ACCENT_BRIGHT: string; ACCENT_DARK: string; l12: L12}; footage: Record<string, string>; scenes: PScene[];
};
export const L12 = P.look.l12;
export const GOLD = {hi: P.look.l12.GOLD_HI, lo: P.look.l12.GOLD_LO};

export const Y = (p: number) => Math.round(p * H);
export const X = (p: number) => Math.round(p * W);
export const rel = (s: PScene, f: number) => f - s.from;
export const scn = (n: number) => P.scenes.find((s) => s.n === n)!;
export const gw = (s: PScene, ws: PW[]): GuWord[] => ws.map((w) => ({t: w.t, f: rel(s, w.f)}));
export const stackLines = (s: PScene, b: PBlock, align?: StackLine['align'][], mod?: (w: GuWord) => GuWord): StackLine[] =>
  b.lines.map((ln, i) => ({
    align: align?.[i],
    segs: ln.segs.map((sg) => ({role: sg.role, w100: sg.w100, words: gw(s, sg.words).map((w) => (mod ? mod(w) : w))})),
  }));
/** Khung (tuyệt đối) lúc NÓI từ `w` lần thứ `nth` trong cảnh n (plan.spoken, đã trừ 67 ms của S01). */
export const spokenAbs = (n: number, w: string, nth = 0): number => {
  const s = scn(n);
  const hits = s.spoken.filter((x) => x.w === w);
  return (hits[nth] ?? {f: s.from}).f;
};
/** Khung (tuyệt đối) vào của từ `w` trong khối chữ của cảnh n (blocks[].lines[].segs[].words[]). */
export const blockWordAbs = (n: number, w: string, nth = 0): number => {
  const s = scn(n);
  const hits: number[] = [];
  s.blocks.forEach((b) => b.lines.forEach((l) => l.segs.forEach((g) => g.words.forEach((x) => x.t === w && hits.push(x.f)))));
  return hits[nth] ?? s.from;
};

/** Dải khung của dòng A-roll có điểm cắt bỏ khoảng nghỉ ngắn NGAY TRONG dòng (D2 mục 2, 30/11): 3,47 · 70,43 · 77,23 · 92,80 s.
 *  Ở đúng khung này lớp HÌNH (không phải chữ) vào nhoè → nét 200 ms (T02) để che bước nhảy 6–32 px. */
export const INNER_CUTS: Record<number, number> = {2: Math.round(3.47 * 30), 31: Math.round(70.43 * 30), 35: Math.round(77.23 * 30), 41: Math.round(92.8 * 30)};

/** Cằm max (Y/H) trong dòng, đúng cỡ khung — trích từ cột Bố cục của work/planning_document.md (face_track.json). Dòng FS không có cằm. */
export const CHIN: Record<number, number> = {
  1: 0.746, 2: 0.779, 3: 0.764, 4: 0.819, 5: 0.766, 6: 0.729, 7: 0.718, 9: 0.779, 11: 0.718, 13: 0.778, 14: 0.748, 16: 0.785, 17: 0.836,
  19: 0.776, 21: 0.814, 22: 0.843, 23: 0.752, 24: 0.719, 25: 0.771, 27: 0.774, 28: 0.683, 29: 0.82, 30: 0.74, 31: 0.806, 32: 0.742, 33: 0.777,
  34: 0.79, 35: 0.771, 36: 0.701, 38: 0.706, 39: 0.773, 40: 0.687, 41: 0.705, 42: 0.671, 43: 0.763, 44: 0.763,
};
