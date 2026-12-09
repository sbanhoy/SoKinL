// kin2/kc/chartgrow-h.tsx — Chart Grow v3 (anh Long chọn 07/12) cho qua luật sàn hallmark. Opus tự vẽ.
// Giữ của v3: sân khấu 3D, cột gốc bạc + phần lãi đỏ mọc bậc thang theo lời, đường qua đỉnh cột, số đếm, máy quay xoay.
// Bỏ theo hallmark (PICKS.md §9): chuyển sắc + vệt sáng quét trên mặt cột, quầng/bóng/glow, nền đỏ ấm dần,
// nhãn in hoa giãn chữ, chữ mặc màu đỏ, chấm giữa, số nảy lần hai, máy lắc sin.
// Miễn trừ có ghi: cột vẫn là khối 3D (đúng hiệu ứng Chart Grow anh chọn) nhưng mỗi mặt một màu phẳng, không bóng.
// Điểm nhấn: lãi năm 1–2 đỏ trầm, chỉ năm 3 đỏ tươi. v2 «thêm lửa» (anh 07/12): lúc nói «8» máy đẩy sát cột năm 3
// (bỏ: máy đẩy sát làm nhãn đè chú giải, cắt «Hôm nay»; chỉ dời nhẹ sang trái) và một vũng ánh đỏ hắt lên sàn + nền sau cột — ánh sáng của MÔI TRƯỜNG, không đặt trên vạch dữ liệu, không lên chữ; bật một lần rồi đứng.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp01, FONT_F, IN_OUT, lerp, sp, tw} from '../../kitlg/theme';
import {PScene} from '../common';
import {a, beat, K} from './prims';

const RATE = 0.2 / 12;
const GOC = 10;
const lai = (months: number) => GOC * (Math.pow(1 + RATE, months) - 1);

const FLOOR_Y = 1140;
const PX = 36;
const BW = 150, BD = 150;
const CXS = [195, 425, 655, 885];
const NHAN = ['Hôm nay', 'Năm 1', 'Năm 2', 'Năm 3'];

// mỗi mặt một màu phẳng: trước / cạnh / nóc
const SILVER = {front: '#C7D0DC', side: '#9AA7B8', top: '#E4E9F0'}; // v6 nền sáng: nợ gốc xám mực nhạt
const RED = {front: '#D3F402', side: '#A6C000', top: '#E6FF6B'}; // v6: nhấn xanh non (bộ 43) chỉ ở năm 3
const RED_MUTE = {front: '#5E7088', side: '#46566C', top: '#7D8DA2'}; // v6: lãi năm 1–2 mực trầm, không mặc màu nhấn
type Tone = typeof SILVER;

const fmt = (v: number) => v.toFixed(1).replace('.', ',');

const Box: React.FC<{cx: number; bottom: number; h: number; tone: Tone; ghost?: number}> = ({cx, bottom, h, tone, ghost}) => {
  if (h <= 0.5) return null;
  const cy = bottom - h / 2;
  const face = (w: number, hh: number, t: string, bg: string, extra?: React.CSSProperties): React.CSSProperties => ({
    position: 'absolute', left: cx - w / 2, top: cy - hh / 2, width: w, height: hh, transform: t, background: bg,
    backfaceVisibility: 'hidden', ...extra,
  });
  if (ghost !== undefined) {
    if (ghost <= 0.01) return null;
    const line = `2px dashed ${a(K.INK, 0.26 * ghost)}`;
    return (
      <>
        <div style={face(BW, h, `translateZ(${BD / 2}px)`, 'transparent', {border: line, boxSizing: 'border-box'})} />
        <div style={face(BW, BD, `rotateX(90deg) translateZ(${h / 2}px)`, 'transparent', {border: line, boxSizing: 'border-box'})} />
      </>
    );
  }
  return (
    <>
      <div style={face(BW, h, `translateZ(${BD / 2}px)`, tone.front)} />
      <div style={face(BD, h, `rotateY(90deg) translateZ(${BW / 2}px)`, tone.side)} />
      <div style={face(BD, h, `rotateY(-90deg) translateZ(${BW / 2}px)`, tone.side)} />
      <div style={face(BW, BD, `rotateX(90deg) translateZ(${h / 2}px)`, tone.top)} />
    </>
  );
};

const Label: React.FC<{x: number; y: number; children: React.ReactNode; k: number; size?: number; color?: string; weight?: number}> = (
  {x, y, children, k, size = 34, color = K.INK, weight = 700}) => (
  <div style={{position: 'absolute', left: x - 200, top: y - size * 0.6, width: 400, textAlign: 'center',
    transform: `translateZ(${BD / 2 + 2}px) translateY(${(1 - k) * 14}px)`, opacity: clamp01(k),
    fontFamily: FONT_F, fontSize: size, fontWeight: weight, color, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>{children}</div>
);

export const LaiKepChartGrowH: React.FC<{s: PScene}> = ({s}) => {
  const f = useCurrentFrame();
  const D = Math.max(1, s.dur);
  const b10 = beat(s, '10', 0, 0.12);
  const b20 = beat(s, '20', 0, 0.43);
  const b3 = beat(s, '3', 0, 0.6);
  const b8 = beat(s, '8', 0, 0.85);

  // máy quay: MỘT lượt xoay + đẩy, từ đầu cảnh tới «8» rồi đứng yên (settle một lần, không lắc)
  const cam = tw(f, 0, b8 + 10, IN_OUT);
  const fire = tw(f, b8 - 6, b8 + 14, IN_OUT); // lửa năm 3: một lần, nối liền đuôi máy quay
  const rotY = lerp(-38, -12, cam);
  const rotX = lerp(26, 14, cam);
  const zoom = lerp(0.9, 1.04, cam);
  const panX = lerp(30, -30, cam) - 30 * fire;

  const gocK0 = sp(f, b10 - 4, 15, 120);
  const gocKy = [1, 2, 3].map((i) => sp(f, b10 + 10 + i * 7, 16, 140));
  const p = tw(f, b3, b8, IN_OUT);
  const lp = lai(36 * p);
  const redH = [0, 1, 2, 3].map((i) => (i === 0 || p * 3 < i - 1 ? 0 : lai(12 * Math.min(3 * p, i)) * PX));
  const chipK = sp(f, b20 - 2, 13, 170);

  const pts = [0, 1, 2, 3].map((i) => {
    const goc = GOC * PX * (i === 0 ? gocK0 : gocKy[i - 1]);
    return {x: CXS[i], y: FLOOR_Y - goc - redH[i]};
  });
  const seg = Math.min(2.999, p * 3);
  const si = Math.floor(seg);
  const tip = {x: lerp(pts[si].x, pts[si + 1].x, IN_OUT(seg - si)), y: FLOOR_Y - GOC * PX - lp * PX};
  const drawn = [...pts.slice(0, si + 1), tip];
  const lineOn = f >= b3;

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: K.BG0, fontFamily: FONT_F}}>
      {/* lửa năm 3: ánh đỏ của môi trường phía sau cột, bật một lần lúc «8» */}
      <div style={{position: 'absolute', inset: 0, opacity: fire,
        background: `radial-gradient(40% 30% at 78% 42%, ${a(K.RED, 0.5)} 0%, rgba(0,0,0,0) 100%)`}} />
      {/* ===== giàn chữ phía trên: có từ khung 0, số để trống rồi điền ===== */}
      <div style={{position: 'absolute', left: 90, top: 170, right: 90}}>
        <div style={{fontSize: 34, fontWeight: 600, color: K.DIM}}>Tiền lãi phải trả</div>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 22, marginTop: 4}}>
          <div style={{fontSize: 150, fontWeight: 800, lineHeight: 1.04, fontVariantNumeric: 'tabular-nums', letterSpacing: -3,
            color: p > 0 ? K.INK : a(K.INK, 0.28)}}>
            {p > 0 ? `+${fmt(lp)}` : '0'}
          </div>
          <div style={{fontSize: 56, fontWeight: 700, color: p > 0 ? K.INK : a(K.INK, 0.28)}}>triệu</div>
        </div>
        {/* chú giải: ô màu là khoá, chữ giữ màu mực */}
        <div style={{display: 'flex', gap: 34, marginTop: 18, alignItems: 'center', fontSize: 30, fontWeight: 600, color: K.INK}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, opacity: clamp01(gocK0 * 1.4)}}>
            <div style={{width: 22, height: 22, background: SILVER.front}} />Nợ gốc 10 triệu
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, height: 50, padding: '0 20px', boxSizing: 'border-box',
            border: `2px ${chipK > 0.05 ? 'solid' : 'dashed'} ${chipK > 0.05 ? a(K.INK, 0.35) : K.FAINT}`}}>
            <div style={{width: 22, height: 22, background: RED.front, opacity: clamp01(chipK)}} />
            <div style={{opacity: clamp01(chipK)}}>Lãi 20 % mỗi năm</div>
          </div>
        </div>
      </div>

      {/* ===== sân khấu 3D ===== */}
      <div style={{position: 'absolute', inset: 0, perspective: 1700, perspectiveOrigin: '50% 30%'}}>
        <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transformOrigin: `540px ${FLOOR_Y - 200}px`,
          transform: `translateX(${panX}px) translateY(40px) scale(${zoom}) rotateX(${rotX}deg) rotateY(${rotY}deg)`}}>
          {/* lửa năm 3: vũng ánh đỏ hắt trên sàn dưới chân cột */}
          <div style={{position: 'absolute', left: CXS[3] - 320, top: FLOOR_Y - 320, width: 640, height: 640, transform: 'rotateX(90deg)',
            opacity: fire, background: `radial-gradient(50% 50% at 50% 50%, ${a(K.RED, 0.85)} 0%, rgba(0,0,0,0) 70%)`}} />
          {/* sàn: lưới liền mảnh */}
          <div style={{position: 'absolute', left: -300, top: FLOOR_Y - 700, width: 1680, height: 1400, transformOrigin: 'center',
            transform: 'rotateX(90deg)',
            background: `repeating-linear-gradient(0deg, ${a(K.INK, 0.08)} 0 2px, transparent 2px 100px),
              repeating-linear-gradient(90deg, ${a(K.INK, 0.08)} 0 2px, transparent 2px 100px)`,
            WebkitMaskImage: 'radial-gradient(50% 50% at 50% 50%, #000 40%, transparent 80%)',
            maskImage: 'radial-gradient(50% 50% at 50% 50%, #000 40%, transparent 80%)'}} />

          {CXS.map((cx, i) => {
            const gk = i === 0 ? gocK0 : gocKy[i - 1];
            const gocH = GOC * PX * gk;
            return (
              <React.Fragment key={i}>
                <Box cx={cx} bottom={FLOOR_Y} h={GOC * PX} tone={SILVER} ghost={1 - clamp01(gk)} />
                <Box cx={cx} bottom={FLOOR_Y} h={gocH} tone={SILVER} />
                <Box cx={cx} bottom={FLOOR_Y - gocH} h={redH[i]} tone={i === 3 ? RED : RED_MUTE} />
              </React.Fragment>
            );
          })}

          {/* đường qua đỉnh cột: nét mực mảnh, đầu chấm đặc, không glow */}
          {lineOn && (
            <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, transform: `translateZ(${BD / 2 + 4}px)`, overflow: 'visible'}}>
              <polyline points={drawn.map((q) => `${q.x},${q.y - 4}`).join(' ')} fill="none" stroke={K.INK} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
              <circle cx={tip.x} cy={tip.y - 4} r={9} fill={K.INK} />
            </svg>
          )}

          {CXS.map((cx, i) => {
            const gk = i === 0 ? gocK0 : gocKy[i - 1];
            const top = FLOOR_Y - GOC * PX * gk - redH[i];
            const shown = i === 0 ? 0 : (redH[i] > 4 ? redH[i] / PX : 0);
            return (
              <React.Fragment key={`l${i}`}>
                <Label x={cx} y={FLOOR_Y + 44} k={1} size={30} weight={600} color={i === 3 ? K.INK : K.DIM}>{NHAN[i]}</Label>
                {i === 0
                  ? <Label x={cx} y={top - 40} k={gocK0} size={36}>10 tr</Label>
                  : <Label x={cx} y={top - 44} k={clamp01(shown * 2)} size={i === 3 ? 50 : 32} weight={i === 3 ? 800 : 600}
                      color={i === 3 ? K.INK : K.DIM}>+{fmt(shown)}{i === 3 ? ' tr' : ''}</Label>}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};
