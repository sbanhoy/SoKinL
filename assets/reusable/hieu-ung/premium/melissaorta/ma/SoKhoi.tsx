// SoKhoi.tsx: kiểu «roof-perched-number» (mốc 065, khớp 76). Con số khối 3D đứng sau mái, từng ký tự lật mặt ra trước, sóng chạy từ phải sang trái.
//   <SoKhoi s="3,2 tỷ" hop={{ x: 60, y: 300, rong: 960, cao: 300 }} goc={-9} bd={8} kt={70} />
// Đặt trên trời, SAU lớp nhà đã tách: mái che 5-25% chân số. Đơn vị có dấu nặng thì tự nhỏ lại, treo góc trên phải kẻo chìm sau mái.
import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { HopChu } from "./ChuMo";
import { VAI, doChu, useFontSan } from "./phong";

/** Vân đá cẩm thạch: nhiễu vẽ bằng SVG, không dùng ảnh ngoài. Đo gốc 065: mặt chữ 0,62-0,93, mảng tối loang. */
const VAN_DA = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="500"><filter id="v" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.011 0.017" numOctaves="6" seed="11"/><feColorMatrix values="1.5 0.5 0 0 -0.24  1.5 0.5 0 0 -0.25  1.5 0.5 0 0 -0.25  0 0 0 0 1"/></filter><rect width="900" height="500" filter="url(#v)"/></svg>')}")`;
const DA = {
  da: { mat: `linear-gradient(176deg,rgba(255,255,255,.42),rgba(255,255,255,.08) 55%,rgba(60,58,58,.16)),${VAN_DA}`, canh: [196, 194, 193], toi: [48, 47, 47] },
  den: { mat: "linear-gradient(176deg,#1a1b1a,#050505 45%,#141514 70%,#050505)", canh: [54, 55, 54], toi: [10, 10, 10] },
} as const;
export type SoKhoiProps = { s: string; hop: HopChu; /** độ, âm = mép trái gần máy hơn */ goc?: number; day?: number; da?: keyof typeof DA; bd: number; kt?: number };
const LOP = 14; const HET = 5; // khung mờ dần khi ra
const muot = (u: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2;

export const SoKhoi: React.FC<SoKhoiProps> = ({ s, hop, goc = -9, day, da = "da", bd, kt }) => {
  const { fps } = useVideoConfig();
  const f = useCurrentFrame();
  const san = useFontSan();
  const { rong, cao } = hop;
  const x = useMemo(() => {
    if (!san) return null;
    const [, so, dv] = /^(\S+)\s*(.*)$/.exec(s.normalize("NFC").trim())!;
    const ghep = (c: string, co: number, x0: number, yTren: number | null) => {
      const ky = [...new Intl.Segmenter("vi", { granularity: "grapheme" }).segment(c)].map((k) => k.segment);
      return ky.flatMap((k, i) => (k === " " ? [] : [{ k, co, x: x0 + doChu(ky.slice(0, i + 1).join(""), "hepSo", co).rong - doChu(k, "hepSo", co).rong, rong: doChu(k, "hepSo", co).rong, yTren }]));
    };
    const rSo = doChu(so, "hepSo", 100).rong; const rDv = dv ? 6 + doChu(dv, "hepSo", 50).rong : 0;
    const co = Math.min((100 * rong) / (rSo + rDv), cao / 0.73);
    const caoSo = 0.73 * co;
    const trenDv = dv ? Math.max(...doChu(dv, "hepSo", co / 2).cot.tren) : 0;
    return { ky: [...ghep(so, co, 0, null), ...(dv ? ghep(dv, co / 2, (rSo + 6) * co / 100, trenDv) : [])], co, caoSo, rong: ((rSo + rDv) * co) / 100 };
  }, [san, s, rong, cao]);
  const t = ((f - bd) * 1000) / fps;
  if (!x || t < 0 || (kt !== undefined && f >= kt + HET)) return null;
  const mo = kt === undefined || f < kt ? 1 : 1 - (f - kt + 1) / (HET + 1);
  const sau = day ?? 0.16 * x.co;
  const d = DA[da];
  const v = VAI.hepSo;
  const x0 = hop.x + (hop.can === "giua" ? (rong - x.rong) / 2 : hop.can === "phai" ? rong - x.rong : 0);
  const n = x.ky.length;
  const buoc = n > 6 ? 18 : 24; const tong = 380 + buoc * n; // ms để cả dãy lật xong: gốc 10 ký tự xong ở 560 ms
  return (
    <div style={{ position: "absolute", left: x0, top: hop.y + cao - x.caoSo, width: x.rong, height: x.caoSo, perspective: 1400, perspectiveOrigin: "50% 160%" }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateY(${goc}deg)` }}>
        {x.ky.map((k, i) => {
          const u = (t - (tong - 360 - buoc * (i + 1))) / 360;
          const lat = 180 * (1 - muot(u));
          const { len, xuong } = doChu(k.k, "hepSo", k.co);
          const chan = (2 * k.co - (len + xuong)) / 2 + len;
          const chanY = k.yTren === null ? x.caoSo : k.yTren; // đơn vị treo sát đỉnh số
          const sang = Math.abs(Math.cos(((lat + goc) * Math.PI) / 180));
          const chu: React.CSSProperties = { position: "absolute", left: 0, top: chanY - chan, fontFamily: v.ho, fontWeight: v.net, fontSize: k.co, lineHeight: 2, letterSpacing: `${v.gian}em`, whiteSpace: "pre", transformOrigin: "0 0" };
          return (
            <div key={i} style={{ position: "absolute", left: k.x, top: 0, width: k.rong, height: x.caoSo, transformStyle: "preserve-3d", transformOrigin: `50% 50% ${-sau / 2}px`, transform: `rotateY(${lat}deg)`, opacity: Math.min(1, t / 100) * mo }}>
              {Array.from({ length: LOP + 1 }, (_, l) => {
                const cuoi = l === LOP; const q = l / LOP;
                const mau = d.canh.map((c, j) => Math.round(d.toi[j] + (c - d.toi[j]) * (0.35 + 0.5 * q) * (0.55 + 0.45 * sang)));
                return <span key={l} style={{ ...chu, transform: `translateZ(${(-sau * (1 - q)).toFixed(2)}px) scaleX(${v.ep})`, ...(cuoi || l === 0 ? { backgroundImage: d.mat, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } : { color: `rgb(${mau.join(",")})` }) }}>{k.k}</span>;
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};
