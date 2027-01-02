// dot1-chung.tsx: mảnh dùng chung cho đợt 1 (Task 6). Không màu/easing riêng: lấy từ he-thong.tsx.
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Freeze, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CanMau, TOKEN, TenTheme, ease, mauTheo, msToF, nhip } from "./he-thong";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Đường dẫn A-roll trong public của job (vd "luot3/preprocessed_9x16.mp4"). */
export const NguonCtx = createContext<string | undefined>(undefined);
export const useARoll = () => {
  const src = useContext(NguonCtx);
  if (!src) throw new Error("Style này cần prop `aroll` (đường dẫn video trong --public-dir)");
  return staticFile(src);
};

/** A-roll đã cân màu; `tu` = khung bắt đầu trong aroll.mp4 (đoạn 0–6,4 s sáng đều); hiện khung tu + f.
 * Sửa 21/12 (anh duyệt): bản cũ đặt startFrom = tu + f nên OffthreadVideo cộng khung hiện tại thêm lần nữa → chạy 2×.
 * Nay ghim bằng Freeze như dot2-chung. Muốn A-roll chạy thì truyền f = khung hiện tại (f={0} = đứng hình ở tu). */
export const ARoll: React.FC<{ tu: number; f: number; theme?: TenTheme; style?: React.CSSProperties }> = ({ tu, f, theme = "giay", style }) => {
  const src = useARoll();
  return (
  <CanMau theme={theme}>
    <Freeze frame={0}>
      <OffthreadVideo startFrom={Math.max(0, Math.round(tu + f))} src={src} muted style={{ width: "100%", height: "100%", objectFit: "cover", ...style }} />
    </Freeze>
  </CanMau>
  );
};

/** Clip B-roll của job; `src` = đường dẫn trong public. */
export const Clip: React.FC<{ src: string; tu?: number; theme?: TenTheme; style?: React.CSSProperties }> = ({ src, tu = 0, theme = "giay", style }) => (
  <CanMau theme={theme}>
    <OffthreadVideo src={staticFile(src)} startFrom={tu} muted style={{ width: "100%", height: "100%", objectFit: "cover", ...style }} />
  </CanMau>
);

/** Kit bylucus B3: vượt nhẹ rồi lắng (spring damping 12). */
export function lo(f: number, fps: number, batDau = 0, damping = 12): number {
  return spring({ frame: f - batDau, fps, config: { damping, stiffness: 140, mass: 0.9 } });
}

/** Khung chữ nhật vẽ bằng nét phác (D1, bước «vẽ»): đường viền chạy quanh trong `ms`. */
export const KhungPhac: React.FC<{ x: number; y: number; w: number; h: number; r?: number; batDau?: number; ms?: number; mau?: string; day?: number; opacity?: number }> = ({ x, y, w, h, r = 0, batDau = 0, ms = TOKEN.dauTay.phac.ve, mau = TOKEN.mau.muc, day = 2.2, opacity = 1 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = nhip(f - batDau, fps, "vao", ms);
  const chuVi = 2 * (w + h);
  return (
    <svg style={{ position: "absolute", inset: 0, overflow: "visible", opacity }} width="100%" height="100%">
      <rect x={x} y={y} width={w} height={h} rx={r} fill="none" stroke={mau} strokeWidth={day} strokeDasharray={chuVi} strokeDashoffset={chuVi * (1 - p)} />
    </svg>
  );
};

/** Lộ vật thật theo mặt nạ nhiễu (D1, bước «lộ»): trả opacity-mask CSS cho 1 khối; pLo 0..1. */
export function pLo(f: number, fps: number, batDau: number, ms = 750): number {
  const d = TOKEN.dauTay.phac;
  return interpolate(f - batDau - msToF(d.ve + d.giu, fps), [0, msToF(ms, fps)], [0, 1], { ...clamp, easing: ease.truot });
}

/** Mặt nạ lộ D1 cho 1 khối HTML (v2 sau GEM-54: bỏ đốm loang): lau từ trên xuống, mép mềm ~16 % chiều cao, nhiễu nhẹ làm mép như mực thấm.
 *  Đặt làm `filter: url(#id)`; id bắt đầu bằng chữ g–z. */
const DOC = "data:image/svg+xml;utf8," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='10' height='100' viewBox='0 0 10 100' preserveAspectRatio='none'><defs><linearGradient id='d' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='white'/><stop offset='1' stop-color='black'/></linearGradient></defs><rect width='10' height='100' fill='url(#d)'/></svg>");
export const LocLo: React.FC<{ id: string; p: number; seed?: number }> = ({ id, p, seed = 5 }) => {
  const k = 6;
  const nguong = -k * (1 - 1.2 * p);
  return (
    <svg width="0" height="0" style={{ position: "absolute" }}>
      <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB" primitiveUnits="objectBoundingBox">
        <feImage href={DOC} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="g" />
        <feColorMatrix in="g" type="luminanceToAlpha" result="ga" />
        <feTurbulence type="fractalNoise" baseFrequency="3 9" numOctaves={2} seed={seed} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="na" />
        <feComposite in="ga" in2="na" operator="arithmetic" k1="0" k2={0.88 * k} k3={0.12 * k} k4={nguong} result="m" />
        <feComposite in="SourceGraphic" in2="m" operator="in" />
      </filter>
    </svg>
  );
};

/** Nền tối kit bylucus (theme dem) có vignette mềm. */
export const NenToi: React.FC = () => {
  const m = mauTheo("dem");
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${m.nen} 0%, ${m.nen} 45%, rgba(0,0,0,1) 120%)` }} />;
};
