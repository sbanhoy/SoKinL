// dong-rieng-a.tsx: bốn kiểu chữ chuyển động riêng học từ @melissaortarealtor. Số đo gốc: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md.
//   Gọi qua ChuMo: serif-italic-cascade-in-drop-out, meaning-color-side-slide-tracked
//   Component:     TruotO (rolling-word-slots), GoMay (italic-typewriter-caret)
// Không dùng chữ đảo màu (difference) ở nhóm này.
import React, { useId, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { type HopChu, VeLop } from "../ChuMo";
import { type TrangThai, VAO, trangThai } from "../dong";
import { loi, tachKyTu } from "../do-nghe";
import { type KieuMo, themKieu } from "../kieu";
import { beNgang, tachCau, tuTrong } from "../khoa";
import { type TenVai, VAI, type Vai, doChu, useFontSan } from "../phong";
import { type Bong, type HangXep, type Mieng, type Nhom, type Ton, beNgangNhom, chu, doc, ngang, hop as hopNhom } from "../xep";

/** Nét chữ chưa có trong bảng VAI chung (font đã nạp sẵn trong phong.ts). */
const themVai = (ten: string, v: Vai) => { (VAI as Record<string, Vai>)[ten] = v; return ten as TenVai; };
const GROT5 = themVai("drGrot5", { ho: "MoInterTight", net: 500, gian: -0.055 });
const GROT7 = themVai("drGrot7", { ho: "MoInterTight", net: 700, gian: -0.055 });
const SERIF_CS = themVai("drSerifCascade", { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.05 });
const SERIF_TYPE = themVai("drSerifType", { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.073 });
const POP8 = themVai("drPop8", { ho: "MoPoppins", net: 800, gian: -0.04 });

const tra = (b: readonly number[], k: number) => {
  const i = Math.min(b.length - 1, Math.max(0, Math.floor(k)));
  const j = Math.min(b.length - 1, i + 1);
  return b[i] + (b[j] - b[i]) * Math.min(1, Math.max(0, k - i));
};
const kep = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const YEN: TrangThai = { x: 0, y: 0, nhoeX: 0, nhoeY: 0, duc: 1, tiLe: 1, xoay: 0, lat: 1, co: 1 };

// Màu đo từ ruột chữ trên net.jpg gốc của 005: cam (244,162,35) HSV 36,5°/85,7/95,7; xanh (136,255,252) HSV 178,5°/46,7/100.
const CAM_DO = "#F4A223";
const XANH_DO = "#88FFFB";

// ───────── 1. rolling-word-slots (025 «Now / this / home / checks / every / box» → «Are / you / going to») ─────────
export type TruotOProps = {
  /** cụm 1, tối đa 3 dòng cách bằng «|»: dòng đầu nhỏ (nếu có 3 dòng), dòng giữa to có màu, dòng cuối vừa */
  cau: string;
  /** cụm 2: mỗi dòng cách bằng «|» (tối đa 3); bỏ trống thì lấy chính `cau` */
  sau?: string;
  /** cụm cuối thay từng từ một từ kt, mỗi bước 3 khung; cùng số dòng với `sau` */
  cuoi?: string;
  /** từ lớn đen sau lưng người */ chuSau?: string;
  /** màu dòng to */ mau?: string;
  hop: HopChu; bd: number; kt?: number;
  lop?: "ca" | "sau" | "truoc";
  /** ô tích ở nền tường (toạ độ khung 1080): mép trái, đỉnh ô trên, số ô; false = không vẽ */
  /** từ lớn sau lưng cao hơn mép trên hop bao nhiêu px */ lenNow?: number;
  otich?: { x: number; y: number; so: number; canh?: number; net?: number } | false;
};

const BIG = 250; const MED = 150; const SMALL = 110; const NOW = 480;
const BONG_FRONT: Bong = [0, 4, 8, 0.35];
const BANG_NOW = [280, 277, 202, 150, 104, 68, 42, 23, 10, 3, 0];
const VAO_NOW = {
  D: 280, r: 0.5, mo: 2, huong: "len" as const, nhoe: 0,
  tuDo: (k: number) => ({ y: k >= 10 ? 0 : tra(BANG_NOW, k), duc: 1 }),
};
type DongDinh = { s: string; co: number; vai: TenVai; ton: Ton; bong?: Bong | null; lui?: number; lop?: number };
const dungDong = (ds: DongDinh[], khe: number, ep?: { de: number; buoc: number }): Nhom => doc(ds.map((d, i): HangXep => ({
  n: chu(d.s, d.vai, d.co, VAO.hien, { ton: d.ton, bong: d.bong, lop: d.lop ?? i }),
  khe, lui: d.lui ?? 0, ...ep,
})), true);
const datKhoi = (n: Nhom, R: number, cy: number, neo: number): Mieng[] => {
  const h = hopNhom(n);
  const gx = R - neo;
  const b = cy - (h.dinh + h.day) / 2;
  return n.mieng.map((m) => ({ ...m, x: m.x + gx, y: m.y + b }));
};
const KHE_TRUOT = (sc: number) => Math.max(2, 8 * sc);
/** Gói các dòng cụm 2/3: mỗi dòng một mảnh, canh phải chung `neo`, khe dọc tự giữ cho dấu tiếng Việt. */
const goiDongPhai = (sc: number, lines: string[]) => {
  const co = MED * sc;
  const ds0 = lines.map((s) => ({ s, co, vai: GROT5, ton: "trang" as Ton }));
  if (ds0.length === 0) throw new Error("TruotO: không còn dòng nào để vẽ");
  const w = ds0.map((d) => beNgangNhom(chu(d.s, d.vai, d.co, VAO.hien, { ton: d.ton })));
  const maxW = Math.max(...w);
  const ds = ds0.map((d, i) => ({ ...d, lui: maxW - w[i], bong: BONG_FRONT }));
  const nh = dungDong(ds, 3 * sc, { de: 0.17 * co, buoc: 0.5 * co });
  return { n: nh, neo: maxW, h: hopNhom(nh) };
};
/** Các dòng cụm cuối sau t bước thay từ (mỗi bước 3 khung): từ thứ t của cụm cuối thay vào chỗ cũ, từ thêm thì nối vào dòng cuối. */
const dongCuoi = (linesB: string[], flatC: string[], totalB: number, nSteps: number, t: number): string[] => {
  const wordsB = linesB.map((s) => tuTrong(s));
  const cur = wordsB.map((w) => [...w]);
  for (let st = 0; st < t && st < nSteps; st++) {
    if (st < totalB) {
      const w = flatC[st] ?? "";
      let rem = st; let li = 0;
      while (li < wordsB.length) { const len = wordsB[li].length; if (rem < len) { cur[li][rem] = w; break; } rem -= len; li++; }
    } else if (flatC[st] !== undefined) cur[cur.length - 1].push(flatC[st]);
  }
  const ra = cur.map((a) => a.filter(Boolean).join(" ")).filter((s) => s.length > 0);
  return ra.length ? ra : [""];
};

export const TruotO: React.FC<TruotOProps> = ({ cau, sau, cuoi, chuSau = "Now", mau = "#3DB9E1", hop, bd, kt, lop = "ca", otich = false, lenNow = 410 }) => {
  const f = useCurrentFrame(); const { fps, width } = useVideoConfig();
  const san = useFontSan();
  const k = ((f - bd) * 30) / fps;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  const x = useMemo(() => {
    if (!san) return null;
    const lA = tachCau(cau).map(loi);
    const lB = sau ? tachCau(sau).map(loi) : null;
    const lC = cuoi ? tachCau(cuoi).map(loi) : null;
    if (lA.length === 0) throw new Error("TruotO: cau rỗng");
    if (lA.length > 3) throw new Error(`TruotO: cau có ${lA.length} dòng, tối đa 3 dòng; bớt | hoặc rút gọn`);
    if (lB && lB.length > 3) throw new Error(`TruotO: sau có ${lB.length} dòng, tối đa 3 dòng`);
    const dB = lB ?? lA;
    if (lC && lC.length !== dB.length) throw new Error(`TruotO: cuoi có ${lC.length} dòng mà sau có ${dB.length} dòng; cho cùng số dòng`);
    const taoA = (sc: number) => {
      const n = lA.length;
      const specs = n === 1 ? [{ co: BIG * sc, vai: GROT7 }]
        : n === 2 ? [{ co: SMALL * sc, vai: GROT5 }, { co: BIG * sc, vai: GROT7 }]
          : [{ co: SMALL * sc, vai: GROT5 }, { co: BIG * sc, vai: GROT7 }, { co: MED * sc, vai: GROT5 }];
      const bigIdx = n === 1 ? 0 : 1;
      const ds0 = lA.map((s, i) => ({ s, co: specs[i].co, vai: specs[i].vai, ton: (i === bigIdx ? ({ mau } as Ton) : "trang") as Ton }));
      const w = ds0.map((d) => beNgangNhom(chu(d.s, d.vai, d.co, VAO.hien, { ton: d.ton })));
      const lefts = ds0.map((_, i) => (i === bigIdx ? 0 : i < bigIdx ? 0.42 * specs[bigIdx].co : w[bigIdx] - w[i]));
      const minL = Math.min(...lefts); const shift = -minL;
      const ds = ds0.map((d, i) => ({ ...d, lui: lefts[i] + shift, bong: BONG_FRONT }));
      const nh = dungDong(ds, KHE_TRUOT(sc));
      return { n: nh, neo: w[bigIdx] + shift, h: hopNhom(nh) };
    };
    const flatC = lC ? lC.flatMap((s) => tuTrong(s)) : [];
    const totalB = dB.reduce((t, s) => t + tuTrong(s).length, 0);
    const nSteps = lC ? Math.max(totalB, flatC.length) : 0;
    const cuoiLines = lC ? dongCuoi(dB, flatC, totalB, nSteps, nSteps) : dB;
    const a0 = taoA(1); const b0 = goiDongPhai(1, dB); const c0 = goiDongPhai(1, cuoiLines);
    const maxW = Math.max(a0.neo, b0.neo, c0.neo);
    const maxH = Math.max(a0.h.day - a0.h.dinh, b0.h.day - b0.h.dinh, c0.h.day - c0.h.dinh);
    const sc = Math.min(hop.rong / maxW, hop.cao / maxH, 1.35);
    if (sc < 0.25) throw new Error(`TruotO: câu quá dài cho hộp ${hop.rong}x${hop.cao} (còn ${Math.round(sc * 100)}%); rút gọn chữ, thêm | hoặc nới hộp`);
    const R = hop.x + hop.rong;
    const cy = hop.dung === "tren" ? hop.y + (maxH * sc) / 2 : hop.dung === "duoi" ? hop.y + hop.cao - (maxH * sc) / 2 : hop.y + hop.cao / 2;
    const a = taoA(sc); const b = goiDongPhai(sc, dB);
    const aM = datKhoi(a.n, R, cy, a.neo); const bM = datKhoi(b.n, R, cy, b.neo);
    const bong = [0, 4 * sc, 8 * sc, 0.35] as Bong;
    const nNow = chu(chuSau, GROT7, NOW, VAO_NOW, { ton: "den", bong: null });
    const wNow = beNgangNhom(nNow);
    const nowX = width / 2 - wNow / 2;
    const nowY = hop.y - lenNow;
    return { sc, R, cy, aM, bM, bong, dB, flatC, totalB, nSteps, nA: lA.length, nNow, nowX, nowY };
  }, [san, cau, sau, cuoi, chuSau, mau, hop.x, hop.y, hop.rong, hop.cao, hop.dung, width, lenNow]);
  if (!x || k < 0) return null;
  const { sc, R, cy, aM, bM, bong, dB, flatC, totalB, nSteps, nA, nNow, nowX, nowY } = x;
  const out: React.ReactNode[] = [];
  const ve = (m: Mieng, s: TrangThai, key: string, bongM: Bong | null, px = m.x, py = m.y) => (
    <VeLop key={key} m={m} s={s} bong={bongM} lop="ca" x={px} y={py} cuonY={0} duc={1} tam={[540, 960]} />
  );
  const veSau = lop !== "truoc";
  const veTruoc = lop !== "sau";
  if (veSau) {
    // từ lớn sau lưng người: trồi từ dưới lên 280 px trong 9 khung ngay khung đầu, cắt ở khung 33 khi cụm 2 vào
    if (k < 25) {
      const s = trangThai({ k, vao: VAO_NOW });
      if (s) out.push(ve(nNow.mieng[0], s, "now", null, nowX, nowY));
    }
    if (otich !== false) {
      const so = Math.max(0, Math.floor(otich.so));
      const canh = otich.canh ?? 114; const net = otich.net ?? 8; const gap = 149 - canh;
      const op = Math.min(kep((k - 24) / 2), ktK === undefined ? 1 : kep(1 - (k - ktK) / 9));
      if (so > 0 && op > 0.01) {
        const { x: ox, y: oy } = otich;
        for (let i = 0; i < so; i++) {
          out.push(
            <div key={`ot${i}`} style={{ position: "absolute", left: ox, top: oy + i * (canh + gap), width: canh, height: canh, filter: "drop-shadow(0 4px 6px rgba(0,0,0,.32))", opacity: op }}>
              <svg viewBox={`0 0 ${canh} ${canh}`} width="100%" height="100%" style={{ display: "block" }}>
                <path d={`M ${0.16 * canh} ${0.5 * canh} L ${0.37 * canh} ${0.7 * canh} L ${0.83 * canh} ${0.23 * canh}`} fill="none" stroke="#0A0D08" strokeWidth={net * 1.15} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - kep((k - 30 - 2 * i) / 5)} />
                {/* gốc vẽ nét: khung ô chạy vòng trước, dấu tích sau */}
                <rect x={net / 2} y={net / 2} width={canh - net} height={canh - net} fill="none" stroke="#0A0D08" strokeWidth={net} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - kep((k - 25 - 2 * i) / 7)} />
              </svg>
            </div>,
          );
        }
      }
    }
  }
  if (veTruoc) {
    if (ktK !== undefined && k >= ktK) {
      // cụm cuối: thay từng từ vào đúng dòng cũ, mỗi bước 3 khung (100 ms), cắt cứng
      const t = Math.min(nSteps, Math.max(0, Math.floor((k - ktK) / 3) + 1));
      const lines = dongCuoi(dB, flatC, totalB, nSteps, t);
      const c = goiDongPhai(sc, lines);
      const cM = datKhoi(c.n, R, cy, c.neo);
      cM.forEach((m, i) => out.push(ve(m, YEN, `c${i}`, bong)));
    } else if (k >= 25) {
      // cụm 2: dòng đầu bật cứng ở khung 33; dòng dưới trượt từ trái 410/420 px trong 9 khung, đục 0.4 → 1
      const vaoB = [25, 25, 27]; const xaB = [0, 410, 420];
      bM.forEach((m, i) => {
        if (i > 2) return;
        const kb = k - vaoB[i];
        if (kb < 0) return;
        if (i === 0) { out.push(ve(m, YEN, `b${i}`, bong)); return; }
        const rem = kb >= 9 ? 0 : xaB[i] * Math.pow(0.68, kb);
        const duc = Math.min(1, 0.4 + 0.6 * kb / 9);
        out.push(ve(m, { ...YEN, x: -rem, duc }, `b${i}`, bong));
      });
    } else {
      // cụm 1: bật cứng tại chỗ (this +14, home +18, checks +24 khung), cắt ở khung 33 khi cụm 2 vào
      const vaoA = nA === 3 ? [10, 14, 20] : nA === 2 ? [10, 14] : [14];
      aM.forEach((m, i) => { if (k >= vaoA[i]) out.push(ve(m, YEN, `a${i}`, bong)); });
    }
  }
  return <>{out}</>;
};

// ───────── 2. serif-italic-cascade-in-drop-out (102 «Contact Me Today») ─────────
/** Vào: rơi từ trên −155 px về 0 trong 20 khung ease-out-expo, rõ 0,15→1 trong 11 khung, trễ 3 khung mỗi từ (2 tầng). */
const VAO_ROI_SERIF = {
  D: 155, r: 0.5, mo: 11, huong: "xuong" as const, nhoe: 0.12,
  tuDo: (k: number) => {
    const t = Math.min(1, Math.max(0, k / 20));
    const rem = t >= 1 ? 0 : 155 * Math.pow(2, -10 * t);
    return { y: -rem, duc: Math.min(1, 0.15 + 0.85 * Math.min(1, Math.max(0, k) / 11)), nhoeY: k < 2 ? 1.5 : 0 };
  },
};
const serifCascade: KieuMo = {
  nguon: "102 «Contact Me Today»: một dòng serif nghiêng, rơi nhẹ vào rồi rơi ra cùng chiều",
  dung: (cau) => doc(cau.map((d): HangXep => {
    const co = 113;
    const n = ngang(tuTrong(loi(d)).map((t) => chu(t, SERIF_CS, co, VAO_ROI_SERIF, { ton: "trang" })), 0.26 * co);
    return { n, khe: 6, de: 4 };
  })),
  nhip: (i) => i * 3,
  ra: (g) => (g >= 9 ? null : { y: 125 * Math.pow(Math.min(1, g / 9), 2.3), duc: g <= 3 ? 1 : Math.max(0, 1 - (g - 3) / 6) }),
  raLech: (i) => i * 2,
  bong: [2, 4, 5, 0.4],
};

// ───────── 4. meaning-color-side-slide-tracked (005 «Your / own / private / pool») ─────────
/** Trượt ngang từ trái: quãng còn lại 470→329→230→161→113→79→55→39→0 px trong 8 khung; nhoè ngang 56 px tắt sau 4 khung; đục 1 ngay. */
const VAO_TRUOT_NGANG = {
  D: 470, r: 0.7, mo: 1, huong: "phai" as const, nhoe: 0.1,
  tuDo: (k: number) => {
    const b = [470, 329, 230, 161, 113, 79, 55, 39, 0];
    const nb = [56, 50, 38, 24, 10, 3, 0, 0, 0];
    return { x: -(k >= 8 ? 0 : tra(b, k)), nhoeX: k >= 8 ? 0 : tra(nb, k), duc: 1 };
  },
};
const LIA_X = [[8, -330], [13, -300], [19, -218], [25, -147], [31, -93], [37, -34], [43, 16], [49, 63], [55, 105], [60, 140]] as const;
const LIA_Y = [[8, -26], [14, -26], [19, -15], [22, -17], [28, -25], [34, -12], [40, 0], [46, -8], [50, -10], [55, -3]] as const;
const LIA_CO = [[8, 1.14], [16, 1.12], [22, 1.08], [31, 1.05], [40, 1]] as const;
const noiThua = (b: ReadonlyArray<readonly [number, number]>, k: number) => { if (k <= b[0][0]) return b[0][1]; const j = b.findIndex(([x]) => x >= k); if (j < 0) return b[b.length - 1][1]; const [[x0, y0], [x1, y1]] = [b[j - 1], b[j]]; return y0 + ((y1 - y0) * (k - x0)) / (x1 - x0); };
const sideSlide: KieuMo = {
  nguon: "005 «Your / own / private / pool»: bốn dòng Poppins 800 trượt từ trái vào sau người, màu mang nghĩa",
  dung: (cau) => {
    const n = cau.length;
    if (n > 4) throw new Error(`meaning-color-side-slide-tracked: ${n} dòng, tối đa 4 dòng; bớt chữ hoặc rút gọn`);
    const coCua = (i: number) => (n >= 2 && i === n - 1 ? 228 : 205);
    const mauCua = (i: number): Ton => {
      if (n === 1) return "trang";
      if (i === n - 1) return { mau: XANH_DO };
      if (i === 1) return { mau: CAM_DO };
      return "trang";
    };
    const bongCua = (i: number): Bong | null => {
      if (n <= 1) return [0, 0, 20, 0.28];
      if (i === n - 1 || i === 1) return null; // hai dòng màu không quầng như gốc
      return [0, 0, 20, 0.28]; // dòng trắng có quầng xám nhạt toả ~20 px
    };
    const ds0 = cau.map((d, i) => {
      const co = coCua(i);
      const n = ngang(tuTrong(loi(d)).map((t) => chu(t, POP8, co, VAO_TRUOT_NGANG, { ton: mauCua(i), bong: bongCua(i), lop: i })), 0.28 * co);
      return { n, co, i };
    });
    // 4 dòng như gốc: Your/own thẳng lề trái; dòng 3 (private) thò trái 0,68 cỡ; dòng 4 (pool) thụt phải 0,18 cỡ so với dòng 3
    const lefts = ds0.map((_, i) => (n === 4 ? (i <= 1 ? 0 : i === 2 ? -0.68 * 205 : -0.68 * 205 + 0.18 * 205) : 0));
    const minL = Math.min(...lefts); const shift = -minL;
    return doc(ds0.map((d, i): HangXep => ({ n: d.n, khe: 3, de: 38, buoc: 0.5 * d.co, lui: lefts[i] + shift })));
  },
  nhip: (_i, m) => [8, 14, 18, 28][Math.min(3, m.hang)],
  ra: "cat",
  raLech: () => 0,
  bong: [0, 4, 14, 0.32],
  // bám phông: khối trôi phải theo máy, nhỏ dần ~12% (cảnh thật cần máy lia; cảnh thử nền đứng nên trôi nhẹ)
  // đo từng khung 27/12: chữ dính vào cảnh, máy lia nên cả khối đi sang phải suốt cảnh (nhanh đầu, đều 3 px một khung về sau), nhấp nhô 25 px, thu 1,13 → 1
  khoi: (k) => ({ x: 0.75 * noiThua(LIA_X, k), y: noiThua(LIA_Y, k), tiLe: noiThua(LIA_CO, k) }),
};

// ───────── 3. italic-typewriter-caret (090 «My answer is|») ─────────
export type GoMayProps = {
  /** một dòng chữ; gõ theo grapheme đã có dấu, mỗi khung một ký tự */
  cau: string;
  hop: HopChu; bd: number; kt?: number;
  mau?: string;
  bong?: Bong | null;
  /** độ gợn mép (px displacement) */ nham?: number;
  /** số khung mỗi ký tự */ nhip?: number;
  /** bám người: mỗi khung trả [dx, dy] px */ bam?: (k: number) => readonly [number, number];
};
const caretBat = (k: number) => {
  if (k < 22) return true; // sáng tới +700 ms
  return ((k - 22) % 14) >= 7; // rồi sáng 7 khung, tắt 7 khung
};

export const GoMay: React.FC<GoMayProps> = ({ cau, hop, bd, kt, mau = "#ffffff", bong = [2, 3, 5, 0.4], nham = 2.4, nhip = 1, bam }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const san = useFontSan();
  const id = "gm" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const k = ((f - bd) * 30) / fps;
  const text = useMemo(() => {
    if (!san) return null;
    const d = tachCau(cau);
    if (d.length !== 1) throw new Error(`GoMay: câu có ${d.length} dòng, kiểu này chỉ một dòng; bỏ | hoặc rút gọn`);
    const s = loi(d[0]).trim();
    if (s.length < 2) throw new Error("GoMay: câu quá ngắn, cần ít nhất 2 ký tự");
    return s;
  }, [san, cau]);
  const khi = useMemo(() => {
    if (!text) return null;
    const chars = [...new Intl.Segmenter("vi", { granularity: "grapheme" }).segment(text)].map((z) => z.segment);
    const do100 = doChu(text, SERIF_TYPE, 100);
    const w100 = beNgang(do100.cot);
    const rong100 = w100.phai - w100.trai;
    const top100 = Math.max(...do100.cot.tren); const bot100 = Math.max(...do100.cot.duoi);
    const co = Math.min((hop.rong / rong100) * 100, (hop.cao / (top100 + bot100)) * 100) * 0.97;
    if (!(co >= 28)) {
      const so = co > 0 ? Math.round(co) : 0;
      throw new Error(`GoMay: «${text}» quá dài cho hộp ${hop.rong}x${hop.cao} (cỡ còn ${so} px); rút gọn câu hoặc nới hop.rong/hop.cao`);
    }
    const full = doChu(text, SERIF_TYPE, co);
    const top = Math.max(...full.cot.tren); const bot = Math.max(...full.cot.duoi);
    const cx = hop.x + (hop.can === "phai" ? hop.rong : hop.can === "trai" ? 0 : hop.rong / 2);
    const baseY = hop.dung === "tren" ? hop.y + top : hop.dung === "duoi" ? hop.y + hop.cao - bot : hop.y + (hop.cao - (top + bot)) / 2 + top;
    return { chars, co, cx, baseY, top, bot };
  }, [text, hop.x, hop.y, hop.rong, hop.cao, hop.can, hop.dung]);
  if (!text || !khi || k < 0) return null;
  const { chars, co, cx, baseY, top, bot } = khi;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  let duc = 1;
  if (ktK !== undefined && k >= ktK) {
    if (k >= ktK + 2) return null;
    duc = k >= ktK + 1 ? 0.6 : 1; // mờ tại chỗ: 1, 0,6, 0
  }
  const count = Math.min(chars.length, Math.floor(k / Math.max(0.5, nhip)) + 1);
  const hien = chars.slice(0, count).join("");
  const nhom = tachKyTu(hien, SERIF_TYPE, co, VAO.hien, { ton: { mau } });
  const cot = nhom.cot; const inkL = cot.x0; const inkR = cot.x0 + cot.tren.length;
  let penX = cx - (inkL + inkR) / 2;
  let basY = baseY;
  if (bam) { const [dx, dy] = bam(k); penX += dx; basY += dy; }
  const adv = doChu(hien, SERIF_TYPE, co).rong;
  const caretX = penX + Math.max(inkR, adv) + 0.06 * co;
  const caretW = 6; const caretH = 0.96 * co; const caretTop = basY - 0.75 * co;
  const caretOn = caretBat(k) && (ktK === undefined || k < ktK - 1);
  const pad = Math.ceil(co * 0.45) + 24;
  const inkTop = basY - top; const inkBot = basY + bot;
  const minX = Math.min(penX + inkL, penX); const maxX = Math.max(penX + inkR, caretOn ? caretX + caretW : penX + inkR);
  const minY = Math.min(inkTop, caretTop); const maxY = Math.max(inkBot, caretTop + caretH);
  const bx = minX - pad; const by = minY - pad;
  const bw = maxX - minX + 2 * pad; const bh = maxY - minY + 2 * pad;
  const seed = 1 + (Math.floor(k / 2) % 19);
  const sh = bong === null ? null : bong;
  return (
    <>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id={id} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.085 0.11" numOctaves="2" seed={seed} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={nham} xChannelSelector="R" yChannelSelector="G" result="d" />
          {sh ? (
            <>
              <feGaussianBlur in="d" stdDeviation={sh[2]} result="bl" />
              <feOffset in="bl" dx={sh[0]} dy={sh[1]} result="of" />
              <feComponentTransfer in="of" result="shadow"><feFuncA type="linear" slope={sh[3]} /></feComponentTransfer>
              <feMerge><feMergeNode in="shadow" /><feMergeNode in="d" /></feMerge>
            </>
          ) : null}
        </filter>
      </svg>
      <div style={{ position: "absolute", left: bx, top: by, width: bw, height: bh, filter: `url(#${id})`, opacity: duc }}>
        {nhom.mieng.map((m, i) => (
          <VeLop key={i} m={m} s={YEN} bong={null} lop="ca" x={penX + m.x - bx} y={basY - by} cuonY={0} duc={1} tam={[0, 0]} />
        ))}
        {caretOn ? (
          <div style={{ position: "absolute", left: Math.round(caretX - bx), top: Math.round(caretTop - by), width: caretW, height: Math.round(caretH), background: mau }} />
        ) : null}
      </div>
    </>
  );
};

export const KIEU: Record<string, KieuMo> = {
  "serif-italic-cascade-in-drop-out": serifCascade,
  "meaning-color-side-slide-tracked": sideSlide,
};
themKieu(KIEU);
