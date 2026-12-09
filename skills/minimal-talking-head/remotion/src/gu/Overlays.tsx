// gu-kit · Overlays.tsx — lớp trên A-roll và thẻ chuyển ý.
// BehindSubjectText = IMG2 (mục 3.8): cảnh nền → chữ → chủ thể đã tách nền. Tối đa 2 lần mỗi video.
// FloatingCard = BODY biến thể 8 (mục 3.2): "bảng nổi" kính mờ trên A-roll, chừa trọn mặt (anh ghi ở P05-A04).
// TransitionCard = T04: thẻ chuyển ý 0,5–1,0 s, tối đa 2 lần mỗi video.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ARoll, PersonLayer} from './Footage';
import {GuText} from './Text';
import {alpha, drift, FONT, fr, MS, ramp, SAFE, TYPE, useLook, W, wordFrame, wordOpacity} from './tokens';

/** Chữ / số "ma" sau người. Chủ thể che ≤ 30 % chữ và chữ vẫn đọc được; giữ ≥ 0,5 s (Q31).
 *  Chỉ MỘT từ đích hoặc MỘT con số. Lớp người (person.webm) phải cùng số khung, cùng punch với A-roll. */
export const BehindSubjectText: React.FC<{
  id: string;
  text: string;
  size?: number; // 420–620 (F07)
  x?: number; // tâm X của chữ, px
  y?: number; // tâm Y của chữ, px
  atMs?: number; // bật đúng lúc nói (S02)
  aroll?: string;
  person?: string;
  startFrom?: number;
  punch?: number;
  children?: React.ReactNode; // lớp trên cùng: chuyển sắc đáy + khối chữ lời nói
}> = ({id, text, size = TYPE.ghost, x = W / 2, y = 420, atMs = 0, aroll = 'aroll.mp4', person = 'person.webm', startFrom = 0, punch = 1, children}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t0 = wordFrame(atMs);
  return (
    <AbsoluteFill>
      <ARoll src={aroll} startFrom={startFrom} punch={punch} />
      {/* chữ là hoạ tiết: được tràn mép có chủ ý (V03) nên gắn cờ bleed; trôi 3 % tới hết cảnh */}
      <div style={{position: 'absolute', left: x - W, width: 2 * W, top: y - size / 2, height: size, textAlign: 'center', opacity: wordOpacity(frame, t0), transform: `scale(${drift(frame, durationInFrames, 0.03)})`}}>
        <GuText id={`${id}-ghost`} role="ghost" size={size} font="accent" lineHeight={1} tracking="-0.04em" text={text} inFrame={t0} bleed behindSubject shadow={false} />
      </div>
      <PersonLayer src={person} startFrom={startFrom} punch={punch} />
      {children}
    </AbsoluteFill>
  );
};

/** "Bảng nổi": cột thẻ kính mờ liệt kê ≤ 4 mục, mỗi mục bật đúng lúc nói mục đó (bảng 5.2 "Liệt kê N mục").
 *  Đặt ở vùng không có mặt: mép trên ≥ cằm + 40 px (V04), mép dưới ≤ Y 76 % (V02). Thay cho khối chữ của đoạn đó. */
export const FloatingCard: React.FC<{
  id: string;
  /** Thêm 30/11 (P3 lượt 2): `badge` = số thứ tự nhỏ bên trái (vd "1"); `textAtMs` = chữ của mục vào muộn hơn hàng (mặc định cùng lúc);
   *  `h` = chiều cao riêng của hàng (mục nhiều dòng, chữ có \n). Mặc định giữ hình cũ. */
  items: {text: string; atMs?: number; badge?: string; textAtMs?: number; h?: number}[];
  x?: number;
  top: number; // mép trên của cột, px
  width?: number;
  /** Thêm 30/11 (P3 lượt 2): cỡ chữ (mặc định TYPE.label 38), độ đặc nền WARM_BLACK (mặc định 0,42), % trôi tới hết cảnh (mặc định 0,02),
   *  chiều cao hàng mặc định (84), tắt dần 100 ms cuối cảnh khi `fadeOutMs` > 0. */
  size?: number;
  bgAlpha?: number;
  driftPct?: number;
  rowH?: number;
  fadeOutMs?: number;
  /** Thêm 30/11 (v5): khe giữa các hàng (mặc định 12). */
  gap?: number;
}> = ({id, items, x = SAFE.left, top, width = 500, size = TYPE.label, bgAlpha = 0.42, driftPct = 0.02, rowH = 84, fadeOutMs = 0, gap = 12}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  if (items.length > 4) console.warn(`gu-kit: bảng nổi "${id}" có ${items.length} mục (> 4)`);
  const ROW = rowH, GAP = gap; // QUYẾT ĐỊNH CỦA FABLE: hàng cao 84 px, khe 12 px, bo 20 px, kính mờ nhoè 22 px (Rule Book chỉ ghi "thẻ kính mờ")
  const bottom = top + items.reduce((a, it) => a + (it.h ?? ROW), 0) + (items.length - 1) * GAP;
  if (bottom > SAFE.speechMaxY) console.warn(`gu-kit V02: bảng nổi "${id}" mép dưới ${bottom} > ${SAFE.speechMaxY}`);
  const starts = items.map((it, i) => Math.round(fr(it.atMs ?? i * 600)));
  const active = starts.reduce((acc, s, i) => (frame >= s ? i : acc), -1); // mục vừa nói: mang vạch màu nhấn
  return (
    <div style={{position: 'absolute', left: x, top, width, transform: `scale(${drift(frame, durationInFrames, driftPct)})`, transformOrigin: '0% 50%', opacity: fadeOutMs > 0 ? 1 - ramp(frame, durationInFrames - fr(fadeOutMs), fadeOutMs, (t) => t) : 1}}>
      {items.map((it, i) => {
        const p = ramp(frame, starts[i], MS.itemIn); // phóng 90 → 100 % + mờ → rõ 200 ms
        return (
          <div
            key={i}
            style={{
              position: 'relative', height: it.h ?? ROW, marginBottom: GAP, borderRadius: 20, overflow: 'hidden', opacity: p, transform: `scale(${0.9 + 0.1 * p})`, transformOrigin: '0% 50%',
              background: alpha(look.WARM_BLACK, bgAlpha), backdropFilter: 'blur(22px)', WebkitBackdropFilter: 'blur(22px)',
              boxShadow: `inset 0 0 0 1px ${alpha(look.WARM_WHITE, 0.16)}, 0 18px 40px ${alpha(look.WARM_BLACK, 0.35)}`,
              display: 'flex', alignItems: 'center', paddingLeft: 34,
            }}
          >
            {/* đúng 1 chi tiết màu nhấn: vạch 4 px ở mục đang nói (cùng mô-típ với thẻ tên) */}
            <div style={{position: 'absolute', left: 0, top: 18, bottom: 18, width: 4, background: look.ACCENT_BRIGHT, opacity: i === active ? 1 : 0}} />
            {it.badge ? (
              <div style={{width: 44, marginLeft: -6, marginRight: 10, display: 'flex', justifyContent: 'center'}}>
                <GuText id={`${id}-badge${i}`} role="label" size={size + 6} font="accent" lineHeight={1} tracking="0em" text={it.badge} inFrame={starts[i]} shadow={false} />
              </div>
            ) : null}
            <GuText id={`${id}-item${i}`} role="label" size={size} font="body" weight={i === active ? FONT.strongWeight : FONT.leadWeightBusy} dim={i === active ? undefined : 0.7} tracking="-0.01em" lineHeight={it.text.includes('\n') ? 1.25 : undefined} text={it.text} inFrame={it.textAtMs !== undefined ? Math.round(fr(it.textAtMs)) : starts[i]} shadow={false} align="left" />
          </div>
        );
      })}
    </div>
  );
};

/** Thẻ chuyển ý (T04): toàn khung ACCENT_DARK phẳng + quầng tối elip mềm, 1 dòng CHỮ HOA nhỏ 38 px ở tâm,
 *  có ngay khung đầu, đứng yên 0,5–1,0 s, cắt cứng vào/ra. */
export const TransitionCard: React.FC<{id: string; text: string}> = ({id, text}) => {
  const look = useLook();
  return (
    <AbsoluteFill style={{background: look.ACCENT_DARK}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 78% 62% at 50% 50%, ${alpha(look.WARM_BLACK, 0)} 0%, ${alpha(look.WARM_BLACK, 0.28)} 55%, ${alpha(look.WARM_BLACK, 0.78)} 100%)`}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        {/* QUYẾT ĐỊNH CỦA FABLE: chữ HOA nhỏ giãn +8 % (F11 chỉ nói chữ dẫn và chữ nhấn; chữ hoa nhỏ khít thì khó đọc) */}
        <GuText id={`${id}-text`} role="label" size={TYPE.label} font="body" weight={FONT.strongWeight} upper tracking="0.08em" text={text} shadow={false} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
