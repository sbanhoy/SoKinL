// neon-ruot-a.ong.tsx: một ký tự ống neon rỗng ruột, dùng cho NeonBongBong và mọi chữ béo khác.
// Ống = chữ nở ra trừ thân chữ (mặt nạ), nên nét chồng trong font tự gộp, không hiện viền thừa ở «đ», «u», «y».
import React from "react";
import { type TenVai, VAI, doChu } from "../phong";

export type OngNeonProps = {
  /** id riêng từng ký tự, chỉ chữ và số */ id: string; ch: string; vai: TenVai; co: number;
  /** điểm đặt bút và chân chữ */ x: number; y: number;
  /** bề dày ống, px */ ong: number; mau: string; /** màu lõi sáng giữa ống */ loi: string;
  /** độ đục lòng chữ */ long?: number; nhoe?: number; duc?: number; dy?: number; /** co quầng theo khối */ f?: number;
};
export const OngNeon: React.FC<OngNeonProps> = ({ id, ch, vai, co, x, y, ong, mau, loi, long = 0.3, nhoe = 0, duc = 1, dy = 0, f = 1 }) => {
  const v = VAI[vai];
  const le = 0.35 * co;
  const w = doChu(ch, vai, co).rong + 2 * le;
  const h = co * 2;
  const chu = { x: le, y: co * 1.3, fontFamily: v.ho, fontWeight: v.net, fontSize: co, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  const quang = `drop-shadow(0 0 ${(5 * f).toFixed(2)}px color-mix(in srgb, ${mau} 70%, transparent)) drop-shadow(0 0 ${(11 * f).toFixed(2)}px color-mix(in srgb, ${mau} 55%, transparent))`;
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: x - le, top: y - co * 1.3, overflow: "visible", transform: `translateY(${dy.toFixed(2)}px)`, opacity: duc, filter: `blur(${(nhoe + 0.8 * f).toFixed(2)}px) ${quang}` }}>
      {([[1, 0], [0.7, 0.3]] as const).map(([ngoai, trong], j) => (
        <mask key={j} id={`${id}-${j}`} maskUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>
          <text {...chu} fill="#fff" stroke="#fff" strokeWidth={2 * ong * ngoai}>{ch}</text>
          <text {...chu} fill="#000" stroke={trong ? "#000" : "none"} strokeWidth={2 * ong * trong}>{ch}</text>
        </mask>
      ))}
      <text {...chu} fill={mau} fillOpacity={long}>{ch}</text>
      <rect width={w} height={h} fill={mau} mask={`url(#${id}-0)`} />
      <rect width={w} height={h} fill={loi} fillOpacity={0.55} mask={`url(#${id}-1)`} />
    </svg>
  );
};
