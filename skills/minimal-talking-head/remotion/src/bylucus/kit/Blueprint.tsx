// blueprint v3 (bylucus 06, Task 6 đợt 1B). Phiếu: art-direction-hieu-ung/dot1/THIET-KE-blueprint.md
// Dò cạnh TỪNG KHUNG bằng bộ lọc SVG trên chính clip (Pexels 37579079, phố nhìn cao) → nét kem trên nền bản vẽ,
// lan từ vạch qua đường; cảnh thật tràn vào qua nét. Cắt sang A-roll cũng hiện bằng nét rồi tràn.
import React from "react";
import { AbsoluteFill, Freeze, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FontHeThong, Grain, NenChatLieu, TOKEN, Vignette, ease, hexA, mauTheo, nhip } from "./he-thong";
import { ARoll, Clip, KhungPhac, clamp, useARoll } from "./dot1-chung";
import type { Chung } from "./chung";
import { NhanBy } from "./by-chung";

export const BLUEPRINT_DURATION = 120;
const M = mauTheo("banve");
const LAN = [4, 40];
const TRAN = [38, 72];
const CAT = 92; // cắt sang A-roll (nét → thật)
const MONO = TOKEN.chu.nhan.family;
export type NhanCanh = { ten: string; phu: string; /** điểm trên khung clip 1080x1920 */ x: number; y: number; dx: number; dy: number; ben: "trai" | "phai" };
export type BlueprintProps = Chung & { /** clip cảnh thật trong public của job */ clip: string; tuClip?: number; nhan: string; /** 3 dòng khối tên bản vẽ */ khoiTen: [string, string, string]; /** nét lan ra từ điểm này */ goc: { x: number; y: number }; /** tối đa 3 nhãn */ nhanCanh: NhanCanh[] };
export const BLUEPRINT_MAU: BlueprintProps = {
  clip: "bylucus/pho.mp4", tuClip: 40, nhan: "BẢN VẼ", khoiTen: ["PHỐI CẢNH", "TỜ A-01", "KHÔNG THEO TỈ LỆ"], goc: { x: 800, y: 1720 },
  nhanCanh: [
    { ten: "Vạch qua đường", phu: "lối người đi bộ", x: 820, y: 1700, dx: 40, dy: -190, ben: "trai" },
    { ten: "Làn xe đạp", phu: "sơn xanh, tách làn", x: 170, y: 1180, dx: 70, dy: -120, ben: "phai" },
    { ten: "Điểm tụ", phu: "phối cảnh một điểm", x: 340, y: 840, dx: 80, dy: -150, ben: "phai" },
  ],
};

const LocNet: React.FC<{ id: string }> = ({ id }) => {
  const [r, g, b] = [0, 2, 4].map((k) => parseInt(M.muc.slice(1 + k, 3 + k), 16) / 255);
  return (
    <svg width="0" height="0" style={{ position: "absolute" }}>
      <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feColorMatrix type="saturate" values="0" />
        <feGaussianBlur stdDeviation="1.1" />
        <feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" />
        <feColorMatrix type="matrix" values={`0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  2.6 2.6 2.6 0 -0.46`} />
      </filter>
    </svg>
  );
};

const mat = (x: number, y: number, R: number, mem: number) =>
  `radial-gradient(circle at ${x}px ${y}px, black ${Math.max(0, R)}px, transparent ${Math.max(0, R) + mem}px)`;

const Luoi: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: 19 }).map((_, k) => <line key={`d${k}`} x1={k * 60} y1={0} x2={k * 60} y2={1920} stroke={hexA(M.muc, k % 5 === 0 ? 0.16 : 0.07)} />)}
    {Array.from({ length: 33 }).map((_, k) => <line key={`n${k}`} x1={0} y1={k * 60} x2={1080} y2={k * 60} stroke={hexA(M.muc, k % 5 === 0 ? 0.16 : 0.07)} />)}
  </svg>
);

const KhoiTen: React.FC<{ f: number; chu3: BlueprintProps["khoiTen"] }> = ({ f, chu3 }) => {
  const { fps } = useVideoConfig();
  const x = 600;
  const y = 130;
  const w = 420;
  const hang = chu3.map((c, k): [string, number] => [c, k === 0 ? 62 : 50]);
  const p = nhip(f - 14, fps, "vao", 400);
  return (
    <>
      <div style={{ position: "absolute", left: x, top: y, width: w, background: hexA(M.nen, 0.88 * p), fontFamily: MONO, color: M.muc }}>
        {hang.map(([chu, h], k) => (
          <div key={k} style={{ height: h, display: "flex", alignItems: "center", paddingLeft: 16, borderBottom: k < 2 ? `1.5px solid ${hexA(M.muc, 0.6)}` : undefined,
            fontFamily: k === 0 ? TOKEN.chu.than.family : MONO, fontWeight: k === 0 ? 800 : 500, fontSize: k === 0 ? 40 : 30, letterSpacing: k === 0 ? "0.02em" : "0.08em",
            opacity: nhip(f - 18 - k * 4, fps, "vao") }}>{chu}</div>
        ))}
      </div>
      <KhungPhac x={x} y={y} w={w} h={162} batDau={12} mau={M.muc} day={2.4} />
    </>
  );
};

const NetARoll: React.FC<{ khungSo: number }> = ({ khungSo }) => {
  const src = useARoll();
  return <Freeze frame={0}><OffthreadVideo src={src} startFrom={khungSo} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: "url(#kbp-net)" }} /></Freeze>;
};

export const Blueprint: React.FC<BlueprintProps> = ({ clip, tuClip = 0, nhan, khoiTen, goc, nhanCanh, aroll, tu = 40 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sau = Boolean(aroll) && f >= CAT;
  const s = 1 + 0.07 * interpolate(f, [0, CAT], [0, 1], clamp);
  const ty = interpolate(f, [0, CAT], [0, -30], clamp);
  const pLan = interpolate(f, LAN, [0, 1], { ...clamp, easing: ease.truot });
  const pTran = interpolate(f, TRAN, [0, 1], { ...clamp, easing: ease.truot });
  const dNet = 1 - 0.65 * pTran;
  const pt = (x: number, y: number): [number, number] => [540 + (x - 540) * s, 960 + (y - 960) * s + ty];
  // sau khi cắt: A-roll hiện bằng nét 4 khung rồi tràn từ mặt người nói
  const pA = interpolate(f, [CAT + 4, CAT + 18], [0, 1], { ...clamp, easing: ease.truot });
  const anNhan = !aroll ? 1 : 1 - interpolate(f, [CAT - 8, CAT], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <FontHeThong />
      <LocNet id="kbp-net" />
      <NenChatLieu theme="banve" />
      <Luoi />
      {!sau ? (
        <AbsoluteFill style={{ transform: `translateY(${ty}px) scale(${s})`, transformOrigin: "540px 960px" }}>
          <AbsoluteFill style={{ WebkitMaskImage: mat(goc.x, goc.y, pTran * 2300 - 300, 320), maskImage: mat(goc.x, goc.y, pTran * 2300 - 300, 320) }}>
            <Clip src={clip} tu={tuClip} theme="giay" />
          </AbsoluteFill>
          <AbsoluteFill style={{ opacity: dNet, WebkitMaskImage: mat(goc.x, goc.y, pLan * 2300, 140), maskImage: mat(goc.x, goc.y, pLan * 2300, 140) }}>
            <OffthreadVideo src={staticFile(clip)} startFrom={tuClip} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: "url(#kbp-net)" }} />
          </AbsoluteFill>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill>
          <AbsoluteFill style={{ WebkitMaskImage: mat(540, 980, pA * 2200 - 200, 260), maskImage: mat(540, 980, pA * 2200 - 200, 260) }}>
            <ARoll tu={tu} f={f} />
          </AbsoluteFill>
          <AbsoluteFill style={{ opacity: 1 - pA }}>
            <NetARoll khungSo={Math.max(0, Math.round(tu + f))} />
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      {!sau ? (
        <AbsoluteFill style={{ opacity: anNhan }}>
          <div style={{ position: "absolute", top: 150, left: 80, fontFamily: MONO, fontSize: 30, letterSpacing: "0.12em", color: M.nhan, opacity: nhip(f - 2, fps, "vao"), padding: "2px 10px", background: hexA(M.nen, 0.7 * pTran) }}>{nhan}</div>
          <KhoiTen f={f} chu3={khoiTen} />
          {nhanCanh.slice(0, 3).map((n, i) => {
            const q = pt(n.x, n.y);
            return <NhanBy key={i} so={i + 1} ten={n.ten} phu={n.phu} vx={q[0]} vy={q[1]} x={q[0] + n.dx} y={q[1] + n.dy} ben={n.ben} batDau={12 + i * 10} theme="banve" co={44} scrim />;
          })}
        </AbsoluteFill>
      ) : null}
      <Grain />
      <AbsoluteFill style={{ opacity: sau ? 1 - pA : 1 }}>
        <Vignette />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
