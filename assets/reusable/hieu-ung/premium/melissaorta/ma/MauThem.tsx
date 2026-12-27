// MauThem.tsx: cuộn mẫu các kiểu thêm sau 25/12, trên khung trích từ clip thô anh Long đưa (chỉ xem nội bộ, ảnh không vào git).
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ChuMo, type ChuMoProps } from "./ChuMo";
import { DemSo, type DemSoProps } from "./DemSo";
import { KinhVien, type KinhVienProps } from "./KinhVien";
import { type BonGoc, conMat } from "./mat";
import { MatNha, matXien } from "./nhom/canh-chung";
import { LoeNguoi, LoeSau, LoeTrang } from "./LoeTrang";
import { NeonDoi, type NeonDoiProps } from "./NeonDoi";
import { SoKhoi, type SoKhoiProps } from "./SoKhoi";
import { type Bang, type Dang, Loe, MayChu, theoBang } from "./nhom/chuyen-dong-goc";
import { phongGoc } from "./nhom/canh-chung";
import { ThanhMoc } from "./nhom/vat-dong";
import { ChuTruocNgu, KyVang, NenSauTan, NguoiTan } from "./nhom/bam-mat";

export const DAI_THEM = 84;
type Bo<T> = Omit<T, "bd" | "kt">;
type Canh = { ten: string; nen: string; nguoi?: string; truoc?: boolean; toi?: number; /** đánh khối nền tường trơn thành góc hai mặt tường, cạnh ở x = 540 */ goc?: boolean; /** máy tiến hoặc lùi cả cảnh cùng chữ: tỉ lệ theo số khung từ lúc chữ vào, quanh một điểm. Chỉ cho chữ không đảo màu */ may?: { tiLe: (k: number) => number; quanh: string; /** nhoè cả cảnh, px */ nhoe?: (k: number) => number }; /** ra sớm hơn kt mấy khung */ bot?: number; /** vào sớm hơn mấy khung */ som?: number; /** hình và chữ thêm, nằm sau người */ sauNguoi?: (kt: number) => React.ReactNode; /** cú giật cả khung hình lúc loé đổi cụm (cần `sau`), khung của cảnh */ giat?: (khung: number) => Dang; /** loé trắng, khung của cảnh; `raLoe` thì tính từ kt */ loe?: Bang; raLoe?: Bang; /** chữ (không đảo màu) thở theo máy, nền đứng yên */ tho?: { theo: (k: number) => Dang; quanh: string }; /** vật tựa cắt từ chính nền, nằm trước chữ: đa giác */ tua?: string; /** thay ảnh nền bằng mặt nhà nhìn xiên */ matNha?: BonGoc; /** người viền sáng rồi tan mất ở kt, phòng hiện lại trống (066): ảnh nền đã xoá người, vùng người đứng */ tan?: { sach: string; vung: readonly [number, number, number, number] }; /** chữ và hình đặt TRƯỚC người */ truocNguoi?: (kt: number) => React.ReactNode; /** lớp sáng phủ lên nền */ phu?: string } & (
  | { chu: Bo<ChuMoProps>; sau?: Bo<ChuMoProps>; /** khối thứ hai hiện cùng lúc, trễ 6 khung */ cung?: Bo<ChuMoProps> } | { dem: Bo<DemSoProps> } | { kinh: Bo<KinhVienProps> } | { neon: Bo<NeonDoiProps> } | { khoi: Bo<SoKhoiProps> });

/** Mép trước lan can t-troi, đo trên ảnh: chữ đứng sau mép này. */
const LAN_CAN = "polygon(0 1340px,250px 1342px,520px 1349px,520px 1920px,0 1920px)";
/** Mặt nhà nhìn xiên cho nhãn dán (027): mép dưới dốc lên phải khoảng 15 độ như tủ bản gốc. */
const VACH_35 = matXien([4000, 300], -60, 1330, 80, 3090);
/** 066: khối ba dòng nổi lên đều tay cùng nhịp thanh đỏ, tới khung 34 mới yên rồi còn trôi nhẹ. Đo tâm chữ so với chỗ đứng khung 34. */
const NOI_DEU: Bang = [[4, 130], [8, 104], [10, 82], [12, 64], [14, 52], [16, 42], [20, 25], [24, 12], [28, 4], [34, 0], [56, -18], [62, -34], [70, -50]];
export const CANH_THEM: Canh[] = [
  { ten: "side-whip-stair-stack", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", toi: 0.16, som: 1, bot: 2, chu: { kieu: "side-whip-stair-stack", cau: "Khu|*Thanh*|Đa", nen: "sang", hop: { x: 296, y: 350, rong: 640, cao: 380 } },
    // 010: câu nói tiếp chạy trước ngực, «isn't gonna be» quật ra rồi «you see tomorrow» quật vào
    truocNguoi: (kt) => <><ChuMo kieu="side-whip-stair-stack" cau="không|còn" bd={-20} kt={20} hop={{ x: 400, y: 905, rong: 330, cao: 190 }} /><ChuMo kieu="side-whip-stair-stack" cau="như|hôm nay" moc={[0, 5, 5]} bd={25} kt={kt - 2} hop={{ x: 380, y: 905, rong: 400, cao: 190 }} /></> },
  { ten: "side-whip-stair-swing", nen: "t-pho", nguoi: "t-pho-nguoi", chu: { kieu: "side-whip-stair-swing", cau: "*10* năm bên|_con kênh xanh_|này", nen: "sang", hop: { x: 218, y: 668, rong: 735, cao: 440 } } },
  { ten: "spread-over-heavy-pendulum", nen: "t-kinh", nguoi: "t-kinh-nguoi", truoc: true, chu: { kieu: "spread-over-heavy-pendulum", cau: "vì đó là|*nhà mình*", hop: { x: 292, y: 1200, rong: 735, cao: 330, can: "giua" } } },
  { ten: "glow-rays-keyword", nen: "t-troi", nguoi: "t-troi-nguoi", truoc: true, toi: 0.12, bot: 1, chu: { kieu: "glow-rays-keyword", cau: "Vừa có|*khách*", hop: { x: 580, y: 1080, rong: 430, cao: 330, can: "giua" } } },
  { ten: "suck-to-head-flash-swap", nen: "t-kinh", nguoi: "t-kinh-nguoi", som: -10, giat: (f) => { const c = f < 43 ? 0 : Math.exp(-(f - 43) / 3.6); return { tiLe: 1 + 0.09 * c, xoay: 3.2 * c, x: 46 * c, y: -34 * c }; }, chu: { kieu: "suck-to-head-flash-swap", cau: "Căn|*nhà*|trên cao", nen: "toi", dinhDau: [680, 900], hop: { x: 390, y: 662, rong: 690, cao: 340 } }, sau: { kieu: "heavy-lowercase-interlock-flicker", cau: "nên|*xem*|tận nơi", hop: { x: 346, y: 662, rong: 720, cao: 340 } } },
  { ten: "wall-corner-stack", nen: "1-nen", goc: true, som: 2, bot: 4, loe: [[5, 0], [6, 0.75], [8, 1], [10, 0.9], [13, 0.4], [18, 0]], chu: { kieu: "wall-corner-stack-trai", cau: "Bạn có|biết gì|*về căn*|_nhà ấy_", nen: "sang", hop: { x: 0, y: 0, rong: 600, cao: 800, can: "phai", dung: "tren" }, dan: [[120, 500], [528, 370], [528, 960], [120, 1010]] },
    cung: { kieu: "wall-corner-stack", cau: "sắp|*mở bán*|_ở khu_|*phố này?*", moc: [0, 3, 3, 6, 6, 12, 12], nen: "sang", hop: { x: 0, y: 0, rong: 600, cao: 800, dung: "tren" }, dan: [[552, 370], [975, 440], [975, 990], [552, 960]] } },
  { ten: "difference-surface-label", nen: "t-kinh", matNha: VACH_35, chu: { kieu: "difference-surface-label", cau: "Bồn đôi|*sang*", hop: { x: 0, y: 0, rong: 640, cao: 420, dung: "giua" }, moc: [2, 2, 0], dan: Array.from({ length: 60 }, (_, k) => phongGoc(conMat(1080, 1900, VACH_35, [170, 235, 600, 394]), [540, 760], theoBang([[0, 1.07], [10, 1.04], [25, 1], [34, 0.98]], k), theoBang([[0, -8], [25, 0], [34, 4]], k), theoBang([[0, 34], [10, 22], [25, 0], [34, -8]], k))) } },
  { ten: "floor-lying-type", nen: "t-san", nguoi: "t-san-nguoi", sauNguoi: (kt) => <><ThanhMoc x={128} chan={1290} /><ChuMo kieu="title-stack-behind-head" cau="Một trong|_những căn_|*HOT*" bd={4} kt={kt - 7} bam={(q) => ({ y: theoBang(NOI_DEU, q) })} hop={{ x: 330, y: 640, rong: 660, cao: 440, can: "giua", dung: "duoi" }} /></>, may: { tiLe: (k) => 1.1 - 0.1 * Math.min(1, Math.max(0, k) / 64), quanh: "50% 92%" }, phu: "linear-gradient(180deg,rgba(255,255,255,.12) 40%,rgba(255,255,255,.2) 72%,rgba(255,255,255,.5) 86%)", som: 3, tan: { sach: "melissaorta/nen/t-san-sach.jpg", vung: [705, 1340, 260, 460] }, chu: { kieu: "floor-lying-type", cau: "sàn thông tầng|*không vướng cột*", hop: { x: 0, y: 0, rong: 1120, cao: 330, can: "giua", dung: "giua" }, dan: [[150, 1690], [930, 1690], [1120, 1890], [-40, 1890]] } },
  { ten: "roofline-standing-letters", nen: "t-troi", nguoi: "t-troi-nguoi", tua: LAN_CAN, som: 4, may: { tiLe: (k) => (1 + 0.0042 * Math.max(0, k)) * Math.exp(0.05 * Math.max(0, k - 38)), quanh: "24% 66%", nhoe: (k) => 1.6 * Math.max(0, Math.min(9, k - 38)) }, chu: { kieu: "roofline-standing-letters", cau: "dưới|*1.800*|m² sàn", hop: { x: 0, y: 0, rong: 560, cao: 620, dung: "duoi" }, dan: [[30, 880], [478, 830], [488, 1378], [36, 1412]] } },
  { ten: "roof-perched-number", nen: "t-troi", nguoi: "t-troi-nguoi", tua: LAN_CAN, may: { tiLe: (k) => 1.06 + 0.5 * Math.exp(-Math.max(0, k) / 4.5) - 0.0009 * k, quanh: "24% 66%", nhoe: (k) => 3.5 * Math.max(0, Math.min(4, k - 63)) }, raLoe: [[1, 0], [3, 0.7], [5, 1], [11, 0.95], [16, 0.6]], khoi: { s: "3,2 tỷ", da: "da", goc: -20, hop: { x: 20, y: 1050, rong: 470, cao: 322 } } },
  { ten: "neon-sign-flicker", nen: "t-kinh", nguoi: "t-kinh-nguoi", toi: 0.45, som: 0, bot: 3, truocNguoi: () => <><ChuTruocNgu x={600} y={1255} co={104} doan={[
    { s: "thuê nhà", tu: 12, den: 24, troi: [[0, 100], [1, 64], [2, 54], [3, 42], [4, 29], [5, 18], [6, 11], [7, 5], [9, 0]], mo: [[0, 0.3], [1, 0.5], [2, 0.75], [4, 1]] }, { s: "và", tu: 24, den: 37, troi: [[0, 50], [1, 32], [2, 20], [3, 10], [4, 5], [6, 0]] }, { s: "căn mới", tu: 39, den: 52, tat: [40] }]} />
    <KyVang tren="Nhắn mình" ky="Hôm nay" x={600} y={1240} coTren={78} coKy={250} bd={51} /></>, neon: { tu: [{ s: "Dừng", mau: "do" }, { s: "Mua", mau: "xanh" }], moc: [0, 23], hop: { x: 90, y: 800, rong: 900, cao: 480 } } },
  { ten: "count-up-sky-glow", nen: "t-troi", nguoi: "t-troi-truoc", bot: 3, tho: { theo: (k) => ({ tiLe: theoBang([[0, 1.09], [13, 1.07], [17, 1.05], [25, 1]], k), y: theoBang([[0, -30], [13, -27], [19, -12], [25, 0], [33, 0], [36, 14], [40, 60]], k) }), quanh: "28% 44%" }, dem: { so: 2860, donVi: "mét vuông", x: 300, chan: 900, rong: 500 } },
  { ten: "liquid-glass-pill", nen: "t-pho", loe: [[45, 0], [47, 0.6], [49, 1], [52, 1], [56, 0.6], [62, 0.15], [65, 0]], tho: { theo: (k) => ({ tiLe: theoBang([[0, 1.08], [4, 1], [10, 0.96], [14, 1]], k), x: theoBang([[0, -8], [4, -1], [8, -5], [13, -8], [18, -1], [36, 0], [40, -4]], k), xoay: theoBang([[0, -1.6], [7, 0.2], [13, -0.1]], k) }), quanh: "50% 68%" }, kinh: { cau: "Nhắn mình nhé", x: 540, y: 1300, rong: 794, nen: { anh: "melissaorta/nen/t-pho.jpg" } } },
];
export const DAI_MAU_THEM = CANH_THEM.length * DAI_THEM;

export const CanhMauThem: React.FC<{ c: Canh; so: number; kt?: number; nhan?: boolean }> = ({ c, so, kt: ktGoc = 60, nhan = true }) => {
  const f = useCurrentFrame();
  const bd = 8 - (c.som ?? 0); const kt = ktGoc - (c.bot ?? 0);
  const lop: React.CSSProperties = { position: "absolute", inset: 0, width: 1080, height: 1920 };
  const mo = interpolate(f, [bd - 4, bd + 10, kt, kt + 16], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const nguoi = c.nguoi ? <Img src={staticFile(`melissaorta/nen/${c.nguoi}.png`)} style={lop} /> : null;
  const loe = "chu" in c && c.sau ? 41 : null; // khung bắt đầu hút; loé sau 2 khung, cụm sau trồi sau 4 khung (006)
  const chu = "chu" in c ? <><ChuMo {...c.chu} bd={bd} kt={loe ?? kt} />{c.cung ? <ChuMo {...c.cung} bd={bd + 6} kt={kt} /> : null}{c.sau && loe ? <ChuMo {...c.sau} bd={loe + 4} kt={kt - 2} /> : null}</>
    : "dem" in c ? <DemSo {...c.dem} bd={bd} kt={kt} /> : "kinh" in c ? <KinhVien {...c.kinh} bd={bd} kt={kt} /> : "neon" in c ? <NeonDoi {...c.neon} bd={bd} kt={kt} /> : <SoKhoi {...c.khoi} bd={bd} kt={kt} />;
  const chuV = c.tho ? <MayChu theo={(q) => c.tho!.theo(q - bd)} quanh={c.tho.quanh}>{chu}</MayChu> : chu;
  const mayNhoe = c.may?.nhoe?.(f - bd) ?? 0;
  const giat = c.giat?.(f);
  if (giat && loe) return (
    <AbsoluteFill style={{ backgroundColor: "#111", transform: `translate(${(giat.x ?? 0).toFixed(2)}px,${(giat.y ?? 0).toFixed(2)}px) rotate(${(giat.xoay ?? 0).toFixed(3)}deg) scale(${(giat.tiLe ?? 1).toFixed(4)})`, transformOrigin: "50% 45%" }}>
      <LoeSau bd={loe + 2}><Img src={staticFile(`melissaorta/nen/${c.nen}.jpg`)} style={lop} />{chuV}</LoeSau>{nguoi ? <LoeNguoi bd={loe + 2}>{nguoi}</LoeNguoi> : null}
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#111", ...(c.may ? { transform: `scale(${c.may.tiLe(f - bd)})`, transformOrigin: c.may.quanh } : {}), ...(mayNhoe > 0.2 ? { filter: `blur(${mayNhoe}px)` } : {}) }}>
      {c.matNha ? <MatNha goc={c.matNha} /> : <Img src={staticFile(`melissaorta/nen/${c.nen}.jpg`)} style={c.goc ? { ...lop, transformOrigin: "0 0", transform: "scale(2.1)" } : lop} />}
      {c.goc ? <AbsoluteFill style={{ background: "linear-gradient(90deg,rgba(40,38,34,.03) 0,rgba(40,38,34,.14) 49.8%,rgba(255,255,255,.22) 50.1%,rgba(255,255,255,.02) 100%)" }} /> : null}
      {c.tan ? <NenSauTan sach={c.tan.sach} luc={ktGoc} vung={c.tan.vung} /> : null}{c.phu ? <AbsoluteFill style={{ background: c.phu }} /> : null}
      {c.toi ? <AbsoluteFill style={{ background: `rgba(14,16,20,${c.toi * mo})` }} /> : null}
      {c.truoc ? <>{nguoi}{chuV}</> : <>{c.sauNguoi?.(ktGoc)}{chuV}{c.tua ? <div style={{ position: "absolute", inset: 0, clipPath: c.tua }}><Img src={staticFile(`melissaorta/nen/${c.nen}.jpg`)} style={lop} /></div> : null}{loe ? <LoeTrang bd={loe + 2} /> : null}{loe && nguoi ? <LoeNguoi bd={loe + 2}>{nguoi}</LoeNguoi> : c.tan && c.nguoi ? <NguoiTan nguoi={`melissaorta/nen/${c.nguoi}.png`} luc={ktGoc} /> : nguoi}{c.truocNguoi?.(ktGoc)}</>}
      {c.loe ? <Loe bang={c.loe} /> : null}{c.raLoe ? <Loe bang={c.raLoe.map(([k, d]) => [k + ktGoc, d] as const)} /> : null}
      {nhan ? <div style={{ position: "absolute", left: 48, bottom: 56, padding: "14px 24px", borderRadius: 14, background: "rgba(12,12,12,.72)", color: "#fff", font: "600 34px MoInterTight" }}>{so}. {c.ten}</div> : null}
    </AbsoluteFill>
  );
};
export const MauThem: React.FC = () => <>{CANH_THEM.map((c, i) => <Sequence key={c.ten} from={i * DAI_THEM} durationInFrames={DAI_THEM}><CanhMauThem c={c} so={i + 9} /></Sequence>)}</>;
