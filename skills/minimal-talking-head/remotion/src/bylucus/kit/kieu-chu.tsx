// kieu-chu.tsx (22/12/2026): THƯ VIỆN KIỂU CHỮ chọn được, tách khỏi hiệu ứng cảnh.
// Lời anh Long: «ví dụ cũng là hiệu ứng chấn động, nhưng kiểu hiệu ứng chữ có thể thay đổi linh hoạt (giống cách hoạt động capcut muốn chọn cái nào chọn)».
// Mỗi kiểu = 4 lớp ghép tự do: BỘ FONT + CÁCH XẾP · RUỘT CHỮ · CÁCH VÀO · PHỤ KIỆN. Mổ từ 8 video kelssie3 (ghi nguồn ở NGUON).
// Dùng: <KieuChuCtx.Provider value="neon-sign"> bọc quanh hiệu ứng bất kỳ; hoặc <ChuKieu kieu="neon-sign" dan="chấn" chot="động." … />.
import React, { createContext, useId } from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";

const kep = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const MUC = "#1F1A14";
const TRANG = "#FFFDF8";
export type Nen = "sang" | "toi";
/** hiệu ứng tô chữ màu sáng nghĩa là nó đang nằm trên nền tối (hoặc trên người) */
export const nenTheoMau = (mau: string): Nen => { const h = /^#([0-9a-f]{6})$/i.exec(mau); if (!h) return "sang"; const n = parseInt(h[1], 16); return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255) > 150 ? "toi" : "sang"; };
type Ho = "sans" | "serif" | "nghieng" | "be" | "fraunces" | "cao"; // Archivo (trục bề rộng) · Fraunces · Big Shoulders cao hẹp · Helvetica Neue · serif đứng hẹp · serif nghiêng
type Vao = "bay" | "quet" | "bung" | "choang" | "truot" | "xoay";
export type Ruot = "trang" | "trung" | "mucquet" | "thep" | "oaihuong" | "man" | "ngoc" | "dong" | "khoi" | "bac" | "neon" | "vang3d" | "xamtim" | "hong" | "donvien" | "son" | "luc" | "cham" | "hongdat" | "lamsau";
type D = { s: string; ho: Ho; w?: number; /** trục font chạy từ a tới b lúc vào: bề rộng với "be", độ đậm với "fraunces", "cao" */ truc?: [number, number]; ng?: boolean; hoa?: boolean; co: number; x?: number; keo?: number; ruot?: Ruot; vao?: Vao; tre?: number; gach?: boolean; check?: boolean; phai?: boolean };
type Khung = { dong: D[]; phoi?: string; goc?: string; rieng?: "vien" | "kinh" | "tungtu" | "timkiem" };

/* ---------- lớp 2: ruột chữ ---------- */
const DAI: Partial<Record<Ruot, string>> = {
  thep: "#1f2c3a,#3d566e 16%,#a9c0d1 27%,#2c3e50 40%,#6f8ba3 54%,#eaf2f7 63%,#2b3b4b 78%,#1f2c3a",
  oaihuong: "#7d66bd,#b9a4ee 18%,#6a4fb4 34%,#efe6ff 47%,#8f76d4 60%,#5f43a8 78%,#a994e4",
  man: "#431a5a,#8e4db0 30%,#5a2477 55%,#b07ad0 78%,#431a5a",
  ngoc: "#0b5262,#2b9fb4 20%,#c6f3f7 31%,#177a8e 43%,#083f4c 60%,#45bccd 78%,#0b5262",
  dong: "#54300f,#c07f33 18%,#ffe3ad 30%,#96571d 44%,#5f3510 60%,#dca052 78%,#54300f",
  son: "#8F1A10,#C9301C 20%,#FFB79A 32%,#C9301C 44%,#8F1A10 62%,#D8452C 80%,#8F1A10",
  luc: "#083F3A,#0E7268 20%,#A9EFDC 32%,#0E7268 44%,#083F3A 62%,#16877A 80%,#083F3A",
  hongdat: "#5A1626,#8E2F42 22%,#D98C92 33%,#8E2F42 44%,#5A1626 62%,#A34456 80%,#5A1626",
  lamsau: "#0E2440,#1F4C78 22%,#7FB2DC 33%,#1F4C78 44%,#0E2440 62%,#2E6696 80%,#0E2440",
  xamtim: "#44566b,#7f93a8 22%,#5a6b86 42%,#8a78c4 64%,#5b46a0 84%,#44566b",
  hong: "#7a1f86,#d25ad0 20%,#ffd3f6 32%,#a637ac 46%,#6a1a80 62%,#e27ade 80%,#7a1f86",
  donvien: "#3b2110,#6d4022 30%,#4a2913 55%,#8a5530 78%,#3b2110",
  bac: "#2f2a45,#7f74a6 26%,#37314f 50%,#a79bcb 72%,#2f2a45",
};
const catChu = (img: string, size: string, pos: string): React.CSSProperties => ({ backgroundImage: img, backgroundSize: size, backgroundPosition: pos, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" });
const toRuot = (r: Ruot, g: number, nen: Nen): React.CSSProperties => {
  const trung = nen === "sang" ? MUC : TRANG;
  if (r === "trang") return { color: TRANG }; // trắng cả trên nền sáng, tách nền bằng bóng
  if (r === "trung") return { color: trung };
  const pos = `${interpolate(g, [0, 80], [110, -30], kep)}% 0`;
  if (r === "mucquet") {
    const [a, b] = nen === "sang" ? ["#7A3520", "#D4552A"] : ["#F6C3A8", "#E9845E"];
    return catChu(`linear-gradient(105deg,${trung} 0 30%,${a} 42%,${b} 50%,${a} 58%,${trung} 70% 100%)`, "260% 100%", `${interpolate(g, [4, 60], [130, -60], kep)}% 0`);
  }
  if (r === "khoi") return catChu(nen === "sang" ? "linear-gradient(96deg,rgba(31,26,20,.22),rgba(31,26,20,.95) 38%,#1f1a14 62%,rgba(31,26,20,.5))" : "linear-gradient(96deg,rgba(255,253,248,.25),#fffdf8 38%,#fffdf8 62%,rgba(255,253,248,.55))", "150% 100%", `${interpolate(g, [0, 70], [60, 0], kep)}% 0`);
  const vien: React.CSSProperties = r === "donvien" ? { WebkitTextStroke: "0.014em #E9B57C" } : {}; // «No,»: nâu đồng viền sáng mảnh
  return { ...catChu(`linear-gradient(102deg,${DAI[r]})`, "210% 100%", pos), ...vien };
};
const bongRuot = (r: Ruot, co: number, nen: Nen) => {
  const mem = `drop-shadow(0 ${co * 0.015}px ${co * 0.03}px rgba(20,12,6,.42))`;
  if (r === "trang") return `drop-shadow(0 ${co * 0.014}px ${co * 0.02}px rgba(20,12,6,.5)) drop-shadow(0 0 ${co * 0.1}px rgba(20,12,6,.42))`;
  if (r === "trung" || r === "mucquet" || r === "khoi" || r === "cham") return nen === "toi" ? `${mem} drop-shadow(0 0 ${co * 0.12}px rgba(20,12,6,.35))` : "";
  return r === "neon" || r === "vang3d" ? "" : `${nen === "toi" ? "brightness(1.6) " : ""}drop-shadow(0 ${co * 0.012}px ${co * 0.018}px rgba(20,12,6,.34))`;
};

/* ---------- lớp 1: bộ font ---------- */
const boFont = (d: D, g = 1e6): React.CSSProperties => {
  const t = d.truc ? interpolate(g, [0, 16], d.truc, { ...kep, easing: Easing.bezier(0.3, 0.8, 0.3, 1) }) : undefined;
  if (d.ho === "be") return { fontFamily: "ArchivoP", fontVariationSettings: `'wght' ${d.w ?? 860}, 'wdth' ${t ?? 100}`, letterSpacing: "-0.03em" };
  if (d.ho === "fraunces") return { fontFamily: "FrauncesP", fontStyle: d.ng ? "italic" : "normal", fontOpticalSizing: "none", fontVariationSettings: `'opsz' 144, 'SOFT' 0, 'WONK' 0, 'wght' ${t ?? d.w ?? 900}`, letterSpacing: "-0.03em" };
  if (d.ho === "cao") return { fontFamily: "BigP", fontOpticalSizing: "none", fontVariationSettings: `'opsz' 72, 'wght' ${t ?? d.w ?? 900}`, letterSpacing: "-0.005em" };
  return boFontCu(d);
};
const boFontCu = (d: D): React.CSSProperties =>
  d.ho === "serif" ? { fontFamily: "InstrumentSerifVN, serif", letterSpacing: "-0.03em" }
    : d.ho === "nghieng" ? { fontFamily: "PlayfairP50, InstrumentSerifVN, serif", fontStyle: "italic", fontWeight: d.w ?? 300, fontStretch: "87.5%", letterSpacing: "-0.045em" }
      : { fontFamily: "'Helvetica Neue'", fontWeight: d.w ?? 700, fontStyle: d.ng ? "italic" : "normal", letterSpacing: (d.w ?? 700) >= 600 ? "-0.05em" : "-0.045em" };
/** bề ngang ước lượng (em) để chữ dài tự co lại, không tràn khung */
const ngang = (d: D) => d.s.length * (d.ho === "be" ? ((d.truc?.[1] ?? 100) > 110 ? 0.6 : 0.5) : d.ho === "fraunces" || d.ho === "cao" ? 0.45 : d.ho === "sans" ? (d.hoa ? 0.68 : (d.w ?? 700) >= 600 ? 0.545 : 0.47) : d.ho === "serif" ? (d.hoa ? 0.5 : 0.38) : 0.4);

/* ---------- lớp 3: cách vào ---------- */
const chuyen = (v: Vao, g: number, co: number): { t: string; mo: number; nhoeX: number; nhoeY: number; loc: string; mat?: string } => {
  const e = Easing.bezier(0.12, 0.9, 0.25, 1);
  const n = (a: number, b: number, tu: number, den: number) => interpolate(g, [a, b], [tu, den], { ...kep, easing: e });
  if (v === "quet") return { t: `translateY(${n(0, 12, co * 0.08, 0)}px)`, mo: interpolate(g, [0, 3], [0, 1], kep), nhoeX: 0, nhoeY: 0, loc: "", mat: `linear-gradient(95deg,black ${interpolate(g, [0, 16], [-30, 100], kep)}%,transparent ${interpolate(g, [0, 16], [0, 130], kep)}%)` };
  if (v === "bung") return { t: `scale(${n(0, 10, 1.5, 1)})`, mo: interpolate(g, [0, 5], [0, 1], kep), nhoeX: n(0, 7, 16, 0), nhoeY: n(0, 7, 16, 0), loc: "" };
  if (v === "choang") return { t: `scale(${n(0, 18, 0.9, 1)})`, mo: interpolate(g, [0, 8], [0, 1], kep), nhoeX: n(0, 14, 18, 0), nhoeY: n(0, 14, 18, 0), loc: `brightness(${interpolate(g, [4, 12, 26], [1, 1.5, 1], kep)})` };
  if (v === "truot") { const x = (k: number) => interpolate(k, [0, 9], [-co * 0.9, 0], { ...kep, easing: e }); return { t: `translateX(${x(g)}px)`, mo: interpolate(g, [0, 4], [0, 1], kep), nhoeX: Math.abs(x(g) - x(g - 1)) * 0.3, nhoeY: 0, loc: "" }; }
  if (v === "xoay") return { t: `perspective(${co * 5}px) rotateY(${n(0, 18, -62, -7)}deg) rotateX(${n(0, 18, 18, 3)}deg)`, mo: interpolate(g, [0, 4], [0, 1], kep), nhoeX: n(0, 8, 9, 0), nhoeY: 0, loc: "" };
  const y = (k: number) => interpolate(k, [0, 7], [co * 0.42, 0], { ...kep, easing: e });
  return { t: `translateY(${y(g)}px)`, mo: interpolate(g, [0, 4], [0, 1], kep), nhoeX: 0, nhoeY: Math.abs(y(g) - y(g - 1)) * 0.3, loc: "" };
};
const dem: React.CSSProperties = { display: "inline-block", padding: "0.26em 0.14em 0.24em 0.08em", margin: "-0.26em -0.14em -0.24em -0.08em" };
const chong: React.CSSProperties = { position: "absolute", left: 0, top: 0 };

const RuotChu: React.FC<{ d: D; g: number; nen: Nen }> = ({ d, g, nen }) => {
  const font = boFont(d, g);
  const s = d.hoa ? d.s.toLocaleUpperCase("vi") : d.s;
  if (d.ruot === "neon") {
    // «TOP 1%»: chữ xám hiện trước, đèn chớp hai nhịp rồi dâng từ chân lên; hắt màu ra tường
    const den = interpolate(g, [9, 11, 12, 14, 15, 17, 46, 47, 49], [0, 0.75, 0.2, 0.95, 0.45, 1, 1, 0.55, 1], kep);
    const cao = interpolate(g, [12, 34], [92, 52], { ...kep, easing: Easing.out(Easing.cubic) });
    const mau = catChu("linear-gradient(94deg,#ff4df0,#b65cff 34%,#6d8bff 58%,#2fe6f2 82%,#7ff6ff)", "118% 100%", `${interpolate(g, [10, 90], [0, 100], kep)}% 0`);
    const mask = `linear-gradient(180deg,transparent ${cao - 14}%,black ${cao + 10}%)`;
    return (
      <span style={{ position: "relative", ...dem, ...font }}>
        <span style={{ ...chong, ...dem, margin: 0, ...mau, opacity: den * 0.62, filter: "blur(.2em)", maskImage: mask, WebkitMaskImage: mask }}>{s}</span>
        <span style={{ ...chong, ...dem, margin: 0, ...mau, opacity: den * 0.9, filter: "blur(.055em)", maskImage: mask, WebkitMaskImage: mask }}>{s}</span>
        <span style={{ color: nen === "sang" ? "#77747c" : "#cfcdd4" }}>{s}</span>
        <span style={{ ...chong, ...dem, margin: 0, ...mau, opacity: den, maskImage: mask, WebkitMaskImage: mask }}>{s}</span>
        <span style={{ ...chong, ...dem, margin: 0, color: "#fff", opacity: den * 0.22, maskImage: mask, WebkitMaskImage: mask }}>{s}</span>
      </span>
    );
  }
  if (d.ruot === "cham") {
    // chữ cao một màu, bật từng chữ từ giữa ra hai phía; dấu chấm cuối màu son
    const L = [...s];
    return (
      <span style={{ ...dem, ...font, color: nen === "sang" ? "#17181A" : TRANG }}>
        {L.map((c, i) => { const k = g - Math.abs(i - (L.length - 1) / 2) * 1.2; return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", color: c === "." ? "#C9301C" : undefined, transform: `translateY(${interpolate(k, [0, 8], [0.4, 0], { ...kep, easing: Easing.out(Easing.back(1.6)) })}em)`, opacity: interpolate(k, [0, 3], [0, 1], kep) }}>{c}</span>; })}
      </span>
    );
  }
  if (d.ruot === "vang3d") {
    // «AI.»: chữ vàng khối, có bề dày
    return (
      <span style={{ position: "relative", ...dem, ...font }}>
        {Array.from({ length: 13 }, (_, i) => 13 - i).map((i) => <span key={i} style={{ ...chong, ...dem, margin: 0, color: `rgb(${70 + (13 - i) * 5},${36 + (13 - i) * 3.4},${8 + (13 - i)})`, transform: `translate(${i * 0.0062}em,${i * 0.0066}em)` }}>{s}</span>)}
        <span style={{ position: "relative", ...dem, margin: "-0.26em -0.22em -0.24em -0.08em", marginLeft: "-0.08em", ...catChu("linear-gradient(112deg,#8a4a12,#e59a35 16%,#fff0c4 27%,#c77a22 38%,#f7c166 52%,#7c4210 66%,#ffd98c 82%,#a55f1a)", "190% 100%", `${interpolate(g, [0, 80], [110, -20], kep)}% 0`) }}>{s}</span>
      </span>
    );
  }
  return <span style={{ ...dem, ...font, ...toRuot(d.ruot ?? "trung", g, nen) }}>{s}</span>;
};

/* ---------- lớp 4: phụ kiện ---------- */
const GachDo: React.FC<{ g: number; co: number }> = ({ g, co }) => {
  const a = interpolate(g, [9, 20], [0, 100], { ...kep, easing: Easing.bezier(0.5, 0, 0.1, 1) });
  return <div style={{ position: "absolute", left: -co * 0.1, right: -co * 0.1, top: "54%", height: co * 0.055, background: "#F0311C", clipPath: `inset(0 ${100 - a}% 0 0)`, opacity: interpolate(g, [9, 13], [0.4, 1], kep), boxShadow: `0 ${co * 0.01}px ${co * 0.03}px rgba(20,12,6,.3)` }} />;
};
const DauTich: React.FC<{ g: number; co: number }> = ({ g, co }) => {
  const c = co * 0.36;
  return (
    <div style={{ position: "absolute", left: co * 0.3, top: -co * 0.3, width: c, height: c, borderRadius: c * 0.24, background: "linear-gradient(160deg,#31F05B,#0FC83B)", boxShadow: `0 0 ${c * 0.55}px rgba(33,232,80,.6)`, transform: `scale(${interpolate(g, [6, 12, 17], [0, 1.14, 1], kep)})` }}>
      <svg viewBox="0 0 24 24" style={{ position: "absolute", inset: "18%" }}><path d="M4 13 l5.5 5.5 L20 7" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={24} strokeDashoffset={interpolate(g, [12, 19], [24, 0], kep)} /></svg>
    </div>
  );
};

const Dong: React.FC<{ d: D; f: number; bd: number; kt: number; nen: Nen }> = ({ d, f, bd, kt, nen }) => {
  const id = "kc" + useId().replace(/:/g, "");
  const g = f - bd;
  const c = chuyen(d.vao ?? "bay", g, d.co);
  const yRa = (k: number) => interpolate(k, [kt, kt + 6], [0, d.co * 0.5], { ...kep, easing: Easing.in(Easing.cubic) });
  const nx = c.nhoeX;
  const ny = c.nhoeY + Math.abs(yRa(f) - yRa(f - 1)) * 0.3;
  const nhoe = nx > 0.6 || ny > 0.6;
  return (
    <div style={{ position: "relative", alignSelf: d.phai ? "flex-end" : undefined, marginTop: `${d.keo ?? 0}em`, marginLeft: d.x ?? 0, fontSize: d.co, lineHeight: 0.98, whiteSpace: "nowrap", opacity: c.mo * interpolate(f, [kt + 1, kt + 6], [1, 0], kep), transform: `translateY(${yRa(f)}px) ${c.t}`, transformOrigin: "50% 60%", filter: [nhoe ? `url(#${id})` : "", c.loc, bongRuot(d.ruot ?? "trung", d.co, nen)].filter(Boolean).join(" ") || undefined }}>
      <svg width="0" height="0" style={{ position: "absolute" }}><filter id={id} x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation={`${nx.toFixed(1)} ${ny.toFixed(1)}`} /></filter></svg>
      <span style={{ display: "inline-block", maskImage: c.mat, WebkitMaskImage: c.mat, ...(c.mat ? { padding: "0.3em 0.3em", margin: "-0.3em -0.3em" } : {}) }}><RuotChu d={d} g={g} nen={nen} /></span>
      {d.gach ? <GachDo g={g} co={d.co} /> : null}
      {d.check ? <DauTich g={g} co={d.co} /> : null}
    </div>
  );
};

/* ---------- các kiểu dựng riêng (không phải dòng chữ thường) ---------- */
const Rieng: React.FC<{ loai: NonNullable<Khung["rieng"]>; dan: string; chot: string; co: number; g: number; ra: number }> = ({ loai, dan, chot, co, g, ra }) => {
  const e = Easing.bezier(0.2, 0.9, 0.25, 1);
  const cau = [dan, chot].filter(Boolean).join(" ");
  const sans: React.CSSProperties = { fontFamily: "'Helvetica Neue'", fontWeight: 700, letterSpacing: "-0.045em", whiteSpace: "nowrap", color: TRANG };
  if (loai === "tungtu") {
    // «another / agent / took»: mỗi lúc đúng một từ, thay tại chỗ, từ sau to hơn từ trước
    const tu = cau.split(" "); const nhip = 11; const i = Math.min(tu.length - 1, Math.max(0, Math.floor(g / nhip))); const k = g - i * nhip; const cuoi = i === tu.length - 1;
    const c = co * (cuoi ? 1.12 : 0.92);
    return <div style={{ ...sans, fontWeight: cuoi ? 700 : 300, fontSize: c, color: MUC, opacity: (i ? 1 : interpolate(k, [0, 2], [0, 1], kep)) * ra, transform: `translateY(${interpolate(k, [0, 5], [c * 0.16, 0], { ...kep, easing: e })}px)` }}>{tu[i]}</div>;
  }
  const mo = interpolate(g, [8, 20], [0, 1], { ...kep, easing: e });
  if (loai === "vien") {
    // «Price / Character»: chấm tròn bơm lên rồi kéo thành viên, viền vàng, quầng nóng
    const h = co * 0.92; const rong = h + (cau.length * co * 0.3 - h * 0.1) * mo;
    return (
      <div style={{ height: h, width: rong, borderRadius: h, background: "#0F0D0B", border: `${co * 0.03}px solid #F6B22A`, boxShadow: `0 0 ${co * 0.12}px rgba(246,178,42,.85), 0 0 ${co * 0.5}px rgba(236,120,20,.55)`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", transform: `scale(${interpolate(g, [0, 6, 9], [0, 1.1, 1], kep)})`, transformOrigin: "20% 50%", opacity: ra }}>
        <span style={{ ...sans, fontSize: co * 0.52, opacity: interpolate(g, [13, 19], [0, 1], kep) }}>{cau}</span>
      </div>
    );
  }
  if (loai === "kinh") {
    // «Expectations»: viên kính lỏng nở ngang, mép ánh cầu vồng, chữ lộ từ giữa
    const h = co * 0.95; const rong = cau.length * co * 0.34 + h * 0.6;
    return (
      <div style={{ position: "relative", height: h, width: rong * interpolate(g, [0, 14], [0.3, 1], { ...kep, easing: e }), borderRadius: h, overflow: "hidden", opacity: interpolate(g, [0, 5], [0, 1], kep) * ra, backdropFilter: "blur(9px) saturate(1.5) brightness(1.06)", background: "linear-gradient(180deg,rgba(255,255,255,.34),rgba(255,255,255,.08) 45%,rgba(255,255,255,.22))", boxShadow: "0 18px 44px rgba(20,12,6,.28), inset 0 2px 3px rgba(255,255,255,.95), inset 0 -3px 6px rgba(255,255,255,.45), inset 14px 0 22px rgba(120,220,255,.35), inset -14px 0 22px rgba(255,150,210,.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ ...sans, fontSize: co * 0.6, color: MUC }}>{cau}</span>
        <div style={{ position: "absolute", top: 0, bottom: 0, width: "26%", left: `${interpolate(g, [12, 46], [-40, 130], kep)}%`, background: "linear-gradient(100deg,transparent,rgba(255,255,255,.6),transparent)" }} />
      </div>
    );
  }
  // «Click the link in my bio.»: thanh tìm kiếm mờ, chữ gõ dần
  const h = co * 0.62; const soChu = Math.floor(interpolate(g, [12, 34], [0, cau.length], kep));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: h * 0.2, opacity: interpolate(g, [0, 5], [0, 1], kep) * ra }}>
      <div style={{ height: h, width: h, borderRadius: h, background: "#0F0D0B", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${interpolate(g, [0, 7, 10], [0, 1.12, 1], kep)})` }}>
        <svg viewBox="0 0 24 24" width={h * 0.5} height={h * 0.5}><circle cx={10.5} cy={10.5} r={6} fill="none" stroke={TRANG} strokeWidth={2.2} /><path d="M15.2 15.2 L20 20" stroke={TRANG} strokeWidth={2.4} strokeLinecap="round" /></svg>
      </div>
      <div style={{ height: h, width: (cau.length * co * 0.235 + h * 0.8) * interpolate(g, [4, 14], [0.2, 1], { ...kep, easing: e }), borderRadius: h, background: "rgba(31,26,20,.62)", backdropFilter: "blur(14px)", display: "flex", alignItems: "center", paddingLeft: h * 0.42, boxSizing: "border-box", overflow: "hidden" }}>
        <span style={{ ...sans, fontWeight: 400, letterSpacing: "-0.03em", fontSize: co * 0.38 }}>{cau.slice(0, soChu)}<span style={{ opacity: g % 16 < 9 ? 1 : 0 }}>|</span></span>
      </div>
    </div>
  );
};

/* ---------- bảng kiểu: thêm kiểu mới = thêm 1 dòng ---------- */
type Tao = (dan: string, chot: string, co: number) => Khung;
const hai = (a: Omit<D, "s" | "co"> & { k: number }, b: Omit<D, "s" | "co"> & { k: number }): Tao => (dan, chot, co) => ({ dong: [...(dan ? [{ ...a, s: dan, co: co * a.k }] : []), { ...b, s: chot, co: co * b.k, keo: dan ? b.keo : 0 }] });
const mot = (b: Omit<D, "s" | "co"> & { k: number }): Tao => (dan, chot, co) => ({ dong: [{ ...b, s: [dan, chot].filter(Boolean).join(" "), co: co * b.k }] });
export const KIEU: Record<string, { nguon: string; tao: Tao }> = {
  "ink-sweep": { nguon: "0813 @10 «expectations»", tao: hai({ ho: "sans", w: 100, k: 0.6 }, { ho: "sans", w: 700, k: 1, keo: -0.06, ruot: "mucquet", tre: 4 }) },
  "neon-sign": { nguon: "0831 @11 «TOP 1%»", tao: hai({ ho: "sans", w: 200, k: 0.5 }, { ho: "sans", w: 700, hoa: true, k: 0.94, keo: 0, ruot: "neon", vao: "quet", tre: 3 }) },
  "lavender-shine": { nguon: "0805 @0 «Anytime»", tao: hai({ ho: "sans", w: 300, k: 0.5 }, { ho: "sans", w: 700, k: 1, keo: -0.08, ruot: "oaihuong", tre: 4 }) },
  "plum-serif": { nguon: "0831 @0 «LET ME»", tao: mot({ ho: "serif", hoa: true, k: 0.86, ruot: "man", vao: "truot" }) },
  "teal-satin": { nguon: "0831 @3 «investment»", tao: hai({ ho: "serif", k: 0.72 }, { ho: "nghieng", k: 1.05, keo: -0.16, x: 40, ruot: "ngoc", tre: 5 }) },
  "copper-satin": { nguon: "0813 @2,5 «don't know»", tao: hai({ ho: "sans", w: 100, k: 0.6 }, { ho: "sans", w: 700, k: 1, keo: -0.1, ruot: "dong", tre: 4 }) },
  "steel-chrome": { nguon: "0707 @0 «could see», 0831 @20 «CAN SEE»", tao: hai({ ho: "sans", w: 300, k: 0.46 }, { ho: "sans", w: 700, ng: true, k: 0.98, keo: -0.08, x: 24, ruot: "thep", tre: 4 }) },
  "gold-3d": { nguon: "0911 @1 «AI.»", tao: hai({ ho: "sans", w: 100, k: 0.58 }, { ho: "sans", w: 700, hoa: true, k: 0.88, keo: 0, ruot: "vang3d", vao: "xoay", tre: 5 }) },
  "smoke-fade": { nguon: "0831 @18 «INVESTMENT»", tao: hai({ ho: "sans", w: 200, k: 0.46 }, { ho: "sans", w: 700, hoa: true, k: 0.8, keo: -0.03, ruot: "khoi", vao: "quet", tre: 4 }) },
  "smoke-italic": { nguon: "0831 @31,5 «than what's»", tao: mot({ ho: "nghieng", w: 400, k: 0.94, ruot: "khoi", vao: "quet" }) },
  "red-strike": { nguon: "0831 @13 «IS NOT», 0813 @15", tao: mot({ ho: "sans", w: 200, ng: true, k: 0.78, gach: true }) },
  "thin-bold": { nguon: "0813 @22 «and that TRANSPARENCY»", tao: hai({ ho: "sans", w: 100, k: 0.62 }, { ho: "sans", w: 700, hoa: true, k: 0.82, keo: -0.02, tre: 3 }) },
  "italic-duo": { nguon: "0813 @10 «but most importantly»", tao: hai({ ho: "sans", w: 100, ng: true, k: 0.66 }, { ho: "sans", w: 700, ng: true, k: 0.98, keo: -0.08, tre: 4 }) },
  "hairline-italic": { nguon: "0905 @0 «Finally,»", tao: hai({ ho: "sans", w: 100, ng: true, k: 0.7, ruot: "bac", vao: "quet" }, { ho: "sans", w: 200, ng: true, k: 1.08, keo: -0.12, ruot: "bac", vao: "quet", tre: 5 }) },
  "hairline-giant": { nguon: "0905 @3 «4 acres»", tao: hai({ ho: "sans", w: 100, k: 0.62, x: 60 }, { ho: "sans", w: 100, k: 1.04, keo: -0.12, tre: 3 }) },
  "serif-lead": { nguon: "0831 @39 «I would be honored»", tao: hai({ ho: "serif", k: 0.74 }, { ho: "nghieng", k: 1, keo: -0.16, x: 60, ruot: "oaihuong", tre: 5 }) },
  "hang-word": { nguon: "0707 @0 «What if»", tao: (dan, chot, co) => ({ dong: dan ? [{ s: dan, ho: "sans", w: 700, co: co * 1.05 }, { s: chot, ho: "sans", w: 700, co: co * 0.44, keo: -0.42, phai: true, x: co * 1.9, tre: 4, ruot: "mucquet" }] : [{ s: chot, ho: "sans", w: 700, co, ruot: "mucquet" }] }) },
  "stair-steps": { nguon: "0805 @2,5 «my cowgirl hat»", tao: (dan, chot, co) => ({ dong: [...dan.split(" ").filter(Boolean), chot].map((s, i, a) => ({ s, ho: "sans" as Ho, w: i === 0 && a.length > 1 ? 300 : 700, co: co * (i === 0 && a.length > 1 ? 0.56 : 0.86), x: i * co * 0.62, keo: i ? -0.12 : 0, tre: i * 4, ruot: (i === a.length - 1 ? "thep" : "trung") as Ruot })) }) },
  "soft-glow": { nguon: "0813 @26 «Integrity»", tao: mot({ ho: "sans", w: 700, k: 0.78, vao: "choang", ruot: "trang" }) },
  "zoom-punch": { nguon: "0831 @25,5 «BUT»", tao: hai({ ho: "sans", w: 100, k: 0.56 }, { ho: "sans", w: 700, hoa: true, k: 0.96, keo: -0.02, vao: "bung", ruot: "trang", tre: 3 }) },
  "ground-tilt": { nguon: "0707 @18 «14 lots available»", tao: (dan, chot, co) => ({ ...hai({ ho: "sans", w: 100, ng: true, k: 0.62, x: 60 }, { ho: "sans", w: 700, ng: true, k: 0.96, keo: -0.12, tre: 4 })(dan, chot, co), phoi: "perspective(1500px) rotateX(16deg) rotateZ(-13deg)" }) },
  "roof-perspective": { nguon: "0905 @5 «in Denver»", tao: (dan, chot, co) => ({ ...hai({ ho: "sans", w: 200, k: 0.56, x: 30 }, { ho: "sans", w: 200, k: 1.3, keo: -0.1, tre: 3 })(dan, chot, co), phoi: "perspective(900px) rotateY(30deg) rotateZ(5deg)", goc: "0 50%" }) },
  "check-box": { nguon: "0905 @8 «your boxes»", tao: (dan, chot, co) => ({ dong: [...(dan ? [{ s: dan, ho: "sans" as Ho, w: 200, ng: true, co: co * 0.7, x: co * 0.42 }] : []), { s: chot, ho: "sans" as Ho, w: 200, ng: true, co: co * 0.74, keo: dan ? -0.12 : 0, tre: 4 }].map((d, i) => (i === 0 ? { ...d, check: true } : d)) }) },
  "word-by-word": { nguon: "0813 @4 «another / agent / took»", tao: () => ({ dong: [], rieng: "tungtu" }) },
  "gold-pill": { nguon: "0813 @8 «Price», 0831 @33", tao: () => ({ dong: [], rieng: "vien" }) },
  "liquid-glass": { nguon: "0813 @17 «Expectations»", tao: () => ({ dong: [], rieng: "kinh" }) },
  "search-bar": { nguon: "0831 @43 «Click the link in my bio.»", tao: () => ({ dong: [], rieng: "timkiem" }) },
  "slate-violet": { nguon: "0707 @2,2 «even built»", tao: hai({ ho: "sans", w: 300, k: 0.5 }, { ho: "sans", w: 700, k: 1, keo: -0.08, ruot: "xamtim", vao: "truot", tre: 4 }) },
  "magenta-italic": { nguon: "0831 @38,4 «honored»", tao: hai({ ho: "sans", w: 700, k: 0.5, ruot: "trang" }, { ho: "nghieng", w: 400, k: 1.05, keo: -0.12, x: 30, ruot: "hong", tre: 4 }) },
  "bronze-outline": { nguon: "0911 @0 «No,»", tao: hai({ ho: "sans", w: 200, k: 0.56 }, { ho: "sans", w: 700, k: 1, keo: -0.08, ruot: "donvien", vao: "bung", tre: 4 }) },
  "wide-vermilion": { nguon: "anh Long chốt 22/12, palm-carry son", tao: hai({ ho: "be", w: 190, k: 0.72 }, { ho: "be", w: 860, truc: [62, 125], k: 0.94, keo: -0.02, ruot: "son", tre: 4 }) },
  "emerald-serif": { nguon: "anh Long chốt 22/12, palm-carry ngoc", tao: hai({ ho: "fraunces", w: 300, ng: true, k: 0.8 }, { ho: "fraunces", truc: [100, 900], k: 1.08, keo: -0.1, ruot: "luc", tre: 4 }) },
  "tall-ink": { nguon: "anh Long chốt 22/12, palm-carry muc", tao: hai({ ho: "cao", w: 190, hoa: true, k: 0.72 }, { ho: "cao", truc: [100, 900], hoa: true, k: 1.24, keo: 0.02, ruot: "cham", tre: 4 }) },
  "rose-italic": { nguon: "Diamond Sky v3, phòng ngủ hồng", tao: hai({ ho: "nghieng", w: 400, k: 0.66 }, { ho: "nghieng", w: 700, k: 1.1, keo: -0.1, x: 20, ruot: "hongdat", tre: 4 }) },
};
export const TEN_KIEU = Object.keys(KIEU);
/** null = giữ chữ mặc định của hiệu ứng */
export const KieuChuCtx = createContext<string | null>(null);

/** Khối chữ theo kiểu, không tự đặt vị trí. co = cỡ của từ chính ở kiểu cơ bản; rong = bề ngang tối đa. */
export const ChuKieu: React.FC<{ kieu: string; dan?: string; chot: string; co: number; bd: number; kt?: number; nen?: Nen; rong?: number; cao?: number; /** đổi màu từ chính, giữ nguyên font và chuyển động */ mau?: Ruot }> = ({ kieu, dan = "", chot, co, bd, kt = 1e6, nen = "sang", rong = 900, cao = 1e6, mau }) => {
  const f = useCurrentFrame();
  const K = KIEU[kieu];
  if (!K) throw new Error(`Không có kiểu chữ «${kieu}». Có: ${TEN_KIEU.join(", ")}`);
  const goc = K.tao(dan, chot, co);
  const k = mau ? { ...goc, dong: goc.dong.map((d, i, a) => (i === a.length - 1 ? { ...d, ruot: mau } : d)) } : goc;
  const to = 1 + 0.0007 * Math.max(0, f - bd);
  if (k.rieng) {
    const cau = [dan, chot].filter(Boolean).join(" ").length;
    const can = k.rieng === "vien" ? cau * 0.3 + 0.95 : k.rieng === "kinh" ? cau * 0.34 + 0.6 : k.rieng === "timkiem" ? cau * 0.235 + 1.3 : Math.max(...[dan, chot].join(" ").split(" ").map((x) => x.length)) * 0.62;
    const s = Math.min(1, rong / (can * co));
    return f < bd ? null : <div style={{ transform: `scale(${to * s})`, transformOrigin: "0 0" }}><Rieng loai={k.rieng} dan={dan} chot={chot} co={co} g={f - bd} ra={interpolate(f, [kt, kt + 6], [1, 0], kep)} /></div>;
  }
  const can = Math.max(...k.dong.map((d) => ngang(d) * d.co + (d.x ?? 0)));
  const caoMoi = k.dong.reduce((t, d) => t + d.co * (0.98 + (d.keo ?? 0)), 0);
  const s = Math.min(1, rong / can, (cao * 1.04) / caoMoi); // không cao hơn khối chữ gốc: khỏi đè xuống tóc hay ra khỏi vùng an toàn
  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-start", transform: `scale(${to * s}) ${k.phoi ?? ""}`, transformOrigin: k.goc ?? "0 30%" }}>
      {k.dong.map((d, i) => <Dong key={i} d={d} f={f} bd={bd + (d.tre ?? 0)} kt={kt + i} nen={nen} />)}
    </div>
  );
};
