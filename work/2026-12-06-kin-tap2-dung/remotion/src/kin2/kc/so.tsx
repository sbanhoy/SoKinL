// kin2/kc/so.tsx — cảnh số, khối 3D, thanh hạn mức (Kallaway 06 "số trên thẻ tối", 16 "ẩn dụ 3D", 04 "danh sách"). Claude Opus/Pro 06/12/2026.
// Số khớp lời đã duyệt: hạn mức 3–5 lần lương; 5 → 7 → 10 triệu; 10 tr, 20 %/năm, 3 năm ≈ 8,13 tr lãi (nhập gốc hàng tháng); 50 → 30, tự bù 20.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {PScene} from '../common';
import {a, beat, Block, clamp01, Coin, ease, Eyebrow, Floor, K, lerp, pop, Slab, Stage, T, vnd} from './prims';

type S = React.FC<{s: PScene}>;
const Center: React.FC<{y: number; children: React.ReactNode; o?: number}> = ({y, children, o = 1}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: o}}>{children}</div>
);

/** v6 (07/12, luật «dựng giàn trước, không chờ lời»): thanh chờ có vệt sáng quét liên tục — khung không đứng yên trong lúc lời chưa tới. */
const Quet: React.FC<{f: number; x: number; y: number; w: number; label: string; o?: number; fill?: number}> = ({f, x, y, w, label, o = 1, fill = 1}) => {
  const G = 160, per = 36; // v6: thanh tiến độ chưa xác định của app (khối mực phẳng), không vệt sáng
  const gx = ((f % per) / per) * (w + G) - G;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: o}}>
      <T size={30} w={600} color={K.DIM}>{label}</T>
      <div style={{position: 'relative', marginTop: 16, height: 44, borderRadius: 22, overflow: 'hidden', background: a(K.INK, 0.1), border: `2px solid ${a(K.INK, 0.22)}`}}>
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: a(K.INK, 0.16)}} />
        <div style={{position: 'absolute', top: 0, bottom: 0, left: gx, width: G, background: K.INK, borderRadius: 22}} />
      </div>
    </div>
  );
};

/* A3: hạn mức = 3, 5 lần lương → cột khối lương chồng lên */
const HanMuc: S = ({s}) => {
  const f = useCurrentFrame();
  const b3 = beat(s, '3', 0, 0.3), b5 = beat(s, '5', 0, 0.5);
  const n = f < b3 ? 1 : f < b5 ? 3 : 5;
  const U = 120;
  return (
    <Stage s={s}>
      <Floor x={300} y={1120} w={340} /><Floor x={700} y={1120} w={340} />
      <Block x={180} y={1130} w={200} h={U} color="#8C95A3" k={pop(f, 0)} />
      <div style={{position: 'absolute', left: 130, top: 1150, width: 300, textAlign: 'center'}}><T size={34} w={700} color={K.DIM} style={{textAlign: 'center'}}>1 tháng lương</T></div>
      {Array.from({length: n}, (_, i) => {
        const at = i < 1 ? 4 : i < 3 ? b3 + (i - 1) * 5 : b5 + (i - 3) * 5;
        const k = pop(f, at);
        return <div key={i} style={{position: 'absolute', left: 0, top: -(1 - k) * 300, opacity: clamp01(k * 2)}}><Block x={580} y={1130 - i * (U + 8)} w={200} h={U} k={1} /></div>;
      })}
      <div style={{position: 'absolute', left: 520, top: 1150, width: 360, textAlign: 'center'}}><T size={34} w={800} color={K.GOLD} style={{textAlign: 'center'}}>Hạn mức thấu chi</T></div>
      <Center y={200} o={ease(f, b3, b3 + 10)}><T size={150} w={900} color={K.GOLD} mono>×{n === 5 ? 5 : 3}</T><T size={40} w={600} color={K.DIM}>lần lương</T></Center>
    </Stage>
  );
};

/* A4b: "không tính lãi suất, không gì hết" → 0 % trên thẻ tối (ghi chú trung thực: khi chưa dùng) */
const KhongLai: S = ({s}) => {
  const f = useCurrentFrame();
  const k = pop(f, 0), b = beat(s, 'không', 1, 0.55);
  return (
    <Stage s={s}>
      <Slab x={130} y={330} w={820} h={680} k={k} tilt={8}>
        <Eyebrow>Lãi suất</Eyebrow>
        <T size={300} w={900} color={K.GOLD} mono style={{lineHeight: 1, marginTop: 20}}>0%</T>
        <div style={{display: 'flex', gap: 16, marginTop: 30, opacity: ease(f, b, b + 10)}}>
          {['không phí', 'có sẵn'].map((x) => <div key={x} style={{padding: '12px 24px', borderRadius: 99, background: a(K.INK, 0.08)}}><T size={32} w={700}>{x}</T></div>)}
        </div>
        <T size={26} w={500} color={K.DIM} style={{marginTop: 26}}>khi chưa dùng tới</T>
      </Slab>
    </Stage>
  );
};

/* B1: lương xài hết → số dư chảy về 0 */
const HetLuong: S = ({s}) => {
  const f = useCurrentFrame();
  const bh = beat(s, 'hết', 0, 0.4);
  const v = 9.2e6 * (1 - ease(f, 2, bh + 6));
  const z = v < 1;
  return (
    <Stage s={s} tint={z ? K.RED : K.GOLD}>
      <Slab x={110} y={420} w={860} h={460} k={pop(f, 0)} edge={z ? K.RED : K.GOLD}>
        <Eyebrow color={K.DIM}>Số dư tài khoản</Eyebrow>
        <T size={128} w={900} color={z ? K.RED : K.INK} mono style={{marginTop: 30}}>{vnd(v)} đ</T>
        <div style={{marginTop: 34, height: 18, borderRadius: 9, background: a(K.INK, 0.1)}}>
          <div style={{height: 18, borderRadius: 9, width: `${(v / 9.2e6) * 100}%`, background: K.GOLD}} />
        </div>
      </Slab>
    </Stage>
  );
};

/* B5: chuyển 5, 7, rồi tới 10 triệu → biên lai chồng lên, đồng hồ đã dùng tăng */
const ChuyenDan: S = ({s}) => {
  const f = useCurrentFrame();
  const bs = [beat(s, '5', 0, 0.25), beat(s, '7', 0, 0.45), beat(s, '10', 0, 0.7)];
  const vals = [5, 7, 10];
  const cur = bs.reduce((m, b, i) => (f >= b ? vals[i] : m), 0);
  return (
    <Stage s={s}>
      {/* v6: giàn 3 ô biên lai hiện ngay đầu cảnh (K1 v5: nửa trên trống 5,1 s chờ chữ «5») */}
      {bs.map((_, i) => (
        <div key={`g${i}`} style={{position: 'absolute', left: 170 + i * 40, top: 300 + i * 150, width: 640, height: 150, boxSizing: 'border-box',
          borderRadius: 24, border: `3px dashed ${a(K.INK, 0.3)}`, opacity: clamp01(pop(f, i * 5) * 2), transform: `rotate(${(i - 1) * 3}deg)`,
          padding: '30px 40px'}}>
          <T size={26} w={600} color={K.DIM}>{`Lần chuyển ${i + 1}`}</T>
        </div>
      ))}
      {cur === 0 ? <Quet f={f} x={170} y={960} w={740} label="Đang chuyển từ hạn mức thấu chi…" o={clamp01(pop(f, 12) * 2)} /> : null}
      {bs.map((b, i) => {
        const k = pop(f, b - 3);
        return (
          <div key={i} style={{position: 'absolute', left: 170 + i * 40, top: 300 + i * 150, width: 640, opacity: clamp01(k * 2), transform: `translateX(${(1 - k) * 500}px) rotate(${(i - 1) * 3}deg)`}}>
            <div style={{padding: '30px 40px', borderRadius: 24, background: '#FFFFFF', border: `2px solid ${a(K.INK, 0.14)}`, boxShadow: '0 30px 60px rgba(11,38,66,0.12)'}}>
              <T size={26} w={600} color="#5B6470">Đã dùng hạn mức thấu chi</T>
              <T size={72} w={900} color={K.INK} mono>{vals[i]}.000.000 đ</T>
            </div>
          </div>
        );
      })}
      {cur > 0 ? <Center y={1010} o={clamp01(pop(f, bs[0] - 3) * 2)}><T size={40} w={600} color={K.DIM}>Đã dùng</T><T size={110} w={900} color={K.GOLD} mono>{cur} triệu</T></Center> : null}{/* v4: ẩn tới nhịp «5» (v3 hiện «0 triệu») */}
    </Stage>
  );
};

/* C3: tiền lãi cộng dồn → xu rơi, chồng xu cao dần */
const CongDon: S = ({s}) => {
  const f = useCurrentFrame();
  const n = Math.min(14, Math.floor(f / 4));
  return (
    <Stage s={s} tint={K.RED}>
      <Floor x={540} y={1110} w={420} />
      {Array.from({length: n + 1}, (_, i) => {
        const k = ease(f, i * 4, i * 4 + 6);
        return <Coin key={i} x={540 + ((i * 37) % 9) - 4} y={lerp(120, 1080 - i * 26, k)} r={110} o={clamp01(k * 3)} />;
      })}
      <Center y={200}><Eyebrow color={K.RED}>Lãi cộng dồn</Eyebrow><T size={90} w={900} color={K.INK} mono>tháng {n + 1}</T></Center>
    </Stage>
  );
};

/* thanh hạn mức 3D: tru (lãi tự trừ vào hạn mức) / giam (50 → 30) / lo (xài 50 trên trần 30) / som (trả sớm, nợ rút về 0) */
const TX = 110, TW = 860;
const Rail: React.FC<{cap: number; used: number; capOld?: number; over?: number; hot?: number}> = ({cap, used, capOld, over = 0, hot = 0}) => {
  const px = (v: number) => (TW * v) / 50;
  return (
    <div style={{position: 'absolute', left: 0, top: 560, width: 1080, height: 300, perspective: 1300}}>
      <div style={{position: 'absolute', left: TX, top: 60, width: TW, height: 230, transform: 'rotateX(18deg)', transformStyle: 'preserve-3d'}}>
        {capOld ? <div style={{position: 'absolute', left: 0, top: 0, width: px(capOld), height: 230, borderRadius: 34, border: `4px dashed ${a(K.INK, 0.3)}`, boxSizing: 'border-box'}} /> : null}
        <div style={{position: 'absolute', left: 0, top: 0, width: px(cap), height: 230, borderRadius: 34, background: a(K.INK, 0.16), border: `2px solid ${a(K.INK, 0.22)}`, boxSizing: 'border-box', boxShadow: `inset 0 10px 30px rgba(11,38,66,0.12)`}} />
        <div style={{position: 'absolute', left: 0, top: 0, width: px(Math.min(used, cap)), height: 230, borderRadius: 34, background: '#B9C4D2'}} />
        {over > 0 ? <div style={{position: 'absolute', left: px(cap), top: 0, width: px(over), height: 230, borderRadius: 34, background: K.ACC, border: `3px solid ${K.INK}`, boxSizing: 'border-box'}} /> : null}
      </div>
    </div>
  );
};
const RailScene = (mode: 'tru' | 'giam' | 'lo' | 'som'): S => ({s}) => {
  const f = useCurrentFrame();
  const k = pop(f, 0);
  let cap = 50, used = 10, capOld: number | undefined, over = 0, head = '', big = '', tone = K.GOLD;
  if (mode === 'tru') {
    const bt = beat(s, 'trừ', 0, 0.4);
    const steps = [0, 1, 2].map((i) => ease(f, bt + i * 10, bt + i * 10 + 8));
    used = 10 + steps.reduce((x, y) => x + y, 0) * 0.17; head = 'Lãi không đóng → tự trừ vào hạn mức'; big = `${vnd(used * 1e6)} đ`;
  } else if (mode === 'giam') {
    const bg = beat(s, 'giảm', 0, 0.5);
    cap = lerp(50, 30, ease(f, bg, bg + 16)); capOld = 50; used = 0; head = 'Hạn mức bị xét lại'; big = `${Math.round(cap)} triệu`; tone = K.RED;
  } else if (mode === 'lo') {
    cap = 30; used = 30; over = 20 * ease(f, 6, 22); capOld = 50; head = 'Phần xài lố phải trả ngay'; big = `${Math.round(over)} triệu lố`; tone = K.RED;
  } else {
    const bs = beat(s, 'sớm', 0, 0.4);
    used = 10 * (1 - ease(f, Math.max(2, bs - 10), bs + 14)); head = 'Trả càng sớm, lãi càng ít'; big = `${vnd(used * 1e6)} đ`;
  }
  return (
    <Stage s={s} tint={tone}>
      <div style={{opacity: k}}>
        <Center y={230}><Eyebrow color={tone}>{head}</Eyebrow><T size={110} w={900} color={K.INK} mono style={{marginTop: 18}}>{big}</T></Center>
        <Rail cap={cap} used={used} capOld={capOld} over={over} hot={mode === 'tru' ? 1 : 0} />
        <div style={{position: 'absolute', left: TX, top: 880, width: TW, display: 'flex', justifyContent: 'space-between'}}>
          <T size={30} w={600} color={K.DIM}>0</T><T size={30} w={600} color={K.DIM}>Hạn mức {Math.round(capOld ?? cap)} tr</T>
        </div>
      </div>
    </Stage>
  );
};

/* D2: cuốn chiếu → vòng lặp nợ → lãi → trừ hạn mức */
const CuonChieu: S = ({s}) => {
  const f = useCurrentFrame();
  const rot = f * 3;
  const items = ['Nợ', 'Lãi', 'Trừ hạn mức'];
  return (
    <Stage s={s} tint={K.RED}>
      <div style={{position: 'absolute', left: 190, top: 330, width: 700, height: 700, borderRadius: 350, border: `6px solid ${a(K.INK, 0.18)}`, transform: `rotate(${rot}deg)`}}>
        <div style={{position: 'absolute', right: -30, top: 300, width: 0, height: 0, borderLeft: '30px solid transparent', borderRight: '30px solid transparent', borderTop: `48px solid ${K.INK}`}} />
      </div>
      {items.map((t, i) => {
        const ang = (i / 3) * Math.PI * 2 - Math.PI / 2 + (rot * Math.PI) / 180;
        return (
          <div key={t} style={{position: 'absolute', left: 540 + Math.cos(ang) * 350 - 160, top: 680 + Math.sin(ang) * 350 - 50, width: 320, textAlign: 'center', opacity: pop(f, i * 6)}}>
            <div style={{display: 'inline-block', padding: '18px 30px', borderRadius: 99, background: '#FFFFFF', border: `2px solid ${K.INK}`}}><T size={40} w={800}>{t}</T></div>
          </div>
        );
      })}
      <Center y={630}><T size={80} w={900} color={K.RED} mono>×{1 + Math.floor(f / 20)}</T></Center>
    </Stage>
  );
};

/* D4: 10 tr, 20 %/năm, 3 năm → ≈ 8 tr tiền lãi */
const LaiKep: S = ({s}) => {
  const f = useCurrentFrame();
  const b8 = beat(s, '8', 0, 0.8);
  const k = ease(f, 6, b8);
  const lai = 10e6 * (Math.pow(1 + 0.2 / 12, 36 * k) - 1);
  const yr = Math.min(3, Math.floor(k * 3 + 0.0001));
  return (
    <Stage s={s} tint={K.RED}>
      <Slab x={90} y={250} w={900} h={900} k={pop(f, 0)} edge={K.RED}>
        <Eyebrow color={K.DIM}>Nợ gốc</Eyebrow><T size={70} w={800} mono>10.000.000 đ</T>
        <div style={{display: 'flex', gap: 14, marginTop: 40}}>
          {[1, 2, 3].map((y) => <div key={y} style={{flex: 1, height: 70, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', background: y <= yr ? a(K.RED, 0.85) : a(K.INK, 0.07)}}><T size={30} w={700}>Năm {y}</T></div>)}
        </div>
        <Eyebrow color={K.RED}><span style={{display: 'block', marginTop: 50}}>Tiền lãi</span></Eyebrow>
        <T size={150} w={900} color={K.RED} mono style={{lineHeight: 1.05}}>{(lai / 1e6).toFixed(1).replace('.', ',')} tr</T>
        <T size={26} w={500} color={K.DIM} style={{marginTop: 30, whiteSpace: 'normal'}}>Ví dụ: lãi 20 %/năm, cộng dồn hằng tháng</T>
      </Slab>
    </Stage>
  );
};

/* E1: gốc nằm yên, lãi chồng lên */
const GocLai: S = ({s}) => {
  const f = useCurrentFrame();
  const n = Math.min(5, Math.floor(f / 10));
  return (
    <Stage s={s} tint={K.RED}>
      <Floor x={540} y={1110} w={600} />
      <Block x={330} y={1120} w={360} h={240} color="#8C95A3" k={pop(f, 0)} label={<div style={{padding: 30}}><T size={44} w={800} color={K.INK}>Nợ gốc 10 tr</T><T size={28} w={600} color={K.INK}>vẫn nguyên</T></div>} />
      {Array.from({length: n}, (_, i) => {
        const k = pop(f, (i + 1) * 10);
        return <div key={i} style={{position: 'absolute', left: 0, top: -(1 - k) * 260, opacity: clamp01(k * 2)}}><Block x={330} y={880 - 46 - i * 92} w={360} h={80} color={K.RED} label={<div style={{padding: '18px 30px'}}><T size={30} w={800}>+ lãi</T></div>} /></div>;
      })}
    </Stage>
  );
};

/* F1: hai cái bẫy */
const HaiBay: S = ({s}) => {
  const f = useCurrentFrame();
  return (
    <Stage s={s} tint={K.RED}>
      {[0, 1].map((i) => {
        const k = pop(f, i * 8);
        const on = i === 0;
        return (
          <Slab key={i} x={110} y={300 + i * 420} w={860} h={360} k={k} edge={on ? K.RED : K.INK}>
            <div style={{opacity: on ? 1 : 0.35}}>
              <Eyebrow color={on ? K.RED : K.DIM}>Bẫy {i + 1}</Eyebrow>
              <T size={60} w={800} style={{marginTop: 20}}>{on ? 'Tưởng là tiền của mình' : '...'}</T>
            </div>
          </Slab>
        );
      })}
    </Stage>
  );
};

/* G1b: tái cấp hạn mức mỗi 1–2 năm → hồ sơ + dấu XÉT LẠI */
const TaiCap: S = ({s}) => {
  const f = useCurrentFrame();
  const bn = beat(s, 'năm', 0, 0.6);
  const st = pop(f, bn + 4);
  return (
    <Stage s={s}>
      <Floor x={540} y={1130} w={640} />
      <div style={{position: 'absolute', left: 230, top: 300, width: 620, height: 800, perspective: 1400}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 18, background: '#FFFFFF', border: `2px solid ${a(K.INK, 0.14)}`, padding: 56, boxSizing: 'border-box', transform: `rotateX(22deg) rotateZ(-4deg) translateY(${(1 - pop(f, 0)) * 200}px)`, boxShadow: '0 50px 100px rgba(11,38,66,0.12)'}}>
          <T size={38} w={800} color={K.INK}>Hạn mức thấu chi</T>
          {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{marginTop: 34, height: 14, width: `${90 - (i % 3) * 18}%`, borderRadius: 7, background: a(K.INK, 0.12)}} />)}
          <div style={{display: 'flex', gap: 18, marginTop: 60}}>
            {['Năm 1', 'Năm 2'].map((y) => <div key={y} style={{padding: '12px 24px', borderRadius: 12, background: a(K.INK, 0.08)}}><T size={30} w={700}>{y}</T></div>)}
          </div>
          <div style={{position: 'absolute', left: 110, top: 470, padding: '18px 36px', border: `8px solid ${K.INK}`, borderRadius: 16, opacity: st, transform: `rotate(-14deg) scale(${lerp(1.8, 1, st)})`}}>
            <T size={80} w={900} color={K.RED}>XÉT LẠI</T>
          </div>
        </div>
      </div>
    </Stage>
  );
};

/* G2a: tài chính bị ảnh hưởng bởi lương → đường lương đi xuống */
const LuongGiam: S = ({s}) => {
  const f = useCurrentFrame();
  const k = ease(f, 4, Math.round(s.dur * 0.8));
  const pts = [[0, 200], [160, 190], [320, 210], [480, 260], [640, 380], [800, 470]];
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
  return (
    <Stage s={s} tint={K.RED}>
      <Center y={230}><Eyebrow color={K.DIM}>Thu nhập</Eyebrow></Center>
      <svg width="880" height="600" viewBox="-20 0 860 600" style={{position: 'absolute', left: 100, top: 400}}>
        {[100, 250, 400, 550].map((y) => <line key={y} x1="0" x2="820" y1={y} y2={y} stroke={a(K.INK, 0.08)} strokeWidth="2" />)}
        <path d={d} fill="none" stroke={K.RED} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} style={{filter: `drop-shadow(0 0 18px ${a(K.RED, 0.6)})`}} />
      </svg>
      <div style={{position: 'absolute', left: 760, top: 820, opacity: ease(f, s.dur * 0.6, s.dur * 0.8)}}><T size={90} w={900} color={K.RED}>↓</T></div>
    </Stage>
  );
};

/* G5: 50 − 30 = 20 triệu phải tự bỏ vô */
const Bu20: S = ({s}) => {
  const f = useCurrentFrame();
  const b30 = beat(s, '30', 0, 0.35), b20 = beat(s, '20', 0, 0.75);
  // v6: giàn phép trừ hiện mờ ngay đầu (K2 v5: «50» đứng một mình 4,2 s rồi mới hiện thêm); thanh hạn mức co 50 → 30 tới nhịp «30»
  const g = (at: number) => Math.max(0.22 * clamp01(pop(f, 6) * 2), ease(f, at, at + 8));
  return (
    <Stage s={s} tint={K.RED}>
      <Center y={300}>
        <div style={{display: 'flex', gap: 30, alignItems: 'baseline'}}>
          <T size={150} w={900} mono style={{opacity: pop(f, 0)}}>50</T>
          <T size={110} w={500} color={K.DIM} style={{opacity: g(b30)}}>−</T>
          <T size={150} w={900} mono color={K.DIM} style={{opacity: g(b30)}}>30</T>
        </div>
        <div style={{width: 760, height: 6, background: a(K.INK, 0.3), margin: '20px 0', opacity: g(b20 - 8)}} />
        <T size={220} w={900} color={K.RED} mono style={{opacity: pop(f, b20), transform: `scale(${lerp(1.4, 1, pop(f, b20))})`}}>20 tr</T>
        <T size={44} w={700} color={K.INK} style={{marginTop: 20, opacity: ease(f, b20 + 6, b20 + 16)}}>tự đi kiếm để bù vào</T>
      </Center>
      {f < b20 ? <Quet f={f} x={170} y={1020} w={740} label={f < b30 ? 'Ngân hàng xét lại hạn mức…' : 'Hạn mức còn 30 tr'}
        fill={lerp(1, 0.6, ease(f, 0, Math.max(1, b30)))} o={clamp01(pop(f, 8) * 2) * (1 - ease(f, b20 - 10, b20))} /> : null}
    </Stage>
  );
};

/* K1b: 2 cách */
const HaiCach: S = ({s}) => {
  const f = useCurrentFrame();
  const b1 = beat(s, 'một', 0, 0.1), b2 = beat(s, 'hai', 0, 0.55);
  const rows = [['1', 'Thắt chặt chi tiêu để trả thấu chi'], ['2', 'Đừng xài lố nữa']];
  return (
    <Stage s={s}>
      <Slab x={90} y={260} w={900} h={900} k={pop(f, 0)}>
        <Eyebrow>2 cách giảm dư nợ</Eyebrow>
        {rows.map(([n, t], i) => {
          const k = pop(f, i ? b2 : b1);
          return (
            <div key={n} style={{display: 'flex', gap: 34, alignItems: 'center', marginTop: i ? 60 : 70, opacity: clamp01(k * 2), transform: `translateX(${(1 - k) * 80}px)`}}>
              <div style={{width: 130, height: 130, flex: '0 0 auto', borderRadius: 32, background: K.GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><T size={80} w={900} color={K.INK}>{n}</T></div>
              <T size={54} w={800} style={{whiteSpace: 'normal', lineHeight: 1.2}}>{t}</T>
            </div>
          );
        })}
      </Slab>
    </Stage>
  );
};

export const KC_SO: Record<string, S> = {
  HanMuc, KhongLai, HetLuong, ChuyenDan, CongDon, TruHanMuc: RailScene('tru'), GiamHanMuc: RailScene('giam'), XaiLo: RailScene('lo'),
  TraSom: RailScene('som'), CuonChieu, LaiKep, GocLai, HaiBay, TaiCap, LuongGiam, Bu20, HaiCach,
};
