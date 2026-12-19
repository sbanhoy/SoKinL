// Style 02 · /LISTING-CARD (kit bylucus): các tấm xếp chồng trong phối cảnh, tách ra bằng spring,
// trôi nhẹ, nhãn số + leader line + dòng mono. Kit cứng cho B-roll/FS (anh Long chốt 18/12).
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export type Plate = {
	at: number; // giây (tính từ đầu cảnh) tấm rơi vào, khớp lúc lời gọi tên
	n: string;
	name: string;
	sub: string;
	content: React.ReactNode; // mặt tấm (UI dựng bằng mã)
};

const ORANGE = '#FF6A1A';
const INK = '#ECEFF4';
const MUTED = 'rgba(236,239,244,0.55)';
const BG = '#0B0D12';
const MONO = "Menlo, 'SF Mono', monospace";

const RX = 58; // độ
const RZ = -38;
const W = 560;
const H = 360;
const GAP = 250;

// Chiếu góc tấm (toạ độ cục bộ) ra màn hình, đúng thứ tự CSS `rotateX(RX) rotateZ(RZ)`.
const proj = (x: number, y: number) => {
	const a = (RZ * Math.PI) / 180;
	const b = (RX * Math.PI) / 180;
	const xr = x * Math.cos(a) - y * Math.sin(a);
	const yr = x * Math.sin(a) + y * Math.cos(a);
	return {x: xr, y: yr * Math.cos(b)};
};
const RIGHT = [proj(W / 2, -H / 2), proj(W / 2, H / 2), proj(-W / 2, -H / 2), proj(-W / 2, H / 2)].reduce((m, p) => (p.x > m.x ? p : m));

export const ListingCard: React.FC<{plates: Plate[]; title: string; meta: string; cx?: number; top?: number; focus?: number}> = ({
	plates,
	title,
	meta,
	cx = 400,
	top = 660,
	focus,
}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const t = frame / fps;
	const T = spring({frame: frame - 4, fps, config: {damping: 13, stiffness: 120}});
	const push = interpolate(frame, [0, 12 * fps], [1, 1.05]);

	// Khoảng cách chồng tăng dần khi thêm tấm: kéo ra bằng spring có vượt nhẹ.
	const placed = plates.map((p, i) => {
		const s = spring({frame: frame - p.at * fps, fps, config: {damping: 11, stiffness: 90, mass: 0.9}});
		return {p, i, s};
	});

	return (
		<AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
			{/* nền: lưới chấm trôi chậm + quầng */}
			<AbsoluteFill
				style={{
					backgroundImage: 'radial-gradient(rgba(236,239,244,0.10) 1.4px, transparent 1.6px)',
					backgroundSize: '36px 36px',
					backgroundPosition: `${frame * 0.25}px ${frame * 0.4}px`,
				}}
			/>
			<AbsoluteFill style={{background: `radial-gradient(ellipse 60% 40% at ${cx}px ${top + 500}px, rgba(255,106,26,0.10), transparent 70%)`}} />

			<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: `${cx}px ${top + 400}px`}}>
				{/* giàn: khung viền mờ của mọi tấm có sẵn từ đầu cảnh, tấm rơi đúng vào chỗ */}
				{placed.map(({i, s}) => {
					const g = spring({frame: frame - i * 3, fps, config: {damping: 16, stiffness: 120}});
					return (
						<div
							key={`g${i}`}
							style={{
								position: 'absolute',
								left: cx,
								top: top + i * GAP + Math.sin(t * 1.3 + i * 1.7) * 7,
								width: W,
								height: H,
								transform: `translate(-50%,-50%) rotateX(${RX}deg) rotateZ(${RZ}deg)`,
								borderRadius: 26,
								border: '2px dashed rgba(236,239,244,0.22)',
								opacity: g * (1 - s),
							}}
						/>
					);
				})}
				{placed.map(({p, i, s}) => {
					if (s <= 0.001) return null;
					const float = Math.sin(t * 1.3 + i * 1.7) * 7;
					const y = top + i * GAP + (1 - s) * -160 + float;
					const blur = interpolate(s, [0, 0.8], [18, 0], {extrapolateRight: 'clamp'});
					const dim = focus !== undefined && focus !== i ? 0.45 : 1;
					const ax = cx + RIGHT.x;
					const ay = y + RIGHT.y;
					const L = spring({frame: frame - (p.at + 0.25) * fps, fps, config: {damping: 12, stiffness: 140}});
					const lx = 735;
					const ly = ay - 20;
					return (
						<React.Fragment key={i}>
							{/* bóng tấm */}
							<div
								style={{
									position: 'absolute',
									left: cx,
									top: y + 40,
									width: W,
									height: H,
									transform: `translate(-50%,-50%) rotateX(${RX}deg) rotateZ(${RZ}deg)`,
									background: 'rgba(0,0,0,0.55)',
									filter: 'blur(26px)',
									opacity: s * 0.8,
									borderRadius: 26,
								}}
							/>
							<div
								style={{
									position: 'absolute',
									left: cx,
									top: y,
									width: W,
									height: H,
									transform: `translate(-50%,-50%) rotateX(${RX}deg) rotateZ(${RZ}deg)`,
									borderRadius: 26,
									overflow: 'hidden',
									border: `2px solid ${focus === i ? ORANGE : 'rgba(236,239,244,0.28)'}`,
									background: '#151922',
									filter: `blur(${blur}px) brightness(${dim})`,
									opacity: Math.min(1, s * 1.4),
									boxShadow: focus === i ? `0 0 0 6px rgba(255,106,26,0.18)` : undefined,
								}}
							>
								{p.content}
							</div>
							{/* leader line + nhãn */}
							<svg style={{position: 'absolute', inset: 0}} width={width} height={height}>
								<polyline
									points={`${ax},${ay} ${ax + (lx - 12 - ax) * L},${ay - 20 * L}`}
									fill="none"
									stroke={INK}
									strokeOpacity={0.7 * dim}
									strokeWidth={1.6}
								/>
								<circle cx={ax} cy={ay} r={5 * L} fill={focus === i ? ORANGE : INK} />
							</svg>
							<div style={{position: 'absolute', left: lx, top: ly - 44, opacity: L * dim, transform: `translateX(${(1 - L) * 24}px)`}}>
								<span style={{fontFamily: MONO, fontSize: 22, color: BG, background: ORANGE, padding: '3px 9px', borderRadius: 5}}>{p.n}</span>
								<div style={{fontFamily: 'InterK, sans-serif', fontSize: 44, fontWeight: 750, color: INK, marginTop: 8, whiteSpace: 'nowrap'}}>{p.name}</div>
								<div style={{fontFamily: MONO, fontSize: 19, color: MUTED, marginTop: 4, whiteSpace: 'nowrap'}}>{p.sub}</div>
							</div>
						</React.Fragment>
					);
				})}
			</AbsoluteFill>

			{/* tiêu đề */}
			<div style={{position: 'absolute', top: 170, left: 80, right: 80, opacity: T, transform: `translateY(${(1 - T) * 26}px)`}}>
				<div style={{fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: ORANGE}}>{meta}</div>
				<div style={{height: 1, background: 'rgba(236,239,244,0.2)', margin: '18px 0', width: `${T * 100}%`}} />
				<div style={{fontFamily: 'InterK, sans-serif', fontSize: 64, fontWeight: 800, color: INK, letterSpacing: -1.5}}>{title}</div>
			</div>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 58%, rgba(0,0,0,0.7) 100%)', pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};
