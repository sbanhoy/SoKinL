import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { BonGiong, HaiTang, KIEU, KhoaPhong } from "./khoi-tram";

const CANH: CanhThu[] = [
  { ten: "rise-behind-head-stack", nen: "t-troi", nguoi: "t-troi-nguoi", ve: (m) => <ChuMo {...m} kieu="rise-behind-head-stack" cau="À|chào|cả nhà" nen="sang" hop={{ x: 420, y: 300, rong: 560, cao: 440 }} /> },
  { ten: "serif-sandwich-lock", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: (m) => <ChuMo {...m} kieu="serif-sandwich-lock" cau="Một loạt|_căn nhà mới_|đang bán" nen="sang" hop={{ x: 70, y: 130, rong: 600, cao: 420 }} /> },
  { ten: "four-voice-staircase", nen: "b2-alone", nguoi: "2-nguoi", ve: (m) => <BonGiong {...m} cau="mình sẽ|*xem* _qua_|*_căn_* nhà|*này nhé*" hop={{ x: 60, y: 300, rong: 640, cao: 560 }} /> },
  { ten: "serif-staircase-with-nested-words", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: (m) => <ChuMo {...m} kieu="serif-staircase-with-nested-words" cau="Bạn đang|*Chọn*|một|*Căn nhà*|_vừa ý_" hop={{ x: 90, y: 90, rong: 780, cao: 520 }} /> },
  { ten: "two-depth-sentence", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: () => null, veCa: (m, nen, nguoi) => <>{nen}<HaiTang {...m} nguoi={nguoi} sau={{ cau: "*Lịch hẹn*|xem nhà|dời sang", hop: { x: 270, y: 190, rong: 560, cao: 390 } }} truoc={{ cau: "chiều mai|*15:30*", hop: { x: 40, y: 1050, rong: 350, cao: 220 }, bd: 24 }} /></> },
  { ten: "pendulum-tilt-word", nen: "t-troi", nguoi: "t-troi-nguoi", ve: (m) => <ChuMo {...m} kieu="pendulum-tilt-word" cau="lo gì|*kẹt xe*" nen="sang" hop={{ x: 330, y: 420, rong: 640, cao: 380 }} /> },
  { ten: "world-anchored-behind-head", nen: "b1-couple", nguoi: "3-nguoi", toi: 0.14, ve: (m) => <KhoaPhong cac={[{ cau: "Xem|*NHÀ* _nào_", bd: m.bd }, { cau: "*_đêm nay_*", bd: Math.min(m.bd + 74, m.kt - 20) }]} kt={m.kt + 4} hop={{ x: 350, y: 80, rong: 670, cao: 430 }} bam={(f) => ({ x: -(f - 8) * 0.5, y: (f - 8) * 0.15 })} /> },
];
registerRootThu(gocThu("khoi-tram", CANH, Object.keys(KIEU)));
