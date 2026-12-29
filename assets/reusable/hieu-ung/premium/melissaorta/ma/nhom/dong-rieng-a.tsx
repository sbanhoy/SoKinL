// dong-rieng-a.tsx: bốn kiểu chữ chuyển động riêng học từ @melissaortarealtor. Số đo gốc: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md.
//   Gọi qua ChuMo: serif-italic-cascade-in-drop-out, meaning-color-side-slide-tracked
//   Component:     TruotO (rolling-word-slots), GoMay (italic-typewriter-caret)
// Không dùng chữ đảo màu (difference) ở nhóm này.
import React, { useId, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { type HopChu, VeLop } from "../ChuMo";
import { type TrangThai, VAO } from "../dong";
import { loi, tachKyTu } from "../do-nghe";
import { type KieuMo, themKieu } from "../kieu";
import { beNgang, tachCau, tuTrong } from "../khoa";
import { type TenVai, VAI, type Vai, doChu, useFontSan } from "../phong";
import { type Bong, type HangXep, type Mieng, type Ton, chu, doc, ngang } from "../xep";

/** Nét chữ chưa có trong bảng VAI chung (font đã nạp sẵn trong phong.ts). */
const themVai = (ten: string, v: Vai) => { (VAI as Record<string, Vai>)[ten] = v; return ten as TenVai; };
/** Inter Display 600, chữ N có khía mực như «Now» gốc */
const KHIA = themVai("drKhia", { ho: "MoInterKhia", net: 600, gian: -0.061, gianTu: -0.06 });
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
  /** cụm 2, tối đa 3 dòng; dòng đầu trùng dòng cuối cụm 1 thì nó trôi lên chỗ mới như gốc; bỏ trống thì lấy chính `cau` */
  sau?: string;
  /** cụm cuối thay từng từ một từ kt, mỗi bước 3 khung; cùng số dòng với `sau`. Từ đầu mỗi dòng thay cả dòng cũ, từ sau nối thêm bên phải */
  cuoi?: string;
  /** từ lớn đen sau lưng người */ chuSau?: string;
  /** màu dòng to */ mau?: string;
  hop: HopChu; bd: number; /** khung cụm cuối bắt đầu thay, ô tích bắt đầu tắt */ kt?: number; /** khung mọi chữ biến mất (cắt cứng) */ het?: number;
  /** khung (30 hình/giây, tính từ bd) từng dòng cụm 1 bật ra, rồi khung cụm 2 vào; mặc định 10, 14, 20, 27 như gốc */ moc?: number[];
  /** cỡ cố định; bỏ trống thì tự co vừa hop, 1 = cỡ gốc trên khung 1080 */ tiLe?: number;
  lop?: "ca" | "sau" | "truoc";
  /** từ lớn sau lưng cao hơn mép trên hop bao nhiêu px */ lenNow?: number;
  /** ô tích ở nền tường (toạ độ khung 1080): mép trái, đỉnh ô trên, số ô; false = không vẽ */
  otich?: { x: number; y: number; so: number; canh?: number; net?: number } | false;
};

const TO = 166.5; const VUA = 116; const NHO = 71; const NOW = 473;
const CHO = { tren: 88, duoi: 68, d1: 61, d2: 85 }; // khoảng chân dòng gốc: căn/nhà, nhà/đủ, dòng 1-2 và 2-3 của cụm 2
/** Đo từng khung 025: Now còn cách chỗ nghỉ; từ trượt từ trái; phần đường còn lại của từ đổi chỗ; vòng vẽ của ô tích (0-1) */
const BANG_NOW = [269, 202, 146, 103, 67, 41, 22, 10, 3, 0];
const BANG_TRUOT = [418, 216, 136, 90.5, 62, 42.5, 29.5, 19.5, 12.5, 7.5, 4, 1.5, 0.5, 0];
const RO_TRUOT = [0.6, 0.74, 0.8, 0.85, 0.9, 0.93, 0.96, 0.98, 1];
const BANG_DOI = [1, 0.986, 0.952, 0.873, 0.73, 0.503, 0.272, 0.129, 0.05, 0.007, 0];
const VE_O = [0, 0.012, 0.03, 0.05, 0.08, 0.12, 0.18, 0.29, 0.415, 0.58, 0.7, 0.79, 0.85, 0.9, 0.93, 0.955, 0.975, 0.99, 1];

export type Dong67 = { s: string; vai: TenVai; co: number; cot: ReturnType<typeof doChu>["cot"]; trai: number; rong: number };
const dong67 = (s: string, co: number): Dong67 => { const cot = doChu(s, KHIA, co).cot; return { s, vai: KHIA, co, cot, trai: cot.x0, rong: cot.tren.length }; };
/** Chân hai dòng phải cách nhau ít nhất bao nhiêu. Thân chữ được lấn nhau như gốc (lanEm), dấu tiếng Việt thì phải hở. xa, xb: mép trái mực. */
export const cach67 = (a: Dong67, xa: number, b: Dong67, xb: number, lanEm = 0.17) => {
  const lan = lanEm * Math.min(a.co, b.co); const ho = 0.04 * b.co; const moc = (/[gj]/.test(a.s) ? 0.13 : 0.04) * Math.min(a.co, b.co); let can = 0;
  for (let i = 0; i < a.rong; i++) {
    const j = Math.round(xa + i - xb); if (j < -3 || j >= b.rong + 3) continue;
    const t = (c: ArrayLike<number> | undefined, n: number) => { const v = c?.[n]; return v === undefined || !Number.isFinite(v) ? null : v; };
    const da = t(a.cot.duoi, i); const tb = t(b.cot.tren, j); if (da === null || tb === null) continue;
    const ta = t(a.cot.tDuoi, i); const than = t(b.cot.tTren, j);
    if (ta !== null && than !== null) can = Math.max(can, ta + than + (ta > 0.1 * a.co ? moc : -lan)); // đuôi g, y, p, q chạm đầu chữ dưới thì đọc thành dấu: phải hở
    if (a.cot.dDuoi[i] || b.cot.dTren[j]) can = Math.max(can, da + tb + (a.cot.dDuoi[i] ? 0.09 * b.co : ho)); // chấm nặng cách xa hơn
  }
  return can;
};
/** Mép phải canh theo mắt: đuôi y, v thò ra chút như «every» gốc */
const tho67 = (d: Dong67) => (/[vyỳýỷỹỵ]$/i.test(d.s) ? 0.06 * d.co : 0);

type O67 = { d: Dong67; x: number; y: number };
const xep67 = (cau: string, sau: string | undefined, cuoi: string | undefined) => {
  const lA = tachCau(cau).map(loi); const lB = sau ? tachCau(sau).map(loi) : lA; const lC = cuoi ? tachCau(cuoi).map(loi) : null;
  if (lA.length === 0) throw new Error("TruotO: cau rỗng");
  if (lA.length > 3) throw new Error(`TruotO: cau có ${lA.length} dòng, tối đa 3 dòng; bớt | hoặc rút gọn`);
  if (lB.length > 3) throw new Error(`TruotO: sau có ${lB.length} dòng, tối đa 3 dòng`);
  if (lC && lC.length !== lB.length) throw new Error(`TruotO: cuoi có ${lC.length} dòng mà sau có ${lB.length} dòng; cho cùng số dòng`);
  // cụm 2: canh phải tại x = 0, chân dòng 1 tại y = 0
  const B = lB.map((s) => dong67(s, VUA)); const xB = B.map((d) => tho67(d) - d.rong);
  // cụm cuối (cao hơn cụm 2 đúng 8 px): mỗi dòng canh giữa theo TỪ ĐẦU tại x = -119 (đo ở Are, you, going), từ sau nối bên phải
  const C = lC?.map((s) => { const tu = tuTrong(s); const dau = dong67(tu[0], VUA); const x = -119 - (tu.length > 1 ? 7 : 0) - dau.rong / 2; return tu.map((t, i) => { const ca = dong67(tu.slice(0, i + 1).join(" "), VUA); const d = dong67(t, VUA); return { d: ca, x, le: { d, x: x + ca.rong - d.rong - 2 * i, y: i ? 10 : 0 } }; }); }); // «to» gốc thấp hơn «going» 10 px
  // các cặp dòng từng đứng cạnh nhau trong lúc thay từ: chân dòng giữ nguyên suốt nên lấy cặp cần xa nhất
  const cap = (i: number) => {
    const tren: O67[] = [{ d: B[i], x: xB[i], y: 0 }]; const duoi: O67[] = [{ d: B[i + 1], x: xB[i + 1], y: 0 }];
    const ds: [O67, O67][] = [[tren[0], duoi[0]]];
    if (C) { const t = { ...C[i][C[i].length - 1], y: 0 }; ds.push([t, duoi[0]], ...C[i + 1].map((c): [O67, O67] => [t, { ...c, y: 0 }])); }
    const ha = C && C[i].length > 1 ? 10 : 0;
    return Math.max([CHO.d1, CHO.d2][i], ...ds.map(([a, b], j) => cach67(a.d, a.x, b.d, b.x) + (j ? ha : 0)));
  };
  const yB = [0]; for (let i = 0; i + 1 < B.length; i++) yB.push(yB[i] + cap(i));
  // cụm 1: dòng to làm gốc, dòng nhỏ tìm chỗ lọt cạnh nét cao của dòng to, dòng vừa canh phải lùi 13 px; cả cụm lệch phải 96 px so với cụm 2
  const n = lA.length; const iTo = n === 1 ? 0 : 1; const to = dong67(lA[iTo], TO); const A: O67[] = [];
  const xTo = 96 - to.rong; let tren = 0;
  if (n > 1) {
    const d = dong67(lA[0], NHO); let tot = { gia: Infinity, x: xTo + 25, h: 0 };
    for (let dx = -Math.min(60, 0.5 * d.rong); dx <= Math.max(25, to.rong - d.rong); dx += 3) { const h = Math.max(CHO.tren, cach67(d, xTo + dx, to, xTo)); const gia = h + 0.25 * Math.abs(dx - 25); if (gia < tot.gia) tot = { gia, x: xTo + dx, h }; }
    A.push({ d, x: tot.x, y: -tot.h }); tren = tot.h;
  }
  A.push({ d: to, x: xTo, y: 0 });
  if (n > 2) { const d = dong67(lA[2], VUA); const x = 74 - d.rong + tho67(d); A.push({ d, x, y: Math.max(CHO.duoi, cach67(to, xTo, d, x)) }); }
  // cụm 1 đứng sao cho dòng cuối của nó ngang dòng cuối cụm 2 (checks và box cùng chân)
  const dy = (n > 2 ? yB[yB.length - 1] + 1.5 - A[2].y : (yB[yB.length - 1] + tren) / 2); for (const o of A) o.y += dy;
  const tat: O67[] = [...A, ...B.map((d, i) => ({ d, x: xB[i], y: yB[i] })), ...(C ? C.flatMap((c, i) => [{ ...c[c.length - 1], y: yB[i] }]) : [])];
  const h = { x0: Math.min(...tat.map((o) => o.x)), x1: Math.max(...tat.map((o) => o.x + o.d.rong)), y0: Math.min(...tat.map((o) => o.y - Math.max(...o.d.cot.tren))), y1: Math.max(...tat.map((o) => o.y + Math.max(0, ...Array.from(o.d.cot.duoi).filter(Number.isFinite)))) };
  return { A, iTo, B: tat.slice(n, n + B.length), C: C?.map((c, i) => c.map((o) => ({ ...o.le, y: yB[i] - 8 + o.le.y }))) ?? null, h, trungDau: n > 2 && lA[2] === lB[0] };
};

export const TruotO: React.FC<TruotOProps> = ({ cau, sau, cuoi, chuSau = "Now", mau = "#33B1EA", hop, bd, kt, het, moc, tiLe, lop = "ca", otich = false, lenNow = 335 }) => {
  const f = useCurrentFrame(); const { fps, width } = useVideoConfig(); const san = useFontSan();
  const doi30 = (v: number) => ((v - bd) * 30) / fps; const k = doi30(f);
  const bo = useMemo(() => (san ? xep67(cau, sau, cuoi) : null), [san, cau, sau, cuoi]);
  const now = useMemo(() => { if (!san || !chuSau) return null; const d = dong67(chuSau, NOW); const co = Math.min(NOW * 1.12, (NOW * 0.82 * width) / d.rong, NOW * Math.max(1, (0.76 * width) / d.rong)); return dong67(chuSau, co); }, [san, chuSau, width]);
  if (!bo || k < 0 || (het !== undefined && f >= het)) return null;
  const { h } = bo; const sc = tiLe ?? Math.min(hop.rong / (h.x1 - h.x0), hop.cao / (h.y1 - h.y0), 1.35);
  if (sc < 0.25) throw new Error(`TruotO: câu quá dài cho hộp ${hop.rong}x${hop.cao} (còn ${Math.round(sc * 100)}%); rút gọn chữ, thêm | hoặc nới hộp`);
  const caoChu = (h.y1 - h.y0) * sc; const ox = hop.x + hop.rong / 2 - ((h.x0 + h.x1) / 2) * sc;
  const oy = (hop.dung === "tren" ? hop.y : hop.dung === "duoi" ? hop.y + hop.cao - caoChu : hop.y + (hop.cao - caoChu) / 2) - h.y0 * sc;
  const nA = bo.A.length; const vaoA = moc?.slice(0, nA) ?? (nA === 3 ? [10, 14, 20] : nA === 2 ? [10, 14] : [14]); const vaoB = moc?.[nA] ?? 27; const ktK = kt === undefined ? Infinity : doi30(kt);
  const ve = (d: Dong67, x: number, y: number, key: string, s: Partial<TrangThai> = {}, ton: Ton = "trang", bong: Bong | null = [1.5 * sc, 3 * sc, 3.5 * sc, 0.4]) => (
    <VeLop key={key} m={{ s: d.s, vai: d.vai, co: d.co, ton, x: 0, y: 0, hang: 0, soTu: 1, vao: VAO.hien } as Mieng} s={{ ...YEN, ...s }} bong={bong} lop="ca" x={x} y={y} cuonY={0} duc={1} tam={[540, 960]} />
  );
  const dat = (o: O67, key: string, dx = 0, dy = 0, duc = 1, ton: Ton = "trang") => { const d = { ...o.d, co: o.d.co * sc }; return ve(d, ox + (o.x - o.d.trai + dx) * sc, oy + (o.y + dy) * sc, key, { duc }, ton); };
  const out: React.ReactNode[] = [];
  if (lop !== "truoc") {
    // từ lớn sau lưng người: trồi từ dưới lên ngay khung đầu, cắt cứng khi cụm 2 vào
    if (now && k < vaoB) out.push(ve(now, (width - now.rong) / 2 - now.trai + 12, hop.y - lenNow + 0.727 * NOW, "now", { y: tra(BANG_NOW, k), duc: 0.9 + 0.1 * kep(k / 5) }, { mau: "#000" }, [0, 3, 3.5, 0.45]));
    if (otich !== false) {
      const so = Math.max(0, Math.floor(otich.so)); const c = otich.canh ?? 115; const net = otich.net ?? 8.5; const nua = net / 2;
      const op = Math.min(kep((k - (vaoB - 7)) / 15), 1 - kep((k - ktK + 1.5) / 8.5));
      // khung ô: một nét chạy từ góc trên phải sang trái, xuống, sang phải, lên; dấu tích vẽ cùng lúc
      if (op > 0.01) for (let i = 0; i < so; i++) {
        const p = tra(VE_O, k - (vaoB - 12) - 4 * i); if (p <= 0) continue;
        out.push(
          <div key={`ot${i}`} style={{ position: "absolute", left: otich.x, top: otich.y + i * 1.304 * c, width: c, height: c, filter: "drop-shadow(0 3px 3px rgba(0,0,0,.35))", opacity: op }}>
            <svg viewBox={`0 0 ${c} ${c}`} width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
              <path d={`M ${c} ${nua} L ${nua} ${nua} L ${nua} ${c - nua} L ${c - nua} ${c - nua} L ${c - nua} ${0}`} fill="none" stroke="#000" strokeWidth={net} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - p} />
              <path d={`M ${0.193 * c} ${0.53 * c} L ${0.462 * c} ${0.8 * c} L ${0.84 * c} ${0.165 * c}`} fill="none" stroke="#000" strokeWidth={0.118 * c} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - p} />
            </svg>
          </div>,
        );
      }
    }
  }
  if (lop !== "sau") {
    if (k < vaoB) bo.A.forEach((o, i) => { if (k >= vaoA[i]) out.push(dat(o, `a${i}`, 0, 0, 1, i === bo.iTo ? { mau } : "trang")); });
    else {
      let buoc = Math.floor((k - ktK) / 3 + 1e-6); // số từ của cụm cuối đã hiện, trừ một
      bo.B.forEach((o, i) => {
        const tuC = bo.C?.[i]; const hien = tuC && buoc >= 0 ? Math.min(buoc, tuC.length - 1) : -1; if (tuC) buoc -= tuC.length;
        if (tuC && hien >= 0) { tuC.slice(0, hien + 1).forEach((o1, j) => out.push(dat(o1, `c${i}-${j}`))); return; } // cắt cứng vào đúng dòng cũ
        const t = k - vaoB - (i === 2 ? 2 : 0); if (t < 0) return;
        if (i === 0) { const a = bo.A[2]; const p = bo.trungDau ? tra(BANG_DOI, t) : 0; out.push(dat(o, "b0", p ? (a.x + a.d.rong - o.x - o.d.rong) * p : 0, p ? (a.y - o.y) * p : 0)); return; }
        out.push(dat(o, `b${i}`, -tra(BANG_TRUOT, t), 0, tra(RO_TRUOT, t)));
      });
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
