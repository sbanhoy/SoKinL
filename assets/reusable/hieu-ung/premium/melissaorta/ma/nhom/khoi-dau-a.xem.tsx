import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { BaCum, KIEU } from "./khoi-dau-a";

const CANH: CanhThu[] = [
  { ten: "brick-block-spring", nen: "b2-alone", ve: (m) => <ChuMo {...m} kieu="brick-block-spring" cau="Thế là|mình sẽ|mua luôn|căn này" hop={{ x: 60, y: 300, rong: 620, cao: 440 }} /> },
  { ten: "scene-pinned-weight-drop", nen: "t-troi", nguoi: "t-troi-nguoi", ve: (m) => <ChuMo {...m} kieu="scene-pinned-weight-drop" cau="Khu|mua sắm|này" hop={{ x: 210, y: 280, rong: 700, cao: 410 }} /> },
  { ten: "thin-heavy-letter-pop-swing", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", toi: 0.15, ve: (m) => <ChuMo {...m} kieu="thin-heavy-letter-pop-swing" cau="Sao họ|cứ khen|mình vậy?" hop={{ x: 80, y: 120, rong: 450, cao: 430 }} /> },
  {
    ten: "three-clusters-around-head", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", toi: 0.22,
    ve: (m) => <BaCum trai="vì sao|nên|mua" tren="Căn nhà" phai="ở|khu|này?" hop={{ x: 60, y: 340, rong: 940, cao: 480 }} bd={m.bd} kt={m.kt} bam={(f) => ({ x: (f - 8) * 0.45, y: (f - 8) * 0.22 })} />,
  },
];
registerRootThu(gocThu("khoi-dau-a", CANH, Object.keys(KIEU)));
