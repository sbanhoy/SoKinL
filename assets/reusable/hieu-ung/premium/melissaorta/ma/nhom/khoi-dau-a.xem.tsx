import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { ChuMo } from "../ChuMo";
import { type CanhThu, type Moc, registerRootThu, gocThu } from "../khung-thu";
import { BaCum, KIEU } from "./khoi-dau-a";
import { Khi, Loe, MayChu, theoBang } from "./chuyen-dong-goc";

// Máy lùi của 045, đo từng khung ở clip gốc (khớp điểm ảnh): 1,6 lúc chữ rơi, về 1 trong khoảng 20 khung. Khung 0 = lúc chữ vào.
const MAY_LUI = [1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.596, 1.587, 1.574, 1.562, 1.545, 1.51, 1.464, 1.37, 1.273, 1.195, 1.133, 1.098, 1.071, 1.052, 1.036, 1.025, 1.017, 1.011, 1.006, 1.002, 1];
const phong045 = (g: number) => MAY_LUI[Math.min(MAY_LUI.length - 1, Math.max(0, Math.round(g)))];
const TAM_045: [number, number] = [600, 900];
/** Nền trời, chữ, người cùng phóng quanh một tâm. Trời cắt từ góc trống của t-troi, người nhỏ lấy từ t-pho để tỉ lệ đầu và chữ giống gốc. */
const Canh045: React.FC<{ m: Moc }> = ({ m }) => {
  const tiLe = phong045(useCurrentFrame() - m.bd);
  const lop: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden", transform: `scale(${tiLe})`, transformOrigin: `${TAM_045[0]}px ${TAM_045[1]}px` };
  return (
    <>
      <div style={lop}><Img src={staticFile("melissaorta/nen/t-troi.jpg")} style={{ position: "absolute", left: 0, top: -617, width: 2322, height: 4128 }} /></div>
      <ChuMo {...m} kt={m.kt - 7} kieu="scene-pinned-weight-drop" cau="Góc|cà phê|quen" hop={{ x: 400, y: 682, rong: 450, cao: 400 }} bam={(f) => ({ tiLe: phong045(f - m.bd), quanh: TAM_045 })} />
      <div style={lop}><Img src={staticFile("melissaorta/nen/t-pho-nguoi.png")} style={{ position: "absolute", left: -34, top: 0, width: 1080, height: 1920 }} /></div>
    </>
  );
};

const CANH: CanhThu[] = [
  { ten: "brick-block-spring", nen: "t-troi", ve: (m) => <ChuMo {...m} kieu="brick-block-spring" cau="Cả nhà|mình có|mua luôn|không" hop={{ x: 235, y: 970, rong: 640, cao: 520 }} /> },
  { ten: "scene-pinned-weight-drop", nen: "t-troi", ve: () => null, veCa: (m) => <Canh045 m={m} /> },
  { ten: "thin-heavy-letter-pop-swing", nen: "t-tuong", nguoi: "t-tuong-nguoi", ve: (m) => <ChuMo {...m} kieu="thin-heavy-letter-pop-swing" cau="Sao ai|cũng khen|em thế?" hop={{ x: 206, y: 640, rong: 430, cao: 430 }} /> },
  {
    ten: "three-clusters-around-head", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", toi: 0.22,
    ve: () => null,
    // 089: cả cảnh cháy trắng lúc mở, và lúc ra thì cả nền, người, chữ cùng bị quật chéo xuống phải trong 4 khung
    veCa: (m, nen, nguoi) => (
      <>
        {nen}<Khi tu={m.kt + 5}>{nguoi}</Khi>
        <Khi den={m.kt + 5}>
          <MayChu quanh="50% 40%" theo={(f) => { const g = f - m.kt; return g < 1 ? {} : { x: theoBang([[0, 0], [1, 22], [2, 70], [3, 170], [4, 330]], g), y: theoBang([[0, 0], [1, 14], [2, 44], [3, 105], [4, 200]], g), xoay: 1.3 * g, tiLe: 1 + 0.07 * g, nhoe: theoBang([[0, 0], [1, 5], [2, 12], [3, 22], [4, 32]], g) }; }}>
            {nen}
            <BaCum trai="sao|không|mua" tren="Căn nhà" phai="ở|khu|này?" hop={{ x: 48, y: 452, rong: 950, cao: 480 }} bd={m.bd} nhip={{ trai: 3, tren: 10, phai: 21 }} bam={(f) => ({ x: (f - 8) * 0.45, y: (f - 8) * 0.22 })} />
            {nguoi}
          </MayChu>
        </Khi>
        <Loe bang={[[7, 0], [8, 0.95], [10, 0.88], [12, 0.62], [16, 0.3], [24, 0]]} />
      </>
    ),
  },
];
registerRootThu(gocThu("khoi-dau-a", CANH, Object.keys(KIEU)));
