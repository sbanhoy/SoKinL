// kitlg/schema.ts — the scene list a worker (DSH) fills in. One JSON file per episode = KitEpisode.
// Frames are at 30 fps. `start`/`end` are ABSOLUTE episode frames (end exclusive). Every `beats.*` / `t0` / `tap` is RELATIVE to `start`.
import type {SceneCode} from '../gu/manifest';
import type {BarCompareProps} from './BarCompare';
import type {CalendarTicksProps} from './CalendarTicks';
import type {CardCutProps} from './CardCut';
import type {CardTapPosProps} from './CardTapPos';
import type {OdometerRangeProps} from './OdometerRange';
import type {StatementCountProps} from './StatementCount';

type P<T> = Omit<T, 'dur'>;

export type SceneType = 'calendar-ticks' | 'statement-count' | 'card-tap-pos' | 'odometer-range' | 'bar-compare' | 'card-cut';
export const SCENE_TYPES: SceneType[] = ['calendar-ticks', 'statement-count', 'card-tap-pos', 'odometer-range', 'bar-compare', 'card-cut'];

type Base = {
  /** unique id, e.g. "03-lich" (row number of the planning document + short name) */
  id: string;
  /** absolute start frame (inclusive) */
  start: number;
  /** absolute end frame (exclusive) */
  end: number;
  /** "fst" (default) = graphic on top + speaker card + word caption; "full" = graphic only, no speaker card */
  frame?: 'fst' | 'full';
  /** gu manifest scene code, default "FS3" */
  code?: SceneCode;
};

export type KitScene =
  | (Base & {type: 'calendar-ticks'; props: P<CalendarTicksProps>})
  | (Base & {type: 'statement-count'; props: P<StatementCountProps>})
  | (Base & {type: 'card-tap-pos'; props: P<CardTapPosProps>})
  | (Base & {type: 'odometer-range'; props: P<OdometerRangeProps>})
  | (Base & {type: 'bar-compare'; props: P<BarCompareProps>})
  | (Base & {type: 'card-cut'; props: P<CardCutProps>});

export type KitEpisode = {
  version: 1;
  /** total frames of the composition; default = max scene end */
  durationInFrames?: number;
  /** speaker card source for "fst" scenes. faceRef / wordsRef are keys in kitlg/data-refs.ts */
  speaker?: {src: string; faceRef?: string; wordsRef?: string};
  scenes: KitScene[];
};

const isInt = (v: unknown) => typeof v === 'number' && Number.isInteger(v);
const str = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;

/** Returns a list of human-readable errors (empty = valid). KitDemo refuses to render when this is not empty. */
export const validateEpisode = (ep: KitEpisode): string[] => {
  const e: string[] = [];
  if (ep.version !== 1) e.push('version phải là 1');
  if (!Array.isArray(ep.scenes) || ep.scenes.length === 0) return [...e, 'scenes rỗng'];
  const ids = new Set<string>();
  const sorted = [...ep.scenes].sort((a, b) => a.start - b.start);
  sorted.forEach((s, i) => {
    const at = `scene ${s.id ?? i}`;
    if (!str(s.id, 40)) e.push(`${at}: thiếu id`);
    if (ids.has(s.id)) e.push(`${at}: trùng id`);
    ids.add(s.id);
    if (!SCENE_TYPES.includes(s.type)) e.push(`${at}: type "${s.type}" không có trong kit`);
    if (!isInt(s.start) || !isInt(s.end) || s.start < 0 || s.end <= s.start) e.push(`${at}: start/end phải là số nguyên, end > start ≥ 0`);
    if (i > 0 && s.start < sorted[i - 1].end) e.push(`${at}: chồng lên cảnh ${sorted[i - 1].id}`);
    if ((s.frame ?? 'fst') === 'fst' && !ep.speaker) e.push(`${at}: frame "fst" cần khối speaker`);
    const dur = s.end - s.start;
    const inScene = (name: string, v: unknown) => {
      if (!isInt(v) || (v as number) < 0 || (v as number) >= dur) e.push(`${at}: ${name} = ${String(v)} phải là số nguyên trong [0, ${dur - 1}]`);
    };
    const p = (s as {props?: Record<string, unknown>}).props;
    if (!p || typeof p !== 'object') {
      e.push(`${at}: thiếu props`);
      return;
    }
    switch (s.type) {
      case 'calendar-ticks': {
        const q = s.props;
        if (!str(q.title, 14)) e.push(`${at}: title 1–14 ký tự`);
        if (!str(q.subtitle, 28)) e.push(`${at}: subtitle 1–28 ký tự`);
        if (q.cells && (q.cells.length !== 12 || q.cells.some((c) => !str(c, 9)))) e.push(`${at}: cells phải đúng 12 nhãn, mỗi nhãn ≤ 9 ký tự`);
        const t0 = q.t0 ?? 8, step = q.step ?? 3;
        if (t0 + 11 * step + 8 >= dur) e.push(`${at}: tem cuối (t0 + 11·step + 8 = ${t0 + 11 * step + 8}) phải xong trước hết cảnh (${dur})`);
        break;
      }
      case 'statement-count': {
        const q = s.props;
        for (const k of ['header', 'badge', 'topLabel', 'hlLabel'] as const) if (!str(q[k], 32)) e.push(`${at}: ${k} 1–32 ký tự`);
        if (!str(q.topValue, 11)) e.push(`${at}: topValue 1–11 ký tự (112 px vừa 750 px)`);
        if (!(typeof q.countTo === 'number' && q.countTo > 0 && q.countTo < 1e9)) e.push(`${at}: countTo > 0 và < 1 tỷ`);
        const b = q.beats ?? ({} as StatementCountProps['beats']);
        (['reveal', 'highlight', 'countStart', 'countEnd'] as const).forEach((k) => inScene(`beats.${k}`, b[k]));
        if (b.countEnd - b.countStart < 8) e.push(`${at}: countEnd − countStart ≥ 8 khung`);
        if (!(b.reveal < b.highlight && b.highlight < b.countEnd)) e.push(`${at}: cần reveal < highlight < countEnd`);
        break;
      }
      case 'card-tap-pos': {
        const q = s.props;
        if (!str(q.amount, 12)) e.push(`${at}: amount 1–12 ký tự`);
        if (!str(q.hint, 16)) e.push(`${at}: hint 1–16 ký tự`);
        const tap = q.tap ?? 30;
        inScene('tap', tap);
        if (tap < 15) e.push(`${at}: tap ≥ 15`);
        if (tap + 15 > dur) e.push(`${at}: cần ≥ 15 khung sau tap để ✓ vẽ xong`);
        break;
      }
      case 'odometer-range': {
        const q = s.props;
        if (!isInt(q.lo) || !isInt(q.hi) || q.lo < 10 || q.hi > 99 || q.hi <= q.lo) e.push(`${at}: lo, hi nguyên 10–99, hi > lo`);
        if (q.suffix !== undefined && q.suffix.length !== 1) e.push(`${at}: suffix đúng 1 ký tự`);
        if (!str(q.topLabel, 24) || !str(q.bottomLabel, 18)) e.push(`${at}: topLabel ≤ 24, bottomLabel ≤ 18 ký tự`);
        const b = q.beats ?? ({} as OdometerRangeProps['beats']);
        (['lo', 'hi', 'label'] as const).forEach((k) => inScene(`beats.${k}`, b[k]));
        if (b.lo < 9) e.push(`${at}: beats.lo ≥ 9 (số vào từ beats.lo − 9)`);
        if (b.hi - b.lo < 14) e.push(`${at}: beats.hi − beats.lo ≥ 14 (cụm trượt 12 khung trước khi số 2 lăn)`);
        break;
      }
      case 'bar-compare': {
        const q = s.props;
        if (!str(q.base?.label, 12) || !str(q.compare?.label, 12)) e.push(`${at}: nhãn cột ≤ 12 ký tự`);
        if (!(q.compare?.ratio >= 0.2 && q.compare?.ratio <= 1)) e.push(`${at}: compare.ratio trong [0,2; 1] (lấy từ nguồn chạy lại được)`);
        if (q.caption !== undefined && !str(q.caption, 60)) e.push(`${at}: caption ≤ 60 ký tự`);
        const b = q.beats ?? ({} as BarCompareProps['beats']);
        (['pill', 'compare', 'land'] as const).forEach((k) => inScene(`beats.${k}`, b[k]));
        if (b.land <= b.compare) e.push(`${at}: beats.land > beats.compare`);
        if (q.bracket && b.land + 26 > dur) e.push(`${at}: ngoặc cần ≥ 26 khung sau beats.land`);
        break;
      }
      case 'card-cut':
        if (dur < 50) e.push(`${at}: card-cut cần ≥ 50 khung`);
        break;
    }
  });
  return e;
};

/** Total frames of an episode (explicit or max end). */
export const episodeFrames = (ep: KitEpisode) => ep.durationInFrames ?? Math.max(...ep.scenes.map((s) => s.end));
