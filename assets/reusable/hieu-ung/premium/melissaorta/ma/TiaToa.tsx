// TiaToa.tsx: tia sáng toả ra từ từ khoá (mốc 071 «land»), tách từ gốc 01/01/2027 (work/2026-12-27-ttg-pro/dong/32/tia32.py).
// Gốc làm sáng cảnh theo phép color-dodge: I = nền / (1 - S), S = tổng các bản chữ phóng dần quanh một tâm nằm giữa từ. Vẽ S thành ảnh xám trên nền đen đặc rồi trộn color-dodge: chỗ S = 0 cảnh giữ nguyên.
// Đặt SAU mọi chữ của khối; chữ thường (không phát tia) được khoét ra khỏi S vì ở gốc nó không sáng lên.
import React, { useLayoutEffect, useRef } from "react";
import { useVideoConfig } from "remotion";
import type { TrangThai } from "./dong";
import { VAI, type Vai, doChu, kheTu } from "./phong";
import type { Mieng } from "./xep";

/** S tính trên lưới 1/4 khung hình, như lúc đo. */
const LUOI = 0.25;
const BAN = 8; // số bản chữ trong mỗi quãng phóng
const PHONG = [1, 1.1, 1.25, 1.45, 1.7, 2, 2.4, 2.9, 3.5] as const;
/** Tâm toả so với giữa chân chữ, em. */
const TAM = [0.016, -0.545] as const;
const NHOE = 0.0233; // em: sigma 6 px ở cỡ 257,59
/** Trọng số từng quãng phóng theo khung 60 hình/giây kể từ lúc từ khoá vào. */
const MOC: ReadonlyArray<readonly [number, readonly number[]]> = [
  [4, [0, 0, 0, 0, 0, 0, 0, 0]],
  [5, [0, 0.08, 0.02, 0.04, 0.03, 0.03, 0.01, 0.01]],
  [6, [0, 0.09, 0.06, 0.07, 0.06, 0.05, 0.02, 0.01]],
  [7, [0, 0.09, 0.08, 0.08, 0.08, 0.06, 0.03, 0.01]],
  [9, [0, 0.1, 0.08, 0.1, 0.09, 0.07, 0.04, 0.01]],
  [11, [0, 0.08, 0.11, 0.11, 0.08, 0.08, 0.04, 0.01]],
  [15, [0, 0.02, 0.145, 0.1, 0.09, 0.08, 0.04, 0]],
];
export const trongSo = (t: number): readonly number[] => {
  const j = MOC.findIndex(([x]) => x >= t);
  if (j === 0) return MOC[0][1];
  if (j < 0) return MOC[MOC.length - 1][1];
  const [[a, p], [b, q]] = [MOC[j - 1], MOC[j]];
  return p.map((v, i) => v + ((q[i] - v) * (t - a)) / (b - a));
};
/** Cộng `nang` lần bản phóng `s` quanh (cx, cy) của mặt nạ `m` vào `ra`. */
export const congBan = (ra: Float32Array, m: Float32Array, w: number, h: number, cx: number, cy: number, s: number, nang: number): void => {
  for (let y = 0; y < h; y++) {
    const v = cy + (y - cy) / s; const j = Math.floor(v); if (j < 0 || j >= h - 1) continue;
    const q = v - j;
    for (let x = 0; x < w; x++) {
      const u = cx + (x - cx) / s; const i = Math.floor(u); if (i < 0 || i >= w - 1) continue;
      const p = u - i; const o = j * w + i;
      ra[y * w + x] += nang * ((m[o] * (1 - p) + m[o + 1] * p) * (1 - q) + (m[o + w] * (1 - p) + m[o + w + 1] * p) * q);
    }
  }
};

export type ManhTia = { m: Mieng; s: TrangThai; /** điểm đặt bút */ x: number; y: number; /** khung 60 hình/giây từ lúc vào */ t: number };
const veChu = (g: CanvasRenderingContext2D, ti: number, { m, s, x, y }: ManhTia, mau: string) => {
  const v: Vai = VAI[m.vai]; const nua = doChu(m.s, m.vai, m.co).rong / 2;
  g.setTransform(ti, 0, 0, ti, 0, 0);
  g.translate(x + s.x + nua, y + s.y); g.rotate((s.xoay * Math.PI) / 180); g.scale(s.co, s.co); g.translate(-nua, 0); g.scale(v.ep ?? 1, 1);
  g.font = `${v.nghieng ? "italic " : ""}${v.net} ${m.co}px ${v.ho}`; g.letterSpacing = `${v.gian * m.co}px`; g.wordSpacing = `${kheTu(m.s, v) * m.co}px`;
  g.fillStyle = mau; g.globalAlpha = s.duc; g.fillText(m.s, 0, 0); g.globalAlpha = 1;
};

export const TiaToa: React.FC<{ manh: ManhTia[] }> = ({ manh }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { width, height } = useVideoConfig();
  const phat = manh.filter((a) => a.m.phat && trongSo(a.t).some((v) => v > 0));
  const w = Math.round(width * LUOI); const h = Math.round(height * LUOI);
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c || phat.length === 0) return;
    const tong = new Float32Array(w * h);
    const nho = document.createElement("canvas"); nho.width = w; nho.height = h; const g = nho.getContext("2d", { willReadFrequently: true })!;
    for (const a of phat) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); veChu(g, LUOI, a, "#fff");
      const d = g.getImageData(0, 0, w, h).data; const mat = new Float32Array(w * h); for (let i = 0; i < mat.length; i++) mat[i] = d[i * 4 + 3] / 255;
      const cx = (a.x + doChu(a.m.s, a.m.vai, a.m.co).rong / 2 + TAM[0] * a.m.co) * LUOI; const cy = (a.y + TAM[1] * a.m.co) * LUOI;
      trongSo(a.t).forEach((nang, i) => { if (nang > 0) for (let b = 0; b < BAN; b++) congBan(tong, mat, w, h, cx, cy, PHONG[i] + ((PHONG[i + 1] - PHONG[i]) * b) / BAN, nang / BAN); });
    }
    const anh = g.createImageData(w, h);
    for (let i = 0; i < tong.length; i++) { const v = Math.round(255 * Math.min(0.9, tong[i])); anh.data[i * 4] = v; anh.data[i * 4 + 1] = v; anh.data[i * 4 + 2] = v; anh.data[i * 4 + 3] = 255; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(anh, 0, 0);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "#000"; c.fillRect(0, 0, width, height);
    c.imageSmoothingQuality = "high"; c.filter = `blur(${(NHOE * Math.max(...phat.map((a) => a.m.co))).toFixed(2)}px)`; c.drawImage(nho, 0, 0, width, height); c.filter = "none";
    for (const a of manh) if (!a.m.phat) veChu(c, 1, a, "#000");
  });
  if (phat.length === 0) return null;
  return <canvas ref={ref} width={width} height={height} style={{ position: "absolute", left: 0, top: 0, width, height, mixBlendMode: "color-dodge" }} />;
};
