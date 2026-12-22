// canh.tsx: một cảnh tour = footage chạy → DỪNG HÌNH → nhãn D2 vẽ đường dẫn tới đúng vật (+ kính lúp, tên phòng).
// Port từ work/2026-12-18-bylucus-kit/remotion/src/diamond/DiamondSky.tsx (Diamond Sky v2, 21/12/2026).
import React from "react";
import { AbsoluteFill, Freeze, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CanMau, ChuTieuDe, TOKEN, bong, ease, hexA, msToF, nhip } from "./he-thong";
import { clamp } from "./phu";
import type { Canh, Kinh, Nhan } from "./kieu";
import { DAI_CANH, FPS, NHAN_SOLE, NHAN_TRE } from "./lich";

const M = TOKEN.mau;

/** Nhãn thiết bị D2 (chấm → đường dẫn → chữ mono) trên ô kem để đọc được trên nội thất sáng. */
const NhanTB: React.FC<Nhan & { batDau: number }> = ({ so, ten, vx, vy, x, y, batDau }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = TOKEN.dauTay.nhan;
  const n = TOKEN.chu.nhan;
  const pDuong = nhip(f - batDau, fps, "vao", 260);
  const pChu = nhip(f - batDau - msToF(d.sang * 0.6, fps), fps, "vao", 260);
  const dai = Math.hypot(x - vx, y - vy);
  const duoi = vy < y;
  const co = n.coMax * 1.05;
  const hop = co * n.leading + 22;
  // ước bề rộng ô (mono ≈ 0,66 em/ký tự gồm tracking) → kẹp không tràn mép phải (lề an toàn 40 px)
  const rong = (ten.length + 3) * co * 0.66 + 36;
  const trai = Math.max(40, Math.min(x - 6, 1040 - rong));
  return (
    <>
      <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width="100%" height="100%">
        <circle cx={vx} cy={vy} r={12 * Math.min(1, pDuong * 2)} fill={hexA(M.nen, 0.85)} />
        <circle cx={vx} cy={vy} r={6 * Math.min(1, pDuong * 2)} fill={M.nhan} />
        <line x1={vx} y1={vy} x2={x} y2={y} stroke={hexA(M.nen, 0.9)} strokeWidth={6} strokeLinecap="round" strokeDasharray={dai} strokeDashoffset={dai * (1 - pDuong)} />
        <line x1={vx} y1={vy} x2={x} y2={y} stroke={M.muc} strokeWidth={2.5} strokeDasharray={dai} strokeDashoffset={dai * (1 - pDuong)} />
      </svg>
      <div style={{ position: "absolute", left: trai, top: duoi ? y + 8 : y - hop - 8, padding: "10px 18px", background: hexA(M.nen, 0.94), borderRadius: 6, whiteSpace: "nowrap",
        filter: bong(0.2), fontFamily: n.family, fontWeight: n.dam, fontSize: co, letterSpacing: `${n.tracking}em`, lineHeight: n.leading, textTransform: "uppercase",
        opacity: pChu, transform: `translateY(${(1 - pChu) * (duoi ? -10 : 10)}px)` }}>
        <span style={{ color: M.nhan }}>{String(so).padStart(2, "0")} </span>
        <span style={{ color: M.muc }}>{ten}</span>
      </div>
    </>
  );
};

/** Khung footage nguồn của cảnh ở khung cục bộ f (chạy rồi đứng). */
const khungNguon = (c: Canh, f: number) => Math.round(c.a * FPS + Math.min(f, c.play));

export const Footage: React.FC<{ src: string; k: number }> = ({ src, k }) => (
  <CanMau>
    <Freeze frame={0}>
      <OffthreadVideo startFrom={k} src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </Freeze>
  </CanMau>
);

const KinhLup: React.FC<{ kinh: Kinh; src: string; k: number; f: number }> = ({ kinh, src, k, f }) => {
  const { fps } = useVideoConfig();
  const p = nhip(f - kinh.tu, fps, "vao", 320);
  if (p <= 0) return null;
  const lx = kinh.lx + Math.sin(f / 9) * 5, ly = kinh.ly + Math.cos(f / 11) * 4;
  const r = kinh.r * (0.6 + 0.4 * p);
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <AbsoluteFill style={{ filter: bong(0.9) }}>
        <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width="100%" height="100%">
          <g transform={`translate(${lx + r * 0.72} ${ly + r * 0.72}) rotate(45)`}>
            <rect x={0} y={-13} width={60} height={26} rx={6} fill={M.muc} />
            <rect x={56} y={-21} width={170} height={42} rx={21} fill={M.muc} />
          </g>
          <circle cx={lx} cy={ly} r={r + 9} fill={M.muc} />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `circle(${r}px at ${lx}px ${ly}px)` }}>
        <AbsoluteFill style={{ transform: `translate(${lx}px, ${ly}px) scale(${kinh.phong}) translate(${-kinh.tx}px, ${-kinh.ty}px)`, transformOrigin: "0 0" }}>
          <Footage src={src} k={k} />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: `radial-gradient(circle at ${lx}px ${ly}px, ${hexA(M.muc, 0)} ${r * 0.72}px, ${hexA(M.muc, 0.32)} ${r}px)` }} />
      </AbsoluteFill>
      <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width="100%" height="100%">
        <path d={`M ${lx - r * 0.62} ${ly - r * 0.5} A ${r * 0.8} ${r * 0.8} 0 0 1 ${lx - r * 0.05} ${ly - r * 0.8}`} fill="none" stroke={hexA(M.nen, 0.7)} strokeWidth={8} strokeLinecap="round" />
      </svg>
    </AbsoluteFill>
  );
};

/** Tên phòng: serif lớn trên dải kem mờ phía trên. ChuTieuDe đọc useCurrentFrame → cảnh PHẢI nằm trong <Sequence>. */
const TieuDePhong: React.FC<{ chu: string; dai: number; f: number }> = ({ chu, dai, f }) => {
  const { fps } = useVideoConfig();
  const ra = nhip(f - (dai - 10), fps, "ra", 300);
  return (
    <AbsoluteFill style={{ opacity: 1 - ra }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${hexA(M.nen, 0.92)} 0%, ${hexA(M.nen, 0.75)} 14%, ${hexA(M.nen, 0)} 26%)`, opacity: nhip(f, fps, "vao", 300) }} />
      <div style={{ position: "absolute", left: 76, top: 170 }}>
        <ChuTieuDe chu={chu} co={170} batDau={4} />
      </div>
    </AbsoluteFill>
  );
};

export const CanhView: React.FC<{ c: Canh; src: string }> = ({ c, src }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = khungNguon(c, f);
  const fd = f - c.play; // khung trong pha dừng
  const day = c.day ?? 0.05;
  const pDay = fd > 0 && c.hold > 0 ? interpolate(fd, [0, c.hold], [0, 1], { ...clamp, easing: ease.truot }) : 0;
  const nhan = c.nhan ?? [];
  const tam = nhan.length ? { x: nhan.reduce((s, n) => s + n.vx, 0) / nhan.length, y: nhan.reduce((s, n) => s + n.vy, 0) / nhan.length } : { x: 540, y: 960 };
  const pW = c.whip ? nhip(f, fps, "vao", 240) : 1; // whip vào: trượt ngang + nhoè
  const chop = fd >= 0 && fd < 6 && c.hold > 0 ? interpolate(fd, [0, 1, 6], [0, 0.35, 0], clamp) : 0; // chớp kem lúc dừng
  return (
    <AbsoluteFill style={{ backgroundColor: M.muc, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${(1 - pW) * 420}px) scale(${1 + day * pDay})`, transformOrigin: `${tam.x}px ${tam.y}px`, filter: (1 - pW) * 28 > 0.5 ? `blur(${(1 - pW) * 28}px)` : undefined }}>
        <Footage src={src} k={k} />
        {c.kinh ? <KinhLup kinh={c.kinh} src={src} k={k} f={fd} /> : null}
        {fd >= 0 ? nhan.map((n, i) => <NhanTB key={i} {...n} batDau={c.play + NHAN_TRE + i * NHAN_SOLE} />) : null}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: M.nen, opacity: chop }} />
      {c.tieuDe ? <TieuDePhong chu={c.tieuDe} dai={DAI_CANH(c)} f={f} /> : null}
    </AbsoluteFill>
  );
};
