// canh-chung.tsx: nền phối cảnh dùng chung cho cảnh thử 31-89 (Pro). Chỉ là nền xem thử, không phải kiểu chữ.
import React from "react";
import { Img, staticFile } from "remotion";
import { type BonGoc, type Diem, maTran } from "../mat";

const KT: React.CSSProperties = { position: "absolute", left: 0, top: 0, maxWidth: "none" };
/** Mặt nhà t-kinh trải phẳng 1080x1900, người đã che bằng ô kính bên cạnh. Đặt vào bốn góc trên khung: tường, vách, mặt đảo bếp nghiêng tuỳ ý. */
export const MatNha: React.FC<{ goc: BonGoc; sang?: number }> = ({ goc, sang = 1 }) => (
  <div style={{ ...KT, width: 1080, height: 1900, overflow: "hidden", transformOrigin: "0 0", transform: maTran(1080, 1900, goc), filter: sang === 1 ? undefined : `brightness(${sang})` }}>
    <div style={{ position: "absolute", inset: 0, transformOrigin: "0 0", transform: "translateY(4px) skewY(-1.15deg) scaleY(1.02)" }}>
      <Img src={staticFile("melissaorta/nen/t-kinh.jpg")} style={{ ...KT, width: 1080, height: 1920 }} />
      <div style={{ position: "absolute", left: 425, top: 860, width: 470, height: 1040, overflow: "hidden" }}><Img src={staticFile("melissaorta/nen/t-kinh.jpg")} style={{ ...KT, top: -860, width: 1194, height: 1920 }} /></div>
    </div>
  </div>
);
/** Bốn góc của một mặt phẳng nhìn xiên: mọi đường ngang chạy về điểm tụ. x0, x1: hai mép; tren, duoi: y của hai cạnh ngang đo tại mép x0. */
export const matXien = (tu: Diem, x0: number, x1: number, tren: number, duoi: number): BonGoc => {
  const y = (v: number) => tu[1] + ((v - tu[1]) * (tu[0] - x1)) / (tu[0] - x0);
  return [[x0, tren], [x1, y(tren)], [x1, y(duoi)], [x0, duoi]];
};
/** Phóng bốn góc quanh một điểm: máy tiến, lùi mà chữ và nền đi cùng nhau. */
export const phongGoc = (g: BonGoc, tam: Diem, t: number, dx = 0, dy = 0): BonGoc => g.map(([x, y]) => [tam[0] + (x - tam[0]) * t + dx, tam[1] + (y - tam[1]) * t + dy] as const) as unknown as BonGoc;
