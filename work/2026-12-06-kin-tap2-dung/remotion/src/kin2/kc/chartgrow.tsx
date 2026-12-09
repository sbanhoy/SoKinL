// kin2/kc/chartgrow.tsx — B-roll mẫu hiệu ứng «Chart Grow» (1/17 trong danh sách anh Long gửi 07/12/2026), Claude Opus tự vẽ.
// Cảnh n=26 LaiKep: «10 triệu mà 20 phần trăm thì 3 năm sau là bạn đã mất đi khoảng 8 triệu tiền lãi».
// Khác bản v5 (thẻ phẳng + số đếm): biểu đồ cột 3D thật (khối có mặt trước / cạnh / nóc), máy quay xoay quanh trục,
// cột lãi mọc lên theo lời, đường đỏ chạy qua đỉnh cột, số đếm khớp đầu đường, sàn bóng có quầng sáng.
// Luật 14b: giàn (tiêu đề + ô trống «0 đ» + 4 chỗ cột mờ) có ngay từ khung 0; mốc lời chỉ điền vào.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp01, FONT_F, IN_OUT, lerp, sp, tw} from '../../kitlg/theme';
import {PScene} from '../common';
import {a, beat, K} from './prims';

const RATE = 0.2 / 12; // lãi 20 %/năm, cộng dồn hằng tháng (giống bản v5)
const GOC = 10; // triệu
const lai = (months: number) => GOC * (Math.pow(1 + RATE, months) - 1);

const FLOOR_Y = 1140; // mặt sàn (toạ độ khung 1080×1920, vùng vẽ y 120–1290)
const PX = 36; // px / triệu → 10 tr = 360 px, 18,1 tr = 653 px
const BW = 150, BD = 150; // bề ngang, bề sâu khối
const CXS = [195, 425, 655, 885];
const NHAN = ['Hôm nay', 'Năm 1', 'Năm 2', 'Năm 3'];

const SILVER = {front: '#C9D1DA', side: '#8E97A3', top: '#EEF2F6'};
const RED = {front: '#EF233C', side: '#A8162B', top: '#FF5A6C'};
type Tone = typeof SILVER;

const fmt = (v: number) => v.toFixed(1).replace('.', ',');

/** Một khối hộp 3D đứng trên sàn: đáy ở y=bottom, cao h. Mặt trước có vệt sáng quét qua (sweep 0..1). */
const Box: React.FC<{cx: number; bottom: number; h: number; tone: Tone; sweep: number; glow?: number; ghost?: number}> = (
  {cx, bottom, h, tone, sweep, glow = 0, ghost}) => {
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
        <div style={face(BW, h, `translateZ(${BD / 2}px)`, a(K.INK, 0.03), {border: line, boxSizing: 'border-box', borderRadius: 4})} />
        <div style={face(BW, BD, `rotateX(90deg) translateZ(${h / 2}px)`, 'transparent', {border: line, boxSizing: 'border-box'})} />
      </>
    );
  }
  const sx = lerp(-60, 160, sweep);
  return (
    <>
      <div style={face(BW, h, `translateZ(${BD / 2}px)`,
        `linear-gradient(180deg, ${tone.front} 0%, ${tone.side} 140%)`,
        {boxShadow: glow ? `0 0 ${60 * glow}px ${a(RED.front, 0.55 * glow)}` : undefined})}>
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
          <div style={{position: 'absolute', top: 0, bottom: 0, left: `${sx}%`, width: '38%',
            background: 'linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.38) 50%, rgba(255,255,255,0) 100%)'}} />
        </div>
      </div>
      <div style={face(BD, h, `rotateY(90deg) translateZ(${BW / 2}px)`, `linear-gradient(180deg, ${tone.side} 0%, ${a('#0B0C10', 0.9)} 160%)`)} />
      <div style={face(BD, h, `rotateY(-90deg) translateZ(${BW / 2}px)`, tone.side)} />
      <div style={face(BW, BD, `rotateX(90deg) translateZ(${h / 2}px)`, tone.top)} />
    </>
  );
};

/** Chữ đứng trên mặt phẳng trước của cột (z = BD/2), luôn quay mặt về máy quay theo trục cột. */
const Label: React.FC<{x: number; y: number; children: React.ReactNode; k: number; size?: number; color?: string; weight?: number}> = (
  {x, y, children, k, size = 34, color = K.INK, weight = 700}) => (
  <div style={{position: 'absolute', left: x - 200, top: y - size * 0.6, width: 400, textAlign: 'center',
    transform: `translateZ(${BD / 2 + 2}px) translateY(${(1 - k) * 18}px)`, opacity: clamp01(k),
    fontFamily: FONT_F, fontSize: size, fontWeight: weight, color, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
    textShadow: '0 4px 18px rgba(0,0,0,0.6)'}}>{children}</div>
);

export const LaiKepChartGrow: React.FC<{s: PScene}> = ({s}) => {
  const f = useCurrentFrame();
  const D = Math.max(1, s.dur);
  // mốc lời (khung tính từ đầu cảnh); không thấy thì dùng tỉ lệ dự phòng
  const b10 = beat(s, '10', 0, 0.12);
  const b20 = beat(s, '20', 0, 0.43);
  const b3 = beat(s, '3', 0, 0.6);
  const b8 = beat(s, '8', 0, 0.85);

  // ---- máy quay: luôn chuyển động (không đứng hình), xoay quanh trục đứng + cúi nhìn + đẩy vào cột Năm 3 ----
  const kAll = tw(f, 0, D, IN_OUT);
  const rotY = lerp(-38, -10, kAll) + Math.sin(f / 37) * 0.8;
  const rotX = lerp(26, 13, kAll);
  const zoom = lerp(0.9, 1.0, kAll) + 0.05 * tw(f, b8, D, IN_OUT);
  const panX = lerp(30, -40, tw(f, b3, D, IN_OUT));

  // ---- mọc cột ----
  const gocK0 = sp(f, b10 - 4, 15, 120);
  const gocKy = [1, 2, 3].map((i) => sp(f, b10 + 10 + i * 7, 16, 140));
  const p = tw(f, b3, b8, IN_OUT); // 0..1 = 0..36 tháng
  const lp = lai(36 * p);
  const redH = [0, 1, 2, 3].map((i) => {
    if (i === 0) return 0;
    if (p * 3 < i - 1) return 0;
    // cột năm i «chép» mức cột trước rồi mọc tiếp → bậc thang liền, đỉnh cột luôn khớp đầu đường
    return lai(12 * Math.min(3 * p, i)) * PX;
  });
  const chipK = sp(f, b20 - 2, 13, 170);
  const punch = sp(f, b8, 9, 220);
  const bump = f >= b8 ? Math.sin(clamp01((f - b8) / 14) * Math.PI) * 0.1 : 0;
  const tint = 0.06 + 0.12 * chipK + 0.18 * punch;

  // ---- đường đỏ qua đỉnh cột (mặt phẳng trước) ----
  const pts = [0, 1, 2, 3].map((i) => {
    const goc = GOC * PX * (i === 0 ? gocK0 : gocKy[i - 1]);
    return {x: CXS[i], y: FLOOR_Y - goc - redH[i]};
  });
  // đầu đường chạy theo p: từ cột 0 tới cột 3
  const seg = Math.min(2.999, p * 3);
  const si = Math.floor(seg);
  const tip = {x: lerp(pts[si].x, pts[si + 1].x, IN_OUT(seg - si)), y: FLOOR_Y - GOC * PX - lp * PX};
  const drawn = [...pts.slice(0, si + 1), tip];
  const lineOn = f >= b3;

  // vệt sáng quét qua mặt cột — 2 lượt: lúc gốc mọc và lúc chốt 8 triệu
  const sweepA = tw(f, b10 + 6, b10 + 36);
  const sweepB = Math.max(tw(f, b20, b20 + 28) * (f < b8 ? 1 : 0), tw(f, b8 + 2, b8 + 30));

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: K.BG0, fontFamily: FONT_F}}>
      {/* nền: đèn rọi bạc + quầng đỏ ấm dần theo câu chuyện */}
      <div style={{position: 'absolute', inset: 0,
        background: `radial-gradient(60% 40% at 58% 52%, ${a(K.RED, tint)} 0%, rgba(0,0,0,0) 70%), radial-gradient(110% 60% at 50% 30%, ${K.BG1} 0%, ${K.BG0} 72%)`}} />

      {/* ===== giàn chữ phía trên: có ngay từ khung 0, số để trống rồi điền ===== */}
      <div style={{position: 'absolute', left: 90, top: 170, right: 90}}>
        <div style={{fontSize: 30, fontWeight: 700, letterSpacing: 6, color: K.DIM, textTransform: 'uppercase'}}>Tiền lãi phải trả</div>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 22, marginTop: 6,
          transform: `scale(${1 + bump})`, transformOrigin: 'left center'}}>
          <div style={{fontSize: 150, fontWeight: 800, lineHeight: 1.04, fontVariantNumeric: 'tabular-nums', letterSpacing: -3,
            color: p > 0 ? K.RED : a(K.INK, 0.28), textShadow: p > 0 ? `0 0 ${30 + 50 * punch}px ${a(K.RED, 0.35 + 0.25 * punch)}` : 'none'}}>
            {p > 0 ? `+${fmt(lp)}` : '0'}
          </div>
          <div style={{fontSize: 56, fontWeight: 700, color: p > 0 ? K.RED : a(K.INK, 0.28)}}>triệu</div>
        </div>
        <div style={{display: 'flex', gap: 14, marginTop: 18, alignItems: 'center'}}>
          <div style={{fontSize: 30, fontWeight: 600, color: K.INK, opacity: clamp01(gocK0 * 1.4)}}>Nợ gốc 10 triệu</div>
          <div style={{width: 8, height: 8, borderRadius: 4, background: K.FAINT}} />
          {/* chip lãi suất: ô trống viền đứt trước, điền khi nói «20 phần trăm» */}
          <div style={{position: 'relative', height: 50, minWidth: 236, borderRadius: 25, boxSizing: 'border-box',
            border: `2px ${chipK > 0.05 ? 'solid' : 'dashed'} ${chipK > 0.05 ? a(K.RED, 0.9) : K.FAINT}`,
            background: a(K.RED, 0.16 * chipK), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{fontSize: 28, fontWeight: 700, color: K.RED, opacity: clamp01(chipK), transform: `scale(${lerp(0.7, 1, chipK)})`}}>lãi 20 %/năm</div>
          </div>
        </div>
      </div>

      {/* ===== sân khấu 3D ===== */}
      <div style={{position: 'absolute', inset: 0, perspective: 1700, perspectiveOrigin: '50% 30%'}}>
        <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transformOrigin: `540px ${FLOOR_Y - 200}px`,
          transform: `translateX(${panX}px) translateY(40px) scale(${zoom}) rotateX(${rotX}deg) rotateY(${rotY}deg)`}}>
          {/* sàn: lưới mờ + quầng đỏ dưới chân cột */}
          <div style={{position: 'absolute', left: -300, top: FLOOR_Y - 700, width: 1680, height: 1400, transformOrigin: 'center',
            transform: 'rotateX(90deg)',
            background: `radial-gradient(28% 22% at ${(CXS[3] + 300) / 16.8}% 50%, ${a(K.RED, 0.28 * clamp01(redH[3] / 200))} 0%, rgba(0,0,0,0) 100%),
              repeating-linear-gradient(0deg, ${a(K.INK, 0.07)} 0 2px, transparent 2px 100px),
              repeating-linear-gradient(90deg, ${a(K.INK, 0.07)} 0 2px, transparent 2px 100px)`,
            WebkitMaskImage: 'radial-gradient(50% 50% at 50% 50%, #000 30%, transparent 75%)',
            maskImage: 'radial-gradient(50% 50% at 50% 50%, #000 30%, transparent 75%)'}} />

          {CXS.map((cx, i) => (
            <div key={`sh${i}`} style={{position: 'absolute', left: cx - 130, top: FLOOR_Y - 130, width: 260, height: 260,
              transform: 'rotateX(90deg)', background: 'radial-gradient(50% 50% at 50% 50%, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 70%)'}} />
          ))}
          {CXS.map((cx, i) => {
            const gk = i === 0 ? gocK0 : gocKy[i - 1];
            const gocH = GOC * PX * gk;
            return (
              <React.Fragment key={i}>
                {/* giàn: ô cột viền đứt cao 10 tr, mờ dần khi cột thật mọc */}
                <Box cx={cx} bottom={FLOOR_Y} h={GOC * PX} tone={SILVER} sweep={0} ghost={1 - clamp01(gk)} />
                <Box cx={cx} bottom={FLOOR_Y} h={gocH} tone={SILVER} sweep={i === 0 ? sweepA : sweepB} />
                <Box cx={cx} bottom={FLOOR_Y - gocH} h={redH[i]} tone={RED} sweep={sweepB} glow={i === 3 ? punch : 0} />
              </React.Fragment>
            );
          })}

          {/* đường đỏ + đầu sáng, cùng mặt phẳng trước cột */}
          {lineOn && (
            <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, transform: `translateZ(${BD / 2 + 4}px)`, overflow: 'visible'}}>
              <defs>
                <filter id="cg-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7" /></filter>
              </defs>
              <polyline points={drawn.map((q) => `${q.x},${q.y - 6}`).join(' ')} fill="none" stroke={K.RED} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" filter="url(#cg-glow)" opacity={0.7} />
              <polyline points={drawn.map((q) => `${q.x},${q.y - 6}`).join(' ')} fill="none" stroke="#FFE3E6" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
              <circle cx={tip.x} cy={tip.y - 6} r={22 + 10 * punch} fill={K.RED} opacity={0.45} filter="url(#cg-glow)" />
              <circle cx={tip.x} cy={tip.y - 6} r={10} fill="#FFFFFF" />
            </svg>
          )}

          {/* nhãn: tên cột dưới chân, số trên đỉnh */}
          {CXS.map((cx, i) => {
            const gk = i === 0 ? gocK0 : gocKy[i - 1];
            const top = FLOOR_Y - GOC * PX * gk - redH[i];
            const shown = i === 0 ? 0 : (redH[i] > 4 ? redH[i] / PX : 0);
            return (
              <React.Fragment key={`l${i}`}>
                <Label x={cx} y={FLOOR_Y + 44} k={1} size={30} weight={600} color={i === 3 ? K.INK : K.DIM}>{NHAN[i]}</Label>
                {i === 0
                  ? <Label x={cx} y={top - 40} k={gocK0} size={36}>10 tr</Label>
                  : <Label x={cx} y={top - 70} k={clamp01(shown * 2)} size={i === 3 ? 44 : 34} color={K.RED} weight={800}>+{fmt(shown)}</Label>}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};
