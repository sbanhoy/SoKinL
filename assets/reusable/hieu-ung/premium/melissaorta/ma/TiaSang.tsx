// TiaSang.tsx: quầng và chùm tia rọi xuống từ một từ (mốc 081), khớp từng khung 30/12 với lớp sáng tách từ gốc (work/2026-12-27-ttg-pro/dong/tiafit20b.py).
// Tia = trung bình 128 bản chữ phóng toả từ một tâm nằm trên từ, bản xa nhẹ dần. Tâm lùi cao dần nên quạt tia loe rộng rồi khép lại. Trắng độ đục a trộn thường = screen.
import React, { useLayoutEffect, useRef } from "react";
import { useVideoConfig } from "remotion";
import { VAI, type Vai, doChu, kheTu } from "./phong";
import { tra } from "./tia-chot";
import type { Mieng } from "./xep";

const TI = 0.5; const BAN = 128; const MU = 1.76; const CO_GOC = 149.7;
// mỗi ô một khung 30 hình/giây kể từ lúc từ chốt ló; px ở cỡ chữ gốc
const TIA = [0, 0, 0.3, 0.73, 1.15, 1.42, 1.4, 1.38, 1.36, 1.33, 1.28, 1.22, 1.18, 1.12, 1.06, 1, 0.95, 0.9, 0.86, 0.82, 0.79, 0.76, 0.74, 0.72, 0.7];
const CAO = [311, 311, 311, 370, 425, 491, 555, 614, 669, 726, 772, 803, 822, 831, 838, 842, 847, 852];
const DAI = [544, 544, 544, 600, 612, 618, 635, 650, 668, 672, 672, 672, 674, 684, 688, 690];
const LECH = [13, 13, 13, 3, -5, -10, -11, -10, -7, -2, 3, 6, 8, 9, 10, 10, 8];
const QUANG = [0.42, 0.57, 0.65, 0.87, 0.9, 1, 0.95, 0.85, 0.82, 0.8, 0.79, 0.81, 0.81, 0.81, 0.8, 0.79, 0.77];

/** Lớp phủ (0-1) của chùm tia trên lưới w x h, từ mặt nạ chữ `m` cùng lưới. */
export const toaTia = (m: Uint8ClampedArray, w: number, h: number, hopM: readonly [number, number, number, number], cx: number, cy: number, xa: number): Float32Array => {
  const ra = new Float32Array(w * h); const [a, b, c, d] = hopM; let tong = 0;
  for (let i = 0; i < BAN; i++) {
    const u = (i + 0.5) / BAN; const s = 1 + (xa - 1) * u; const nang = (1 - u) ** MU; tong += nang;
    const x0 = Math.max(0, Math.floor(cx + (a - cx) * s)); const x1 = Math.min(w - 1, Math.ceil(cx + (b - cx) * s));
    const y0 = Math.max(0, Math.floor(cy + (c - cy) * s)); const y1 = Math.min(h - 1, Math.ceil(cy + (d - cy) * s));
    for (let y = y0; y <= y1; y++) {
      const v = cy + (y - cy) / s; const j = Math.floor(v); const q = v - j; if (j < 0 || j >= h - 1) continue;
      for (let x = x0; x <= x1; x++) {
        const t = cx + (x - cx) / s; const k = Math.floor(t); if (k < 0 || k >= w - 1) continue;
        const p = t - k; const o = (j * w + k) * 4 + 3;
        ra[y * w + x] += nang * ((m[o] * (1 - p) + m[o + 4] * p) * (1 - q) + (m[o + w * 4] * (1 - p) + m[o + w * 4 + 4] * p) * q);
      }
    }
  }
  for (let i = 0; i < ra.length; i++) ra[i] /= tong * 255;
  return ra;
};

type Props = { m: Mieng; /** điểm đặt bút lúc này, đã gồm phần đang trượt */ x: number; y: number; k: number; het?: number };
export const TiaSang: React.FC<Props> = ({ m, x, y, k, het }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { width, height } = useVideoConfig();
  const tat = het === undefined ? 1 : Math.min(1, Math.max(0, 1 - (k - het)));
  const tia = tra(TIA, k) * tat; const quang = tra(QUANG, k) * tat;
  const w = Math.round(width * TI); const h = Math.round(height * TI);
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c || k < 0) return;
    const goc = document.createElement("canvas"); goc.width = w; goc.height = h; const g = goc.getContext("2d", { willReadFrequently: true })!;
    const v: Vai = VAI[m.vai];
    g.setTransform(TI, 0, 0, TI, 0, 0);
    g.font = `${v.nghieng ? "italic " : ""}${v.net} ${m.co}px ${v.ho}`;
    g.letterSpacing = `${v.gian * m.co}px`; g.wordSpacing = `${kheTu(m.s, v) * m.co}px`;
    g.fillStyle = "#fff"; g.fillText(m.s, x, y);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = "none"; c.clearRect(0, 0, w, h);
    if (tia > 0) {
      const { cot } = doChu(m.s, m.vai, m.co); const ti = (m.co / CO_GOC) * TI; const trai = x + cot.x0; const phai = trai + cot.tren.length; const cao = tra(CAO, k) * ti;
      const hopM = [trai * TI - 2, phai * TI + 2, (y - 1.25 * m.co) * TI, (y + 0.4 * m.co) * TI] as const;
      const t = toaTia(g.getImageData(0, 0, w, h).data, w, h, hopM, ((trai + phai) / 2) * TI + tra(LECH, k) * ti, y * TI - cao, 1 + (tra(DAI, k) * ti) / cao);
      const anh = c.createImageData(w, h);
      for (let i = 0; i < t.length; i++) if (t[i] > 0) { anh.data[i * 4] = anh.data[i * 4 + 1] = anh.data[i * 4 + 2] = 255; anh.data[i * 4 + 3] = Math.round(255 * Math.min(1, t[i] * tia)); }
      c.putImageData(anh, 0, 0);
    }
    c.globalAlpha = quang; c.filter = `blur(${((17 * m.co) / CO_GOC) * TI}px)`; c.drawImage(goc, 0, 0); c.filter = "none"; c.globalAlpha = 1;
  });
  if (k < 0 || (tia <= 0 && quang <= 0)) return null;
  return <canvas ref={ref} width={w} height={h} style={{ position: "absolute", left: 0, top: 0, width, height }} />;
};
