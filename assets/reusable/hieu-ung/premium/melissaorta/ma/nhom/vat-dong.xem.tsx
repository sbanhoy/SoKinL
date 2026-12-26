// vat-dong.xem.tsx: cảnh thử của nhóm vật động (ảnh nền chỉ xem nội bộ).
import { Img, staticFile } from "remotion";
import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { DoiDong, HaiLongTay, KIEU, KhoetSang, KinhLup, LaoGoc, TheSoc } from "./vat-dong";

const CANH: CanhThu[] = [
  { ten: "corner-tumble-in", nen: "t-kinh", nguoi: "t-kinh-nguoi", truoc: true, ve: (m) => <LaoGoc {...m} cau="_bồn_ và|*vòi sen*" hop={{ x: 70, y: 760, rong: 480, cao: 360 }} /> },
  { ten: "fixed-line-swap-letter-wave", nen: "t-san", nguoi: "t-san-nguoi", truoc: true, ve: (m) => <DoiDong {...m} tren="Đủ chỗ cho" duoi={["hai xe con", "ba xe hơi", "hay một xưởng"]} moc={[13, 35, 62]} hop={{ x: 140, y: 1180, rong: 800, cao: 300, can: "giua" }} /> },
  { ten: "cutout-dim-ground-type", nen: "t-san", nguoi: "t-san-nguoi", ve: (m) => <KhoetSang {...m} cau="Mặt sàn|*trống*" hop={{ x: 40, y: 1360, rong: 560, cao: 420 }} duong={{ d: "M-20 1665 C60 1685 180 1735 404 1781", rong: 30 }} /> },
  { ten: "number-plus-italic-label-flythrough", nen: "1-nen", ve: (m) => <><ChuMo bd={m.bd} kt={m.bd + 18} kieu="number-plus-italic-label-flythrough" cau="*4*|phòng ngủ" nen="sang" hop={{ x: 90, y: 420, rong: 440, cao: 420, can: "giua" }} /><ChuMo bd={m.bd + 28} kt={m.kt} kieu="number-plus-italic-label-flythrough" cau="*2*|phòng tắm" nen="sang" hop={{ x: 90, y: 420, rong: 440, cao: 420, can: "giua" }} /></> },
  { ten: "magnifier-word-swap", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", truoc: true, ve: (m) => <KinhLup {...m} cau="Đây là" tu={["cơ hội", "kế hoạch"]} y={1130} moc={[12, 23]} roi={39} nen={<Img src={staticFile("melissaorta/nen/t-ngoai.jpg")} style={{ position: "absolute", width: 1080, height: 1920 }} />} /> },
  // hình nhà trung tính tự vẽ, không phải logo của ai
  { ten: "scanline-tile-card", nen: "t-troi", nguoi: "t-troi-nguoi", ve: (m) => <TheSoc {...m} cau="Căn *góc*|hướng sông" x={270} y={270} rong={484} cao={272} ve={<><path d="M92 150L166 84L240 150M112 136V214H220V136" fill="none" stroke="#fff" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" /><path d="M286 112H400M286 150H400M286 188H360" stroke="#fff" strokeWidth={13} strokeLinecap="round" /></>} /> },
  { ten: "scanline-tile-card", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: (m) => <TheSoc {...m} cau="Nằm ngay|*trung tâm*|khu phố" x={250} y={40} rong={600} cao={520} vung={{ bao: "M150 30L190 60L250 88L330 40L420 34L440 90L520 100L548 170L590 200L560 270L596 330L520 380L470 400L486 470L430 505L400 440L300 470L220 420L130 430L96 350L30 330L10 250L70 220L96 120Z", net: ["M150 30V430M250 88V440M330 40V460M420 34V450", "M96 120H540M70 220H575M96 350H540", "M150 60C220 160 380 120 560 270M130 420C260 300 360 380 520 380"] }} /> },
  { ten: "palm-tracked-pair", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", truoc: true, ve: (m) => <HaiLongTay {...m} cap={[{ tren: "Giá theo", duoi: "Dữ liệu", tay: [400, 1400], lech: [-120, 0] }, { tren: "Hiểu đúng", duoi: "Nhu cầu", tay: [640, 1400], lech: [150, 0], moc: 22, xoay: 2 }]} /> },
];
registerRootThu(gocThu("vat-dong", CANH, Object.keys(KIEU)));
