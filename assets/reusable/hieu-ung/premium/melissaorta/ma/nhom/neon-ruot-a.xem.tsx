// neon-ruot-a.xem.tsx: cảnh thử bốn kiểu nhóm neon-ruot-a. Chạy từ work/2026-12-18-bylucus-kit/remotion:
//   PUBLIC_DIR=/tmp/mel-pub node src/melissaorta/anh-tinh.mjs src/melissaorta/nhom/neon-ruot-a.xem.tsx neon-ruot-a 9,11,13,16,20,26,40,60,64,68 /tmp/mel-ma/neon-ruot-a/a 0.2
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { ChuRgbQuet, ChuScriptSauDau, KIEU, NeonBongBong, QuoteQuangQuet } from "./neon-ruot-a";

const CANH: CanhThu[] = [
  {
    ten: "neon-bubble-sandwich", nen: "t-ngoai", nguoi: "t-ngoai-nguoi",
    ve: (m) => <NeonBongBong cau="Ở đâu|Còn căn nào|thế|như _ở đây?_" hop={{ x: 160, y: 66, rong: 760, cao: 500, can: "giua" }} bd={m.bd - 4} kt={m.kt - 8} xanhTre={15} thu={[54, 22]} />,
  },
  {
    ten: "script-headline-behind-person", nen: "t-kinh", nguoi: "t-kinh-nguoi",
    ve: () => null,
    veCa: (m, nen, nguoi) => <><div style={{ position: "absolute", inset: 0, filter: "grayscale(1) brightness(.72)" }}>{nen}</div><ChuScriptSauDau cau="Vài|căn nhà" hop={{ x: 240, y: 745, rong: 660, cao: 400, can: "giua" }} bd={m.bd} kt={m.kt} nguoi={nguoi} /></>,
  },
  {
    ten: "script-headline-behind-person-trang", nen: "t-san", nguoi: "t-san-nguoi", toi: 0.4,
    ve: () => null,
    veCa: (m, nen, nguoi) => <>{nen}<ChuScriptSauDau cau="Cảm ơn nhiều|tới mọi người" hop={{ x: 290, y: 860, rong: 740, cao: 400, can: "giua" }} bd={m.bd - 10} kt={m.kt + 2} bienThe="trang" nguoi={nguoi} /></>,
  },
  {
    ten: "rgb-converge-script-wipe", nen: "t-kinh", nguoi: "t-kinh-nguoi",
    ve: (m) => <ChuRgbQuet cau="Cộng đồng|Khu phố" hop={{ x: 230, y: 775, rong: 740, cao: 420, can: "giua" }} bd={m.bd} kt={m.kt} />,
  },
  {
    ten: "quote-soft-wipe-halo", nen: "t-ngoai", nguoi: "t-ngoai-nguoi",
    ve: () => null,
    veCa: (m, nen, nguoi) => <>{nen}<QuoteQuangQuet cau="Gieo hành động, gặt thói quen|gieo thói quen, gặt tính cách|Tục ngữ" hop={{ x: 180, y: 130, rong: 720, cao: 340, can: "giua", dung: "giua" }} bd={m.bd} kt={m.kt} />{nguoi}</>,
  },
];
registerRootThu(gocThu("neon-ruot-a", CANH, Object.keys(KIEU)));
