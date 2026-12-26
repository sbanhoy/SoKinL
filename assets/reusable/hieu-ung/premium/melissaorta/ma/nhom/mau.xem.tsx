import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { KIEU } from "./mau";
const CANH: CanhThu[] = [{ ten: "glow-rays-keyword", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", truoc: true, toi: 0.35, ve: (m) => <ChuMo {...m} kieu="glow-rays-keyword" cau="Đọc kỹ|*phụ lục*" hop={{ x: 220, y: 960, rong: 640, cao: 330, can: "giua" }} /> }];
registerRootThu(gocThu("mau", CANH, Object.keys(KIEU)));
