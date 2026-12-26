// neon-ruot-a.xem.tsx: cảnh thử bốn kiểu nhóm neon-ruot-a. Chạy từ work/2026-12-18-bylucus-kit/remotion:
//   PUBLIC_DIR=/tmp/mel-pub node src/melissaorta/anh-tinh.mjs src/melissaorta/nhom/neon-ruot-a.xem.tsx neon-ruot-a 9,11,13,16,20,26,40,60,64,68 /tmp/mel-ma/neon-ruot-a/a 0.2
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { ChuRgbQuet, ChuScriptSauDau, KIEU, NeonBongBong, QuoteQuangQuet } from "./neon-ruot-a";

const CANH: CanhThu[] = [
  {
    ten: "neon-bubble-sandwich", nen: "t-ngoai", nguoi: "t-ngoai-nguoi",
    ve: (m) => <NeonBongBong cau="Ở đâu|Còn căn nào|thế|như _ở đây?_" hop={{ x: 70, y: 50, rong: 940, cao: 520, can: "giua" }} bd={m.bd} kt={m.kt} />,
  },
  {
    ten: "script-headline-behind-person", nen: "b2-alone", nguoi: "2-nguoi",
    ve: () => null,
    veCa: (m, nen, nguoi) => <>{nen}<ChuScriptSauDau cau="Những|ngôi nhà" hop={{ x: 120, y: 140, rong: 840, cao: 560, can: "giua" }} bd={m.bd} kt={m.kt} nguoi={nguoi} /></>,
  },
  {
    ten: "script-headline-behind-person-trang", nen: "t-san", toi: 0.2,
    ve: () => null,
    veCa: (m, nen, nguoi) => <>{nen}<ChuScriptSauDau cau="Cảm ơn nhiều|tới mọi người" hop={{ x: 120, y: 150, rong: 840, cao: 520, can: "giua" }} bd={m.bd} kt={m.kt} bienThe="trang" nguoi={nguoi} /></>,
  },
  {
    ten: "rgb-converge-script-wipe", nen: "t-san",
    ve: (m) => <ChuRgbQuet cau="Cộng đồng|Khu phố" hop={{ x: 110, y: 140, rong: 860, cao: 560, can: "giua" }} bd={m.bd} kt={m.kt} />,
  },
  {
    ten: "quote-soft-wipe-halo", nen: "t-ngoai", nguoi: "t-ngoai-nguoi",
    ve: () => null,
    veCa: (m, nen, nguoi) => <>{nen}<QuoteQuangQuet cau="Gieo hành động, gặt thói quen|gieo thói quen, gặt tính cách|Tục ngữ" hop={{ x: 130, y: 100, rong: 820, cao: 420, can: "giua", dung: "giua" }} bd={m.bd} kt={m.kt} />{nguoi}</>,
  },
];
registerRootThu(gocThu("neon-ruot-a", CANH, Object.keys(KIEU)));
