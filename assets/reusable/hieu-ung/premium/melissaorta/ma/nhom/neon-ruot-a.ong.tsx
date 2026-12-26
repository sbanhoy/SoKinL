// neon-ruot-a.ong.tsx: một ký tự ống neon rỗng ruột, dùng cho NeonBongBong và mọi chữ béo khác.
// Ống = chữ nở ra trừ thân chữ (mặt nạ), nên nét chồng trong font tự gộp, không hiện viền thừa ở «đ», «u», «y».
import React from "react";
import { type TenVai, VAI, type Vai, doChu } from "../phong";
import type { Cot } from "../khoa";

export type OngNeonProps = {
  /** id riêng từng ký tự, chỉ chữ và số */ id: string; ch: string; vai: TenVai; co: number;
  /** điểm đặt bút và chân chữ */ x: number; y: number;
  /** ống thò ra ngoài mép chữ, px */ ong: number; /** ống ăn vào trong mép chữ, px */ trong?: number; mau: string; /** màu lõi sáng giữa ống */ loi: string;
  /** độ đục lòng chữ */ long?: number; nhoe?: number; duc?: number; dy?: number; /** co quầng theo khối */ f?: number;
};
export const OngNeon: React.FC<OngNeonProps> = ({ id, ch, vai, co, x, y, ong, trong = 0, mau, loi, long = 0.13, nhoe = 0, duc = 1, dy = 0, f = 1 }) => {
  const v: Vai = VAI[vai];
  const le = 0.35 * co;
  const w = doChu(ch, vai, co).rong + 2 * le;
  const h = co * 2;
  const ep = v.ep ?? 1;
  const day = ong + trong;
  const chu = { transform: `translate(${le} ${co * 1.3}) scale(${ep} 1)`, fontFamily: v.ho, fontWeight: v.net, fontSize: co, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  const quang = `drop-shadow(0 0 ${(5 * f).toFixed(2)}px color-mix(in srgb, ${mau} 50%, transparent)) drop-shadow(0 0 ${(13 * f).toFixed(2)}px color-mix(in srgb, color-mix(in srgb, ${mau} 82%, #000) 75%, transparent))`;
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: x - le, top: y - co * 1.3, overflow: "visible", transform: `translateY(${dy.toFixed(2)}px)`, opacity: duc, filter: `blur(${(nhoe + 0.8 * f).toFixed(2)}px) ${quang}` }}>
      {([0, 0.3] as const).map((bot, j) => {
        const vao = trong - day * bot; // dương: ống ăn vào trong mép; âm: lõi nằm hẳn ngoài mép
        return (
          <mask key={j} id={`${id}-${j}`} maskUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>
            <text {...chu} fill="#fff" stroke="#fff" strokeWidth={2 * (ong - day * bot)}>{ch}</text>
            <text {...chu} fill="#000" stroke={vao < 0 ? "#000" : "none"} strokeWidth={Math.max(0, -2 * vao)}>{ch}</text>
            {vao > 0 ? <text {...chu} fill="none" stroke="#fff" strokeWidth={2 * vao}>{ch}</text> : null}
          </mask>
        );
      })}
      <text {...chu} fill={mau} fillOpacity={long}>{ch}</text>
      <rect width={w} height={h} fill={mau} mask={`url(#${id}-0)`} />
      <rect width={w} height={h} fill={loi} fillOpacity={0.55} mask={`url(#${id}-1)`} />
    </svg>
  );
};
/** Chân chữ dưới cách chân chữ trên bao nhiêu để ở mọi cột còn hở `khe`; cột có dấu dưới chân (ậ, ị) thì hở `kheDau`. */
export const neCot = (tren: Cot, xT: number, duoi: Cot, xD: number, khe: number, kheDau = khe) => {
  let can = 0;
  for (let i = 0; i < duoi.tren.length; i++) {
    const x = Math.round(xD + duoi.x0 + i - xT - tren.x0);
    for (let j = Math.max(0, x - 6); j <= Math.min(tren.duoi.length - 1, x + 6); j++) {
      const d = tren.duoi[j] + duoi.tren[i] + (tren.dDuoi[j] ? kheDau : khe);
      if (Number.isFinite(d)) can = Math.max(can, d);
    }
  }
  return can;
};
