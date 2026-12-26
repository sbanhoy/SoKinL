import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { DoiNen, GiantSau, KIEU, KimLoai } from "./khoi-dau-b";

const CANH: CanhThu[] = [
  {
    ten: "giant-word-behind-small-front", nen: "t-ngoai", nguoi: "t-ngoai-nguoi",
    ve: () => null,
    veCa: (m, nen, nguoi) => (
      <>
        {nen}
        <GiantSau lon="trăm" noi="triệu" chot="thẻ|giá." hopLon={{ x: 60, y: 190, rong: 960, cao: 520 }} hopChot={{ x: 210, y: 1010, rong: 250, cao: 190 }} nguoi={nguoi} bd={m.bd} kt={m.kt} />
      </>
    ),
  },
  {
    ten: "backdrop-flip-lockup-behind-head", nen: "t-kinh", nguoi: "t-kinh-nguoi",
    ve: () => null,
    veCa: (m, nen, nguoi) => (
      <>
        {nen}
        <DoiNen cau="Chỉ một|khách|Giọng|ghi chú" hop={{ x: 70, y: 420, rong: 820, cao: 420 }} nenAnh="melissaorta/nen/t-kinh.jpg" nguoi={nguoi} bd={m.bd} kt={m.kt} />
      </>
    ),
  },
  {
    ten: "difference-on-chest-two-step-pop", nen: "t-troi", nguoi: "t-troi-nguoi", truoc: true,
    ve: (m) => <ChuMo {...m} kieu="difference-on-chest-two-step-pop" cau="_căn_|*nhà*" hop={{ x: 250, y: 1280, rong: 620, cao: 460 }} />,
  },
  {
    ten: "metal-number-lockup", nen: "t-ngoai", nguoi: "t-ngoai-nguoi",
    ve: () => null,
    veCa: (m, nen, nguoi) => (
      <>
        {nen}
        <KimLoai cau="2|mùa hè|qua" hop={{ x: 160, y: 60, rong: 800, cao: 470 }} nguoi={nguoi} bd={m.bd} kt={m.kt} />
      </>
    ),
  },
];
registerRootThu(gocThu("khoi-dau-b", CANH, Object.keys(KIEU)));
