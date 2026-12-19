// Chạy thử cấu trúc skill con (18/12): vid1214 đoạn 6,6–23,5 s bản cắt.
// A-roll: hiệu ứng #16 Cover Story (17 hiệu ứng); B-roll: kit bylucus style 02 (ListingCard).
// Public dir: work/2026-12-14-vid-kiem-tien/render/thu-skillcon/public (aroll.mp4, matte.webm, logo/, fonts/, tick.wav, whoosh.wav)
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ListingCard, Plate} from '../bylucus/ListingCard';

export const VID1214_SKILLCON_FRAMES = Math.round(16.9 * 30);
const CUT = 4.45; // giây: hết câu «đội hình chuẩn chỉnh», cắt thẳng sang B-roll

const KEM = '#FDEFD6';
const fonts = `
@font-face{font-family:'LoraK';src:url(${staticFile('fonts/lora-var.ttf')}) format('truetype');font-weight:400 700;}
@font-face{font-family:'BVP';src:url(${staticFile('fonts/BeVietnamPro-SemiBold.ttf')}) format('truetype');font-weight:600;}
@font-face{font-family:'InterK';src:url(${staticFile('fonts/inter-var.ttf')}) format('truetype');font-weight:100 900;}
@font-face{font-family:'ISerifVN';src:url(${staticFile('fonts/InstrumentSerifVN-Italic.ttf')}) format('truetype');font-weight:400;font-style:italic;}`;
// v3 (18/12): chữ nhấn đổi Lora → Instrument Serif VN Italic (font gần tác giả, tự Việt hoá); phụ đề BVP → Inter (grotesk gần Neue Montreal).

// Phụ đề cụm 2–5 từ theo mốc lời (giây trong đoạn).
const CAP: [number, number, string][] = [
	[0.35, 1.72, 'Cái thứ nhất'],
	[1.72, 2.85, 'là phải build up được'],
	[2.85, 4.45, 'đội hình chuẩn chỉnh.'],
];

const ARoll: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = f / fps;
	const s1 = spring({frame: f - 2.9 * fps, fps, config: {damping: 14, stiffness: 110}});
	const s2 = spring({frame: f - 3.12 * fps, fps, config: {damping: 14, stiffness: 110}});
	const cap = CAP.find(([a, b]) => t >= a && t < b);
	const big = (txt: string, s: number, y: number) => (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: y,
				textAlign: 'center',
				fontFamily: 'ISerifVN',
				fontStyle: 'italic',
				fontWeight: 400,
				fontSize: 330,
				lineHeight: 1,
				letterSpacing: -8,
				color: KEM,
				opacity: s,
				transform: `translateY(${(1 - s) * 60}px) scale(${0.94 + 0.06 * s})`,
				textShadow: '0 10px 40px rgba(0,0,0,0.25)',
			}}
		>
			{txt}
		</div>
	);
	return (
		<AbsoluteFill>
			<OffthreadVideo src={staticFile('aroll.mp4')} muted />
			{/* lớp tối nhẹ phía trên để chữ kem nổi, không chạm mặt */}
			<AbsoluteFill style={{background: 'linear-gradient(rgba(20,8,10,0.45), rgba(20,8,10,0) 45%)', opacity: s1}} />
			{big('ĐỘI', s1, 150)}
			{big('HÌNH', s2, 530)}
			{/* người đứng trước chữ: lớp tách nền RVM */}
			<OffthreadVideo src={staticFile('matte.webm')} transparent muted />
			{cap && (
				<div style={{position: 'absolute', left: 90, right: 90, top: 1540, textAlign: 'center', fontFamily: 'InterK', fontWeight: 500, fontSize: 58, letterSpacing: -1, color: '#fff', textShadow: '0 3px 18px rgba(0,0,0,0.6)'}}>
					{cap[2]}
				</div>
			)}
		</AbsoluteFill>
	);
};

// Mặt tấm: giao diện dựng bằng mã từ chữ thật (không chụp màn hình).
const Face: React.FC<{logo: string; head: string; lines: string[]; mono?: boolean; tiles?: boolean}> = ({logo, head, lines, mono, tiles}) => (
	<div style={{padding: 34, height: '100%', boxSizing: 'border-box', color: '#ECEFF4', fontFamily: mono ? "Menlo, monospace" : 'InterK'}}>
		<div style={{display: 'flex', alignItems: 'center', gap: 18}}>
			<div style={{width: 72, height: 72, borderRadius: 18, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<Img src={staticFile(logo)} style={{width: 46, height: 46}} />
			</div>
			<div style={{fontSize: 40, fontWeight: 700, fontFamily: 'InterK'}}>{head}</div>
		</div>
		{tiles ? (
			<div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 30}}>
				{['#2D5BFF', '#FFB03A', '#3CC48A', '#E8564A', '#8A63FF', '#2FB7D6', '#F2D14B', '#C9CED8'].map((c, i) => (
					<div key={i} style={{height: 80, borderRadius: 12, background: c, opacity: 0.85}} />
				))}
			</div>
		) : (
			<div style={{marginTop: 26, display: 'flex', flexDirection: 'column', gap: 14}}>
				{lines.map((l, i) => (
					<div key={i} style={{fontSize: mono ? 24 : 26, color: i === 0 ? '#ECEFF4' : 'rgba(236,239,244,0.6)', background: mono ? 'transparent' : 'rgba(255,255,255,0.06)', borderRadius: 12, padding: mono ? 0 : '10px 16px'}}>
						{l}
					</div>
				))}
			</div>
		)}
	</div>
);

const P0 = CUT; // mốc B-roll tính từ CUT
const PLATES: Plate[] = [
	{at: 6.03 - P0, n: '01', name: 'Team · chỉ huy', sub: 'CLAUDE TEAM · OPUS', content: <Face logo="logo/logo-claude.svg" head="Team" lines={['Giao phiếu cho Pro, Gem', 'Duyệt kết quả', 'Báo anh Long']} />},
	{at: 8.27 - P0, n: '02', name: 'Pro · thợ VIP', sub: 'CLAUDE PRO', content: <Face logo="logo/logo-claude.svg" head="Pro" lines={['Nhận phiếu qua Telegram', 'Tự dựng, tự kiểm']} />},
	{at: 9.95 - P0, n: '03', name: 'Gem · thợ VIP', sub: 'GEMINI · KÉM PRO MỘT BẬC', content: <Face logo="logo/logo-gemini.svg" head="Gem" lines={[]} tiles />},
	{at: 14.4 - P0, n: '04', name: 'DSH · cơ khí', sub: 'DEEPSEEK FLASH · SCRIPT', content: <Face logo="logo/logo-deepseek-icon.svg" head="DSH" mono lines={['$ run-task.sh render', '✓ cắt · mux · render', '✓ chạy bộ kiểm']} />},
];

export const Vid1214SkillCon: React.FC = () => {
	const {fps} = useVideoConfig();
	const cutF = Math.round(CUT * fps);
	const f = useCurrentFrame();
	const tt = f / fps;
	const focus = tt > 15.9 ? 3 : tt > 11.7 && tt < 13.6 ? 2 : undefined; // «không VIP bằng Pro»: nhấn Gem; «cơ khí»: nhấn DSH
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<style>{fonts}</style>
			<Audio src={staticFile('aroll.mp4')} />
			<Sequence durationInFrames={cutF}>
				<ARoll />
			</Sequence>
			<Sequence from={cutF}>
				<ListingCard plates={PLATES} title="Đội hình SoKinL" meta="BẢN TÁCH LỚP · 4 VAI" focus={focus} />
			</Sequence>
			{/* SFX theo nghĩa: chữ bìa đáp, nhát cắt, mỗi tấm đáp */}
			<Sequence from={Math.round(2.95 * fps)}><Audio src={staticFile('tick.wav')} volume={0.5} /></Sequence>
			<Sequence from={cutF - 6}><Audio src={staticFile('whoosh.wav')} volume={0.55} /></Sequence>
			{PLATES.map((p, i) => (
				<Sequence key={i} from={cutF + Math.round((p.at + 0.32) * fps)}>
					<Audio src={staticFile('tick.wav')} volume={interpolate(i, [0, 3], [0.45, 0.6])} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
