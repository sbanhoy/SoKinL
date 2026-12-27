import { ChuMo } from "../ChuMo";
import { QuangNen } from "./chuyen-dong-goc";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { PhuDeMotTu } from "./khoa-dong-b";
import { DoiNen, GiantSau, KIEU, KimLoai } from "./khoi-dau-b";

const CANH: CanhThu[] = [
  {
    ten: "giant-word-behind-small-front", nen: "t-san", nguoi: "t-san-nguoi",
    ve: () => null,
    veCa: (m, nen, nguoi) => (
      <>
        {nen}
        <GiantSau lon="trăm" noi="triệu" chot="tiền|nhà." hopLon={{ x: 200, y: 740, rong: 830, cao: 520 }} hopChot={{ x: 518, y: 1108, rong: 202, cao: 160 }} nguoi={nguoi} bd={m.bd} kt={m.kt} />
        <PhuDeMotTu cau="với|giá" moc={[0, 4]} co={46} bd={m.bd} kt={m.bd + 8} hop={{ x: 500, y: 1010, rong: 200, cao: 80, can: "giua", dung: "giua" }} />
      </>
    ),
  },
  {
    ten: "backdrop-flip-lockup-behind-head", nen: "t-ngoai", nguoi: "t-ngoai-nguoi",
    ve: () => null,
    veCa: (m, nen, nguoi) => (
      <>
        {nen}
        <DoiNen cau="Chỉ là|cách|Xem|nhà" hop={{ x: 95, y: 205, rong: 700, cao: 400 }} nenAnh="melissaorta/nen/t-ngoai.jpg" nguoi={nguoi} bd={m.bd} kt={m.kt} />
      </>
    ),
  },
  {
    ten: "difference-on-chest-two-step-pop", nen: "t-troi", nguoi: "t-troi-nguoi", truoc: true,
    ve: (m) => <><QuangNen tam={[545, 1500]} ban={[560, 330]} bang={[[8, 0], [10, 0.65], [16, 1], [44, 1], [45, 0]]} /><ChuMo {...m} bd={m.bd - 2} kt={m.kt + 1} kieu="difference-on-chest-two-step-pop" cau="_căn_|*nhà*" hop={{ x: 250, y: 1280, rong: 620, cao: 460 }} /></>,
  },
  {
    ten: "metal-number-lockup", nen: "t-ngoai", nguoi: "t-ngoai-nguoi",
    ve: () => null,
    veCa: (m, nen, nguoi) => (
      <>
        {nen}
        <KimLoai cau="2|năm|qua" hop={{ x: 160, y: 100, rong: 800, cao: 480 }} nguoi={nguoi} bd={m.bd - 1} kt={m.kt + 1} />
      </>
    ),
  },
];
registerRootThu(gocThu("khoi-dau-b", CANH, Object.keys(KIEU)));
