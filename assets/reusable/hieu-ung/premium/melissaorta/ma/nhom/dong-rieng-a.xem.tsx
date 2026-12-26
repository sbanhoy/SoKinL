import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { GoMay, KIEU, TruotO } from "./dong-rieng-a";

const TU_TRUOT = { cau: "căn|nhà|kiểm", sau: "kiểm|từng|ô", cuoi: "Bạn|muốn|thử?", chuSau: "Now", hop: { x: 420, y: 1110, rong: 470, cao: 500 }, otich: { x: 180, y: 420, so: 3 } };
const CANH: CanhThu[] = [
  { ten: "rolling-word-slots", nen: "t-troi", nguoi: "t-troi-nguoi", ve: () => null, veCa: (m, nen, nguoi) => <>{nen}<TruotO {...m} {...TU_TRUOT} lop="sau" />{nguoi}<TruotO {...m} {...TU_TRUOT} lop="truoc" /></> },
  { ten: "serif-italic-cascade-in-drop-out", nen: "b2-alone", nguoi: "2-nguoi", truoc: true, ve: (m) => <ChuMo {...m} kieu="serif-italic-cascade-in-drop-out" cau="Nhắn em ngay" hop={{ x: 220, y: 280, rong: 640, cao: 240, can: "giua" }} /> },
  { ten: "italic-typewriter-caret", nen: "t-troi", nguoi: "t-troi-nguoi", truoc: true, ve: (m) => <GoMay {...m} cau="Câu trả lời là" hop={{ x: 500, y: 1400, rong: 560, cao: 260, can: "giua", dung: "giua" }} bam={(k) => [Math.round(-0.5 * k), Math.round(0.15 * k)]} /> },
  { ten: "meaning-color-side-slide-tracked", nen: "t-troi", nguoi: "t-troi-nguoi", ve: (m) => <ChuMo {...m} kieu="meaning-color-side-slide-tracked" cau="Khoảng|nắng|riêng|trời" hop={{ x: 60, y: 250, rong: 720, cao: 1100 }} /> },
];
registerRootThu(gocThu("dong-rieng-a", CANH, Object.keys(KIEU)));
