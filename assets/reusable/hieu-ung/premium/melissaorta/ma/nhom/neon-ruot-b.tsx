// neon-ruot-b.tsx: bốn kiểu neon và ruột chữ học từ @melissaortarealtor. Số đo gốc: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md.
//   Gọi qua ChuMo: caption-word-glow-fade, black-sheen-serif-lockup
//   Component:     TheGioiNeon (neon-world-pixel-return), ChuAnhTia (image-fill-light-rays)
import React, { useId, useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChuMo, type HopChu, VeLop, xepKhoi } from "../ChuMo";
import type { TrangThai, Vao } from "../dong";
import { co_, loi } from "../do-nghe";
import { type Cum, tuTrong } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import { type BonGoc, gocLuc, maTran } from "../mat";
import { type TenVai, VAI, type Vai, doChu, useFontSan } from "../phong";
import { type HangXep, type Mieng, type Nhom, type Ton, beNgangNhom, chu, doc, doi, gop, ngang } from "../xep";

const themVai = (ten: string, v: Vai) => { (VAI as Record<string, Vai>)[ten] = v; return ten as TenVai; };
const NGHIENG7 = themVai("nrNghieng7", { ho: "MoInterTight", net: 720, nghieng: true, gian: 0.005 });
const SERIF9 = themVai("nrSerif9", { ho: "MoNotoSerif", net: 900, nghieng: true, gian: -0.04 });
const GROT8 = themVai("nrGrot8", { ho: "MoInterTight", net: 800, gian: -0.05 });
const HEP7 = themVai("nrHep7", { ho: "MoOswald", net: 700, gian: -0.012, ep: 0.94 });

const YEN: TrangThai = { x: 0, y: 0, nhoeX: 0, nhoeY: 0, duc: 1, tiLe: 1, xoay: 0, lat: 1, co: 1 };
const kep = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Trị số ở khung lẻ của một bảng; hết bảng giữ số cuối. */
const tra = (b: readonly number[], k: number) => {
  const i = Math.min(b.length - 1, Math.max(0, Math.floor(k)));
  const j = Math.min(b.length - 1, i + 1);
  return b[i] + (b[j] - b[i]) * kep(k - i);
};
const vaoRieng = (tuDo: NonNullable<Vao["tuDo"]>): Vao => ({ D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo });
const coKhoa = (cau: Cum[][]) => cau.some((d) => co_(d, "khoa"));
const laTo = (cau: Cum[][]) => (d: Cum[]) => (coKhoa(cau) ? co_(d, "khoa") : d === cau[cau.length - 1]);
/** Xếp các từ trên một dòng theo khoảng cách của chính font (không theo mực): dấu mũ, dấu sắc thò ra không làm khe từ to nhỏ khác nhau. */
const xepDong = (tu: string[], vai: TenVai, co: number, ve: (t: string, j: number) => Nhom): Nhom => gop(tu.map((t, j) => doi(ve(t, j), j ? doChu(tu.slice(0, j + 1).join(" "), vai, co).rong - doChu(t, vai, co).rong : 0, 0)));
const useK = (bd: number) => { const { fps } = useVideoConfig(); return ((useCurrentFrame() - bd) * 30) / fps; };

// ───────── 1. caption-word-glow-fade (084 «multi generational living») ─────────
const VANG084: Ton = { day: "#FFF42A", sang: "#FFF42A", quang: "rgba(255,88,84,.4)" };
/** Hai lớp trùng khít: lớp cam nhạt lên 0,65 trong 3 khung, lớp vàng có quầng hồng đặc dần trong 16 khung rồi lớp cam rút. */
const LOP_CAM = vaoRieng((k) => ({ duc: tra([0.15, 0.35, 0.55, 0.65], k) * (1 - kep((k - 13) / 3)) }));
const LOP_VANG = vaoRieng((k) => ({ duc: 1 - Math.pow(1 - kep((k + 0.4) / 16), 2.2) }));
const tuSang = (s: string, co: number): Nhom => gop([chu(s, NGHIENG7, co, LOP_CAM, { ton: { mau: "#F3BE62" }, bong: null }), chu(s, NGHIENG7, co, LOP_VANG, { ton: VANG084, bong: null, lop: 1, soTu: 0, theoTruoc: true })]);
const wordGlowFade: KieuMo = {
  nguon: "084 «multi generational living», một dòng, từng từ sáng tại chỗ",
  dung: (cau) => {
    const co = 84;
    const hang = cau.map((d) => xepDong(tuTrong(loi(d)), NGHIENG7, co, (t) => tuSang(t, co)));
    const rong = Math.max(...hang.map(beNgangNhom));
    return doc(hang.map((n): HangXep => ({ n, khe: 0.12 * co, buoc: 1.02 * co, lui: (rong - beNgangNhom(n)) / 2 })));
  },
  nhip: (i) => Math.floor(i / 2) * 4.2, ra: "cat", raLech: () => 0, bong: [0, 0, 0, 0],
};

// ───────── 2. black-sheen-serif-lockup (070 «I'd / build») ─────────
/** Chuyển sắc đo theo bề ngang CHỮ (0-1); ruột của ChuMo trải cả phần đệm 0,35em hai bên nên phải quy đổi. */
const VET_ANH: ReadonlyArray<readonly [string, number]> = [["#6E6E70", 0], ["#5A5A5C", 0.05], ["#434345", 0.09], ["#3C3C3F", 0.2], ["#262628", 0.3], ["#101010", 0.44], ["#5E5E60", 0.5], ["#7A7A7C", 0.56], ["#A6A6A9", 0.63], ["#6A6A6C", 0.655], ["#050505", 0.67], ["#030303", 1]];
const ruotAnh = (s: string, co: number): Ton => {
  const { rong } = doChu(s, SERIF9, co);
  return { ruot: `linear-gradient(97deg,${VET_ANH.map(([m, p]) => `${m} ${(((0.35 * co + p * rong) / (rong + 0.7 * co)) * 100).toFixed(2)}%`).join(",")})` };
};
const TO_Y = [290, 259, 220, 198, 161, 139, 102, 52, 30, 11, 6, 0];
const TO_CO = [0.68, 0.69, 0.7, 0.724, 0.748, 0.785, 0.822, 0.896, 0.957, 0.98, 0.99, 1.002, 1];
const BAT_TO = vaoRieng((k) => ({ y: tra(TO_Y, k), co: tra(TO_CO, k), duc: kep(0.85 + 0.03 * k), nhoeY: tra([4, 4, 3, 3, 3, 4, 9, 11, 6, 2, 0], k) }));
const TROI_NHO = vaoRieng((k) => ({ y: tra([65, 44, 27, 15, 7, 2, 0], k), duc: kep(0.6 + 0.08 * k), nhoeY: tra([5, 4, 3, 1.5, 0], k) }));
const blackSheen: KieuMo = {
  nguon: "070 «I'd / build»; dòng nhỏ ngồi trong thung lũng giữa hai thân chữ cao",
  dung: (cau) => {
    const to = laTo(cau); const co = 290;
    return doc(cau.map((d, i): HangXep => {
      const s = loi(d);
      if (!to(d)) return { n: chu(s, SERIF9, 0.49 * co, TROI_NHO, { ton: { mau: "#050607" }, bong: null, lop: 5 }), khe: 10 };
      const n = chu(s, SERIF9, co, BAT_TO, { ton: ruotAnh(s, co), bong: null, lop: 1 });
      const truoc = i > 0 ? beNgangNhom(chu(loi(cau[i - 1]), SERIF9, 0.49 * co, TROI_NHO)) : 0;
      const du = beNgangNhom(n) - truoc;
      // thử mọi chỗ từ giữa ra hai mép, chỗ nào dòng nhỏ chìm sâu nhất thì lấy
      const cho = du > 0 && i > 0 ? Array.from({ length: 19 }, (_, j) => -du * (0.4 + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 0.05)).filter((x) => x <= 0 && x >= -du) : undefined;
      return { n, khe: 10, buoc: 0.4 * co, lui: cho ? cho[0] : 0, nguong: cho ? 0 : undefined, cacLui: cho };
    }));
  },
  nhip: (i) => i, ra: (g) => (g >= 4.5 ? null : { y: tra([0, 14, 40, 74, 110], g), duc: tra([1, 0.95, 0.72, 0.35, 0.08], g), nhoeY: tra([0, 5, 12, 22, 30], g), co: tra([1, 0.985, 0.95, 0.91, 0.88], g) }),
  raLech: () => 0, bong: [0, 0, 0, 0],
};

// ───────── 3. image-fill-light-rays (075 «This / Christmas») ─────────
const TRUOT = [411, 344, 300, 256, 213, 169, 138, 114, 90, 73, 58, 46, 34, 27, 17, 12, 5, 0];
const TRUOT_VAO = vaoRieng((k) => ({ x: -tra(TRUOT, k), duc: tra([0.22, 0.42, 0.62, 0.8, 0.92, 1], k), nhoeX: tra([22, 19, 15, 13, 11.5, 10, 8.5, 7, 6, 5, 4, 3, 2.2, 1.4, 0.7, 0], k), co: 0.92 + 0.08 * (1 - tra(TRUOT, k) / 411) }));
const imageFill: KieuMo = {
  nguon: "075 «This / Christmas»; ruột từ khoá lấy từ biến CSS --mel-ruot do ChuAnhTia đặt",
  dung: (cau) => {
    const to = laTo(cau);
    return doc(cau.map((d, i): HangXep => {
      const s = loi(d);
      if (to(d)) return { n: chu(s, "popDam", 190, TRUOT_VAO, { ton: { ruot: "var(--mel-ruot)" }, phat: true, lop: 9, bong: null }), khe: 5, de: 26, buoc: 0.62 * 190, lui: i ? -160 : 0, nguong: 0.7 * 190, cacLui: [-160, -130, -190, -100, -220] };
      return { n: chu(s, "popDam", 160, TRUOT_VAO, { ton: { mau: "#FADADF" }, lop: 2, bong: [2, 4, 8, 0.16] }), khe: 5, de: 10, buoc: 0.62 * 160 };
    }));
  },
  nhip: () => 0, ra: (g) => (g >= 4 ? null : { duc: tra([1, 0.62, 0.38, 0.16, 0], g) }), raLech: () => 0, bong: [2, 4, 8, 0.16],
};

/** Câu nối ngay sau (075 «To / help local / families»): trượt từ trái vào cùng kiểu, trắng xen đen. */
const imageFillSau: KieuMo = {
  nguon: "075 «To / help local / families»",
  dung: (cau) => doc(cau.map((d, i): HangXep => ({
    n: ngang(d.map((c) => (c.loai === "khoa" ? chu(c.s.trim(), "popDam", 205, TRUOT_VAO, { ton: { mau: "#0A0F12" }, lop: 1, bong: null }) : chu(c.s.trim(), "popDam", d.length > 1 ? 122 : i ? 176 : 150, TRUOT_VAO, { lop: 4 }))), 20),
    khe: 5, de: 14, buoc: 100, lui: [70, 0, 34][i % 3],
  }))),
  nhip: () => 0, ra: "cat", raLech: () => 0, bong: [2, 4, 8, 0.22],
};

// ───────── 4. neon-world-pixel-return: phụ đề hai dòng (105 «I'm not going / To tell you») ─────────
const TU_TREN = vaoRieng((k) => ({ y: -tra([33, 21, 13, 7.5, 3.5, 1.2, 0], k), duc: tra([0.2, 0.42, 0.62, 0.78, 0.9, 0.97, 1], k) }));
export const VANG_PHU_DE = "#F7FB2C";
const phuDeNeon: KieuMo = {
  nguon: "105 phụ đề «I'm not going / To tell you»",
  dung: (cau) => {
    const to = laTo(cau); const co = 142;
    return doc(cau.map((d): HangXep => {
      if (!to(d)) return { n: ngang(d.flatMap((c) => tuTrong(c.s).map((t) => (c.loai === "mem" ? chu(t, "castoro", 104, TU_TREN, { lop: 1 }) : chu(t, "grotVua", 79, TU_TREN, { lop: 1 })))), 17), khe: 5, lui: 80 };
      return { n: xepDong(tuTrong(loi(d)), GROT8, co, (t, j) => chu(t, GROT8, co, TU_TREN, { lop: 5, ton: d.flatMap((c) => tuTrong(c.s).map(() => c.loai))[j] === "khoa" ? { mau: VANG_PHU_DE } : "trang" })), khe: 4, de: 17, cat: 6, buoc: 0.6 * co, lui: 0 };
    }));
  },
  nhip: (i) => i * 3.2, ra: "cat", raLech: () => 0, bong: [0, 5, 7, 0.45],
};

export const KIEU: Record<string, KieuMo> = {
  "neon-world-pixel-return": phuDeNeon,
  "caption-word-glow-fade": wordGlowFade,
  "black-sheen-serif-lockup": blackSheen,
  "image-fill-light-rays": imageFill,
  "image-fill-light-rays-sau": imageFillSau,
};
themKieu(KIEU);

// ───────── ChuAnhTia: ruột chữ là ảnh chủ đề, tia cùng màu toả lên trời ─────────
/** Ruột mặc định: nền đỏ sáng ở giữa, tối dần hai bên, rắc sao và gân lá vẽ tay (hình trung tính, không lấy ảnh của ai). */
const saoNam = (x: number, y: number, r: number, m: string) => `<path fill='${m}' d='M${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI * i) / 5 - Math.PI / 2; const q = i % 2 ? r * 0.42 : r; return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join("L")}Z'/>`;
const RUOT_MAC_DINH = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1000 300' preserveAspectRatio='none'><defs><linearGradient id='g'><stop offset='0' stop-color='#A01C30'/><stop offset='.22' stop-color='#D62943'/><stop offset='.42' stop-color='#9E1B33'/><stop offset='.55' stop-color='#EE1740'/><stop offset='.68' stop-color='#8E2036'/><stop offset='.85' stop-color='#5D2532'/><stop offset='1' stop-color='#43242B'/></linearGradient><filter id='n'><feGaussianBlur stdDeviation='9'/></filter></defs><rect width='1000' height='300' fill='url(#g)'/><g filter='url(#n)' opacity='.55'><circle cx='260' cy='200' r='42' fill='#FF4A3C'/><circle cx='560' cy='110' r='50' fill='#FF2B55'/><circle cx='760' cy='215' r='26' fill='#FF3A4E'/><circle cx='90' cy='90' r='40' fill='#6E1022'/></g><g stroke='#FF6A5A' stroke-width='3' opacity='.5' fill='none'><path d='M225 250q30-60 80-90M245 215l-6-30M262 195l28 4M282 175l-2-26'/><path d='M880 120q-30 40-80 60M860 140l4 28M838 158l-24-8'/></g>${saoNam(770, 205, 24, "#FF4058")}${saoNam(905, 130, 15, "#C2334A")}${saoNam(150, 215, 16, "#F0455A")}</svg>`)}")`;

const TI = 0.5; const LUOT = 7;
type TiaProps = { m: Mieng; x: number; y: number; k: number; het?: number; mau: string };
/** Chùm tia: vài dải cắt dọc của từ khoá, phóng toả từ tâm nằm dưới chân chữ 250 px. Trộn thường: ở gốc tia làm kênh xanh của trời tụt xuống (168 còn 120) nên không phải screen. */
const TiaToa: React.FC<TiaProps> = ({ m, x, y, k, het, mau }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { width, height } = useVideoConfig();
  const tat = het === undefined ? 1 : kep(1 - (k - het) / 4);
  const manh = kep(k / 9) * tat;
  const lech = -tra(TRUOT, k);
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c || manh <= 0) return;
    const w = Math.round(width * TI); const h = Math.round(height * TI);
    const tam2 = () => { const t = document.createElement("canvas"); t.width = w; t.height = h; return t; };
    const v: Vai = VAI[m.vai];
    const rong = doChu(m.s, m.vai, m.co).rong;
    const goc = tam2(); const g = goc.getContext("2d")!;
    g.setTransform(TI, 0, 0, TI, 0, 0);
    g.font = `${v.nghieng ? "italic " : ""}${v.net} ${m.co}px ${v.ho}`; g.letterSpacing = `${v.gian * m.co}px`;
    g.fillStyle = mau; g.fillText(m.s, x + lech, y);
    // chỉ giữ 5 dải: giữa mạnh nhất, ra mép yếu dần; dải trôi nhẹ khi chữ trượt
    g.globalCompositeOperation = "destination-in";
    const mat = g.createLinearGradient(x + lech, 0, x + lech + rong, 0);
    const troi = 0.05 * (tra(TRUOT, k) / 411);
    const dai: Array<[number, number, number]> = [[0.05, 0.045, 0.9], [0.26, 0.03, 0.6], [0.555, 0.04, 1], [0.71, 0.024, 0.55], [0.93, 0.045, 0.9]];
    mat.addColorStop(0, "rgba(0,0,0,.08)");
    for (const [p, r, d] of dai) for (const [q, a] of [[p - r, 0.06], [p - r * 0.55, d], [p + r * 0.55, d], [p + r, 0.06]] as const) mat.addColorStop(kep(q + troi), `rgba(0,0,0,${a})`);
    g.fillStyle = mat; g.fillRect(0, 0, width, height);
    const tam: [number, number] = [(x + lech + rong * 0.55) * TI, (y + 250) * TI];
    let cu = goc;
    for (let i = 0; i < LUOT; i++) {
      const s = Math.pow(2.5, 2 ** i / 2 ** LUOT); const giam = Math.pow(0.16, 2 ** i / 2 ** LUOT);
      const moi = tam2(); const n = moi.getContext("2d")!;
      n.globalAlpha = 1 / (1 + giam); n.drawImage(cu, 0, 0);
      n.globalCompositeOperation = "lighter"; n.globalAlpha = giam / (1 + giam);
      n.setTransform(s, 0, 0, s, tam[0] * (1 - s), tam[1] * (1 - s)); n.drawImage(cu, 0, 0);
      cu = moi;
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = "none"; c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, w, h);
    // viền xanh ngọc nhạt ôm ngoài tia, rồi quầng hồng loang, rồi chính tia
    const xanh = tam2(); const z = xanh.getContext("2d")!; z.drawImage(cu, 0, 0); z.globalCompositeOperation = "source-in"; z.fillStyle = "#8FE6E4"; z.fillRect(0, 0, w, h);
    const ve = (anh: HTMLCanvasElement, nhoe: number, a: number) => { c.filter = `blur(${nhoe * TI}px)`; c.globalAlpha = a * manh; c.drawImage(anh, 0, 0); };
    ve(xanh, 24, 0.7); ve(cu, 80, 1); ve(cu, 7, 0.72);
    c.filter = "none";
  });
  if (manh <= 0) return null;
  return <canvas ref={ref} width={Math.round(width * TI)} height={Math.round(height * TI)} style={{ position: "absolute", left: 0, top: 0, width, height }} />;
};

export type ChuAnhTiaProps = {
  /** dòng *từ khoá* mang ruột ảnh và toả tia */ cau: string; hop: HopChu; bd: number; kt?: number;
  /** đường dẫn ảnh chủ đề (staticFile) hoặc nền CSS; bỏ trống = hoạ tiết đỏ vẽ sẵn */ anh?: string;
  /** màu tia, nên lấy màu rực nhất trong ảnh */ mauTia?: string;
};
/** image-fill-light-rays. Đặt trên trời, SAU người. Từ khoá nên chiếm gần trọn bề ngang. */
export const ChuAnhTia: React.FC<ChuAnhTiaProps> = ({ cau, hop, bd, kt, anh, mauTia = "#FF1F55" }) => {
  const { fps } = useVideoConfig();
  const k = useK(bd);
  const san = useFontSan();
  const { rong, cao } = hop;
  const khoi = useMemo(() => (san ? xepKhoi("image-fill-light-rays", cau, rong, cao, { nen: "sang", luiDuoi: 0 }).khoi : null), [san, cau, rong, cao]);
  if (!khoi || k < 0) return null;
  const gx = hop.x + (hop.can === "giua" ? (rong - khoi.rong) / 2 : hop.can === "phai" ? rong - khoi.rong : 0);
  const gy = hop.y + (hop.dung === "duoi" ? cao - khoi.cao : hop.dung === "giua" ? (cao - khoi.cao) / 2 : 0);
  const ruot = anh === undefined ? RUOT_MAC_DINH : /^(url|linear|radial|conic)/.test(anh) ? anh : `url("${anh}")`;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, ["--mel-ruot" as string]: ruot }}>
      {khoi.mieng.map((m, i) => (m.phat ? <TiaToa key={i} m={m} x={gx + m.x} y={gy + m.y} k={k} het={kt === undefined ? undefined : ((kt - bd) * 30) / fps} mau={mauTia} /> : null))}
      <ChuMo kieu="image-fill-light-rays" cau={cau} hop={hop} bd={bd} kt={kt} />
    </div>
  );
};

// ───────── TheGioiNeon: cảnh thật thành nét neon, chữ khổng lồ sau người, ô vuông trả cảnh thật ─────────
const O = 25; // cạnh ô vuông, px
const bam = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Đường viền vùng neon còn lại khi ô vuông đã ăn tới tiến độ p (0-1) từ dưới lên; mép lởm chởm theo ô và cụm ô. */
export const vungConLai = (rong: number, cao: number, p: number): string => {
  const cot = Math.ceil(rong / O); const hang = Math.ceil(cao / O); const bien = 0.075;
  const q = -bien + p * (1 + 2 * bien);
  const manh: string[] = [];
  for (let c = 0; c < cot; c++) {
    let dau = -1;
    for (let h = 0; h <= hang; h++) {
      const thap = 1 - (h + 0.5) / hang;
      const nhieu = (bam(c >> 1, h >> 1) - 0.5) * 1.1 + (bam(c + 90, h + 40) - 0.5) * 0.5 + (bam((c >> 2) + 7, 3) - 0.5) * 0.9;
      const con = h < hang && thap + nhieu * bien > q;
      if (con && dau < 0) dau = h;
      if (!con && dau >= 0) { manh.push(`M${c * O} ${dau * O}h${O}V${h * O}h${-O}Z`); dau = -1; }
    }
  }
  return manh.join("");
};
/** Vương miện trung tính năm chóp, vẽ trong khung 100 x 66. */
const VuongMien: React.FC<{ mau: string }> = ({ mau }) => (
  <g fill={mau}><path d="M10 64L3 22L20 40L26 14L40 37L50 6L60 37L74 14L80 40L97 22L90 64Q50 72 10 64Z" />{[[3, 20], [26, 12], [50, 4], [74, 12], [97, 20]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={3.6} />)}</g>
);

export type TheGioiNeonProps = { /** các đoạn khung [từ, đến) nháy về cảnh thật, tính từ bd */ that?: ReadonlyArray<readonly [number, number]>;
  /** lớp nền thật (Img, Video), tràn khung */ nen: React.ReactNode;
  /** lớp người đã tách, cùng khung với nền; component tự đặt, đừng vẽ lại ở ngoài */ nguoi?: React.ReactNode;
  /** một từ khổng lồ sau người, tự viết hoa */ chu: string;
  /** hộp của từ khổng lồ lúc mới hiện; máy lùi thì chữ co còn 0,77 */ hopChu: HopChu;
  /** bốn góc mặt tường (một bộ hoặc mỗi khung một bộ); bỏ trống thì dựng nghiêng nhẹ từ hopChu */ dan?: BonGoc | readonly BonGoc[];
  /** vương miện đội lên ký tự thứ mấy (nên không dấu); bỏ trống = không vẽ */ mien?: number;
  /** phụ đề: thường · _serif nghiêng_ · dòng dưới *từ vàng* */ phuDe?: { cau: string; hop: HopChu; /** khung vào, tính từ bd */ tre?: number };
  /** thay phụ đề trong một khung rồi gạch đỏ ngang *từ vàng* */ doi?: { cau: string; /** khung đổi, tính từ bd */ luc: number; gach?: boolean };
  mau?: string; bd: number; kt: number;
  /** khung ô vuông bắt đầu ăn từ đáy, tính từ bd */ tra?: number;
};
const DAI_TRA = 36; // khung để ô vuông đi hết màn
/** neon-world-pixel-return. Một lần mỗi video; nền có nhiều đường thẳng (cửa, gạch, cây) thì nét neon mới đẹp. */
export const TheGioiNeon: React.FC<TheGioiNeonProps> = ({ nen, nguoi, chu: chuTo, hopChu, dan, mien, phuDe, doi, mau = "#FDFF2E", bd, kt, tra: luc = 32, that = [] }) => {
  const id = "tn" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const { width, height, fps } = useVideoConfig();
  const khung = useCurrentFrame();
  const k = useK(bd);
  const san = useFontSan();
  const s = chuTo.normalize("NFC").toLocaleUpperCase("vi");
  const do_ = useMemo(() => {
    if (!san) return null;
    const d = doChu(s, HEP7, 100).cot;
    const tren = Math.max(...d.tren); const duoi = Math.max(0, ...d.duoi);
    const co = 100 * Math.min(hopChu.rong / d.tren.length, hopChu.cao / (tren + duoi));
    return { co, d: doChu(s, HEP7, co).cot };
  }, [san, s, hopChu.rong, hopChu.cao]);
  if (!do_) return <>{nen}{nguoi}</>;
  const p = kep((k - luc) / DAI_TRA);
  const conNeon = k >= 0 && p < 1 && !that.some(([a, b]) => k >= a && k < b);
  const { co, d } = do_;
  const cao = Math.max(...d.tren) + Math.max(0, ...d.duoi); const rong = d.tren.length;
  // máy lùi: 1,17 giây đầu chữ co còn 0,77 và trôi phải; đầu phải cao hơn đầu trái 1,13 lần
  const u = kep(k / 35); const lui = 1 - 0.23 * u; const dx = 150 * u;
  const lech = hopChu.can === "giua" ? (hopChu.rong - rong) / 2 : hopChu.can === "phai" ? hopChu.rong - rong : 0;
  const [cx, cy] = [hopChu.x + lech, hopChu.y + cao * 0.42];
  const nghieng = 0.02 + 0.11 * u;
  const goc = (x: number, y: number): [number, number] => { const t = x / rong; const g = 1 + nghieng * t; return [cx + dx + x * lui, cy + (y - cao * 0.42) * lui * g + 0.012 * x * lui]; };
  const bon: BonGoc = dan ? gocLuc(dan, khung - bd) : [goc(0, 0), goc(rong, 0), goc(rong, cao), goc(0, cao)];
  const len = Math.max(...d.tren);
  const chuM: Mieng = { s, vai: HEP7, co, ton: { mau }, x: 0, y: 0, hang: 0, soTu: 1, vao: vaoRieng(() => ({})), vien: 0.018 * co };
  const kyTu = [...s]; const iMien = mien === undefined ? -1 : Math.min(kyTu.length - 1, Math.max(0, mien));
  const xMien = iMien < 0 ? 0 : doChu(kyTu.slice(0, iMien + 1).join(""), HEP7, co).rong - doChu(kyTu[iMien], HEP7, co).rong / 2;
  const caoHoa = Math.max(...doChu("H", HEP7, co).cot.tren);
  const veTo = (
    <>
      <VeLop m={chuM} s={YEN} bong={null} lop="ca" x={-d.x0} y={len} cuonY={0} duc={1} tam={[0, 0]} mat={maTran(rong, cao, bon)} />
      {iMien < 0 ? null : <div style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, transformOrigin: "0 0", transform: maTran(rong, cao, bon) }}><svg viewBox="0 0 100 72" style={{ position: "absolute", overflow: "visible", width: 0.86 * caoHoa, height: 0.62 * caoHoa, left: xMien - d.x0 - 0.47 * caoHoa, top: len - 1.44 * caoHoa, transform: "rotate(-7deg)" }}><VuongMien mau={mau} /></svg></div>}
    </>
  );
  const cat = p > 0 ? `path("${vungConLai(width, height, p)}")` : undefined;
  const day: React.CSSProperties = { position: "absolute", left: 0, top: 0, width, height };
  return (
    <>
      {nen}
      {conNeon ? (
        <div style={{ ...day, clipPath: cat, overflow: "hidden", background: "#0B0C01" }}>
          <svg width="0" height="0" style={{ position: "absolute" }}>
            <filter id={`${id}n`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
              {/* tách biên: hiệu của hai bản dời chéo nhau, nâng tương phản rồi nhuộm một màu */}
              <feColorMatrix type="saturate" values="0" /><feGaussianBlur stdDeviation="1.5" result="x" />
              <feOffset in="x" dx="2.4" dy="2.4" result="a1" /><feOffset in="x" dx="-2.4" dy="-2.4" result="a2" /><feBlend in="a1" in2="a2" mode="difference" result="a" />
              <feOffset in="x" dx="2.4" dy="-2.4" result="b1" /><feOffset in="x" dx="-2.4" dy="2.4" result="b2" /><feBlend in="b1" in2="b2" mode="difference" result="b" />
              <feBlend in="a" in2="b" mode="lighten" />
              <feColorMatrix type="matrix" values="4.6 0 0 0 -0.16  0 4.8 0 0 -0.16  0 0 0.9 0 -0.12  0 0 0 0 1" result="vien" />
              <feGaussianBlur stdDeviation="10" result="q" /><feBlend in="vien" in2="q" mode="screen" />
            </filter>
            <filter id={`${id}q`} x="-60%" y="-80%" width="220%" height="260%" colorInterpolationFilters="sRGB">
              {/* ba tầng quầng: xa rất rộng và mạnh, sát mép yếu, để mép chữ vẫn tách khỏi quầng như gốc (V 0,60 · 0,53 · 0,46 ở 8, 30, 60 px) */}
              <feGaussianBlur in="SourceGraphic" stdDeviation="135" /><feComponentTransfer result="a"><feFuncA type="linear" slope="1.85" /></feComponentTransfer>
              <feGaussianBlur in="SourceGraphic" stdDeviation="58" /><feComponentTransfer result="b"><feFuncA type="linear" slope="0.78" /></feComponentTransfer>
              <feGaussianBlur in="SourceGraphic" stdDeviation="13" /><feComponentTransfer result="c"><feFuncA type="linear" slope="0.24" /></feComponentTransfer>
              <feMerge><feMergeNode in="a" /><feMergeNode in="b" /><feMergeNode in="c" /></feMerge>
              <feColorMatrix type="matrix" values="0.92 0 0 0 0  0 0.98 0 0 0  0 0 0.08 0 0  0 0 0 1 0" />
            </filter>
          </svg>
          <div style={{ ...day, filter: `url(#${id}n)`, transform: "scale(1.014)" /* đẩy đường viền giả ở mép khung ra ngoài */ }}>{nen}</div>
          <div style={{ ...day, background: "repeating-linear-gradient(0deg,rgba(220,235,20,.13) 0 1px,transparent 1px 15px),repeating-linear-gradient(90deg,rgba(220,235,20,.13) 0 1px,transparent 1px 15px)", maskImage: "radial-gradient(closest-side at 30% 45%,#000,transparent),radial-gradient(closest-side at 78% 30%,#000,transparent)" }} />
          <div style={{ ...day, background: "linear-gradient(180deg,rgba(40,44,0,.5),rgba(80,88,0,.34) 55%,rgba(30,32,0,.5))", mixBlendMode: "screen" }} />
          <div style={{ ...day, filter: `url(#${id}q)`, mixBlendMode: "screen", opacity: 0.62 + 0.38 * kep(k / 3) }}>{veTo}</div>
          {veTo}
          {nguoi ? <div style={{ ...day, filter: `drop-shadow(0 0 2px #FFFFA0) drop-shadow(0 0 3px ${mau}) drop-shadow(0 0 14px ${mau})` }}>{nguoi}</div> : null}
        </div>
      ) : null}
      {nguoi}
      {phuDe && k >= 0 ? <PhuDeNeon phuDe={phuDe} doi={doi} bd={bd} kt={kt} fps={fps} /> : null}
    </>
  );
};

/** Hai phiên bản phụ đề phải cùng cỡ thì dòng trên mới đứng yên lúc đổi: lấy hệ số phóng nhỏ hơn cho cả hai. */
const PhuDeNeon: React.FC<{ phuDe: NonNullable<TheGioiNeonProps["phuDe"]>; doi: TheGioiNeonProps["doi"]; bd: number; kt: number; fps: number }> = ({ phuDe, doi, bd, kt, fps }) => {
  const khung = useCurrentFrame();
  const san = useFontSan();
  const { hop } = phuDe;
  const cauDoi = doi?.cau;
  const xep = useMemo(() => {
    if (!san) return null;
    const ds = [phuDe.cau, ...(cauDoi ? [cauDoi] : [])].map((c) => xepKhoi("neon-world-pixel-return", c, hop.rong, hop.cao, { nen: "toi", luiDuoi: 0 }).khoi);
    const kk = Math.min(...ds.map((d) => d.k));
    return ds.map((d) => ({ khoi: d, r: d.rong * (kk / d.k), c: d.cao * (kk / d.k), t: kk / d.k }));
  }, [san, phuDe.cau, cauDoi, hop.rong, hop.cao]);
  if (!xep || khung >= kt) return null;
  const doiLuc = doi ? bd + (doi.luc * fps) / 30 : Infinity;
  const i = khung >= doiLuc ? 1 : 0;
  const { r, c, khoi, t } = xep[i];
  const rongNhat = Math.max(...xep.map((x) => x.r));
  const gx = hop.x + (hop.can === "giua" ? (hop.rong - rongNhat) / 2 : hop.can === "phai" ? hop.rong - rongNhat : 0);
  // chân dòng đầu của hai bản trùng nhau
  const gy = hop.y + (Math.max(...xep.map((x) => x.khoi.mieng[0].y * x.t)) - khoi.mieng[0].y * t);
  const vao = i ? bd - 200 : bd + ((phuDe.tre ?? 9) * fps) / 30;
  const vang = khoi.mieng.filter((m) => typeof m.ton === "object" && "mau" in m.ton && m.ton.mau === VANG_PHU_DE);
  const g = i && doi?.gach !== false ? kep((((khung - doiLuc) * 30) / fps - 1.5) / 7) : 0;
  const ve = () => {
    const [a, b] = [vang[0], vang[vang.length - 1]];
    const x0 = gx + a.x * t - 26 * t; const x1 = gx + (b.x + doChu(b.s, b.vai, b.co).rong) * t + 30 * t;
    const y0 = gy + (a.y - 0.13 * a.co) * t; const doc_ = Math.tan((5.5 * Math.PI) / 180);
    const x = x0 + (x1 - x0) * g;
    return <svg width="1" height="1" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: "drop-shadow(0 4px 5px rgba(0,0,0,.4))" }}><line x1={x0} y1={y0} x2={x} y2={y0 - (x - x0) * doc_} stroke="#E60000" strokeWidth={17 * t * Math.min(1.1, khoi.k)} /></svg>;
  };
  return <><ChuMo kieu="neon-world-pixel-return" cau={i ? (cauDoi as string) : phuDe.cau} hop={{ x: gx, y: gy, rong: r + 0.01, cao: c + 0.01 }} bd={vao} kt={kt} />{g > 0 && vang.length ? ve() : null}</>;
};
