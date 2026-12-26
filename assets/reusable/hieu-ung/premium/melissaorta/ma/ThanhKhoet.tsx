// ThanhKhoet.tsx: kiểu «knockout-bar-behind-head» (mốc 041, khớp 91). Thanh trắng ngang tầm mắt, chữ khoét thủng nhìn xuyên ra nền.
// Đặt sau lớp người: đầu người chen giữa hai từ. Nền sau thanh phải tối hơn hẳn trắng, nếu không chữ chìm.
import React, { useId } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { VAI, doChu, useFontSan } from "./phong";

export type ThanhKhoetProps = { trai: string; phai?: string; x: number; y: number; rong: number; cao?: number; bd: number; kt?: number; /** độ đậm góc phải; nền xám giữa thì hạ còn 0,35 */ gocPhai?: number };
const kep01 = (v: number) => Math.min(1, Math.max(0, v));

/** Cỡ chữ và chân chữ sao cho hai từ nằm gọn trong thanh cả bề ngang lẫn bề cao (Ỗ, Ậ cao gấp rưỡi chữ thường): đo mực thật rồi canh giữa. */
const vuaThanh = (trai: string, phai: string, rong: number, cao: number) => {
  const thu = [trai, phai].filter(Boolean).map((s) => doChu(s, "thanh", 100));
  const tren = Math.max(...thu.map((d) => Math.max(...d.cot.tren))) / 100;
  const duoi = Math.max(0, ...thu.map((d) => Math.max(...d.cot.duoi))) / 100;
  const ngang = thu.reduce((t, d) => t + d.rong / 100, 0);
  const co = Math.min(0.8 * cao, (0.86 * cao) / (tren + duoi), (rong - (phai ? 0.98 : 0.48) * cao) / ngang);
  if (co < 0.4 * cao) throw new Error(`ThanhKhoet: «${trai} ${phai}» quá dài cho thanh ${rong} px`);
  return { co, chan: cao / 2 + ((tren - duoi) * co) / 2 };
};

export const ThanhKhoet: React.FC<ThanhKhoetProps> = ({ trai, phai = "", x, y, rong, cao = 132, bd, kt, gocPhai = 0.62 }) => {
  const id = "tk" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const { fps } = useVideoConfig();
  const f = useCurrentFrame();
  const san = useFontSan();
  const k = ((f - bd) * 30) / fps;
  const g = kt === undefined ? 0 : ((f - kt) * 1000) / fps; // ms kể từ lúc ra
  if (!san || k < 0 || g >= 267) return null;
  const [a, b] = [trai.normalize("NFC"), phai.normalize("NFC")];
  const { co, chan } = vuaThanh(a, b, rong, cao);
  const moCao = Math.min(cao, k < 1 ? 3 : k < 2 ? 14 : cao - cao * 0.61 * Math.pow(0.6, k - 2)); // 3, 14, rồi phanh dài; nở từ đường giữa
  const day = (tre: number) => cao * 0.56 * Math.pow(1 - kep01((k - tre) / 12), 2);
  const v = VAI.thanh;
  const kieu: React.CSSProperties = { fontFamily: v.ho, fontWeight: v.net, fontSize: co, letterSpacing: `${v.gian}em` };
  const cx = rong - 1.25 * cao; const cy = 0.036 * cao; // tâm dải xám chéo góc phải, tính theo chiều cao thanh
  return (
    <svg width={rong} height={cao} viewBox={`0 0 ${rong} ${cao}`} style={{ position: "absolute", left: x, top: y, opacity: g > 0 ? 1 - Math.pow(g / 267, 1.4) : 1 }}>
      <defs>
        <linearGradient id={`${id}a`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0.22 * cao} y2={0.55 * cao}>
          {[[0, 0.31], [0.25, 0.2], [0.55, 0.09], [1, 0]].map(([o, m]) => <stop key={o} offset={o} stopColor="#000" stopOpacity={m} />)}
        </linearGradient>
        <linearGradient id={`${id}b`} gradientUnits="userSpaceOnUse" x1={cx - 0.148 * cao} y1={cy + 0.215 * cao} x2={cx + 0.148 * cao} y2={cy - 0.215 * cao}>
          {[0, 0.2, 0.4, 0.5, 0.6, 0.8, 1].map((q) => <stop key={q} offset={q} stopColor="#000" stopOpacity={gocPhai * q * q * (3 - 2 * q)} />)}
        </linearGradient>
        <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={rong} height={cao}>
          <rect x={0} y={(cao - moCao) / 2} width={rong} height={moCao} fill="#fff" />
          <text x={0.24 * cao} y={chan + day(0)} fill="#000" style={kieu}>{a}</text>
          {b ? <text x={rong - 0.24 * cao - doChu(b, "thanh", co).rong} y={chan + day(3)} fill="#000" style={kieu}>{b}</text> : null}
        </mask>
      </defs>
      <g mask={`url(#${id})`}>
        <rect width={rong} height={cao} fill="#fff" /><rect width={rong} height={cao} fill={`url(#${id}a)`} /><rect width={rong} height={cao} fill={`url(#${id}b)`} />
      </g>
    </svg>
  );
};
