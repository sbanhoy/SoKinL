// khoa-dong-b.xem.tsx: cảnh thử bốn kiểu nhóm khoa-dong-b. Chạy từ work/2026-12-18-bylucus-kit/remotion:
//   PUBLIC_DIR=/tmp/mel-pub node src/melissaorta/anh-tinh.mjs src/melissaorta/nhom/khoa-dong-b.xem.tsx khoa-dong-b 9,11,13,16,20,26,40,60,64,68 /tmp/mel-ma/khoa-dong-b/a 0.2
import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { KIEU, PhuDeMotTu } from "./khoa-dong-b";

const CANH: CanhThu[] = [
  {
    ten: "themed-three-font-stack",
    nen: "t-ngoai", nguoi: "t-ngoai-nguoi",
    ve: (m) => <ChuMo {...m} kieu="themed-three-font-stack" cau="Đó chỉ là|CẢ MỘT LŨ|PHÙ THUỶ" hop={{ x: 85, y: 45, rong: 920, cao: 520, can: "giua" }} />,
  },
  {
    ten: "still-quote-anchor",
    nen: "t-troi", nguoi: "t-troi-nguoi", truoc: true,
    ve: (m) => <ChuMo {...m} kieu="still-quote-anchor" cau="Học thầy không tày|học bạn.|Tục ngữ Việt Nam" hop={{ x: 115, y: 1360, rong: 850, cao: 305, can: "giua" }} />,
  },
  {
    ten: "one-word-running-caption",
    nen: "t-troi", nguoi: "t-troi-nguoi", truoc: true,
    ve: (m) => <PhuDeMotTu cau="Mình|đang|đi tìm|ngôi nhà|mới|xinh" hop={{ x: 0, y: 1320, rong: 1080, cao: 280, can: "giua", dung: "duoi" }} bd={m.bd} kt={m.kt} />,
  },
  {
    ten: "tight-two-line-caption",
    nen: "t-troi", nguoi: "t-troi-nguoi", truoc: true,
    ve: (m) => <ChuMo {...m} kieu="tight-two-line-caption" cau="căn nhà mới|xinh lung linh" hop={{ x: 195, y: 1457, rong: 690, cao: 240, can: "giua" }} />,
  },
];
registerRootThu(gocThu("khoa-dong-b", CANH, Object.keys(KIEU)));
