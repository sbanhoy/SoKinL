import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { type BonGoc, maTran } from "../mat";
import { ChuSauNguoi, DiQuaMat, KIEU, MAY_112, type May, MayLui, PhuDeTuong, coMayLui, matDung, matSan, theoMay } from "./kien-truc-b";
import { chieu } from "./kien-truc-b.guong";

const day: React.CSSProperties = { position: "absolute", inset: 0 };
/** Đầu người nhún theo bước: gốc 083 lên xuống 8 px, một nhịp 17 khung. */
const nhun = (q: number, lech = 0) => 4.5 * Math.cos((2 * Math.PI * (q - 2 - lech)) / 17);
type M = { bd: number; kt: number };
const anh = (ten: string) => <Img src={staticFile(`melissaorta/nen/${ten}.png`)} style={{ ...day, width: 1080, height: 1920 }} />;
/** Người đã tách nền trượt ngang qua sân trống, giả cảnh đi bộ. */
const DiNgang: React.FC<{ m: M; nen: React.ReactNode }> = ({ m, nen }) => {
  const k = useCurrentFrame() - m.bd; const dx = 260 - 9 * k;
  return <><div style={{ ...day, transformOrigin: "0 100%", transform: "scale(2)" }}>{nen}</div>
    <ChuSauNguoi {...m} kt={m.kt - 4} toTu={11} to="Khắp nơi" hop={{ x: 170, y: 1040, rong: 740, cao: 270, can: "giua" }} lopNguoi={<div style={{ ...day, transform: `translate(${dx}px,${(-230 + nhun(k)).toFixed(1)}px)` }}>{anh("t-san-nguoi")}</div>}
      nhan={[{ s: "cùng bạn", bam: (q) => [660 + 260 - 9 * q, 704 + nhun(q)], rong: 330 }, { s: "mình đi", bam: (q) => [430 + 300 - 11.5 * q, 964 + 1.4 * nhun(q, 6)], tu: 3, rong: 300 }]} /></>;
};
/** Máy bước tới 0,54 lần chiều cao máy mỗi giây; k = 40 là đúng chỗ đứng của khung gốc 112. */
/** Cầm tay: nghiêng và cúi nhịp 18 khung, đo từ góc của «Justin» (-2,7 độ ở khung 69, +0,5 ở 75, -3,3 ở 84). */
const may = (k: number): May => ({ ...MAY_112, cui: MAY_112.cui + 0.9 * Math.sin((2 * Math.PI * (k - 4)) / 18) + 0.4 * Math.sin((2 * Math.PI * k) / 41), lan: 1.5 * Math.sin((2 * Math.PI * k) / 18) + 0.6 * Math.sin((2 * Math.PI * k) / 47), z: (0.46 * (k - 40)) / 30 });
const DAI = 124;
/** Chân nhà quay 22 độ, giải từ khung gốc; chữ đứng song song mặt nhà, hàng chữ sàn chạy theo chân nhà. */
const QUAY = 22;
const tuan = (g: number) => (g * Math.PI) / 180;
const NHA = { x: 0.06, z: 2.04 };
const TREO = theoMay((m) => matDung(m, { x: -0.655, y: 0.755, z: 1.5, quay: QUAY, rong: 1.1, cao: 0.56 }), may, DAI);
const DAT = theoMay((m) => matSan(m, { x: -0.5, z: 0.09, quay: QUAY, rong: 1.36, cao: 0.6596 }), may, DAI);
const THEM = theoMay((m) => matSan(m, { x: -0.17, z: 0.98, quay: QUAY, rong: 0.52, cao: 0.075 }), may, DAI);

const Tam: React.FC<{ goc: BonGoc | null; rong: number; cao: number; children: React.ReactNode }> = ({ goc, rong, cao, children }) => (goc ? <div style={{ position: "absolute", left: 0, top: 0, width: rong, height: cao, overflow: "hidden", transformOrigin: "0 0", transform: maTran(rong, cao, goc) }}>{children}</div> : null);
const cat = (src: string, x: number, y: number, w: number, h: number, W: number, H: number, lat = false) => <Img src={staticFile(`melissaorta/nen/${src}`)} style={{ position: "absolute", width: (1080 * W) / w, height: (1920 * H) / h, left: (-x * W) / w, top: (-y * H) / h, maxWidth: "none", transformOrigin: `${((x + w / 2) * W) / w}px 0`, transform: lat ? "scaleX(-1)" : undefined }} />;
/** Vùng trên sàn, đã cắt bỏ phần nằm sát dưới chân máy để mép không bị gãy. */
const vungSan = (m: May, ds: readonly (readonly [number, number])[]) => {
  const g = (m.z ?? 0) - 0.2;
  const cat_ = ds.flatMap((p, i): (readonly [number, number])[] => { const q = ds[(i + 1) % ds.length]; const cheo = (p[1] < g) !== (q[1] < g); const giao: (readonly [number, number])[] = cheo ? [[p[0] + ((q[0] - p[0]) * (g - p[1])) / (q[1] - p[1]), g]] : []; return p[1] >= g ? [p, ...giao] : giao; });
  if (cat_.length < 3) return "polygon(0 0,0 0,0 0)"; // đã ra sau máy: polygon rỗng thì Chrome bỏ cắt, vùng tràn cả sàn
  return `polygon(${cat_.map(([x, z]) => chieu(m, [x, 0, z]).diem.map((v) => `${v.toFixed(1)}px`).join(" ")).join(",")})`;
};
const lenNghieng = (x: number, z: number, xa: number): [number, number] => [x + xa, z + xa * Math.tan(tuan(QUAY))];
/** Cảnh thử dựng bằng ảnh thật của clip: sàn bê tông, mặt đá và cửa kính, người đi ngang phía sau chữ đứng. */
const DiVao: React.FC<{ m: M }> = ({ m }) => {
  const k = useCurrentFrame() - m.bd; const y = may(k);
  const o = Array.from({ length: 10 }, (_, i) => i / 2 - 2.5).flatMap((x) => Array.from({ length: 11 }, (_, j) => [x, j / 2 - 1.5] as const));
  const dat = (ds: [number, number][]) => <div style={{ ...day, clipPath: vungSan(y, ds) }}>{o.map(([x, z]) => <Tam key={`${x}${z}`} goc={matSan(y, { x, z, quay: 0, rong: 0.502, cao: 0.502 })} rong={300} cao={300}><DatVuon /></Tam>)}</div>;
  const trai: [number, number][] = [lenNghieng(-0.26, 0.89, -3), [-0.26, 0.89], [-0.22, 0.05], [-0.18, -1.2], [-3.2, -1.2]];
  const phai: [number, number][] = [lenNghieng(0.41, 1.16, 3), [0.41, 1.16], [0.59, 0.35], [0.94, -1.2], [3.4, -1.2]];
  const nguoiX = 0.86 - 0.0125 * k;
  const chanNha = (u: number): [number, number] => [NHA.x + u * Math.cos(tuan(QUAY)), NHA.z + u * Math.sin(tuan(QUAY))];
  const cotNguoi = chieu(y, [nguoiX, 0, 1.8 + nguoiX * Math.tan(tuan(QUAY))]); const pxNguoi = (1.3 * y.f) / cotNguoi.sau;
  return <>
    <div style={{ ...day, background: "#2a2c31" }} />
    {o.map(([x, z]) => { const [c, d] = [Math.round(x * 2), Math.round(z * 2)]; const [n, h] = [((c % 2) + 2) % 2, ((d % 2) + 2) % 2]; return <Tam key={`${x}${z}`} goc={matSan(y, { x, z, quay: 0, rong: 0.502, cao: 0.502 })} rong={300} cao={300}><div style={{ ...day, transform: `scale(${n ? -1 : 1},${h ? -1 : 1})`, filter: "brightness(1.02) saturate(.7)" }}>{cat("t-kinh.jpg", 60, 430, 210, 210, 300, 300)}</div></Tam>; })}
    {dat(trai)}{dat(phai)}
    <div style={{ ...day, filter: "blur(3px)" }}><div style={{ ...day, background: "rgba(16,17,30,.57)", clipPath: vungSan(y, [[-3, -1.28], [0.68, 0.51], [4, 2.1], [4, 9], [-4, 9]]) }} /></div>
    {[-3, -2, -1, 0, 1, 2].map((i) => { const [x, z] = chanNha(i * 1.08); return <Tam key={i} goc={matDung(y, { x, z, quay: QUAY, rong: 1.084, cao: 1.9 })} rong={1080} cao={1900}><div style={{ ...day, transform: i % 2 ? "scaleX(-1)" : undefined }}><div style={{ ...day, transformOrigin: "0 0", transform: "translateY(4px) skewY(-1.15deg) scaleY(1.02)" }}>{cat("t-kinh.jpg", 0, 0, 1080, 1900, 1080, 1900)}<div style={{ position: "absolute", left: 425, top: 860, width: 470, height: 1040, overflow: "hidden" }}>{cat("t-kinh.jpg", 0, 860, 425, 1040, 470, 1040)}</div></div></div></Tam>; })}
    <div style={{ position: "absolute", left: cotNguoi.diem[0] - 0.5 * pxNguoi, top: cotNguoi.diem[1] - pxNguoi, width: pxNguoi, height: pxNguoi, overflow: "hidden" }}>{cat("t-san-nguoi.png", 335, 955, 760, 760, pxNguoi, pxNguoi)}</div>
    <DiQuaMat {...m} kt={m.kt - 12} treo={{ cau: "Nhà bên hồ|mở cửa", rong: 960, cao: 489, dan: TREO, moc: [0, 6, 10, 27, 30] }} dat={{ cau: "12 Ngõ Xanh|Khu Vườn", rong: 1000, cao: 485, dan: DAT, moc: [24, 27, 30, 33, 36] }} them={{ cau: "mời anh chị vào", rong: 900, cao: 130, dan: THEM, moc: [58, 60, 62, 64] }} />
  </>;
};
/** Đất vườn sẫm, vụn vỏ cây: nhiễu hạt, không dùng ảnh ngoài. */
const DatVuon: React.FC = () => <svg width="300" height="300"><filter id="kbDat"><feTurbulence type="fractalNoise" baseFrequency="0.09 0.2" numOctaves="4" seed="7" /><feColorMatrix values="0.26 0.18 0 0 -0.09  0.18 0.13 0 0 -0.075  0.16 0.11 0 0 -0.065  0 0 0 0 1" /></filter><rect width="300" height="300" filter="url(#kbDat)" /></svg>;
const LuiXa: React.FC<{ m: M; nen: React.ReactNode }> = ({ m, nen }) => <><div style={{ ...day, transformOrigin: "50% 40%", transform: `scale(${1 + 0.3 * (coMayLui(useCurrentFrame() - m.bd) - 1)})` }}>{nen}</div><MayLui {...m} moc={[0, 4, 10, 26]} tat={[19, 23]} cau="Đây|là một|*căn nhà*|để ở lâu dài" tiLe={0.82} tam={[500, 1470]} /></>;
const CANH: CanhThu[] = [
  { ten: "occluded-ground-word-with-followers", nen: "t-san", ve: () => null, veCa: (m, nen) => <DiNgang m={m} nen={nen} /> },
  { ten: "walk-through-planes", nen: "t-san", ve: () => null, veCa: (m) => <DiVao m={m} /> },
  { ten: "film-subtitle-on-wall", nen: "1-nen", nguoi: "1-nguoi", ve: (m) => <PhuDeTuong {...m} kt={m.kt + 4} cau={["Buổi sáng mở cửa ra,", "nắng vào tới tận bếp,", "gió đi qua hết cả nhà"]} x={90} y={262} rong={780} moc={[[0, 4, 8, 13, 17], [32, 36, 41, 46, 50], [80, 84, 88, 92, 96, 100]]} /> },
  { ten: "camera-pullback-stack", nen: "t-troi", ve: () => null, veCa: (m, nen) => <LuiXa m={m} nen={nen} /> },
];
registerRootThu(gocThu("kien-truc-b", CANH, Object.keys(KIEU)));
