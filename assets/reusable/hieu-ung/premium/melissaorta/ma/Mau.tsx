// Mau.tsx: cuộn mẫu 8 kiểu tiếng Việt cho anh Long xem động và chọn. Nền: ảnh trích từ clip Pexels (assets/reusable/broll-pexels/SOURCES.md).
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ChuMo, type HopChu } from "./ChuMo";
import { ThanhKhoet } from "./ThanhKhoet";
import { KeDuoi, type KeDuoiProps } from "./nhom/bo-tro";
import { type Bang, theoBang } from "./nhom/chuyen-dong-goc";

export const DAI_CANH = 84;
type Nen = { nen: string; nguoi: string; goc: string };
const DOI_MAT: Nen = { nen: "4-nen.jpg", nguoi: "4-nguoi.png", goc: "50% 20%" };
const NGOAI: Nen = { nen: "t-ngoai.jpg", nguoi: "t-ngoai-nguoi.png", goc: "50% 35%" };
const KINH: Nen = { nen: "t-kinh.jpg", nguoi: "t-kinh-nguoi.png", goc: "63% 50%" };
const PHO: Nen = { nen: "t-pho.jpg", nguoi: "t-pho-nguoi.png", goc: "55% 50%" };
type Canh = { ten: string; canh: Nen; /** các cụm nối, vào ở khung `tu`; cụm đầu trong danh sách vào đúng lúc cụm chính cắt */ sau?: Array<{ kieu: string; cau: string; hop: HopChu; tu: number; /** khung bắt đầu ra, mặc định theo cảnh */ den?: number }>; /** cụm đứng cùng lúc với cụm chính */ cung?: { kieu: string; cau: string; hop: HopChu; bd: number; kt: number }; /** vào sớm, ra sớm hơn mấy khung */ som?: number; bot?: number; /** khung vào từng từ, tính từ lúc vào */ moc?: number[]; /** đỉnh đầu người, cho lối ra bị hút */ dinhDau?: [number, number]; /** người sáng rực lên: bảng [khung của cảnh, độ 0-1] */ rucNguoi?: Bang; toi?: number; /** chữ nằm trước người */ truoc?: boolean; /** nền loé trắng lúc chữ vào (127) */ loe?: boolean; /** lớp phủ xanh lục dâng theo lời (001) */ phu?: boolean; /** chùm chìa khoá văng vào: tâm vòng và tỉ lệ (001) */ chia?: { x: number; y: number; tiLe: number } } & ({ cau: string; hop: HopChu; nen?: "sang" | "toi"; luiDuoi?: number } | { trai: string; phai: string; /** phần kể tiếp ở dưới, nằm trước người (041) */ ke?: KeDuoiProps });

export const CANH: Canh[] = [
  { ten: "difference-word-flicker-lockup", canh: NGOAI, loe: true, bot: 16, moc: [0, 0, 0], cung: { kieu: "difference-word-flicker-lockup", cau: "mình|*chưa*|_biết_", hop: { x: 95, y: 420, rong: 200, cao: 330, can: "phai" }, bd: 28, kt: 33 }, nen: "sang", cau: "_chỉ_|*3 tỷ*", hop: { x: 350, y: 225, rong: 560, cao: 400 } },
  { ten: "heavy-lowercase-interlock-rise", canh: NGOAI, toi: 0.42, som: 1, bot: 1, dinhDau: [555, 590], cau: "Nay|*anh*|khoe", hop: { x: 240, y: 170, rong: 600, cao: 400 } },
  { ten: "big-small-brick-jigsaw", canh: NGOAI, toi: 0.2, bot: 3, moc: [0, 0, 1, 10, 15, 17, 20, 23, 23], rucNguoi: [[48, 0], [57, 1], [69, 1]], nen: "sang", cau: "Anh|đừng *ký* khi|chưa *xem*|hết|*hồ sơ*", hop: { x: 60, y: 60, rong: 460, cao: 600 } },
  { ten: "script-serif-over-heavy-sandwich", canh: NGOAI, nen: "sang", cau: "ven|*trung tâm*|_Sài Gòn_", hop: { x: 98, y: 262, rong: 640, cao: 440 } },
  { ten: "weight-contrast-stack", canh: KINH, toi: 0.6, bot: 7, cau: "làm *tiếp*|cho em|Ngay", hop: { x: 400, y: 535, rong: 600, cao: 420 } },
  { ten: "serif-script-speech-lockup", canh: PHO, phu: true, som: 2, chia: { x: 792, y: 610, tiLe: 1.25 }, cau: "Hôm nay|_Giao xe_|cho|*ba mẹ*", hop: { x: 200, y: 330, rong: 640, cao: 520 } },
  { ten: "two-line-roll-up", canh: NGOAI, truoc: true, cau: "Chọn căn nhà|_theo tim_|*khi chưa so đo*", hop: { x: 170, y: 1000, rong: 600, cao: 330, can: "giua" }, sau: [{ kieu: "track-in-swell-pair", cau: "Tin nhà|_vừa đăng_", hop: { x: 170, y: 1000, rong: 600, cao: 330, can: "giua" }, tu: 65, den: 97 }, { kieu: "roll-up-coda", cau: "Chưa *mở bán*", hop: { x: 170, y: 1080, rong: 600, cao: 200, can: "giua" }, tu: 97, den: 200 }] },
  { ten: "knockout-bar-behind-head", canh: DOI_MAT, toi: 0.72, trai: "CẮT", phai: "LỖ", ke: { nho: "Và", dam: "họ đang", dam2: "phải", lon: "Gồng lãi", phu: "vay", vang: "ngân hàng", x: 560, y: 775 } },
];
export const DAI_MAU = CANH.length * DAI_CANH;

/** Độ sáng nền quanh lúc chữ vào (127, đo lại 27/12): trắng hết cỡ từ 3 khung trước, chữ vào khi nền còn gần trắng, tan trong khoảng 15 khung. */
const LOE = [2.6, 3, 3, 2.3, 1.95, 1.75, 1.58, 1.45, 1.36, 1.28, 1.22, 1.17, 1.13, 1.1, 1.07, 1.05, 1.04, 1.03, 1.02, 1.01, 1];
const LOE_TRUOC = 3;
const loeLuc = (k: number) => (k < 0 ? 1 : LOE[Math.min(LOE.length - 1, Math.floor(k))]);

/** Chùm chìa trung tính vẽ bằng SVG. Vòng văng vào từ phải, vọt trái rồi lắc tắt dần; chìa đung đưa quanh chỗ móc (số đo mốc 001). */
const ChumChia: React.FC<{ x: number; y: number; tiLe: number; k: number; het: number }> = ({ x, y, tiLe, k, het }) => {
  if (k < 0 || k >= het + 5) return null;
  const t = (k * 1000) / 30;
  const dx = t < 140 ? interpolate(t, [0, 140], [48, -53]) : -52 * Math.cos((2 * Math.PI * (t - 210)) / 720) * Math.exp(-(t - 210) / 300);
  const u = Math.max(0, (t - 60) / 1000);
  const goc = 45 * Math.exp(-3.4 * u) * Math.cos((2 * Math.PI * (u - 0.14)) / 0.5) - 7;
  const duc = Math.min(1, (k + 1) / 5) * (k < het ? 1 : 1 - (k - het) / 5);
  // nhoè theo tốc độ quay của chìa và lúc mới ló (001: 13-16 nhoè rõ, 17-18 nét)
  const gocLuc = (q: number) => { const w = Math.max(0, (q * 1000) / 30 - 60) / 1000; return 45 * Math.exp(-3.4 * w) * Math.cos((2 * Math.PI * (w - 0.14)) / 0.5) - 7; };
  const nhoeQuay = Math.min(9, Math.abs(gocLuc(k) - gocLuc(k - 1)) * 0.55);
  const nhoeLo = [12, 8, 4, 1.5][k] ?? 0;
  const chia = (xoay: number, cx: number) => (
    <g transform={`translate(${cx},0) rotate(${xoay})`}>
      <path d="M-14 48 V150 L2 163 L16 150 V142 L11 136 L16 128 V120 L11 113 L16 105 V96 L12 90 L16 82 V48 Z" fill="url(#chia-than)" />
      <path d="M-4 54 V148" stroke="#B97800" strokeWidth={3} opacity={0.75} /><path d="M2 54 V152" stroke="#FFD75A" strokeWidth={2} opacity={0.8} />
      <path fillRule="evenodd" d="M0 -20 A40 40 0 1 1 -0.1 -20 Z M0 -9 A9 9 0 1 0 0.1 -9 Z" fill="url(#chia-dau)" stroke="#C98A00" strokeWidth={1.5} />
    </g>
  );
  return (
    <svg width={400} height={520} viewBox="-160 -120 320 416" style={{ position: "absolute", left: x + dx * tiLe - 200, top: y - 150, overflow: "visible", opacity: duc, transform: `scale(${tiLe * 0.8})`, transformOrigin: "200px 150px", filter: `${nhoeLo ? `blur(${nhoeLo}px) ` : ""}drop-shadow(4px 5px 5px rgba(0,0,0,.28))` }}>
      <defs>
        <linearGradient id="chia-than" x1="0" x2="1"><stop offset="0" stopColor="#FFC21A" /><stop offset="0.45" stopColor="#F2A900" /><stop offset="1" stopColor="#DB9200" /></linearGradient>
        <filter id="chia-nhoe" x="-60%" y="-40%" width="220%" height="180%"><feGaussianBlur stdDeviation={`${nhoeQuay.toFixed(2)} ${(nhoeQuay * 0.25).toFixed(2)}`} /></filter>
        <radialGradient id="chia-dau" cx="0.38" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFE05C" /><stop offset="0.55" stopColor="#F9C010" /><stop offset="1" stopColor="#DE9600" /></radialGradient>
        <linearGradient id="chia-vong" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="0.6" stopColor="#F4F5F6" /><stop offset="1" stopColor="#A9ADB5" /></linearGradient>
      </defs>
      <circle r={70} fill="none" stroke="url(#chia-vong)" strokeWidth={7.5} />
      <g transform={`translate(20,67) rotate(${goc})`} filter={nhoeQuay > 0.4 ? "url(#chia-nhoe)" : undefined}>{chia(6, -10)}{chia(-6, 6)}</g>
      <path d="M20 67 A70 70 0 0 0 52 47" fill="none" stroke="#C3C7CE" strokeWidth={7} />
    </svg>
  );
};

export const CanhMau: React.FC<{ c: Canh; so: number; kt?: number; nhan?: boolean }> = ({ c, so, kt: ktGoc = 60, nhan = true }) => {
  const f = useCurrentFrame();
  const kt = ktGoc - (c.bot ?? 0);
  const day = 1 + 0.045 * interpolate(f, [0, DAI_CANH], [0, 1]);
  const lop: React.CSSProperties = { position: "absolute", inset: 0, width: 1080, height: 1920, transform: `scale(${day})`, transformOrigin: c.canh.goc };
  const bd = 8 - (c.som ?? 0);
  const mo = interpolate(f, [bd - 4, bd + 10, kt, kt + 16], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const phu = c.phu ? interpolate(f - bd + 1, [0, 3, 6, 9, 13, 19, 25], [0, 0.165, 0.33, 0.475, 0.645, 0.825, 0.93], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * interpolate(f, [bd + 24, bd + 44], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const anh: React.CSSProperties = c.loe && f >= bd - LOE_TRUOC ? { ...lop, filter: `brightness(${loeLuc(f - bd + LOE_TRUOC)})` } : lop; // loé trên từng ảnh, không trên thẻ cha: thẻ cha có filter thì chữ mất đảo màu
  const ruc = c.rucNguoi ? theoBang(c.rucNguoi, f) : 0;
  const nguoi = <Img src={staticFile(`melissaorta/nen/${c.canh.nguoi}`)} style={ruc > 0.01 ? { ...lop, filter: `brightness(${1 + 2.6 * ruc}) saturate(${1 - 0.5 * ruc}) drop-shadow(0 0 ${28 * ruc}px rgba(255,255,255,${0.9 * ruc}))` } : lop} />;
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <Img src={staticFile(`melissaorta/nen/${c.canh.nen}`)} style={anh} />
      {c.toi ? <AbsoluteFill style={{ background: `linear-gradient(180deg,rgba(32,34,30,${c.toi * mo}) 0 28%,rgba(32,34,30,${c.toi * 0.5 * mo}) 60%,rgba(32,34,30,0))` }} /> : null}
      {phu ? <AbsoluteFill style={{ background: `linear-gradient(180deg,rgba(32,50,38,${phu}),rgba(32,50,38,${phu * 0.58}))` }} /> : null}
      {c.truoc ? nguoi : null}
      {"cau" in c ? <ChuMo kieu={c.ten} cau={c.cau} hop={c.hop} nen={c.nen} luiDuoi={c.luiDuoi} bd={bd} kt={c.sau ? c.sau[0].tu - 8 : kt} moc={c.moc} dinhDau={c.dinhDau} /> : <ThanhKhoet trai={c.trai} phai={c.phai} x={48} y={250} rong={984} cao={127} gocPhai={0.35} bd={bd} kt={kt - 1} />}
      {c.cung ? <ChuMo {...c.cung} nen={"nen" in c ? c.nen : undefined} /> : null}
      {c.sau?.map(({ tu, den, ...s }) => <ChuMo key={tu} {...s} bd={tu} kt={den ?? kt} />)}
      {c.chia ? <ChumChia {...c.chia} k={f - bd} het={kt - bd} /> : null}
      {c.truoc ? null : nguoi}
      {"ke" in c && c.ke ? <KeDuoi {...c.ke} /> : null}
      {nhan ? <div style={{ position: "absolute", left: 48, bottom: 56, padding: "14px 24px", borderRadius: 14, background: "rgba(12,12,12,.72)", color: "#fff", font: "600 34px MoInterTight" }}>{so}. {c.ten}</div> : null}
    </AbsoluteFill>
  );
};

export const MauMelissa: React.FC = () => <>{CANH.map((c, i) => <Sequence key={c.ten} from={i * DAI_CANH} durationInFrames={DAI_CANH}><CanhMau c={c} so={i + 1} /></Sequence>)}</>;
