// gu-kit · FSObject.tsx — FS3 (mục 3.11): MỘT vật thật trong thẻ bo góc trên nền tối.
// Vật thật = logo, ảnh chụp giao diện có ngày chụp, ảnh, clip (CỨNG: không dùng icon tự vẽ thay thế).
// Tách nền bằng viền sáng 1 px WARM_WHITE 12–20 % + bóng đổ mềm. Vào bằng outExpo, rồi trôi 2–3 % tới hết cảnh (CỨNG).
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {DarkStage, Depth, FSTitle} from './DarkStage';
import {GuWord} from './Text';
import {alpha, BLUR_PX, drift, EASE, MS, POS, ramp, useLook, W} from './tokens';

export type FSObjectProps = {
  id: string;
  lead?: GuWord[][]; // tiêu đề: dòng dẫn (lời nói)
  accent?: GuWord[][]; // tiêu đề: dòng đậm
  widthPct?: number; // bề ngang vật 0,5–0,8 W
  aspect?: number; // rộng / cao của thẻ
  radius?: number; // 12–32
  enter?: 'zoom' | 'grow'; // phóng 130 → 100 % kèm nhoè | mọc từ tâm. QUYẾT ĐỊNH CỦA FABLE: bỏ kiểu "trượt từ mép phải"
  // của P06-A17 vì đề bài cấm trượt từ ngoài khung; cần thì thêm sau khi anh duyệt.
  depth?: Depth;
  /** thêm 17/11 (P3): thời lượng vào (ms) cho cảnh ngắn — bản kế hoạch lượt 1 dòng 13: "≤ 250 ms vì cảnh 1,5 s".
   *  Không ghi = như cũ (phóng 600 ms, nhoè 400 ms). */
  enterMs?: number;
  /** thêm 17/11 (P3): toạ độ thẻ (px) khi bản kế hoạch ghi dải Y riêng (vd Y 36–72 %); không ghi = như cũ */
  top?: number;
  children: React.ReactNode; // vật thật (Img / OffthreadVideo / ARoll…), tự phủ kín thẻ
};

/** Thẻ vật thật dùng chung (FSObject, FSTwo, FSNodes kiểu thẻ): viền sáng 1 px + bóng mềm. */
export const ObjectCard: React.FC<{width: number; height: number; radius?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({width, height, radius = 28, style, children}) => {
  const look = useLook();
  return (
    <div
      style={{
        position: 'relative', width, height, borderRadius: radius, overflow: 'hidden',
        boxShadow: `0 0 0 1px ${alpha(look.WARM_WHITE, 0.16)}, 0 40px 90px ${alpha(look.WARM_BLACK, 0.8)}, 0 12px 28px ${alpha(look.WARM_BLACK, 0.5)}`,
        background: look.WARM_BLACK,
        ...style,
      }}
    >
      {children}
      {/* viền sáng nằm TRÊN vật để mép thẻ luôn rõ dù vật tối */}
      <div style={{position: 'absolute', inset: 0, borderRadius: radius, boxShadow: `inset 0 0 0 1px ${alpha(look.WARM_WHITE, 0.16)}`, pointerEvents: 'none'}} />
    </div>
  );
};

export const FSObject: React.FC<FSObjectProps> = ({id, lead, accent, widthPct = 0.7, aspect = 1, radius = 28, enter = 'zoom', depth, enterMs, top, children}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const [bandTop, bandBottom] = POS.fsObjectBand; // vật chính trong Y 33–78 %
  const maxH = bandBottom - bandTop;
  let w = Math.min(0.8, Math.max(0.5, widthPct)) * W;
  let h = w / aspect;
  if (h > maxH) {
    h = maxH;
    w = h * aspect;
  }
  const cy = top !== undefined ? top + h / 2 : Math.min(Math.max(POS.fsObjectY, bandTop + h / 2), bandBottom - h / 2);
  const p = ramp(frame, 0, enterMs ?? MS.objectIn, EASE.outExpo); // M04: động ngay khung đầu · vật lớn vào chỗ 600 ms outExpo
  const from = enter === 'zoom' ? 1.3 : 0.6;
  const scale = (from + (1 - from) * p) * drift(frame, durationInFrames); // M05: vào nhanh, hãm mạnh, rồi trôi
  const blur = enter === 'zoom' ? BLUR_PX * (1 - ramp(frame, 0, enterMs ?? 400, EASE.outExpo)) : 0;
  return (
    <DarkStage depth={depth} glowY={cy}>
      {/* M03: nền (khung 0) → vật (0–600 ms) → chữ theo lời */}
      <div style={{position: 'absolute', left: (W - w) / 2, top: cy - h / 2, transform: `scale(${scale})`, opacity: Math.min(1, p * 3), filter: blur > 0.05 ? `blur(${blur}px)` : undefined}}>
        <ObjectCard width={w} height={h} radius={radius}>
          {children}
        </ObjectCard>
      </div>
      <FSTitle id={`${id}-title`} lead={lead} accent={accent} />
    </DarkStage>
  );
};
