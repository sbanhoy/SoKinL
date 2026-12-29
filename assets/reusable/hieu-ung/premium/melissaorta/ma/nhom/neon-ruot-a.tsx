// neon-ruot-a.tsx: bốn kiểu chữ neon/quầng nhóm neon-ruot-a, học từ @melissaortarealtor. · Số đo: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md; ảnh gốc: work/2026-12-24-chu-melissaorta/day/<mốc>/{vao,giua,net,ra}.jpg.
// Component: NeonBongBong (neon-bubble-sandwich), ChuScriptSauDau (script-headline-behind-person),
//            ChuRgbQuet (rgb-converge-script-wipe), QuoteQuangQuet (quote-soft-wipe-halo).
// Cả bốn đều có chữ đổi theo thời gian (từng ký tự, mặt nạ quét, tách kênh màu) nên làm component riêng.
// Không bọc các component này trong thẻ cha có transform/opacity/filter/mask nếu dùng chế độ đảo màu (không dùng ở đây).
import React, { useId, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { type HopChu, VeLop } from "../ChuMo";
import { type TrangThai, type Vao, trangThai } from "../dong";
import { beNgang, tuTrong } from "../khoa";
import { type TenVai, VAI, type Vai, doChu, useFontSan } from "../phong";
import { type Bong, type Mieng } from "../xep";
import { OngNeon, neCot } from "./neon-ruot-a.ong";
/* ---------- vai chữ thêm (phong.ts chưa có; tiền tố nra để không đụng nhóm khác) ---------- */
const VAI_THEM = {
  nraNeon: { ho: "MoDynaPuff", net: 500, gian: -0.04, ep: 0.93 },
  nraScript: { ho: "MoGreatVibes", net: 400, gian: -0.02 },
  nraLux: { ho: "MoLuxurious", net: 400, gian: 0 },
  nraGrot35: { ho: "MoInterTight", net: 350, gian: -0.045 },
  nraGrot75: { ho: "MoInterTight", net: 750, gian: -0.045 },
  nraSerif: { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.05, ep: 0.91 },
  nraGrot6: { ho: "MoInter", net: 600, gian: -0.05, ep: 0.94 },
  nraGrot7N: { ho: "MoInterXien", net: 750, nghieng: true, gian: -0.03, ep: 0.985 },
  nraGrot4: { ho: "MoInter", net: 400, gian: -0.04, ep: 0.94 },
  nraGrot3: { ho: "MoInterTight", net: 300, gian: -0.03 },
  nraGrot6N: { ho: "MoInterTight", net: 600, nghieng: true, gian: -0.03 },
  nraGrot8: { ho: "MoInterTight", net: 800, gian: -0.045 },
  nraPop8: { ho: "MoPoppins", net: 800, gian: -0.05 },
  nraPop3: { ho: "MoPoppins", net: 300, gian: -0.02 },
  nraQuote: { ho: "MoInterTight", net: 400, gian: -0.04 },
  nraQuoteN: { ho: "MoInterTight", net: 500, nghieng: true, gian: -0.03 },
} as const satisfies Record<string, Vai>;
Object.assign(VAI, VAI_THEM);
const vai = (k: keyof typeof VAI_THEM) => k as unknown as TenVai;
/* ---------- mảnh ghép dùng chung ---------- */
const LE = 0.35;
const grapheme = new Intl.Segmenter("vi", { granularity: "grapheme" });
const tachKy = (s: string) => [...grapheme.segment(s)].map((x) => x.segment);
const tra = (b: readonly number[], k: number) => {
  const i = Math.min(b.length - 1, Math.max(0, Math.floor(k)));
  const j = Math.min(b.length - 1, i + 1);
  return b[i] + (b[j] - b[i]) * Math.min(1, Math.max(0, k - i));
};
const kep = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suon = (t: number) => t * t * (3 - 2 * t);
const sach = (s: string) => s.replace(/[*_]/g, "").trim();
/** Đo mực một cụm: trai/phải là mực so với điểm đặt bút; tien = bề rộng tiến (advance). */
type Do = { trai: number; phai: number; rong: number; tien: number; tren: number; duoi: number };
const doInk = (s: string, v: TenVai, co: number): Do => {
  const d = doChu(s, v, co);
  const { trai, phai } = beNgang(d.cot);
  const fin = (arr: Float64Array) => Math.max(...Array.from(arr).filter((x) => Number.isFinite(x)));
  return { trai, phai, rong: phai - trai, tien: d.rong, tren: fin(d.cot.tren), duoi: fin(d.cot.duoi) };
};
const coCap = (v: TenVai, cap: number, ch = "H") => (100 * cap) / doInk(ch, v, 100).tren;
const coX = (v: TenVai, xh: number) => (100 * xh) / doInk("x", v, 100).tren;
type Dong = { s: string; v: TenVai; co: number; inkL: number; inkR: number; penX: number; base: number; tren: number; duoi: number; start: number; lop: number; };
/* ========================================================================
 * 1. neon-bubble-sandwich (092 «Where / Else can you get / That / in Lehigh?»)
 * Hai từ neon bóng hồng #EE3BC4 và xanh #35FF2B kẹp chữ trắng ba cỡ: serif nghiêng 152,
 * grotesque 600 cao x 46, nghiêng 700 cao hoa 83, nhẹ 400 cao 62.
 * Ống neon 14 px ôm mép chữ DynaPuff 500, serif Castoro nghiêng, sans Inter bản Display, bóp ngang 0,91-0,94 (font gốc, khớp điểm ảnh 26/12; mặt nạ nở trừ thân), lòng đục 0,3, quầng hẹp; vào từng ký tự translateY 155→0, 380 ms,
 * lệch 50 ms, nhoè 20→0; chữ trắng theo từ 200 px, 400 ms. Máy lùi co 0,68. Ra mờ + nhoè
 * 600/300/230 ms, thứ tự Where → chữ trắng → Lehigh. Cảnh thử: t-ngoai y 90-520 (tường sáng).
 * ======================================================================== */
const HONG = "#F556C5";
const ONG = 11; // ống thò ra ngoài mép chữ; ống dày 14, 3 px còn lại ăn vào trong mép (khớp điểm ảnh khung gốc 18.4 s)
const ONG_TRONG = 3;
const XANH = "#38E92A";
const NEON_CON = [155, 120, 92, 70, 53, 40, 30, 22, 16, 11, 7, 4, 2, 1, 0];
const NEON_BLUR = [20, 12, 7, 3, 1.5, 0.5, 0];
/** 092 đo tâm «Where» từng khung: dòng dưới vào tới đâu thì đẩy cả cụm trên lên tới đó. Trị số = px còn thấp hơn chỗ đứng cuối, khung tính từ bd. */
const DAY_CUM = [[0, 168], [18, 165], [20, 160], [22, 151], [24, 137], [26, 118], [27, 94], [28, 66], [29, 48], [30, 36], [32, 26], [34, 19], [36, 13], [38, 7], [41, 0]] as const;
const dayCum = (k: number) => { const j = DAY_CUM.findIndex(([x]) => x >= k); if (j < 0) return 0; if (j === 0) return DAY_CUM[0][1]; const [[a, b], [c, d]] = [DAY_CUM[j - 1], DAY_CUM[j]]; return b + ((d - b) * (k - a)) / (c - a); };
const VAO_TRANG: Vao = { D: 200, r: 0.78, mo: 9, huong: "len", nhoe: 0.32 };
/** cỡ chữ (px, khung 1080) khớp điểm ảnh từng từ của gốc */
const CO092 = { hong: 198, xanh: 174, serif: 210, nho: 83, dam: 113 };
type Chia092 = { hong: string; xanh: string; serif: string; nho: string[]; damNghieng: string[]; nhe: string[] };
const chia092 = (cau: string): Chia092 => {
  const raw = cau.normalize("NFC").split("|").map((d) => d.trim()).filter((d) => sach(d).length);
  const dong = raw.map((d) => tuTrong(sach(d)));
  if (dong.length === 0) throw new Error("NeonBongBong: câu rỗng; nhập câu như «Nơi đâu|Còn căn nào|đẹp|như ở _khu này?_»");
  if (dong.length > 4) throw new Error(`NeonBongBong: ${dong.length} dòng, tối đa 4 dòng (ngăn bằng «|»); gộp bớt hoặc gọi hai lần`);
  const r: Chia092 = { hong: "", xanh: "", serif: "", nho: [], damNghieng: [], nhe: [] };
  const cuoi = (d: string, w: string[]) => {
    // dòng cuối: _cụm neon xanh_ (nhiều từ cũng được); không đánh dấu thì từ cuối là neon xanh
    const m = /_([^_]+)_/.exec(d);
    if (m) { r.xanh = tuTrong(sach(m[1])).join(" "); r.nhe = tuTrong(sach(d.replace(m[0], " "))); }
    else { r.xanh = w[w.length - 1]; r.nhe = w.slice(0, -1); }
  };
  if (dong.length === 4) {
    r.hong = dong[0].join(" "); r.serif = dong[1][0]; r.nho = dong[1].slice(1); r.damNghieng = dong[2];
    cuoi(raw[3], dong[3]);
  } else if (dong.length === 3) {
    r.hong = dong[0].join(" "); r.serif = dong[1][0]; r.nho = dong[1].slice(1);
    cuoi(raw[2], dong[2]);
  } else if (dong.length === 2) {
    r.hong = dong[0].join(" "); cuoi(raw[1], dong[1]);
  } else {
    const w = dong[0];
    r.hong = w[0];
    if (w.length >= 2) r.xanh = w[w.length - 1];
    const mid = w.slice(1, Math.max(1, w.length - 1));
    if (mid.length) { r.serif = mid[0]; const k = Math.ceil(mid.length / 2); r.nho = mid.slice(1, k); r.damNghieng = mid.slice(k); }
  }
  return r;
};
type Bo092 = {
  f: number; W: number; H: number; minX: number; minY: number;
  serifD: Dong | null; nhoDs: Dong[]; damDs: Dong[]; nheDs: Dong[];
  hong: { ch: string; penX: number; start: number }[];
  xanh: { ch: string; penX: number; start: number }[];
  coHong: number; coXanh: number; baseHong: number; baseXanh: number;
};
const tinhBo092 = (cau: string, rong: number, cao: number): Bo092 => {
  const c = chia092(cau);
  if (!c.hong && !c.xanh) throw new Error("NeonBongBong: cần ít nhất một từ neon; dòng đầu là từ neon hồng, từ cuối dòng cuối là neon xanh");
  const vN = vai("nraNeon"), vS = vai("nraSerif"), vNho = vai("nraGrot6"), vDam = vai("nraGrot7N"), vNhe = vai("nraGrot4");
  const coHong = c.hong ? CO092.hong : 0;
  const coXanh = c.xanh ? CO092.xanh : 0;
  const coSerif = CO092.serif;
  const coNho = CO092.nho;
  const coDam = CO092.dam;
  const coNhe = coCap(vNhe, 62, "in");
  const baseHong = 0;
  const pinkD = c.hong ? doInk(c.hong, vN, coHong) : null;
  const pinkBottom = pinkD ? baseHong + pinkD.duoi + ONG : baseHong;
  const pinkLeft = c.serif ? 175 : 0;
  const pinkPenX = pinkD ? pinkLeft + ONG - pinkD.trai : 0;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const gom = (x0: number, x1: number, y0: number, y1: number) => { minX = Math.min(minX, x0); maxX = Math.max(maxX, x1); minY = Math.min(minY, y0); maxY = Math.max(maxY, y1); };
  const pinkRight = pinkD ? pinkLeft + pinkD.rong + 2 * ONG : 0;
  if (pinkD) gom(pinkLeft, pinkRight, baseHong - pinkD.tren - ONG, pinkBottom);
  // serif nghiêng to (Else)
  let serifD: Dong | null = null;
  let serifRight = 0;
  const baseSerif = baseHong + Math.max(120, c.serif && c.hong ? neCot(doChu(c.hong, vN, coHong).cot, pinkPenX, doChu(c.serif, vS, coSerif).cot, -doInk(c.serif, vS, coSerif).trai, ONG + 8) : 0); // né ống theo từng cột: chữ hoa đầu dòng nằm ngoài neon nên được trồi lên như gốc
  if (c.serif) {
    const d = doInk(c.serif, vS, coSerif);
    const inkL = 0;
    const inkR = inkL + d.rong;
    serifD = { s: c.serif, v: vS, co: coSerif, inkL, inkR, penX: inkL - d.trai, base: baseSerif, tren: d.tren, duoi: d.duoi, start: 13, lop: 6 };
    serifRight = inkR;
    gom(inkL, inkR, baseSerif - d.tren, baseSerif + d.duoi);
  }
  // dòng nhỏ grotesque 600 (can you get) chui vào khe đáy neon hồng + phải serif
  const nhoDs: Dong[] = [];
  if (c.nho.length) {
    const all = doInk(c.nho.join(" "), vNho, coNho);
    const x0 = c.serif ? serifRight + 22 : pinkLeft + 50;
    // gốc: chân dòng nhỏ cách chân neon hồng 80, chỉ hạ thêm khi dấu hoặc đuôi chữ neon vướng
    const baseNho = c.hong ? baseHong + Math.max(80, baseSerif - 40, neCot(doChu(c.hong, vN, coHong).cot, pinkPenX, doChu(c.nho.join(" "), vNho, coNho).cot, x0 - all.trai, ONG + 10)) : (c.serif ? baseSerif - 40 : all.tren);
    let x = c.serif ? serifRight + 22 : (c.hong ? pinkLeft + 50 : 0);
    c.nho.forEach((w, i) => {
      const d = doInk(w, vNho, coNho);
      const inkL = x; const inkR = inkL + d.rong;
      nhoDs.push({ s: w, v: vNho, co: coNho, inkL, inkR, penX: inkL - d.trai, base: baseNho, tren: d.tren, duoi: d.duoi, start: 17 + i * 3, lop: 5 });
      gom(inkL, inkR, baseNho - d.tren, baseNho + d.duoi);
      x = inkR + 0.22 * coNho;
    });
  }
  // dòng nghiêng đậm (That)
  const damDs: Dong[] = [];
  const xDam = serifRight ? serifRight + 14 : (c.hong ? pinkLeft + 70 : 0);
  const chuoiDam = c.damNghieng.join(" ");
  const baseDam = Math.max(baseHong + 193, ...(chuoiDam ? nhoDs.map((d) => d.base + neCot(doChu(d.s, d.v, d.co).cot, d.penX, doChu(chuoiDam, vDam, coDam).cot, xDam - doInk(chuoiDam, vDam, coDam).trai, 6)) : []));
  if (c.damNghieng.length) {
    let x = xDam;
    c.damNghieng.forEach((w, i) => {
      const d = doInk(w, vDam, coDam);
      const inkL = x; const inkR = inkL + d.rong;
      damDs.push({ s: w, v: vDam, co: coDam, inkL, inkR, penX: inkL - d.trai, base: baseDam, tren: d.tren, duoi: d.duoi, start: 27 + i * 2, lop: 7 });
      gom(inkL, inkR, baseDam - d.tren, baseDam + d.duoi);
      x = inkR + 0.2 * coDam;
    });
  }
  // dòng neon xanh (Lehigh?) canh phải gần bằng mép phải dòng hồng
  const greenD = c.xanh ? doInk(c.xanh, vN, coXanh) : null;
  const greenRight = pinkD ? pinkRight + 12 : 0;
  const greenLeft = greenD ? greenRight - greenD.rong - 2 * ONG : 0;
  const greenPenX = greenD ? greenLeft + ONG - greenD.trai : 0;
  // gốc: chân neon xanh cách chân neon hồng 337, ngọn chữ đè chân dòng nghiêng chừng 15 px; né theo từng cột
  const cotXanh = greenD ? doChu(c.xanh, vN, coXanh).cot : null;
  const neXanh = (d: Dong, khe: number) => (cotXanh ? d.base + neCot(doChu(d.s, d.v, d.co).cot, d.penX, cotXanh, greenPenX, khe, ONG + 8) : -Infinity);
  const baseXanh = Math.max(
    baseHong + (pinkD ? 337 : 0),
    pinkD && cotXanh ? baseHong + neCot(doChu(c.hong, vN, coHong).cot, pinkPenX, cotXanh, greenPenX, 2 * ONG + 14) : -Infinity,
    serifD ? neXanh(serifD, ONG + 6) : -Infinity,
    ...nhoDs.map((d) => neXanh(d, ONG + 8)), ...damDs.map((d) => neXanh(d, ONG - 12)),
  );
  if (greenD) gom(greenLeft, greenRight, baseXanh - greenD.tren - ONG, baseXanh + greenD.duoi + ONG);
  // chữ nhẹ 400 (in) đứng trước neon xanh
  const nheDs: Dong[] = [];
  const baseNhe = baseXanh - 102;
  if (c.nhe.length) {
    const gap = 0.2 * coNhe;
    const ds = c.nhe.map((w) => doInk(w, vNhe, coNhe));
    const tong = ds.reduce((t, d) => t + d.rong, 0) + gap * (ds.length - 1);
    let x = (c.xanh ? greenLeft - 18 : (c.serif ? serifRight : 0)) - tong;
    c.nhe.forEach((w, i) => {
      const d = ds[i]; const inkL = x; const inkR = inkL + d.rong;
      nheDs.push({ s: w, v: vNhe, co: coNhe, inkL, inkR, penX: inkL - d.trai, base: baseNhe, tren: d.tren, duoi: d.duoi, start: 34 + i * 2, lop: 4 });
      gom(inkL, inkR, baseNhe - d.tren, baseNhe + d.duoi);
      x = inkR + gap;
    });
  }
  if (!Number.isFinite(minX)) throw new Error("NeonBongBong: không có mảnh chữ nào để vẽ");
  // tách từng ký tự cho hai từ neon, giữ kerning theo advance của chuỗi
  const tachNeon = (str: string, v: TenVai, co: number, pen: number, baseStart: number) => {
    const segs = tachKy(str); const ra: { ch: string; penX: number; start: number }[] = [];
    let ci = 0;
    for (let j = 0; j < segs.length; j++) {
      const ch = segs[j];
      if (/^\s$/.test(ch)) continue;
      const pre = segs.slice(0, j).join("");
      const penRel = pre ? doChu(pre, v, co).rong : 0;
      ra.push({ ch, penX: pen + penRel, start: baseStart + ci * 1.6 });
      ci++;
    }
    return ra;
  };
  const hongChars = c.hong ? tachNeon(c.hong, vN, coHong, pinkPenX, 0) : [];
  const xanhChars = c.xanh ? tachNeon(c.xanh, vN, coXanh, greenPenX, 13) : [];
  const W = maxX - minX; const H = maxY - minY;
  const f = Math.min(rong / W, cao / H);
  if (!(f > 0) || !Number.isFinite(f)) throw new Error(`NeonBongBong: hộp ${rong}x${cao} quá nhỏ cho khối chữ ${Math.round(W)}x${Math.round(H)}`);
  const nhoNhat = Math.min(...[coHong, coXanh, ...(c.serif ? [coSerif] : []), ...(c.nho.length ? [coNho] : []), ...(c.damNghieng.length ? [coDam] : []), ...(c.nhe.length ? [coNhe] : [])]) * f;
  if (nhoNhat < 30) throw new Error(`NeonBongBong: chữ nhỏ nhất chỉ còn ${nhoNhat.toFixed(0)} px trong hộp ${rong}x${cao}; thêm «|» để xuống dòng, bớt chữ hoặc nới hộp`);
  return {
    f, W, H, minX, minY, serifD, nhoDs, damDs, nheDs, hong: hongChars, xanh: xanhChars,
    coHong, coXanh, baseHong, baseXanh,
  };
};
export type NeonBongBongProps = { /** từ xanh vào trễ thêm mấy khung */ xanhTre?: number; /** máy lùi: [khung bắt đầu, số khung] */ thu?: readonly [number, number];
  /** câu bất kỳ, tối đa 4 dòng ngăn bằng «|»: dòng đầu neon hồng; dòng kế: chữ đầu serif to + chữ sau nhỏ;
   *  dòng giữa nghiêng đậm; dòng cuối: chữ nhẹ + từ cuối neon xanh. Câu một dòng tự chia. */
  cau: string; hop: HopChu; bd: number; kt?: number;
  /** màu ống neon, mặc định #EE3BC4 và #35FF2B của gốc */
  mauHong?: string; mauXanh?: string;
  /** chữ trắng có bóng không; mặc định true (bản gốc bóng xám mềm 0,5,10 đậm 0,3) */
  bong?: boolean;
};
export const NeonBongBong: React.FC<NeonBongBongProps> = ({ cau, hop, bd, kt, xanhTre = 0, thu = [47, 15], mauHong = HONG, mauXanh = XANH, bong = true }) => {
  const idN = useId().replace(/[^a-zA-Z0-9]/g, "");
  const khung = useCurrentFrame();
  const { fps } = useVideoConfig();
  const san = useFontSan();
  const { rong, cao } = hop;
  const bo = useMemo(() => (san ? tinhBo092(cau, rong, cao) : null), [san, cau, rong, cao]);
  if (!san || !bo) return null;
  const k = ((khung - bd) * 30) / fps;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  if (k < 0) return null;
  const { f, W, H, minX, minY } = bo;
  const alX = hop.can === "giua" ? (hop.rong - W * f) / 2 : hop.can === "phai" ? hop.rong - W * f : 0;
  const alY = hop.dung === "duoi" ? hop.cao - H * f : hop.dung === "giua" ? (hop.cao - H * f) / 2 : 0;
  const ox = hop.x + alX - minX * f;
  const oy = hop.y + alY - minY * f;
  const X = (x: number) => ox + x * f;
  const Y = (y: number) => oy + y * f;
  const cx = hop.x + alX + (W * f) / 2;
  const cy = hop.y + alY + (H * f) / 2;
  // máy lùi mạnh sau khi chữ vào xong: co 1 → 0,68 trong 16 khung như gốc (18.6-19.1 s)
  const tiLe = 1 - 0.32 * suon(kep((k - thu[0]) / thu[1]));
  const raOff = 9; const raDai = 9;
  const veTrang = (d: Dong, i: string) => {
    const k0 = k - d.start;
    if (k0 < 0) return null;
    const vao: Vao = { ...VAO_TRANG, D: VAO_TRANG.D * f };
    const st0 = trangThai({ k: k0, vao });
    if (!st0) return null;
    let st: TrangThai = st0;
    if (ktK !== undefined) {
      const t = (k - ktK - raOff) / raDai;
      if (t >= 1) return null;
      if (t > 0) st = { ...st, duc: st.duc * (1 - t), nhoeX: st.nhoeX + 14 * t * f, nhoeY: st.nhoeY + 14 * t * f };
    }
    const m: Mieng = { s: d.s, vai: d.v, co: d.co * f, ton: "trang", x: 0, y: 0, hang: 0, soTu: 1, vao };
    const b: Bong | null = bong ? [1 * f, 5 * f, 9 * f, 0.3] : null;
    return <VeLop key={i} m={m} s={st} bong={b} lop="ca" x={X(d.penX)} y={Y(d.base)} cuonY={0} duc={1} tam={[0, 0]} />;
  };
  const veNeon = (ch: { ch: string; penX: number; start: number }, i: string, coGoc: number, base: number, mau: string, raLech: number, raDaiN: number) => {
    const k0 = k - ch.start;
    if (k0 < 0) return null;
    let con = tra(NEON_CON, k0);
    let nhoe = tra(NEON_BLUR, k0);
    let duc = Math.min(1, 0.15 + (0.85 * Math.min(1, k0 / 5)));
    if (ktK !== undefined) {
      const t = (k - ktK - raLech) / raDaiN;
      if (t >= 1) return null;
      if (t > 0) { duc *= 1 - t; nhoe += 26 * t; con *= 1 - 0.3 * t; }
    }
    const co = coGoc * f;
    return <OngNeon key={i} id={`${idN}-${i}`} ch={ch.ch} vai={vai("nraNeon")} co={co} x={X(ch.penX)} y={Y(base)} ong={ONG * f} trong={ONG_TRONG * f} mau={mau} loi={tronMau(mau, "#FFFFFF", 0.1)} nhoe={nhoe * f} duc={duc} dy={con * f} f={f} />;
  };
  return (
    <div style={{ position: "absolute", inset: 0, transformOrigin: `${cx}px ${cy}px`, transform: `translateY(${(bo.xanh.length ? dayCum(k) * f : 0).toFixed(2)}px) scale(${tiLe.toFixed(4)})` }}>
      {bo.hong.map((c, i) => veNeon(c, `h${i}`, bo.coHong, bo.baseHong, mauHong, 0, 18))}
      {bo.serifD ? veTrang(bo.serifD, "s") : null}
      {bo.nhoDs.map((d, i) => veTrang(d, `n${i}`))}
      {bo.damDs.map((d, i) => veTrang(d, `d${i}`))}
      {bo.nheDs.map((d, i) => veTrang(d, `l${i}`))}
      {/* ống xanh đè chân dòng nghiêng như gốc */}
      {bo.xanh.map((c, i) => veNeon({ ...c, start: c.start + xanhTre }, `x${i}`, bo.coXanh, bo.baseXanh, mauXanh, 12, 7))}
    </div>
  );
};
/* ========================================================================
 * 2. script-headline-behind-person (017 «Some / Homes», 096 «Thank you / to every client»)
 * Bản đỏ (017): sans 800 cao hoa 145 trượt từ phải vào 552 px, 500-570 ms, nhoè ngang 60-80;
 * thư pháp cao hoa 235 rộng 820 từ trái vào 750 px, bắt đầu #8C1022, khép giãn 0,15em→0 và
 * sáng dần #FF9DB6 trong +330..+670 ms; viền đỏ 2,5 px, quầng 12 px #D01038 + 65 px #5A0015.
 * Ra mờ 200 ms cùng lúc. Máy lùi nhẹ 1→0,82.
 * Bản trắng (096): thư pháp Luxurious Script trắng cỡ 296 sau đầu, cả khối trượt phải vào, phóng 0,88→1, nghiêng
 * -8→+1,9→-1,55→0, quầng trắng mềm; sans mảnh Inter Tight 350 cỡ 98 trước người, từng từ trồi lên; cắt cứng rồi phụ đề từng từ.
 * ======================================================================== */
// Bản đỏ đo lại 29/12 trên từng chữ cái ở đủ 30 hình/giây: mọi chữ bay cùng một đường, chữ sau vào trễ hơn chữ trước
// («Some» 0,33 khung mỗi chữ kể từ trái, «Homes» 0,9 khung mỗi chữ kể từ phải), nên lúc bay chữ thưa rồi tự khép lại.
const BAY_SANS = [592, 422, 319, 241, 189, 145, 111, 84, 63, 46, 33, 22, 14, 8, 3, 0];
const BAY_SCRIPT = [1050, 800, 602, 462, 352, 268, 207, 158, 122, 92, 66, 46, 32, 20, 12, 6, 2, 0];
const TRE_SANS = 0.33; const TRE_SCRIPT = 0.9;
const RO_SANS = [0.75, 0.82, 0.86, 0.88, 0.91, 0.92, 0.94, 0.95, 0.96, 0.97, 0.98, 0.985, 0.99, 0.995, 1];
/** Nửa bề rộng vùng đã bật sáng, phần của bề ngang chữ thư pháp; tâm 0,54. */
const SANG = [0, 0, 0, 0, 0, 0, 0, 0.05, 0.11, 0.17, 0.25, 0.33, 0.41, 0.48, 0.55, 0.65, 0.8];
/** Máy lùi, tính theo khung trước/sau lúc bắt đầu tắt (−8 … +5): càng về cuối càng nhanh. */
const LUI = [1, 0.996, 0.994, 0.9917, 0.9885, 0.985, 0.981, 0.975, 0.968, 0.96, 0.949, 0.935, 0.91, 0.885];
const LUI_CHOT = [1.112, 1.087, 1.067, 1.0528, 1.041, 1.031, 1.0233, 1.017, 1.012, 1.008, 1.0043, 1.002, 1];
const TAT_CHOT = 13;
const luiMay = (k: number, kt?: number) => {
  if (kt === undefined) return Math.max(0.95, 1.02 - 0.0011 * k);
  const u = k - kt + 8;
  return u >= 0 ? tra(LUI, u) : 1 + 0.0011 * Math.min(60, -u);
};
/** Quãng còn phải bay và độ nhoè ngang (màn trập 0,6 khung, chữ thư pháp 0,4) của một chữ. */
const bay = (b: readonly number[], k: number, trap = 0.6) => {
  const q = (t: number) => (t < 0 ? b[0] + (b[0] - b[1]) * -t : tra(b, t));
  const nhoe = trap * Math.abs(q(k - 0.5) - q(k + 0.5)) / Math.sqrt(12);
  return { con: q(k), nhoe: nhoe < 0.6 ? 0 : nhoe };
};
// Bản trắng đo lại 29/12 trên từng khung (1058 → 1093 của clip gốc): cả dòng thư pháp là một khối cứng, chỉ dòng nhỏ mới vào từng từ.
const TRANG_X = [560, 400, 295, 223, 191, 164, 139, 119, 98, 83.5, 73.5, 62, 50, 40, 30, 21, 13, 8, 3, -1, -4, -6, -7, -8, -8, -7.5, -7, -5.5, -4.5, -3, -2, -1, 0];
const TRANG_Y = [14, 13, 12, 12, 11, 11, 10, 8, 7, 7, 3, 0, -1, -3, -4, -4.5, -4.5, -3, -1.5, -1, 0];
/** Độ nghiêng (độ): vào ngửa lên, vượt qua phía kia +1,9 rồi lắc lại −1,55 mới đứng. */
const TRANG_XOAY = [-8, -6.5, -5.5, -4.5, -3.2, -1.7, -1.25, -0.6, 0.23, 1.16, 1.44, 1.79, 1.87, 1.92, 1.78, 1.38, 1.06, 0.4, 0, -0.55, -0.8, -1.23, -1.5, -1.55, -1.55, -1.55, -1.3, -1.2, -0.9, -0.65, -0.4, -0.15, 0];
const TRANG_CO = [0.88, 0.88, 0.88, 0.88, 0.88, 0.88, 0.881, 0.881, 0.885, 0.915, 0.965, 0.995, 1.007, 1.011, 1.009, 1.005, 1.001, 1];
const TRANG_XIEN = [0, 0, 0, 0, 0, 0, 0, 0, 0, -0.02, -0.045, -0.045, -0.035, -0.031, -0.024, -0.018, -0.011, 0];
const TRANG_NHOE = [36, 30, 20, 15, 12, 11, 9, 9, 7.7, 7, 6.2, 5.9, 4.7, 3.9, 3.4, 2.6, 2, 1, 0];
/** Từ nhỏ trồi lên: mọi từ đi chung đường này, chỉ khác lúc bắt đầu. */
const TROI_NHO = [373, 219, 136, 90, 58, 36, 22, 11, 5, 1, 0];
/** Lúc ba từ đầu bắt đầu trồi (khung 30 hình/giây từ bd); từ sau nữa cách 4,4 khung. */
const MOC_NHO = [13.2, 16.4, 22];
/** Phụ đề đổi từng từ sau khi cụm chính cắt. */
const TROI_PD = [63, 38, 21, 11, 5, 2, 1, 0];
const mauRgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", ""); const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const tronMau = (a: string, b: string, t: number) => {
  const [r1, g1, b1] = mauRgb(a); const [r2, g2, b2] = mauRgb(b); const k = kep(t);
  const h = (x: number) => Math.round(x).toString(16).padStart(2, "0");
  return `#${h(r1 + (r2 - r1) * k)}${h(g1 + (g2 - g1) * k)}${h(b1 + (b2 - b1) * k)}`;
};
type Script2 = { s: string; v: TenVai; co: number; penX: number; inkL: number; inkR: number; base: number; tren: number; duoi: number; NX: number };
type Bo2 = {
  bienThe: "do" | "trang"; f: number; W: number; H: number; minX: number; minY: number;
  sansD: Dong | null; scriptD: Script2 | null; scriptT: Script2 | null; nhoDs: Dong[];
};
const chia2 = (cau: string, bienThe: "do" | "trang"): [string, string] => {
  const raw = cau.normalize("NFC").split("|").map((d) => d.trim()).filter((d) => sach(d).length);
  if (raw.length === 0) throw new Error("ChuScriptSauDau: câu rỗng; nhập 2 dòng ngăn bằng «|», ví dụ «Vài|ngôi nhà»");
  if (raw.length > 2) throw new Error(`ChuScriptSauDau: ${raw.length} dòng, tối đa 2 dòng (ngăn bằng «|»); gộp bớt hoặc gọi hai lần`);
  if (raw.length === 2) return [tuTrong(sach(raw[0])).join(" "), tuTrong(sach(raw[1])).join(" ")];
  const w = tuTrong(sach(raw[0]));
  if (w.length === 1) return bienThe === "do" ? ["", w[0]] : [w[0], ""];
  const k = Math.max(1, Math.floor(w.length / 2));
  return [w.slice(0, k).join(" "), w.slice(k).join(" ")];
};
const tinhBo2 = (cau: string, bienThe: "do" | "trang", rong: number, cao: number): Bo2 => {
  const [d0, d1] = chia2(cau, bienThe);
  if (!d0 && !d1) throw new Error("ChuScriptSauDau: không có chữ nào để vẽ");
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const gom = (x0: number, x1: number, y0: number, y1: number) => { minX = Math.min(minX, x0); maxX = Math.max(maxX, x1); minY = Math.min(minY, y0); maxY = Math.max(maxY, y1); };
  const bo: Bo2 = { bienThe, f: 0, W: 0, H: 0, minX: 0, minY: 0, sansD: null, scriptD: null, scriptT: null, nhoDs: [] };
  const vSans = vai("nraPop8"), vScr = vai("nraScript"), vNhe = vai("nraGrot35"), vLux = vai("nraLux");
  if (bienThe === "do") {
    const NS = 1.18;
    let sansR = 0;
    if (d0) {
      const co = coCap(vSans, 145);
      const d = doInk(d0, vSans, co);
      bo.sansD = { s: d0, v: vSans, co, inkL: 0, inkR: d.rong, penX: -d.trai, base: 0, tren: d.tren, duoi: d.duoi, start: 0, lop: 0 };
      sansR = d.rong; gom(0, d.rong, -d.tren, d.duoi);
    }
    if (d1) {
      const co = (100 * 235) / doInk(d1, vScr, 100).tren;
      const d = doInk(d1, vScr, co);
      const wScr = d.rong * NS;
      const right = d0 ? sansR + 17 : wScr;
      const left = right - wScr;
      const base = 162;
      const penX = left - d.trai * NS;
      bo.scriptD = { s: d1, v: vScr, co, penX, inkL: left, inkR: right, base, tren: d.tren, duoi: d.duoi, NX: NS };
      gom(left, right, base - d.tren, base + d.duoi);
    }
  } else {
    // cỡ theo số đo gốc: thư pháp 296, sans 98, chân dòng nhỏ dưới chân thư pháp 179
    if (d0) {
      const co = 296; const d = doInk(d0, vLux, co);
      bo.scriptT = { s: d0, v: vLux, co, penX: -d.trai, inkL: 0, inkR: d.rong, base: 0, tren: d.tren, duoi: d.duoi, NX: 1 };
      gom(0, d.rong, -d.tren, d.duoi);
    }
    if (d1) {
      const words = tuTrong(d1); const rongTren = bo.scriptT ? bo.scriptT.inkR : 794;
      const kheIt = 0.26; const kheGoc = 1.03; // khe từ của gốc thoáng 1,03 cỡ chữ; câu dài thì bóp dần, không vượt bề ngang dòng trên
      let co = 98; let ds = words.map((w) => doInk(w, vNhe, co));
      const can = ds.reduce((t, d) => t + d.rong, 0) + kheIt * co * (words.length - 1);
      if (can > rongTren) { co *= rongTren / can; ds = words.map((w) => doInk(w, vNhe, co)); }
      const sum = ds.reduce((t, d) => t + d.rong, 0);
      const gap = words.length > 1 ? Math.min(kheGoc * co, (rongTren - sum) / (words.length - 1)) : 0;
      let x = (rongTren - sum - gap * (words.length - 1)) / 2;
      const base = bo.scriptT ? 179 : 0;
      words.forEach((w, i) => {
        const d = ds[i];
        bo.nhoDs.push({ s: w, v: vNhe, co, inkL: x, inkR: x + d.rong, penX: x - d.trai, base, tren: d.tren, duoi: d.duoi, start: MOC_NHO[i] ?? 22 + (i - 2) * 4.4, lop: 5 });
        gom(x, x + d.rong, base - d.tren, base + d.duoi);
        x += d.rong + gap;
      });
    }
  }
  if (!Number.isFinite(minX)) throw new Error("ChuScriptSauDau: không có mảnh chữ nào để vẽ");
  const W = maxX - minX; const H = maxY - minY;
  const f = Math.min(rong / W, cao / H);
  if (!(f > 0) || !Number.isFinite(f)) throw new Error(`ChuScriptSauDau: hộp ${rong}x${cao} quá nhỏ cho khối chữ ${Math.round(W)}x${Math.round(H)}`);
  const coNhoNhat = Math.min(...[
    ...(bo.sansD ? [bo.sansD.co] : []), ...(bo.scriptD ? [bo.scriptD.co] : []), ...(bo.scriptT ? [bo.scriptT.co] : []), ...bo.nhoDs.map((d) => d.co),
  ]) * f;
  if (coNhoNhat < 30) throw new Error(`ChuScriptSauDau: chữ nhỏ nhất chỉ còn ${coNhoNhat.toFixed(0)} px trong hộp ${rong}x${cao}; bớt chữ, thêm «|» hoặc nới hộp`);
  return { ...bo, f, W, H, minX, minY };
};
/** Bộ lọc SVG: nhoè một trục (sx, sy) rồi quầng hai tầng màu (bản đỏ) hoặc bóng mềm (bản trắng). */
const LocScript: React.FC<{ id: string; sx: number; sy?: number; gan?: string; xa?: string; rGan?: number; rXa?: number; bongMem?: boolean }> = ({ id, sx, sy = 0, gan, xa, rGan = 0, rXa = 0, bongMem }) => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <filter id={id} x="-40%" y="-80%" width="180%" height="260%" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation={`${sx.toFixed(2)} ${sy.toFixed(2)}`} result="chu" />
      {gan && xa ? (
        <>
          <feFlood floodColor={gan} result="f1" /><feComposite in="f1" in2="chu" operator="in" result="s1" /><feGaussianBlur in="s1" stdDeviation={rGan.toFixed(2)} result="g1b" /><feComponentTransfer in="g1b" result="g1"><feFuncA type="linear" slope={1.06} /></feComponentTransfer>
          <feFlood floodColor={xa} result="f2" /><feComposite in="f2" in2="chu" operator="in" result="s2" /><feGaussianBlur in="s2" stdDeviation={rXa.toFixed(2)} result="g2b" /><feComponentTransfer in="g2b" result="g2"><feFuncA type="linear" slope={2.04} /></feComponentTransfer>
          <feMerge><feMergeNode in="g2" /><feMergeNode in="g1" /><feMergeNode in="chu" /></feMerge>
        </>
      ) : bongMem ? <feDropShadow in="chu" dx="0" dy="3" stdDeviation="6" floodColor="#000000" floodOpacity="0.28" /> : null}
    </filter>
  </svg>
);
export type ChuScriptSauDauProps = {
  /** 2 dòng ngăn bằng «|» (hoặc 1 dòng tự chẻ đôi). Bản đỏ: dòng đầu sans 800 (Some), dòng sau thư pháp (Homes).
   *  Bản trắng: dòng đầu thư pháp (Thank you), dòng sau sans mảnh (to every client). */
  cau: string; hop: HopChu; bd: number; kt?: number;
  bienThe?: "do" | "trang";
  /** lớp người đã tách; bản đỏ vẽ chữ sau người, bản trắng vẽ thư pháp sau người và dòng nhỏ trước người */
  nguoi?: React.ReactNode;
  /** màu chữ sans bản đỏ (Some) / màu thư pháp bản trắng (Thank you) */
  mau?: string;
  /** màu dòng nhỏ bản trắng */
  mauPhu?: string;
  /** màu thân / quầng gần / quầng xa / viền thư pháp bản đỏ */
  mauScript?: string; mauQuang?: string; mauQuangXa?: string; mauVien?: string;
  /** bản đỏ: các từ nối nhỏ thay nhau trước người («deserve / to / be»), từ cuối tắt cùng cụm chính */
  noi?: ReadonlyArray<{ tu: string; moc: number; /** bản trắng: vào giữa đường trồi, 0 = trồi đủ, 7 = hiện cứng */ tre?: number }>;
  /** bản trắng: khung bắt đầu trồi của từng từ dòng nhỏ, để khớp giọng; bỏ trống thì theo nhịp gốc */
  mocNho?: readonly number[];
  /** bản đỏ: câu chốt sau người («seen in / color»); duoi hiện ở mocDuoi (mặc định sau 2 khung), tắt dần 13 khung từ kt */
  chot?: { tren: string; duoi: string; moc: number; mocDuoi?: number; kt?: number };
};
/** Tách cụm thành từng chữ cái kèm chỗ đặt bút (đã tính giãn chữ, ép ngang chưa tính). */
const tungChu = (cau: string, v: TenVai, co: number) => {
  const ky = tachKy(cau);
  return ky.map((c, i) => ({ c, x: i ? doChu(ky.slice(0, i).join(""), v, co).rong : 0 })).filter((o) => o.c.trim());
};
/** Vệt sáng ngang trên chữ đỏ của câu chốt, đọc ở khung 50 của gốc. */
const RUOT_CHOT = "linear-gradient(93deg,#F2505C 6%,#FFA6C8 26%,#FFA8CC 46%,#FF6672 64%,#FF6A74 78%,#FFA2BE 88%,#F4505C 100%)";
export const ChuScriptSauDau: React.FC<ChuScriptSauDauProps> = ({
  cau, hop, bd, kt, bienThe = "do", nguoi,
  mau, mauPhu = "#FFFFFF", mauScript = "#FFA7C0", mauQuang = "#D01038", mauQuangXa = "#5A0015", mauVien = "#C2203F", noi, chot, mocNho,
}) => {
  const khung = useCurrentFrame(); const { fps } = useVideoConfig(); const san = useFontSan();
  const id = "srs" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const { rong, cao } = hop;
  const bo = useMemo(() => (san ? tinhBo2(cau, bienThe, rong, cao) : null), [san, cau, bienThe, rong, cao]);
  if (!san || !bo) return null;
  const k = ((khung - bd) * 30) / fps;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  if (k < 0) return bienThe === "trang" ? <div style={{ position: "absolute", inset: 0 }}>{nguoi}</div> : null;
  const { f, W, H, minX, minY } = bo;
  const alX = hop.can === "giua" ? (hop.rong - W * f) / 2 : hop.can === "phai" ? hop.rong - W * f : 0;
  const alY = hop.dung === "duoi" ? hop.cao - H * f : hop.dung === "giua" ? (hop.cao - H * f) / 2 : 0;
  const ox = hop.x + alX - minX * f; const oy = hop.y + alY - minY * f;
  const X = (x: number) => ox + x * f; const Y = (y: number) => oy + y * f;
  const cx = hop.x + alX + (W * f) / 2; const cy = hop.y + alY + (H * f) / 2;
  const mauSans = mau ?? "#FFFFFF"; const mauTp = mau ?? "#FEFDFA";
  if (bienThe === "do") {
    const raDai = 6;
    const doi = (moc: number) => ((moc - bd) * 30) / fps;
    const duc = ktK === undefined ? 1 : kep(1 - (k - ktK) / raDai);
    const tam = `${cx + 35 * f}px ${cy + 180 * f}px`; // tâm máy lùi, đo ở (540, 680) của gốc
    const sD = bo.sansD; const sc = bo.scriptD;
    const chuDam = (key: string, s: string, v: TenVai, co: number, x: number, y: number, d: number, bong: Bong | null, b?: { con: number; nhoe: number }) => {
      const st: TrangThai = { x: (b?.con ?? 0) * f, y: 0, nhoeX: (b?.nhoe ?? 0) * f, nhoeY: 0, duc: d, tiLe: 1, xoay: 0, lat: 1, co: 1 };
      const m: Mieng = { s, vai: v, co, ton: { mau: mauSans }, x: 0, y: 0, hang: 0, soTu: 1, vao: VAO_TRANG };
      return <VeLop key={key} m={m} s={st} bong={bong} lop="ca" x={x} y={y} cuonY={0} duc={1} tam={[0, 0]} />;
    };
    /** Một cụm chữ tô ruột vẽ từng chữ cái; bayRa trả chỗ và độ nhoè của chữ thứ i (đếm từ phải). */
    const chuRuot = (key: string, s: string, v: TenVai, co: number, penX: number, y: number, nx: number, kieu: React.CSSProperties, bayRa?: (i: number) => { con: number; nhoe: number }) => {
      const vv = VAI[v]; const { len, xuong, rong: tien } = doChu(s, v, co); const chan = (2 * co - (len + xuong)) / 2 + len;
      const ds = tungChu(s, v, co);
      return ds.map(({ c, x }, i) => {
        const b = bayRa?.(ds.length - 1 - i); const sx = (b?.nhoe ?? 0) * f; const idc = `${id}${key}${i}`;
        return (
          <React.Fragment key={key + i}>
            {sx > 0 ? <svg width="0" height="0" style={{ position: "absolute" }}><filter id={idc} x="-150%" y="-10%" width="400%" height="120%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={`${sx.toFixed(2)} 0.01`} /></filter></svg> : null}
            <span style={{
              position: "absolute", left: penX + (x - LE * co) * nx, top: y - chan, padding: `0 ${LE * co}px`, fontFamily: vv.ho, fontWeight: vv.net, fontSize: co, lineHeight: 2, whiteSpace: "pre",
              transform: `translate(${(-(b?.con ?? 0) * f).toFixed(2)}px,0) scaleX(${nx})`, transformOrigin: "0 0", filter: sx > 0 ? `url(#${idc})` : undefined,
              backgroundSize: `${(tien + 2 * LE * co).toFixed(1)}px 100%`, backgroundPosition: `${(-x).toFixed(1)}px 0`, backgroundRepeat: "no-repeat", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent", ...kieu,
            }}>{c}</span>
          </React.Fragment>
        );
      });
    };
    const some = sD ? tungChu(sD.s, sD.v, sD.co * f).map(({ c, x }, i) => chuDam(`s${i}`, c, sD.v, sD.co * f, X(sD.penX) + x, Y(sD.base), duc * tra(RO_SANS, k), null, bay(BAY_SANS, k - TRE_SANS * i))) : null;
    let homes = null;
    if (sc) {
      const co = sc.co * f; const x0 = X(sc.inkL); const w = (sc.inkR - sc.inkL) * f; const vien = `${(2.5 * f).toFixed(2)}px`;
      const di = (i: number) => bay(BAY_SCRIPT, k - TRE_SCRIPT * i, 0.4);
      const r = tra(SANG, k); const c = x0 + 0.54 * w; const mem = 0.08 * w;
      const mo = r >= 0.79 ? undefined : `linear-gradient(90deg,transparent ${(c - r * w - mem).toFixed(1)}px,#000 ${(c - r * w + mem).toFixed(1)}px,#000 ${(c + r * w - mem).toFixed(1)}px,transparent ${(c + r * w + mem).toFixed(1)}px)`;
      const quang = 0.82 * kep((k - 7) / 6); // quầng lên sau nét sáng
      const chu = (key: string, kieu: React.CSSProperties) => chuRuot(key, sc.s, sc.v, co, X(sc.penX), Y(sc.base), sc.NX, kieu, di);
      homes = (
        <div key="homes" style={{ opacity: duc }}>
          {mo ? <div style={{ position: "absolute", inset: 0, opacity: 0.86 }}>{chu("t", { backgroundImage: "linear-gradient(#8C1022,#8C1022)", WebkitTextStroke: `${vien} #8C1022` })}</div> : null}
          {r > 0 ? <div style={{ position: "absolute", inset: 0, maskImage: mo, WebkitMaskImage: mo }}>{quang > 0 ? <div style={{ position: "absolute", inset: 0, opacity: quang, filter: `url(#${id})` }}>{chu("q", { backgroundImage: `linear-gradient(${mauVien},${mauVien})` })}</div> : null}<div style={{ position: "absolute", inset: 0 }}>
            {chu("l", { backgroundImage: `linear-gradient(95deg,#C2203F 0%,${mauScript} 32%,${mauScript} 64%,#F0566F 100%)`, WebkitTextStroke: `${vien} ${mauVien}` })}
          </div></div> : null}
        </div>
      );
    }
    // từ nối: đổi cứng tại mốc, đứng trước người, cùng máy lùi
    const dangNoi = noi?.filter((o) => doi(o.moc) <= k).at(-1);
    let tuNoi = null;
    if (dangNoi && (ktK === undefined || k < ktK + raDai)) {
      const v = vai("nraPop8"); const s = sach(dangNoi.tu); const co = coX(v, 60) * f; const d = doInk(s, v, co);
      tuNoi = chuDam("noi", s, v, co, cx + 35 * f - (d.trai + d.phai) / 2, Y(337), 1, [0, 3 * f, 7 * f, 0.35]);
    }
    // câu chốt: hiện cứng, to rồi co về trong 12 khung, tắt dần 13 khung
    let cauChot = null;
    if (chot && k >= doi(chot.moc)) {
      const kc = k - doi(chot.moc); const ducC = chot.kt === undefined ? 1 : kep(1 - (k - doi(chot.kt)) / TAT_CHOT);
      const tiLeC = kc < 12 ? tra(LUI_CHOT, kc) : Math.max(0.95, 1 - 0.0007 * (kc - 12));
      const v1 = vai("nraGrot3"); const v2 = vai("nraPop8"); const s1 = sach(chot.tren); const s2 = sach(chot.duoi);
      const vua = (s: string, v: TenVai, xh: number, w: number) => { const co = coX(v, xh); return Math.min(co, (co * w) / doInk(s, v, co).rong) * f; };
      const c1 = vua(s1, v1, 92, 560); const c2 = vua(s2, v2, 128, 640); const d1 = doInk(s1, v1, c1); const d2 = doInk(s2, v2, c2); const xg = cx + 35 * f;
      if (ducC > 0) cauChot = (
        <div style={{ position: "absolute", inset: 0, transformOrigin: `${xg}px ${Y(161)}px`, transform: `scale(${tiLeC.toFixed(4)})`, opacity: ducC }}>
          {chuDam("c1", s1, v1, c1, xg - (d1.trai + d1.phai) / 2, Y(27), 1, null, { con: 0, nhoe: kc < 1 ? 2 : kc < 2 ? 1 : 0 })}
          {k >= doi(chot.mocDuoi ?? chot.moc + (2 * fps) / 30) ? <div style={{ position: "absolute", inset: 0, filter: `url(#${id}c)` }}>{chuRuot("c", s2, v2, c2, xg - (d2.trai + d2.phai) / 2, Y(/[\u0300-\u0309]/.test(s2.normalize("NFD")) ? 188 : 176), 1, { backgroundImage: RUOT_CHOT })}</div> : null}
        </div>
      );
    }
    if (duc <= 0 && !cauChot && !chot) return null;
    const lui = `scale(${luiMay(k, ktK).toFixed(4)})`;
    return (
      <div style={{ position: "absolute", inset: 0 }}>
        <LocScript id={id} sx={0} gan={mauQuang} xa={mauQuangXa} rGan={14 * f} rXa={78 * f} />
        <LocScript id={`${id}c`} sx={0} gan={mauQuang} xa={mauQuangXa} rGan={13 * f} rXa={50 * f} />
        {duc > 0 ? <div style={{ position: "absolute", inset: 0, transformOrigin: tam, transform: lui }}>{homes}{some}</div> : null}
        {cauChot}
        {nguoi}
        {tuNoi ? <div style={{ position: "absolute", inset: 0, transformOrigin: tam, transform: lui }}>{tuNoi}</div> : null}
      </div>
    );
  }
  // bản trắng: 096. Cụm chính cắt cứng ở kt, rồi phụ đề từng từ (noi) thay chỗ trước người.
  const doiT = (moc: number) => ((moc - bd) * 30) / fps;
  const dang = noi?.filter((o) => doiT(o.moc) <= k).at(-1);
  if (ktK !== undefined && k >= ktK) {
    if (!dang) return <div style={{ position: "absolute", inset: 0 }}>{nguoi}</div>;
    const v = vai("nraGrot75"); const chu = sach(dang.tu); const d1 = doInk(chu, v, 109);
    const co = Math.min(109, (109 * 0.92 * W) / d1.rong) * f; const d = doInk(chu, v, co); // từ dài thì co cho vừa bề ngang cụm trên
    const u = k - doiT(dang.moc) + (dang.tre ?? 0);
    const s: TrangThai = { x: 0, y: tra(TROI_PD, u) * f, nhoeX: 0, nhoeY: u < 4 ? 0.17 * Math.abs(tra(TROI_PD, u + 1) - tra(TROI_PD, u)) * f : 0, duc: 1, tiLe: 1, xoay: 0, lat: 1, co: 1 };
    const m: Mieng = { s: chu, vai: v, co, ton: { mau: mauPhu }, x: 0, y: 0, hang: 0, soTu: 1, vao: VAO_TRANG };
    return <div style={{ position: "absolute", inset: 0 }}>{nguoi}<VeLop m={m} s={s} bong={[0, 3 * f, 6 * f, 0.22]} lop="ca" x={cx + 9 * f - (d.trai + d.phai) / 2} y={Y(179)} cuonY={0} duc={1} tam={[0, 0]} /></div>;
  }
  const st = bo.scriptT; let thuPhap = null;
  if (st) {
    const vSc = VAI[st.v]; const co = st.co * f; const { len, xuong } = doChu(st.s, st.v, co);
    const left = X(st.penX) - LE * co; const top = Y(st.base) - (2 * co - (len + xuong)) / 2 - len;
    const khoi = `translate(${(tra(TRANG_X, k) * f).toFixed(2)}px,${(tra(TRANG_Y, k) * f).toFixed(2)}px) rotate(${(tra(TRANG_XOAY, k) + 0.46).toFixed(3)}deg) skewX(${((Math.atan(tra(TRANG_XIEN, k)) * 180) / Math.PI).toFixed(3)}deg) scale(${tra(TRANG_CO, k).toFixed(4)})`;
    // nhoè lệch bên như gốc: đầu dòng nét hơn, cuối dòng nhoè hơn; hết trượt thì vẽ một lớp
    const nhoe = tra(TRANG_NHOE, k) * f; const giua = X((st.inkL + st.inkR) / 2 + tra(TRANG_X, k)); const lan = 160 * f;
    const lop = (loc: string, mat?: string) => (
      <div key={loc} style={{ position: "absolute", inset: 0, maskImage: mat, WebkitMaskImage: mat }}>
        <div style={{ position: "absolute", inset: 0, filter: `url(#${id}${loc})` }}>
          <div style={{ position: "absolute", inset: 0, transformOrigin: `${X((st.inkL + st.inkR) / 2 - 16)}px ${Y(st.base - 46)}px`, transform: khoi }}>
            <span style={{ position: "absolute", left, top, padding: `0 ${LE * co}px`, fontFamily: vSc.ho, fontWeight: vSc.net, fontSize: co, lineHeight: 2, whiteSpace: "pre", color: mauTp }}>{st.s}</span>
          </div>
        </div>
      </div>
    );
    const vat = (a: string, b: string) => `linear-gradient(90deg,${a} ${(giua - lan).toFixed(1)}px,${b} ${(giua + lan).toFixed(1)}px)`;
    thuPhap = nhoe > 0.4 ? [lop("a", vat("#000", "transparent")), lop("b", vat("transparent", "#000"))] : lop("a");
  }
  const nhoNodes = bo.nhoDs.map((d, i) => {
    const u = k - (mocNho?.[i] !== undefined ? doiT(mocNho[i]) : d.start);
    if (u < 0) return null;
    const s: TrangThai = { x: 0, y: tra(TROI_NHO, u) * f, nhoeX: 0, nhoeY: u < 8 ? 0.13 * Math.abs(tra(TROI_NHO, u + 0.5) - tra(TROI_NHO, Math.max(0, u - 0.5))) * (u < 0.5 ? 2 : 1) * f : 0, duc: 1, tiLe: 1, xoay: 0, lat: 1, co: 1 };
    const m: Mieng = { s: d.s, vai: d.v, co: d.co * f, ton: { mau: mauPhu }, x: 0, y: 0, hang: 0, soTu: 1, vao: VAO_TRANG };
    return <VeLop key={`w${i}`} m={m} s={s} bong={null} lop="ca" x={X(d.penX)} y={Y(d.base)} cuonY={0} duc={1} tam={[0, 0]} />;
  });
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        {([["a", 0.38], ["b", 0.9]] as const).map(([ten, muc]) => (
          <filter key={ten} id={id + ten} filterUnits="userSpaceOnUse" x={X(minX) - 200} y={Y(minY) - 250} width={W * f + 1100} height={H * f + 500} colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation={`${(tra(TRANG_NHOE, k) * muc * f).toFixed(2)} 0.01`} result="chu" />
            <feGaussianBlur in="chu" stdDeviation={(26 * f).toFixed(1)} result="q" /><feComponentTransfer in="q" result="quang"><feFuncA type="linear" slope={0.85} /></feComponentTransfer>
            <feMerge><feMergeNode in="quang" /><feMergeNode in="chu" /></feMerge>
          </filter>
        ))}
      </svg>
      {thuPhap}
      {nguoi}
      {nhoNodes}
    </div>
  );
};
/* ========================================================================
 * 3. rgb-converge-script-wipe (107 «Established / Communities»)
 * Chữ thư pháp trắng #FAFAF7→#E2E7E1, rộng 843, cao E 220, chân y 845, sau người; từ phụ sans
 * nghiêng 600 cao hoa 39, chân cách 43, canh phải trong lòng chữ (x 620-911). Bóng 0/5/8 đen 0.35.
 * Vào: mặt nạ mềm 100 px quét trái→phải 370 ms; ba kênh đỏ/lục/lam blend screen, lệch ±13 px về 0
 * trong 250 ms mỗi ký tự; từ phụ mờ 170 ms. Giữ đứng yên. Ra: đảo cú vào, quét trái→phải 430 ms,
 * lệch tới ±15 px, từ phụ ra trước. Cảnh thử: t-san (sàn bê tông sáng ngang nền gốc).
 * ======================================================================== */
type Bo3 = {
  f: number; W: number; H: number; minX: number; minY: number;
  sc: { s: string; v: TenVai; co: number; penX: number; inkL: number; inkR: number; base: number; tren: number; duoi: number };
  phu: Dong | null;
};
const chia3 = (cau: string): [string, string] => {
  const raw = cau.normalize("NFC").split("|").map((d) => d.trim()).filter((d) => sach(d).length);
  if (raw.length === 0) throw new Error("ChuRgbQuet: câu rỗng; nhập «Cộng đồng|Khu phố»");
  if (raw.length > 2) throw new Error(`ChuRgbQuet: ${raw.length} dòng, tối đa 2 dòng (ngăn bằng «|»); bớt dòng hoặc gọi hai lần`);
  const a = tuTrong(sach(raw[0])).join(" ");
  const b = raw.length === 2 ? tuTrong(sach(raw[1])).join(" ") : "";
  return [a, b];
};
const tinhBo3 = (cau: string, rong: number, cao: number): Bo3 => {
  const [a, b] = chia3(cau);
  const vScr = vai("nraScript"), vPhu = vai("nraGrot6N");
  const coScr = (100 * 220) / doInk(a, vScr, 100).tren;
  const dScr = doInk(a, vScr, coScr);
  const sc = { s: a, v: vScr, co: coScr, penX: -dScr.trai, inkL: 0, inkR: dScr.rong, base: 0, tren: dScr.tren, duoi: dScr.duoi };
  let minX = sc.inkL, maxX = sc.inkR, minY = -dScr.tren, maxY = dScr.duoi;
  let phu: Dong | null = null;
  if (b) {
    const coPhu = coCap(vPhu, 39);
    const d = doInk(b, vPhu, coPhu);
    const inkR = Math.max(d.rong, sc.inkR - 57); // chừa 57 px bên phải như gốc
    const inkL = inkR - d.rong;
    const base = 43;
    phu = { s: b, v: vPhu, co: coPhu, inkL, inkR, penX: inkL - d.trai, base, tren: d.tren, duoi: d.duoi, start: 0, lop: 5 };
    minX = Math.min(minX, inkL); maxX = Math.max(maxX, inkR);
    maxY = Math.max(maxY, base + d.duoi); minY = Math.min(minY, base - d.tren);
  }
  const W = maxX - minX; const H = maxY - minY;
  const f = Math.min(rong / W, cao / H);
  if (!(f > 0) || !Number.isFinite(f)) throw new Error(`ChuRgbQuet: hộp ${rong}x${cao} quá nhỏ cho khối chữ ${Math.round(W)}x${Math.round(H)}`);
  const coNho = Math.min(coScr, ...(phu ? [phu.co] : [])) * f;
  if (coNho < 30) throw new Error(`ChuRgbQuet: chữ nhỏ nhất chỉ còn ${coNho.toFixed(0)} px trong hộp ${rong}x${cao}; bớt chữ hoặc nới hộp`);
  return { f, W, H, minX, minY, sc, phu };
};
export type ChuRgbQuetProps = {
  /** 2 dòng ngăn bằng «|»: dòng trên thư pháp lớn (trắng), dòng dưới sans nghiêng nhỏ canh phải dưới (từ phụ).
   *  1 dòng thì chỉ có chữ thư pháp. */
  cau: string; hop: HopChu; bd: number; kt?: number;
  mauPhu?: string;
  /** độ lệch kênh đỏ/lam lúc vào, px (mặc định 13) và lúc ra (mặc định 15) */
  lech?: number; lechRa?: number;
};
export const ChuRgbQuet: React.FC<ChuRgbQuetProps> = ({ cau, hop, bd, kt, mauPhu = "#FFFFFF", lech = 13, lechRa = 15 }) => {
  const khung = useCurrentFrame(); const { fps } = useVideoConfig(); const san = useFontSan();
  const { rong, cao } = hop;
  const bo = useMemo(() => (san ? tinhBo3(cau, rong, cao) : null), [san, cau, rong, cao]);
  if (!san || !bo) return null;
  const k = ((khung - bd) * 30) / fps;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  const kRa = ktK === undefined ? Infinity : ktK;
  if (k < 0) return null;
  const { f, W, H, minX, minY, sc, phu } = bo;
  const alX = hop.can === "giua" ? (hop.rong - W * f) / 2 : hop.can === "phai" ? hop.rong - W * f : 0;
  const alY = hop.dung === "duoi" ? hop.cao - H * f : hop.dung === "giua" ? (hop.cao - H * f) / 2 : 0;
  const blockL = hop.x + alX; const blockT = hop.y + alY;
  const ox = blockL - minX * f; const oy = blockT - minY * f;
  const X = (x: number) => ox + x * f; const Y = (y: number) => oy + y * f;
  const BAT_DAU = 9; // 300 ms
  const DAI_VAO = 11; // 370 ms
  const DAI_RA = 13; // 430 ms
  const DAI_PHU = 5; // 170 ms
  const kết = (t: number) => kep(t);
  if (k < BAT_DAU) return null;
  const dangRa = k >= kRa;
  const pLo = dangRa ? kết((k - kRa) / DAI_RA) : kết((k - BAT_DAU) / DAI_VAO);
  if (dangRa && pLo >= 1) return null;
  const sL = (dangRa ? lechRa * pLo : lech * (1 - kết((k - BAT_DAU) / 13))) * f;
  const pad = Math.ceil((110 + lechRa) * f);
  const Wl = W * f + pad * 2; const Hl = H * f + pad * 2;
  const soft = 100 * f;
  const front = -soft / 2 + pLo * (Wl + soft);
  const mauNen = dangRa
    ? `linear-gradient(90deg, transparent 0px, transparent ${(front - soft / 2).toFixed(1)}px, #000 ${(front + soft / 2).toFixed(1)}px, #000 100%)`
    : `linear-gradient(90deg, #000 0px, #000 ${(front - soft / 2).toFixed(1)}px, transparent ${(front + soft / 2).toFixed(1)}px, transparent 100%)`;
  const co = sc.co * f;
  const vSc = VAI[sc.v];
  const { len, xuong } = doChu(sc.s, sc.v, co);
  const chan = (2 * co - (len + xuong)) / 2 + len;
  const penL = X(sc.penX) - blockL + pad; // local trong khung mask
  const topL = Y(sc.base) - chan - blockT + pad;
  const tu: React.CSSProperties = {
    display: "inline-block", padding: `0 ${LE * co}px`, fontFamily: vSc.ho, fontWeight: vSc.net, fontStyle: "normal",
    fontSize: co, lineHeight: 2, letterSpacing: `${vSc.gian}em`, whiteSpace: "pre",
  };
  const lop = (kênh: "do" | "luc" | "lam", dx: number) => {
    const [a1, b1] = kênh === "do" ? [250, 225] : kênh === "luc" ? [250, 237] : [247, 225];
    const i1 = kênh === "do" ? 0 : kênh === "luc" ? 1 : 2;
    const rgb = (v: number) => { const c = [0, 0, 0]; c[i1] = v; return `rgb(${c[0]},${c[1]},${c[2]})`; };
    return (
      <div key={kênh} style={{ position: "absolute", left: penL, top: topL, transform: `translateX(${dx.toFixed(2)}px)`, mixBlendMode: "screen" }}>
        <span style={{ ...tu, backgroundImage: `linear-gradient(90deg,${rgb(a1)} 0%,${rgb(b1)} 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent" }}>{sc.s}</span>
      </div>
    );
  };
  const subDuc = phu ? (dangRa ? 1 - kết((k - kRa) / DAI_PHU) : kết((k - 10) / 5)) : 0;
  const subNode = phu && subDuc > 0 ? (() => {
    const st: TrangThai = { x: 0, y: 0, nhoeX: 0, nhoeY: 0, duc: subDuc, tiLe: 1, xoay: 0, lat: 1, co: 1 };
    const m: Mieng = { s: phu.s, vai: phu.v, co: phu.co * f, ton: { mau: mauPhu }, x: 0, y: 0, hang: 0, soTu: 1, vao: VAO_TRANG };
    return <VeLop m={m} s={st} bong={[0, 2 * f, 4 * f, 0.3]} lop="ca" x={X(phu.penX)} y={Y(phu.base)} cuonY={0} duc={1} tam={[0, 0]} />;
  })() : null;
  const softShadow = Math.max(0, 8 * f * 0.55);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{
        position: "absolute", left: blockL - pad, top: blockT - pad, width: Wl, height: Hl,
        isolation: "isolate", maskImage: mauNen, WebkitMaskImage: mauNen,
      }}>
        <div style={{ position: "absolute", left: penL, top: topL, transform: `translate(0px, ${(5 * f).toFixed(2)}px)`, opacity: 0.35, filter: `blur(${softShadow.toFixed(2)}px)` }}>
          <span style={{ ...tu, color: "#000" }}>{sc.s}</span>
        </div>
        {lop("do", sL)}
        {lop("luc", 0)}
        {lop("lam", -sL)}
      </div>
      {subNode}
    </div>
  );
};
/* ========================================================================
 * 4. quote-soft-wipe-halo (095 «From everyone who has been given / much, much will be demanded.» / Luke 12:48)
 * Chữ sans 400 cỡ ~53 (cao hoa 38), giãn -0,04em, canh giữa, trắng #FFFFFF; chân cách 63 px (1,2),
 * nguồn nghiêng 500 cách 77 px. Nền tối 45% trong 1300 ms. Mặt nạ mép mềm 130 px: dòng 1 400 ms,
 * dòng 2 400 ms nối tiếp, nguồn nghiêng 870 ms chạy song song (+100 ms). Quầng trắng 7 px 0,7 và
 * 50 px lên 0,5 (đỉnh +1100..+1300 ms) rồi lắng còn 0,2 trong 700 ms. Giữ ~2,4 s; ra bằng cú lia nhoè
 * 200 ms, xoay -5°, kéo xuống >150 px. Cảnh thử: t-ngoai (tường sáng trên đầu), dim 45% lên nền.
 * Việt hoá: line-height 1,3 (yêu cầu mục 11), chữ nguồn cùng cỡ nghiêng.
 * ======================================================================== */
type DongQ = { s: string; v: TenVai; co: number; penX: number; base: number; tren: number; duoi: number; rong: number; start: number; dur: number };
type Bo4 = { f: number; W: number; H: number; minX: number; minY: number; lines: DongQ[] };
const chia4 = (cau: string): { quote: string[]; nguon: string } => {
  const raw = cau.normalize("NFC").split("|").map((d) => d.trim()).filter((d) => sach(d).length);
  if (raw.length === 0) throw new Error("QuoteQuangQuet: câu rỗng; nhập «dòng trích | dòng trích | nguồn»");
  if (raw.length > 4) throw new Error(`QuoteQuangQuet: ${raw.length} dòng, tối đa 4 (3 dòng trích + 1 dòng nguồn); bớt dòng hoặc gọi hai lần`);
  const s = raw.map((d) => tuTrong(sach(d)).join(" "));
  const quote = s.length >= 3 ? s.slice(0, -1) : s;
  // câu trích luôn có ngoặc kép cong như gốc; người viết đã gõ sẵn thì thôi
  const boc = quote.map((d, i) => `${i === 0 && !/^["“]/.test(d) ? "“" : ""}${d}${i === quote.length - 1 && !/["”]$/.test(d) ? "”" : ""}`.replace(/^"/, "“").replace(/"$/, "”"));
  return { quote: boc, nguon: s.length >= 3 ? s[s.length - 1] : "" };
};
const tinhBo4 = (cau: string, rong: number, cao: number): Bo4 => {
  const { quote, nguon } = chia4(cau);
  const vQ = vai("nraQuote"), vN = vai("nraQuoteN");
  const coQ = coCap(vQ, 38);
  const coN = coCap(vN, 38);
  const ds: Array<{ s: string; v: TenVai; co: number; base: number; start: number; dur: number }> = [];
  let base = 0;
  quote.forEach((s, i) => {
    if (i > 0) base += 1.14 * coQ;
    ds.push({ s, v: vQ, co: coQ, base, start: -3 + i * 9, dur: 12 });
  });
  if (nguon) {
    base += 1.3 * coN;
    ds.push({ s: nguon, v: vN, co: coN, base, start: 0, dur: 22 });
  }
  let minY = Infinity, maxY = -Infinity, W = 0;
  const lines: DongQ[] = ds.map((d) => {
    const k = doInk(d.s, d.v, d.co);
    const penX = -(k.trai + k.phai) / 2;
    minY = Math.min(minY, d.base - k.tren); maxY = Math.max(maxY, d.base + k.duoi); W = Math.max(W, k.rong);
    return { s: d.s, v: d.v, co: d.co, penX, base: d.base, tren: k.tren, duoi: k.duoi, rong: k.rong, start: d.start, dur: d.dur };
  });
  const minX = -W / 2; const H = maxY - minY;
  const f = Math.min(1.3, rong / W, cao / H);
  if (!(f > 0) || !Number.isFinite(f)) throw new Error(`QuoteQuangQuet: hộp ${rong}x${cao} quá nhỏ cho khối chữ ${Math.round(W)}x${Math.round(H)}`);
  const coNho = Math.min(...lines.map((l) => l.co)) * f;
  if (coNho < 30) throw new Error(`QuoteQuangQuet: chữ nhỏ nhất chỉ còn ${coNho.toFixed(0)} px trong hộp ${rong}x${cao}; bớt chữ hoặc nới hộp`);
  return { f, W, H, minX, minY, lines };
};
export type QuoteQuangQuetProps = {
  /** các dòng ngăn bằng «|»: 1-2 dòng là trích (1 dòng thì không có nguồn), từ 3 dòng trở lên thì dòng cuối là nguồn in nghiêng */
  cau: string; hop: HopChu; bd: number; kt?: number;
  /** độ tối nền 0-1, mặc định 0,45 (trong 1300 ms); đặt 0 nếu cảnh đã tối sẵn */
  toi?: number;
  /** màu chữ, mặc định trắng */
  mau?: string;
};
export const QuoteQuangQuet: React.FC<QuoteQuangQuetProps> = ({ cau, hop, bd, kt, toi = 0.45, mau = "#FFFFFF" }) => {
  const khung = useCurrentFrame(); const { fps } = useVideoConfig(); const san = useFontSan();
  const { rong, cao } = hop;
  const bo = useMemo(() => (san ? tinhBo4(cau, rong, cao) : null), [san, cau, rong, cao]);
  if (!san || !bo) return null;
  const k = ((khung - bd) * 30) / fps;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  if (k < 0) return null;
  const { f, W, H, minX, minY, lines } = bo;
  const alX = hop.can === "giua" ? (hop.rong - W * f) / 2 : hop.can === "phai" ? hop.rong - W * f : 0;
  const alY = hop.dung === "duoi" ? hop.cao - H * f : hop.dung === "giua" ? (hop.cao - H * f) / 2 : 0;
  const blockL = hop.x + alX; const blockT = hop.y + alY;
  const cx = blockL + (W * f) / 2; const cy = blockT + (H * f) / 2;
  const dimA = toi * kep(k / 39) * (ktK === undefined ? 1 : 1 - kep((k - ktK) / 6)); // 1300 ms, sáng lại khi chữ ra
  let raT = 0; let raXong = false;
  if (ktK !== undefined) {
    raT = kep((k - ktK) / 6);
    if (raT >= 1) raXong = true;
  }
  const farA = k < 10 ? 0 : k <= 34 ? 0.5 * suon((k - 10) / 24) : k <= 40 ? 0.5 : k <= 61 ? 0.5 - 0.3 * suon((k - 40) / 21) : 0.2;
  const pad = Math.ceil(95 * f);
  const Wl = W * f + pad * 2; const Hl = H * f + pad * 2;
  const soft = 130 * f;
  const textNodes = raXong ? null : lines.map((l, i) => {
    const p = kep((k - l.start) / l.dur);
    if (p <= 0) return null;
    const front = -soft / 2 + p * (Wl + soft);
    const mask = `linear-gradient(90deg, #000 0px, #000 ${(front - soft / 2).toFixed(1)}px, transparent ${(front + soft / 2).toFixed(1)}px, transparent 100%)`;
    const co = l.co * f; const vv: Vai = VAI[l.v];
    const { len, xuong } = doChu(l.s, l.v, co);
    const chan = (2 * co - (len + xuong)) / 2 + len;
    return (
      <div key={i} style={{ position: "absolute", left: blockL - pad, top: blockT - pad, width: Wl, height: Hl, maskImage: mask, WebkitMaskImage: mask }}>
        <span style={{
          position: "absolute", left: pad + (l.penX - minX) * f - LE * co, top: pad + (l.base - minY) * f - chan,
          display: "inline-block", padding: `0 ${LE * co}px`, fontFamily: vv.ho, fontWeight: vv.net, fontStyle: vv.nghieng ? "italic" : "normal",
          fontSize: co, lineHeight: 2, letterSpacing: `${vv.gian}em`, whiteSpace: "pre", color: mau,
          textShadow: `0 0 ${(15 * f).toFixed(2)}px rgba(255,255,255,0.9), 0 0 ${(30 * f).toFixed(2)}px rgba(255,255,255,${Math.min(0.8, farA + 0.3).toFixed(3)}), 0 0 ${(55 * f).toFixed(2)}px rgba(255,255,255,${farA.toFixed(3)})`,
        }}>{l.s}</span>
      </div>
    );
  });
  const raStyle: React.CSSProperties = raT > 0 ? {
    transform: `translate(${(48 * raT).toFixed(2)}px, ${(200 * raT).toFixed(2)}px) rotate(${(-5 * raT).toFixed(2)}deg)`,
    transformOrigin: `${cx}px ${cy}px`, filter: `blur(${(70 * raT).toFixed(2)}px)`, opacity: 1 - Math.pow(raT, 1.4),
  } : {};
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, background: `rgba(6,8,9,${dimA.toFixed(3)})` }} />
      <div style={{ position: "absolute", inset: 0, ...raStyle }}>{textNodes}</div>
    </div>
  );
};
export const KIEU: Record<string, never> = {} as Record<string, never>;
