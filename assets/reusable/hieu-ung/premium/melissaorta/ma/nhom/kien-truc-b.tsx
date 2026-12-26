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
const NGHIENG7 = themVai("kbNghieng7", { ho: "MoInterTight", net: 700, nghieng: true, gian: -0.04 });
const NGHIENG6 = themVai("kbNghieng6", { ho: "MoInterTight", net: 640, nghieng: true, gian: -0.065 });
const SERIF_HOA = themVai("kbSerifHoa", { ho: "MoPlayfair", net: 430, gian: -0.03 });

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
  nhip: (_i, _m, j) => j * 0.8, ra: moRa(4), raLech: () => 0, bong: [2, 2, 2.5, 0.35],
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
const NHOE_RA = (g: number) => (g >= 11 ? null : { duc: 1 - kep((g - 1) / 10), nhoeX: 0.75 * g, nhoeY: 0.75 * g });
const lui1: KieuMo = { nguon: "040 «THIS», «Is The»", dung: (c) => mat1(c, NGHIENG7, 100, vaoRieng((k) => ({ duc: kep(0.25 + k / 7) })), {}), nhip: () => 0, ra: NHOE_RA, raLech: () => 0, bong: [3, 4, 3, 0.35] };
/** LAND mất nét dần (tới 7 px) từ khung 26 sau khi vào, khi dòng cuối thành tiêu điểm. */
const lui2: KieuMo = { nguon: "040 «LAND»", dung: (c) => mat1(c, SERIF_HOA, 124, vaoRieng((k) => { const n = 5.5 * kep((k - 20) / 20); return { nhoeX: n, nhoeY: n }; }), { ton: { dao: "#ffffff" }, bong: null, dam: 0.85 }, true), nhip: () => 0, ra: moRa(4), raLech: () => 0, bong: [0, 0, 0, 0] };
const lui3: KieuMo = { nguon: "040 «Of Opportunity»", dung: (c) => mat1(c, NGHIENG6, 84, vaoRieng(() => ({})), {}), nhip: () => 0, ra: "cat", raLech: () => 0, bong: [3, 4, 3, 0.35] };
/** px trượt còn lại đo từng khung của LAND, khung rộng 1080 */
const TRUOT = noiBang([[0, 679], [1, 551], [2, 405], [3, 259], [4, 150], [5, 69], [6, 36], [7, 15], [8, 0]]);
export type MayLuiProps = { /** ba hoặc bốn dòng: các dòng nghiêng trắng, rồi *TỪ KHOÁ* serif hoa đảo màu, rồi dòng cuối */ cau: string; /** chỗ nghỉ của khe giữa từ khoá và dòng cuối */ tam: Diem; /** phóng cả chồng */ tiLe?: number; /** khung vào từng dòng, tính từ bd */ moc?: number[]; bd: number; kt?: number };
/** Cỡ của chồng chữ theo máy lùi: đo từ LAND 821, 738, 674, 631, 530 px ở khung 18, 24, 30, 35, 56. */
export const coMayLui = (k: number) => 1 + 1.8 * Math.exp(-Math.max(0, k) / 24.6);
export const MayLui: React.FC<MayLuiProps> = ({ cau, tam, tiLe = 1, moc, bd, kt }) => {
  const f = useCurrentFrame(); const { fps, width } = useVideoConfig(); const k = useK(bd);
  const dong = tachCau(cau); const n = dong.length; const giua = n - 2;
  const goc = cau.split("|").map((s) => s.trim());
  const vao = moc?.map((m) => (m * 30) / fps) ?? dong.map((_, i) => (i < giua ? i * 4 : i === giua ? giua * 4 - 1 : giua * 4 + 13));
  const khung = (v: number) => bd + Math.round((v * fps) / 30);
  const S = coMayLui(k); const R = 1 + 0.433 * Math.exp(-(Math.max(0, k) - 42) / 21);
  const tron = (x: number, y: number, s: number): BonGoc => { const w = 800 * s * tiLe; const h = 150 * s * tiLe; const d = Math.tan((2 * Math.PI) / 180) * w; return [[x - w, y - h - d], [x + w, y - h + d], [x + w, y + h + d], [x - w, y + h - d]]; };
  const hop: HopChu = { x: 0, y: 0, rong: 1600, cao: 300, can: "giua", dung: "giua" };
  const Y0 = -476; const YR = -793; // tâm phóng của hai lớp sâu, tính từ chỗ nghỉ (px, chữ cỡ 1)
  return (
    <>
      {dong.map((_, i) => {
        if (i === n - 1) {
          const y = tam[1] + (YR + 672 * R) * tiLe; const g = kt === undefined ? -1 : ((f - kt) * 30) / fps;
          if (g >= 4) return null;
          const chuCuoi = <ChuMo kieu="camera-pullback-stack-cuoi" cau={goc[i]} hop={hop} dan={tron(tam[0], y, R)} bd={khung(vao[i])} />;
          if (g < 0) return <React.Fragment key={i}>{chuCuoi}</React.Fragment>;
          // vỡ thành năm dải ngang lệch 10-20 px rồi tan trong bốn khung
          const cao = 82 * R * tiLe; const dinh = y - 0.75 * cao;
          return <React.Fragment key={i}>{[-14, 11, -20, 16, -10].map((lech, j) => <div key={j} style={{ position: "absolute", inset: 0, opacity: tra([0.92, 0.7, 0.4, 0.15], g), transform: `translateX(${(lech * (0.7 + 0.35 * g)).toFixed(1)}px)`, clipPath: `polygon(-100px ${dinh + (j ? j * 0.3 * cao : -200)}px,${width + 100}px ${dinh + (j ? j * 0.3 * cao : -200)}px,${width + 100}px ${dinh + (j < 4 ? (j + 1) * 0.3 * cao : 400)}px,-100px ${dinh + (j < 4 ? (j + 1) * 0.3 * cao : 400)}px)` }}>{chuCuoi}</div>)}</React.Fragment>;
        }
        const hang = i === giua ? 329 : 329 - 118 * (giua - i) + (giua - i > 1 ? 12 : 0);
        const x = tam[0] - (i ? tra(TRUOT, k - vao[i]) : 0);
        const het = i === giua ? (kt === undefined ? undefined : kt + Math.round((2 * fps) / 30)) : khung(vao[i + 1] + (i ? 9 : 7));
        return <ChuMo key={i} kieu={i === giua ? "camera-pullback-stack-hoa" : "camera-pullback-stack"} cau={goc[i]} hop={hop} dan={tron(x, tam[1] + (Y0 + hang * S) * tiLe, S * (i || giua < 2 ? 1 : 0.62))} bd={khung(vao[i])} kt={het} />;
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
