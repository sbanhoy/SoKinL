// DemSo.tsx: kiểu «count-up-sky-glow» (mốc 124, khớp 80). Con số mọc từ sau nóc nhà, đếm thẳng tới đích trong 0,4 giây, rồi vệt sáng quét qua.
//   <DemSo so={286} donVi="mét vuông" x={540} chan={700} rong={760} bd={10} kt={70} />
// Đặt trên trời, SAU lớp nhà đã tách. Không có lớp nhà thì vẫn dùng được, chỉ mất cảm giác mọc lên từ sau mái.
import React, { useId, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { VAI, doChu, useFontSan } from "./phong";

export type DemSoProps = { so: number; /** số chữ số sau dấu phẩy */ le?: number; donVi?: string; /** giữa số, px */ x: number; /** chân số, px */ chan: number; rong: number; coToiDa?: number; bd: number; kt?: number };
const kep01 = (v: number) => Math.min(1, Math.max(0, v));
const noi = (b: number[][], t: number) => { const i = b.findIndex(([a]) => a >= t); if (i < 0) return b[b.length - 1][1]; if (i === 0) return b[0][1]; const [p, q] = [b[i - 1], b[i]]; return p[1] + ((q[1] - p[1]) * (t - p[0])) / (q[0] - p[0]); };
export const DAI_DEM = 400; // ms
/** Số hiện ở mốc t ms: đếm đều, tới đích là đứng. */
export const soLuc = (dich: number, t: number, le = 0) => { const m = 10 ** le; return Math.min(dich, Math.floor(dich * kep01((t - 50) / DAI_DEM) * m) / m); };
const CO = [[0, 0.3], [17, 0.43], [84, 0.68], [150, 0.86], [217, 0.96], [300, 1]];
const NHOE = [[0, 7], [17, 6], [84, 5], [150, 3], [217, 1.2], [300, 0]];
const ROI = [0, 9, 22, 42, 65, 111];

export const DemSo: React.FC<DemSoProps> = ({ so, le = 0, donVi = "", x, chan, rong, coToiDa = 340, bd, kt }) => {
  const id = "ds" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const { fps, width, height } = useVideoConfig();
  const f = useCurrentFrame();
  const san = useFontSan();
  const viet = useMemo(() => new Intl.NumberFormat("vi-VN", { minimumFractionDigits: le, maximumFractionDigits: le }), [le]);
  const t = ((f - bd) * 1000) / fps;
  const g = kt === undefined ? 0 : Math.max(0, ((f - kt) * 30) / fps);
  if (!san || t < 0 || g >= ROI.length) return null;
  const dich = viet.format(so);
  const co = Math.min(coToiDa, (100 * rong) / doChu(dich, "neon", 100).cot.tren.length);
  const s = viet.format(soLuc(so, t, le));
  const v = VAI.neon;
  const caoSo = 0.73 * co;
  const ti = noi(CO, t); const nhoe = noi(NHOE, t);
  const y = chan + noi([[0, 0.13 * co], [300, 0]], t);
  const i = Math.floor(g); const roi = ROI[i] + ((ROI[i + 1] ?? ROI[i]) - ROI[i]) * (g - i);
  const duc = g > 0 ? 0.9 * (1 - Math.pow(g / ROI.length, 3)) : 1;
  const rongSo = doChu(dich, "neon", co).cot.tren.length;
  const xVet = x - rongSo / 2 - 0.1 * co + ((rongSo * 1.35) / 660) * (t - 560); // vệt sáng quét hết con số trong 0,6 giây
  const coNho = Math.max(44, 0.307 * co);
  const tuNho = donVi.normalize("NFC").split(/\s+/).filter(Boolean);
  const beNho = tuNho.map((w) => doChu(w, "grotDam", coNho).rong + 0.2 * coNho);
  const phai = x + rongSo / 2 + 16;
  const trenNho = tuNho.length ? Math.max(...tuNho.map((w) => Math.max(...doChu(w, "grotDam", coNho).cot.tren))) : 0;
  const chanNho = chan + Math.max(0.147 * co, trenNho - 0.02 * co); // dấu của đơn vị chỉ chạm nhẹ chân số
  const chuSo = (them: React.SVGProps<SVGTextElement>) => <text x={x} y={y} textAnchor="middle" style={{ fontFamily: v.ho, fontWeight: v.net, fontSize: co, letterSpacing: `${v.gian}em`, fontVariantNumeric: "tabular-nums" }} {...them}>{s}</text>;
  const quanh = `translate(${x} ${y}) scale(${ti}) translate(${-x} ${-y})`;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", left: 0, top: 0, opacity: duc }}>
      <defs>
        <linearGradient id={`${id}n`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={chan - caoSo} y2={chan}>
          {[[0, "#F9BE50"], [0.45, "#F7AE3B"], [0.72, "#F5A62C"], [0.9, "#FFD92C"], [1, "#FFF24A"]].map(([o, m]) => <stop key={o} offset={o} stopColor={String(m)} />)}
        </linearGradient>
        <linearGradient id={`${id}v`}>{[["0", 0], ["0.25", 0.75], ["0.5", 1], ["0.75", 0.75], ["1", 0]].map(([o, m]) => <stop key={o} offset={o} stopColor={Number(m) === 1 ? "#FFFEF0" : "#FFFB8C"} stopOpacity={m} />)}</linearGradient>
        {/* mây chiều đứng yên theo khung hình, cắt theo chữ */}
        <filter id={`${id}m`} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.013" numOctaves={4} seed={7} /><feColorMatrix values="0 0 0 0 .86  0 0 0 0 .47  0 0 0 0 .05  3.4 0 0 0 -1.5" /></filter>
        <filter id={`${id}q`} x="-20%" y="-40%" width="140%" height="190%">
          <feGaussianBlur in="SourceAlpha" stdDeviation={0.0345 * co} /><feOffset dx={9} dy={9} result="t" /><feFlood floodColor="#2A1020" floodOpacity={0.55} /><feComposite in2="t" operator="in" result="toi" />
          <feGaussianBlur in="SourceAlpha" stdDeviation={0.0376 * co} result="d" /><feFlood floodColor="#DA1F38" /><feComposite in2="d" operator="in" /><feComponentTransfer result="do"><feFuncA type="linear" slope={1.45} /></feComponentTransfer>
          <feMerge><feMergeNode in="toi" /><feMergeNode in="do" /></feMerge>
        </filter>
        <filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${nhoe} ${Math.max(nhoe, g > 0 ? 3 + g : 0)}`} /></filter>
        <filter id={`${id}h`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={0.0345 * co} /><feComponentTransfer><feFuncA type="linear" slope={1.6} /></feComponentTransfer></filter>
        <mask id={`${id}k`} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>{chuSo({ fill: "#fff", stroke: "#fff", strokeWidth: 0.02 * co })}</mask>
      </defs>
      <g transform={`translate(0 ${roi})`}>
        <g transform={quanh} filter={nhoe > 0 || g > 0 ? `url(#${id}b)` : undefined}>
          <g filter={`url(#${id}q)`}>{chuSo({ fill: "#000" })}</g>
          <g mask={`url(#${id}k)`}>
            <rect width={width} height={height} fill={`url(#${id}n)`} />
            <rect x={x - rongSo} y={chan - 1.2 * co} width={rongSo * 2} height={1.5 * co} filter={`url(#${id}m)`} opacity={0.6} />
          </g>
          {t > 480 ? <g mask={`url(#${id}k)`}><rect x={xVet - 0.42 * co} y={chan - 1.2 * co} width={0.84 * co} height={1.6 * co} fill={`url(#${id}v)`} transform={`translate(${0.29 * co} 0) skewX(-29) translate(${(chan - 0.4 * co) * Math.tan((29 * Math.PI) / 180) - 0.29 * co} 0)`} /></g> : null}
        </g>
        {tuNho.map((w, j) => {
          const k = ((t - 233 - j * 200) * 30) / 1000;
          if (k < 0) return null;
          const con = 74 * Math.pow(0.6, k);
          return <text key={j} x={phai - beNho.slice(j).reduce((a, b) => a + b, 0) + 0.2 * coNho} y={chanNho + con} fill="#fff" style={{ fontFamily: VAI.grotDam.ho, fontWeight: 700, fontSize: coNho, letterSpacing: "-0.045em", filter: `drop-shadow(0 3px 4px rgba(20,16,20,.38))${con > 1 ? ` blur(${(con * 0.1).toFixed(2)}px)` : ""}` }} opacity={Math.min(1, 0.35 + 0.3 * k)}>{w}</text>;
        })}
      </g>
    </svg>
  );
};
