// KinhVien.tsx: kiểu «liquid-glass-pill» (mốc 080, khớp 78). Câu kêu gọi trong viên kính lỏng: mép bẻ hình nền và tách màu, giữa viên trong veo.
//   <KinhVien cau="Nhắn mình nhé" x={540} y={1180} rong={760} nen={{ anh: "melissaorta/nen/x.jpg" }} bd={10} kt={70} />
// Kính cần đọc điểm ảnh của nền: truyền ĐÚNG ảnh hoặc video đang nằm dưới, cùng cách phủ khung (cover). `phong` = nền đang được phóng bao nhiêu và quanh điểm nào.
import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import { OffthreadVideo, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { VAI, doChu, useFontSan } from "./phong";

export type KinhVienProps = { cau: string; /** tâm viên */ x: number; y: number; rong?: number; cao?: number; nen: { anh: string } | { video: string; tuKhung?: number }; phong?: { ti: number; goc: [number, number] }; bd: number; kt?: number };
const kep01 = (v: number) => Math.min(1, Math.max(0, v));
const noi = (b: ReadonlyArray<readonly [number, number]>, t: number) => { const i = b.findIndex(([a]) => a >= t); if (i < 0) return b[b.length - 1][1]; if (i === 0) return b[0][1]; const [p, q] = [b[i - 1], b[i]]; return p[1] + ((q[1] - p[1]) * (t - p[0])) / (q[0] - p[0]); };
const CO_CHU = [[0, 1.16], [13, 1.14], [113, 1.09], [147, 1.075], [180, 1.055], [213, 1.015], [247, 0.982], [280, 0.973], [313, 0.966], [380, 0.969], [447, 0.985], [580, 1]] as const;
const RONG_SAU = [[357, 414], [380, 414], [447, 411], [579, 399], [680, 397]] as const;
const CAO_SAU = [[357, 130], [380, 130], [447, 132], [579, 141], [680, 145], [1050, 148]] as const;
const MAU = Uint8ClampedArray.from({ length: 256 }, (_, v) => noi([[0, 0], [25, 0], [100, 93], [170, 178], [218, 227], [255, 255]], v)); // tăng tương phản, không phủ sương

/** Bẻ hình trong viên bo tròn hết. nguon = điểm ảnh cả khung; trả về ảnh cỡ (2·nr) x cao, tâm viên ở (cx, cy). */
const beKinh = (nguon: ImageData, cx: number, cy: number, nr: number, cao: number, mem: number): ImageData => {
  const w = Math.ceil(nr) * 2; const h = Math.ceil(cao); const R = cao / 2;
  const ra = new ImageData(w, h);
  const lay = (x: number, y: number, k: number) => {
    let t = 0;
    for (const d of [-2.4, -0.8, 0.8, 2.4]) { const xi = Math.min(nguon.width - 1, Math.max(0, Math.round(x + d))); const yi = Math.min(nguon.height - 1, Math.max(0, Math.round(y))); t += nguon.data[(yi * nguon.width + xi) * 4 + k]; }
    return t / 4;
  };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const px = i + 0.5 - w / 2; const py = j + 0.5 - h / 2;
    const qx = px - Math.max(-(nr - R), Math.min(nr - R, px)); // tới trục giữa của viên
    const d = Math.hypot(qx, py); const e = R - d;
    if (e <= 0) continue;
    const nx = d ? qx / d : 0; const ny = d ? py / d : 0;
    const m = Math.max(0, 1 - e / 49);
    const sx = cx + px - nx * 52 * Math.pow(m, 1.8);
    const sy = cy + py + ny * (20 * Math.min(1, 1.2 * m) + 58 * Math.abs(nx) * m * m);
    const c = 5 * Math.max(0, 1 - e / 40) + Math.abs(nx);
    const vien = Math.max(0, 1 - e / 3); const o = (j * w + i) * 4;
    const dau = Math.abs(nx) * 20 * vien;
    [sx - c, sx, sx + c].forEach((x, k) => { const g = lay(x, sy, k); ra.data[o + k] = MAU[Math.round(g)] * (1 - vien) + (g + 8) * vien + dau; });
    const ngoai = nr - Math.abs(px); // lúc đang nở, hai đầu mềm
    ra.data[o + 3] = 255 * kep01(e) * (mem > 0.5 ? kep01(ngoai / mem) : 1);
  }
  return ra;
};

export const KinhVien: React.FC<KinhVienProps> = ({ cau, x, y, rong = 794, cao = 147, nen, phong, bd, kt }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { width, height, fps } = useVideoConfig();
  const f = useCurrentFrame();
  const san = useFontSan();
  const [anh, datAnh] = useState<CanvasImageSource & { width?: number; height?: number } | null>(null);
  const src = "anh" in nen ? nen.anh : null;
  useLayoutEffect(() => {
    if (!src) return;
    const cho = delayRender("nền của kính");
    const i = new Image();
    i.onload = () => { datAnh(i); continueRender(cho); };
    i.onerror = () => cancelRender(new Error(`KinhVien: không mở được ${src}`));
    i.src = staticFile(src);
    return () => continueRender(cho);
  }, [src]);
  const nhan = useCallback((k: CanvasImageSource) => datAnh(k as HTMLImageElement), []);
  const t = ((f - bd) * 1000) / fps;
  const g = kt === undefined ? -1 : Math.floor(((f - kt) * 30) / fps + 1e-6);
  const hien = san && t >= 0 && g < 4;
  const tiR = rong / 794; const tiC = cao / 147;
  const r = Math.pow(1 - kep01(t / 357), 1.9);
  const nr = (t < 357 ? 414 - 385 * r + 30 * r : noi(RONG_SAU, t)) * tiR;
  const h = (t < 357 ? 130 - 38 * r : noi(CAO_SAU, t)) * tiC;
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c || !anh || !hien) return;
    const khung = document.createElement("canvas"); khung.width = width; khung.height = height;
    const k = khung.getContext("2d", { willReadFrequently: true })!;
    const w0 = (anh as HTMLImageElement).naturalWidth || (anh as HTMLVideoElement).videoWidth || (anh as HTMLCanvasElement).width;
    const h0 = (anh as HTMLImageElement).naturalHeight || (anh as HTMLVideoElement).videoHeight || (anh as HTMLCanvasElement).height;
    const phu = Math.max(width / w0, height / h0);
    if (phong) { k.translate(phong.goc[0], phong.goc[1]); k.scale(phong.ti, phong.ti); k.translate(-phong.goc[0], -phong.goc[1]); }
    k.drawImage(anh, (width - w0 * phu) / 2, (height - h0 * phu) / 2, w0 * phu, h0 * phu);
    const vien = beKinh(k.getImageData(0, 0, width, height), x, y, nr, h, 75 * Math.sqrt(r) * tiR);
    c.canvas.width = vien.width; c.canvas.height = vien.height;
    c.putImageData(vien, 0, 0);
  });
  const doc = "video" in nen ? <OffthreadVideo src={staticFile(nen.video)} trimBefore={nen.tuKhung} muted onVideoFrame={nhan} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} /> : null;
  if (!hien) return doc;
  const v = VAI.lexVuaKinh;
  const s = cau.normalize("NFC");
  const d = doChu(s, "lexVuaKinh", 100);
  const tren = Math.max(...d.cot.tren) / 100; const duoi = Math.max(0, ...d.cot.duoi) / 100;
  const co = Math.min(73.4 * tiC, (100 * (rong - 1.36 * cao)) / d.rong, (0.8 * cao) / (tren + duoi));
  if (co < 34) throw new Error(`KinhVien: «${s}» quá dài cho viên ${rong} px`);
  const chan = 0.35 * co; // canh theo thân chữ, không theo dấu
  const ra = g < 0 ? null : { sang: [1.12, 1.62, 1.9, 2.2][g], quang: [0, 0.35, 0.5, 0.6][g] };
  const nhoe = t < 357 ? 0.4 + 4.5 * r : 0;
  return (
    <>
      {doc}
      <div style={{ position: "absolute", left: x - Math.ceil(nr), top: y - Math.ceil(h) / 2, filter: ra ? `brightness(${ra.sang}) drop-shadow(0 0 14px rgba(255,255,255,${ra.quang}))` : undefined }}>
        <canvas ref={ref} style={{ display: "block" }} />
      </div>
      <div style={{ position: "absolute", left: x - nr, top: y - h / 2, width: nr * 2, height: h, overflow: "hidden", WebkitMaskImage: r > 0.02 ? `linear-gradient(90deg,transparent,#000 ${60 * r}px calc(100% - ${60 * r}px),transparent)` : undefined }}>
        <svg width={nr * 2} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: nhoe ? `blur(${nhoe.toFixed(2)}px)` : undefined }}>
          <text x={nr} y={h / 2 + chan} textAnchor="middle" fill="#fff" style={{ fontFamily: v.ho, fontWeight: v.net, fontSize: co * noi(CO_CHU, t), letterSpacing: `${v.gian}em` }}>{s}</text>
        </svg>
      </div>
    </>
  );
};
