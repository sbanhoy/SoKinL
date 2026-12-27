// TiaSang.tsx: quầng và chùm tia rọi xuống từ một từ (mốc 081). Vẽ trên canvas nửa cỡ khung, trộn screen.
// Phóng toả bằng cách nhân đôi quãng mỗi lượt: 8 lượt = 256 bản, không bị bậc màu như cộng dồn từng bản mờ 1%.
import React, { useLayoutEffect, useRef } from "react";
import { useVideoConfig } from "remotion";
import { VAI, type Vai, doChu, kheTu } from "./phong";
import type { Mieng } from "./xep";

const TI = 0.5; const LUOT = 8; const XA = 2.6; // tỉ lệ phóng lớn nhất
const noi = (cap: number[][], k: number) => { const i = cap.findIndex(([x]) => x >= k); if (i < 0) return cap[cap.length - 1][1]; if (i === 0) return cap[0][1]; const [[a, p], [b, q]] = [cap[i - 1], cap[i]]; return p + ((q - p) * (k - a)) / (b - a); };
const SANG_TIA = [[2, 0], [3, 0.12], [5, 0.75], [7, 1], [10, 1], [15, 0.55]]; // khung kể từ lúc từ chốt vào
const SANG_QUANG = [[1, 0], [2, 0.19], [4, 0.52], [6, 0.75]];

type Props = { m: Mieng; x: number; y: number; k: number; het?: number };
export const TiaSang: React.FC<Props> = ({ m, x, y, k, het }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { width, height } = useVideoConfig();
  const tat = het === undefined ? 1 : Math.min(1, Math.max(0, 1 - (k - het) / 1.5));
  const tia = noi(SANG_TIA, k) * tat;
  const quang = noi(SANG_QUANG, k) * tat;
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c || k < 0) return;
    const w = Math.round(width * TI); const h = Math.round(height * TI);
    const tam: [number, number] = [(x + doChu(m.s, m.vai, m.co).rong * 0.46) * TI, (y - 3 * m.co) * TI];
    const tam2 = () => { const t = document.createElement("canvas"); t.width = w; t.height = h; return t; };
    const goc = tam2(); const g = goc.getContext("2d")!;
    const v: Vai = VAI[m.vai];
    g.setTransform(TI, 0, 0, TI, 0, 0);
    g.font = `${v.nghieng ? "italic " : ""}${v.net} ${m.co}px ${v.ho}`;
    g.letterSpacing = `${v.gian * m.co}px`; g.wordSpacing = `${kheTu(m.s, v) * m.co}px`;
    g.fillStyle = "#fff"; g.fillText(m.s, x, y);
    // mỗi lượt gộp bản hiện có với chính nó phóng thêm; bản xa nhẹ dần
    let cu = goc;
    for (let i = 0; i < LUOT; i++) {
      const s = Math.pow(XA, 2 ** i / 2 ** LUOT); const giam = Math.pow(0.12, 2 ** i / 2 ** LUOT);
      const moi = tam2(); const n = moi.getContext("2d")!;
      n.globalAlpha = 1 / (1 + giam); n.drawImage(cu, 0, 0);
      n.globalCompositeOperation = "lighter"; n.globalAlpha = giam / (1 + giam);
      n.setTransform(s, 0, 0, s, tam[0] * (1 - s), tam[1] * (1 - s)); n.drawImage(cu, 0, 0);
      cu = moi;
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 2; i++) { c.globalAlpha = tia; c.drawImage(cu, 0, 0); }
    c.globalAlpha = quang; c.filter = `blur(${11 * TI}px)`; c.drawImage(goc, 0, 0); c.filter = "none";
  });
  if (k < 0 || (tia <= 0 && quang <= 0)) return null;
  return <canvas ref={ref} width={Math.round(width * TI)} height={Math.round(height * TI)} style={{ position: "absolute", left: 0, top: 0, width, height, mixBlendMode: "screen" }} />;
};
