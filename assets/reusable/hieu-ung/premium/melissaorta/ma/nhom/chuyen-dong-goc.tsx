// chuyen-dong-goc.tsx: đồ nghề chép chuyển động đo từ clip gốc cho cảnh 31-89 (27/12). Bảng số đọc từ goc-lac-31-89.json và dải khung, khung 30 hình/giây.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export type Bang = ReadonlyArray<readonly [number, number]>;
/** Nội suy bảng thưa [khung, trị số]; ngoài bảng giữ đầu mút. */
export const theoBang = (b: Bang, k: number): number => {
  if (k <= b[0][0]) return b[0][1];
  const j = b.findIndex(([x]) => x >= k);
  if (j < 0) return b[b.length - 1][1];
  const [[x0, y0], [x1, y1]] = [b[j - 1], b[j]];
  return y0 + ((y1 - y0) * (k - x0)) / (x1 - x0);
};
/** Chỉ vẽ trong khoảng khung [tu, den) của cảnh. Dùng cho đoạn đầu, chớp tắt bật cứng; không tạo thẻ nên không phá chữ đảo màu. */
export const Khi: React.FC<{ tu?: number; den?: number; children: React.ReactNode }> = ({ tu = -Infinity, den = Infinity, children }) => { const f = useCurrentFrame(); return f >= tu && f < den ? <>{children}</> : null; };
/** Loé phủ cả khung theo bảng độ đậm; đặt sau cùng. Bảng tính theo khung của cảnh. Không dùng cho video minimal. */
export const Loe: React.FC<{ bang: Bang; mau?: string }> = ({ bang, mau = "#fff" }) => {
  const f = useCurrentFrame(); const { width, height } = useVideoConfig(); const d = theoBang(bang, f);
  return d > 0.005 ? <div style={{ position: "absolute", left: 0, top: 0, width, height, background: mau, opacity: d }} /> : null;
};
export type Dang = { x?: number; y?: number; xoay?: number; tiLe?: number; nhoe?: number };
/** Máy quay giả: bọc lớp chữ (hoặc cả cảnh) và dời, xoay, phóng theo bảng. KHÔNG bọc chữ đảo màu (mất trộn difference); chữ đảo màu dùng prop `bam` của ChuMo. */
export const MayChu: React.FC<{ theo: (khung: number) => Dang; quanh: string; children: React.ReactNode }> = ({ theo, quanh, children }) => {
  const { x = 0, y = 0, xoay = 0, tiLe = 1, nhoe = 0 } = theo(useCurrentFrame());
  return <div style={{ position: "absolute", inset: 0, transformOrigin: quanh, transform: `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${xoay.toFixed(3)}deg) scale(${tiLe.toFixed(4)})`, filter: nhoe > 0.2 ? `blur(${nhoe.toFixed(1)}px)` : undefined }}>{children}</div>;
};
/** Quầng sáng làm cháy nền quanh chữ (071): chỗ sáng cháy trắng, chỗ tối giữ nguyên. Đặt TRƯỚC chữ như anh em, không bọc, nên chữ đảo màu vẫn trộn đúng. */
export const QuangNen: React.FC<{ tam: readonly [number, number]; ban: readonly [number, number]; bang: Bang }> = ({ tam: [x, y], ban: [rx, ry], bang }) => {
  const d = theoBang(bang, useCurrentFrame());
  return d > 0.005 ? <div style={{ position: "absolute", left: x - rx, top: y - ry, width: 2 * rx, height: 2 * ry, background: "radial-gradient(closest-side,rgb(150,150,150) 0,rgb(140,140,140) 45%,rgb(70,70,70) 72%,rgb(18,18,18) 90%,#000 100%)", mixBlendMode: "color-dodge", opacity: d }} /> : null;
};
