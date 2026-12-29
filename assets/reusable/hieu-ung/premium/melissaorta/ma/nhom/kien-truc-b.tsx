// kien-truc-b.tsx: bốn kiểu chữ đứng trong không gian học từ @melissaortarealtor. Số đo gốc: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md.
//   Component: ChuSauNguoi (occluded-ground-word-with-followers), DiQuaMat (walk-through-planes), PhuDeTuong (film-subtitle-on-wall), MayLui (camera-pullback-stack)
//   Có chữ đảo màu (DiQuaMat, MayLui): không bọc trong thẻ có transform, opacity, filter hay mask.
import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChuMo, type HopChu, xepKhoi } from "../ChuMo";
import { type Vao, noiBang } from "../dong";
import { loi, tachKyTu } from "../do-nghe";
import { type Cum, tachCau, tuTrong } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import type { BonGoc, Diem } from "../mat";
import { type TenVai, VAI, type Vai, doChu, useFontSan } from "../phong";
import { type HangXep, type Nhom, type Ton, beNgangNhom, chu, doc, doi, gop } from "../xep";
import { type CanhDay, GUONG, GuongChu, type MauGuong } from "./kien-truc-b.guong";

export { GUONG, MAY_112, type May, matDung, matSan, theoMay } from "./kien-truc-b.guong";

const themVai = (ten: string, v: Vai) => { (VAI as Record<string, Vai>)[ten] = v; return ten as TenVai; };
const NHAN7 = themVai("kbNhan7", { ho: "MoInterTight", net: 690, gian: -0.03 });
const TO9 = themVai("kbTo9", { ho: "MoInterTight", net: 890, gian: -0.02 });
const GROT4 = themVai("kbGrot4", { ho: "MoInterTight", net: 390, gian: -0.03 });
const GROT7 = themVai("kbGrot7", { ho: "MoInterTight", net: 710, gian: -0.035 });
const SERIF_NG = themVai("kbSerifNg", { ho: "MoNotoSerif", net: 560, nghieng: true, gian: 0 });
const PHIM = themVai("kbPhim", { ho: "MoInterTight", net: 480, nghieng: true, gian: 0.005 });
const LUI_NGHIENG = themVai("kbNghieng7", { ho: "MoInterXien", net: 580, nghieng: true, gian: -0.06, gianTu: -0.158 });
const LUI_CUOI = themVai("kbNghieng6", { ho: "MoJakartaXien", net: 600, nghieng: true, gian: -0.095 });
/** Tiếng Việt từ ngắn, đầu cuối toàn nét cong: khe từ của gốc làm «CủaCơHội» dính liền, nên nới thêm */
const LUI_NGHIENG_V = themVai("kbNghieng7v", { ho: "MoInterXien", net: 580, nghieng: true, gian: -0.06, gianTu: -0.07 });
const LUI_CUOI_V = themVai("kbNghieng6v", { ho: "MoJakartaXien", net: 600, nghieng: true, gian: -0.095, gianTu: 0.1 });
const LUI_HOA = themVai("kbSerifHoa", { ho: "MoStix", net: 480, gian: -0.13 });

const kep = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tra = (b: readonly number[], k: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(k))); const j = Math.min(b.length - 1, i + 1); return b[i] + (b[j] - b[i]) * kep(k - i); };
const vaoRieng = (tuDo: NonNullable<Vao["tuDo"]>): Vao => ({ D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo });
const moDan = (dai: number): Vao => vaoRieng((k) => ({ duc: kep((k + 0.5) / dai) }));
const useK = (bd: number) => { const { fps } = useVideoConfig(); return ((useCurrentFrame() - bd) * 30) / fps; };
/** Xếp từng từ theo khoảng cách của font: dấu thò ngang không làm khe giữa hai từ rộng hẹp khác nhau. */
const xepTu = (s: string, vai: TenVai, co: number, ve: (t: string, j: number) => Nhom): Nhom => { const tu = tuTrong(s); return gop(tu.map((t, j) => doi(ve(t, j), j ? doChu(tu.slice(0, j + 1).join(" "), vai, co).rong - doChu(t, vai, co).rong : 0, 0))); };
const moRa = (dai: number) => (g: number) => (g >= dai ? null : { duc: 1 - g / dai });

// ───────── 1. occluded-ground-word-with-followers (083 «with me / he comes / EVERYWHERE») ─────────
const tuTo = (ton: Ton): KieuMo => ({ nguon: "083 «EVERYWHERE»", dung: (cau) => doc(cau.map((d): HangXep => ({ n: chu(loi(d).toLocaleUpperCase("vi"), TO9, 240, moDan(8), { ton, bong: null }), khe: 10 }))), nhip: () => 0, ra: moRa(8), raLech: () => 0, bong: [0, 0, 0, 0] });
const nhanBam: KieuMo = { nguon: "083 «with me», «he comes»", dung: (cau) => doc(cau.map((d): HangXep => ({ n: chu(loi(d), NHAN7, 74, moDan(7), { ton: { ruot: "linear-gradient(180deg,#fff 42%,#dcdcdc 72%)" } }), khe: 8 }))), nhip: () => 0, ra: moRa(7), raLech: () => 0, bong: [3, 4, 1.6, 0.5] };

export type NhanBam = { s: string; /** giữa đáy nhãn, cách đầu vật bám 10-15 px: một điểm, hoặc hàm theo khung 30 hình/giây tính từ bd */ bam: Diem | ((k: number) => Diem); /** khung vào, tính từ bd */ tu?: number; /** bề ngang tối đa, px */ rong?: number };
export type ChuSauNguoiProps = { /** từ to, tự viết hoa, 7-10 chữ để bị che vẫn đọc được */ to: string; /** chân chữ to nằm ở đáy hộp này */ hop: HopChu; nhan?: NhanBam[]; /** lớp người, thú đã tách nền: nằm trước từ to, sau nhãn */ lopNguoi?: React.ReactNode; /** khung từ to vào, tính từ bd */ toTu?: number; bd: number; kt?: number };
export const ChuSauNguoi: React.FC<ChuSauNguoiProps> = ({ to, hop, nhan = [], lopNguoi, toTu = 13, bd, kt }) => {
  const { fps } = useVideoConfig(); const san = useFontSan(); const k = useK(bd);
  const khoi = useMemo(() => (san ? xepKhoi("occluded-ground-word-with-followers", to, hop.rong, hop.cao, { nen: "toi", luiDuoi: 0 }).khoi : null), [san, to, hop.rong, hop.cao]);
  if (!khoi) return <>{lopNguoi}</>;
  const f = (n: number) => bd + Math.round((n * fps) / 30);
  const w = khoi.rong; const h = khoi.cao; const x = hop.x + (hop.can === "giua" ? (hop.rong - w) / 2 : hop.can === "phai" ? hop.rong - w : 0); const y = hop.y + hop.cao;
  const g = y + 0.075 * h; const loe = 0.029 * w; // bản lật: hở 14 px và loe 18 px khi chữ rộng 624
  const lat: BonGoc = [[x - loe, g + 0.58 * h], [x + w + loe, g + 0.58 * h], [x + w, g], [x, g]];
  const phu = kt === undefined ? undefined : kt - Math.round((12 * fps) / 30);
  return (
    <>
      <ChuMo kieu="occluded-ground-word-lat" cau={to} hop={{ x: 0, y: 0, rong: w, cao: h }} dan={lat} bd={f(toTu)} kt={phu} />
      <ChuMo kieu="occluded-ground-word-with-followers" cau={to} hop={{ x, y: y - h, rong: w, cao: h }} bd={f(toTu)} kt={phu} />
      {lopNguoi}
      {nhan.map((n, i) => { const [nx, ny] = typeof n.bam === "function" ? n.bam(k) : n.bam; const r = n.rong ?? 460; return <ChuMo key={i} kieu="occluded-ground-word-nhan" cau={n.s} hop={{ x: nx - r / 2, y: ny - 130, rong: r, cao: 130, can: "giua", dung: "duoi" }} bd={f(n.tu ?? 2 + i)} kt={kt} />; })}
    </>
  );
};

// ───────── 2. walk-through-planes (112 «Nicki Minaj / Justin + 680 Mirror / Lakes Ct + Listed by») ─────────
const cum = (d: Cum[], vai: TenVai, co: number, them: Parameters<typeof chu>[4]) => xepTu(loi(d), vai, co, (t) => chu(t, vai, co, moDan(12), them));
const RA14 = moRa(14);
const treo: KieuMo = {
  nguon: "112 «Nicki Minaj / Justin»: treo trước cửa",
  dung: (cau) => { const n0 = cum(cau[0], GROT4, 190, { ton: { dao: "#60F6FF" }, bong: [4, 5, 0.7, 0.5] }); const r = beNgangNhom(n0); return doc(cau.map((d, i): HangXep => (i === 0 ? { n: n0, khe: 0 } : { n: cum(d, GROT7, 150, { ton: { dao: "#FCFCC4" }, bong: [4, 5, 0.7, 0.5] }), khe: 16, de: 6, lui: Math.min(0.31 * r, Math.max(0, r - beNgangNhom(cum(d, GROT7, 150, {})))) }))); },
  nhip: (i) => i * 5, ra: RA14, raLech: () => 0, bong: [0, 0, 0, 0],
};
const dat: KieuMo = {
  nguon: "112 «680 Mirror / Lakes Ct»: nằm trên lối đi",
  dung: (cau) => doc(cau.map((d, i): HangXep => ({ n: cum(d, GROT7, 200, { ton: { dao: "#FFFDEE" }, bong: [4, 6, 0.8, 0.6], dam: 0.75 }), khe: 12, lui: i * 80 }))),
  nhip: (i) => i * 5, ra: RA14, raLech: () => 0, bong: [0, 0, 0, 0],
};
const them: KieuMo = {
  nguon: "112 «Listed by: Melissa Orta»: nằm trên thềm",
  dung: (cau) => doc(cau.map((d): HangXep => ({ n: cum(d, SERIF_NG, 90, { ton: { mau: "#2E2D2A" }, bong: [2, 2, 0.6, 0.4] }), khe: 10 }))),
  nhip: (i) => i * 4, ra: (g) => (g >= 17 ? null : { duc: 1 - g / 17, nhoeX: Math.max(0, g - 10) * 0.8 }), raLech: () => 0, bong: [0, 0, 0, 0],
};
export type MatChu = { /** | xuống dòng */ cau: string; /** cỡ khối trên mặt phẳng */ rong: number; cao: number; /** bốn góc, lấy từ matSan hoặc matDung của CÙNG một máy thì hai mặt mới vuông góc */ dan: BonGoc | readonly BonGoc[]; /** khung từng từ vào, tính từ bd (lấy từ mốc lời) */ moc?: number[]; /** màu gương từng dòng */ guong?: readonly MauGuong[] };
export type DiQuaMatProps = { /** tên dựng đứng trước cửa: matDung */ treo?: MatChu; /** địa chỉ nằm bẹp trên lối đi: matSan */ dat?: MatChu; /** tên người nằm trên thềm: matSan */ them?: MatChu; /** chân, cỏ, cột ở trước chữ đất */ lopTruoc?: React.ReactNode; bd: number; kt?: number };
const soTuCua = (s: string) => tuTrong(s.replace(/[|*_]/g, " ")).length;
const CANH_TREO: CanhDay = { dx: 4, dy: 5, dam: 0.8, nhoe: 3 }; const CANH_DAT: CanhDay = { dx: 5, dy: 8, dam: 0.62, nhoe: 4 };
export const DiQuaMat: React.FC<DiQuaMatProps> = ({ treo: a, dat: b, them: c, lopTruoc, bd, kt }) => {
  const { fps } = useVideoConfig();
  let da = 0; // không có mốc lời thì các mặt nối nhau, 5 khung một từ
  const mocCua = (m: MatChu, buoc: number) => { const n = soTuCua(m.cau); const moc = m.moc ?? Array.from({ length: n }, (_, i) => Math.round(((da + i * buoc) * fps) / 30)); da += n * buoc; return moc; };
  const guong = (m: MatChu | undefined, kieu: string, mau: readonly MauGuong[], canh: CanhDay) => (m ? <GuongChu kieu={kieu} cau={m.cau} rong={m.rong} cao={m.cao} dan={m.dan} guong={m.guong ?? mau} canh={canh} moc={mocCua(m, 5)} bd={bd} kt={kt} /> : null);
  return <>{guong(a, "walk-through-planes-treo", [GUONG.xanh, GUONG.vang], CANH_TREO)}{guong(b, "walk-through-planes", [GUONG.trang], CANH_DAT)}{c ? <ChuMo kieu="walk-through-planes-them" cau={c.cau} hop={{ x: 0, y: 0, rong: c.rong, cao: c.cao, dung: "giua", can: "giua" }} dan={c.dan} moc={mocCua(c, 4)} bd={bd} kt={kt} /> : null}{lopTruoc}</>;
};

// ───────── 3. film-subtitle-on-wall (044 «Telemundo, and the Daily Mail») ─────────
const CO_PHIM = 110;
const phim: KieuMo = {
  nguon: "044: vàng nghiêng, từng từ quét sáng trái sang phải",
  // mảnh cuối trong suốt giữ chiều cao cố định để mọi câu đứng cùng một chân chữ, cùng cỡ
  dung: (cau) => { const n = tachKyTu(cau.map(loi).join(" "), PHIM, CO_PHIM, vaoRieng((k) => ({ duc: tra([0.25, 0.6, 1], k) })), { ton: { mau: "#ffdf00" } }); return gop([n, chu("Ậg", PHIM, CO_PHIM, moDan(1), { ton: { mau: "transparent" }, bong: null, soTu: 0, theoTruoc: true })]); },
  nhip: (_i, _m, j) => j * 0.8, ra: moRa(4), raLech: () => 0, bong: [2, 5, 9, 0.62], // anh Long 27/12: bóng mờ quanh chữ nhiều hơn
};
export type PhuDeTuongProps = { /** mỗi phần tử một câu một dòng; câu sau thay câu trước */ cau: string[]; /** mép trái, chân chữ đầu dòng, bề ngang của câu dài nhất */ x: number; y: number; rong: number; /** độ dốc lên phải */ doc?: number; /** cỡ chữ cuối dòng so với đầu dòng */ nho?: number; /** khung vào từng từ của từng câu, tính từ bd */ moc?: number[][]; bd: number; kt?: number };
export const PhuDeTuong: React.FC<PhuDeTuongProps> = ({ cau, x, y, rong, doc: nghieng = 3.8, nho = 0.77, moc, bd, kt }) => {
  const { fps } = useVideoConfig(); const san = useFontSan();
  const do_ = useMemo(() => (san ? cau.map((s) => { const d = xepKhoi("film-subtitle-on-wall", s, 9999, 9999, { nen: "sang", luiDuoi: 0 }).khoi; return { w: d.rong / d.k, h: d.cao / d.k }; }) : null), [san, cau.join("|")]);
  if (!do_) return null;
  const dai = Math.max(...do_.map((d) => d.w)); const tb = (1 + nho) / 2; const ti = Math.min(1.35, rong / tb / dai) ; const H = do_[0].h * ti;
  let den = 0;
  return (
    <>
      {cau.map((s, i) => {
        const n = tuTrong(s).length; const m = moc?.[i] ?? Array.from({ length: n }, (_, j) => Math.round(((den + j * 5) * fps) / 30)); den += n * 5 + 12;
        const tiep = moc?.[i + 1]?.[0] ?? Math.round((den * fps) / 30); const w = do_[i].w * ti; const u = w / (dai * ti);
        // điểm cách đầu dòng u phần chiều dài thật: chữ nhỏ dần theo chiều sâu 1/h tăng đều
        const h1 = 1 / (1 - u + u / nho); const x1 = x + (u / nho) * h1 * rong; const day = (px: number) => y + 0.24 * H - (px - x) * Math.tan((nghieng * Math.PI) / 180);
        return <ChuMo key={i} kieu="film-subtitle-on-wall" cau={s} hop={{ x: 0, y: 0, rong: w, cao: H + 2, dung: "duoi" }} dan={[[x, day(x) - H], [x1, day(x1) - (0.24 + 0.76) * H * h1 + 0.24 * H * (h1 - 1)], [x1, day(x1) + 0.24 * H * (h1 - 1)], [x, day(x)]]} moc={m.map((v) => v - m[0])} bd={bd + m[0]} kt={i === cau.length - 1 ? kt : bd + tiep - Math.round((4 * fps) / 30)} />;
      })}
    </>
  );
};

// ───────── 4. camera-pullback-stack (040 «THIS / Is The / LAND / Of Opportunity») ─────────
const mat1 = (s: Cum[][], vai: TenVai, co: number, vao: Vao, them: Parameters<typeof chu>[4], hoa = false): Nhom => doc(s.map((d): HangXep => ({ n: chu(hoa ? loi(d).toLocaleUpperCase("vi") : loi(d), vai, co, vao, them), khe: 0.09 * co })));
const lui1: KieuMo = { nguon: "040 «THIS», «Is The»", dung: (c) => mat1(c, LUI_NGHIENG, 129, moDan(10), {}), nhip: () => 0, ra: moRa(11), raLech: () => 0, bong: [2, 3, 3, 0.35] };
const lui2: KieuMo = { nguon: "040 «LAND»", dung: (c) => mat1(c, LUI_HOA, 198, vaoRieng(() => ({})), { ton: { dao: "#ffffff" }, bong: null }, true), nhip: () => 0, ra: moRa(4), raLech: () => 0, bong: [0, 0, 0, 0] };
const lui3: KieuMo = { nguon: "040 «Of Opportunity»", dung: (c) => mat1(c, LUI_CUOI, 106, moDan(3), {}), nhip: () => 0, ra: moRa(4), raLech: () => 0, bong: [2, 3, 3, 0.35] };
// Đường máy lùi, đo từng khung 0-68 của 040 (30 hình/giây): cỡ chữ so với lúc nghỉ, chỗ của giữa chân LAND so với chỗ nghỉ (px, khung 1080), góc nghiêng (độ).
const MAY_S = [2.466, 2.434, 2.402, 2.37, 2.338, 2.306, 2.272, 2.242, 2.21, 2.177, 2.143, 2.109, 2.077, 2.045, 2.015, 1.987, 1.959, 1.932, 1.904, 1.877, 1.851, 1.824, 1.798, 1.772, 1.745, 1.72, 1.691, 1.667, 1.646, 1.626, 1.603, 1.58, 1.55, 1.525, 1.501, 1.48, 1.461, 1.441, 1.421, 1.402, 1.383, 1.364, 1.345, 1.326, 1.307, 1.289, 1.272, 1.255, 1.24, 1.225, 1.21, 1.196, 1.182, 1.169, 1.155, 1.142, 1.129, 1.116, 1.104, 1.093, 1.082, 1.07, 1.06, 1.05, 1.04, 1.03, 1.019, 1.01, 1.002];
const MAY_X = [-237, -224, -212, -199, -187, -174, -163, -149, -137, -126, -117, -109, -103, -96, -90, -84, -80, -76, -73, -70, -67, -66, -62, -59, -56, -54, -52, -50, -48, -47, -45, -43, -40, -38, -37, -35, -34, -32, -31, -29, -28, -26, -25, -23, -21, -18, -16, -15, -13, -12, -11, -10, -9, -8, -7, -6, -5, -4, -3, -3, -2, -1, -1, -1, 0, 0, 0, 0, 0];
const MAY_Y = [657, 642, 628, 613, 599, 585, 570, 555, 541, 527, 514, 500, 487, 474, 461, 449, 438, 426, 414, 402, 389, 377, 364, 351, 337, 323, 309, 296, 283, 270, 257, 244, 232, 221, 210, 201, 191, 183, 174, 166, 157, 149, 141, 134, 126, 119, 111, 104, 98, 91, 85, 79, 73, 67, 62, 57, 52, 47, 42, 38, 33, 29, 24, 20, 16, 12, 8, 3, 1];
const MAY_G = [-0.11, -0.19, -0.27, -0.35, -0.43, -0.51, -0.53, -0.63, -0.71, -0.79, -0.83, -0.89, -0.94, -0.98, -1.03, -1.05, -1.01, -0.93, -0.8, -0.6, -0.37, -0.07, 0.17, 0.35, 0.47, 0.52, 0.52, 0.51, 0.48, 0.44, 0.41, 0.39, 0.36, 0.31, 0.31, 0.3, 0.31, 0.32, 0.33, 0.34, 0.36, 0.37, 0.4, 0.46, 0.5, 0.5, 0.52, 0.52, 0.54, 0.59, 0.62, 0.65, 0.69, 0.7, 0.7, 0.68, 0.66, 0.63, 0.61, 0.57, 0.54, 0.49, 0.39, 0.25, 0.1, -0.06, -0.17, -0.21, -0.24];
const CUOI_S = [2.751, 2.684, 2.619, 2.556, 2.493, 2.433, 2.374, 2.316, 2.26, 2.205, 2.152, 2.101, 2.05, 2.002, 1.955, 1.909, 1.865, 1.821, 1.777, 1.736, 1.692, 1.649, 1.608, 1.57, 1.533, 1.498, 1.463, 1.429, 1.397, 1.368, 1.341, 1.315, 1.289, 1.264, 1.24, 1.217, 1.196, 1.177, 1.158, 1.139, 1.122, 1.105, 1.089, 1.073, 1.057, 1.042, 1.027, 1.013, 1];
const CUOI_X = [-119, -115, -112, -108, -104, -101, -97, -93, -89, -86, -82, -78, -74, -71, -67, -63, -59, -56, -54, -52, -49, -47, -44, -40, -36, -32, -27, -24, -20, -17, -15, -13, -11, -9, -7, -6, -4, -3, -2, -1, -1, -1, -1, -0, -0, 0, 0, 0, 0];
const CUOI_Y = [1156, 1109, 1062, 1015, 968, 921, 874, 827, 780, 735, 692, 653, 616, 580, 546, 513, 484, 456, 428, 402, 377, 353, 330, 308, 288, 268, 248, 230, 213, 197, 182, 167, 154, 141, 128, 117, 106, 96, 86, 77, 68, 59, 50, 41, 31, 23, 14, 7, 0];
/** px trượt còn lại đo từng khung của LAND, khung rộng 1080 */
const TRUOT = noiBang([[0, 679], [1, 551], [2, 405], [3, 259], [4, 150], [5, 69], [6, 36], [7, 15], [8, 0]]);
/** px trượt còn lại của THIS và của từng từ trong «Is The» */
const TRUOT_DAU = [110, 72, 42, 21, 9, 4, 3, 1, 0]; const RO_DAU = [0.1, 0.18, 0.26, 0.34, 0.42, 0.5, 0.6, 0.7, 0.78, 0.85, 0.93, 1];
const TRUOT_HAI = [230, 140, 98, 72, 56, 37, 25, 22, 18, 15, 11, 8, 5, 2, 0]; const RO_HAI = [0.08, 0.2, 0.34, 0.48, 0.62, 0.74, 0.85, 0.94, 1];
/** Máy bay ra lúc hết câu: [cỡ, px ngang, px dọc] từng khung kể từ 3 khung trước kt */
const BAY_RA = [[1.003, -2, 3], [1.005, -3, 6], [1.006, -7, 10], [1.005, -9, 12], [0.997, -14, 17], [0.982, -22, 18], [0.969, -30, 21], [0.953, -39, 25]] as const;
const LUI_CO = { dau: 80, hai: 129, hoa: 198, cuoi: 106 };
/** Chân dòng so với chân LAND và lệch giữa dòng, px ở cỡ nghỉ */
const LUI_CHO = { dau: -275, hai: -154, cuoi: 71, lechDau: 98, lechHai: 29, lechCuoi: 12 };
const LUI_RONG = { dau: 240, hai: 380, hoa: 466, cuoi: 680 };
export type MayLuiProps = { /** hai tới năm dòng: các dòng nghiêng trắng, rồi *TỪ KHOÁ* serif hoa đảo màu, rồi dòng cuối */ cau: string; /** chỗ nghỉ của giữa chân từ khoá */ tam: Diem; /** phóng cả chồng */ tiLe?: number; /** khung vào từng dòng, tính từ bd */ moc?: number[]; /** khung từng dòng nghiêng bắt đầu mờ */ tat?: number[]; bd: number; /** khung dòng cuối bắt đầu tắt; từ khoá tắt sau đó 3 khung */ kt?: number };
/** Cỡ của chồng chữ theo máy lùi, 1 là lúc nghỉ: nền phóng theo cùng nhịp thì chữ mới như dán vào cảnh. */
export const coMayLui = (k: number) => tra(MAY_S, k) / MAY_S[MAY_S.length - 1];
type DongLui = { tu: { s: string; x: number }[]; vai: TenVai; co: number; cx: number; lech: number; chan: number; rong: number };
/** Mực hai dòng chồng nhau theo cột: khoảng cách chân chữ nhỏ nhất để không chạm. Cột có dấu hở `heDau`, cột trơn được sát tới `he`. */
const cachToiThieu = (tren: DongLui & { cot: SoDoLui }, duoi: DongLui & { cot: SoDoLui }, lech: number, he: number, heDau: number) => {
  let can = -Infinity; const a = tren.cot; const b = duoi.cot; const x0 = a.x0 - tren.cx + lech;
  for (let i = 0; i < a.duoi.length; i++) for (let d = -6; d <= 6; d += 3) {
    const j = Math.round(x0 + i + d - (b.x0 - duoi.cx)); const t = b.tren[j]; if (t === undefined || !Number.isFinite(t) || !Number.isFinite(a.duoi[i])) continue;
    can = Math.max(can, a.duoi[i] + t + (a.dDuoi[i] || b.dTren[j] ? heDau : he));
  }
  return can;
};
type SoDoLui = ReturnType<typeof doChu>["cot"];
const xepLui = (cau: string) => {
  const dong = tachCau(cau); const n = dong.length; const g = Math.max(0, n - 2);
  const mot = (s: string, vai: TenVai, co0: number, rongMax: number) => {
    const ink = (co: number) => doChu(s, vai, co).cot; const co = co0 * Math.min(1, rongMax / ink(co0).tren.length); const cot = ink(co);
    const tu = tuTrong(s); return { tu: tu.map((t, j) => ({ s: t, x: j ? doChu(tu.slice(0, j + 1).join(" "), vai, co).rong - doChu(t, vai, co).rong : 0 })), vai, co, cot, cx: cot.x0 + cot.tren.length / 2, rong: cot.tren.length, lech: 0, chan: 0 };
  };
  const viet = /[^\x00-\x7F]/.test(cau); const NG = viet ? LUI_NGHIENG_V : LUI_NGHIENG;
  // từ khoá ngắn («ĐẤT») thì to thêm chút để các dòng nhỏ nằm lọt trong nó; phóng hơn nữa thì cả chồng cao lên, dòng đầu che mặt người
  const sHoa = loi(dong[g]).toLocaleUpperCase("vi"); const no = Math.min(1.05, Math.max(1, 455 / mot(sHoa, LUI_HOA, LUI_CO.hoa, 9999).rong));
  const hoa = mot(sHoa, LUI_HOA, LUI_CO.hoa * no, LUI_RONG.hoa); const r = hoa.rong / 464;
  const ra = dong.map((d, i) => {
    if (i === g) return hoa;
    if (i > g) return mot(loi(d), viet ? LUI_CUOI_V : LUI_CUOI, LUI_CO.cuoi, LUI_RONG.cuoi);
    const sat = i === g - 1 && (g > 1 || n === 3); // dòng áp ngay trên từ khoá là dòng to
    return { ...mot(loi(d), NG, sat ? LUI_CO.hai : LUI_CO.dau, Math.min(sat ? LUI_RONG.hai : LUI_RONG.dau, (sat ? 0.88 : 0.6) * hoa.rong)), lech: (sat ? LUI_CHO.lechHai : LUI_CHO.lechDau) * Math.min(1, r) };
  });
  for (let i = g - 1; i >= 0; i--) { const goc = i === g - 1 ? -LUI_CHO.hai + 0.66 * (hoa.co - LUI_CO.hoa) : LUI_CHO.hai - LUI_CHO.dau; ra[i].chan = ra[i + 1].chan - Math.max(goc, cachToiThieu(ra[i], ra[i + 1], ra[i].lech - ra[i + 1].lech, 12, 9)); }
  if (n > 1) { const c = ra[n - 1]; c.lech = LUI_CHO.lechCuoi; c.chan = Math.max(LUI_CHO.cuoi, cachToiThieu(hoa, c, -c.lech, -4, 8)); }
  return { ra, g };
};
export const MayLui: React.FC<MayLuiProps> = ({ cau, tam, tiLe = 1, moc, tat, bd, kt }) => {
  const { fps } = useVideoConfig(); const k = useK(bd); const san = useFontSan();
  const bo = useMemo(() => (san ? xepLui(cau) : null), [san, cau]);
  if (!bo || k < 0) return null;
  const { ra, g } = bo; const doi30 = (v: number) => (v * 30) / fps;
  const vao = moc?.map(doi30) ?? ra.map((_, i) => (i < g ? 1 + i * 5 : i === g ? 1 + g * 6 : 1 + g * 6 + 9));
  const q = kt === undefined ? -9 : k - doi30(kt - bd); const bay = q < -3 ? ([1, 0, 0] as const) : ([0, 1, 2].map((c) => tra(BAY_RA.map((b) => b[c]), q + 3)));
  const L = MAY_S.length - 1; const may = { s: coMayLui(k) * bay[0], x: tra(MAY_X, k) + bay[1], y: tra(MAY_Y, k) + bay[2], g: tra(MAY_G, Math.min(k, L)) };
  const kc = Math.max(0, k - 20); const cuoi = { s: tra(CUOI_S, kc) * bay[0], x: tra(CUOI_X, kc) + bay[1], y: tra(CUOI_Y, kc) + bay[2], g: 0.4 };
  return (
    <>
      {ra.flatMap((d, i) => {
        const la = i === g ? "hoa" : i > g ? "cuoi" : i === 0 && g > 1 ? "dau" : "hai"; const v: Vai = VAI[d.vai]; const m = la === "cuoi" ? cuoi : may; const s = m.s * tiLe;
        const t = k - vao[i]; if (t < 0) return [];
        const h = doi30(tat?.[i] ?? NaN); const tatLuc = Number.isNaN(h) ? vao[i] + 16 : h;
        const ngang = (g_: number) => (g_ * Math.PI) / 180;
        // từ khoá và dòng nghiêng đi theo chân LAND; dòng cuối gần máy hơn nên có đường riêng
        const [px, py] = la === "cuoi" ? [d.lech, d.chan] : [0, 0]; const [ox, oy] = la === "cuoi" ? [0, 0] : [d.lech, d.chan + (la === "hai" ? 11 * kep((16 - t) / 12) : 0)]; // dòng hai còn dâng nhẹ trong 16 khung đầu
        const cx = tam[0] + (m.x + px) * tiLe; const cy = tam[1] + (m.y + py) * tiLe; const c = Math.cos(ngang(m.g)); const si = Math.sin(ngang(m.g));
        const cum = la === "hai" || la === "dau" ? d.tu : [{ s: d.tu.map((u) => u.s).join(" "), x: 0 }];
        return cum.map((u, j) => {
          let truot = 0; let duc = 1; let nhoe = 0; const tj = t - 3.5 * j; const rj = k - tatLuc - 3 * j;
          if (la === "hoa") { truot = tra(TRUOT, t) - 17 * (m.s - 1); nhoe = 10 * kep((t - 22) / 25); if (q >= 3) duc = tra([0.75, 0.5, 0.25, 0], q - 3); }
          else if (la === "cuoi") { duc = kep((t + 1) / 3); if (q >= 0) duc = tra([0.85, 0.6, 0.35, 0.12, 0], q); }
          else {
            if (tj < 0) return null;
            truot = la === "dau" ? tra(TRUOT_DAU, tj) : tra(TRUOT_HAI, t - 2.5 * j); duc = la === "dau" ? tra(RO_DAU, tj) : tra(RO_HAI, tj);
            if (rj > 0) { duc *= 1 - kep(rj / 11); nhoe = 11 * Math.pow(kep(rj / 11), 1.4); }
          }
          if (duc <= 0) return null;
          const { len, xuong } = doChu(u.s, d.vai, d.co); const chan = (2 * d.co - (len + xuong)) / 2 + len;
          const X = cx - truot * tiLe + s * (c * ox - si * oy); const Y = cy + s * (si * ox + c * oy); const e = d.co;
          return <span key={`${i}-${j}`} style={{ position: "absolute", left: 0, top: 0, whiteSpace: "pre", lineHeight: 2, fontFamily: v.ho, fontWeight: v.net, fontStyle: v.nghieng ? "italic" : "normal", fontSize: e, letterSpacing: `${v.gian}em`, wordSpacing: `${v.gianTu ?? 0}em`, color: "#fff", opacity: duc, transformOrigin: "0 0",
            transform: `translate(${X.toFixed(2)}px,${Y.toFixed(2)}px) rotate(${m.g.toFixed(3)}deg) scale(${s.toFixed(4)}) translate(${(u.x - d.cx).toFixed(2)}px,${(-chan).toFixed(2)}px)`,
            filter: nhoe > 0.05 ? `blur(${((nhoe * tiLe) / s).toFixed(2)}px)` : undefined, mixBlendMode: la === "hoa" ? "difference" : undefined, textShadow: la === "hoa" ? undefined : `${0.014 * e}px ${0.02 * e}px ${0.02 * e}px rgba(0,0,0,.35)` }}>{u.s}</span>;
        });
      })}
    </>
  );
};

export const KIEU: Record<string, KieuMo> = {
  "occluded-ground-word-with-followers": tuTo("trang"),
  "occluded-ground-word-lat": tuTo({ mau: "rgba(0,0,0,.2)" }),
  "occluded-ground-word-nhan": nhanBam,
  "walk-through-planes": dat,
  "walk-through-planes-treo": treo,
  "walk-through-planes-them": them,
  "film-subtitle-on-wall": phim,
  "camera-pullback-stack": lui1,
  "camera-pullback-stack-hoa": lui2,
  "camera-pullback-stack-cuoi": lui3,
};
themKieu(KIEU);
