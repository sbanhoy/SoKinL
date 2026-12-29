// vat-dong.tsx: nhóm «vật động» học từ @melissaortarealtor: chữ lao góc, đổi dòng theo sóng, khoét sáng, số bay xuyên, kính lúp, thẻ sọc, đặt trên lòng bàn tay.
// Số đo đọc từng khung ở day/<mốc>/*.jpg; k luôn là số khung 30 hình/giây.
import React, { useId, useLayoutEffect, useMemo, useState } from "react";
import { continueRender, delayRender, interpolateColors, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ChuMo, type HopChu, VeLop, xepKhoi } from "../ChuMo";
import { type TrangThai, type Vao, VAO } from "../dong";
import { DAO, co_, loi, noRong, tachKyTu } from "../do-nghe";
import { type Cum, tuTrong } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import { type BonGoc, type Diem, gocLuc, maTran } from "../mat";
import { type TenVai, VAI, type Vai, useFontSan } from "../phong";
import { type Bong, type HangXep, type Mieng, type Nhom, beNgangNhom, chu, coBong, doc, doi, gop, hop as hopMuc, ngang } from "../xep";

// Vai chữ riêng của nhóm, ghi thêm vào bảng chung lúc chạy (tên có đầu vd nên không đụng ai).
const VAI_RIENG: Record<string, Vai> = {
  vdDenNghieng: { ho: "MoInterTight", net: 860, nghieng: true, gian: -0.045, gianTu: 0.07 }, vdVuaNghieng: { ho: "MoInterTight", net: 400, nghieng: true, gian: -0.05 },
  vdKhoet: { ho: "MoInterTight", net: 660, gian: -0.022 }, vdTay: { ho: "MoInterTight", net: 700, gian: -0.04 },
};
Object.assign(VAI, VAI_RIENG);
const V = { denNghieng: "vdDenNghieng" as TenVai, vuaNghieng: "vdVuaNghieng" as TenVai, khoet: "vdKhoet" as TenVai, tay: "vdTay" as TenVai };

const YEN: TrangThai = { x: 0, y: 0, nhoeX: 0, nhoeY: 0, duc: 1, tiLe: 1, xoay: 0, lat: 1, co: 1 };
const kep = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Nội suy bảng thưa [khung, trị số]; ngoài bảng thì giữ đầu mút. */
const noi = (b: ReadonlyArray<readonly [number, number]>, t: number) => { const i = b.findIndex(([a]) => a >= t); if (i < 0) return b[b.length - 1][1]; if (i === 0) return b[0][1]; const [p, q] = [b[i - 1], b[i]]; return p[1] + ((q[1] - p[1]) * (t - p[0])) / (q[0] - p[0]); };
/** Nội suy bảng đủ từng khung. */
const theoBang = (b: readonly number[], k: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(k))); const j = Math.min(b.length - 1, i + 1); return b[i] + (b[j] - b[i]) * kep(k - i); };
const em = (t: number) => { const u = kep(t); return u * u * (3 - 2 * u); };
/** Dòng chốt: dòng cuối cùng có *từ khoá*; câu không đánh dấu thì dòng cuối. */
const dongChot = (cau: Cum[][]) => cau.reduce((a, d, i) => (co_(d, "khoa") ? i : a), cau.length - 1);
const useK = (bd: number) => { const { fps } = useVideoConfig(); return ((useCurrentFrame() - bd) * 30) / fps; };
const sangK = (f: number | undefined, bd: number, fps: number) => (f === undefined ? Infinity : ((f - bd) * 30) / fps);
type VeChuProps = { ms: ReadonlyArray<{ m: Mieng; s: TrangThai | null }>; x: number; y: number; bong: Bong | null; mat?: string };
/** Chữ đảo màu không bóng, rực như gốc: đảo rồi nhân sáng. */
const VeDao: React.FC<Omit<VeChuProps, "bong">> = ({ ms, x, y }) => (
  <>{(["chu", "nhan"] as const).map((lop) => ms.map(({ m, s }, i) => (s && s.duc > 0.003 ? <VeLop key={lop + i} m={m} s={s} bong={null} lop={lop} x={x + m.x} y={y + m.y} cuonY={0} duc={1} tam={[0, 0]} /> : null)))}</>
);
/** Vẽ hết bóng rồi mới vẽ chữ: chữ tách từng ký tự mà không bị bóng ký tự sau làm bẩn ký tự trước. */
const VeChu: React.FC<VeChuProps> = ({ ms, x, y, bong, mat }) => (
  <>{(bong ? (["bong", "chu"] as const) : (["chu"] as const)).map((lop) => ms.map(({ m, s }, i) => (s && s.duc > 0.003 ? <VeLop key={lop + i} m={m} s={s} bong={bong} lop={lop} x={x + m.x} y={y + m.y} cuonY={0} duc={1} tam={[0, 0]} mat={mat} /> : null)))}</>
);

/** Hai dòng: grotesk trắng trên, serif nghiêng vàng chanh dưới, cùng tâm, dòng vàng thọc lên chân chữ trắng. */
type CoCap = { vaiTren: TenVai; coTren: number; tonTren: string; coDuoi: number; tonDuoi: string; buoc: number };
const CAP_DOI: CoCap = { vaiTren: "grotNghieng", coTren: 128, tonTren: "#EDEDEF", coDuoi: 140, tonDuoi: "#FBF52A", buoc: 0.5 };
const CAP_TAY: CoCap = { vaiTren: V.tay, coTren: 70, tonTren: "#FFFFFF", coDuoi: 75, tonDuoi: "#F7FA1E", buoc: 0.45 };
const SONG: Vao = { ...VAO.hien, tuDo: (k) => ({ y: 54 * Math.pow(0.865, k), duc: kep(0.14 + (0.86 * k) / 13), nhoeY: Math.max(0, 5 - 2 * k) }) };
const LEN_TU: Vao = { ...VAO.hien, tuDo: (k) => ({ y: 50 * Math.pow(0.84, k), duc: kep(0.2 + 0.085 * k), nhoeY: Math.max(0, 6 - 2 * k) }) };
// Bộ 66, đo trên gốc từng khung 29/12/2026: chữ trắng (từng từ) và chữ vàng (từng ký tự) đi chung một đường lên; trên cỡ chữ vàng 140 px.
const SONG_Y = [50.75, 41.5, 34.25, 28.75, 24.25, 20.25, 17.25, 14.25, 12, 10, 8, 6.25, 5, 4, 2.75, 2, 1.25, 0.75, 0.25, 0];
const SONG_RO = [0.19, 0.37, 0.5, 0.58, 0.64, 0.7, 0.76, 0.8, 0.85, 0.88, 0.91, 0.93, 0.95, 0.96, 0.98, 0.99, 1];
const SONG_NHOE = [2.9, 2.4, 1.8, 1.4, 1.2, 1, 0.8, 0.6, 0.4, 0];
const TRE_CHU = 0.7; // khung mỗi ký tự, tính cả dấu cách
const songTre = (tre: number): Vao => ({ ...VAO.hien, tuDo: (k) => (k < tre ? { duc: 0 } : { y: theoBang(SONG_Y, k - tre), duc: theoBang(SONG_RO, k - tre), nhoeY: theoBang(SONG_NHOE, k - tre) }) });
const SONG_TU = songTre(0);
/** Dòng cũ nhấc rất nhẹ ba khung rồi mới vọt lên, mờ dần theo quãng vọt. */
const RA_Y = [0, 1, 2, 4, 8, 15, 24, 38, 55]; const RA_RO = [1, 1, 1, 0.97, 0.77, 0.5, 0.24, 0.1, 0]; const RA_NHOE = [0, 0.3, 0.3, 0.6, 1.2, 2, 2.6, 4, 5];
const RA_SOM = 2.7; // khung: dòng cũ bắt đầu nhấc trước khi dòng mới hiện
// Câu chốt của bộ 66 («All without / Disrupting», «The main / Home»), đo 29/12/2026.
const CHOT_Y = [0, 0.8, 3.3, 8.3, 16.3, 29, 50, 70, 92]; const CHOT_RO = [1, 1, 1, 0.97, 0.93, 0.72, 0.45, 0.2, 0]; const CHOT_NHOE = [0, 0.3, 0.7, 1.4, 2.3, 3.6, 5, 6, 6];
const TAN = 11; // khung: cụm cuối mờ dần tại chỗ
const laVang = (cau: Cum[][], i: number) => (cau.some((d) => co_(d, "mem")) ? co_(cau[i], "mem") : cau.length > 1 && i === cau.length - 1);
/** Như tachKyTu, mỗi ký tự một độ trễ theo chỗ đứng trong câu (dấu cách cũng tính). */
const tachSong = (s: string, vai: TenVai, co: number, vao: (j: number) => Vao, them: Partial<Mieng>): Nhom => {
  const n = tachKyTu(s, vai, co, VAO.hien, them);
  let j = -1;
  return { ...n, mieng: n.mieng.map((m) => { j += m.soTu && j >= 0 ? 2 : 1; return { ...m, vao: vao(j) }; }) };
};
const dungCap = (c: CoCap, tachVang: boolean) => (cau: Cum[][]): Nhom => {
  const hang = cau.map((d, i) => laVang(cau, i)
    ? tachVang ? tachSong(loi(d), "castoro", c.coDuoi, (j) => songTre(j * TRE_CHU), { ton: { mau: c.tonDuoi }, lop: 5 }) : chu(loi(d), "castoro", c.coDuoi, SONG, { ton: { mau: c.tonDuoi }, lop: 5 })
    : ngang(tuTrong(loi(d)).map((t) => chu(t, c.vaiTren, c.coTren, tachVang ? SONG_TU : LEN_TU, { ton: { mau: c.tonTren } })), 0.17 * c.coTren));
  const rong = Math.max(...hang.map(beNgangNhom));
  return doc(hang.map((n, i): HangXep => {
    const giua = (rong - beNgangNhom(n)) / 2;
    const khac = i > 0 && laVang(cau, i) !== laVang(cau, i - 1); // khác màu mới được chồng nét, nhưng dấu thì luôn hở
    return { n, lui: giua, khe: khac ? -8 : 6, de: khac ? 0.34 * c.coTren : undefined, cat: khac ? 3 : undefined, buoc: c.buoc * c.coDuoi };
  }));
};

const BAC_SERIF = "linear-gradient(97deg,#fff 0 40%,#8d8a90 50%,#77717A 58%,#9c98a0 66%,#cfccd2 76%,#e9e8ea 90%)";
const BAC_NHO = "linear-gradient(97deg,#c9c7cb 12%,#A9A6A8 34%,#f4f4f4 58%,#fff 76%)";
const DOC_NGHIENG = 3; // độ: dòng trên nằm nghỉ hơi dốc xuống phải
/** Xoay cả hàng quanh mép trái mà vẫn đo mực đúng: từng mảnh xoay, chân tụt dần theo độ dốc. */
const docXuong = (n: Nhom, gocDo: number): Nhom => gop(n.mieng.map((m) => doi(chu(m.s, m.vai, m.co, m.vao, { ...m, x: 0, y: 0, xoay: gocDo }), m.x, m.x * Math.tan((gocDo * Math.PI) / 180))));

const SO_CON = [172, 107, 71, 47, 33, 18, 11, 4, 2, 0];
const SO_NHOE = [20, 13, 8, 5, 3, 1, 0];
const SO_MO = [0.12, 0.5, 0.65, 0.75, 0.85, 1];
const BAY_XUYEN: Vao = { ...VAO.hien, tuDo: (k) => ({ y: theoBang(SO_CON, k), nhoeY: theoBang(SO_NHOE, k), duc: theoBang(SO_MO, k) }) };
const SO_RA = [0, 5, 14, 24, 46, 72, 106, 163, 235];
const SO_RA_MO = [1, 0.97, 0.92, 0.88, 0.83, 0.75, 0.66, 0.5, 0.34];

const THE_CON = [119, 76, 58, 41, 24, 22, 13, 6, 4, 0];
const truot = (huong: "len" | "trai" | "phai"): Vao => ({ ...VAO.hien, tuDo: (k) => {
  const c = theoBang(THE_CON, k); const v = Math.min(24, (c - theoBang(THE_CON, k + 1)) * 0.5);
  if (huong === "len") return { y: c, nhoeY: v, duc: kep(0.18 + 0.16 * k) };
  return { x: huong === "trai" ? c : -c, nhoeX: v, duc: kep(0.3 + 0.16 * k) };
} });
/** 004 đo từng khung: sau khi vào chỗ mỗi dòng còn lắc riêng quanh đầu trái, từ nghiêng xuống phải sang nghiêng lên phải. Khung của cảnh, độ. */
const LAC_THE = [[[8, -3], [13, -1.4], [19, 1.8], [25, 0.8], [31, -0.8], [37, -1.5], [43, -1.9], [50, -1.4]], [[18, -2], [22, 0.3], [25, 1.8], [28, 3], [31, 3.6], [35, 3.1], [37, 0.8], [39, -0.8], [41, -2.3], [45, -3.8], [50, -3.6]], [[14, -3.5], [21, -0.6], [24, 1.3], [27, 2.7], [31, 3.2], [35, 1.8], [37, -0.3], [41, -1.9], [45, -2.9], [50, -3.4]]] as const;
const lacThe = (v: Vao, vai: 0 | 1 | 2): Vao => ({ ...v, tuDo: (k) => ({ ...v.tuDo!(k), xoay: noi(LAC_THE[vai], k + [8, 18, 14][vai]) }) });
const dungThe = (cau: Cum[][], vung: boolean): Nhom => {
  const c = dongChot(cau);
  const coKhoa = cau.some((d) => co_(d, "khoa"));
  const hang = cau.map((d, i) => {
    const co = vung ? (i === c ? 176 : 122) : 130;
    const vao = truot(!vung ? "len" : i === 0 && cau.length > 1 ? "phai" : i === c ? "trai" : "len");
    const vaoLac = vung ? lacThe(vao, i === 0 && cau.length > 1 ? 0 : i === c ? 1 : 2) : vao;
    return ngang(d.flatMap((x) => (vung ? [x.s] : tuTrong(x.s)).map((t) => { const den = x.loai === "khoa" || (!coKhoa && i === c); return chu(t, "popDam", co, vaoLac, { ton: den ? { mau: "#000000" } : "trang", vien: 0.016 * co, lop: den ? 1 : 5 }); })), 0.13 * co);
  });
  const rong = Math.max(...hang.map(beNgangNhom));
  return doc(hang.map((n, i): HangXep => ({ n, lui: vung ? 0.12 * i * (rong - beNgangNhom(n)) : (rong - beNgangNhom(n)) / 2, khe: vung ? 0 : 3, de: vung ? (i === 2 ? 58 : 34) : 14, cat: vung ? 6 : 14, cacLui: vung ? [] : undefined })));
};
const VAO_KHOET: Vao = { ...VAO.hien, tuDo: (k) => { const n = 28 * Math.pow(kep(1 - k / 7), 1.6); return { nhoeX: n, nhoeY: n, duc: kep((k + 1) / 7) }; } };

const TROI_CHAM: Vao = { ...VAO.hien, tuDo: (k) => ({ y: 62 * Math.pow(0.8, k), duc: kep(0.12 + 0.09 * k), nhoeY: Math.max(0, 9 - 1.1 * k) }) };
export const KIEU: Record<string, KieuMo> = {
  // Bảng này giữ bố cục; cú lao phối cảnh nằm ở <LaoGoc>. Gọi thẳng ChuMo thì chữ chỉ hiện tại chỗ.
  "corner-tumble-in": {
    nguon: "026 «tub and / shower»",
    dung: (cau) => {
      const c = dongChot(cau);
      const phu = cau.map((d, i) => (i === c ? null : docXuong(ngang(d.flatMap((x) => (x.loai === "mem" ? [chu(x.s, "serifNghieng", 168, VAO.hien, { ton: { ruot: BAC_SERIF }, lop: 2 })] : tuTrong(x.s).map((t) => chu(t, "grotNghieng", co_(d, "mem") ? 104 : 128, VAO.hien, { ton: co_(d, "mem") ? { ruot: BAC_NHO } : "trang", lop: 1 })))), 20), DOC_NGHIENG)));
      const rongPhu = Math.max(0, ...phu.map((n) => (n ? beNgangNhom(n) : 0)));
      const { n: chot, co } = noRong((x) => chu(loi(cau[c]), V.denNghieng, x, VAO.hien, { ton: { mau: "#FFFF2E" }, lop: 9 }), rongPhu + 27, 140, 250);
      const rong = Math.max(rongPhu, beNgangNhom(chot)); // hai mép phải bằng nhau, từ khoá thò trái
      return doc(phu.map((n, i): HangXep => { const x = n ?? chot; return { n: x, lui: rong - beNgangNhom(x), khe: 0.05 * co, de: 0.06 * co, buoc: 0.55 * (n && i ? 104 : co) }; }));
    },
    nhip: (_i, m) => m.hang * 5, ra: (g) => (g >= 10 ? null : { duc: 1 - g / 10 }), raLech: (i) => (i ? 1.5 : 0), bong: [3, 6, 7, 0.35],
  },
  // Một lựa chọn thì gọi ChuMo được; đổi lựa chọn thì dùng <DoiDong>.
  "fixed-line-swap-letter-wave": {
    nguon: "032 «Potential for / A studio»",
    dung: dungCap(CAP_DOI, true), nhip: (_i, m, j) => (m.lop === 5 ? 10 : j * 3), ra: (g) => (g >= 8 ? null : { y: -theoBang(RA_Y, g), duc: theoBang(RA_RO, g), nhoeY: theoBang(RA_NHOE, g) }), raLech: () => -RA_SOM, bong: [0, 4, 8, 0.35],
  },
  // Bố cục cho <KhoetSang>.
  "cutout-dim-ground-type": {
    nguon: "115 «Walking / Trail»",
    dung: (cau) => {
      const c = dongChot(cau);
      const phu = cau.map((d, i) => (i === c ? null : chu(loi(d), V.khoet, 285, VAO_KHOET)));
      const rongPhu = Math.max(1, ...phu.map((n) => (n ? beNgangNhom(n) : 0)));
      const { n: chot, co } = noRong((x) => chu(loi(cau[c]), V.khoet, x, VAO_KHOET, { lop: 9 }), 0.78 * rongPhu, 340, 430);
      return doc(phu.map((n, i): HangXep => (n ? { n, khe: 18 } : { n: chot, khe: 0.05 * co, lui: i ? 0.24 * co : 0 })));
    },
    nhip: (_i, m) => 3 + m.hang * 3, ra: (g) => (g >= 6 ? null : { duc: 1 - g / 6, nhoeX: g, nhoeY: g }), raLech: (i) => i * 4, bong: [0, 0, 5, 0.5],
  },
  "number-plus-italic-label-flythrough": {
    nguon: "055 «4 / beds», «2 / baths»; gọi nối tiếp nhau, mỗi số một cảnh",
    dung: (cau, o) => {
      const iSo = cau.some((d) => co_(d, "khoa")) ? dongChot(cau) : 0;
      const nhan = cau.map((d, i) => (i === iSo ? null : chu(loi(d), "serifNghieng", 132, BAY_XUYEN, { ton: { mau: o.nen === "sang" ? "#FFFFFF" : "#FBFEB8" }, lop: 5 })));
      const rongNhan = Math.max(1, ...nhan.map((n) => (n ? beNgangNhom(n) : 0)));
      const { n: so, co } = noRong((x) => chu(loi(cau[iSo]), "popDam", x, BAY_XUYEN, { ton: o.nen === "sang" ? { mau: "#000000" } : "trang", bong: [3, 4, 4, 0.3], lop: 1 }), 0.43 * rongNhan, 165, 250);
      const rong = Math.max(rongNhan, beNgangNhom(so));
      return doc(nhan.map((n, i): HangXep => (n ? { n, lui: (rong - beNgangNhom(n)) / 2, khe: 2, de: 18, buoc: 0.5 * 132 } : { n: so, lui: Math.max(0, (rong - beNgangNhom(so)) / 2 - 27), khe: 0.06 * co, de: 4 })));
    },
    nhip: (_i, m) => m.hang * 2, ra: (g) => (g >= 9 ? null : { y: -theoBang(SO_RA, g), duc: theoBang(SO_RA_MO, g), nhoeY: Math.min(20, 0.3 * (theoBang(SO_RA, g + 1) - theoBang(SO_RA, g))) }), raLech: (i) => (i ? 0.5 : 0), bong: [3, 4, 4, 0.34],
  },
  // Chữ của <TheSoc>: dòng rộng nhất bằng bề rộng thẻ.
  "title-stack-behind-head": {
    nguon: "066 «One of / Lehigh's / MOST» sau lưng người: ba dòng trồi từ dưới, lệch nhau 3 khung",
    dung: (cau) => { const ns = cau.map((d) => (co_(d, "khoa") ? chu(loi(d), "popDam", 226, TROI_CHAM, { lop: 1 }) : co_(d, "mem") ? chu(loi(d), "popDam", 122, TROI_CHAM, { ton: { mau: "#0B0B0B" }, lop: 5 }) : chu(loi(d), "popManh", 92, TROI_CHAM, { lop: 3 }))); const r = Math.max(...ns.map(beNgangNhom)); return doc(ns.map((n): HangXep => ({ n, lui: (r - beNgangNhom(n)) / 2, khe: 4, de: 26 }))); },
    nhip: (_i, m) => m.hang * 3, ra: (g) => (g >= 10 ? null : { y: -0.5 * g * g, duc: 1 - g / 10, nhoeY: 0.7 * g }), raLech: (i, n) => (n - 1 - i) * 0.6, bong: [2, 3, 6, 0.25],
  },
  "scanline-tile-card": { gian: { popDam: -0.06 }, nguon: "053 «Our First / Chick-fil-A»", dung: (cau) => dungThe(cau, false), nhip: (_i, m, j) => (m.hang ? 7 + m.hang * 3 : 0) + j * (m.hang ? 2 : 1), ra: (g) => (g >= 4 ? null : { duc: theoBang([1, 0.85, 0.45, 0.14, 0], g) }), raLech: () => 0, bong: [3, 3, 3, 0.3] },
  "scanline-region-lockup": { gian: { popDam: -0.06 }, nguon: "004 «Located / heart / in the»", dung: (cau) => dungThe(cau, true), nhip: (_i, m) => (m.hang === 0 ? 0 : m.lop === 1 ? 10 : 6), ra: "cat", raLech: () => 0, bong: [0, 2, 6, 0.25] },
  // Bố cục cho <HaiLongTay>.
  "palm-tracked-pair": { nguon: "104 «Price with / Data»", dung: dungCap(CAP_TAY, false), nhip: (_i, m) => m.hang * 2, ra: "mo", raLech: () => 0, bong: [0, 3, 4, 0.3] },
};
themKieu(KIEU);

// ───────── 1. corner-tumble-in: tấm bảng phối cảnh bay từ góc dưới lên mặt tường ─────────
// Độ lệch chân trái (x, y), chân phải (x, y) và độ cao phóng ở mỗi mép, đo từng khung.
type HangBay = readonly [k: number, tx: number, ty: number, tCao: number, px: number, py: number, pCao: number];
const BAY_PHAI: readonly HangBay[] = [[0, 293, 1276, 5.3, 420, 800, 3.9], [1, 211, 764, 3.8, 275, 530, 3], [2, 148, 441, 2.9, 211, 319, 2.05], [3, 119, 274, 2.2, 156, 200, 1.73], [4, 82, 171, 1.77, 111, 141, 1.5], [5, 56, 126, 1.55, 74, 115, 1.4], [6, 37, 80, 1.35, 56, 74, 1.24], [8, 19, 46, 1.2, 28, 40, 1.13], [10, 11, 30, 1.1, 14, 24, 1.07], [13, 4, 11, 1.03, 5, 8, 1.02], [16, 0, 0, 1, 0, 0, 1]];
const BAY_TRAI: readonly HangBay[] = [[0, -45, 890, 1.7, -26, 605, 0.95], [1, -19, 542, 1.38, 7, 326, 0.88], [2, -19, 356, 1.25, 7, 208, 0.9], [3, -17, 249, 1.18, 9, 148, 0.93], [4, -11, 178, 1.13, 9, 115, 0.95], [5, -7, 126, 1.09, 7, 74, 0.97], [6, -6, 85, 1.06, 6, 45, 0.98], [8, -4, 41, 1.03, 4, 22, 0.99], [10, -2, 11, 1.01, 2, 7, 1], [12, 0, 0, 1, 0, 0, 1]];
const bayLuc = (b: readonly HangBay[], k: number) => [1, 2, 3, 4, 5, 6].map((c) => noi(b.map((h) => [h[0], h[c]] as const), k));
export type LaoGocProps = { /** «_bồn tắm_ và|*vòi sen*»: _giọng mềm_ serif ánh bạc, dòng *từ khoá* vàng cam */ cau: string; hop: HopChu; bd: number; kt?: number; /** khung lao vào của từng cụm (phần trên, từ khoá, phần dưới), tính từ bd */ moc?: number[] };
export const LaoGoc: React.FC<LaoGocProps> = ({ cau, hop, bd, kt, moc }) => {
  const { fps } = useVideoConfig();
  const k = useK(bd);
  const san = useFontSan();
  const { rong, cao } = hop;
  const x = useMemo(() => (san ? xepKhoi("corner-tumble-in", cau, rong, cao, { nen: "toi", luiDuoi: 0 }) : null), [san, cau, rong, cao]);
  if (!x || k < 0) return null;
  const { khoi, K } = x;
  const hangChot = khoi.mieng.find((m) => m.lop === 9)?.hang ?? 0;
  const gx = hop.x + (hop.can === "giua" ? (rong - khoi.rong) / 2 : hop.can === "phai" ? rong - khoi.rong : 0);
  const gy = hop.y + (hop.dung === "duoi" ? cao - khoi.cao : hop.dung === "giua" ? (cao - khoi.cao) / 2 : 0);
  const cum = [khoi.mieng.filter((m) => m.hang < hangChot), khoi.mieng.filter((m) => m.hang === hangChot), khoi.mieng.filter((m) => m.hang > hangChot)].map((ms, c) => ({ ms, c })).filter((x1) => x1.ms.length > 0);
  if (moc && moc.length !== cum.length) throw new Error(`LaoGoc: câu có ${cum.length} cụm (phần trên, từ khoá, phần dưới) mà moc có ${moc.length} mốc`);
  const g = k - sangK(kt, bd, fps);
  const bong = coBong(K.bong, Math.min(1, khoi.k));
  const ti = kep(khoi.k, 0.8, 1.3);
  return (
    <>{cum.map(({ ms, c }, i) => {
      const kc = k - (moc ? (moc[i] * 30) / fps : i * 5);
      const mo = g < 0 ? 1 : kep(1 - (g - (c === 1 ? 1.5 : 0)) / 9);
      if (kc < 0 || mo <= 0) return null;
      const h = hopMuc(gop(ms.map((m) => doi(chu(m.s, m.vai, m.co, m.vao, { xoay: m.xoay }), m.x, m.y))));
      const chan = Math.max(...ms.map((m) => m.y));
      const c0 = chan - h.dinh;
      const [tx, ty, tC, px, py, pC] = bayLuc(c === 1 ? BAY_TRAI : BAY_PHAI, kc);
      const [xt, xp, yc] = [gx + h.trai, gx + h.phai, gy + chan];
      const goc: BonGoc = [[xt + tx * ti, yc + ty * ti - c0 * tC], [xp + px * ti, yc + py * ti - c0 * pC], [xp + px * ti, yc + py * ti], [xt + tx * ti, yc + ty * ti]];
      const cam = kep((kc - 1) / 10); // lúc bay vàng trơn, chạm tường mới ánh cam
      const [d, v] = [interpolateColors(cam, [0, 1], ["#F4FF33", "#F07C2E"]), interpolateColors(cam, [0, 1], ["#F4FF33", "#FFB52C"])];
      const ruot = `linear-gradient(100deg,#FFFF2E 27%,${v} 38%,${d} 43% 53%,${v} 62%,#FFFF2E 72%)`;
      return <VeChu key={c} ms={ms.map((m) => ({ m: { ...m, x: m.x - h.trai, y: m.y - h.dinh, ...(m.lop === 9 ? { ton: { ruot } } : {}) }, s: { ...YEN, duc: mo } }))} x={0} y={0} bong={bong} mat={maTran(h.phai - h.trai, c0, goc)} />;
    })}</>
  );
};

// ───────── 2. fixed-line-swap-letter-wave: dòng trên đứng yên, dòng dưới đổi lựa chọn theo sóng ký tự ─────────
type CapDaXep = { tren: Mieng[]; duoi: Mieng[][]; k: number; rong: number; cao: number; /** chân dòng dưới */ chan: number };
/** Mọi lựa chọn dùng chung một bước dòng và một cỡ, nên đổi chữ mà dòng trên không nhúc nhích. Gốc x ở giữa. */
const xepCap = (c: CoCap, tach: boolean, tren: string, duoi: string[], rong: number, cao: number, toiDa: number): CapDaXep => {
  const cap = duoi.map((d) => {
    const n = dungCap(c, tach)([[{ s: tren.normalize("NFC"), loai: "thuong" }], [{ s: d.normalize("NFC"), loai: "mem" }]]);
    const h = hopMuc(n);
    const giua = n.mieng.map((m) => ({ ...m, x: m.x - (h.phai + h.trai) / 2 }));
    return { t: giua.filter((m) => m.hang === 0), u: giua.filter((m) => m.hang === 1), h };
  });
  const buoc = Math.max(...cap.map((x) => x.u[0].y));
  const dinh = Math.min(...cap.map((x) => x.h.dinh)); const day = Math.max(...cap.map((x) => x.h.day + buoc - x.u[0].y));
  const rongNhat = Math.max(...cap.map((x) => x.h.phai - x.h.trai));
  const k = Math.min(toiDa, rong / rongNhat, cao / (day - dinh));
  if (k * c.coDuoi < 34) throw new Error(`«${tren} / ${duoi.join(", ")}» chỉ còn ${(k * c.coDuoi).toFixed(0)} px trong hộp ${rong}x${cao}. Bớt chữ hoặc nới hộp`);
  const dat = (ms: Mieng[], y: number) => ms.map((m) => ({ ...m, co: m.co * k, x: m.x * k, y: (y - dinh) * k }));
  return { tren: dat(cap[0].t, 0), duoi: cap.map((x) => dat(x.u, buoc)), k, rong: rongNhat * k, cao: (day - dinh) * k, chan: (buoc - dinh) * k };
};
/** g: khung kể từ lúc dòng cũ bắt đầu nhấc. */
const bayLen = (s: TrangThai, g: number, co: number): TrangThai | null => (g < 0 ? s : g >= 8 ? null : { ...s, y: s.y - co * theoBang(RA_Y, g), duc: s.duc * theoBang(RA_RO, g), nhoeY: Math.max(s.nhoeY, co * theoBang(RA_NHOE, g)) });
const vaoLuc = (m: Mieng, kr: number, co = 1): TrangThai | null => { if (kr < 0) return null; const s = { ...YEN, ...m.vao.tuDo?.(kr) }; return { ...s, y: s.y * co, nhoeY: s.nhoeY * co }; };
/** Một cụm chốt nối sau các lựa chọn. `dao`: dòng dưới đảo màu theo nền; `roi`: rơi từ trên xuống và đẩy cụm trước tụt xuống. */
export type CumChot = { tren: string; duoi: string; moc: number; dao?: boolean; roi?: boolean };
export type DoiDongProps = { tren: string; /** các lựa chọn, đổi lần lượt */ duoi: string[]; hop: HopChu; bd: number; /** khung hiện của từng lựa chọn, tính từ bd */ moc: number[]; kt?: number; /** câu chốt; có thì cụm cuối cùng mờ dần tại chỗ từ kt */ chot?: CumChot[] };
export const DoiDong: React.FC<DoiDongProps> = ({ tren, duoi, hop, bd, moc, kt, chot }) => {
  const { fps } = useVideoConfig();
  const k = useK(bd);
  const san = useFontSan();
  if (moc.length !== duoi.length) throw new Error(`DoiDong: ${duoi.length} lựa chọn mà moc có ${moc.length} mốc`);
  const khoa = duoi.join("|"); const khoaChot = (chot ?? []).map((c) => `${c.tren}|${c.duoi}`).join("\n");
  const { rong, cao } = hop;
  const b = useMemo(() => {
    if (!san) return null;
    const chinh = xepCap(CAP_DOI, true, tren, khoa.split("|"), rong, cao, 1.35);
    // cụm chốt giữ cỡ và chân chữ của cụm chính; câu dài quá mới co lại
    const sau = khoaChot ? khoaChot.split("\n").map((c) => { const [t, d] = c.split("|"); return xepCap(CAP_DOI, true, t, [d], rong, cao, chinh.k); }) : [];
    return { ...chinh, sau };
  }, [san, tren, khoa, khoaChot, rong, cao]);
  if (!b || k < 0) return null;
  const x = hop.x + (hop.can === "trai" ? b.rong / 2 : hop.can === "phai" ? rong - b.rong / 2 : rong / 2);
  const y = hop.y + (hop.dung === "duoi" ? cao - b.cao : hop.dung === "giua" ? (cao - b.cao) / 2 : 0);
  const het = sangK(kt, bd, fps);
  const bong = coBong([0, 4, 8, 0.35], Math.min(1, b.k));
  const bat = moc.map((m) => (m * 30) / fps); const batChot = (chot ?? []).map((c) => (c.moc * 30) / fps);
  const hetChinh = Math.min(het, batChot[0] ?? Infinity); // lúc cả cụm chính nhường chỗ
  const cac = b.duoi.map((ms, i) => {
    const ra = Math.min(hetChinh, i + 1 < bat.length ? bat[i + 1] : Infinity) - RA_SOM;
    return { cu: i + 1 < bat.length && k >= bat[i + 1], ms: ms.map((m, j) => { const s = k >= ra + 8 ? null : vaoLuc(m, k - bat[i], b.k); return { m, s: s && bayLen(s, k - ra, b.k) }; }) };
  });
  const cumChot = b.sau.map((c, i) => {
    const { dao, roi } = chot![i]; const g = k - batChot[i]; const cuoi = i === b.sau.length - 1;
    const chieu = !cuoi && chot![i + 1].roi ? 1 : -1; // cụm sau rơi xuống thì cụm này tụt xuống theo
    const ra = cuoi ? k - het : k - batChot[i + 1] + 3;
    const luc = (m: Mieng, tre: number): TrangThai | null => {
      const s = vaoLuc(m, g - tre, c.k);
      if (!s || (ra >= (cuoi ? TAN : 8))) return null;
      const v = { ...s, y: roi ? -s.y : s.y };
      if (ra <= 0) return v;
      return cuoi ? { ...v, duc: v.duc * (1 - ra / TAN) } : { ...v, y: v.y + chieu * c.k * theoBang(CHOT_Y, ra), duc: v.duc * theoBang(CHOT_RO, ra), nhoeY: Math.max(v.nhoeY, c.k * theoBang(CHOT_NHOE, ra)) };
    };
    const duoiMs = c.duoi[0].map((m) => ({ m: dao ? { ...m, ton: DAO, ruc: { nhan: 1.6 } } : m, s: luc(m, 3) }));
    const yChot = y + b.chan - c.chan; // cùng chân dòng dưới với cụm chính
    const nang = Math.max(0, (b.chan - b.tren[0].y) - (c.chan - c.tren[0].y)); // và cùng khoảng dòng, không sát hơn
    return g < 0 ? null : (
      <React.Fragment key={`chot${i}`}>
        <VeChu ms={c.tren.map((m, j) => ({ m, s: luc(m, j * 3) }))} x={x} y={yChot - nang} bong={bong} />
        {dao ? <VeDao ms={duoiMs} x={x} y={yChot} /> : <VeChu ms={duoiMs} x={x} y={yChot} bong={bong} />}
      </React.Fragment>
    );
  });
  return (
    <>
      {/* dòng cũ chui sau dòng trên */}
      {cac.map((c, i) => (c.cu ? <VeChu key={`cu${i}`} ms={c.ms} x={x} y={y} bong={bong} /> : null))}
      <VeChu ms={b.tren.map((m, j) => { const s = vaoLuc(m, k - j * 3, b.k); return { m, s: s && bayLen(s, k - hetChinh + RA_SOM, b.k) }; })} x={x} y={y} bong={bong} />
      {cac.map((c, i) => (c.cu ? null : <VeChu key={`moi${i}`} ms={c.ms} x={x} y={y} bong={bong} />))}
      {cumChot}
    </>
  );
};

// ───────── 3. cutout-dim-ground-type: cả cảnh tối đi, chữ là lỗ để lộ mặt đất sáng ─────────
// Lớp tối trộn multiply lên nền: từ đây tới nền không thẻ cha nào được có transform, opacity < 1, filter, mask, isolation.
export type KhoetSangProps = { cau: string; hop: HopChu; bd: number; kt?: number; /** 0-1, phần tối đi của cả cảnh */ toi?: number; /** bốn góc mặt đất, một bộ hoặc mỗi khung một bộ (bám máy); bỏ trống thì hộp nghiêng `dốc` độ */ dan?: BonGoc | readonly BonGoc[]; /** độ, dương là dốc lên phải */ doc?: number; /** vật dài cắt ngang trước chữ, giữ nguyên độ sáng, có đốm sáng chạy dọc: đường mòn, mép nước, vạch sân */ duong?: { d: string; rong: number } };
export const KhoetSang: React.FC<KhoetSangProps> = ({ cau, hop, bd, kt, toi = 0.6, dan, doc: doDoc = 8, duong }) => {
  const { fps, width, height } = useVideoConfig();
  const k = useK(bd);
  const san = useFontSan();
  const { rong, cao } = hop;
  const x = useMemo(() => (san ? xepKhoi("cutout-dim-ground-type", cau, rong, cao, { nen: "toi", luiDuoi: 0 }) : null), [san, cau, rong, cao]);
  if (!x || k < 0) return null;
  const { khoi, K } = x;
  const n = Math.max(...khoi.mieng.map((m) => m.hang));
  const g = k - sangK(kt, bd, fps);
  const p = em(k / 6) * (1 - em((g - n * 4 - 5) / 6));
  if (p <= 0 && g > 0) return null;
  const sang = (v: number) => { const c = Math.round(255 * v); return `rgb(${c},${c},${c})`; };
  const tan = Math.tan((doDoc * Math.PI) / 180);
  const goc: BonGoc = dan ? gocLuc(dan, (k * fps) / 30) : [[hop.x - 0.05 * cao, hop.y + tan * rong], [hop.x + rong - 0.05 * cao, hop.y], [hop.x + rong, hop.y + cao], [hop.x, hop.y + cao + tan * rong]];
  const [lx, ly] = [hop.can === "giua" ? (rong - khoi.rong) / 2 : hop.can === "phai" ? rong - khoi.rong : 0, hop.dung === "tren" ? 0 : (cao - khoi.cao) / 2];
  const ms = khoi.mieng.map((m) => {
    const kr = k - K.nhip(0, m, 0); const gr = g - m.hang * 4;
    // trong chữ còn 0,88 độ sáng gốc
    return { m: { ...m, ton: { mau: sang(1 - 0.12 * p) } }, s: kr < 0 || gr >= 6 ? null : { ...YEN, ...m.vao.tuDo?.(kr), ...(gr > 0 ? { duc: 1 - gr / 6, nhoeX: gr, nhoeY: gr } : {}) } };
  });
  const dom = (k - 1) / 22;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width, height, overflow: "hidden", mixBlendMode: "multiply", background: sang(1 - toi * p) }}>
        <VeChu ms={ms} x={lx} y={ly} bong={K.bong} mat={maTran(rong, cao, goc)} />
        {duong ? <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0 }}><path d={duong.d} fill="none" stroke="#fff" strokeWidth={duong.rong} strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
      </div>
      {duong && dom > 0 && dom < 1.1 ? <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0, filter: `blur(${(0.1 * duong.rong).toFixed(1)}px)` }}><path d={duong.d} pathLength={1000} fill="none" stroke="#fff" strokeOpacity={0.85} strokeWidth={0.8 * duong.rong} strokeDasharray="130 3000" strokeDashoffset={130 - 1130 * dom} /></svg> : null}
    </>
  );
};

/** Chặn chụp khung tới khi ảnh giải mã xong. */
const useAnhSan = (src: string | null) => {
  const [san, datSan] = useState<string | null>(null);
  useLayoutEffect(() => {
    if (!src) return;
    const cho = delayRender("ảnh của nhóm vật động");
    const i = new Image();
    i.src = src;
    i.decode().then(() => datSan(src), () => { throw new Error(`Không mở được ảnh ${src.slice(0, 80)}`); }).finally(() => continueRender(cho));
    return () => continueRender(cho);
  }, [src]);
  return src !== null && san === src;
};

// ───────── 4. magnifier-word-swap: kính lúp phát sáng bay tới từ khoá, che lúc đổi từ ─────────
// Lệch của tâm kính so với chỗ nghỉ (px ở cỡ chữ 128), góc cán (độ, 0 = chúc thẳng xuống, dương = sang phải).
const KINH_X = [[0, -133], [3, -128], [6, -98], [7, -78], [8, -9], [9, 29], [10, 49], [11, 35], [12, 9], [13, 3], [14, 0]] as const;
const KINH_Y = [[0, 409], [3, 386], [6, 319], [7, 278], [8, 165], [9, 64], [10, 35], [11, 12], [12, 3], [13, 0]] as const;
const KINH_GOC = [[0, -10], [7, -5], [9, 0], [10, 6], [11, 24], [12, 40], [13, 46], [14, 52], [17, 56], [30, 57]] as const;
const ROI_X = [[0, 0], [1, 0], [2, -20], [3, -80], [4, -110]] as const;
const ROI_Y = [[0, 0], [1, 14], [2, 75], [3, 105], [4, 120]] as const;
const ROI_GOC = [[-3, 0], [-2, -5], [-1, -12], [0, -20], [1, -38], [2, -77], [3, -84], [4, -86]] as const;
const ROI_CO = [[0, 1], [1, 0.98], [2, 0.9], [3, 0.66], [4, 0.3]] as const;
const PHONG_KINH = 1.7;
/** Bản đồ bẻ cong: gần mép kính lấy điểm ảnh xa tâm hơn, giữa kính để yên. */
const veBanDo = () => {
  const c = document.createElement("canvas"); c.width = 128; c.height = 128;
  const x = c.getContext("2d")!; const d = x.createImageData(128, 128);
  for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) {
    const [u, v] = [(i + 0.5) / 64 - 1, (j + 0.5) / 64 - 1]; const r = Math.hypot(u, v) * 1.25; // ô bẻ rộng hơn lòng kính 1,25 lần
    const m = Math.pow(kep((r - 0.55) / 0.55), 2) / Math.max(0.01, Math.hypot(u, v));
    const o = (j * 128 + i) * 4; d.data[o] = 128 + 127 * u * m; d.data[o + 1] = 128 + 127 * v * m; d.data[o + 2] = 128; d.data[o + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  return c.toDataURL();
};
export type KinhLupProps = {
  /** vế trắng đứng trước, vd «Đây là» */ cau: string; /** các từ khoá lần lượt nằm dưới kính */ tu: string[];
  /** giữa dòng chữ */ x?: number; /** chân dòng chữ */ y: number; rong?: number; bd: number;
  /** khung hiện của từng từ khoá, tính từ bd; từ đầu nên ≥ 12 cho kính kịp bay tới */ moc?: number[]; /** khung kính rời đi, tính từ bd */ roi?: number; kt?: number;
  /** chính lớp hình nằm dưới chữ (ảnh, video, người), để kính phóng cả nền; bỏ trống thì kính chỉ phóng chữ */ nen?: React.ReactNode;
  /** hình thay chỗ kính sau khi kính đi, vẽ quanh gốc (0,0) */ sauKinh?: React.ReactNode;
};
export const KinhLup: React.FC<KinhLupProps> = ({ cau, tu, x = 540, y, rong = 940, bd, moc, roi, kt, nen, sauKinh }) => {
  const id = "kl" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const { fps, width, height } = useVideoConfig();
  const k = useK(bd);
  const san = useFontSan();
  const banDo = useMemo(() => (typeof document === "undefined" ? null : veBanDo()), []);
  const anhSan = useAnhSan(banDo);
  const khoa = tu.join("|");
  const b = useMemo(() => {
    if (!san) return null;
    const trang = ngang(tuTrong(cau.normalize("NFC")).map((t) => chu(t, V.vuaNghieng, 128, VAO.hien)), 24);
    const wt = beNgangNhom(trang);
    const vang = khoa.normalize("NFC").split("|").map((t) => tachKyTu(t, V.denNghieng, 128, VAO.hien, { ton: { mau: "#FFFB1E" } }));
    const k0 = Math.min(1.15, rong / (wt + 28 + Math.max(...vang.map(beNgangNhom))));
    if (128 * k0 < 56) throw new Error(`KinhLup: «${cau} ${khoa}» dài quá, chữ chỉ còn ${(128 * k0).toFixed(0)} px trong ${rong} px. Rút vế trắng hoặc từ khoá`);
    const dat = (n: Nhom, dx: number) => n.mieng.map((m) => ({ ...m, co: m.co * k0, x: (m.x - hopMuc(n).trai + dx) * k0, y: 0 }));
    return { co: 128 * k0, trang: dat(trang, 0), vang: vang.map((n) => dat(n, wt + 28)), wt: wt * k0, dau: (wt + 28) * k0, w: vang.map((n) => (wt + 28 + beNgangNhom(n)) * k0) };
  }, [san, cau, khoa, rong]);
  if (!b || !anhSan || k < 0 || k >= sangK(kt, bd, fps)) return null; // cả câu cắt phụt
  const soKyTu = b.vang.map((v) => v.length);
  const bat = moc ? moc.map((m) => (m * 30) / fps) : soKyTu.reduce<number[]>((a, _n, i) => [...a, i ? a[i - 1] + Math.max(11, soKyTu[i - 1] + 5) : 12], []);
  if (bat.length !== tu.length) throw new Error(`KinhLup: ${tu.length} từ khoá mà moc có ${bat.length} mốc`);
  const kRoi = roi === undefined ? bat[bat.length - 1] + soKyTu[soKyTu.length - 1] + 6 : (roi * 30) / fps;
  // cả câu luôn tự canh giữa theo phần đã hiện
  const rongNay = b.w.reduce((w, wi, i) => w + (wi - (i ? b.w[i - 1] : b.wt)) * em((k - bat[i] + 2) / (soKyTu[i] + 5)), b.wt);
  const trai = x - rongNay / 2;
  const choKinh = (i: number) => x - b.w[i] / 2 + b.dau + 0.88 * b.co;
  const nghiX = b.w.reduce((a, _w, i) => (i ? a + (choKinh(i) - choKinh(i - 1)) * em((k - bat[i] + 2) / 9) : a), choKinh(0));
  const ti = b.co / 128;
  const kr = k - kRoi;
  const tamLuc = (t: number) => [nghiX + ti * (noi(KINH_X, t) + noi(ROI_X, t - kRoi)), y - 0.28 * b.co + ti * (noi(KINH_Y, t) + noi(ROI_Y, t - kRoi))];
  const [cx, cy] = tamLuc(k);
  const [vx, vy] = [0, 1].map((i) => Math.abs(tamLuc(k + 0.5)[i] - tamLuc(k - 0.5)[i]));
  const coKinh = Math.min(1, 0.3 + 0.25 * k) * noi(ROI_CO, kr);
  const goc = noi(KINH_GOC, k) + noi(ROI_GOC, kr);
  const net = 23 * ti * 1.05 * coKinh; const R = 110 * ti * 1.12 * coKinh; // lòng kính nới 12% cho dấu tiếng Việt
  const hienKinh = kr < 4;
  const mang = [
    ...b.trang.map((m, i) => { const t = k - 2 - i * 3; return { m, s: t < 0 ? null : { ...YEN, y: 25 * ti * Math.pow(0.78, t), duc: kep(0.25 + 0.075 * t) } }; }),
    ...b.vang.flatMap((v, i) => v.map((m, j) => {
      const t = k - bat[i] - j; const g = i + 1 < bat.length ? k - bat[i + 1] - 0.6 * j : -1; // tan chồng dưới kính, đuôi từ đổi sau
      const duc = kep((t + 1) / 5) * kep(1 - g / 5);
      return { m, s: t < 0 || duc <= 0 ? null : { ...YEN, y: 6 * ti * Math.pow(0.7, t), duc } };
    })),
  ];
  const chuCau = <VeChu ms={mang} x={trai} y={y} bong={coBong([3, 4, 5, 0.35], Math.min(1, ti))} />;
  const ro = R * 1.25;
  const nhoe = [Math.min(9, vx * 0.12), Math.min(9, vy * 0.12)];
  const LOP: React.CSSProperties = { position: "absolute", left: 0, top: 0, width, height };
  return (
    <>
      <div style={{ ...LOP, clipPath: hienKinh && !nen ? `path(evenodd,"M0 0H${width}V${height}H0ZM${cx - R} ${cy}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0Z")` : undefined }}>{chuCau}</div>
      {hienKinh ? (
        <>
          <svg width="0" height="0" style={{ position: "absolute" }}>
            <filter id={`${id}b`} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB"><feImage href={banDo ?? ""} x={0} y={0} width={2 * ro} height={2 * ro} preserveAspectRatio="none" result="ban" /><feDisplacementMap in="SourceGraphic" in2="ban" scale={0.55 * R} xChannelSelector="R" yChannelSelector="G" /></filter>
            <filter id={`${id}n`} x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={`${nhoe[0].toFixed(2)} ${nhoe[1].toFixed(2)}`} /></filter>
          </svg>
          <div style={{ position: "absolute", left: cx - R, top: cy - R, width: 2 * R, height: 2 * R, borderRadius: "50%", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: R - ro, top: R - ro, width: 2 * ro, height: 2 * ro, overflow: "hidden", filter: `url(#${id}b)` }}>
              <div style={{ ...LOP, left: ro - cx, top: ro - cy, transform: `scale(${PHONG_KINH})`, transformOrigin: `${cx}px ${cy}px` }}>{nen}{chuCau}</div>
            </div>
          </div>
          <div style={{ ...LOP, filter: nhoe[0] + nhoe[1] > 1 ? `url(#${id}n)` : undefined, opacity: kep(0.4 + 0.2 * k) * (kr > 2 ? 0.75 : 1) }}>
            <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: `drop-shadow(0 0 ${7 * ti}px rgba(255,255,255,.8)) drop-shadow(0 0 ${15 * ti}px rgba(255,255,255,.45))` }}>
              <g transform={`translate(${cx} ${cy}) rotate(${-goc})`} stroke="#fff" fill="none">
                <circle r={R + net / 2 - 1} strokeWidth={net} />
                <line x1={0} y1={R + net + 8 * ti} x2={0} y2={R + net + 146 * ti * coKinh} strokeWidth={36 * ti * coKinh} strokeLinecap="round" />
              </g>
            </svg>
          </div>
        </>
      ) : null}
      {sauKinh && kr >= 2 ? <div style={{ position: "absolute", left: nghiX - 80 * ti, top: y + 150 * ti, transform: `scale(${0.35 + 0.65 * em((kr - 2) / 6)}) rotate(${10 * em((kr - 2) / 9)}deg)`, opacity: kep((kr - 1) / 3) }}>{sauKinh}</div> : null}
    </>
  );
};

// ───────── 5. scanline-tile-card: thẻ hoặc vùng dạng hologram sọc ngang bật theo ô, chữ nét dày đi kèm ─────────
const loan = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
export type TheSocProps = {
  cau: string; /** góc trên trái và cỡ của thẻ (hoặc của vùng) */ x: number; y: number; rong: number; cao: number; bd: number; kt?: number; mau?: string; duc?: number;
  /** ảnh của người dùng trong public/ (logo, biểu tượng đã được phép dùng), đặt gọn trong thẻ */ anh?: string; /** hoặc hình SVG tự vẽ, toạ độ 0..rong, 0..cao */ ve?: React.ReactNode;
  /** có `vung` thì thành bản đồ: đường bao và các nét đường bên trong, toạ độ 0..rong, 0..cao; chữ đè lên giữa vùng */ vung?: { bao: string; net?: string[] };
  /** chỗ đặt chữ khi có `vung`; mặc định nằm trong vùng */ hopChu?: HopChu;
};
export const TheSoc: React.FC<TheSocProps> = ({ cau, x, y, rong, cao, bd, kt, mau, duc, anh, ve, vung, hopChu }) => {
  const id = "ts" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const { fps } = useVideoConfig();
  const k = useK(bd);
  const anhSan = useAnhSan(anh ? staticFile(anh) : null);
  const mauThe = mau ?? (vung ? "#3FE0A0" : "#F4668A");
  const LE = 60;
  const co = Math.min(rong, cao) / (vung ? 6 : 4); // cạnh ô 68-85 px
  const [nx, ny] = [Math.ceil((rong + 2 * LE) / co), Math.ceil((cao + 2 * LE) / co)];
  const g = k - sangK(kt, bd, fps);
  const oLuc = (i: number, j: number) => {
    const dau = 4.4 * (0.3 * (i / nx) + 0.7 * (j / ny)) + 1.1 * loan(i, j); // hàng trên trước, lệch dần sang phải xuống dưới
    const vao = kep((k - (vung ? 1 : 4) - dau) / 2.2); const ra = g < 0 ? 0 : kep((g - dau * 1.1) / 2);
    return vao * (1 - ra);
  };
  const soc = vung ? 7 : 6;
  const dMuc = duc ?? (vung ? 0.5 : 0.86);
  const bao = vung ? vung.bao : `M0 0H${rong}V${cao}H0Z`;
  const [hx, hy] = [x, y + cao + 6];
  const hop: HopChu = vung ? hopChu ?? { x: x + 0.09 * rong, y: y + 0.27 * cao, rong: 0.82 * rong, cao: 0.46 * cao, can: "giua" } : { x: hx, y: hy, rong, cao: 0.95 * cao, can: "giua" };
  const ktChu = kt === undefined ? undefined : kt + Math.round(((vung ? 6 : 2) * fps) / 30);
  return (
    <>
      {k >= 0 && g < 9 ? (
        <svg width={rong + 2 * LE} height={cao + 2 * LE} viewBox={`${-LE} ${-LE} ${rong + 2 * LE} ${cao + 2 * LE}`} style={{ position: "absolute", left: x - LE, top: y - LE }}>
          <defs>
            <pattern id={`${id}s`} width={40} height={soc} patternUnits="userSpaceOnUse">{vung ? <rect width={40} height={soc * 0.55} fill="#fff" fillOpacity={0.95} /> : <><rect width={40} height={soc} fill="#fff" fillOpacity={0.78} /><rect width={40} height={soc * 0.4} fill="#fff" /></>}{vung ? <rect width={40} height={soc} fill="#fff" fillOpacity={0.42} /> : null}</pattern>
            <mask id={`${id}k`} maskUnits="userSpaceOnUse" x={-LE} y={-LE} width={rong + 2 * LE} height={cao + 2 * LE}><rect x={-LE} y={-LE} width={rong + 2 * LE} height={cao + 2 * LE} fill={`url(#${id}s)`} /></mask>
            <mask id={`${id}o`} maskUnits="userSpaceOnUse" x={-LE} y={-LE} width={rong + 2 * LE} height={cao + 2 * LE}>
              {Array.from({ length: nx * ny }, (_, q) => { const [i, j] = [q % nx, Math.floor(q / nx)]; const p = oLuc(i, j); return p > 0 ? <rect key={q} x={-LE + i * co} y={-LE + j * co} width={co + 0.6} height={co + 0.6} fill="#fff" fillOpacity={p < 1 ? 0.62 * p : 1} /> : null; })}
            </mask>
            <filter id={`${id}q`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={vung ? 5 : 13} /></filter>
            <filter id={`${id}h`} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation={6} result="q" /><feMerge><feMergeNode in="q" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>
          <g mask={`url(#${id}o)`}>
            <path d={bao} fill={vung ? "none" : mauThe} stroke={vung ? "#0B6B4A" : mauThe} strokeWidth={vung ? 14 : 8} strokeOpacity={vung ? 0.4 : 0.7} fillOpacity={0.7} filter={`url(#${id}q)`} />
            <path d={bao} fill={mauThe} fillOpacity={dMuc} mask={`url(#${id}k)`} />
            {vung ? <><path d={bao} fill="none" stroke={mauThe} strokeWidth={11} strokeLinejoin="round" /><path d={bao} fill="none" stroke="#167a57" strokeOpacity={0.75} strokeWidth={6} strokeLinejoin="round" /><path d={bao} fill="none" stroke="#7DFFD0" strokeWidth={2} strokeLinejoin="round" /></> : null}
            {(vung?.net ?? []).map((d, i) => <path key={i} d={d} fill="none" stroke="#5CF7C0" strokeWidth={2.6} strokeOpacity={0.9} />)}
            {anh && anhSan ? <image href={staticFile(anh)} x={0.06 * rong} y={0.08 * cao} width={0.88 * rong} height={0.84 * cao} preserveAspectRatio="xMidYMid meet" filter={`url(#${id}h)`} /> : null}
            {ve ? <g filter={`url(#${id}h)`}>{ve}</g> : null}
          </g>
        </svg>
      ) : null}
      <ChuMo kieu={vung ? "scanline-region-lockup" : "scanline-tile-card"} cau={cau} hop={hop} bd={bd} kt={ktChu} />
    </>
  );
};

// ───────── 6. palm-tracked-pair: mỗi lòng bàn tay nâng một cặp chữ ─────────
const NANG_Y = [[0, 236], [2, 213], [4, 181], [6, 137], [8, 92], [10, 46], [12, 18], [14, 5], [16, 0]] as const;
const NANG_X = [[0, 80], [2, 66], [4, 50], [6, 32], [8, 12], [10, 0]] as const;
export type CapTay = { tren: string; duoi: string; /** lòng bàn tay: một điểm, hoặc mỗi khung video một điểm tính từ bd của component */ tay: Diem | readonly Diem[]; /** khung cặp này hiện, tính từ bd */ moc?: number; /** dời chữ so với lòng tay, px */ lech?: Diem; rong?: number; /** độ, nghiêng theo tay */ xoay?: number };
export type HaiLongTayProps = { cap: CapTay[]; bd: number; kt?: number };
const laMotDiem = (t: CapTay["tay"]): t is Diem => typeof t[0] === "number";
/** Lọc mượt 5 khung: chữ đi chậm hơn tay một nhịp, tay giật chữ không giật. */
const tayLuc = (t: CapTay["tay"], f: number): Diem => {
  if (laMotDiem(t)) return t;
  const lay = [-2, -1, 0, 1, 2].map((d) => t[Math.min(t.length - 1, Math.max(0, Math.round(f) + d))]);
  return [lay.reduce((a, p) => a + p[0], 0) / 5, lay.reduce((a, p) => a + p[1], 0) / 5];
};
const MotCap: React.FC<{ c: CapTay; thu: number; bd: number; kt?: number }> = ({ c, thu, bd, kt }) => {
  const { fps, width } = useVideoConfig();
  const k0 = useK(bd);
  const san = useFontSan();
  const { tren, duoi, rong = 380 } = c;
  const b = useMemo(() => (san ? xepCap(CAP_TAY, false, tren, [duoi], rong, 400, 1.5) : null), [san, tren, duoi, rong]);
  const k = k0 - ((c.moc ?? thu * 29) * 30) / fps;
  const g = k0 - sangK(kt, bd, fps) - thu * 1.5; // cặp sau tan trễ hơn chút
  if (!b || k < 0 || g >= 15) return null;
  const [lx, ly] = c.lech ?? [0, 0];
  const [tx, ty] = tayLuc(c.tay, (k0 * fps) / 30);
  const tinh = laMotDiem(c.tay); // tay đứng yên thì tự làm cú nâng lên và hạ xuống; có đường tay thì theo tay
  const vaoTrong = tx + lx < width / 2 ? 1 : -1;
  const ha = em(g / 13);
  const cham = /\u0323/.test(duoi.normalize("NFD")) ? 12 : 0;
  const cx = tx + lx + (tinh ? vaoTrong * (b.k * noi(NANG_X, k) + 65 * ha) : 0);
  const chan = ty + ly - 9 - cham + (tinh ? noi(NANG_Y, k) + 150 * ha : 0);
  const LE = 90;
  const m = -45 + 145 * em((k + 1) / 9); const r = -45 + 145 * kep((g - 9) / 5);
  const mat = g >= 9 ? `linear-gradient(90deg,transparent ${r}%,#000 ${r + 45}%)` : k < 9 ? `linear-gradient(90deg,#000 ${m}%,transparent ${m + 45}%)` : undefined;
  const nhoe = Math.max(4 - k, 0, g > 11 ? g - 11 : 0);
  const giu = { ...YEN, nhoeX: nhoe, nhoeY: nhoe };
  return (
    <div style={{ position: "absolute", left: cx - b.rong / 2 - LE, top: chan - b.chan - LE, width: b.rong + 2 * LE, height: b.cao + 2 * LE, transform: c.xoay ? `rotate(${c.xoay}deg)` : undefined, WebkitMaskImage: mat, maskImage: mat }}>
      <VeChu ms={b.tren.map((x) => ({ m: x, s: giu }))} x={LE + b.rong / 2} y={LE} bong={coBong([0, 3, 5, 0.34], Math.min(1.3, b.k))} />
      <div style={{ position: "absolute", inset: 0, filter: `drop-shadow(0 0 ${5 * b.k}px rgba(120,125,10,.35)) drop-shadow(0 0 ${15 * b.k}px rgba(247,250,30,.6))` }}>
        <VeChu ms={b.duoi[0].map((x) => ({ m: x, s: giu }))} x={LE + b.rong / 2} y={LE} bong={null} />
      </div>
    </div>
  );
};
export const HaiLongTay: React.FC<HaiLongTayProps> = ({ cap, bd, kt }) => <>{cap.map((c, i) => <MotCap key={i} c={c} thu={i} bd={bd} kt={kt} />)}</>;

// ───────── 7. hình đi kèm, vẽ tay bằng SVG ─────────
/** 066: thanh bo tròn đỏ hồng mọc từ chân lên, cuối cảnh tụt và tan. Khung của cảnh. */
const THANH_CAO = [[6, 0], [8, 0.06], [10, 0.21], [12, 0.31], [14, 0.43], [16, 0.55], [18, 0.65], [20, 0.75], [24, 0.87], [30, 0.96], [40, 1], [50, 0.98], [60, 0.87], [64, 0.74], [70, 0.6]] as const;
export const ThanhMoc: React.FC<{ x: number; chan: number; rong?: number; cao?: number }> = ({ x, chan, rong = 105, cao = 553 }) => {
  const k = useK(0); const h = Math.max(0.5 * rong, cao * noi(THANH_CAO, k)); const duc = noi([[6, 0], [7, 0.25], [11, 0.65], [16, 1], [60, 1], [64, 0.75], [67, 0.5], [70, 0.12], [71, 0]], k);
  return duc <= 0 ? null : <div style={{ position: "absolute", left: x, top: chan - h, width: rong, height: h, borderRadius: rong / 2, background: `linear-gradient(0deg,#B8379F 0,#F0386E ${0.3 * cao}px,#FF4246 ${0.62 * cao}px,#FF5230 ${cao}px)`, opacity: duc, filter: k < 18 ? `blur(${(0.7 * (18 - k)).toFixed(1)}px)` : undefined }} />;
};
/** 030: hai tờ báo cáo nét neon trắng hiện ở chỗ kính lúp vừa đi, xoay nhẹ rồi thu nhỏ biến mất. Khung của cảnh. */
export const BaoCao: React.FC<{ x: number; y: number; bat: number; het: number }> = ({ x, y, bat, het }) => {
  const k = useK(0) - bat; const g = useK(0) - het; if (k < 0 || g >= 5) return null;
  const co = noi([[0, 0.12], [1, 0.45], [2, 0.85], [3, 1], [4, 1.05], [6, 1]], k) * noi([[0, 1], [1, 0.92], [2, 0.76], [3, 0.5], [4, 0.25], [5, 0]], g); const xoay = noi([[1, -4], [2, 3], [3, 6], [4, 10], [6, 14], [10, 17]], k);
  return (
    <svg width={330} height={360} viewBox="-165 -180 330 360" style={{ position: "absolute", left: x - 165, top: y - 180 + noi([[0, -40], [2, -14], [4, 0]], k), overflow: "visible", opacity: noi([[0, 0.5], [2, 1]], k), filter: "drop-shadow(0 0 5px rgba(255,255,255,.9)) drop-shadow(0 0 14px rgba(255,255,255,.55))" }}>
      <g transform={`rotate(${xoay}) scale(${1.1 * co})`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
        <path d="M-84 -112L-124 -106L-106 118" />
        <path d="M-84 -112V126Q-84 138 -72 138H84Q96 138 96 126V-92M-84 -112H-60" />
        <rect x={-64} y={-134} width={184} height={36} rx={14} />
        <circle cx={0} cy={-36} r={40} /><path d="M0 -36V-76M0 -36L30 -10M0 -36L-34 -16" strokeWidth={7} />
        <path d="M-44 50L-16 30L6 44L44 18M26 16L45 17L42 36" strokeWidth={7} />
        <path d="M-60 116H72M-46 114V92H-24V114M-4 114V78H18V114M38 114V60H60V114" strokeWidth={8} />
      </g>
    </svg>
  );
};
/** 004: trái tim trắng ghim trên bản đồ, nẩy vào trễ hơn dòng đầu 3 khung, tan trước chữ. Khung của cảnh. */
export const TimGhim: React.FC<{ x: number; y: number; co: number; bat: number; het: number }> = ({ x, y, co, bat, het }) => {
  const f = useK(0); const k = f - bat; const duc = noi([[0, 0.45], [2, 1]], k) * noi([[0, 1], [1, 0.6], [2, 0.25], [3, 0]], f - het); if (k < 0 || duc <= 0) return null;
  return <svg width={co} height={co} viewBox="0 0 100 100" style={{ position: "absolute", left: x - co / 2, top: y - co / 2, overflow: "visible", opacity: duc, transform: `rotate(9deg) scale(${noi([[0, 0.3], [1, 0.55], [3, 0.8], [7, 1], [9, 1]], k)})`, filter: "drop-shadow(0 3px 5px rgba(0,0,0,.28))" }}><path d="M50 92C20 68 4 50 4 30C4 14 16 6 28 6C38 6 46 12 50 20C54 12 62 6 72 6C84 6 96 14 96 30C96 50 80 68 50 92Z" fill="#fff" /></svg>;
};
