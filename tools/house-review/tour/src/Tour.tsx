// Tour.tsx: composition «tour» của kit Review nhà. Toàn bộ nội dung đọc từ props (= project.json của project).
// Luật nhịp (remotion-chu-doc-khung-toan-cuc): mỗi cảnh một <Sequence>, chữ tap50 đọc useCurrentFrame cục bộ.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from "remotion";
import { FontHeThong, Grain, TOKEN, Vignette } from "./he-thong";
import { clamp } from "./phu";
import type { TourProps } from "./kieu";
import { CanhView } from "./canh";
import { Hook, Ket, SoLieuView, ViTriView, ketCtaKhung } from "./the";
import { DAI_CANH, NHAN_SOLE, NHAN_TRE, lich } from "./lich";

const db = (x: number) => Math.pow(10, x / 20);

/** Nhạc CC0 (video-lib/forge) + SFX CC0 tự tổng hợp, ≤ 1 SFX / sự kiện. */
const Tieng: React.FC<{ p: TourProps }> = ({ p }) => {
  const L = lich(p);
  const ev: Array<{ f: number; s: string; v: number }> = [];
  p.canh.forEach((c, i) => {
    const m = L.moc[i];
    if (c.whip) ev.push({ f: Math.max(0, m - 3), s: "whoosh", v: db(-17) });
    (c.nhan ?? []).forEach((_, j) => ev.push({ f: m + c.play + NHAN_TRE + j * NHAN_SOLE, s: "click", v: db(-22) }));
    if (c.kinh) ev.push({ f: m + c.play + c.kinh.tu, s: "shimmer", v: db(-20) });
  });
  if (L.vt) ev.push({ f: L.mocViTri - 3, s: "whoosh", v: db(-16) });
  if (L.sl) ev.push({ f: L.mocSoLieu - 3, s: "whoosh", v: db(-16) });
  ev.push({ f: L.mocKet - 3, s: "whoosh", v: db(-16) });
  ev.push({ f: L.mocKet + ketCtaKhung(p.ket), s: "success-ding", v: db(-19) });
  return (
    <>
      {p.nhac ? <Audio src={staticFile(p.nhac)} volume={(f) => db(p.nhacDb ?? -6) * interpolate(f, [0, 12, L.tong - 36, L.tong], [0, 1, 1, 0], clamp)} /> : null}
      {ev.map((e, i) => (
        <Sequence key={i} from={e.f} durationInFrames={60} layout="none">
          <Audio src={staticFile(`sfx/${e.s}.wav`)} volume={e.v} />
        </Sequence>
      ))}
    </>
  );
};

export const Tour: React.FC<TourProps> = (p) => {
  const L = lich(p);
  const cuoi = p.canh.length - 1;
  const ten = p.ket.ten.replace(/\.$/, "");
  return (
    <AbsoluteFill style={{ backgroundColor: TOKEN.mau.muc }}>
      <FontHeThong />
      {p.canh.map((c, i) => (
        <Sequence key={i} from={L.moc[i]} durationInFrames={DAI_CANH(c) + (i === cuoi ? 14 : 0)}>
          <CanhView c={c} src={p.footage} />
        </Sequence>
      ))}
      <Sequence from={0} durationInFrames={Math.max(30, p.canh[0]?.play ?? 90)}>
        <Hook hook={p.hook} dai={Math.max(30, p.canh[0]?.play ?? 90)} />
      </Sequence>
      {L.vt ? <Sequence from={L.mocViTri} durationInFrames={L.vt + 14}><ViTriView v={p.viTri!} ten={ten} /></Sequence> : null}
      {L.sl ? <Sequence from={L.mocSoLieu} durationInFrames={L.sl + 14}><SoLieuView s={p.soLieu!} ten={ten} /></Sequence> : null}
      <Sequence from={L.mocKet} durationInFrames={150}><Ket ket={p.ket} /></Sequence>
      <Grain />
      <Vignette />
      <Tieng p={p} />
    </AbsoluteFill>
  );
};
