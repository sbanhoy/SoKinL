import { theoBang } from "./chuyen-dong-goc";
import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { ChuAnhTia, KIEU, TheGioiNeon } from "./neon-ruot-b";

const CANH: CanhThu[] = [
  { ten: "neon-world-pixel-return", nen: "t-pho", nguoi: "t-pho-nguoi", ve: () => null, veCa: (m, nen, nguoi) => (
    <TheGioiNeon nen={nen} nguoi={nguoi} chu="Khách" mien={0} hopChu={{ x: -60, y: 640, rong: 1230, cao: 620 }} bd={m.bd - 3} kt={m.kt + 12} tra={37} that={[[3, 5], [8, 10]]}
      phuDe={{ tre: 18, cau: "Mình _không muốn_|Bạn *đợi lâu*", hop: { x: 210, y: 1210, rong: 700, cao: 230, can: "giua" } }} doi={{ cau: "Mình _không muốn_|Bạn *trả hớ*", luc: 48 }} />
  ) },
  { ten: "caption-word-glow-fade", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: (m) => <ChuMo {...m} kt={m.kt + 3} moc={[0, 0, 7, 15, 15]} kieu="caption-word-glow-fade" cau="nhà cho nhiều thế hệ" hop={{ x: 60, y: 330, rong: 800, cao: 130, can: "giua" }} /> },
  { ten: "black-sheen-serif-lockup", nen: "t-troi", nguoi: "t-troi-nguoi", ve: (m) => <ChuMo {...m} kt={m.kt - 2} kieu="black-sheen-serif-lockup" cau="Kinh|*doanh*" nen="sang" hop={{ x: 260, y: 470, rong: 680, cao: 340, can: "giua" }} /> },
  { ten: "image-fill-light-rays", nen: "t-troi", nguoi: "t-troi-nguoi", ve: (m) => <><ChuAnhTia {...m} cau="Mùa|*Noel này*" hop={{ x: 40, y: 380, rong: 1000, cao: 420, can: "giua" }} /><ChuMo kieu="image-fill-light-rays-sau" bd={m.kt - 1} cau="Để|*giúp* bà con|trong vùng" hop={{ x: 110, y: 330, rong: 860, cao: 420, can: "giua" }} bam={(f) => ({ tiLe: theoBang([[52, 1], [55, 0.96], [57, 0.89], [59, 0.81]], f), quanh: [540, 720] })} /></> },
];
registerRootThu(gocThu("neon-ruot-b", CANH, Object.keys(KIEU)));
