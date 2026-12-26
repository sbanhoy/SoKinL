import { OffthreadVideo, staticFile } from "remotion";
import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { BatDen, ChuDiaSo, KIEU } from "./dao-mau";

const CANH: CanhThu[] = [
  { ten: "difference-lockup-converge", nen: "t-san", toi: 0.35, ve: (m) => <ChuMo {...m} kieu="difference-lockup-converge" cau="_xây_|*Tổ ấm*|_ở_ Long An" hop={{ x: 90, y: 330, rong: 900, cao: 640, can: "giua" }} /> },
  { ten: "difference-pastel-keyword", nen: "t-tuong", nguoi: "t-tuong-nguoi", ve: (m) => <ChuMo {...m} kieu="difference-pastel-keyword" cau="*Khách mua*|mỗi ngày" hop={{ x: 60, y: 650, rong: 940, cao: 420 }} /> },
  { ten: "difference-pastel-keyword-sans", nen: "t-kinh", nguoi: "t-kinh-nguoi", veCa: (m, nen, nguoi) => <>{nen}<ChuMo {...m} kieu="difference-pastel-keyword-sans" cau="Dù bạn đang|*Mua ở*" hop={{ x: 90, y: 560, rong: 900, cao: 400 }} />{nguoi}<ChuMo {...m} bd={m.bd + 8} kieu="difference-pastel-keyword-chanh" cau="hay *Đầu tư*" hop={{ x: 200, y: 1150, rong: 760, cao: 260 }} /></>, ve: () => null },
  { ten: "difference-pastel-keyword-hoa", nen: "t-pho", ve: () => null, veCa: (m) => <><OffthreadVideo muted src={staticFile("canh-melissa/pho.mp4")} startFrom={14} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} /><ChuMo {...m} kieu="difference-pastel-keyword-hoa" cau="đang trong|*tầm ngắm*|của mọi người" hop={{ x: 290, y: 1100, rong: 740, cao: 330, can: "giua" }} /></> },
  { ten: "difference-pastel-keyword-bac-serif", nen: "t-pho", ve: (m) => <ChuMo {...m} kieu="difference-pastel-keyword-bac-serif" cau="Đừng vội|*Mua ngay*|lúc *Giá đỉnh*|_Thế này_" hop={{ x: 440, y: 1075, rong: 500, cao: 340 }} /> },
  { ten: "difference-type-behind-head", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: (m) => <ChuMo {...m} kieu="difference-type-behind-head" cau="*khoan*" hop={{ x: 40, y: 275, rong: 1000, cao: 480 }} /> },
  { ten: "difference-type-behind-head-nay", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: (m) => <ChuDiaSo {...m} so="1" cau="*Bấm*" hop={{ x: 330, y: 290, rong: 440, cao: 270, can: "giua", dung: "duoi" }} /> },
  { ten: "difference-white-behind-head", nen: "t-kinh", nguoi: "t-kinh-nguoi", ve: (m) => <ChuMo {...m} kieu="difference-white-behind-head" cau="Nghĩ|*thật kỹ*" hop={{ x: 60, y: 430, rong: 960, cao: 560, can: "giua" }} /> },
  { ten: "difference-white-behind-head", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: (m) => <ChuMo {...m} kieu="difference-white-behind-head" cau="Dễ hiểu|_cho bạn_" hop={{ x: 60, y: 90, rong: 900, cao: 460, can: "giua" }} /> },
  { ten: "difference-white-behind-head-em", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: (m) => <ChuMo {...m} kieu="difference-white-behind-head-em" cau="_Trong lúc còn_|Phân vân" hop={{ x: 70, y: 210, rong: 970, cao: 390 }} /> },
  { ten: "difference-blend-chest-stack", nen: "t-troi", nguoi: "t-troi-nguoi", truoc: true, ve: (m) => <ChuMo {...m} kieu="difference-blend-chest-stack" cau="Lưu ý|phụ lục|*cuối trang*" hop={{ x: 190, y: 1370, rong: 820, cao: 420 }} /> },
  { ten: "difference-blend-over-scene", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: (m) => <ChuMo {...m} kieu="difference-blend-over-scene" cau="KHÔNG|*THAM RẺ*" hop={{ x: 190, y: 130, rong: 800, cao: 420 }} /> },
  { ten: "light-switch-alternate-lines", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: () => null, veCa: (m, nen, nguoi) => <BatDen {...m} nenCanh={nen} nguoi={nguoi} denLuc={m.bd + 32} sangSan="polygon(86% 0, 100% 0, 100% 72%, 86% 72%)" cau="Có khi|mình để quên|Ở TRONG|PHÒNG TẮM" hop={{ x: 80, y: 80, rong: 530, cao: 480 }} dan={[[80, 112], [610, 47], [610, 532], [80, 550]]} /> },
];
registerRootThu(gocThu("dao-mau", CANH, Object.keys(KIEU)));
