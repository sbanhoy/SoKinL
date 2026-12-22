// palm-carry (22/12/2026): chữ đứng trên bàn tay. Mổ từ kelssie3 0831 @21 tới 25 (Zillow, Homes.com, retargeting). Clip anh Long tự quay 22/12.
// Đoạn A: hai tay đẩy lên trần đỡ một chữ, tay tách ra thì câu mở rộng theo đúng khoảng giữa hai tay.
// Đoạn B: hai lòng tay hai bên, mỗi tay đỡ một chữ. Vị trí tay đọc bằng mắt trên khung có kẻ lưới (số khung = khung của clip gốc).
import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ChuKieu } from "./kieu-chu";
import "./chu"; // nạp font

export const A0 = 120, A1 = 210, B0 = 254, B1 = 292;
export const PALM_CARRY_DURATION = A1 - A0 + B1 - B0;
const kep = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const em = { ...kep, easing: Easing.bezier(0.2, 0.9, 0.25, 1) };
const muot = { ...kep, easing: Easing.inOut(Easing.cubic) };
type Moc = Array<[number, number, number]>; // khung gốc, x, y
/** nội suy cong đi đúng qua từng mốc (Hermite), không giật ở mốc */
export const theo = (M: Moc, k: number): [number, number] => {
  const c = Math.max(M[0][0], Math.min(M[M.length - 1][0], k)); let i = 0; while (i < M.length - 2 && c > M[i + 1][0]) i++;
  const [a, b] = [M[i], M[i + 1]]; const h = b[0] - a[0]; const t = (c - a[0]) / h;
  const d = (j: number, q: 1 | 2) => { const u = M[Math.max(0, j - 1)], v = M[Math.min(M.length - 1, j + 1)]; return (v[q] - u[q]) / (v[0] - u[0]); };
  return ([1, 2] as const).map((q) => (2 * t ** 3 - 3 * t * t + 1) * a[q] + (t ** 3 - 2 * t * t + t) * h * d(i, q) + (-2 * t ** 3 + 3 * t * t) * b[q] + (t ** 3 - t * t) * h * d(i + 1, q)) as [number, number];
};
export const DINH: Moc = [[124, 472, 335], [128, 465, 345], [132, 462, 400], [136, 460, 488], [140, 455, 585], [144, 452, 662], [148, 465, 703], [152, 465, 706]];
export const TRAI: Moc = [[149, 470, 0], [150, 455, 0], [152, 375, 0], [153, 325, 0], [154, 260, 0], [156, 150, 0], [158, 35, 0], [160, -60, 0], [164, -260, 0]];
export const PHAI: Moc = [[149, 480, 0], [150, 495, 0], [152, 545, 0], [153, 595, 0], [154, 645, 0], [156, 745, 0], [158, 835, 0], [160, 925, 0], [164, 1100, 0]];
export const TAY_T: Moc = [[256, 60, 1250], [260, 50, 1270], [264, 75, 1325], [268, 100, 1315], [272, 130, 1305], [276, 125, 1275], [280, 160, 1270], [284, 150, 1275], [288, 150, 1310], [292, 160, 1415]];
export const TAY_P: Moc = [[256, 1030, 1350], [260, 1075, 1335], [264, 1060, 1325], [268, 1010, 1335], [272, 985, 1310], [276, 975, 1290], [280, 940, 1280], [284, 930, 1285], [288, 935, 1330], [292, 925, 1490]];
const RONG = 880; // bề ngang câu khi mở hết

const NGHIENG: React.CSSProperties = { fontFamily: "PlayfairP50, serif", fontStyle: "italic", fontWeight: 400, fontStretch: "87.5%", letterSpacing: "-0.045em", lineHeight: 0.92, color: "#1F1A14", whiteSpace: "nowrap", padding: "0.2em 0.1em 0" };
const nay = (k: number, bd: number) => interpolate(k, [bd, bd + 7, bd + 13], [0.15, 1.08, 1], kep);
const Clip: React.FC<{ tu: number }> = ({ tu }) => <OffthreadVideo src={staticFile("premium50/tay-ngua.mp4")} startFrom={tu} muted />;

const DoanA: React.FC<{ kieu: string }> = ({ kieu }) => {
  const k = useCurrentFrame() + A0;
  const [x, y] = theo(DINH, k);
  const len = interpolate(k, [147, 155], [0, 1], muot);
  const L = theo(TRAI, k)[0]; const R = theo(PHAI, k)[0];
  const giua = interpolate(k, [152, 161], [(L + R) / 2, 540], muot);
  const mo = Math.min(1, Math.max(0.02, (R - L - 30) / RONG));
  return (
    <AbsoluteFill>
      <Clip tu={A0} />
      {k >= 127 ? (
        <div style={{ position: "absolute", left: x * (1 - len) + 540 * len, top: (y - 14) * (1 - len) + 522 * len }}>
          <div style={{ ...NGHIENG, fontSize: 230, transform: `translate(-50%,-100%) scale(${nay(k, 127) * (1 + 0.0006 * Math.max(0, k - 160))})`, transformOrigin: "50% 100%", opacity: interpolate(k, [127, 130], [0, 1], kep) }}>mở</div>
        </div>
      ) : null}
      {k >= 150 ? (
        <div style={{ position: "absolute", left: giua, top: 520 }}>
          <div style={{ transform: `translateX(-50%) scaleX(${mo})`, opacity: interpolate(k, [151, 154], [0, 1], kep) }}><ChuKieu kieu={kieu} chot="rộng ra." co={214} bd={146 - A0} rong={980} /></div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
const DoanB: React.FC<{ kieu: string }> = ({ kieu }) => {
  const k = useCurrentFrame() + B0;
  const [xt, yt] = theo(TAY_T, k); const [xp, yp] = theo(TAY_P, k);
  const mo = (bd: number) => interpolate(k, [bd, bd + 3], [0, 1], em);
  return (
    <AbsoluteFill>
      <Clip tu={B0} />
      {k >= 257 ? <div style={{ position: "absolute", left: 175 + (xt - 110) * 0.7, top: yt - 22 }}><div style={{ ...NGHIENG, fontSize: 210, transform: `translate(-50%,-100%) scale(${nay(k, 257)})`, transformOrigin: "30% 100%", opacity: mo(257) }}>cũ</div></div> : null}
      {k >= 262 ? <div style={{ position: "absolute", left: 1046 + (xp - 985) * 0.7, top: yp - 10 }}><div style={{ transform: `translate(-100%,-100%) scale(${nay(k, 262)})`, transformOrigin: "80% 100%", opacity: mo(262) }}><ChuKieu kieu={kieu} chot="mới." co={138} bd={258 - B0} rong={420} /></div></div> : null}
    </AbsoluteFill>
  );
};
export const HuPalmCarry: React.FC<{ kieu: string }> = ({ kieu }) => (
  <AbsoluteFill style={{ backgroundColor: "#1F1A14" }}>
    <Sequence durationInFrames={A1 - A0}><DoanA kieu={kieu} /></Sequence>
    <Sequence from={A1 - A0}><DoanB kieu={kieu} /></Sequence>
  </AbsoluteFill>
);
