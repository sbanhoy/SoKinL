// kien-truc-a.tsx: bốn kiểu chữ dán vào kiến trúc học từ @melissaortarealtor. Số đo gốc: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md.
//   Gọi qua ChuMo với `dan` = bốn góc mặt phẳng: wall-tracked-number-noun (tường), floor-glossy-pyramid (sàn)
//   Component: VachTruot (island-face-slide), BienKhoi (giant-3d-landmark)
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChuMo, type HopChu } from "../ChuMo";
import { type Vao, bangBezier } from "../dong";
import { co_, loi, tachKyTu } from "../do-nghe";
import { type Cum, tuTrong } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import { type BonGoc, type Diem, gocLuc, maTran } from "../mat";
import { type TenVai, VAI, type Vai, doChu, useFontSan } from "../phong";
import { type HangXep, type Nhom, type Ton, beNgangNhom, chu, doc, doi, gop, hop as hopNhom, ngang } from "../xep";

const themVai = (ten: string, v: Vai) => { (VAI as Record<string, Vai>)[ten] = v; return ten as TenVai; };
const NGHIENG7 = themVai("kaNghieng7", { ho: "MoInterTight", net: 760, nghieng: true, gian: -0.05 });
const GROT8 = themVai("kaGrot8", { ho: "MoInterTight", net: 820, gian: -0.045 });
const SERIF6 = themVai("kaSerif6", { ho: "MoNotoSerif", net: 680, nghieng: true, gian: -0.02 });

const kep = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tra = (b: readonly number[], k: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(k))); const j = Math.min(b.length - 1, i + 1); return b[i] + (b[j] - b[i]) * kep(k - i); };
const vaoRieng = (tuDo: NonNullable<Vao["tuDo"]>): Vao => ({ D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo });
const useK = (bd: number) => { const { fps } = useVideoConfig(); return ((useCurrentFrame() - bd) * 30) / fps; };
const boGach = (s: string) => s.replace(/_/g, "").trim();

/** Máy tiến giả lập khi chưa bám được máy quay thật: bốn góc phóng quanh `tam`, `tiLe(k)` theo khung. Dùng cho `dan`. */
export const mayTien = (goc: BonGoc, tam: Diem, tiLe: (k: number) => number, soKhung: number, doi_: (k: number) => Diem = () => [0, 0]): BonGoc[] =>
  Array.from({ length: soKhung }, (_, k) => { const t = tiLe(k); const [dx, dy] = doi_(k); return goc.map(([x, y]) => [tam[0] + (x - tam[0]) * t + dx, tam[1] + (y - tam[1]) * t + dy] as const) as unknown as BonGoc; });

// ───────── 1. wall-tracked-number-noun (028 «3 / bathrooms»; 057, 047 «3 beds» khi danh từ là giọng mềm) ─────────
// đứng yên ở 0,95: vân tường và vệt nắng hắt nhẹ qua chữ, nhìn như dán lên mặt tường
const SO_HIEN = vaoRieng((k) => ({ duc: 0.95 * tra([0.1, 0.4, 0.7, 0.9, 1], k), nhoeX: tra([4, 2, 1, 0], k) }));
const TU_HIEN = vaoRieng((k) => ({ duc: 0.95 * tra([0.05, 0.22, 0.4, 0.7, 0.88, 1], k) }));
const TAY_HIEN = vaoRieng((k) => ({ duc: tra([0.05, 0.25, 0.5, 0.6, 0.7, 0.85, 1], k), nhoeX: tra([22, 18, 14, 9, 4, 1.8, 0], k) }));
/** 028 đo lại 02/01/2027, chữ cỡ 200, chân dòng chữ ở y = 0. Số và chữ nằm trên cùng một mặt tường; số rõ trước, chữ sau 2 khung, cả khối tắt cùng lúc trong 9 khung. */
export const TREN_TUONG = { x: 393, y: -174.3, co: 383.5 } as const;
const SO_TUONG = vaoRieng((k) => ({ duc: tra([0.16, 0.31, 0.47, 0.68, 0.95, 1], k) }));
const CHU_TUONG = vaoRieng((k) => ({ duc: tra([0.05, 0.15, 0.33, 0.63, 0.95, 1], k) }));
const RA_TUONG = [1, 0.85, 0.74, 0.62, 0.52, 0.42, 0.33, 0.22, 0.12, 0.04];
/** rộng của «bathrooms» cỡ 200: số đứng theo tỉ lệ này khi từ dài ngắn khác đi */
const RONG_028 = 964;
const SO_VANG: Ton = { ruot: "linear-gradient(180deg,var(--so-tren,#FCC60D) 36%,var(--so-duoi,#FDB70A) 64%)" };
/** Dòng chữ (một hay nhiều dòng) dưới, số to trên; dấu Việt của dòng chữ cao hơn nét cao thì số tự nhích lên. */
export const soTrenTuong = (so: string, tu: string[], dat: { x: number; y: number; co: number } = TREN_TUONG): Nhom => {
  const dong = tu.map((s) => chu(s, "tuongDam", 200, CHU_TUONG, { lop: 4 }));
  const duoi = dong.length > 1 ? doc(dong.map((n, i): HangXep => ({ n, khe: i ? 44 : 0, deNang: 0 }))) : gop(dong);
  const o = hopNhom(duoi); const n = chu(so, "tuongDam", dat.co, SO_TUONG, { ton: SO_VANG, lop: 5 }); const s = hopNhom(n);
  const rong = o.phai - o.trai; const nuaSo = (s.phai - s.trai) / 2;
  const tam = dat.x + (rong >= RONG_028 * 0.94 && rong <= RONG_028 * 1.06 ? 0 : ((rong - RONG_028) * (dat.x + s.trai + nuaSo)) / RONG_028);
  const x = Math.min(Math.max(tam, o.trai - s.trai), Math.max(o.trai - s.trai, o.phai - s.phai));
  const y = Math.min(dat.y, dat === TREN_TUONG ? o.dinh - 12 - s.day : dat.y);
  return gop([doi(n, x, y), { ...duoi, mieng: duoi.mieng.map((m) => ({ ...m, hang: m.hang + 1 })) }]);
};
const wallNumber: KieuMo = {
  nguon: "028 «3 / bathrooms» số vàng trên từ; 057 và 047 số cạnh chữ viết tay",
  dung: (cau, o) => {
    const coSo = cau.some((d) => co_(d, "khoa"));
    const laSo = (c: Cum, i: number) => (coSo ? c.loai === "khoa" : i === 0 && /^[\d.,]+$/.test(c.s));
    if (cau.length > 1 && cau[0].length === 1 && laSo(cau[0][0], 0) && cau.slice(1).every((d, i) => d.every((c) => c.loai !== "mem" && !laSo(c, i + 1)))) return soTrenTuong(boGach(loi(cau[0])), cau.slice(1).map((d) => boGach(loi(d))));
    const hang = cau.map((d, i): Nhom => ngang(d.map((c) => (laSo(c, i) ? chu(c.s, d.length > 1 ? GROT8 : NGHIENG7, d.length > 1 ? 250 : 350, SO_HIEN, { ton: d.length > 1 ? (o.nen === "sang" ? "den" : "trang") : { ruot: "linear-gradient(180deg,#FAC814 34%,#F8AE10 66%)" }, bong: d.length > 1 ? null : [2, 3, 2.5, 0.32], lop: 5 })
      : c.loai === "mem" ? chu(c.s, "greatVibes", 330, TAY_HIEN, { ton: o.nen === "sang" ? { mau: "#0C120E" } : "trang", bong: null, vien: 1.5 }) : chu(c.s, NGHIENG7, 230, TU_HIEN))), 22));
    const rong = Math.max(...hang.map(beNgangNhom));
    // số đứng trên khoảng 0,6 bề ngang của từ, đáy chạm đỉnh nét cao
    return doc(hang.map((n, i): HangXep => { const so = laSo(cau[i][0], i) && cau[i].length === 1; const w = beNgangNhom(n); return { n, khe: i ? 30 : 8, de: i ? undefined : 6, lui: so ? kep(0.66 * rong - w / 2, 0, Math.max(0, rong - w)) : 0 }; }));
  },
  nhipGoc: true, nhip: (i, m) => (m.vai === "tuongDam" ? (m.hang ? 2 : 0) : i * 2.6), ra: (g) => (g >= RA_TUONG.length ? null : { duc: tra(RA_TUONG, g) }), raLech: () => 0, bong: [2, 3, 2.5, 0.32],
};

// ───────── 2. floor-glossy-pyramid (117 «and closing / cost / incentives») ─────────
const LO = 1; // khung trễ giữa hai ký tự
const mem7 = (k: number) => { const u = kep((k + 0.5) / 7); return u * u * (3 - 2 * u); };
const CHANH = vaoRieng((k) => ({ duc: mem7(k), nhoeX: tra([5, 4, 3, 2, 1, 0], k), nhoeY: tra([5, 4, 3, 2, 1, 0], k) }));
const MICA = vaoRieng((k) => ({ duc: mem7(k - 7) }));
const HIEN = vaoRieng((k) => ({ duc: kep((k + 1) / 2) }));
const pha = (t: number) => { const a = [234, 245, 0]; const b = [143, 140, 0]; return a.map((v, i) => Math.round(v + (b[i] - v) * t)); };
/** Dòng mica: ba lớp trùng khít cho từng ký tự: chanh nhạt, viền sáng, thân chuyển sắc có đốm phản chiếu nâu sẫm. */
const dongMica = (s: string, co: number): Nhom => {
  const goc = tachKyTu(s, GROT8, co, CHANH, { ton: { mau: "#D3E24A" }, lop: 0, bong: [0, 5, 6, 0.32] });
  const rong = beNgangNhom(goc);
  return gop(goc.mieng.map((m, i): Nhom => {
    const t = kep(m.x / rong) ** 0.45; const a = pha(t); const b = pha(kep(t + 0.12));
    const dom = i % 4 === 1 ? "radial-gradient(ellipse 16% 9% at 42% 58%,rgba(62,38,6,.95),rgba(80,60,0,.4) 60%,transparent),radial-gradient(ellipse 9% 6% at 40% 47%,rgba(74,48,8,.8),transparent),"
      : i % 3 === 2 ? "linear-gradient(118deg,transparent 51%,rgba(66,62,0,.42) 52% 54%,transparent 55%)," : "";
    const than: Ton = { ruot: `${dom}linear-gradient(104deg,rgb(${a}),rgb(${b}) 70%)` };
    const chung = { x: m.x, y: m.y, soTu: 0, theoTruoc: true, bong: null };
    return { mieng: [m, { ...m, ...chung, ton: { mau: "#DDEB45" }, vien: 0.03 * co, vao: MICA, lop: 1 }, { ...m, ...chung, ton: than, vao: MICA, lop: 2 }], cot: goc.cot };
  }));
};
const floorPyramid: KieuMo = {
  nguon: "117 «and closing / cost / incentives»; dòng *từ khoá* (hoặc dòng cuối) là mica",
  dung: (cau) => {
    const coKhoa = cau.some((d) => co_(d, "khoa")); const n = cau.length;
    const mica = (d: Cum[], i: number) => (coKhoa ? co_(d, "khoa") : i === n - 1);
    const hang = cau.map((d, i): Nhom => {
      const s = boGach(loi(d));
      if (mica(d, i)) return dongMica(s, 190);
      return i === 0 && n > 2 ? chu(s, "popManh", 88, HIEN, { lop: 3, bong: [0, 4, 4, 0.35] }) : chu(s, GROT8, 246, HIEN, { lop: 6, bong: [0, 4, 5, 0.35] });
    });
    const rong = Math.max(...hang.map(beNgangNhom));
    return doc(hang.map((m, i): HangXep => ({ n: m, khe: 9, de: mica(cau[i], i) ? 17 : 10, cat: 6, lui: (rong - beNgangNhom(m)) / 2 })));
  },
  nhip: (_i, m, j) => (typeof m.ton === "object" ? 2 + Math.floor(j / 3) * LO : 0), ra: "cat", raLech: () => 0, bong: [0, 4, 5, 0.35],
};
/** Khối nở 0,62 lên 1 và xuống 173 px trong 21 khung rồi còn tiến 1,2%/khung: đưa vào `dan` nếu clip chưa bám máy. */
export const laoSan = (goc: BonGoc, soKhung = 90): BonGoc[] => {
  const tam: Diem = [(goc[0][0] + goc[1][0]) / 2, (goc[0][1] + goc[3][1]) / 2];
  const e = (k: number) => 1 - Math.pow(2, (-6 * Math.min(k, 28)) / 28) * (1 - Math.min(k, 28) / 28);
  return mayTien(goc, tam, (k) => (0.4 + 0.6 * e(k)) * (1 + 0.002 * k), soKhung, (k) => [0, -173 * (1 - e(k))]);
};

// ───────── 3. island-face-slide (118 «being / offered» rồi «to the / buyers») ─────────
const TRUOT = bangBezier(240, 7, [0.16, 1, 0.3, 1]);
const TROI6 = bangBezier(1, 7, [0.16, 1, 0.3, 1]); const TROI10 = bangBezier(1, 10, [0.16, 1, 0.3, 1]);
const vachTruoc: KieuMo = {
  nguon: "118 «being / offered»: từ mảnh đen đứng sẵn, từ đậm trượt dọc vách từ phải",
  dung: (cau) => {
    const coKhoa = cau.some((d) => co_(d, "khoa"));
    return doc(cau.map((d, i): HangXep => ((coKhoa ? co_(d, "khoa") : i === cau.length - 1)
      ? { n: chu(loi(d), "popDam7", 178, vaoRieng((k) => ({ x: tra(TRUOT, k) * 1.6 })), { ton: { ruot: "linear-gradient(180deg,#0D0D0D 30%,#3B3938 50%,#B9B3B2 71%)" }, bong: null, lop: 1 }), khe: 9, de: 12, cat: 8 }
      : { n: chu(loi(d), "popManh", 128, vaoRieng((k) => ({ duc: kep(0.4 + 0.15 * k) })), { ton: { mau: "#141414" }, bong: null, lop: 5 }), khe: 9 })));
  },
  nhip: (i) => i * 2, ra: (g) => (g >= 8 ? null : { duc: 1 - g / 8 }), raLech: () => 0, bong: [0, 0, 0, 0],
};
const vachSau: KieuMo = {
  nguon: "118 «to the / buyers»: từng từ trồi từ chân vách",
  dung: (cau) => {
    const coKhoa = cau.some((d) => co_(d, "khoa"));
    return doc(cau.map((d, i): HangXep => ((coKhoa ? co_(d, "khoa") : i === cau.length - 1)
      ? { n: chu(loi(d), SERIF6, 176, vaoRieng((k) => ({ y: 330 * tra(TROI10, k), duc: kep(0.5 + 0.1 * k) })), { ton: { ruot: "linear-gradient(101deg,#55570F 0 20%,#E6F018 20.4% 80%,#4C4E0A 80.4%)" }, bong: [2, 7, 5, 0.45], lop: 5 }), khe: 4, de: 24, lui: i ? -20 : 0 }
      : { n: ngang(tuTrong(loi(d)).map((t) => chu(t, "popManh", 128, vaoRieng((k) => ({ y: 330 * tra(TROI6, k), duc: kep(0.35 + 0.13 * k) })), { bong: [2, 5, 3.5, 0.42] })), 34), khe: 9 })));
  },
  nhip: (i) => i * 3, ra: (g) => (g >= 3 ? null : { duc: tra([1, 0.7, 0.3, 0], g), nhoeX: 5 * g, nhoeY: 5 * g }), raLech: () => 0, bong: [2, 5, 3.5, 0.4],
};

export const KIEU: Record<string, KieuMo> = {
  "wall-tracked-number-noun": wallNumber,
  "floor-glossy-pyramid": floorPyramid,
  "island-face-slide": vachTruoc,
  "island-face-slide-sau": vachSau,
};
themKieu(KIEU);

export type VachTruotProps = { /** khung từng từ vào, tính từ lúc cụm đó bắt đầu */ mocTruoc?: number[]; mocSau?: number[];
  /** cặp đầu: dòng mảnh đen | *từ đậm* trượt từ phải */ truoc: string;
  /** cặp sau: dòng mảnh trắng | *serif vàng chanh*, trồi từ chân vách */ sau?: string;
  /** khung cặp sau vào, tính từ bd; mặc định 18 */ doi?: number;
  /** cỡ khối chữ trên mặt phẳng */ hop: HopChu;
  /** bốn góc chỗ đặt chữ */ dan: BonGoc | readonly BonGoc[];
  /** đa giác vách nhìn thấy: chữ ra ngoài thì bị xén; bỏ trống = đúng bốn góc `dan` */ vach?: readonly Diem[];
  bd: number; kt?: number;
};
/** island-face-slide. Cần một mặt đứng trống. Không có chữ đảo màu nên bọc clip-path được. */
export const VachTruot: React.FC<VachTruotProps> = ({ truoc, sau, doi: luc = 18, mocTruoc, mocSau, hop, dan, vach, bd, kt }) => {
  const f = useCurrentFrame(); const { fps, width, height } = useVideoConfig();
  const v = vach ?? gocLuc(dan, f - bd);
  const giua = sau ? bd + Math.round((luc * fps) / 30) : undefined;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width, height, clipPath: `polygon(${v.map(([x, y]) => `${x}px ${y}px`).join(",")})` }}>
      <ChuMo kieu="island-face-slide" moc={mocTruoc} cau={truoc} hop={hop} dan={dan} bd={bd} kt={giua === undefined ? kt : giua - Math.round((5 * fps) / 30)} />
      {sau && giua !== undefined ? <ChuMo kieu="island-face-slide-sau" moc={mocSau} cau={sau} hop={hop} dan={dan} bd={giua} kt={kt} /> : null}
    </div>
  );
};

// ───────── 4. giant-3d-landmark (123 «LEE BLVD / Your Home» + mũi tên) ─────────
const kyTuCua = (s: string) => [...new Intl.Segmenter("vi", { granularity: "grapheme" }).segment(s)].map((x) => x.segment);
/** Thứ tự hiện lộn xộn nhưng cố định. */
const lonXon = (n: number) => { const t = Array.from({ length: n }, (_, i) => ({ i, h: Math.abs(Math.sin((i + 3) * 78.233) * 43758.5) % 1 })).sort((a, b) => a.h - b.h); const ra: number[] = []; t.forEach((x, j) => { ra[x.i] = j; }); return ra; };
type P3 = readonly [number, number, number];
/** Đường viền một ký tự: toạ độ u ngang, v lên trên, đơn vị em. `pt` là pháp tuyến hướng ra ngoài của từng cạnh. */
type VienChu = { diem: Diem[]; pt: Diem[] };
const HEPK = themVai("kaHepK", { ho: "MoOswald", net: 370, gian: -0.045 });
const DO = 1200; // cỡ dò nét
const HUONG = -1; // chiều quay của tường nhìn thấy trên màn hình
/** Bỏ điểm thừa trên đoạn gần thẳng (Ramer, Douglas, Peucker). */
const gonDuong = (p: Diem[], sai: number): Diem[] => {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p[p.length - 1]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let xa = 0; let j = 0;
  for (let i = 1; i < p.length - 1; i++) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-6 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / l; if (d > xa) { xa = d; j = i; } }
  return xa <= sai ? [a, b] : [...gonDuong(p.slice(0, j + 1), sai).slice(0, -1), ...gonDuong(p.slice(j), sai)];
};
/** Dò viền chữ từ điểm ảnh có khử răng cưa (marching squares): chạy với mọi font và mọi dấu tiếng Việt. */
const doVien = (k: string): VienChu[] => {
  const le = 60; const w = Math.ceil(doChu(k, HEPK, DO).rong + 2 * le); const h = Math.ceil(DO * 2); const chan = Math.round(DO * 1.45);
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true })!;
  const v = VAI[HEPK as keyof typeof VAI] as Vai; g.font = `${v.net} ${DO}px ${v.ho}`; g.setTransform(v.ep ?? 1, 0, 0, 1, le, 0); g.fillText(k, 0, chan);
  const d = g.getImageData(0, 0, w, h).data; const A = (x: number, y: number) => d[(y * w + x) * 4 + 3] / 255;
  const noi = new Map<string, { p: Diem; toi: string }>();
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const q = [A(x, y), A(x + 1, y), A(x + 1, y + 1), A(x, y + 1)]; const t = q.map((e) => e >= 0.5); if (t.every((e) => e === t[0])) continue;
    const canh = (i: number): { id: string; p: Diem } => { const [m, n] = [q[i], q[(i + 1) % 4]]; const f = (0.5 - m) / (n - m); return i === 0 ? { id: `n${x},${y}`, p: [x + f, y] } : i === 1 ? { id: `d${x + 1},${y}`, p: [x + 1, y + f] } : i === 2 ? { id: `n${x},${y + 1}`, p: [x + 1 - f, y + 1] } : { id: `d${x},${y}`, p: [x, y + 1 - f] }; };
    const vao: number[] = []; const ra: number[] = []; for (let i = 0; i < 4; i++) { if (!t[i] && t[(i + 1) % 4]) vao.push(i); if (t[i] && !t[(i + 1) % 4]) ra.push(i); }
    vao.forEach((i) => { const j = ra.length === 1 ? ra[0] : ra.reduce((m, r) => ((r - i + 4) % 4 < (m - i + 4) % 4 ? r : m)); const [e, f] = [canh(i), canh(j)]; noi.set(f.id, { p: f.p, toi: e.id }); });
  }
  const vong: Diem[][] = []; const xong = new Set<string>();
  for (const id of noi.keys()) { if (xong.has(id)) continue; const p: Diem[] = []; let i: string | undefined = id; while (i && !xong.has(i)) { xong.add(i); const o = noi.get(i); if (!o) break; p.push(o.p); i = o.toi; } if (p.length > 40) vong.push(p); }
  const hoa = doChu("H", HEPK, DO).cot; const caoHoa = hoa.tren[0];
  return vong.map((p) => {
    const nua = Math.floor(p.length / 2); const dau = gonDuong(p.slice(0, nua + 1), 0.4).slice(0, -1); const gonTho = [...dau, ...gonDuong([...p.slice(nua), p[0]], 0.4).slice(0, -1)];
    // hai điểm cắt đôi vòng là điểm giả: nằm giữa cạnh thẳng thì bỏ, không thì để lại vệt trên khối
    const gon = gonTho.filter((q, i) => { if (i !== 0 && i !== dau.length) return true; const [a, b] = [gonTho[(i + gonTho.length - 1) % gonTho.length], gonTho[(i + 1) % gonTho.length]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return Math.abs((b[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (b[1] - a[1])) / l > 1.2; });
    const day = chan - Math.max(...gon.map((q) => q[1])); const dinh = chan - Math.min(...gon.map((q) => q[1]));
    // dấu rời thân: kéo lại gần cho khối đứng vững, khe còn 0,026 em
    const keo = day > caoHoa - 2 ? Math.min(0, caoHoa + 0.026 * DO - day) : dinh < 1 ? Math.max(0, -0.026 * DO - dinh) : 0;
    // cạnh dài chia đoạn ≤ 0,08 em để xếp trước sau đúng ở nét xiên
    const diem = gon.flatMap(([x, y], i): Diem[] => { const [x2, y2] = gon[(i + 1) % gon.length]; const m = Math.max(1, Math.ceil(Math.hypot(x2 - x, y2 - y) / (0.08 * DO))); return Array.from({ length: m }, (_, j): Diem => [(x + ((x2 - x) * j) / m - le) / DO, (chan - y - ((y2 - y) * j) / m + keo) / DO]); });
    return { diem, pt: diem.map((q, i): Diem => { const r = diem[(i + 1) % diem.length]; const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [-(r[1] - q[1]) / l, (r[0] - q[0]) / l]; }) };
  });
};
type Goc3 = { /** quay quanh trục đứng, độ; dương = đầu phải gần máy hơn */ quay: number; /** máy cúi nhìn xuống, độ */ cui: number; /** tâm nhìn lệch ngang, tính theo bề rộng chữ; dương = máy đứng bên phải nên thấy cạnh phải */ lech: number };
/** Phép chiếu phối cảnh, gốc ở giữa chân chữ. Trả x, y màn hình và độ sâu. */
const chieu = ({ quay, cui, lech }: Goc3, rong: number) => {
  const [cy, sy, cp, sp] = [Math.cos((quay * Math.PI) / 180), Math.sin((quay * Math.PI) / 180), Math.cos((cui * Math.PI) / 180), Math.sin((cui * Math.PI) / 180)]; const xa = 1.7 * rong; const x0 = lech * rong;
  return ([u, v, w]: P3): P3 => { const a = u - rong / 2; const x = a * cy + w * sy; const z = -a * sy + w * cy; const y = v * cp + z * sp; const s = z * cp - v * sp; const t = xa / (xa + s); return [x0 + (x - x0) * t, -y * t, s]; };
};
/** Đo từ khung gốc 123 «LEE BLVD»: chân trời cho góc cúi máy, bốn mép đường ô tô cho trục, rồi giải 7 chữ 3D cho khít 71 góc chữ (lệch trung bình 0,6 px).
 *  Đơn vị dài = chiều cao chữ hoa. vt = chân trái chữ so với máy (phải, lên, xa); xoay quanh trục đứng, ngua (âm = đỉnh chúi về máy), nga trong mặt chữ (dương = phải); độ.
 *  mat = màu mặt chữ từ đỉnh xuống chân; ben = màu cạnh phải từ đỉnh xuống chân. */
type TheChu = { vt: P3; xoay: number; ngua: number; nga: number; mat: readonly (readonly number[])[]; ben: readonly (readonly number[])[] };
const CHU_GOC: readonly TheChu[] = [
  { vt: [-1.888, -1.326, 13.817], xoay: 38.3, ngua: -6.0, nga: 4.2, mat: [[166, 166, 169], [136, 138, 136], [116, 116, 118], [113, 116, 116]], ben: [[127, 134, 139], [125, 132, 137], [127, 129, 138]] },
  { vt: [-1.522, -1.339, 13.432], xoay: 24.4, ngua: -2.3, nga: 3.0, mat: [[112, 119, 127], [108, 113, 124], [115, 118, 126], [113, 118, 129]], ben: [[115, 120, 129], [126, 132, 139], [154, 154, 157]] },
  { vt: [-1.102, -1.355, 13.182], xoay: 27.6, ngua: -0.4, nga: 3.0, mat: [[113, 120, 123], [110, 117, 125], [98, 102, 109], [98, 101, 104]], ben: [[132, 133, 137], [132, 134, 138], [116, 122, 126]] },
  { vt: [-0.554, -1.383, 12.964], xoay: 35.1, ngua: -4.0, nga: 5.6, mat: [[88, 94, 96], [100, 101, 110], [70, 76, 79], [68, 73, 75]], ben: [[122, 127, 132], [122, 127, 132], [118, 124, 126]] },
  { vt: [-0.055, -1.428, 12.746], xoay: 25.8, ngua: -9.0, nga: 2.5, mat: [[138, 141, 154], [137, 143, 155], [139, 145, 158], [139, 145, 158]], ben: [[38, 40, 42], [70, 75, 77], [119, 120, 129]] },
  { vt: [0.227, -1.425, 12.556], xoay: 29.1, ngua: 3.7, nga: 3.0, mat: [[120, 126, 140], [125, 131, 144], [119, 124, 138], [123, 125, 137]], ben: [[42, 53, 46], [53, 55, 58], [53, 53, 56]] },
  { vt: [0.731, -1.45, 12.149], xoay: 20.5, ngua: -3.5, nga: 3.1, mat: [[94, 100, 116], [111, 116, 130], [105, 109, 120], [100, 104, 112]], ben: [[18, 24, 28], [17, 22, 27], [16, 25, 30]] },
];
const DAY_GOC = 0.156; // độ dày khối / cao chữ hoa
const TB = { xoay: 28.7, ngua: -3.2, nga: 3.5 };
/** Chữ thứ i trong n chữ lấy góc của chữ gốc đứng cùng chỗ trên hàng. */
const theThu = (i: number, n: number): TheChu => CHU_GOC[n > 1 ? Math.round((i * (CHU_GOC.length - 1)) / (n - 1)) : 3];
type Dang = { /** ngả trong mặt chữ, độ, dương = ngả phải */ nga: number; /** xoay mặt quanh trục đứng, độ */ xoay: number; /** ngửa ra sau, độ */ ngua: number };
/** Độ lệch riêng của từng chữ nhân `gio`; `ca` = dựng theo máy quay gốc nên giữ cả góc chung của hàng. */
const dangGio = (i: number, n: number, gio: number, ca = false): Dang => { const t = theThu(i, n); const c = ca ? 1 : 0; const m = (k: keyof Dang) => c * TB[k] + gio * (t[k] - TB[k]); return ca ? { nga: m("nga"), xoay: m("xoay"), ngua: m("ngua") } : { nga: gio * (t.nga - TB.nga) + gio * (-3 + (6 * i) / Math.max(1, n - 1)), xoay: m("xoay"), ngua: m("ngua") }; };
/** Ngả trong mặt chữ, rồi ngửa, rồi xoay quanh trục đứng: đúng thứ tự lúc giải. */
const xoay3 = (d: Dang, [u, v, w]: P3): P3 => {
  const R = Math.PI / 180; const [cn, sn, cg, sg] = [Math.cos(d.nga * R), Math.sin(d.nga * R), Math.cos(d.ngua * R), Math.sin(d.ngua * R)];
  const a = u * cn + v * sn; const b = v * cn - u * sn; return quayDung([a, b * cg - w * sg, b * sg + w * cg], d.xoay);
};
const xoTheo = (d: Dang, giua: number, x0: number, [u, v, w]: P3): P3 => { const [a, b, c] = xoay3(d, [u - giua, v, w]); return [x0 + giua + a, b, c]; };
/** Máy quay của cảnh: tiêu cự px (khung 1080 x 1920) và hàng ngang chân trời; góc cúi suy ra từ chân trời. Mặc định = khung gốc. */
export type MayQuay = { f: number; chanTroi: number };
export const MAY_GOC: MayQuay = { f: 2881, chanTroi: 337 };
const chieuMay = ({ f, chanTroi }: MayQuay, [x, y, z]: P3, w: number, h: number): P3 => { const a = Math.atan((h / 2 - chanTroi) / f); const [c, s] = [Math.cos(a), Math.sin(a)]; const xa = z * c - y * s; return [w / 2 + (f * x) / xa, h / 2 - (f * (y * c + z * s)) / xa, xa]; };
/** Hướng mặt trời so với người xem. huong: 0 = sau lưng người xem (mặt chữ sáng), 90 = bên phải, -90 = bên trái, 180 = sau lưng chữ (ngược nắng). cao: độ cao trên chân trời. */
export type MatTroi = { huong: number; cao: number };
const quayDung = ([x, y, z]: P3, goc: number): P3 => { const a = (goc * Math.PI) / 180; return [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)]; };
/** Vectơ chỉ về mặt trời, trong hệ của hàng chữ (đã trừ góc quay của khối). */
const tiaNang = ({ huong, cao }: MatTroi, quay: number): P3 => { const [h, c] = [(huong * Math.PI) / 180, (Math.max(8, cao) * Math.PI) / 180]; return quayDung([Math.sin(h) * Math.cos(c), Math.sin(c), -Math.cos(h) * Math.cos(c)], -quay); };
/** Pháp tuyến của một mặt sau khi chữ ngả, ngửa, xoay. */
const phapTuyen = (d: Dang, n: P3): P3 => xoay3(d, n);
/** Độ sáng 0..1 của một mặt: trời hắt từ trên, cảnh hắt từ phía người xem, nắng chiếu thẳng. Trả thêm phần nắng để pha ấm. */
const doSang = (n: P3, tia: P3): { l: number; nang: number } => { const nang = Math.max(0, n[0] * tia[0] + n[1] * tia[1] + n[2] * tia[2]); return { l: Math.min(0.99, 0.08 + 0.1 * (n[1] + 1) + 0.24 * Math.max(0, -n[2]) + 0.78 * nang ** 0.8), nang }; };
/** Nắng của khung gốc, đọc từ bóng cột điện, bụi cây và góc nhà: sau lưng chữ, bên trái, cao khoảng 45 độ. */
export const NANG_GOC: MatTroi = { huong: -127, cao: 45 };
const theoDoc = (b: readonly (readonly number[])[], t: number) => { const i = Math.min(b.length - 2, Math.floor(kep(t) * (b.length - 1))); return tron(b[i], b[i + 1], kep(t) * (b.length - 1) - i); };
const nhan3 = (c: readonly number[], h: number) => c.map((v) => Math.round(Math.min(255, v * h)));
/** Màu cạnh khối: ngửa lên trời thì trắng, quay phải thì theo màu đo được, úp xuống thì tối. `n` là pháp tuyến trong mặt chữ. */
const mauCanh = (t: TheChu, n: Diem, cao: number, ti: number) => { const len = kep((n[1] - 0.22) / 0.3); const xuong = kep(-n[1] * 1.3); const nen = n[0] >= 0 ? theoDoc(t.ben, 1 - cao) : [176, 182, 188]; return tron(tron(nhan3(nen, ti), [48, 52, 57], xuong), [253, 254, 255], len * len * (3 - 2 * len)); };
const tron = (a: readonly number[], b: readonly number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * kep(t)));
export type BienKhoiProps = {
  /** chữ khối khổng lồ, tự viết hoa */ chu: string; /** hộp chứa cả khối, chân chữ chạm đáy hộp; bỏ trống khi dùng `may` */ hop?: HopChu; /** dán thêm bằng bốn góc khi đã bám máy; thường chỉ cần `goc3` */ dan?: BonGoc | readonly BonGoc[];
  /** dựng theo máy quay thật như gốc: chữ đứng dọc trục đường, bỏ qua hop và goc3 */ may?: MayQuay; /** nơi chân trước của chữ đầu và chữ cuối trên màn hình: đặt song song mép đường, mép lan can. Có thì khỏi cần hop; dùng `may` mà bỏ trống = đúng chỗ của gốc */ chan?: readonly [Diem, Diem]; /** góc nhìn khối 3D: cố định hoặc theo khung (máy vòng quanh chữ) */ goc3?: Partial<Goc3> | ((k: number) => Partial<Goc3>); /** độ dày khối, tính theo cao chữ hoa */ day?: number; /** hướng mặt trời: đặt khớp với bóng có sẵn trong cảnh */ matTroi?: MatTroi; /** đa giác mặt đất trên màn hình để xén bóng đổ (bóng không tràn qua mép lan can, mái) */ matDat?: readonly Diem[]; /** từng chữ nghiêng ngả như gió xô biển: 0 = thẳng hàng, 1 = đúng góc đo ở gốc (mặc định), 2 = gấp đôi */ gio?: number; /** nâng chữ trên cột mảnh, theo cỡ chữ; 0 = không cột (gốc không có cột: đó là thân cây ven đường) */ nang?: number; /** bóng đổ trên đất theo hướng nắng: 0 tắt, 1 = đúng độ dài thật */ bongDat?: number;
  /** nhãn nhỏ và mũi tên cắm vào `dich` */ nhan?: string; dich?: Diem; /** cao chữ hoa của nhãn, px */ coNhan?: number;
  /** lớp cảnh trước (cây, nhà) che chân chữ khối; nhãn và mũi tên luôn nằm trên */ lopTruoc?: React.ReactNode;
  bd: number; kt?: number;
};
const HOP0: HopChu = { x: 90, y: 400, rong: 900, cao: 700 };
const GOC3: Goc3 = { quay: 14, cui: 13, lech: 0.3 };
/** giant-3d-landmark: khối đùn thật có phối cảnh. Cần một mặt đứng được (đất, lan can, mái) hoặc lớp cảnh trước che chân. */
export const BienKhoi: React.FC<BienKhoiProps> = ({ chu: chuGoc, hop = HOP0, dan, goc3, may, chan, day: dayHoa = DAY_GOC, gio = 1, matTroi = NANG_GOC, matDat, nang = 0, bongDat = may ? 0 : 1, nhan, dich, coNhan = 34, lopTruoc, bd, kt }) => {
  const f = useCurrentFrame(); const { fps, width, height } = useVideoConfig(); const k = useK(bd); const san = useFontSan();
  const ref = useRef<HTMLCanvasElement>(null);
  const cap = useMemo(() => (san ? doChu("H", HEPK, 1000).cot.tren[0] / 1000 : 0.8), [san]); const day = dayHoa * cap;
  const s = chuGoc.normalize("NFC").toLocaleUpperCase("vi");
  const x = useMemo(() => {
    if (!san) return null;
    const cac = kyTuCua(s); const kho = new Map<string, VienChu[]>();
    const ky = cac.flatMap((c, i) => { if (/^\s$/.test(c)) return []; if (!kho.has(c)) kho.set(c, doVien(c)); return [{ vien: kho.get(c)!, giua: doChu(c, HEPK, 100).rong / 200, x: doChu(cac.slice(0, i + 1).join(""), HEPK, 100).rong / 100 - doChu(c, HEPK, 100).rong / 100 }]; });
    const moiV = ky.flatMap((o) => o.vien.flatMap((e) => e.diem.map((q) => q[1]))); 
    // hai chữ ngả vào nhau thì giãn ra cho đỉnh không cắt nhau
    let them = 0; const sin = (j: number) => Math.sin((dangGio(j, ky.length, gio).nga * Math.PI) / 180);
    const dan3 = ky.map((o, i) => { if (i) { const cach = o.x - ky[i - 1].x > 2 * ky[i - 1].giua + 0.12 ? 0.1 : 0; if (!may) them += Math.max(0, 0.72 * (sin(i - 1) - sin(i)) - cach); } return { ...o, x: o.x + them }; });
    return { ky: dan3, rong: doChu(s, HEPK, 100).rong / 100 + them, day: Math.min(-nang, ...moiV), tt: lonXon(ky.length) };
  }, [san, s, nang, gio, may]);
  const dang = (i: number) => dangGio(i, x!.ky.length, gio, !!may);
  // theo máy quay thật: hàng chân chữ là đoạn thẳng trong không gian, từ chân chữ đầu tới mép phải chữ cuối
  const hang = useMemo(() => {
    if (!may || !x) return null;
    const c = CHU_GOC; const n = x.ky.length; const cu = c[c.length - 1]; const du = 0.483;
    const A = c[0].vt; const B: P3 = [cu.vt[0] + du * Math.cos((cu.xoay * Math.PI) / 180), cu.vt[1], cu.vt[2] - du * Math.sin((cu.xoay * Math.PI) / 180)];
    const giong = s.replace(/\s/g, "") === "LEEBLVD"; const cuoi = x.ky[n - 1]; const rong = cuoi.x + 2 * cuoi.giua; const tl = Math.hypot(B[0] - A[0], B[2] - A[2]) / (rong / cap);
    const vt = x.ky.map((o, i): P3 => { if (giong) return c[i].vt; const m = (o.x + o.giua) / rong; const g = xoay3(dangGio(i, n, gio, true), [(-o.giua / cap) * tl, 0, 0]); return [A[0] + (B[0] - A[0]) * m + g[0], A[1] + (B[1] - A[1]) * m, A[2] + (B[2] - A[2]) * m + g[2]]; });
    // dời và phóng trên màn hình cho hai chân khớp `chan`
    const [p, q] = [chieuMay(may, A, width, height), chieuMay(may, B, width, height)]; const [e, h] = chan ?? [[p[0], p[1]], [q[0], q[1]]];
    const z = Math.hypot(h[0] - e[0], h[1] - e[1]) / Math.hypot(q[0] - p[0], q[1] - p[1]); const r = Math.atan2(h[1] - e[1], h[0] - e[0]) - Math.atan2(q[1] - p[1], q[0] - p[0]);
    return { vt, tl: giong ? 1 : tl, p, e, cos: z * Math.cos(r), sin: z * Math.sin(r), z, le: x.ky.map((o) => (giong ? Math.min(...o.vien.flatMap((v) => v.diem.map((d) => d[0]))) : 0)) };
  }, [may, x, s, cap, gio, chan, width, height]);
  const xo = (i: number, q: P3): P3 => { const o = x!.ky[i]; if (hang) { const m = hang.tl / cap; const r = xoay3(dang(i), [(q[0] - hang.le[i]) * m, q[1] * m, q[2] * m]); return [hang.vt[i][0] + r[0], hang.vt[i][1] + r[1], hang.vt[i][2] + r[2]]; } return xoTheo(dang(i), o.giua, o.x, q); };
  const lay = (n: number): Goc3 => ({ ...GOC3, ...(typeof goc3 === "function" ? goc3(n) : goc3) });
  // cỡ và chỗ đứng chốt theo góc nhìn lúc chữ hiện xong, để máy vòng quanh thì chữ không giật cỡ
  const khop = useMemo(() => {
    if (!x) return null;
    const P = chieu(lay(24), x.rong); const q = x.ky.flatMap((o, i) => o.vien.flatMap((e) => e.diem.flatMap(([u, v]) => [0, day].map((w) => { const t = xo(i, [u, v, w]); return P([t[0], t[1] - x.day, t[2]]); }))));
    const [a, b, c, d] = [Math.min(...q.map((e) => e[0])), Math.max(...q.map((e) => e[0])), Math.min(...q.map((e) => e[1])), Math.max(...q.map((e) => e[1]))];
    if (chan) { const [m, n] = [P([0, -x.day, 0]), P([x.rong, -x.day, 0])]; const [e, h] = chan; const z = (h[0] - e[0]) / (n[0] - m[0]); const si = (h[1] - e[1] - z * (n[1] - m[1])) / (n[0] - m[0]); return { t: z, si, x: e[0] - z * m[0], y: e[1] - si * m[0] - z * m[1] }; } // kéo xiên theo hàng chân, không xoay, để thân chữ giữ góc gốc
    const t = Math.min(hop.rong / (b - a), hop.cao / (d - c)); const du = hop.rong - t * (b - a);
    return { t, si: 0, x: hop.x + (hop.can === "giua" ? du / 2 : hop.can === "phai" ? du : 0) - t * a, y: hop.y + hop.cao - t * d };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [x, hop.x, hop.y, hop.rong, hop.cao, hop.can, day, gio, chan]);
  const g = kt === undefined ? -1 : ((f - kt) * 30) / fps;
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d"); if (!c || !x || !khop) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, width, height);
    const P0 = chieu(lay(k), x.rong); const P = (q: P3): P3 => { if (may && hang) { const r = chieuMay(may, q, width, height); const [a, b] = [r[0] - hang.p[0], r[1] - hang.p[1]]; return [hang.e[0] + a * hang.cos - b * hang.sin, hang.e[1] + a * hang.sin + b * hang.cos, r[2]]; } const r = P0([q[0], q[1] - x.day, q[2]]); return [khop.x + khop.t * r[0], khop.y + khop.si * r[0] + khop.t * r[1], r[2]]; };
    const n = Math.max(1, x.ky.length - 1); const co = may && hang ? ((may.f / 13) * hang.z * hang.tl) / cap : khop.t;
    const hien = x.ky.map((_, i) => (g >= 0 ? kep(1 - (g - 1 - (2 * x.tt[i]) / n) / 4) : kep((k - 8 - (9 * x.tt[i]) / n) / 6)));
    const duong = (o: (typeof x.ky)[number], n0: number, w: number) => { const p = new Path2D(); o.vien.forEach((e) => { e.diem.forEach(([u, v], i) => { const q = P(xo(n0, [u, v, w])); if (i) p.lineTo(q[0], q[1]); else p.moveTo(q[0], q[1]); }); p.closePath(); }); return p; };
    const tia = tiaNang(matTroi, may ? 0 : lay(k).quay); const tia0 = tiaNang(NANG_GOC, may ? 0 : lay(k).quay);
    // bóng đổ: chiếu từng điểm của khối xuống đất theo tia nắng, chồng nhiều lát từ mặt trước tới mặt sau
    if (bongDat > 0 && !may) {
      c.save(); if (matDat) { c.beginPath(); matDat.forEach(([a, b], j) => (j ? c.lineTo(a, b) : c.moveTo(a, b))); c.clip(); }
      const roi = (q: P3): P3 => { const h = ((q[1] - x.day) / tia[1]) * bongDat; return P([q[0] - tia[0] * h, x.day, q[2] - tia[2] * h]); };
      const lop = document.createElement("canvas"); lop.width = width; lop.height = height; const b = lop.getContext("2d")!; b.fillStyle = "#0A0D12";
      x.ky.forEach((o, i) => { if (hien[i] <= 0) return; b.globalAlpha = hien[i];
        for (let j = 0; j <= 5; j++) { const p = new Path2D(); o.vien.forEach((e) => { e.diem.forEach(([u, v], m) => { const q = roi(xo(i, [u, v, (day * j) / 5])); if (m) p.lineTo(q[0], q[1]); else p.moveTo(q[0], q[1]); }); p.closePath(); }); b.fill(p, "evenodd"); } });
      c.filter = `blur(${(0.014 * co).toFixed(1)}px)`; c.globalAlpha = 0.5; c.drawImage(lop, 0, 0); c.restore();
    }
    // cột mảnh đỡ dưới chân như gốc; dấu nặng hay chân Q thấp hơn thì cột dài thêm
    if (nang > 0) x.ky.forEach((o, i) => {
      const us = o.vien.flatMap((e) => e.diem.filter((q) => q[1] > -0.02 && q[1] < 0.03).map((q) => q[0])); if (hien[i] <= 0 || !us.length) return;
      const [m, n2] = [Math.min(...us), Math.max(...us)]; const cot = n2 - m < 0.2 ? [(m + n2) / 2] : [m + 0.05, n2 - 0.05];
      cot.forEach((u) => { const t = xo(i, [u, 0.02, 0.5 * day]); const [a, b] = [P(t), P([t[0], x.day, t[2]])]; const r = 0.013 * co; const gr = c.createLinearGradient(a[0] - r, 0, a[0] + r, 0); gr.addColorStop(0, "#8D959B"); gr.addColorStop(0.35, "#5B6268"); gr.addColorStop(1, "#1E2328");
        c.globalAlpha = kep(hien[i] * 1.5); c.fillStyle = "rgba(7,9,11,.5)"; c.beginPath(); c.ellipse(b[0] + 1.2 * r, b[1], 2.4 * r, 0.8 * r, 0, 0, 7); c.fill(); c.fillStyle = gr; c.beginPath(); c.moveTo(a[0] - r, a[1]); c.lineTo(a[0] + r, a[1]); c.lineTo(b[0] + r, b[1]); c.lineTo(b[0] - r, b[1]); c.fill(); });
    });
    // xa vẽ trước, gần vẽ sau
    x.ky.map((o, i) => ({ o, i, z: P(xo(i, [0.2, 0, 0]))[2] })).sort((a, b) => b.z - a.z).forEach(({ o, i }) => {
      const u = hien[i]; if (u <= 0) return;
      const dac = kep((u - 0.3) / 0.7); const lo = kep(u * 2.2); const dg = dang(i); const the = theThu(i, x.ky.length); const tiLe = (n: P3) => { const m = phapTuyen(dg, n); return kep((0.3 + doSang(m, tia).l) / (0.3 + doSang(m, tia0).l), 0.55, 1.75); };
      const tuong = o.vien.flatMap((e) => e.diem.map((a, j) => {
        const b = e.diem[(j + 1) % e.diem.length]; const q = [P(xo(i, [a[0], a[1], 0])), P(xo(i, [b[0], b[1], 0])), P(xo(i, [b[0], b[1], day])), P(xo(i, [a[0], a[1], day]))];
        const dt = q.reduce((t, r, m) => { const r2 = q[(m + 1) % 4]; return t + r[0] * r2[1] - r2[0] * r[1]; }, 0);
        const l = e.diem.length; const min = (m: Diem, r: Diem): Diem => (m[0] * r[0] + m[1] * r[1] > 0.9 ? [(m[0] + r[0]) / 2, (m[1] + r[1]) / 2] : m); // cung tròn: chuyển sáng mượt sang cạnh kề
        // cạnh nằm xa hơn theo hướng lùi của khối trên màn hình thì che cạnh kia, nên vẽ sau
        const z = (q[0][0] + q[1][0]) * (q[3][0] - q[0][0]) + (q[0][1] + q[1][1]) * (q[3][1] - q[0][1]);
        return { q, dt, ca: a[1] / cap, cb: b[1] / cap, pa: min(e.pt[j], e.pt[(j + l - 1) % l]), pb: min(e.pt[j], e.pt[(j + 1) % l]), z };
      })).filter((e) => e.dt * HUONG > 0).sort((a, b) => a.z - b.z);
      tuong.forEach(({ q, pa, pb, ca, cb }) => {
        const mau = (n: Diem, cao: number) => mauCanh(the, n, cao, tiLe([n[0], n[1], 0])); const tren = kep((pa[1] + pb[1]) / 2);
        // chuyển màu dọc theo cạnh, vạch màu chạy theo hướng lùi của khối nên không lộ từng đoạn
        const [ex, ey] = [q[1][0] - q[0][0], q[1][1] - q[0][1]]; const [bx, by] = [q[3][0] - q[0][0], q[3][1] - q[0][1]]; const cl = (ex * bx + ey * by) / (bx * bx + by * by || 1);
        const gr = c.createLinearGradient(q[0][0], q[0][1], q[0][0] + ex - cl * bx, q[0][1] + ey - cl * by); gr.addColorStop(0, `rgb(${mau(pa, ca)})`); gr.addColorStop(1, `rgb(${mau(pb, cb)})`);
        c.globalAlpha = lo * (tren > 0.5 ? 0.35 + 0.65 * dac : 0.18 + 0.82 * dac); c.fillStyle = gr; c.strokeStyle = gr; c.lineWidth = 0.9; c.lineJoin = "round";
        c.beginPath(); q.forEach((r, m) => (m ? c.lineTo(r[0], r[1]) : c.moveTo(r[0], r[1]))); c.closePath(); c.fill(); if (dac > 0.95) c.stroke();
      });
      const mat = duong(o, i, 0); const [a, b] = [P(xo(i, [0.1, cap, 0])), P(xo(i, [0.1, 0, 0]))];
      c.save(); c.clip(mat, "evenodd");
      // mặt kim loại: màu đo ở bốn độ cao của chữ gốc cùng chỗ, đổi theo nắng nếu đặt nắng khác
      const m = c.createLinearGradient(a[0], a[1], b[0], b[1]); const he = tiLe([0, 0, -1]); the.mat.forEach((r, j) => m.addColorStop(j / 3, `rgb(${nhan3(r, he)})`));
      c.globalAlpha = lo * (0.16 + 0.84 * dac); c.fillStyle = m; c.fill(mat, "evenodd");
      // mép vát như gốc: mép trái và mép trên bắt nắng trắng, mép còn lại chỉ hơi sáng hơn mặt; đang hiện thì viền sáng đều
      const vat = Math.max(1.1, 0.0062 * co); c.lineCap = "round"; const giua3 = theoDoc(the.mat, 0.5);
      if (dac < 1) { c.globalAlpha = lo * (1 - dac); c.strokeStyle = "#E3E8EB"; c.lineWidth = 3 * vat; c.stroke(mat); }
      o.vien.forEach((e) => e.diem.forEach((p, j) => {
        const p2 = e.diem[(j + 1) % e.diem.length]; const q = [P(xo(i, [p[0], p[1], 0])), P(xo(i, [p2[0], p2[1], 0]))]; const n = e.pt[j]; const sg = kep(Math.max(-n[0] * 1.1, n[1] * 1.6) + 0.02);
        c.globalAlpha = lo * dac * (0.45 + 0.5 * sg); c.strokeStyle = `rgb(${tron(nhan3(giua3, n[1] < -0.5 ? 0.9 : 1.28), [250, 252, 253], sg)})`; c.lineWidth = 2 * vat * (0.75 + 0.45 * sg); c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.lineTo(q[1][0], q[1][1]); c.stroke();
      }));
      c.restore();
    });
    c.globalAlpha = 1;
  });
  if (!x || k < 0 || g > 8) return null;
  const goc = dan ? gocLuc(dan, f - bd) : null;
  // mũi tên: quay 180 độ về 0 quanh trục đứng kèm duỗi cong trong 5 khung
  const uT = g >= 0 ? kep(1 - (g - 1) / 4) : kep((k + 0.5) / 5); const eT = 1 - (1 - uT) ** 2; const quay = 180 * (1 - eT); const cong = 34 * (1 - eT); const H = 4.6 * coNhan;
  const ngangT = Math.cos((quay * Math.PI) / 180); const be = Math.sign(ngangT || 1) * Math.max(0.16, Math.abs(ngangT));
  const nhanKy = nhan ? kyTuCua(nhan.normalize("NFC")) : []; const co = coNhan / 0.727;
  return (
    <>
      <canvas ref={ref} width={width} height={height} style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: goc ? maTran(width, height, goc) : undefined }} />
      {lopTruoc}
      {dich ? (
        <>
          {uT > 0 ? <svg viewBox="0 0 100 146" style={{ position: "absolute", overflow: "visible", height: H, width: H / 1.46, left: dich[0] - H / 2.92 + 60 * (1 - eT), top: dich[1] - H + (g >= 0 ? 130 * (1 - eT) : 0), transform: `scaleX(${be.toFixed(3)}) rotate(${(-0.5 * cong).toFixed(1)}deg)`, filter: "drop-shadow(0 3px 5px rgba(0,0,0,.25))" }}>
            <path d={`M9 6Q${50 + cong} 2 91 6L${80 + cong * 0.6} 82H100L50 146L0 82H${20 + cong * 0.6}Z`} fill="#fff" /><path d="M10 14L90 14L87 38Q50 32 13 40Z" fill="#D8D8D8" /><path d="M8 3H92L91 14H9Z" fill="#fff" />
          </svg> : null}
          {nhan ? <div style={{ position: "absolute", left: dich[0] - 600, width: 1200, top: dich[1] - H - 0.9 * coNhan - 1.5 * co, display: "flex", justifyContent: "center", font: `700 ${co}px/1.5 MoInterTight`, letterSpacing: "-0.01em", color: "#fff", whiteSpace: "pre", filter: "drop-shadow(0 2px 3px rgba(0,0,0,.35))" }}>
            {nhanKy.map((c, i) => { const u = g >= 0 ? kep(1 - (g - i * 0.2) / 2) : kep((k - 2 - i * 0.45) / 6); return <span key={i} style={{ display: "inline-block", overflow: "hidden", height: 1.5 * co }}><span style={{ display: "inline-block", transform: `translateY(${(1.5 * co * (1 - u) ** 2).toFixed(1)}px)` }}>{c}</span></span>; })}
          </div> : null}
        </>
      ) : null}
    </>
  );
};
