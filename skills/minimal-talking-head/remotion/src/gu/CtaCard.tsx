// gu-kit · CtaCard.tsx — thẻ kết / CTA (T07, anh chốt 16/11: "thiết kế CTA cũng cần hoà hợp tổng thể với video").
// Nền = đúng DarkStage của video (L07 + cùng lớp chiều sâu L08); chữ = 2 họ font của video; đúng 1 chi tiết màu nhấn
// giống chi tiết ở thẻ tên (vạch 4 px). Dài 2,0–3,0 s, cắt cứng vào, hết là hết video, không mờ dần (Q34).
// Bố cục: căn giữa X 50 %; dòng kêu gọi ≤ 6 từ, 82 px, Y 40–48 %; dòng liên hệ 44–60 px, Y 52–58 %; không gì dưới Y 76 %.
// Chuyển động: nền có ngay khung đầu; chữ mờ → rõ 150 ms từng dòng, so le 100 ms; vạch vẽ 300 ms outCubic; rồi trôi 2–3 %.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {DarkStage, Depth} from './DarkStage';
import {AccentRule} from './FSNumber';
import {GuText} from './Text';
import {drift, DRIFT, FONT, fr, MS, POS, TYPE, W} from './tokens';

const CALL_LH = 1.12;
export const CtaCard: React.FC<{
  id: string;
  /** Dòng kêu gọi, mỗi phần tử một dòng (≤ 2 dòng; dài quá 864 px thì TÁCH DÒNG, không thu nhỏ dưới 64 px của F07). */
  call: string[];
  contact: string; // vd "Zalo 0933.522.175 · Long" — chỉ hiện trên màn hình, lời đọc không đọc số ('' = chưa có: bỏ dòng)
  note?: string; // vd "link giới thiệu" (luật xưởng)
  depth?: Depth;
  /** thêm 17/11 (P3): thu 102 → 100 % tới hết (bản kế hoạch lượt 1) thay vì phóng 100 → 102,5 % */
  shrink?: boolean;
}> = ({id, call, contact, note, depth, shrink}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const dz = drift(frame, durationInFrames);
  const callH = call.length * TYPE.fsTitle * CALL_LH;
  const callTop = POS.ctaCallY - callH / 2; // tâm Y 44 %
  // QUYẾT ĐỊNH CỦA FABLE: vạch ngang 120 × 4 px nằm giữa 2 dòng (cùng độ dày với vạch thẻ tên); dòng kêu gọi 2 dòng
  // thì vạch và dòng liên hệ lùi xuống theo, dòng liên hệ vẫn trong Y 52–58 %.
  const ruleY = callTop + callH + 30;
  const contactTop = Math.max(POS.ctaContactY - (TYPE.contact * 1.2) / 2, ruleY + 34);
  const step = Math.round(fr(MS.stagger));
  const n = call.length;
  return (
    <DarkStage depth={depth} glowY={(POS.ctaCallY + POS.ctaContactY) / 2}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${shrink ? 2 + DRIFT - dz : dz})`, transformOrigin: '50% 49%'}}>
        <div style={{position: 'absolute', left: 0, width: W, top: callTop, textAlign: 'center'}}>
          {call.map((line, i) => (
            <div key={i} style={{height: TYPE.fsTitle * CALL_LH}}>
              <GuText id={`${id}-call${i || ''}`} role="cta" size={TYPE.fsTitle} font="accent" lineHeight={CALL_LH} text={line} inFrame={i * step} shadow={false} />
            </div>
          ))}
        </div>
        <AccentRule x={W / 2 - 60} y={ruleY} startFrame={n * step} origin="center" />
        {contact ? (
          <div style={{position: 'absolute', left: 0, width: W, top: contactTop, textAlign: 'center'}}>
            <GuText id={`${id}-contact`} role="contact" size={TYPE.contact} font="body" weight={FONT.leadWeightBusy} tracking="-0.01em" text={contact} inFrame={(n + 1) * step} shadow={false} />
          </div>
        ) : null}
        {note ? (
          <div style={{position: 'absolute', left: 0, width: W, top: contactTop + TYPE.contact * 1.2 + 14, textAlign: 'center'}}>
            <GuText id={`${id}-note`} role="caption" size={TYPE.role} font="body" weight={FONT.leadWeightBusy} dim={0.6} tracking="0em" text={note} inFrame={(n + 2) * step} shadow={false} />
          </div>
        ) : null}
      </div>
    </DarkStage>
  );
};
