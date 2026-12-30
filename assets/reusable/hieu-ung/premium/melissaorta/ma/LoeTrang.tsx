// LoeTrang.tsx: cú loé lúc đổi cụm chữ (006): nền cháy sáng và nhoè chứ không phủ trắng phẳng, vẫn thấy hình nhà; người cũng sáng và nhoè nhẹ hơn.
// Tối đa một lần mỗi 2-3 giây; không dùng cho video minimal. <LoeTrang> đặt SAU nền và chữ, TRƯỚC người; <LoeNguoi> bọc lớp người.
// Lúc đang loé, bộ lọc nền tạo lớp riêng: đừng để từ đảo màu chạy đúng các khung đó.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

/** Từng khung kể từ đỉnh loé: [độ sáng nền, nhoè nền px, độ sáng người, nhoè người px]. */
const LOE = [[2.45, 13, 1.9, 6], [2.05, 6, 1.6, 2.5], [1.9, 2.5, 1.4, 1], [1.8, 1, 1.28, 0], [1.66, 0, 1.2, 0], [1.56, 0, 1.15, 0], [1.5, 0, 1.12, 0], [1.45, 0, 1.1, 0], [1.38, 0, 1.08, 0], [1.3, 0, 1.06, 0], [1.2, 0, 1.04, 0], [1.1, 0, 1.02, 0]] as const; // đo độ sáng tường khung 43-54 của bản gốc
const useLoe = (bd: number) => {
  const { fps } = useVideoConfig();
  const k = ((useCurrentFrame() - bd) * 30) / fps;
  return k < 0 ? undefined : LOE[Math.floor(k)];
};
const loc = (sang: number, nhoe: number) => `brightness(${sang})${nhoe ? ` blur(${nhoe}px)` : ""}`;

export const LoeTrang: React.FC<{ bd: number }> = ({ bd }) => {
  const l = useLoe(bd);
  return l ? <AbsoluteFill style={{ backdropFilter: loc(l[0], l[1]) }} /> : null;
};
/** Như <LoeTrang> nhưng BỌC nền và chữ: dùng khi khung hình đang xoay, vì backdrop-filter lúc ấy soi gương mép và sinh bóng chữ giả. Không bọc từ đảo màu. */
export const LoeSau: React.FC<{ bd: number; children: React.ReactNode }> = ({ bd, children }) => {
  const l = useLoe(bd);
  return <AbsoluteFill style={l ? { filter: loc(l[0], l[1]) } : undefined}>{children}</AbsoluteFill>;
};
export const LoeNguoi: React.FC<{ bd: number; children: React.ReactNode }> = ({ bd, children }) => {
  const l = useLoe(bd);
  return <AbsoluteFill style={l ? { filter: loc(l[2], l[3]) } : undefined}>{children}</AbsoluteFill>;
};

/** 006, đo từng khung 60 hình/giây 29/12: [độ sáng, vệt nhoè chéo px]. Ô 0 = khung ngay sau khi chữ bị hút hết. */
const CHAY = [[2.1, 32], [1.9, 22], [1.74, 15], [1.62, 10], [1.53, 6], [1.44, 0], [1.4, 0], [1.36, 0], [1.33, 0], [1.3, 0], [1.28, 0], [1.26, 0], [1.25, 0], [1.23, 0], [1.22, 0], [1.21, 0], [1.2, 0], [1.19, 0], [1.18, 0], [1.17, 0], [1.16, 0], [1.14, 0], [1.13, 0], [1.12, 0], [1.1, 0], [1.08, 0], [1.07, 0], [1.06, 0], [1.05, 0], [1.05, 0], [1.04, 0], [1.03, 0], [1.02, 0], [1.02, 0], [1.01, 0], [1, 0]] as const;
/** Cả cảnh vọt lên rồi trượt xuống đều, dừng gọn ở khung 23; số dương là thấp hơn chỗ cũ. */
const TRUOT = [-39, -52, -63, -72, -78, -81, -83, -82, -80, -77, -73, -69, -64, -58, -53, -47, -41, -35, -28, -22, -16, -10, -4.5, 0];
const noiO = (b: readonly number[], g: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(g))); const s = b[Math.min(b.length - 1, i + 1)]; return b[i] + (s - b[i]) * Math.min(1, Math.max(0, g - i)); };
/** Độ dời dọc của cảnh ở khung `khung`: đưa vào prop `bam` của ChuMo để chữ đi cùng cảnh. `quang` = phần quãng muốn giữ (0-1). */
export const truotSauLoe = (khung: number, bd: number, fps: number, quang = 1) => { const g = ((khung - bd) * 60) / fps; return g < 0 ? 0 : quang * noiO(TRUOT, g); };
/** Cú chuyển của 006: cảnh cháy sáng, nhoè chéo ba khung đầu, vọt lên rồi trượt xuống. BỌC nền và người (không bọc chữ đảo màu); mép dưới soi gương như gốc nên không hở viền. Không dùng cho video minimal. */
export const LoeTruot: React.FC<{ bd: number; quang?: number; children: React.ReactNode }> = ({ bd, quang = 1, children }) => {
  const { fps, height } = useVideoConfig();
  const khung = useCurrentFrame(); const g = ((khung - bd) * 60) / fps;
  if (g < 0 || g >= CHAY.length) return <AbsoluteFill>{children}</AbsoluteFill>;
  const [sang, vet] = CHAY[Math.floor(g)]; const y = truotSauLoe(khung, bd, fps, quang);
  const n = vet > 0 ? Math.min(15, Math.ceil(vet / 2)) : 1; const mem = g > 4 && g < 23 ? " blur(1.2px)" : ""; // đang trượt thì mềm nhẹ
  return (
    <AbsoluteFill style={{ filter: `brightness(${sang})${mem}` }}>
      {Array.from({ length: n }, (_, j) => { const d = n > 1 ? vet * (j / (n - 1) - 0.5) : 0; return <AbsoluteFill key={j} style={{ opacity: 1 / (j + 1), transform: `translate(${d.toFixed(1)}px,${(y - 1.3 * d).toFixed(1)}px)` }}>
        {children}{y < 0 ? <div style={{ position: "absolute", left: 0, top: height, width: "100%", height, transform: "scaleY(-1)" }}>{children}</div> : null}
      </AbsoluteFill>; })}
    </AbsoluteFill>
  );
};

/** 073, đo từng khung 60 hình/giây 29/12: độ sáng của cảnh, ô 0 = khung ngay sau khi chữ bị hút hết. Chỉ nhân sáng, không phủ trắng. */
const CHAY_073 = [2.15, 1.93, 1.79, 1.68, 1.62, 1.57, 1.53, 1.48, 1.45, 1.42, 1.385, 1.35, 1.325, 1.3, 1.28, 1.26, 1.245, 1.23, 1.215, 1.2, 1.19, 1.18, 1.17, 1.16, 1.15, 1.14, 1.133, 1.125, 1.117, 1.11, 1.1, 1.092, 1.084, 1.076, 1.068, 1.06, 1.053, 1.046, 1.04, 1.034, 1.028, 1.022, 1.016, 1.01, 1.005, 1] as const;
/** Cả cảnh rơi xuống rồi dội như lò xo, chu kỳ khoảng 21 khung, tắt dần; số dương là thấp hơn chỗ cũ. */
const ROI_073 = [20.5, 58.5, 72, 77.7, 77.9, 73.4, 62.6, 48.2, 31.7, 14.8, -1.4, -14.5, -23.4, -29, -30.9, -30.2, -26.9, -21.6, -15.3, -8.9, -3, 1.9, 5.1, 7, 7.3, 6.6, 4.8, 2.4, -0.3, -3, -5.4, -7.3, -8.2, -8.6, -8.4, -8, -7.1, -6.2, -4.9, -3.7, -3.1, -2.5, -2, -1.5, -1.1, -0.7, -0.4, -0.1, 0] as const;
/** Độ dời dọc của cảnh: đưa vào prop `bam` của ChuMo để cụm sau rơi, dội cùng cảnh. */
export const roiSauLoe = (khung: number, bd: number, fps: number, quang = 1) => { const g = ((khung - bd) * 60) / fps; return g < 0 ? 0 : quang * noiO(ROI_073, g); };
/** Prop `bam` cho cụm sau: rơi, dội cùng cảnh, nhoè thêm lúc cảnh nảy lên cùng chiều với chữ. */
export const bamSauLoe = (khung: number, bd: number, fps: number, quang = 1) => { const m = fps / 60; return { y: roiSauLoe(khung, bd, fps, quang), nhoeY: 0.72 * Math.max(0, (roiSauLoe(khung - 0.5 * m, bd, fps, quang) - roiSauLoe(khung + 0.5 * m, bd, fps, quang))) }; };
/** Cú chuyển của 073: cảnh cháy sáng rồi rơi, dội. Nhoè dọc theo tốc độ rơi. BỌC nền và người (không bọc chữ đảo màu); mép hở soi gương. */
export const LoeRoi: React.FC<{ bd: number; quang?: number; children: React.ReactNode }> = ({ bd, quang = 1, children }) => {
  const { fps, height } = useVideoConfig();
  const khung = useCurrentFrame(); const g = ((khung - bd) * 60) / fps;
  if (g < 0 || g >= ROI_073.length) return <AbsoluteFill>{children}</AbsoluteFill>;
  const y = roiSauLoe(khung, bd, fps, quang);
  const v = g < 1 ? 38 * quang : ((noiO(ROI_073, g + 0.5) - noiO(ROI_073, g - 0.5)) * quang); // khung đầu rơi nhanh nhất
  const vet = 1.75 * Math.abs(v); const n = vet > 4 ? Math.min(15, Math.ceil(vet / 2.5)) : 1;
  const guong = (tren: boolean) => <div style={{ position: "absolute", left: 0, top: tren ? -height : height, width: "100%", height, transform: "scaleY(-1)" }}>{children}</div>;
  return (
    <AbsoluteFill style={{ filter: `brightness(${noiO(CHAY_073, g).toFixed(3)})` }}>
      {Array.from({ length: n }, (_, j) => { const d = y + (n > 1 ? vet * (j / (n - 1) - 0.5) : 0); return <AbsoluteFill key={j} style={{ opacity: 1 / (j + 1), transform: `translateY(${d.toFixed(1)}px)` }}>{children}{d > 0 ? guong(true) : d < 0 ? guong(false) : null}</AbsoluteFill>; })}
    </AbsoluteFill>
  );
};
