import React from "react";
import { staticFile } from "remotion";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { Loe } from "./chuyen-dong-goc";
import { CumLogo, GhimGach, KIEU, LuoiGia, OTich, TrangSanPham } from "./the-ket-a";

const day: React.CSSProperties = { position: "absolute", inset: 0 };
/** mảnh cắt từ nền thử, tránh người */
const manh = (ten: string, co: number, x: number, y: number) => <div style={{ ...day, backgroundImage: `url(${staticFile(`melissaorta/nen/${ten}.jpg`)})`, backgroundSize: `${co}px auto`, backgroundPosition: `-${x}px -${y}px` }} />;
const LOGO1 = <svg viewBox="0 0 100 100" style={{ ...day, width: "100%", height: "100%" }}><circle cx="50" cy="50" r="49" fill="#fff" stroke="#2F8F5B" strokeWidth="2" /><circle cx="50" cy="50" r="36" fill="#2F8F5B" /><path d="M50 24C70 34 70 62 50 76C30 62 30 34 50 24Z" fill="#fff" /><path d="M50 34V72" stroke="#2F8F5B" strokeWidth="3" /></svg>;
const LOGO2 = <svg viewBox="0 0 100 100" style={{ ...day, width: "100%", height: "100%" }}><circle cx="50" cy="50" r="49" fill="#fff" stroke="#2D62B8" strokeWidth="2" /><circle cx="50" cy="50" r="36" fill="#2D62B8" /><path d="M27 62L50 34L73 62Z" fill="#fff" /><rect x="44" y="52" width="12" height="16" fill="#2D62B8" /></svg>;
const SanTrong: React.FC<{ nen: React.ReactNode }> = ({ nen }) => <div style={{ ...day, transformOrigin: "0 100%", transform: "scale(2)" }}>{nen}</div>;
const CANH: CanhThu[] = [
  { ten: "icon-line-draw-underline", nen: "t-troi", nguoi: "t-troi-nguoi", ve: () => null, veCa: (m, nen, nguoi) => { const p = { ...m, kt: m.kt + 16, chu: "đúng chỗ", hinhO: 0.6, tren: "chị Ngọc|gặp được|người giữ hộ", hop: { x: 180, y: 1330, rong: 740, cao: 150, can: "giua" as const } }; return <>{nen}<GhimGach {...p} lop="sau" />{nguoi}<GhimGach {...p} lop="truoc" /><OTich {...m} bd={m.bd + 14} x={110} y={760} so={3} /></>; } },
  { ten: "column-glow-price-grid", nen: "1-nen", ve: () => null, veCa: (m, nen) => <><div style={{ ...day, transformOrigin: "0 0", transform: "scale(2.1)" }}>{nen}</div><LuoiGia {...m} tam={[540, 900]} phuDe={[{ cau: "chọn|mẫu nào|*cũng được*", moc: [9, 14, 19], het: 37 }, { cau: "giá từ|1,48 tỷ", moc: [38, 43], het: 200 }]} cot={[
    { dau: "Mẫu A|2 phòng", anh: [manh("t-san", 700, 0, 520), manh("t-troi", 560, 0, 100), manh("t-kinh", 600, 0, 60)] },
    { dau: "Mẫu B|3 phòng", anh: [manh("t-pho", 620, 0, 520), manh("t-ngoai", 700, 330, 0), manh("t-san", 620, 60, 60)] },
    { dau: "Mẫu C|4 phòng", anh: [manh("t-troi", 700, 40, 780), manh("t-tuong", 620, 0, 0), manh("t-pho", 560, 270, 0)] }]} /></> },
  { ten: "product-page-parallax", nen: "t-pho", ve: (m) => <TrangSanPham {...m} kt={m.kt + 15} moc={[0, 66, 104]} mon={[{ chu: "Nhà thô|sàn rộng|để anh chị|tự thiết kế", anh: manh("t-san", 1400, 0, 560), mau: "#F59A0A" }, { chu: "Ban công|nhìn ra|một khoảng|vườn cây", anh: manh("t-troi", 1300, 0, 1180), mau: "#EC0C08" }, { chu: "Bếp nhỏ|gọn gàng|mà vẫn|đủ đồ", anh: manh("t-kinh", 1300, 0, 700), mau: "#2F8F5B" }]} /> },
  { ten: "brand-logo-caption", nen: "t-san", ve: () => null, veCa: (m, nen) => <><SanTrong nen={nen} /><CumLogo bd={m.bd + 4} kt={m.bd + 29} logo={LOGO1} ten="Công viên|cây xanh" tam={[540, 1080]} coLogo={[290, 290]} rongTen={420} /><CumLogo bd={m.bd + 31} kt={m.kt + 9} logo={LOGO2} ten="Trường học|đầu ngõ" tam={[540, 1080]} coLogo={[290, 290]} rongTen={420} /><Loe mau="#FFE3C8" bang={[[62, 0], [64, 0.7], [66, 1], [68, 0.75], [71, 0.3]]} /></> },
];
registerRootThu(gocThu("the-ket-a", CANH, Object.keys(KIEU)));
