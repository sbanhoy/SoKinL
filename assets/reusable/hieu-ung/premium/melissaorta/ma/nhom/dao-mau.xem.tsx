import { HinhQuet } from "../HinhQuet";
import React from "react";
import { OffthreadVideo, staticFile } from "remotion";
import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { PhuDeMotTu } from "./khoa-dong-b";
import { BatDen, ChuDiaSo, KIEU } from "./dao-mau";

/** Phóng nền và người cùng một mức quanh góc trên trái, cho đầu to cỡ bản gốc. Bọc lớp nền thôi, chữ đứng ngoài nên vẫn đảo màu. */
const gan = (lop: React.ReactNode, tiLe: number, x = 0, y = 0) => <div style={{ position: "absolute", inset: 0, transformOrigin: "0 0", transform: `translate(${x}px,${y}px) scale(${tiLe})` }}>{lop}</div>;
const CANH: CanhThu[] = [
  { ten: "difference-lockup-converge", nen: "t-san", toi: 0.35, ve: (m) => <ChuMo {...m} kieu="difference-lockup-converge" cau="_yêu_|*Nhà phố*|_ven_ sông" hop={{ x: 90, y: 330, rong: 900, cao: 640, can: "giua" }} /> },
  { ten: "difference-pastel-keyword", nen: "t-tuong", nguoi: "t-tuong-nguoi", ve: (m) => <ChuMo {...m} kt={m.kt - 2} kieu="difference-pastel-keyword" cau="*Khách mua*|mỗi ngày" hop={{ x: 60, y: 650, rong: 940, cao: 420 }} /> },
  { ten: "difference-pastel-keyword-sans", nen: "t-kinh", nguoi: "t-kinh-nguoi", veCa: (m, nen, nguoi) => <>{nen}<ChuMo {...m} kt={m.kt - 4} moc={[0, 0, 0, 9, 9]} kieu="difference-pastel-keyword-sans" cau="Dù bạn đang|*Mua ở*" hop={{ x: 150, y: 590, rong: 780, cao: 350 }} />{nguoi}<ChuMo {...m} bd={m.bd + 17} kt={m.kt - 8} moc={[0, 0, 0]} kieu="difference-pastel-keyword-chanh" cau="hay *Đầu tư*" hop={{ x: 250, y: 1150, rong: 600, cao: 210 }} /></>, ve: () => null },
  { ten: "difference-pastel-keyword-hoa", nen: "t-pho", ve: () => null, veCa: (m) => <><OffthreadVideo muted src={staticFile("canh-melissa/pho.mp4")} startFrom={14} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} /><ChuMo {...m} kieu="difference-pastel-keyword-hoa" cau="đang trong|*tầm ngắm*|của mọi người" hop={{ x: 290, y: 1100, rong: 740, cao: 330, can: "giua" }} /></> },
  { ten: "difference-pastel-keyword-bac-serif", nen: "t-pho", ve: (m) => <ChuMo {...m} bd={m.bd - 3} kt={m.kt - 5} kieu="difference-pastel-keyword-bac-serif" cau="Đừng vội|*Mua ngay*|lúc *Giá cao*|_anh ơi_" hop={{ x: 440, y: 1075, rong: 500, cao: 340 }} /> },
  { ten: "difference-type-behind-head", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: (m) => <ChuMo {...m} kieu="difference-type-behind-head" cau="*xem*" hop={{ x: 105, y: 400, rong: 880, cao: 480 }} /> },
  { ten: "difference-type-behind-head-nay", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: (m) => <ChuDiaSo {...m} bd={m.bd - 2} so="1" cau="*Quay*" hop={{ x: 325, y: 288, rong: 370, cao: 270, can: "giua", dung: "duoi" }} /> },
  { ten: "difference-white-behind-head", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: () => null, veCa: (m, nen, nguoi) => <>{gan(nen, 1.15, -162)}<ChuMo bd={m.bd - 1} kt={m.kt - 1} kieu="difference-white-behind-head" cau="Nói|*cho vui*" hop={{ x: 50, y: 178, rong: 980, cao: 620, can: "giua" }} />{gan(nguoi, 1.15, -162)}</> },
  { ten: "difference-white-behind-head", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: (m) => <><PhuDeMotTu cau="Nên|để" moc={[0, 2]} co={190} bd={0} kt={m.bd - 2} hop={{ x: 200, y: 290, rong: 700, cao: 260, can: "giua", dung: "giua" }} /><ChuMo bd={m.bd - 2} kt={m.kt + 1} kieu="difference-white-behind-head-tay" cau="Dành|_cho mai sau_" hop={{ x: 200, y: 270, rong: 700, cao: 460, can: "giua" }} /></> },
  { ten: "difference-white-behind-head-em", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: () => null, veCa: (m, nen, nguoi) => <>{nen}<HinhQuet x={128} y={262} rong={817} bd={m.bd} kt={m.bd + 33} /><ChuMo {...m} kt={m.kt - 6} bd={m.bd + 40} kieu="difference-white-behind-head-em" cau="_Trong lúc còn_|Hoang mang" hop={{ x: 110, y: 362, rong: 870, cao: 390 }} />{nguoi}<ChuMo kieu="script-sans-script-front" cau="_chuyện_|Tiền bạc|_hệ trọng_" bd={m.bd + 2} kt={m.bd + 27} hop={{ x: 270, y: 905, rong: 560, cao: 330, can: "giua" }} /></> },
  { ten: "difference-blend-chest-stack", nen: "t-troi", nguoi: "t-troi-nguoi", truoc: true, ve: (m) => <ChuMo {...m} kt={m.kt - 1} kieu="difference-blend-chest-stack" cau="Chú ý|Bình|*Dương*" hop={{ x: 330, y: 1370, rong: 820, cao: 420 }} /> },
  { ten: "difference-blend-over-scene", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: (m) => <ChuMo bd={0} kt={m.kt - 4} moc={[0, 2, 2]} kieu="difference-blend-over-scene" cau="KHÔNG|*THAM RẺ*" hop={{ x: 190, y: 160, rong: 800, cao: 420 }} bam={(k) => ({ y: -1.1 * Math.max(0, k - 14) })} /> },
  { ten: "light-switch-alternate-lines", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: () => null, veCa: (m, nen, nguoi) => <BatDen {...m} kt={m.kt - 5} nenCanh={nen} nguoi={nguoi} denLuc={m.bd + 46} sangSan="polygon(86% 0, 100% 0, 100% 72%, 86% 72%)" cau="Có khi|mình để quên|Ở TRONG|PHÒNG TẮM" hop={{ x: 80, y: 80, rong: 530, cao: 480 }} dan={[[110, 232], [510, 183], [510, 549], [110, 563]]} /> },
];
registerRootThu(gocThu("dao-mau", CANH, Object.keys(KIEU)));
