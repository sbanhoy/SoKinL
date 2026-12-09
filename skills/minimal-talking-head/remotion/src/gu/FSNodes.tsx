// gu-kit · FSNodes.tsx — FS4 (mục 3.12): một vật ở giữa + ≤ 6 nút, quan hệ nhiều ↔ một.
// Đối xứng qua X 50 %; hàng nút Y ~37 %; vật giữa rộng 24–40 % W ở Y 40–58 %; đường nối 2 px chụm về một điểm.
// Nút bật so le 100 ms (phóng 90 → 100 % + mờ → rõ 200 ms); đường nối vẽ 300 ms; cả cụm phóng 150 → 100 % trong
// 500 ms outExpo rồi lùi chậm tiếp. Biến thể '3d': khối cầu đổ bóng của bản gốc, shading ACCENT_BRIGHT → ACCENT_DARK —
// chỉ dùng khi MỖI khối là một thành phần của điều đang nói (TUỲ CHỌN, diễn giải anh chưa xác nhận).
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {DarkStage, Depth, FSTitle} from './DarkStage';
import {GuText, GuWord} from './Text';
import {alpha, EASE, FONT, fr, MS, ramp, TYPE, useLook, W} from './tokens';

/** Khối cầu 3D đổ bóng (bản gốc: "3D-shaded floating spheres with cast drop shadows"). Chỉ dùng 4 token. */
export const Sphere: React.FC<{d: number; shadow?: boolean}> = ({d, shadow = true}) => {
  const look = useLook();
  return (
    <div style={{position: 'relative', width: d, height: d}}>
      {shadow ? (
        <div style={{position: 'absolute', left: d * 0.08, top: d * 1.06, width: d * 0.84, height: d * 0.2, borderRadius: '50%', background: alpha(look.WARM_BLACK, 0.85), filter: `blur(${Math.round(d * 0.11)}px)`}} />
      ) : null}
      <div
        style={{
          position: 'absolute', inset: 0, borderRadius: '50%',
          background: `radial-gradient(circle at 34% 28%, ${look.ACCENT_BRIGHT} 0%, ${look.ACCENT_DARK} 58%, ${look.WARM_BLACK} 118%)`,
          boxShadow: `inset ${-d * 0.05}px ${-d * 0.07}px ${d * 0.16}px ${alpha(look.WARM_BLACK, 0.55)}, 0 ${d * 0.1}px ${d * 0.3}px ${alpha(look.WARM_BLACK, 0.6)}`,
        }}
      />
      {/* điểm sáng */}
      <div style={{position: 'absolute', left: d * 0.2, top: d * 0.13, width: d * 0.3, height: d * 0.2, borderRadius: '50%', background: alpha(look.WARM_WHITE, 0.42), filter: `blur(${Math.round(d * 0.07)}px)`}} />
    </div>
  );
};

export type FSNode = {label?: string; node?: React.ReactNode; atMs?: number}; // node = vật THẬT (logo, ảnh); bỏ trống ở kiểu '3d'
export type FSNodesProps = {
  id: string;
  lead?: GuWord[][];
  accent?: GuWord[][];
  variant?: '3d' | 'real';
  nodes: FSNode[]; // ≤ 6
  center?: React.ReactNode; // vật giữa THẬT; bỏ trống ở kiểu '3d' = khối cầu lớn
  centerLabel?: string; // nhãn dưới, Y 69–75 %
  depth?: Depth;
};

const NODE_Y = 760; // QUYẾT ĐỊNH CỦA FABLE: hàng nút ở Y 39,6 % (Rule Book ~37 %) để nhãn nút không chạm tiêu đề Y 19–36 %
const CENTER_Y = 1085; // vật giữa tâm Y 56,5 % (dải 40–58 %)

export const FSNodes: React.FC<FSNodesProps> = ({id, lead, accent, variant = '3d', nodes, center, centerLabel, depth}) => {
  const look = useLook();
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  if (nodes.length > 6) console.warn(`gu-kit FS4: "${id}" có ${nodes.length} nút (> 6)`);
  const list = nodes.slice(0, 6);
  const n = list.length;
  const d = n <= 4 ? 132 : 104; // cỡ nút
  const cd = 0.3 * W; // vật giữa 30 % W (24–40 %)
  const span = Math.min(W - 2 * 160, (n - 1) * 250);
  const xs = list.map((_, i) => (n === 1 ? W / 2 : W / 2 - span / 2 + (span * i) / (n - 1)));
  const meet: [number, number] = [W / 2, CENTER_Y - cd / 2 - 22]; // điểm chụm
  // cả cụm phóng 150 → 100 % trong 500 ms outExpo, rồi lùi chậm tiếp 2,5 % (P10-A13)
  const zin = 1.5 - 0.5 * ramp(frame, 0, MS.graphicZoom, EASE.outExpo);
  const zout = 1 - 0.025 * Math.min(1, frame / Math.max(1, durationInFrames - 1));
  const t0 = (i: number) => Math.round(list[i].atMs !== undefined ? fr(list[i].atMs!) : fr(200 + i * MS.stagger)); // so le 100 ms hoặc theo lời
  return (
    <DarkStage depth={depth} glowY={CENTER_Y - 60} glowW={0.78}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zin * zout})`, transformOrigin: `50% ${((NODE_Y + CENTER_Y) / 2 / 1920) * 100}%`}}>
        <svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          {xs.map((x, i) => {
            const y0 = NODE_Y + d / 2 + 14;
            const my = (y0 + meet[1]) / 2;
            const dr = ramp(frame, t0(i) + Math.round(fr(MS.itemIn)), MS.nodeLine); // đường nối vẽ 300 ms sau khi nút bật
            return (
              <path key={i} d={`M ${x} ${y0} C ${x} ${my + 30}, ${meet[0]} ${my - 30}, ${meet[0]} ${meet[1]}`} fill="none" stroke={alpha(look.WARM_WHITE, 0.6)} strokeWidth={2} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - dr} />
            );
          })}
        </svg>
        {/* vật giữa: có từ đầu (M03: vật trước, nhãn sau) */}
        <div style={{position: 'absolute', left: W / 2 - cd / 2, top: CENTER_Y - cd / 2, width: cd, height: cd, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          {center ?? <Sphere d={cd} />}
        </div>
        {xs.map((x, i) => {
          const pop = ramp(frame, t0(i), MS.itemIn);
          return (
            <div key={i} style={{position: 'absolute', left: x - d / 2, top: NODE_Y - d / 2, width: d, height: d, opacity: pop, transform: `scale(${0.9 + 0.1 * pop})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              {list[i].node ?? (variant === '3d' ? <Sphere d={d} /> : null)}
            </div>
          );
        })}
      </div>
      {xs.map((x, i) =>
        list[i].label ? (
          <div key={i} style={{position: 'absolute', left: x - 150, width: 300, top: NODE_Y - d / 2 - 62, textAlign: 'center'}}>
            <GuText id={`${id}-n${i}`} role="label" size={TYPE.role} font="body" weight={FONT.strongWeight} dim={0.7} upper tracking="0.05em" text={list[i].label!} inFrame={t0(i)} shadow={false} />
          </div>
        ) : null,
      )}
      {centerLabel ? (
        <div style={{position: 'absolute', left: 0, width: W, top: 1340, textAlign: 'center'}}>
          <GuText id={`${id}-center`} role="label" size={TYPE.label} font="body" weight={FONT.strongWeight} upper tracking="0.06em" text={centerLabel} inFrame={t0(n - 1) + Math.round(fr(MS.itemIn + MS.nodeLine))} shadow={false} />
        </div>
      ) : null}
      <FSTitle id={`${id}-title`} lead={lead} accent={accent} centerY={470} />
    </DarkStage>
  );
};
