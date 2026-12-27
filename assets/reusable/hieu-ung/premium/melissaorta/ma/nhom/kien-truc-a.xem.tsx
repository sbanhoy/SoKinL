import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { type BonGoc, conMat, maTran } from "../mat";
import { MatNha, matXien, phongGoc } from "./canh-chung";
import { type Bang, Khi, Loe, theoBang } from "./chuyen-dong-goc";
import { AnMat } from "./bam-mat";
import { BienKhoi, KIEU, VachTruot } from "./kien-truc-a";
import { type May, matDung, theoMay } from "./kien-truc-b.guong";

const day: React.CSSProperties = { position: "absolute", inset: 0 };
/** Chỗ chữ nằm trên sàn khi máy đã tới nơi: tụ về bên phải nên chữ nằm rạp và ngả như gốc 117. */
const SAN: BonGoc = [[262, 1130], [872, 1118], [1066, 1546], [14, 1570]];
/** Nắng đọc từ clip: mặt lan can sáng, thành phía người xem khuất nắng, vai áo sáng bên trái: mặt trời ở sau, bên trái, cao. */
const NANG = { huong: -130, cao: 48 };
/** Mặt trên lan can đo trên khung: mép sau dốc 0,066, mép trước 0,038; càng sang phải càng xa máy (cao thành còn 0,83). */
const LAN_CAN = [[-40, 1307], [905, 1370], [905, 1402], [-40, 1366]] as const;
/** Hàng chân chữ chạy song song hai mép, ở 0,7 bề sâu mặt lan can. */
const CHAN = [[22, 1351], [878, 1390]] as const;
/** Cảnh bay giả: phóng góc cây và mảng tường của t-troi rồi lùi máy cùng chữ khối. */
const CanhBay: React.FC<{ m: { bd: number; kt: number }; nen: React.ReactNode }> = ({ m, nen }) => {
  const f = useCurrentFrame(); const t = 1 + 0.5 * Math.exp(-Math.max(0, f - m.bd) / 13);
  const phong: React.CSSProperties = { ...day, transformOrigin: "0 0", transform: "translate(42px,-1545px) rotate(3.5deg) scale(2.12)" };
  return <div style={{ ...day, transform: `translateY(${(-250 * Math.exp(-Math.max(0, f - m.bd) / 10)).toFixed(1)}px) scale(${t})`, transformOrigin: "50% 60%" }}><div style={phong}>{nen}</div>
    <BienKhoi {...m} bd={m.bd - 8} kt={m.kt - 5} chu="Công viên" chan={CHAN} goc3={{ quay: -18, cui: 16, lech: -0.25 }} matTroi={NANG} matDat={LAN_CAN} nhan="Nhà mình" dich={[250, 1700]} coNhan={40} /></div>;
};
/** Máy lướt dọc mặt nhà: tường quay 58 độ như gốc 028 (chữ cuối còn khoảng 0,36 chữ đầu), tầm mắt cao hơn hàng chữ nên chân chữ dốc lên phải. */
const mayTuong = (k: number): May => ({ f: 900, cui: 5, z: (0.42 * (k - 28)) / 30 });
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
  const dan = theoMay((q) => oTuong(q, 0.03, 0.545, 1.55, 0.682), (k) => mayTuong(k - m.bd), 98);
  const cot = Array.from({ length: 66 }, (_, i) => i - 12);
  const tuong = <>{[-1, 0, 1].flatMap((t) => cot.map((i) => { const tang = Math.floor(i / CHIA); return <Tang key={`${t}${i}`} cot={i - tang * CHIA} goc={oTuong(y, (i * TANG) / CHIA, DAY_TANG + t * CAO, (TANG * 1.01) / CHIA, CAO * 1.002)} lat={tang % 2 !== 0} />; }))}</>;
  return <><div style={{ ...day, background: "linear-gradient(180deg,#6f9fce,#a9c8e2 45%,#dbe6ee)" }} />{tuong}
    {/* decal: chữ ăn đúng vệt nắng và vân đá của tường */}
    <Khi tu={7}><AnMat mat={tuong} sang={1.62} tuongPhan={1.12} chu={<ChuMo bd={0} kt={m.kt - 5} kieu="wall-tracked-number-noun" cau="*3*|phòng ngủ" hop={{ x: 0, y: 0, rong: 1000, cao: 440, can: "giua", dung: "duoi" }} dan={dan} />} /></Khi>
    {/* đoạn đầu như gốc: câu phẳng trên trần nhà sáng, loé trắng rồi mới dán lên tường */}
    <Khi den={7}><Img src={staticFile("melissaorta/nen/1-nen.jpg")} style={{ ...day, width: 1080, height: 1920, transformOrigin: "0 0", transform: "scale(2.1)" }} /><ChuMo bd={-2} kieu="wall-tracked-number-noun" cau="*3*|phòng ngủ" hop={{ x: 250, y: 900, rong: 520, cao: 250, can: "phai", dung: "duoi" }} /></Khi>
    <Loe bang={[[6, 0], [7, 0.92], [9, 0.7], [11, 0.3], [14, 0]]} /></>;
};
/** 117: máy lao tới. Sàn và chữ phóng bằng CÙNG một phép quanh cùng một điểm tụ nên chữ không trượt trên sàn. Bảng đo bề ngang chữ ở từng khung gốc. */
const LAO: Bang = [[0, 0.46], [8, 0.48], [11, 0.64], [14, 0.74], [17, 0.79], [20, 0.83], [26, 0.905], [32, 0.955], [41, 1], [60, 1.02]];
const TAM_SAN = [330, 1560] as const; const PHONG_SAN = 2.2;
const gocSan = (f: number, g: BonGoc): BonGoc => phongGoc(g, TAM_SAN, theoBang(LAO, f));
const anhSach = (st: React.CSSProperties) => <Img src={staticFile("melissaorta/nen/t-san-sach.jpg")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, maxWidth: "none", ...st }} />;
/** Chân cột trong phòng, đo trên khung khi máy tới nơi: chỗ «being» đứng trước khi cắt sang quầy bếp. */
const CHAN_COT: BonGoc = [[800, 1020], [985, 1014], [985, 1104], [800, 1114]];
const SanLao: React.FC<{ m: { bd: number; kt: number } }> = ({ m }) => {
  const f = useCurrentFrame(); const nhoe = theoBang([[0, 14], [8, 9], [11, 5], [14, 2.5], [18, 0]], f);
  const san = anhSach({ transformOrigin: `${TAM_SAN[0]}px ${TAM_SAN[1]}px`, transform: `scale(${(PHONG_SAN * theoBang(LAO, f)).toFixed(4)})`, filter: nhoe > 0.2 ? `blur(${nhoe.toFixed(1)}px)` : undefined });
  return <>{san}<AnMat mat={san} sang={1.5} tuongPhan={1.25} dam={0.85} chu={<ChuMo {...m} kieu="floor-glossy-pyramid" cau="và thêm nhiều|quà|*tặng kèm*" hop={{ x: 0, y: 0, rong: 1000, cao: 900, can: "giua", dung: "giua" }} dan={Array.from({ length: 60 }, (_, k) => gocSan(k + m.bd, SAN))} />} />
    <Khi tu={43}><div style={{ ...day, background: "radial-gradient(ellipse 210px 190px at 895px 1062px,rgba(255,246,228,.62),transparent)" }} /><ChuMo bd={43} kieu="island-face-slide" cau="được|" hop={{ x: 0, y: 0, rong: 400, cao: 190, can: "giua", dung: "giua" }} dan={CHAN_COT} /></Khi></>;
};
/** Quầy bếp đá dựng từ ảnh mặt đá thật: mặt trước, mặt bàn, hông phải. Bốn góc chép từ khung gốc 53. */
const QUAY_TRUOC: BonGoc = [[-150, 822], [880, 1181], [880, 1655], [-150, 1000]];
const QUAY_BAN: BonGoc = [[-150, 800], [560, 838], [925, 985], [884, 1186]];
const da = (goc: BonGoc, rong: number, cao: number, sang: number, y = 440) => <div style={{ position: "absolute", left: 0, top: 0, width: rong, height: cao, overflow: "hidden", transformOrigin: "0 0", transform: maTran(rong, cao, goc) }}><Img src={staticFile("melissaorta/nen/t-kinh.jpg")} style={{ position: "absolute", left: 0, top: -y, width: 1080, height: 1920, maxWidth: "none", filter: `brightness(${sang}) saturate(.6)` }} /></div>;
const QuayBep: React.FC<{ bd: number }> = ({ bd }) => {
  const k = useCurrentFrame() - bd; const t = 1.05 - 0.004 * Math.max(0, k); const g = (q: BonGoc) => phongGoc(q, [300, 1200], t);
  const truoc = da(g(QUAY_TRUOC), 1040, 200, 1.12);
  return <>{anhSach({ transformOrigin: "300px 1500px", transform: `scale(${(2.9 * t).toFixed(4)})`, filter: "blur(2.5px)" })}
    <div style={{ ...day, background: "rgba(0,0,0,.42)", clipPath: "polygon(-10% 50%,80% 85%,83% 89%,70% 88%,-10% 60%)", filter: "blur(16px)" }} />
    {da(g([[880, 1181], [925, 985], [940, 1370], [880, 1655]]), 200, 200, 0.62)}{da(g(QUAY_BAN), 1040, 200, 0.86, 450)}{truoc}
    <AnMat mat={truoc} sang={1.2} dam={0.6} chu={<VachTruot truoc="được|*trao tay*" mocTruoc={[0, 2, 2]} hop={{ x: 0, y: 0, rong: 1000, cao: 400, dung: "giua" }} dan={g([[70, 925], [850, 1190], [850, 1590], [70, 1135]])} vach={g(QUAY_TRUOC)} bd={bd} />} /></>;
};
/** 044: mặt đá nhìn xiên, đầu gần ở bên phải; máy lùi nên cả vách lẫn chữ nhỏ dần còn 0,86. */
const [V1, V0, V3, V2] = matXien([-1400, 250], 1140, -60, -262, 3088);
const VACH_44: BonGoc = [V0, V1, V2, V3];
const luiVach = (k: number, g: BonGoc) => phongGoc(g, [-60, 300], 1.16 - 0.16 * Math.min(1, Math.max(0, k) / 44));
const Dao: React.FC<{ m: { bd: number; kt: number } }> = ({ m }) => { const k = useCurrentFrame() - m.bd; const chu = conMat(1080, 1900, VACH_44, [130, 235, 800, 390]);
  return <><div style={{ ...day, background: "#8fa9bd" }} /><MatNha goc={luiVach(k, VACH_44)} /><VachTruot {...m} truoc="đang|*mở bán*" sau="cho các|*anh em*" hop={{ x: 0, y: 0, rong: 1000, cao: 400, dung: "giua" }} dan={Array.from({ length: 90 }, (_, i) => luiVach(i, chu))} doi={22} mocTruoc={[0, 6, 6]} mocSau={[0, 0, 3, 3]} /></>; };
const CANH: CanhThu[] = [
  { ten: "wall-tracked-number-noun", nen: "t-ngoai", ve: () => null, veCa: (m) => <DanTuong m={m} /> },
  { ten: "floor-glossy-pyramid", nen: "t-san", ve: () => null, veCa: (m) => <><Khi den={49}><SanLao m={m} /></Khi><Khi tu={49}><QuayBep bd={49} /></Khi></> },
  { ten: "island-face-slide", nen: "t-kinh", ve: () => null, veCa: (m) => <Dao m={m} /> },
  { ten: "giant-3d-landmark", nen: "t-troi", ve: () => null, veCa: (m, nen) => <CanhBay m={m} nen={nen} /> },
];
registerRootThu(gocThu("kien-truc-a", CANH, Object.keys(KIEU)));
