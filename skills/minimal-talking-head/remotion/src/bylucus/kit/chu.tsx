// chu.tsx: bộ chữ premium (22/12/2026), mổ từng khung từ kelssie3 theo lời anh Long: «premium của kelssie3 dễ đọc được
// đó là chữ + hiệu ứng của chữ + font chữ cao cấp».
//  1. một cụm trộn nét RẤT MẢNH với nét ĐẬM; từ cảm xúc đổi sang serif nghiêng
//  2. khoảng chữ siết −5 %, dòng gần chồng nhau
//  3. vệt sáng chạy trong ruột chữ (từ chính)
//  4. vào 5 khung / ra 6 khung: bay dọc có nhoè theo hướng, ra thì rơi nhanh dần
import React, { useContext, useId } from "react";
import { Easing, cancelRender, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ChuKieu, KieuChuCtx, nenTheoMau } from "./kieu-chu";

export type BoChu = "helvetica" | "inter" | "hanken" | "serif";
export type Net = "manh" | "nhe" | "vua" | "dam" | "nghieng" | "serif";
export type Dong = { s: string; net: Net; co: number; x?: number; keo?: number; sang?: boolean };

const kep = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SERIF_NGHIENG: React.CSSProperties = { fontFamily: "PlayfairP50, InstrumentSerifVN, serif", fontStyle: "italic", fontWeight: 300, fontStretch: "87.5%", letterSpacing: "-0.045em" };
const HO: Record<BoChu, (n: Net) => React.CSSProperties> = {
  // Helvetica Neue chỉ có trên macOS (không chép file font); trên VPS rơi về InterP50 đã nạp sẵn
  helvetica: (n) => ({ fontFamily: "'Helvetica Neue', InterP50", fontWeight: n === "manh" ? 100 : n === "nhe" ? 300 : n === "dam" ? 700 : n === "nghieng" ? 300 : 400, fontStyle: n === "nghieng" ? "italic" : "normal", letterSpacing: n === "dam" ? "-0.055em" : "-0.05em" }),
  inter: (n) => ({ fontFamily: "InterP50", fontOpticalSizing: "none", fontVariationSettings: `'opsz' 32, 'wght' ${n === "manh" ? 160 : n === "dam" ? 720 : n === "nghieng" ? 260 : 400}`, fontStyle: n === "nghieng" ? "italic" : "normal", letterSpacing: "-0.055em" }),
  hanken: (n) => ({ fontFamily: "HankenP50", fontWeight: n === "manh" ? 140 : n === "dam" ? 750 : n === "nghieng" ? 260 : 400, fontStyle: n === "nghieng" ? "italic" : "normal", letterSpacing: "-0.055em" }),
  serif: (n) => ({ fontFamily: "InstrumentSerifVN, serif", fontStyle: n === "nghieng" ? "italic" : "normal", letterSpacing: "-0.025em" }),
};

const PHONG: Array<[string, string, FontFaceDescriptors]> = [
  ["InterP50", "Inter.ttf", { weight: "100 900" }], ["InterP50", "Inter-Italic.ttf", { weight: "100 900", style: "italic" }],
  ["HankenP50", "Hanken.ttf", { weight: "100 900" }], ["HankenP50", "Hanken-Italic.ttf", { weight: "100 900", style: "italic" }],
  ["ArchivoP", "Archivo.ttf", { weight: "100 900", stretch: "62% 125%" }], ["BigP", "BigShoulders.ttf", { weight: "100 900" }],
  ["FrauncesP", "Fraunces.ttf", { weight: "100 900" }], ["FrauncesP", "Fraunces-Italic.ttf", { weight: "100 900", style: "italic" }],
  ["PlayfairP50", "Playfair-Italic.ttf", { weight: "300 900", style: "italic", stretch: "87.5% 112.5%" }],
];
// nạp xong font mới cho chụp khung: không có khung nào rơi về font dự phòng
const cho = delayRender("font premium50");
Promise.all(PHONG.map(([ten, file, d]) => new FontFace(ten, `url(${staticFile(`fonts/bylucus/${file}`)})`, d).load().then((x) => document.fonts.add(x))))
  .then(() => continueRender(cho)).catch((e) => cancelRender(e));

export const MUC = "#1F1A14";
export const TRANG = "#FFFDF8";
const NHAN = "#D4552A";
/** vệt màu chạy trong ruột chữ: chữ mực → ánh cam gạch; chữ trắng → cam nhạt; chữ nhấn → sáng lên */
const ruotChu = (mau: string, quet: number): React.CSSProperties => {
  const [a, b] = mau === MUC ? ["#7A3520", NHAN] : mau === NHAN ? ["#E9845E", "#FFC3A6"] : ["#F6C3A8", "#E9845E"];
  return { backgroundImage: `linear-gradient(105deg, ${mau} 0%, ${mau} 30%, ${a} 42%, ${b} 50%, ${a} 58%, ${mau} 70%, ${mau} 100%)`, backgroundSize: "260% 100%", backgroundPosition: `${quet}% 0`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };
};
const sangMau = (m: string) => { const h = /^#([0-9a-f]{6})$/i.exec(m); if (!h) return false; const n = parseInt(h[1], 16); return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255) > 170; };

/** Một dòng: bay dọc vào rồi hãm, ra thì rơi nhanh dần; nhoè dọc đúng theo quãng bay của khung. Chữ sáng có bóng mềm để tách nền. */
export const DongChu: React.FC<{ d: Dong; f: number; bd: number; kt?: number; bo?: BoChu; mau?: string; style?: React.CSSProperties }> = ({ d, f, bd, kt = 1e6, bo = "helvetica", mau = MUC, style }) => {
  const id = "ch" + useId().replace(/:/g, "");
  const y = (g: number) => interpolate(g, [bd, bd + 7], [d.co * 0.42, 0], { ...kep, easing: Easing.bezier(0.12, 0.9, 0.25, 1) }) + interpolate(g, [kt, kt + 6], [0, d.co * 0.55], { ...kep, easing: Easing.in(Easing.cubic) });
  const mo = interpolate(f, [bd, bd + 4], [0, 1], kep) * interpolate(f, [kt + 2, kt + 6], [1, 0], kep);
  const st = Math.abs(y(f) - y(f - 1)) * 0.3;
  const ruot = d.sang ? ruotChu(mau, interpolate(f, [bd + 4, bd + 60], [130, -60], kep)) : { color: mau };
  const bongChu = sangMau(mau) ? `drop-shadow(0 ${d.co * 0.015}px ${d.co * 0.03}px rgba(20,12,6,.45)) drop-shadow(0 0 ${d.co * 0.12}px rgba(20,12,6,.35))` : "";
  return (
    <div style={{ marginTop: `${d.keo ?? 0}em`, marginLeft: d.x ?? 0, fontSize: d.co, lineHeight: 0.98, whiteSpace: "nowrap", opacity: mo, transform: `translateY(${y(f)}px)`, filter: `${st > 0.6 ? `url(#${id}) ` : ""}${bongChu}` || undefined, ...style }}>
      <svg width="0" height="0" style={{ position: "absolute" }}><filter id={id} x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation={`0 ${st.toFixed(1)}`} /></filter></svg>
      {/* đệm để dấu tiếng Việt và nét nghiêng không bị cắt khi tô ruột chữ */}
      <span style={{ display: "inline-block", padding: "0.24em 0.12em 0.22em 0.06em", margin: "-0.24em -0.12em -0.22em -0.06em", ...(d.net === "serif" ? SERIF_NGHIENG : HO[bo](d.net)), ...ruot }}>{d.s}</span>
    </div>
  );
};

/** Cụm nhiều dòng. Giữ nguyên cảnh quay: chữ đứng thẳng, màu chọn theo nền (MUC trên tường sáng, TRANG trên người/cảnh tối). */
export const CumChu: React.FC<{ dong: Dong[]; x: number; y: number; bd: number; kt?: number; bo?: BoChu; mau?: string; giua?: boolean; leDong?: number }> = ({ dong, x, y, bd, kt = 1e6, bo = "helvetica", mau = MUC, giua, leDong = 3 }) => {
  const f = useCurrentFrame();
  const kieu = useContext(KieuChuCtx); // người dùng chọn kiểu chữ khác cho hiệu ứng này
  const to = 1 + 0.0007 * Math.max(0, f - bd); // nở rất chậm khi giữ
  if (kieu) {
    const chot = dong[dong.length - 1];
    return <div style={{ position: "absolute", left: x, top: y, transform: giua ? "translateX(-50%)" : undefined }}><ChuKieu kieu={kieu} dan={dong.slice(0, -1).map((d) => d.s).join(" ")} chot={chot.s} co={chot.co} bd={bd} kt={kt} nen={nenTheoMau(mau)} rong={giua ? 960 : 1040 - x} cao={dong.reduce((t, d) => t + d.co * (0.98 + (d.keo ?? 0)), 0)} /></div>;
  }
  return (
    <div style={{ position: "absolute", left: x, top: y, transformOrigin: giua ? "50% 50%" : "0 50%", display: "flex", flexDirection: "column", alignItems: giua ? "center" : "flex-start", transform: `${giua ? "translateX(-50%) " : ""}scale(${to})` }}>
      {dong.map((d, i) => <DongChu key={i} d={d} f={f} bd={bd + i * leDong} kt={kt + i} bo={bo} mau={mau} />)}
    </div>
  );
};
