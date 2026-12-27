import type React from "react";
import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { BonGiong, HaiTang, KIEU, KhoaPhong } from "./khoi-tram";

/** Lật gương ảnh thử (cả nền lẫn lớp người) để đầu người sang bên trái khối chữ như bản gốc 030. */
const Guong: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: "absolute", inset: 0, transform: "scaleX(-1)" }}>{children}</div>;

const CANH: CanhThu[] = [
  { ten: "rise-behind-head-stack", nen: "t-troi", nguoi: "t-troi-nguoi", ve: (m) => <ChuMo {...m} kieu="rise-behind-head-stack" cau="Oa|hay|ghê" nen="sang" hop={{ x: 440, y: 365, rong: 560, cao: 440 }} /> },
  { ten: "serif-sandwich-lock", nen: "t-san", nguoi: "t-san-nguoi", ve: (m) => <ChuMo {...m} kt={m.kt + 2} kieu="serif-sandwich-lock" cau="Rất nhiều|_căn nhà mới_|cho thuê" nen="sang" hop={{ x: 50, y: 1410, rong: 530, cao: 420 }} /> },
  { ten: "four-voice-staircase", nen: "t-kinh", nguoi: "t-kinh-nguoi", ve: () => null, veCa: (m, nen, nguoi) => <><Guong>{nen}</Guong><BonGiong {...m} bd={m.bd - 4} kt={m.kt - 5} cau="mình sẽ|*đưa* _em_|*_đi_* xem|*nhà*" hop={{ x: 345, y: 725, rong: 560, cao: 480 }} /><Guong>{nguoi}</Guong></> },
  { ten: "serif-staircase-with-nested-words", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", truoc: true, ve: (m) => <ChuMo {...m} bd={m.bd - 3} kieu="serif-staircase-with-nested-words" cau="Bạn đang|*Xem*|một|*Căn nhà*|_vừa ý_" hop={{ x: 155, y: 975, rong: 610, cao: 420 }} /> },
  { ten: "two-depth-sentence", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: () => null, veCa: (m, nen, nguoi) => <>{nen}<HaiTang {...m} nguoi={nguoi} sau={{ cau: "*Dự kiến*|giao nhà|vào cuối", hop: { x: 290, y: 250, rong: 500, cao: 345 } }} truoc={{ cau: "năm|*2027*", hop: { x: 380, y: 850, rong: 320, cao: 225 }, bd: 45 }} /></> },
  { ten: "pendulum-tilt-word", nen: "t-troi", nguoi: "t-troi-nguoi", ve: (m) => <ChuMo {...m} kieu="pendulum-tilt-word" cau="khỏi|*kẹt xe*" nen="sang" hop={{ x: 420, y: 500, rong: 500, cao: 300 }} /> },
  { ten: "world-anchored-behind-head", nen: "1-nen", nguoi: "1-nguoi", toi: 0.22, ve: (m) => <KhoaPhong cac={[{ cau: "Mời|*EM* _xem_", bd: m.bd }, { cau: "*_tối nay_*", bd: m.kt - 3 }]} kt={m.kt + 16} hop={{ x: 54, y: 230, rong: 560, cao: 400 }} /> },
];
registerRootThu(gocThu("khoi-tram", CANH, Object.keys(KIEU)));
