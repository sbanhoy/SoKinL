import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { type BonGoc, maTran } from "../mat";
import { BienKhoi, KIEU, VachTruot, laoSan } from "./kien-truc-a";
import { type May, matDung, theoMay } from "./kien-truc-b.guong";

const day: React.CSSProperties = { position: "absolute", inset: 0 };
const SAN: BonGoc = [[225, 1000], [855, 1000], [1035, 1540], [45, 1540]];
const VACH: BonGoc = [[70, 5], [905, 200], [905, 440], [70, 560]];
/** Nắng đọc từ clip: mặt lan can sáng, thành phía người xem khuất nắng, vai áo sáng bên trái: mặt trời ở sau, bên trái, cao. */
const NANG = { huong: -130, cao: 48 };
/** Mặt trên lan can đo trên khung: mép sau dốc 0,066, mép trước 0,038; càng sang phải càng xa máy (cao thành còn 0,83). */
const LAN_CAN = [[-40, 1307], [905, 1370], [905, 1402], [-40, 1366]] as const;
/** Hàng chân chữ chạy song song hai mép, ở 0,7 bề sâu mặt lan can. */
const CHAN = [[22, 1351], [878, 1390]] as const;
/** Cảnh bay giả: phóng góc cây và mảng tường của t-troi rồi lùi máy cùng chữ khối. */
const CanhBay: React.FC<{ m: { bd: number; kt: number }; nen: React.ReactNode }> = ({ m, nen }) => {
  const f = useCurrentFrame(); const t = 1 + 0.2 * Math.exp(-Math.max(0, f - m.bd) / 16);
  const phong: React.CSSProperties = { ...day, transformOrigin: "0 0", transform: "translate(42px,-1545px) rotate(3.5deg) scale(2.12)" };
  return <div style={{ ...day, transform: `scale(${t})`, transformOrigin: "50% 60%" }}><div style={phong}>{nen}</div>
    <BienKhoi {...m} chu="Công viên" chan={CHAN} goc3={{ quay: -18, cui: 16, lech: -0.25 }} matTroi={NANG} matDat={LAN_CAN} nhan="Nhà mình" dich={[250, 1700]} coNhan={40} /></div>;
};
/** Máy lướt dọc mặt nhà: tường quay 58 độ như gốc 028 (chữ cuối còn khoảng 0,36 chữ đầu), tầm mắt cao hơn hàng chữ nên chân chữ dốc lên phải. */
const mayTuong = (k: number): May => ({ f: 900, cui: 5, z: (0.3 * (k - 32)) / 30 });
/** Mọi thứ trên tường đo bằng cùng một thước: u dọc tường, y cao. Ảnh mặt đá và chữ dùng chung nên chữ dính tường ở mọi khung. */
const TUONG = { x: -0.5, z: 0.92, quay: 58 };
const oTuong = (m: May, u: number, y: number, rong: number, cao: number): BonGoc | null => { const g = (TUONG.quay * Math.PI) / 180; return matDung(m, { x: TUONG.x + u * Math.cos(g), z: TUONG.z + u * Math.sin(g), y, quay: TUONG.quay, rong, cao }); };
/** Một tầng nhà là ảnh t-kinh: 1080 px = 1,9 đơn vị. Dải đá từ px 205 tới 660. */
const TANG = 1.9; const CAO = (TANG * 1900) / 1080; const DAY_TANG = 0.42 - (TANG * 1240) / 1080;
const CHIA = 6; // chia mỗi tầng thành cột hẹp: cột nào lọt ra sau máy mới bỏ, tường kín tới mép khung
const Tang: React.FC<{ goc: BonGoc | null; lat: boolean; cot: number }> = ({ goc, lat, cot }) => (goc ? <div style={{ position: "absolute", left: 0, top: 0, width: 1080 / CHIA, height: 1900, overflow: "hidden", transformOrigin: "0 0", transform: maTran(1080 / CHIA, 1900, goc) }}><div style={{ position: "absolute", left: (-cot * 1080) / CHIA, top: 0, width: 1080, height: 1900, filter: "brightness(.8)", transform: lat ? "scaleX(-1)" : undefined }}>
  <div style={{ ...day, transformOrigin: "0 0", transform: "translateY(4px) skewY(-1.15deg) scaleY(1.02)" }}><Img src={staticFile("melissaorta/nen/t-kinh.jpg")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
    <div style={{ position: "absolute", left: 425, top: 860, width: 470, height: 1040, overflow: "hidden" }}><Img src={staticFile("melissaorta/nen/t-kinh.jpg")} style={{ position: "absolute", left: 0, top: -860, width: 1194, height: 1920, maxWidth: "none" }} /></div></div>
</div></div> : null);
const DanTuong: React.FC<{ m: { bd: number; kt: number } }> = ({ m }) => {
  const y = mayTuong(useCurrentFrame() - m.bd);
  const dan = theoMay((q) => oTuong(q, 0.03, 0.545, 1.55, 0.682), mayTuong, 90);
  const cot = Array.from({ length: 66 }, (_, i) => i - 12);
  return <><div style={{ ...day, background: "linear-gradient(180deg,#6f9fce,#a9c8e2 45%,#dbe6ee)" }} />
    {[-1, 0, 1].flatMap((t) => cot.map((i) => { const tang = Math.floor(i / CHIA); return <Tang key={`${t}${i}`} cot={i - tang * CHIA} goc={oTuong(y, (i * TANG) / CHIA, DAY_TANG + t * CAO, (TANG * 1.01) / CHIA, CAO * 1.002)} lat={tang % 2 !== 0} />; }))}
    <ChuMo {...m} kieu="wall-tracked-number-noun" cau="*3*|phòng ngủ" hop={{ x: 0, y: 0, rong: 1000, cao: 440, can: "giua", dung: "duoi" }} dan={dan} /></>;
};
const CANH: CanhThu[] = [
  { ten: "wall-tracked-number-noun", nen: "t-ngoai", ve: () => null, veCa: (m) => <DanTuong m={m} /> },
  { ten: "floor-glossy-pyramid", nen: "t-san", ve: () => null, veCa: (m, nen) => <><div style={{ ...day, transformOrigin: "0 100%", transform: "scale(2)" }}>{nen}</div><ChuMo {...m} kieu="floor-glossy-pyramid" cau="và thêm nhiều|quà|*tặng kèm*" hop={{ x: 0, y: 0, rong: 1000, cao: 900, can: "giua", dung: "giua" }} dan={laoSan(SAN)} /></> },
  { ten: "island-face-slide", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", ve: (m) => <VachTruot {...m} truoc="đang|*mở bán*" sau="cho|*người mua*" hop={{ x: 0, y: 0, rong: 1000, cao: 400, dung: "giua" }} dan={VACH} vach={[[0, 0], [925, 0], [925, 450], [0, 600]]} doi={24} /> },
  { ten: "giant-3d-landmark", nen: "t-troi", ve: () => null, veCa: (m, nen) => <CanhBay m={m} nen={nen} /> },
];
registerRootThu(gocThu("kien-truc-a", CANH, Object.keys(KIEU)));
