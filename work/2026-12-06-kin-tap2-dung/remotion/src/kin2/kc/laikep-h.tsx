// kin2/kc/laikep-h.tsx — LaiKep làm lại theo quy trình hallmark (07/12/2026, Opus). Quyết định: work/p4/broll-mau/laikep-hallmark/PICKS.md
// Hướng A + chốt của B: một đường lãi 36 tháng mọc theo lời (Chart Grow), chốt bằng hai ngoặc «10 triệu vay ↔ 8,1 triệu lãi» đúng tỉ lệ.
// Luật sàn: trục từ 0, 3 lưới liền 1 px, không 3D/bóng/chuyển sắc, chữ không mặc màu dữ liệu, mỗi vật 1 lần settle, không quầng, không máy quay trôi.
import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {FONT_F} from '../../kitlg/theme';
import {PScene} from '../common';
import {a, beat, K} from './prims';

const RATE = 0.2 / 12;
const GOC = 10;
const lai = (m: number) => GOC * (Math.pow(1 + RATE, m) - 1);
const LAI36 = lai(36);

// vùng vẽ
const X0 = 160, X1 = 800, Y0 = 1160, PXV = 30; // 0 triệu ở y 1160, 20 triệu ở y 560
const xm = (m: number) => X0 + ((X1 - X0) * m) / 36;
const yv = (v: number) => Y0 - v * PXV;

const OUT = Easing.bezier(0.16, 1, 0.3, 1);
/** một lần settle: 0→1 trong `len` khung, ease-out, không nảy */
const settle = (f: number, at: number, len = 15) =>
  interpolate(f, [at, at + len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: OUT});
const clamp = (v: number) => Math.max(0, Math.min(1, v / 6));
const fmt = (v: number) => v.toFixed(1).replace('.', ',');

const INK = K.INK, MUTED = 'rgba(223,229,235,0.56)', RULE = 'rgba(223,229,235,0.14)', RED = K.RED;

const txt = (size: number, color: string, weight = 500): React.CSSProperties => ({
  fontFamily: FONT_F, fontSize: size, fontWeight: weight, color, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', lineHeight: 1.1,
});

export const LaiKepH: React.FC<{s: PScene}> = ({s}) => {
  const f = useCurrentFrame();
  const b10 = beat(s, '10', 0, 0.12);
  const b20 = beat(s, '20', 0, 0.43);
  const b3 = beat(s, '3', 0, 0.6);
  const b8 = beat(s, '8', 0, 0.85);

  const enter = settle(f, 0, 14); // cả giàn: 1 lần hiện + nhích 8 px
  const goc = settle(f, b10 - 3, 16); // dải nợ gốc dâng lên
  const kLai = settle(f, b20 - 2, 14); // chữ «lãi 20 % một năm»
  // đường lãi chạy theo lời: tiến trình tuyến tính từ «3 năm» tới «8»
  const p = interpolate(f, [b3, b8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const mNow = 36 * p;
  const lNow = lai(mNow);
  const k1 = settle(f, b8 + 2, 15); // ngoặc «vay»
  const k2 = settle(f, b8 + 5, 15); // ngoặc «lãi» (lệch 100 ms)

  // đường cong lãi: 0..mNow
  const N = Math.max(1, Math.ceil(mNow * 2));
  const pts = Array.from({length: N + 1}, (_, i) => {
    const m = (mNow * i) / N;
    return [xm(m), yv(GOC + lai(m))] as const;
  });
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const SPLIT = 24; // năm 3 = đoạn bứt lên → chỉ đoạn này mặc màu nhấn (như ô 10 ảnh mẫu)
  const toStr = (q: ReadonlyArray<readonly [number, number]>) => q.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const pre = pts.filter((_, i) => (mNow * i) / N <= SPLIT);
  const post = mNow > SPLIT ? [[xm(SPLIT), yv(GOC + lai(SPLIT))] as const, ...pts.filter((_, i) => (mNow * i) / N > SPLIT)] : [];
  // phối cảnh: mặt biểu đồ nghiêng; một lần chuyển máy đi theo ý (từ «3 năm» tới «8»), không trôi
  const cam = interpolate(f, [b3, b8 + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const rx = 16 - 4 * cam, ry = -14 + 8 * cam;
  const area = p > 0 ? `${xm(0)},${yv(GOC)} ${line} ${xm(mNow).toFixed(1)},${yv(GOC)}` : '';
  const tip = pts[pts.length - 1];

  const gocTop = yv(GOC * goc);
  const BX = 846; // cột ngoặc

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: K.BG0}}>
      <div style={{position: 'absolute', inset: 0, opacity: enter, transform: `translateY(${(1 - enter) * 8}px)`}}>
        {/* ---- chữ: giàn có sẵn, số điền theo lời ---- */}
        <div style={{position: 'absolute', left: 90, top: 196}}>
          <div style={txt(36, MUTED)}>Tiền lãi sau 3 năm</div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 20, marginTop: 10}}>
            <div style={{...txt(176, p > 0 ? INK : a(INK, 0.22), 700), letterSpacing: -4}}>{p > 0 ? fmt(lNow) : '0'}</div>
            <div style={txt(60, p > 0 ? INK : a(INK, 0.22), 600)}>triệu</div>
          </div>
          <div style={{...txt(34, INK, 500), marginTop: 14}}>
            <span style={{opacity: goc}}>Vay 10 triệu</span>
            <span style={{opacity: kLai, display: 'inline-block', transform: `translateY(${(1 - kLai) * 8}px)`}}>, lãi 20 % một năm</span>
          </div>
        </div>

        {/* ---- biểu đồ ---- */}
        <div style={{position: 'absolute', inset: 0, perspective: 1500, perspectiveOrigin: '50% 45%'}}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: '480px 880px', transform: `rotateX(${rx}deg) rotateY(${ry}deg)`}}>
        <svg width={1080} height={1290} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <defs><filter id="lh-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" /></filter></defs>
          {/* lưới dọc mờ theo năm: để mặt phẳng đọc ra phối cảnh */}
          {[12, 24, 36].map((m) => <line key={`v${m}`} x1={xm(m)} x2={xm(m)} y1={yv(20)} y2={Y0} stroke={RULE} strokeWidth={1} />)}
          {/* lưới: 0, 10, 20 triệu — liền, 1 px */}
          {[0, 10, 20].map((v) => (
            <g key={v}>
              <line x1={X0} x2={X1} y1={yv(v)} y2={yv(v)} stroke={RULE} strokeWidth={v === 0 ? 2 : 1} />
              <text x={v === 20 ? X0 : X0 - 22} y={v === 20 ? yv(v) - 16 : yv(v) + 9} textAnchor={v === 20 ? 'start' : 'end'} style={txt(26, MUTED)} fill={MUTED}>{v === 20 ? '20 triệu' : v}</text>
            </g>
          ))}
          {/* mốc năm trên trục */}
          {[0, 12, 24, 36].map((m, i) => (
            <g key={m}>
              <line x1={xm(m)} x2={xm(m)} y1={Y0} y2={Y0 + 10} stroke={a(INK, 0.4)} strokeWidth={2} />
              <text x={xm(m)} y={Y0 + 50} textAnchor={i === 0 ? 'start' : i === 3 ? 'end' : 'middle'} style={txt(28, i === 3 ? INK : MUTED, i === 3 ? 600 : 500)}
                fill={i === 3 ? INK : MUTED} dx={i === 0 ? -6 : i === 3 ? 6 : 0}>{['Hôm nay', 'Năm 1', 'Năm 2', 'Năm 3'][i]}</text>
            </g>
          ))}

          {/* nợ gốc: dải bạc phẳng dâng lên khi nói «10 triệu» */}
          <rect x={X0} y={gocTop} width={X1 - X0} height={Y0 - gocTop} fill={a(INK, 0.035)} />
          <line x1={X0} x2={X1} y1={gocTop} y2={gocTop} stroke={a(INK, 0.85 * goc)} strokeWidth={3} />

          {/* lãi: vùng đỏ phẳng + một nét đỏ — chuỗi duy nhất được lên tiếng */}
          {p > 0 && (
            <>
              <polygon points={area} fill={a(RED, 0.1 + 0.08 * clamp(mNow - SPLIT))} />
              <polyline points={toStr(pre)} fill="none" stroke={a(INK, 0.9)} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
              {post.length > 1 && <>
                <polyline points={toStr(post)} fill="none" stroke={RED} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" filter="url(#lh-glow)" opacity={0.75} />
                <polyline points={toStr(post)} fill="none" stroke="#FF5A6C" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
              </>}
              <circle cx={tip[0]} cy={tip[1]} r={9} fill={INK} />
            </>
          )}
          {/* điểm đầu có chú thích */}
          <circle cx={xm(0)} cy={yv(GOC)} r={8} fill={INK} opacity={goc} />

          {/* chốt: hai ngoặc đúng tỉ lệ — vay 10 ↔ lãi 8,1 */}
          <g opacity={k1} transform={`translate(${(1 - k1) * -10} 0)`}>
            <line x1={BX} x2={BX} y1={yv(0)} y2={yv(GOC)} stroke={a(INK, 0.85)} strokeWidth={3} />
            <line x1={BX - 10} x2={BX} y1={yv(0)} y2={yv(0)} stroke={a(INK, 0.85)} strokeWidth={3} />
            <line x1={BX - 10} x2={BX} y1={yv(GOC)} y2={yv(GOC)} stroke={a(INK, 0.85)} strokeWidth={3} />
            <text x={BX + 20} y={yv(GOC / 2) - 4} style={txt(34, INK, 700)} fill={INK}>10 triệu</text>
            <text x={BX + 20} y={yv(GOC / 2) + 36} style={txt(28, MUTED)} fill={MUTED}>đã vay</text>
          </g>
          <g opacity={k2} transform={`translate(${(1 - k2) * -10} 0)`}>
            <line x1={BX} x2={BX} y1={yv(GOC) - 8} y2={yv(GOC + LAI36)} stroke={RED} strokeWidth={5} />
            <line x1={BX - 10} x2={BX} y1={yv(GOC + LAI36)} y2={yv(GOC + LAI36)} stroke={RED} strokeWidth={5} />
            <text x={BX + 20} y={yv(GOC + LAI36 / 2) - 4} style={txt(34, INK, 700)} fill={INK}>{fmt(LAI36)} triệu</text>
            <text x={BX + 20} y={yv(GOC + LAI36 / 2) + 36} style={txt(28, MUTED)} fill={MUTED}>tiền lãi</text>
          </g>
        </svg>
        </div>
        </div>
      </div>
    </div>
  );
};
