import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { ChuAnhTia, KIEU, TheGioiNeon } from "./neon-ruot-b";

const CANH: CanhThu[] = [
  { ten: "neon-world-pixel-return", nen: "t-pho", nguoi: "t-pho-nguoi", ve: () => null, veCa: (m, nen, nguoi) => (
    <TheGioiNeon nen={nen} nguoi={nguoi} chu="Khách" mien={0} hopChu={{ x: 20, y: 640, rong: 1040, cao: 560 }} bd={m.bd} kt={m.kt + 14}
      phuDe={{ cau: "Mình _không muốn_|Bạn *đợi lâu*", hop: { x: 150, y: 1440, rong: 800, cao: 260, can: "giua" } }} doi={{ cau: "Mình _không muốn_|Bạn *trả hớ*", luc: 34 }} />
  ) },
  { ten: "caption-word-glow-fade", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: (m) => <ChuMo {...m} kieu="caption-word-glow-fade" cau="nhà cho nhiều thế hệ" hop={{ x: 60, y: 330, rong: 800, cao: 130, can: "giua" }} /> },
  { ten: "black-sheen-serif-lockup", nen: "t-troi", nguoi: "t-troi-nguoi", ve: (m) => <ChuMo {...m} kieu="black-sheen-serif-lockup" cau="Kinh|*doanh*" nen="sang" hop={{ x: 90, y: 300, rong: 760, cao: 420, can: "giua" }} /> },
  { ten: "image-fill-light-rays", nen: "t-troi", nguoi: "t-troi-nguoi", ve: (m) => <ChuAnhTia {...m} cau="Mùa|*Giáng sinh*" hop={{ x: 40, y: 380, rong: 1000, cao: 420, can: "giua" }} /> },
];
registerRootThu(gocThu("neon-ruot-b", CANH, Object.keys(KIEU)));
