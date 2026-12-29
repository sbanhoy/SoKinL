import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { theoBang } from "./chuyen-dong-goc";
import { GoMay, KIEU, TruotO } from "./dong-rieng-a";

const TU_TRUOT = { cau: "giữ|nhà|bằng", sau: "bằng|cọc|nhỏ", cuoi: "Hỏi|em|ngay nhé", chuSau: "Nay", lenNow: 215, hop: { x: 370, y: 1010, rong: 330, cao: 330 }, otich: { x: 835, y: 640, so: 3 } };
const CANH: CanhThu[] = [
  { ten: "rolling-word-slots", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: () => null, veCa: (m, nen, nguoi) => <>{nen}<TruotO {...m} kt={m.kt - 5} {...TU_TRUOT} lop="sau" />{nguoi}<TruotO {...m} kt={m.kt - 5} {...TU_TRUOT} lop="truoc" /></> },
  { ten: "serif-italic-cascade-in-drop-out", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", truoc: true, ve: (m) => <ChuMo {...m} kt={m.kt - 2} kieu="serif-italic-cascade-in-drop-out" cau="Nhắn em ngay" hop={{ x: 200, y: 1130, rong: 660, cao: 240, can: "giua" }} /> },
  { ten: "italic-typewriter-caret", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", truoc: true, ve: (m) => <GoMay {...m} bd={m.bd + 4} kt={m.kt + 1} cau="Câu trả lời là" hop={{ x: 250, y: 1090, rong: 580, cao: 260, can: "giua", dung: "giua" }} bam={(k) => [theoBang([[0, 26], [10, -36], [13, -33], [15, -26], [17, -15], [19, -6], [21, 0], [24, -4], [28, -8], [34, -7]], k), theoBang([[6, -40], [8, -32], [10, -13], [11, -3], [13, 8], [15, 10], [17, 8], [19, 4], [21, 0], [26, 1], [34, -1]], k)]} /> },
  { ten: "meaning-color-side-slide-tracked", nen: "t-troi", nguoi: "t-troi-nguoi", ve: (m) => <ChuMo {...m} kt={m.kt + 1} kieu="meaning-color-side-slide-tracked" cau="Khu|vui|chơi|riêng" hop={{ x: 165, y: 440, rong: 520, cao: 720 }} /> },
];
registerRootThu(gocThu("dong-rieng-a", CANH, Object.keys(KIEU)));
