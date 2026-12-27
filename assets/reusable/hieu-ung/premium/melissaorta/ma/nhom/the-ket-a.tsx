// the-ket-a.tsx: bốn kiểu phụ kiện và thẻ học từ @melissaortarealtor. Số đo gốc: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md.
//   Component: GhimGach + OTich (icon-line-draw-underline), LuoiGia (column-glow-price-grid), TrangSanPham (product-page-parallax), CumLogo (brand-logo-caption)
//   Ảnh, biểu tượng, logo đều nhận qua tham số; tệp này không vẽ nhãn hiệu nào.
import React, { useId, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChuMo, type HopChu, xepKhoi } from "../ChuMo";
import { type Vao, noiBang } from "../dong";
import { loi } from "../do-nghe";
import { type KieuMo, themKieu } from "../kieu";
import type { Diem } from "../mat";
import { type TenVai, VAI, type Vai, useFontSan } from "../phong";
import { type HangXep, beNgangNhom, chu, doc } from "../xep";

const themVai = (ten: string, v: Vai) => { (VAI as Record<string, Vai>)[ten] = v; return ten as TenVai; };
const POP8 = themVai("taPop8", { ho: "MoPoppins", net: 800, gian: -0.05 });
const POP7 = themVai("taPop7", { ho: "MoPoppins", net: 700, gian: -0.03 });
const POP6T = themVai("taPop6t", { ho: "MoPoppins", net: 600, gian: -0.004 }); // 012 «Pañales»: nét 11 px ở cỡ 76, chữ thoáng
const LEX6 = themVai("taLex6", { ho: "MoLexend", net: 600, gian: -0.02 });
/** Poppins không có bản nghiêng: trình duyệt tự xô nghiêng, gần với nét mảnh nghiêng của gốc hơn là đổi sang font khác. */
const POP3N = themVai("taPop3n", { ho: "MoPoppins", net: 300, nghieng: true, gian: 0.012 });

const kep = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tra = (b: readonly number[], k: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(k))); const j = Math.min(b.length - 1, i + 1); return b[i] + (b[j] - b[i]) * kep(k - i); };
const vaoRieng = (tuDo: NonNullable<Vao["tuDo"]>): Vao => ({ D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo });
const useK = (bd: number) => { const { fps } = useVideoConfig(); return ((useCurrentFrame() - bd) * 30) / fps; };
const em = (t: number) => { const u = kep(t); return u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; };
const moRa = (dai: number) => (g: number) => (g >= dai ? null : { duc: 1 - g / dai });
/** Nhoè một trục cho vật không phải chữ. */
const Nhoe: React.FC<{ x?: number; y?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x = 0, y = 0, children, style }) => {
  const id = "ta" + useId().replace(/[^a-zA-Z0-9]/g, ""); const co = x > 0.3 || y > 0.3;
  return <div style={{ ...style, filter: co ? `url(#${id})` : undefined }}>{co ? <svg width="0" height="0" style={{ position: "absolute" }}><filter id={id} x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation={`${x.toFixed(2)} ${y.toFixed(2)}`} /></filter></svg> : null}{children}</div>;
};

// ───────── 1. icon-line-draw-underline (063 «equivocado» + ghim + gạch; 025 ô tích) ─────────
const CON63 = noiBang([[0, 170], [1, 132], [2, 122], [3, 78], [4, 50], [5, 42], [6, 30], [7, 23], [8, 10], [9, 8], [10, 6], [11, 3], [12, 0]]);
const NHOE63 = [50, 34, 25, 16, 11, 8, 5, 3, 1, 0];
const tuChot: KieuMo = {
  nguon: "063 «equivocado»: trồi 140 px, nhoè dọc mạnh, chớp ba lần",
  dung: (cau) => doc(cau.map((d): HangXep => ({ n: chu(loi(d), POP8, 150, vaoRieng((k) => ({ y: tra(CON63, k), nhoeY: tra(NHOE63, k), duc: kep(0.35 + 0.16 * k) })), { chop: true }), khe: 12 }))),
  nhip: (i) => i * 2, ra: moRa(2), raLech: () => 0, bong: [4, 4, 2.5, 0.45], chop: [3, 5, 7],
};
const DAI_GACH = noiBang([[0, 13], [1, 23], [2, 36], [3, 57], [4, 90], [5, 134], [6, 181], [7, 216], [8, 243], [10, 278], [13, 304], [17, 319], [22, 326]]).map((v) => v / 326);
export type GhimGachProps = {
  /** từ chốt, một dòng */ chu: string; hop: HopChu; /** gạch chân bắt đầu ở đâu và dài bao nhiêu, tính theo bề rộng chữ */ gach?: { tu: number; dai: number; mau?: string } | null;
  /** biểu tượng nét 115x170; bỏ trống = ghim bản đồ; null = không vẽ. Đường vẽ phải có pathLength={1} */ hinh?: React.ReactNode | null; /** tâm ngang của biểu tượng theo bề rộng chữ */ hinhO?: number;
  bd: number; kt?: number; /** false cho video minimal */ chop?: boolean;
};
export const GhimGach: React.FC<GhimGachProps> = ({ chu: s, hop, gach = { tu: 0.19, dai: 0.54 }, hinh, hinhO = 0.455, bd, kt, chop }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = useK(bd); const san = useFontSan();
  const o = useMemo(() => (san ? xepKhoi("icon-line-draw-underline", s, hop.rong, hop.cao, { nen: "toi", luiDuoi: 0 }).khoi : null), [san, s, hop.rong, hop.cao]);
  if (!o || k < 0) return null;
  const het = kt !== undefined && f >= kt + Math.round(fps / 30);
  const x = hop.x + (hop.can === "giua" ? (hop.rong - o.rong) / 2 : hop.can === "phai" ? hop.rong - o.rong : 0); const y = hop.y + (hop.dung === "duoi" ? hop.cao - o.cao : hop.dung === "giua" ? (hop.cao - o.cao) / 2 : 0);
  const chan = y + Math.max(...o.mieng.map((m) => m.y)); const t = o.rong / 604; const co = Math.max(0.9, Math.min(t, 1.6)); // gốc: chữ rộng 604 px
  const yG = chan + 0.31 * Math.max(...o.mieng.map((m) => m.co)); const cao = 22 * co; const uG = tra(DAI_GACH, k - 2); const uH = em((k + 1) / 15); const w = 115 * co; const h = 170 * co; const cx = x + hinhO * o.rong;
  const net: React.CSSProperties = { strokeDasharray: 1, strokeDashoffset: 1 - uH };
  return (
    <>
      {!het && hinh !== null ? (
        <svg viewBox="0 0 115 170" style={{ position: "absolute", left: cx - w / 2, top: yG + 110 * co - h, width: w, height: h, overflow: "visible", opacity: kep(0.35 + uH * 1.6) }} fill="none" stroke="#fff" strokeWidth={4} strokeLinejoin="round">
          {hinh ? <g style={net}>{hinh}</g> : <><path pathLength={1} style={net} d="M57.5 168C44 140 3 98 3 57A54.5 54.5 0 0 1 112 57C112 98 71 140 57.5 168Z" /><circle cx={57.5} cy={57} r={(43 / 2) * 0.72 * kep((k - 6) / 5)} opacity={k > 6 ? 1 : 0} /></>}
        </svg>
      ) : null}
      {!het && gach && k >= 2 ? <div style={{ position: "absolute", left: x + gach.tu * o.rong, top: yG, width: gach.dai * o.rong * uG, height: cao, background: gach.mau ?? "#EE1000" }} /> : null}
      {/* 039 đo từng khung (v6): nhoè 3 khung, rồi tắt xen khung ba lần trước khi đứng */}
      {<ChuMo kieu="icon-line-draw-underline" cau={s} hop={hop} bd={bd + Math.round((7 * fps) / 30)} kt={kt} chop={chop} />}
    </>
  );
};
export type OTichProps = { x: number; y: number; /** số ô */ so: number; canh?: number; buoc?: number; mau?: string; /** khung vào từng ô, tính từ bd */ moc?: number[]; bd: number; kt?: number };
/** Cột ô tích của mốc 025: mỗi ô vẽ 18 khung, trễ 4 khung, mờ đi 9 khung. */
export const OTich: React.FC<OTichProps> = ({ x, y, so, canh = 114, buoc = 149, mau = "#0A0A0A", moc, bd, kt }) => {
  const k = useK(bd); const { fps } = useVideoConfig(); const g = kt === undefined ? -1 : k - ((kt - bd) * 30) / fps;
  if (k < 0 || g >= 9) return null;
  return <>{Array.from({ length: so }, (_, i) => { const q = k - (moc ? (moc[i] * 30) / fps : i * 4); if (q < 0) return null; const a = em(q / 13); const b = em((q - 7) / 11); const n = { fill: "none", stroke: mau, strokeWidth: 8, pathLength: 1, strokeDasharray: 1 } as const;
    return <svg key={i} viewBox="0 0 114 114" style={{ position: "absolute", left: x, top: y + i * buoc * (canh / 114), width: canh, height: canh, overflow: "visible", opacity: kep(0.5 + q / 6) * (g > 0 ? 1 - g / 9 : 1), filter: "drop-shadow(2px 4px 5px rgba(0,0,0,.3))" }}><path {...n} d="M4 4V110H110V4H4" strokeDashoffset={1 - a} />{b > 0 ? <path {...n} d="M26 60L48 86L90 28" strokeWidth={10} strokeDashoffset={1 - b} /> : null}</svg>; })}</>;
};

// ───────── 2. column-glow-price-grid (052) ─────────
const dauCot: KieuMo = {
  nguon: "052 «Model D / $260,000»",
  dung: (cau) => { const ns = cau.map((d) => chu(loi(d), LEX6, 60, vaoRieng(() => ({})))); const r = Math.max(...ns.map(beNgangNhom)); return doc(ns.map((n): HangXep => ({ n, khe: 8, buoc: 68, lui: (r - beNgangNhom(n)) / 2 }))); },
  nhip: () => 0, ra: moRa(12), raLech: () => 0, bong: [0, 2, 4, 0.22],
};
const TACH = noiBang([[0, 0], [1, 6], [2, 20], [3, 55], [4, 100], [5, 155], [6, 205], [7, 250], [8, 282], [11, 310], [14, 325], [17, 335], [20, 341], [23, 345], [29, 347]]).map((v) => v / 347);
export type CotGia = { /** tên|giá */ dau: string; /** màu quầng */ mau?: string; /** ba ảnh trên, giữa, dưới: phần tử phủ kín thẻ */ anh: [React.ReactNode, React.ReactNode, React.ReactNode] };
export type LuoiGiaProps = { cot: [CotGia, CotGia, CotGia]; /** tâm lưới */ tam?: Diem; /** thẻ rộng, cao; khoảng cách cột, hàng */ the?: [number, number]; buoc?: [number, number]; bd: number; kt?: number };
const MAU_COT = ["#6EF0DE", "#F2D66A", "#F79C7C"];
export const LuoiGia: React.FC<LuoiGiaProps> = ({ cot, tam = [540, 960], the = [280, 263], buoc = [306, 347], bd, kt }) => {
  const k = useK(bd); const { fps } = useVideoConfig(); const g = kt === undefined ? -1 : k - ((kt - bd) * 30) / fps;
  if (k < 0 || g >= 12) return null;
  const q = k - 14; const u = tra(TACH, q); const v = Math.abs(tra(TACH, q + 0.5) - tra(TACH, q - 0.5)) * buoc[1]; const co = 0.55 + 0.45 * u;
  const hien = kep((k + 1) / 7); const tan = g > 0 ? 1 - g / 12 : 1; const quang = kep((k - 2) / 10) * (g > 0 ? kep(1 - g / 5) : 1);
  const [w, h] = the; const xCot = (c: number) => tam[0] + (c - 1) * buoc[0] - w / 2; const yHang = (r: number) => tam[1] + (r - 1) * buoc[1] * u - h / 2;
  const ve = (c: number, r: number) => <Nhoe key={`${c}${r}`} y={r === 1 ? 0 : v * 0.3} style={{ position: "absolute", left: xCot(c), top: yHang(r), width: w, height: h, opacity: (r === 1 ? hien : q > 0 ? 1 : 0) * tan }}><div style={{ position: "absolute", inset: 0, borderRadius: 21, overflow: "hidden" }}>{cot[c].anh[r]}</div></Nhoe>;
  const yDau = tam[1] - buoc[1] * u - h / 2 - 20; const caoDau = 158;
  return (
    <>
      {/* lót sáng trước rồi mới nhân màu: nhân thẳng lên nền xám thì quầng xỉn, gốc sáng V 0,95-0,99 */}
      <div style={{ position: "absolute", left: xCot(0) - 62, top: yHang(0) - 130 * u, width: 2 * buoc[0] + w + 124, height: 2 * buoc[1] * u + h + 130 * u + 60, borderRadius: 90, background: "#fff", filter: "blur(34px)", opacity: 0.9 * quang }} />
      {cot.flatMap((c, i) => [0, 1, 2].map((r) => <div key={`q${i}${r}`} style={{ position: "absolute", left: xCot(i) - 22, top: yHang(r) - (r ? 22 : 22 + 70 * u), width: w + 44, height: h + (r ? 44 : 44 + 70 * u), borderRadius: 44, background: c.mau ?? MAU_COT[i], filter: "blur(27px)", opacity: 0.78 * quang * (r === 1 ? 1 : u), mixBlendMode: "multiply" }} />))}
      {[0, 2, 1].flatMap((r) => [0, 1, 2].map((c) => ve(c, r)))}
      {cot.map((c, i) => { const cx = tam[0] + (i - 1) * buoc[0] * co; const a = ((buoc[0] - 8) / 2) * co; return <ChuMo key={`d${i}`} kieu="column-glow-price-grid" cau={c.dau} hop={{ x: 0, y: 0, rong: buoc[0] - 8, cao: caoDau, can: "giua", dung: "duoi" }} dan={[[cx - a, yDau - caoDau * co], [cx + a, yDau - caoDau * co], [cx + a, yDau], [cx - a, yDau]]} bd={bd + Math.round((9 * fps) / 30)} kt={kt === undefined ? undefined : kt - Math.round((2 * fps) / 30)} />; })}
    </>
  );
};

// ───────── 3. product-page-parallax (012) ─────────
const moTrang: KieuMo = {
  nguon: "012 «Pañales / Tendremos una colecta de pañales»: dòng đầu đậm, các dòng sau mảnh nghiêng",
  dung: (cau) => { const vao = vaoRieng((k) => ({ duc: kep((k + 0.5) / 8), nhoeY: 5 * kep(1 - k / 5) })); return doc(cau.map((d, i): HangXep => (i === 0 ? { n: chu(loi(d), POP6T, 76, vao, { ton: { mau: "#222222" } }), khe: 0 } : { n: chu(loi(d), POP3N, 50, vao, { ton: { mau: "#2A2A2A" } }), khe: 12, buoc: i === 1 ? 92 : 68 }))); },
  nhip: () => 0, ra: moRa(8), raLech: () => 0, bong: [0, 0, 0, 0],
};
export type MonHang = { /** Tên|dòng phụ|dòng phụ */ chu: string; /** clip hoặc ảnh phủ kín thẻ */ anh: React.ReactNode; /** khối màu bên dưới */ mau: string };
export type TrangSanPhamProps = { mon: MonHang[]; /** khung bắt đầu từng món, tính từ bd */ moc?: number[]; /** dời cả trang theo chiều dọc, px */ y?: number; bd: number; kt?: number };
/** Quãng cuộn theo khung: tới 1 sau 56 khung, nhanh rồi chậm dần. */
const cuon = (k: number) => (1 - Math.exp(-Math.max(0, k) / 24)) / (1 - Math.exp(-56 / 24));
export const TrangSanPham: React.FC<TrangSanPhamProps> = ({ mon, moc, y = 160, bd, kt }) => {
  const k = useK(bd); const { fps } = useVideoConfig(); const g = kt === undefined ? -1 : k - ((kt - bd) * 30) / fps;
  if (k < 0 || g >= 14) return null;
  if (g >= 5) return <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 1 - (g - 5) / 9 }} />; // cảnh sau cháy sáng rồi dịu về
  const vao = moc?.map((m) => (m * 30) / fps) ?? mon.map((_, i) => i * 56);
  const vien: React.CSSProperties = { position: "absolute", border: "3px solid #D6D6D6", borderRadius: 20, boxSizing: "border-box" };
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "#E3E3E3", opacity: kep((k + 1) / 9) }} />
      {mon.map((m, i) => {
        const q = k - vao[i]; const r = i + 1 < mon.length ? k - vao[i + 1] : -1; if (q < 0 || r >= 8) return null;
        const duc = kep((q + 1) / 8) * (r > 0 ? 1 - r / 8 : 1); const c = cuon(q); const cho = (nghi: number, D: number) => y + nghi + D * (1 - c);
        const kSau = i + 1 < mon.length ? bd + Math.round((vao[i + 1] * fps) / 30) : undefined;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", inset: 0, opacity: duc }}>
              <div style={{ ...vien, left: 98, width: 476, top: cho(105, 300), height: 420 }} />
              <div style={{ ...vien, left: 665, width: 480, top: cho(1090, 300), height: 290, filter: "blur(1px)" }} />
              <div style={{ position: "absolute", left: 98, top: cho(1200, 255), width: 476, height: 275, borderRadius: 20, background: m.mau, filter: "blur(4px)", opacity: kep((q - 2) / 14) }} />
              <div style={{ position: "absolute", left: 98, top: cho(325, 85), width: 476, height: 736, borderRadius: 20, overflow: "hidden" }}>{m.anh}</div>
            </div>
            <ChuMo kieu="product-page-parallax" cau={m.chu} hop={{ x: 650, y: cho(600, 155), rong: 322, cao: 420 }} bd={bd + Math.round((vao[i] * fps) / 30)} kt={kSau} />
          </React.Fragment>
        );
      })}
      {g >= 0 ? <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: kep((g + 1) / 5) }} /> : null}
    </>
  );
};

// ───────── 4. brand-logo-caption (077 «Panda / Express», 053) ─────────
const D1 = noiBang([[0, 70], [1, 48], [2, 33], [3, 22], [4, 14], [5, 9], [6, 5], [7, 3], [8, 1], [9, 0]]);
const D2 = noiBang([[0, 120], [1, 80], [2, 54], [3, 35], [4, 25], [5, 17], [6, 10], [7, 6], [8, 2], [9, 0]]);
const tenHang: KieuMo = {
  nguon: "077 «Panda / Express»: hai dòng trồi, quầng trắng",
  dung: (cau) => { const ns = cau.map((d, i) => chu(loi(d), POP7, 96, vaoRieng((k) => ({ y: tra(i ? D2 : D1, k), nhoeY: tra([16, 11, 7, 4, 2, 1, 0], k), duc: kep((k + 1) / 5) })), { lop: i })); const r = Math.max(...ns.map(beNgangNhom)); return doc(ns.map((n): HangXep => ({ n, khe: 7, buoc: 74, lui: (r - beNgangNhom(n)) / 2 }))); },
  nhip: (i) => i * 3, ra: "cat", raLech: () => 0, bong: [0, 2, 5, 0.22],
};
export type CumLogoProps = { /** logo có quyền dùng: phần tử phủ kín ô vuông (hoặc ô rộng x cao) */ logo: React.ReactNode; coLogo?: [number, number]; /** tên | dòng hai */ ten: string; /** giữa đáy logo */ tam: Diem; rongTen?: number; /** cả cụm trôi vào chỗ và quay về thẳng theo máy */ troi?: Diem; nghieng?: number; bd: number; kt?: number };
export const CumLogo: React.FC<CumLogoProps> = ({ logo, coLogo = [227, 227], ten, tam, rongTen = 620, troi = [-34, 48], nghieng = -3, bd, kt }) => {
  const k = useK(bd); const { fps } = useVideoConfig(); const g = kt === undefined ? -1 : k - ((kt - bd) * 30) / fps;
  if (k < 0 || g >= 2) return null;
  const con = Math.exp(-k / 6) * (1 - kep(k / 40) * 0.5); const a = (nghieng * con * Math.PI) / 180; const [cx, cy] = [tam[0] + troi[0] * con, tam[1] + troi[1] * con];
  const quay = ([x, y]: Diem): Diem => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  const caoTen = 300; const w = rongTen / 2; const xoay = g >= 0 ? 1 + g : k < 3 ? 1 - k / 3 : 0; const ban = xoay > 0.05 ? 9 : 1; const quang = g >= -1 && kt !== undefined ? 0 : kep(k / 4) * (1 - 0.35 * kep((k - 10) / 25));
  const [lw, lh] = coLogo;
  return (
    <>
      <div style={{ position: "absolute", left: cx - lw * 0.75, top: cy - lh * 1.2, width: lw * 1.5, height: lh * 1.45, borderRadius: "50%", background: "rgba(255,255,255,.62)", filter: "blur(44px)", opacity: quang, mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: cx - w * 0.72, top: cy + 120, width: 1.44 * w, height: 190, borderRadius: "50%", background: "rgba(255,255,255,.5)", filter: "blur(46px)", opacity: quang * 0.8, mixBlendMode: "screen" }} />
      {Array.from({ length: ban }, (_, i) => <div key={i} style={{ position: "absolute", left: cx - lw / 2, top: cy - lh, width: lw, height: lh, transform: `rotate(${((a * 180) / Math.PI + (ban > 1 ? (i - 4) * 7 * xoay : 0)).toFixed(2)}deg)`, opacity: ban > 1 ? 0.2 : 1, filter: ban > 1 ? "blur(2px)" : "drop-shadow(0 0 9px rgba(255,255,255,.55))" }}>{logo}</div>)}
      <ChuMo kieu="brand-logo-caption" cau={ten} hop={{ x: 0, y: 0, rong: rongTen, cao: caoTen, can: "giua" }} dan={[quay([-w, 12]), quay([w, 12]), quay([w, 12 + caoTen]), quay([-w, 12 + caoTen])]} bd={bd + Math.round((2 * fps) / 30)} kt={kt === undefined ? undefined : kt + Math.round((2 * fps) / 30)} />
    </>
  );
};

export const KIEU: Record<string, KieuMo> = {
  "icon-line-draw-underline": tuChot,
  "column-glow-price-grid": dauCot,
  "product-page-parallax": moTrang,
  "brand-logo-caption": { ...tenHang, gian: { [POP7]: -0.055 } },
};
themKieu(KIEU);
