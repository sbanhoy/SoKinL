// the-ket-a.tsx: bốn kiểu phụ kiện và thẻ học từ @melissaortarealtor. Số đo gốc: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md.
//   Component: GhimGach + OTich (icon-line-draw-underline), LuoiGia (column-glow-price-grid), TrangSanPham (product-page-parallax), CumLogo (brand-logo-caption)
//   Ảnh, biểu tượng, logo đều nhận qua tham số; tệp này không vẽ nhãn hiệu nào.
import React, { useId, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChuMo, type HopChu, VeLop } from "../ChuMo";
import { VAO, type Vao, noiBang } from "../dong";
import { loi } from "../do-nghe";
import { type KieuMo, themKieu } from "../kieu";
import { tachCau, tuTrong } from "../khoa";
import type { Diem } from "../mat";
import { type TenVai, VAI, type Vai, doChu, useFontSan } from "../phong";
import { type HangXep, type Mieng, beNgangNhom, chu, doc } from "../xep";
import { type Dong67, cach67 } from "./dong-rieng-a";

const themVai = (ten: string, v: Vai) => { (VAI as Record<string, Vai>)[ten] = v; return ten as TenVai; };
/** 063: Poppins Bold, khớp chồng khít cả sáu từ */
const POP7C = themVai("taPop7c", { ho: "MoPoppins", net: 700, gian: -0.068 });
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

// ───────── 1. icon-line-draw-underline (063 «estás / buscando / en el lugar» + «equivocado» + ghim + gạch; 025 ô tích) ─────────
/** Mọi bảng 063 đo ở 60 khung/giây, khung 0 = lúc từ đó vào: [còn cách chỗ nghỉ px, độ rõ, nhoè dọc] */
type Duong = { y: readonly number[]; ro: readonly number[]; nhoe: readonly number[] };
const DUONG_1: Duong = { y: [246, 219, 194, 171, 155, 141, 129, 118, 109, 101, 93, 86, 80, 74, 69, 64, 59, 55, 51, 47, 44, 41, 38, 35, 33, 30, 28, 26, 24, 22, 21, 19, 17, 16, 14, 13, 12, 11, 9.5, 8.5, 7.5, 6.8, 6, 5.3, 4.7, 4, 3.3, 2.7, 2, 1.5, 1, 0.5, 0], ro: [0.05, 0.12, 0.2, 0.28, 0.35, 0.41, 0.46, 0.51, 0.55, 0.59, 0.63, 0.66, 0.68, 0.7, 0.72, 0.75, 0.77, 0.79, 0.81, 0.84, 0.86, 0.87, 0.88, 0.89, 0.9, 0.91, 0.92, 0.93, 0.94, 0.95, 0.96, 0.97, 0.98, 0.99, 1], nhoe: [18, 16, 15, 14, 11, 10, 9, 8, 7, 6.5, 6, 5, 4, 3.5, 3.2, 3, 3, 2.7, 2.5, 2.2, 2, 1.8, 1.6, 1.4, 1.2, 1, 0.8, 0.6, 0.4, 0] };
const DUONG_2: Duong = { y: [240, 212, 184, 162, 146, 131, 120, 108, 99, 91, 83, 77, 71, 65, 60, 55, 51, 47, 44, 41, 38, 35, 32, 30, 27, 25, 23, 21, 20, 18, 16, 15, 14, 12, 11, 10, 9, 8, 7.5, 7, 6, 5.4, 4.8, 4.2, 3.6, 3, 2.6, 2.2, 1.8, 1.5, 1, 0.6, 0.3, 0], ro: [0.05, 0.11, 0.17, 0.23, 0.29, 0.35, 0.38, 0.42, 0.46, 0.5, 0.53, 0.56, 0.58, 0.6, 0.62, 0.64, 0.66, 0.68, 0.7, 0.72, 0.74, 0.76, 0.77, 0.79, 0.8, 0.81, 0.82, 0.83, 0.84, 0.85, 0.86, 0.87, 0.87, 0.88, 0.88, 0.89, 0.9, 0.9, 0.91, 0.92, 0.93, 0.93, 0.94, 0.95, 0.95, 0.96, 0.97, 0.98, 0.99, 1], nhoe: [22, 20, 15, 11, 10, 9, 7, 6, 6, 6, 5.5, 5, 4.5, 4, 3.5, 3, 3, 3, 2.8, 2.6, 2.4, 2.2, 2, 1.8, 1.6, 1.5, 1.4, 1.3, 1.2, 1.1, 1, 0.8, 0.6, 0.4, 0] };
const DUONG_3: Duong = { y: [215, 175, 145, 132, 116, 102, 91, 82, 74, 66, 59, 53, 48, 43, 39, 35, 32, 28.5, 26, 23, 21, 19, 17, 15, 13.5, 12, 10.5, 9, 7.8, 6.7, 5.7, 4.8, 4, 3.2, 2.6, 2, 1.5, 1, 0.5, 0], ro: [0.05, 0.12, 0.27, 0.36, 0.4, 0.44, 0.48, 0.52, 0.57, 0.62, 0.66, 0.69, 0.72, 0.75, 0.78, 0.8, 0.82, 0.84, 0.86, 0.88, 0.89, 0.9, 0.91, 0.92, 0.93, 0.94, 0.95, 0.96, 0.97, 0.98, 1], nhoe: [22, 18, 14, 14, 13, 10, 7, 6, 6, 6, 5, 4, 3.5, 3, 3, 2.7, 2.4, 2, 1.7, 1.4, 1, 0.6, 0] };
const DUONG_CHOT: Duong = { y: [184, 149, 124, 104, 87, 74, 62, 53, 45, 39, 33, 28, 24, 20, 17, 14.5, 12, 10, 8, 6.3, 5, 4, 3, 2.2, 1.6, 1, 0.5, 0], ro: [0.51, 0.65, 0.73, 0.8, 0.87, 0.92, 0.94, 0.95, 0.96, 0.97, 0.98, 1], nhoe: [36, 24, 17, 13, 10.5, 9, 7.5, 6.5, 5.5, 4.5, 3.5, 3, 2.7, 2.4, 2, 1.5, 1, 0.5, 0] };
/** Gạch: đầu phải đi được bao nhiêu px trên 326, từ khung gạch vào */
const GACH63 = [2, 6, 11, 14, 17, 22, 28, 35, 44, 56, 71, 95, 119, 146, 167, 186, 204, 220, 234, 246, 254, 262, 269, 274, 279, 284, 288, 292, 295, 298, 301, 304, 307, 309, 311, 313, 315, 316.5, 318, 319, 320, 321, 322, 323, 324, 325, 325.5, 326].map((v) => v / 326);
/** Ghim: vừa vẽ vừa trồi, vượt lên 15 px rồi lùi về chỗ */
const GHIM_Y = [104, 100, 90, 80, 71, 63, 54, 47, 40, 33, 27, 21, 17, 13, 9, 5, 2, -1, -4, -6, -8, -10, -11, -12, -13, -14, -14.5, -15, -15, -15, -15, -15, -15, -14.3, -13.6, -13, -12, -11, -10, -9.5, -8.7, -8, -7, -6, -5, -4.3, -3.7, -3, -2.3, -1.7, -1.3, -1, -0.6, -0.3, 0];
const GHIM_NET = [0.02, 0.033, 0.05, 0.068, 0.09, 0.12, 0.15, 0.18, 0.21, 0.262, 0.315, 0.368, 0.42, 0.475, 0.53, 0.577, 0.62, 0.66, 0.7, 0.745, 0.785, 0.815, 0.84, 0.867, 0.89, 0.908, 0.925, 0.941, 0.955, 0.968, 0.98, 0.99, 1];
/** Đường kính ngoài vòng trong của ghim, từ khung 17 của ghim */
const GHIM_LOI = [0, 10, 16, 21, 23, 25, 27.5, 29, 30.5, 32, 33, 34, 35, 36, 37, 37.7, 38.4, 39, 39.6, 40.1, 40.6, 41, 41.5, 42, 42.4, 42.8, 43.2, 43.5, 43.8, 44, 44.3, 44.6, 45];
const CHOP63 = [7, 11, 15]; // từ chốt tắt 2 khung 60 ở mỗi mốc này
const tuChot: KieuMo = {
  nguon: "063 «equivocado»: trồi 184 px, nhoè dọc mạnh, chớp ba lần",
  dung: (cau) => doc(cau.map((d): HangXep => ({ n: chu(loi(d), POP7C, 150, vaoRieng((k) => ({ y: tra(DUONG_CHOT.y, 2 * k), nhoeY: tra(DUONG_CHOT.nhoe, 2 * k), duc: tra(DUONG_CHOT.ro, 2 * k) })), { chop: true }), khe: 12 }))),
  nhip: (i) => i * 2, ra: moRa(1), raLech: () => 0, bong: [4, 4, 2.5, 0.45], chop: [4, 6, 8],
};
type Tu63 = { d: Dong67; x: number; y: number; xoay: number; duong: Duong; den: boolean; vao: number };
const CO63 = 110;
const tu63 = (s: string, co: number, xoay = 0): Dong67 => { const cot = doChu(s, POP7C, co, xoay).cot; return { s, vai: POP7C, co, cot, trai: cot.x0, rong: cot.tren.length }; };
/** Ba dòng sau lưng: dòng 1 nhích to, dòng 2 đen, dòng 3 từng từ nghiêng tăng dần. x là mép mực, y là chân chữ. */
const xepTren63 = (tren: string) => {
  const hang = tachCau(tren).map(loi); if (hang.length > 3) throw new Error(`GhimGach: tren có ${hang.length} dòng, tối đa 3 dòng; bớt | hoặc rút gọn`);
  const ra: Tu63[][] = []; let y = 0; let phai = 0; let vao = 0;
  hang.forEach((s, h) => {
    const co = [119, 103.5, 110][h]; const tu = h === 2 ? tuTrong(s) : [s]; let x = 0;
    const ds = tu.map((t, i): Tu63 => {
      const xoay = h === 0 ? -1.8 : h === 1 ? 1 : tu.length === 1 ? 1.6 : i === 0 ? -0.7 : i === tu.length - 1 ? 4.2 : 1.6;
      const d = tu63(t, co, xoay); const o = { d, x, y: i === 0 ? 0 : -7.5, xoay, duong: [DUONG_1, DUONG_2, DUONG_3][h], den: h === 1, vao: h === 0 ? 0 : h === 1 ? 12 : 30 + 6 * i }; x += d.rong + 25; return o;
    });
    const rong = x - 25; const lui = h === 0 ? 0 : h === 1 ? Math.min(78, Math.max(0, phai - 40)) : Math.max(-60, Math.min(60, phai - 10 - rong)); ds.forEach((o) => { o.x += lui; });
    if (h > 0) { const can = Math.max([0, 63, 78][h], ...ra[h - 1].flatMap((a) => ds.map((b) => cach67(a.d, a.x, b.d, b.x, 0.13) + a.y - y - b.y))); y += can; ds.forEach((o) => { o.y += y; }); }
    phai = Math.max(phai, lui + rong); vao = ds[ds.length - 1].vao; ra.push(ds);
  });
  const o = ra.flat(); const so = (a: Float32Array | ArrayLike<number>) => Array.from(a).filter(Number.isFinite);
  return { o, het: vao, x0: Math.min(...o.map((t) => t.x)), x1: Math.max(...o.map((t) => t.x + t.d.rong)), y0: Math.min(...o.map((t) => t.y - Math.max(...so(t.d.cot.tren)))), y1: Math.max(...o.map((t) => t.y + Math.max(...so(t.d.cot.duoi)))) };
};
export type GhimGachProps = {
  /** từ chốt, một dòng */ chu: string; hop: HopChu; /** phần đầu câu, tối đa 3 dòng cách bằng «|»: đứng sau đầu người, dòng 2 đen */ tren?: string; /** chỗ của phần đầu câu, mặc định canh dọc sát đáy hộp */ hopTren?: HopChu;
  /** gạch chân bắt đầu ở đâu và dài bao nhiêu, tính theo bề rộng chữ */ gach?: { tu: number; dai: number; mau?: string } | null;
  /** biểu tượng nét vẽ trong khung 117x170; bỏ trống = ghim bản đồ; null = không vẽ. Đường vẽ phải có pathLength={1} */ hinh?: React.ReactNode | null; /** tâm ngang của biểu tượng theo bề rộng chữ */ hinhO?: number;
  bd: number; /** khung mọi thứ cắt cứng (từ chốt nhạt đi ngay trước đó) */ kt?: number; /** false cho video minimal */ chop?: boolean;
  /** cỡ cố định, 1 = cỡ gốc trên khung 1080; bỏ trống thì tự co vừa hộp */ tiLe?: number;
  /** khung video (tính từ bd) của ghim, gạch, từ chốt; bỏ trống thì theo nhịp gốc sau phần đầu câu */ moc?: [number, number, number];
  /** "sau" = ba dòng sau người, "truoc" = ghim, gạch, từ chốt */ lop?: "ca" | "sau" | "truoc";
};
export const GhimGach: React.FC<GhimGachProps> = ({ chu: s, hop, tren, hopTren, gach = { tu: 0.193, dai: 0.543 }, hinh, hinhO = 0.463, bd, kt, chop = true, tiLe, moc, lop = "ca" }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const san = useFontSan(); const k = ((f - bd) * 60) / fps;
  const bo = useMemo(() => (san ? { chot: tu63(tachCau(s).map(loi).join(" "), CO63), tren: tren ? xepTren63(tren) : null } : null), [san, s, tren]);
  if (!bo || k < 0 || (kt !== undefined && f >= kt)) return null;
  const ve = (d: Dong67, x: number, y: number, sc: number, key: string, du: Duong, g: number, o: { den?: boolean; xoay?: number; duc?: number } = {}) => (
    <VeLop key={key} m={{ s: d.s, vai: d.vai, co: d.co * sc, ton: o.den ? { mau: "#000" } : "trang", xoay: o.xoay, x: 0, y: 0, hang: 0, soTu: 1, vao: VAO.hien } as Mieng} s={{ x: 0, y: tra(du.y, g) * sc, nhoeX: 0, nhoeY: tra(du.nhoe, g) * sc, duc: 1, tiLe: 1, xoay: 0, lat: 1, co: 1 }} bong={[4 * sc, 4 * sc, 2.5 * sc, o.den ? 0.3 : 0.45]} lop="ca" x={x - d.trai * sc} y={y} cuonY={0} duc={tra(du.ro, g) * (o.duc ?? 1)} tam={[540, 960]} />
  );
  const ngangO = (h: HopChu, r: number) => h.x + (h.can === "giua" ? (h.rong - r) / 2 : h.can === "phai" ? h.rong - r : 0);
  const out: React.ReactNode[] = []; const T = bo.tren;
  if (T && lop !== "truoc") {
    const h = hopTren ?? { x: 90, y: 200, rong: 900, cao: 330, can: "giua" as const, dung: "duoi" as const }; const r = T.x1 - T.x0; const c = T.y1 - T.y0; const sc = tiLe ?? Math.min(h.rong / r, h.cao / c, 1.25);
    if (sc < 0.45) throw new Error(`GhimGach: tren quá dài cho hộp (còn ${Math.round(sc * 100)}%); rút gọn chữ, thêm | hoặc nới hopTren`);
    const ox = ngangO(h, r * sc) - T.x0 * sc; const oy = (h.dung === "tren" ? h.y : h.dung === "giua" ? h.y + (h.cao - c * sc) / 2 : h.y + h.cao - c * sc) - T.y0 * sc;
    T.o.forEach((o, i) => { if (k >= o.vao) out.push(ve(o.d, ox + o.x * sc, oy + o.y * sc, sc, `t${i}`, o.duong, k - o.vao, o)); });
  }
  if (lop !== "sau") {
    const d = bo.chot; const cao = Math.max(...Array.from(d.cot.tren).filter(Number.isFinite)); const sc = tiLe ?? Math.min(hop.rong / d.rong, hop.cao / cao, 1.6);
    if (sc < 0.45) throw new Error(`GhimGach: từ chốt quá dài cho hộp ${hop.rong}px (còn ${Math.round(sc * 100)}%); rút gọn chữ hoặc nới hộp`);
    const x = ngangO(hop, d.rong * sc); const chan = hop.y + (hop.dung === "duoi" ? hop.cao : hop.dung === "giua" ? (hop.cao + cao * sc) / 2 : cao * sc);
    const goc = T ? T.het + 13 : 0; const m = moc ? moc.map((v) => (v * 60) / fps) : [goc, goc + 4, goc + 16]; const [kH, kG, kC] = m.map((v) => k - v);
    // gạch nằm dưới chấm nặng; đuôi q, g thì đè lên gạch như gốc
    const i0 = gach ? Math.floor(gach.tu * d.rong) : 0; const i1 = gach ? Math.min(d.rong, Math.ceil((gach.tu + gach.dai) * d.rong)) : 0; let nang = 0; for (let i = i0; i < i1; i++) if (d.cot.dDuoi[i]) nang = Math.max(nang, d.cot.duoi[i]);
    const yG = chan + Math.max(33, nang + 7) * sc; const day = Math.max(0, yG - chan - 33 * sc); // ghim hạ theo gạch
    if (hinh !== null && kH >= 0) {
      const net = tra(GHIM_NET, kH); const loiR = kH > 17 ? tra(GHIM_LOI, kH - 17) : 0; const st: React.CSSProperties = { strokeDasharray: "1 2", strokeDashoffset: 1 - net };
      const nhanh = Math.abs(tra(GHIM_Y, kH + 0.8) - tra(GHIM_Y, kH - 0.8)); const lan = nhanh > 2 ? Math.min(9, 2 + Math.ceil(nhanh / 2)) : 1; // nhoè theo đường trồi: vẽ chồng nhiều vị trí trong lúc màn trập mở
      out.push(<svg key="h" viewBox="0 0 117 170" style={{ position: "absolute", left: x + hinhO * d.rong * sc - 58.5 * sc, top: chan + day - 27 * sc, width: 117 * sc, height: 170 * sc, overflow: "visible" }} fill="none" stroke="#fff" strokeWidth={4.4} strokeLinejoin="miter">
        {Array.from({ length: lan }, (_, i) => <g key={i} opacity={lan === 1 ? 1 : 0.42} transform={`translate(0 ${tra(GHIM_Y, kH + (lan === 1 ? 0 : (i / (lan - 1) - 0.5) * 1.6)).toFixed(2)})`}>
          {hinh ? <g style={st}>{hinh}</g> : <><path pathLength={1} style={st} d="M2.2 59A56.3 57 0 0 1 114.8 59C114.8 76 98 107 58.5 169C19 107 2.2 76 2.2 59" />{loiR > 5 ? <circle cx={58.5} cy={58} r={loiR / 2 - 2.2} /> : null}</>}
        </g>)}
      </svg>);
    }
    if (gach && kG >= 0) {
      const u = tra(GACH63, kG); const nhanh = (tra(GACH63, kG + 1) - tra(GACH63, kG - 1)) * gach.dai * d.rong * sc; const w = gach.dai * d.rong * sc * u + nhanh * 0.4; const mau = gach.mau ?? "#FB2100"; const mo = nhanh > 6 ? Math.min(w, nhanh * 0.8) : 0;
      out.push(<div key="g" style={{ position: "absolute", left: x + gach.tu * d.rong * sc, top: yG, width: w, height: 22 * sc, background: mo ? `linear-gradient(90deg, ${mau} ${(w - mo).toFixed(1)}px, transparent)` : mau }} />);
    }
    const tat = chop && CHOP63.some((c) => kC >= c && kC < c + 2); const cuoi = kt === undefined ? 1 : ((kt - f) * 60) / fps <= 1.01 ? 0.5 : 1;
    if (kC >= 0 && !tat) out.push(ve(d, x, chan, sc, "c", DUONG_CHOT, kC, { duc: cuoi }));
  }
  return <>{out}</>;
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
