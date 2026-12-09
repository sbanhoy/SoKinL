// gu-kit · NameCard.tsx — thẻ tên SPK (mục 3.13): KHÔNG hộp nền, căn trái X 86 px, Y 63–75 %,
// đúng MỘT chi tiết màu nhấn = vạch dọc 4 px cao bằng 2 dòng, chữ lộ ra từ sau vạch bằng mặt nạ 500 ms outCubic.
// Mỗi người nói đúng 1 lần, hiện 2,5–3,5 s (Q06, Q07). Ra: mất theo điểm cắt (M02).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useGraphicLayer} from './manifest';
import {GuText} from './Text';
import {fr, FONT, MS, POS, ramp, TYPE, useLook} from './tokens';

const NAME_LH = 1.1;
const ROLE_LH = 1.3;
const BAR_W = 4; // 3.13: vạch dọc 4 px
const BAR_GAP = 20; // QUYẾT ĐỊNH CỦA FABLE: chữ cách vạch 20 px (Rule Book không ghi)
export const NAME_CARD_H = TYPE.name * NAME_LH + TYPE.role * ROLE_LH; // ≈ 102 px

/** Tâm Y cho thẻ tên khi phải nằm dưới một khối chữ (HOOK: hai lớp chữ không chồng nhau, mục 3.1). */
export const nameCardY = (speechBottom?: number) => {
  const want = speechBottom === undefined ? POS.nameY : Math.max(POS.nameY, speechBottom + 28 + NAME_CARD_H / 2);
  return Math.min(want, POS.nameBand[1] - NAME_CARD_H / 2); // không quá Y 75 % (V02)
};

export const NameCard: React.FC<{
  id: string;
  name: string;
  title: string; // chức danh
  centerY?: number;
  x?: number;
  startFrame?: number;
  /** thêm 17/11 (P3): vạch có sẵn từ khung đầu (bản kế hoạch lượt 1: "vạch có ngay khung 0") */
  barInstant?: boolean;
}> = ({id, name, title, centerY = POS.nameY, x = POS.nameX, startFrame = 0, barInstant}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const barRef = useGraphicLayer(`${id}-bar`, 'name-bar'); // thêm 17/11: Q06 đọc mép trái vạch từ manifest.graphics
  const bar = barInstant ? 1 : ramp(frame, startFrame, MS.strokeShort); // M03: vạch vào trước
  const t0 = startFrame + fr(MS.bgBeforeText); // chữ sau ~100 ms
  const reveal = ramp(frame, t0, MS.nameReveal); // 500 ms outCubic
  return (
    <div style={{position: 'absolute', left: x, top: centerY - NAME_CARD_H / 2, height: NAME_CARD_H, display: 'flex'}}>
      <div
        ref={barRef}
        style={{
          width: BAR_W, height: NAME_CARD_H - 12, marginTop: 6, background: look.ACCENT_BRIGHT,
          transform: `scaleY(${bar})`, transformOrigin: '50% 0%',
        }}
      />
      {/* mặt nạ: mép trái trùng vạch, chữ trượt ra từ sau vạch */}
      <div style={{overflow: 'hidden', paddingLeft: BAR_GAP, paddingRight: 24, marginRight: -24}}>
        <div style={{transform: `translateX(${-(1 - reveal) * 105}%)`, display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
          <GuText id={`${id}-name`} role="name" size={TYPE.name} font="body" weight={FONT.strongWeight} lineHeight={NAME_LH} text={name} align="left" inFrame={Math.round(t0)} />
          {/* L09: nhãn phụ WARM_WHITE độ rõ 50–70 % */}
          <GuText id={`${id}-role`} role="role" size={TYPE.role} font="body" weight={FONT.leadWeightBusy} lineHeight={ROLE_LH} tracking="0em" dim={0.7} text={title} align="left" inFrame={Math.round(t0)} />
        </div>
      </div>
    </div>
  );
};
