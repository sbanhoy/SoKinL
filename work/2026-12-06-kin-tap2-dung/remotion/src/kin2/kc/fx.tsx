// kin2/kc/fx.tsx — v7 (08/12/2026, Opus): đưa 17 hiệu ứng B-roll vào đủ các cảnh (anh Long: «với 17 hiệu ứng đã gửi thì ứng dụng nhiều hơn»).
// Luật giữ nguyên (skill_knowledge/17 hieu ung B-roll.md): hiệu ứng sống TRONG khung B-roll (FS-T nửa trên), không đưa ra sau lưng người.
// Hallmark: mỗi vật một lần settle 0,4–0,8 s ease-out, không nảy; máy chỉ đi theo lời; một chuỗi nhấn xanh non; chữ không mặc màu nhấn.
// Bảng gán cảnh → hiệu ứng ở cuối file (FX_MAP) — ghi tên hiệu ứng để khớp cột `hieu_ung` của shotlist.
import React from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {PScene} from '../common';
import {a, beat, Block, clamp01, ease, Eyebrow, Floor, K, lerp, Stage, StageFx, T} from './prims';

type S = React.FC<{s: PScene}>;

/* ---------- chữ serif (Cover Story) — Playfair Display 700, OFL, có đủ dấu tiếng Việt ---------- */
const SERIF = 'Kin2 Serif';
if (typeof document !== 'undefined' && !(globalThis as {__kin2Serif?: boolean}).__kin2Serif) {
  (globalThis as {__kin2Serif?: boolean}).__kin2Serif = true;
  const h = delayRender('serif');
  new FontFace(SERIF, `url('${staticFile('fonts/playfair-display-700.ttf')}')`, {weight: '700'}).load()
    .then((ff) => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
}

/* ---------- 5 · Digital Zoom: punch-in đúng chữ được nói, settle 14 khung rồi giữ ---------- */
export const punch = (Sc: S, w: string, ox: number, oy: number, z = 1.2, nth = 0, rel?: string): S => ({s}) => {
  const f = useCurrentFrame();
  const at = beat(s, w, nth, 0.5);
  const r = rel ? beat(s, rel, 0, 0.9) : 1e9; // rel: lùi về toàn cảnh đúng chữ này (nhường chỗ hiệu ứng kế tiếp)
  const k = ease(f, at - 2, at + 12) - ease(f, r - 10, r + 2);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: K.BG0}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(1, z, k)})`, transformOrigin: `${ox}px ${oy}px`}}><Sc s={s} /></div>
    </div>
  );
};

/* ---------- 11 · Pull-back Reveal: mở cảnh sát vào một chi tiết, kéo lùi lộ ra nó nằm ở đâu ---------- */
export const pullBack = (Sc: S, w: string, ox: number, oy: number, z0 = 2.6): S => ({s}) => {
  const f = useCurrentFrame();
  const at = beat(s, w, 0, 0.5);
  const k = ease(f, Math.max(0, at - 10), at + 10);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: K.BG0}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(z0, 1, k)})`, transformOrigin: `${ox}px ${oy}px`}}><Sc s={s} /></div>
    </div>
  );
};

/* ---------- 14 · Doodle: nét bút mực vẽ tay, vẽ dần đúng lúc nói ---------- */
type Stroke = {d: string; w: string; nth?: number; dur?: number; width?: number};
/** elip vẽ tay: hơi lệch tâm, quá 1 vòng, đầu cuối không khép. */
export const loop = (cx: number, cy: number, rx: number, ry: number, seed = 1) => {
  const pts: string[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = (i / 48) * Math.PI * 2.18 - 2.2;
    const r = 1 + 0.045 * Math.sin(t * 3 + seed) + 0.03 * Math.sin(t * 5 + seed * 2) + i * 0.0012;
    pts.push(`${(cx + Math.cos(t) * rx * r).toFixed(1)},${(cy + Math.sin(t) * ry * r).toFixed(1)}`);
  }
  return `M${pts.join(' L')}`;
};
export const arrow = (x0: number, y0: number, x1: number, y1: number, bend = 0.25) => {
  const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend;
  const ang = Math.atan2(y1 - my, x1 - mx), L = 46;
  const h1 = `${x1 - L * Math.cos(ang - 0.45)},${y1 - L * Math.sin(ang - 0.45)}`, h2 = `${x1 - L * Math.cos(ang + 0.45)},${y1 - L * Math.sin(ang + 0.45)}`;
  return `M${x0},${y0} Q${mx},${my} ${x1},${y1} M${h1} L${x1},${y1} L${h2}`;
};
export const under = (x0: number, x1: number, y: number) => `M${x0},${y + 4} C${lerp(x0, x1, 0.3)},${y - 8} ${lerp(x0, x1, 0.6)},${y + 12} ${x1},${y - 2}`;
export const doodle = (Sc: S, strokes: Stroke[]): S => ({s}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Sc s={s} />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {strokes.map((k, i) => {
          const at = beat(s, k.w, k.nth ?? 0, 0.5);
          const p = ease(f, at - 3, at - 3 + (k.dur ?? 14));
          return p > 0 ? <path key={i} d={k.d} pathLength={1} fill="none" stroke={K.INK} strokeWidth={k.width ?? 8} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray="1 1" strokeDashoffset={1 - p} /> : null;
        })}
      </svg>
    </div>
  );
};

/* ---------- 16 · Cover Story / 17 · Glass Typography: chữ lớn nằm SAU vật, vật che một phần ---------- */
const settle = (f: number, at: number) => ease(f, at, at + 16);
export const coverWord = (Sc: S, lines: string[], o: {w?: string; size?: number; top?: number; fg?: React.CSSProperties} = {}): S => ({s}) => {
  const Back: React.FC = () => {
    const f = useCurrentFrame();
    const k = settle(f, o.w ? beat(s, o.w, 0, 0.2) - 4 : 0);
    return (
      <div style={{position: 'absolute', left: 64, top: o.top ?? 200, opacity: k, transform: `translateY(${(1 - k) * 40}px)`}}>
        {lines.map((l) => <div key={l} style={{fontFamily: SERIF, fontWeight: 700, fontSize: o.size ?? 300, lineHeight: 0.98, letterSpacing: -6, color: K.INK, whiteSpace: 'nowrap'}}>{l}</div>)}
      </div>
    );
  };
  return <StageFx.Provider value={{back: <Back />, fg: o.fg}}><Sc s={s} /></StageFx.Provider>;
};
export const glassWord = (Sc: S, big: string, small: string, w: string, dx = 210, z = 0.84): S => ({s}) => {
  const f0 = useCurrentFrame();
  const m = ease(f0, beat(s, w, 0, 0.6) - 8, beat(s, w, 0, 0.6) + 8);
  const fg: React.CSSProperties = {transform: `translateX(${dx * m}px) scale(${lerp(1, z, m)})`, transformOrigin: '540px 700px'};
  const Back: React.FC = () => {
    const f = useCurrentFrame();
    const k = settle(f, beat(s, w, 0, 0.6));
    const glass: React.CSSProperties = {fontFamily: 'Be Vietnam Pro, sans-serif', fontWeight: 800, letterSpacing: -20, lineHeight: 0.9, whiteSpace: 'nowrap',
      color: a(K.INK, 0.05), WebkitTextStroke: `3px ${a(K.INK, 0.32)}`};
    return (
      <div style={{position: 'absolute', left: 30, top: 230, opacity: k, transform: `translateY(${(1 - k) * 40}px)`}}>
        {/* kính: thân trong gần như trong suốt, viền mực mảnh + viền sáng lệch 5 px tạo bề dày (không quầng, không bóng) */}
        <div style={{position: 'relative', fontSize: 560}}>
          <div style={{...glass, position: 'absolute', left: 5, top: 5, color: 'transparent', WebkitTextStroke: '3px #FFFFFF'}}>{big}</div>
          <div style={glass}>{big}</div>
        </div>
        <div style={{...glass, fontSize: 170, letterSpacing: -6, marginTop: 10}}>{small}</div>
      </div>
    );
  };
  return <StageFx.Provider value={{back: <Back />, fg}}><Sc s={s} /></StageFx.Provider>;
};

/* ---------- 8 · Headline Wall: mảnh giấy ghi chú nghiêng dán lên tường, cụm chính tô dạ quang ---------- */
type Note = {x: number; y: number; w: number; rot: number; at: string; nth?: number; lines: React.ReactNode[]; hi?: string; hiAt?: string};
const Paper: React.FC<{n: Note; f: number; s: PScene}> = ({n, f, s}) => {
  const at = beat(s, n.at, n.nth ?? 0, 0.2);
  const k = ease(f, at - 4, at + 10);
  const hk = n.hiAt ? f >= beat(s, n.hiAt, 0, 0.8) : false;
  return (
    <div style={{position: 'absolute', left: n.x, top: n.y, width: n.w, padding: '34px 40px 40px', boxSizing: 'border-box', background: '#FFFFFF',
      border: `2px solid ${a(K.INK, 0.12)}`, borderRadius: 6, opacity: clamp01(k * 2), transform: `rotate(${n.rot}deg) scale(${lerp(1.08, 1, k)})`,
      boxShadow: `0 18px 30px ${a(K.INK, 0.08)}`}}>
      <div style={{position: 'absolute', left: '50%', top: -16, width: 120, height: 34, marginLeft: -60, background: a(K.INK, 0.1), transform: 'rotate(-3deg)'}} />
      {n.lines.map((l, i) => <T key={i} size={i ? 50 : 30} w={i ? 800 : 600} color={i ? K.INK : K.DIM} style={{whiteSpace: 'normal', lineHeight: 1.2, marginTop: i ? 10 : 0}}>{l}</T>)}
      {n.hi ? <div style={{marginTop: 14}}><T size={50} w={800} color={hk ? K.ACC : K.INK} style={{whiteSpace: 'normal'}}>{n.hi}</T></div> : null}
    </div>
  );
};
const wall = (notes: Note[]): S => ({s}) => {
  const f = useCurrentFrame();
  return <Stage s={s}>{notes.map((n, i) => <Paper key={i} n={n} f={f} s={s} />)}</Stage>;
};
export const NhacThe2 = wall([
  {x: 70, y: 200, w: 700, rot: -5, at: 'thẻ', lines: ['Tin nhắn ngân hàng', 'Thẻ tín dụng đến hạn'], hi: 'tháng 1'},
  {x: 320, y: 520, w: 700, rot: 4, at: 'nhắc', lines: ['Tin nhắn ngân hàng', 'Thẻ tín dụng đến hạn'], hi: 'tháng 2'},
  {x: 110, y: 850, w: 700, rot: -2, at: 'tháng', lines: ['Tin nhắn ngân hàng', 'Thẻ tín dụng đến hạn'], hi: 'tháng 3', hiAt: 'tháng'},
]);
export const HaiBay2 = wall([
  {x: 90, y: 260, w: 620, rot: -4, at: 'các', lines: ['Bẫy 1', 'Nợ gốc cứ'], hi: 'nợ hoài', hiAt: 'hoài'},
  {x: 380, y: 700, w: 610, rot: 3, at: 'bẫy', lines: ['Bẫy 2', 'Tưởng hạn mức là tiền của mình']},
]);

/* ---------- 2 · Couch Wall: tường 12 bản sao «tháng» phủ dần — tháng nào qua tháng nấy vẫn nợ 10 tr ---------- */
export const ThangNo2: S = ({s}) => {
  const f = useCurrentFrame();
  const step = Math.max(8, Math.floor((beat(s, 'trả', 0, 0.9) - 6) / 12));
  const cur = Math.min(11, Math.floor(f / step));
  return (
    <Stage s={s}>
      {Array.from({length: 12}, (_, i) => {
        const k = ease(f, i * step, i * step + 10);
        if (k <= 0) return null;
        const col = i % 3, row = Math.floor(i / 3);
        return (
          <div key={i} style={{position: 'absolute', left: 90 + col * 306, top: 170 + row * 262, width: 288, height: 238, boxSizing: 'border-box', padding: '26px 30px',
            borderRadius: 22, background: '#FFFFFF', border: `2px solid ${i === cur ? K.INK : a(K.INK, 0.14)}`, opacity: k, transform: `translateY(${(1 - k) * 24}px)`}}>
            <T size={30} w={600} color={K.DIM}>Tháng {i + 1}</T>
            <T size={56} w={800} color={i === cur ? K.ACC : K.INK} mono style={{marginTop: 18}}>−10 tr</T>
            <T size={26} w={500} color={K.DIM} style={{marginTop: 12}}>chưa trả</T>
          </div>
        );
      })}
    </Stage>
  );
};

/* ---------- 1 · Orbit: lãi từng tháng bay vòng quanh khối nợ, lúc trước lúc sau — cuốn chiếu ---------- */
export const CuonChieu2: S = ({s}) => {
  const f = useCurrentFrame();
  const N = 6, cx = 540, cy = 690, rx = 400, ry = 150;
  const chips = Array.from({length: N}, (_, i) => {
    const born = 6 + i * Math.floor((s.dur - 30) / N);
    const ang = f * 0.05 + (i * Math.PI * 2) / N + Math.PI / 2;
    return {i, born, ang, depth: Math.sin(ang), k: ease(f, born, born + 12)};
  }).filter((c) => c.k > 0);
  const newest = chips.length - 1;
  const chip = (c: typeof chips[number]) => (
    <div key={c.i} style={{position: 'absolute', left: cx + Math.cos(c.ang) * rx - 130, top: cy + c.depth * ry - 40, width: 260, textAlign: 'center',
      opacity: c.k * lerp(0.45, 1, (c.depth + 1) / 2), transform: `scale(${lerp(0.78, 1.08, (c.depth + 1) / 2)})`}}>
      <div style={{display: 'inline-block', padding: '14px 26px', borderRadius: 99, background: '#FFFFFF', border: `2px solid ${K.INK}`}}>
        <T size={36} w={800} color={c.i === newest ? K.ACC : K.INK}>+ lãi T{c.i + 1}</T>
      </div>
    </div>
  );
  return (
    <Stage s={s}>
      <svg width={1080} height={1300} style={{position: 'absolute', left: 0, top: 0}}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={a(K.INK, 0.14)} strokeWidth={3} strokeDasharray="10 14" />
      </svg>
      {chips.filter((c) => c.depth < 0).map(chip)}
      <Floor x={540} y={930} w={420} />
      <Block x={380} y={900} w={320} h={300} color="#B9C4D2" label={<div style={{padding: 30}}><T size={44} w={800}>Nợ 10 tr</T><T size={28} w={600} color={K.DIM} style={{marginTop: 8}}>+ {chips.length} kỳ lãi</T></div>} />
      {chips.filter((c) => c.depth >= 0).map(chip)}
    </Stage>
  );
};

/* ---------- 4 · Frame Break: phần xài lố phá khỏi khung hạn mức 30 tr ---------- */
export const XaiLo2: S = ({s}) => {
  const f = useCurrentFrame();
  const kf = ease(f, 0, 12), ko = ease(f, 10, 30);
  const U = 17.2, X0 = 110, W30 = 30 * U, Y = 560;
  return (
    <Stage s={s}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', opacity: kf}}>
        <Eyebrow>Hạn mức bị hạ còn 30 tr</Eyebrow>
        <T size={110} w={900} mono style={{marginTop: 12}}>{Math.round(20 * ko)} triệu lố</T>
      </div>
      {/* khung = hạn mức mới; phần đã dùng nằm gọn trong khung */}
      <div style={{position: 'absolute', left: X0 - 40, top: Y - 60, width: W30 + 80, height: 380, borderRadius: 30, border: `3px solid ${K.INK}`, boxSizing: 'border-box', opacity: kf, background: '#FFFFFF'}}>
        <div style={{position: 'absolute', left: 36, bottom: 26}}><T size={28} w={600} color={K.DIM}>Khung hạn mức 30 tr</T></div>
      </div>
      <div style={{position: 'absolute', left: X0, top: Y, width: W30, height: 220, borderRadius: 24, background: '#B9C4D2', opacity: kf}} />
      {/* phần lố: mọc từ trong khung, xé qua viền phải rồi tràn ra ngoài (vật duy nhất mang màu nhấn) */}
      <div style={{position: 'absolute', left: X0 + W30 - 24, top: Y, width: 24 + 20 * U * ko, height: 220, borderRadius: 24, background: K.ACC, border: `3px solid ${K.INK}`, boxSizing: 'border-box',
        transform: `translateY(${-28 * ko}px) rotate(${-4 * ko}deg)`, transformOrigin: '0% 50%'}} />
      <div style={{position: 'absolute', left: X0 + W30 + 70, top: Y + 270, opacity: ease(f, 24, 36)}}><T size={34} w={700}>phải trả ngay</T></div>
    </Stage>
  );
};

/* ---------- 7 · Animated Checklist: hai cách, tick theo lời + thanh tiến độ ---------- */
const Tick: React.FC<{p: number}> = ({p}) => (
  <div style={{width: 110, height: 110, flex: '0 0 auto', borderRadius: 26, boxSizing: 'border-box', border: `4px solid ${K.INK}`, background: p > 0 ? K.ACC : '#FFFFFF', position: 'relative'}}>
    <svg width={110} height={110} style={{position: 'absolute', left: -4, top: -4}}>
      <path d="M28,58 L48,78 L84,34" pathLength={1} fill="none" stroke={K.INK} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
    </svg>
  </div>
);
export const HaiCach2: S = ({s}) => {
  const f = useCurrentFrame();
  const b1 = beat(s, 'một', 0, 0.1), b2 = beat(s, 'hai', 0, 0.55);
  const bt = beat(s, 'trả', 0, 0.35);
  const t1 = ease(f, bt - 4, bt + 8), t2 = ease(f, beat(s, 'nữa', 0, 0.92) - 6, beat(s, 'nữa', 0, 0.92) + 6);
  const rows: [number, number, string][] = [[b1, t1, 'Thắt chặt chi tiêu để trả thấu chi'], [b2, t2, 'Đừng xài lố nữa']];
  const done = (t1 >= 1 ? 1 : 0) + (t2 >= 1 ? 1 : 0);
  return (
    <Stage s={s}>
      <div style={{position: 'absolute', left: 90, top: 250, width: 900, height: 900, boxSizing: 'border-box', padding: 54, borderRadius: 34, background: '#FFFFFF',
        border: `2px solid ${a(K.INK, 0.14)}`, opacity: ease(f, 0, 12)}}>
        <Eyebrow>Hai cách giảm dư nợ</Eyebrow>
        {rows.map(([at, p, t], i) => {
          const k = ease(f, at - 3, at + 11);
          return (
            <div key={i} style={{display: 'flex', gap: 36, alignItems: 'center', marginTop: i ? 56 : 64, opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>
              <Tick p={p} />
              <T size={54} w={800} style={{whiteSpace: 'normal', lineHeight: 1.2, opacity: lerp(1, 0.55, p)}}>{t}</T>
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 54, right: 54, bottom: 70}}>
          <div style={{display: 'flex', justifyContent: 'space-between'}}><T size={30} w={600} color={K.DIM}>Tiến độ</T><T size={30} w={700} mono>{done}/2</T></div>
          <div style={{marginTop: 16, height: 26, borderRadius: 13, background: a(K.INK, 0.08), overflow: 'hidden'}}>
            <div style={{width: `${(t1 + t2) * 50}%`, height: '100%', borderRadius: 13, background: K.INK}} />
          </div>
        </div>
      </div>
    </Stage>
  );
};
