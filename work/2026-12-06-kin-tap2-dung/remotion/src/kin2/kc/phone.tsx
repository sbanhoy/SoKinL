// kin2/kc/phone.tsx — cảnh dùng điện thoại + lịch (Kallaway 02 "điện thoại", 01 "vật thật"). Claude Opus/Pro 06/12/2026.
// Màn hình app là giao diện trung tính tự vẽ, không tên/logo ngân hàng, có nhãn "minh hoạ".
// Số ví dụ thống nhất cả tập: hạn mức 50 tr, đã dùng 10 tr, còn khả dụng 40 tr.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {PScene} from '../common';
import {a, beat, clamp01, ease, Eyebrow, Floor, K, lerp, MinhHoa, Phone, pop, Stage, T, vnd} from './prims';

type S = React.FC<{s: PScene}>;

/* ---------- màn hình app ---------- */
const Bar: React.FC<{w: number; used: number; cap: number; over?: number}> = ({w, used, cap, over = 0}) => (
  <div style={{position: 'relative', width: w, height: 22, borderRadius: 11, background: a(K.INK, 0.1)}}>
    <div style={{position: 'absolute', left: 0, top: 0, height: 22, width: (w * Math.min(used, cap)) / cap, borderRadius: 11, background: `linear-gradient(90deg, ${K.GOLD_D}, ${K.GOLD})`}} />
    {over > 0 ? <div style={{position: 'absolute', left: w, top: 0, height: 22, width: (w * over) / cap, borderRadius: 11, background: K.RED}} /> : null}
  </div>
);
const Screen: React.FC<{bal: number; used: number; label?: string; balColor?: string; children?: React.ReactNode}> = ({bal, used, label = 'Số dư tài khoản', balColor = K.INK, children}) => (
  <div style={{position: 'absolute', inset: 0, padding: '96px 34px 0', boxSizing: 'border-box'}}>
    <T size={22} w={500} color={K.DIM}>{label}</T>
    <T size={58} w={800} color={balColor} mono style={{marginTop: 6}}>{vnd(bal)} đ</T>
    <div style={{marginTop: 34, padding: 22, borderRadius: 22, background: a(K.INK, 0.06)}}>
      <T size={20} w={600} color={K.DIM}>Hạn mức thấu chi</T>
      <div style={{display: 'flex', justifyContent: 'space-between', margin: '10px 0 12px'}}>
        <T size={26} w={700} mono>{vnd(used)} đ</T><T size={22} w={500} color={K.DIM} mono>/ 50.000.000</T>
      </div>
      <Bar w={330} used={used} cap={50e6} />
    </div>
    {children}
  </div>
);
const Btn: React.FC<{text: string; k?: number; press?: number}> = ({text, k = 1, press = 0}) => (
  <div style={{marginTop: 30, height: 78, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: k,
    background: K.GOLD, transform: `scale(${1 - 0.06 * press})`, border: `2px solid ${K.INK}`}}>
    <T size={30} w={800} color={K.INK}>{text}</T>
  </div>
);
const Banner: React.FC<{k: number; title: string; body: string; y?: number; tone?: string}> = ({k, title, body, y = 0, tone = K.GOLD}) => (
  <div style={{position: 'absolute', left: 22, right: 22, top: 70 + y, padding: '18px 22px', borderRadius: 24, opacity: clamp01(k * 1.4),
    transform: `translateY(${(1 - k) * -60}px)`, background: '#F2F1F6', border: `2px solid ${a(K.INK, 0.12)}`}}>
    <div style={{display: 'flex', gap: 12, alignItems: 'center'}}>
      <div style={{width: 30, height: 30, borderRadius: 8, background: tone}} />
      <T size={22} w={700}>{title}</T>
    </div>
    <T size={22} w={500} color={K.DIM} style={{marginTop: 8, whiteSpace: 'normal', lineHeight: 1.3}}>{body}</T>
  </div>
);
const Lock: React.FC<{time?: string}> = ({time = '21:47'}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center'}}>
    <T size={110} w={300} style={{textAlign: 'center'}}>{time}</T>
  </div>
);
const Label: React.FC<{x: number; y: number; text: string; color?: string; o?: number}> = ({x, y, text, color = K.INK, o = 1}) => (
  <div style={{position: 'absolute', left: x - 300, width: 600, top: y, textAlign: 'center', opacity: o}}>
    <Eyebrow color={color} size={32}><span>{text}</span></Eyebrow>
  </div>
);

/* ---------- H: hai điện thoại — thấu chi im lặng / thẻ tín dụng nhắc ---------- */
const NhacNho = (mode: 'im' | 'nhac'): S => ({s}) => {
  const f = useCurrentFrame();
  const kin = pop(f, 0);
  const focusL = mode === 'nhac';
  const b1 = beat(s, 'nhắc', 0, 0.25), b2 = beat(s, 'hàng', 0, 0.55);
  return (
    <Stage s={s} tint={focusL ? K.GOLD : K.RED}>
      <Floor x={290} y={1170} w={420} k={kin} /><Floor x={790} y={1170} w={420} k={kin} />
      <div style={{opacity: focusL ? 1 : 0.38, filter: focusL ? 'none' : 'blur(2px)'}}>
        <Phone cx={290} cy={690} w={380} ry={14} k={kin} glow={focusL ? K.GOLD : undefined}>
          <Lock />
          {focusL ? (
            <>
              <Banner k={ease(f, b1 - 6, b1 + 10)} title="Thẻ tín dụng" body="Sao kê tháng này đã có" y={280} />
              <Banner k={ease(f, b2 - 6, b2 + 10)} title="Nhắc thanh toán" body="Còn 3 ngày tới hạn" y={430} />
            </>
          ) : null}
        </Phone>
      </div>
      <div style={{opacity: focusL ? 0.38 : 1, filter: focusL ? 'blur(2px)' : 'none'}}>
        <Phone cx={790} cy={690} w={380} ry={-14} k={kin} glow={focusL ? undefined : K.RED}>
          <Lock />
          {!focusL ? (
            <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', opacity: ease(f, b1, b1 + 12)}}>
              <svg width="120" height="120" viewBox="0 0 24 24" style={{display: 'block', margin: '0 auto'}}>
                <path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zM10 19a2 2 0 0 0 4 0" fill="none" stroke={K.DIM} strokeWidth="1.6" />
                <line x1="3" y1="3" x2="21" y2="21" stroke={K.RED} strokeWidth="2" strokeDasharray="26" strokeDashoffset={26 * (1 - ease(f, b1 + 4, b1 + 16))} />
              </svg>
              <T size={26} w={500} color={K.DIM} style={{textAlign: 'center', marginTop: 16}}>Không có thông báo</T>
            </div>
          ) : null}
        </Phone>
      </div>
      <Label x={290} y={150} text="Thẻ tín dụng" color={focusL ? K.GOLD : K.DIM} o={kin} />
      <Label x={790} y={150} text="Thấu chi" color={focusL ? K.DIM : K.RED} o={kin} />
    </Stage>
  );
};

/* ---------- A1: thẻ tài khoản lương xoay vào, lương đổ vào ---------- */
const TheLuong: S = ({s}) => {
  const f = useCurrentFrame();
  const k = pop(f, 0);
  const bl = beat(s, 'lương', 0, 0.45);
  const ry = lerp(-70, -12, k) + Math.sin(f / 30) * 3;
  return (
    <Stage s={s}>
      <Floor x={540} y={1080} w={640} k={k} />
      <div style={{position: 'absolute', left: 190, top: 430, width: 700, height: 440, perspective: 1500}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 36, transform: `rotateY(${ry}deg) rotateX(14deg)`, opacity: clamp01(k * 1.5),
          background: K.INK, boxShadow: '0 50px 100px rgba(11,38,66,0.12)', padding: 48, boxSizing: 'border-box'}}>
          <div style={{width: 110, height: 84, borderRadius: 14, background: K.ACC}} />
          <T size={30} w={600} color={a('#FFFFFF', 0.6)} mono style={{marginTop: 70, letterSpacing: 6}}>•••• •••• •••• 2412</T>
          <T size={34} w={600} color="#FFFFFF">Tài khoản lương</T>
          <div style={{position: 'absolute', inset: 0, borderRadius: 36, background: 'none'}} />
        </div>
      </div>
      {[0, 1, 2].map((i) => {
        const at = bl + i * 9;
        const kk = ease(f, at, at + 14);
        return (
          <div key={i} style={{position: 'absolute', left: 300 + i * 170, top: lerp(220, 300, kk), opacity: kk * (1 - ease(f, at + 30, at + 44))}}>
            <T size={40} w={800} color={K.GREEN}>+ lương</T>
          </div>
        );
      })}
    </Stage>
  );
};

/* ---------- lịch: 3 tháng đủ điều kiện / chưa tới ngày lương / tháng qua tháng vẫn nợ ---------- */
const Page: React.FC<{x: number; y: number; title: string; k: number; rot?: number; children?: React.ReactNode; hot?: boolean}> = ({x, y, title, k, rot = 0, children, hot}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 300, height: 360, perspective: 1200}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 26, overflow: 'hidden', transform: `translateY(${(1 - k) * 120}px) rotateZ(${rot}deg) rotateX(${(1 - k) * 50}deg)`,
      opacity: clamp01(k * 1.5), background: '#FFFFFF', border: `2px solid ${a(K.INK, 0.14)}`, boxShadow: '0 40px 80px rgba(11,38,66,0.12)'}}>
      <div style={{height: 90, background: hot ? K.ACC : K.INK, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <T size={36} w={800} color={hot ? K.INK : '#FFFFFF'}>{title}</T>
      </div>
      <div style={{position: 'absolute', top: 90, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>{children}</div>
    </div>
  </div>
);
const Lich3: S = ({s}) => {
  const f = useCurrentFrame();
  const b3 = beat(s, '3', 0, 0.6);
  return (
    <Stage s={s}>
      <Floor x={540} y={1060} w={900} />
      {[0, 1, 2].map((i) => {
        const at = Math.max(0, b3 - 24 + i * 8);
        const k = pop(f, at);
        return (
          <Page key={i} x={70 + i * 320} y={560 - (i === 1 ? 30 : 0)} rot={(i - 1) * 5} k={k} title={`Tháng ${i + 1}`}>
            <svg width="120" height="120" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#0B2642" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="22" strokeDashoffset={22 * (1 - ease(f, at + 8, at + 20))} /></svg>
            <T size={34} w={700} color={K.INK}>+ lương</T>
          </Page>
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: ease(f, b3 + 10, b3 + 24)}}>
        <T size={64} w={800} color={K.GOLD} style={{textAlign: 'center'}}>Đủ 3 tháng lương</T>
      </div>
    </Stage>
  );
};
const NgayLuong: S = ({s}) => {
  const f = useCurrentFrame();
  const k = pop(f, 0);
  const days = Array.from({length: 13}, (_, i) => 18 + i).map((d) => (d > 30 ? d - 30 : d));
  const today = Math.min(12, Math.floor(ease(f, 6, s.dur - 10) * 12));
  return (
    <Stage s={s} tint={K.RED}>
      <div style={{position: 'absolute', left: 60, top: 300, opacity: k}}><Eyebrow color={K.DIM}>Số dư</Eyebrow><T size={120} w={800} color={K.RED} mono>0 đ</T></div>
      <div style={{position: 'absolute', left: 0, top: 640, width: 1080, height: 300, perspective: 1100}}>
        <div style={{display: 'flex', gap: 8, justifyContent: 'center', transform: 'rotateX(24deg)', opacity: k}}>
          {days.map((d, i) => {
            const pay = i === 12;
            return (
              <div key={i} style={{flex: '0 0 auto', width: 72, height: 120, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
                background: pay ? K.GOLD : i === today ? a(K.RED, 0.9) : a(K.INK, i < today ? 0.04 : 0.1), border: `2px solid ${a(K.INK, 0.12)}`}}>
                <T size={34} w={800} color={K.INK} mono>{String(d).padStart(2, '0')}</T>
                {pay ? <T size={16} w={700} color={K.INK}>lương</T> : null}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center', opacity: k}}>
        <T size={56} w={700} style={{textAlign: 'center'}}>Còn <span style={{color: K.GOLD}}>{12 - today}</span> ngày nữa mới có lương</T>
      </div>
    </Stage>
  );
};
const ThangNo: S = ({s}) => {
  const f = useCurrentFrame();
  const n = Math.min(12, 1 + Math.floor(f / 7));
  const kk = pop(f, 4);
  return (
    <Stage s={s} tint={K.RED}>
      <Floor x={540} y={1100} w={600} />
      {Array.from({length: n}, (_, i) => {
        const at = i * 7;
        const fl = ease(f, at + 7, at + 13);
        return i < n - 1 ? (
          <div key={i} style={{position: 'absolute', left: 340, top: 520, width: 400, opacity: 1 - fl, transform: `translateY(${-fl * 420}px) rotate(${-fl * 22}deg)`}}>
            <Page x={0} y={0} title={`Tháng ${i + 1}`} k={1}><T size={140} w={800} color={K.INK}>{i + 1}</T></Page>
          </div>
        ) : (
          <div key={i} style={{position: 'absolute', left: 340, top: 520, width: 400}}>
            <Page x={0} y={0} title={`Tháng ${i + 1}`} k={1}><T size={140} w={800} color={K.INK}>{i + 1}</T></Page>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 560, top: 430, padding: '24px 30px', background: '#FFFFFF', border: `2px solid ${K.INK}`, transform: `rotate(6deg) scale(${lerp(0.6, 1, kk)})`, opacity: kk, boxShadow: '0 20px 40px rgba(11,38,66,0.12)'}}>
        <T size={30} w={700} color={K.INK}>Nợ thấu chi</T><T size={52} w={800} color={K.RED_D} mono>10.000.000 đ</T>
        <T size={26} w={600} color={K.DIM}>chưa trả</T>
      </div>
    </Stage>
  );
};

/* ---------- app: hạn mức có sẵn / hết tiền mà vẫn chuyển / báo đã dùng / im lặng / ảo tưởng / tiền vay ---------- */
const AppHanMuc: S = ({s}) => {
  const f = useCurrentFrame();
  const k = pop(f, 0);
  const g = ease(f, beat(s, 'app', 0, 0.5) - 4, beat(s, 'app', 0, 0.5) + 10);
  return (
    <Stage s={s}>
      <Floor x={540} y={1190} w={520} k={k} />
      <Phone cx={540} cy={690} w={470} k={k}>
        <Screen bal={0} used={0} label="Số dư tài khoản">
          <div style={{marginTop: 30, padding: 26, borderRadius: 22, border: `2px solid ${a(K.GOLD, 0.3 + 0.5 * g)}`, /* v7: bỏ quầng (hallmark) */ background: a(K.INK, 0.03 * g)}}>
            <T size={22} w={600} color={K.GOLD}>Có thể dùng thêm</T>
            <T size={50} w={800} color={K.GOLD} mono>50.000.000 đ</T>
          </div>
        </Screen>
      </Phone>
      <MinhHoa />
    </Stage>
  );
};
const AppChuyen: S = ({s}) => {
  const f = useCurrentFrame();
  const k = pop(f, 0);
  const bh = beat(s, 'hết', 0, 0.55);
  const tap = Math.max(bh + 14, Math.round(s.dur * 0.72));
  const bm = beat(s, 'mở', 0, 0.3), bb = beat(s, 'bấm', 0, 0.4);
  const ok = ease(f, tap + 4, tap + 16);
  const press = clamp01(1 - Math.abs(f - tap) / 5);
  return (
    <Stage s={s}>
      <Floor x={540} y={1190} w={520} k={k} />
      <Phone cx={540} cy={690} w={470} k={k} rz={-3}>
        {f < bm ? <Lock /> : null}
        <div style={{position: 'absolute', inset: 0, opacity: ease(f, bm, bm + 10)}}>
        <Screen bal={0} used={ok > 0 ? 5e6 * ok : 0} balColor={f > bh ? K.RED : K.INK}>
          {/* v6: theo lời — màn khoá → mở app ở «mở», gõ số tiền từ «bấm» tới «hết», bấm chuyển ở «chuyển» (K2 v6: màn đứng yên chờ nhịp) */}
          <div style={{opacity: 1 - ok, marginTop: 26, padding: '16px 22px', borderRadius: 18, border: `2px solid ${a(K.INK, f > bb ? 0.9 : 0.2)}`}}>
            <T size={20} w={600} color={K.DIM}>Số tiền chuyển</T>
            <T size={40} w={800} mono style={{marginTop: 4}}>{(() => {
              const n = Math.floor(clamp01((f - bb) / Math.max(1, bh - 6 - bb)) * 7);
              const v = n > 0 ? vnd(5 * 10 ** (n - 1)) : '';
              return `${v}${Math.floor(f / 8) % 2 && f < tap ? '|' : ' '} đ`;
            })()}</T>
          </div>
          <div style={{opacity: 1 - ok}}><Btn text="Chuyển tiền" press={press} /></div>
        </Screen>
        </div>
        <div style={{position: 'absolute', inset: 0, background: a('#FFFFFF', 0.96 * ok), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: ok}}>
          <div style={{width: 150, height: 150, borderRadius: 75, background: K.ACC, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, tap + 4)})`}}>
            <svg width="90" height="90" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#0B2642" strokeWidth="3" strokeLinecap="round" /></svg>
          </div>
          <T size={36} w={800} style={{marginTop: 30}}>Chuyển thành công</T>
          <T size={30} w={500} color={K.DIM} mono style={{marginTop: 10}}>5.000.000 đ</T>
        </div>
      </Phone>
      {/* ngón tay chạm */}
      <div style={{position: 'absolute', left: 540 - 40, top: 900, width: 80, height: 80, borderRadius: 40, border: `4px solid ${a(K.INK, 0.8)}`, opacity: press, transform: `scale(${1 + (1 - press) * 0.6})`}} />
      <MinhHoa />
    </Stage>
  );
};
const AppBao: S = ({s}) => {
  const f = useCurrentFrame();
  const k = pop(f, 0);
  const bb = beat(s, 'báo', 0, 0.15), b10 = beat(s, '10', 0, 0.7);
  return (
    <Stage s={s}>
      <Floor x={540} y={1190} w={520} k={k} />
      <Phone cx={540} cy={700} w={470} k={k} ry={10}>
        <Screen bal={0} used={10e6} />
        <Banner k={ease(f, bb, bb + 12)} title="Thông báo" body={`Bạn đã sử dụng ${f > b10 ? '10.000.000' : '...'} đ hạn mức thấu chi`} y={500} />
      </Phone>
      <MinhHoa />
    </Stage>
  );
};
const ImLang: S = ({s}) => {
  const f = useCurrentFrame();
  const day = 1 + Math.floor(ease(f, 0, s.dur - 6) * 29);
  return (
    <Stage s={s} tint={K.RED}>
      <Floor x={540} y={1190} w={520} />
      <Phone cx={540} cy={690} w={470} k={1} ry={-8}>
        <Lock time={`Ngày ${day}`} />
        <T size={28} w={500} color={K.DIM} style={{position: 'absolute', left: 0, right: 0, top: 480, textAlign: 'center'}}>Không có thông báo mới</T>
      </Phone>
    </Stage>
  );
};
const Stamp: React.FC<{k: number; text: string}> = ({k, text}) => (
  <div style={{position: 'absolute', left: 150, top: 560, padding: '20px 40px', border: `8px solid ${K.RED}`, borderRadius: 18, opacity: k,
    transform: `rotate(-12deg) scale(${lerp(1.8, 1, k)})`, background: a(K.RED, 0.08)}}>
    <T size={88} w={900} color={K.RED} style={{letterSpacing: 4}}>{text}</T>
  </div>
);
const TienAi = (mode: 'aotuong' | 'vay'): S => ({s}) => {
  const f = useCurrentFrame();
  const k = pop(f, 0);
  const bt = mode === 'vay' ? beat(s, 'vay', 0, 0.6) : beat(s, 'ảo', 0, 0.55);
  const st = pop(f, bt);
  return (
    <Stage s={s} tint={mode === 'vay' ? K.RED : K.GOLD}>
      <Floor x={540} y={1190} w={520} k={k} />
      <Phone cx={540} cy={690} w={470} k={k}>
        <Screen bal={40e6} used={10e6} label="Có thể dùng" balColor={K.GOLD}>
          <T size={30} w={600} color={K.DIM} style={{marginTop: 26, opacity: 1 - st}}>{mode === 'vay' ? '' : 'Tiền của mình?'}</T>
        </Screen>
      </Phone>
      {mode === 'vay' ? null : <Stamp k={st} text="ẢO TƯỞNG" />}{/* v7: «Tiền vay.» thành Cover Story serif sau điện thoại */}
      <MinhHoa />
    </Stage>
  );
};

export const KC_PHONE: Record<string, S> = {
  NhacIm: NhacNho('im'), NhacThe: NhacNho('nhac'), TheLuong, Lich3, NgayLuong, ThangNo,
  AppHanMuc, AppChuyen, AppBao, ImLang, AoTuong: TienAi('aotuong'), TienVay: TienAi('vay'),
};
