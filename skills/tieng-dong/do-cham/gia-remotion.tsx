// gia-remotion.tsx: Remotion giả, đủ cho các component trong kho hiệu ứng chạy ngoài Remotion. Khung hình do trang đặt tay (datKhung), không theo đồng hồ.
// Chỉ dùng để ĐO chữ nằm đâu ở khung nào; không dùng để dựng video.
import React, { createContext, useContext } from "react";
export { interpolate, interpolateColors, Easing, random, spring } from "THAT_REMOTION";

type May = { fps: number; width: number; height: number; durationInFrames: number };
export const KHUNG = createContext(0);
export const may: { c: May; goc: React.FC | null; cho: Map<number, string>; so: number } = { c: { fps: 30, width: 1080, height: 1920, durationInFrames: 1 }, goc: null, cho: new Map(), so: 0 };
export const useCurrentFrame = () => useContext(KHUNG);
export const useVideoConfig = () => ({ ...may.c, id: "do", defaultProps: {}, props: {} });
export const registerRoot = (C: React.FC) => { may.goc = C; };
export const Composition: React.FC<Record<string, unknown>> = () => null;
export const staticFile = (p: string) => `/public/${p}`;
export const delayRender = (ten = "") => { may.cho.set(++may.so, ten); return may.so; };
export const continueRender = (h: number) => { may.cho.delete(h); };
export const cancelRender = (e: unknown) => { throw e instanceof Error ? e : new Error(String(e)); };
const PHU: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", display: "flex", flexDirection: "column" };
export const AbsoluteFill = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ style, ...p }, r) => <div ref={r} {...p} style={{ ...PHU, ...style }} />);
export const Img: React.FC<React.ImgHTMLAttributes<HTMLImageElement>> = (p) => <img {...p} src={undefined} data-anh={p.src} />;
const TRONG = () => { const c = document.createElement("canvas"); c.width = 27; c.height = 48; const x = c.getContext("2d")!; x.fillStyle = "#888"; x.fillRect(0, 0, 27, 48); return c; };
/** Không chiếu hình, nhưng vẫn báo khung (xám) cho component nào chờ onVideoFrame để tô ruột chữ; thiếu thì máy đo chờ mãi. */
export const OffthreadVideo: React.FC<{ style?: React.CSSProperties; src?: string; onVideoFrame?: (v: CanvasImageSource) => void }> = ({ style, src, onVideoFrame }) => {
  const f = useContext(KHUNG); React.useEffect(() => { onVideoFrame?.(TRONG()); }, [f, onVideoFrame]);
  return <div data-video={src} style={style} />;
};
export const Sequence: React.FC<{ from?: number; durationInFrames?: number; layout?: string; children?: React.ReactNode }> = ({ from = 0, durationInFrames = Infinity, layout, children }) => {
  const f = useContext(KHUNG) - from;
  if (f < 0 || f >= durationInFrames) return null;
  const con = <KHUNG.Provider value={f}>{children}</KHUNG.Provider>;
  return layout === "none" ? con : <AbsoluteFill>{con}</AbsoluteFill>;
};
export const Freeze: React.FC<{ frame: number; children?: React.ReactNode }> = ({ frame, children }) => <KHUNG.Provider value={frame}>{children}</KHUNG.Provider>;
