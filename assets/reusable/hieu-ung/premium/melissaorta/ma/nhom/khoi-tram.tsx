// khoi-tram.tsx: bảy kiểu khối chữ trầm học từ @melissaortarealtor. Số đo gốc: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md.
//   Gọi qua ChuMo: rise-behind-head-stack, serif-sandwich-lock, serif-staircase-with-nested-words, pendulum-tilt-word
//   Component:     BonGiong (four-voice-staircase), HaiTang (two-depth-sentence), KhoaPhong (world-anchored-behind-head)
// Đảo màu nền: không bọc các component này trong thẻ có transform, opacity, filter, mask.
import BANG_LOANG from "../loang-23.json";
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { type HopChu, VeLop, xepKhoi } from "../ChuMo";
import { type TrangThai, type Vao, noiBang, trangThai, vaoKep, vaoKhoi } from "../dong";
import { DAO, co_, loi, noRong } from "../do-nghe";
import { type Cum, type Cot, chiaTu, chongCot, doiCot, khoaHang, tuTrong } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import { type TenVai, VAI, type Vai, doChu, useFontSan } from "../phong";
import { type Bong, type HangXep, type Khoi, type Mieng, type Nhom, type Ton, beNgangNhom, chu, coBong, doc, doi, gop, hop as hopNhom, ngang } from "../xep";

/** Nét chữ chưa có trong bảng VAI chung (font thì đã nạp sẵn). */
const themVai = (ten: string, v: Vai) => { (VAI as Record<string, Vai>)[ten] = v; return ten as TenVai; };

const NEWS = themVai("ktNews", { ho: "MoNewsreader", net: 500, gian: -0.07 }); // «Buying», «Higher» 042: nét đều kiểu Times
const NEWS_DAU = themVai("ktNewsDau", { ho: "MoNewsreader", net: 500, gian: 0.03 }); // «Tầng», «Về»: khép như gốc thì dấu huyền dính vào mũ T, V, đọc ra «Tâng»
const vaiTo = (s: string): TenVai => (/(^|\s)[TVYPF]\p{L}\p{M}*\u0300/u.test(s.normalize("NFD")) ? NEWS_DAU : NEWS);
const HANKEN = themVai("ktHanken", { ho: "MoHanken", net: 600, gian: -0.105 }); // «You'll be» 042: o, b tròn xoe
const XIEN = themVai("ktXien", { ho: "MoKhoiHep", net: 540, nghieng: true, gian: -0.051 }); // «At a» 042
const TAY = themVai("ktTay", { ho: "MoPinyon", net: 400, gian: 0.017 }); // «Price» 042

const HOA = (s: string) => s.toLocaleUpperCase("vi");
/** Trị số ở khung lẻ của một bảng; hết bảng giữ số cuối. */
const tra = (b: readonly number[], k: number) => {
  const i = Math.min(b.length - 1, Math.max(0, Math.floor(k)));
  const sau = b[Math.min(b.length - 1, i + 1)];
  return b[i] + (sau - b[i]) * Math.min(1, Math.max(0, k - i));
};
const cacTu = (s: string, vai: TenVai, co: number, vao: Vao, them: Partial<Mieng> = {}) => tuTrong(s).map((t) => chu(t, vai, co, vao, them));
/** «*_x_*»: vừa đậm vừa nghiêng. */
const damNghieng = (c: Cum) => c.loai === "khoa" && c.s.includes("_");
const boGach = (s: string) => s.replace(/_/g, "").trim();

// ───────── 1. rise-behind-head-stack (130 «Oh / hey / guys», 085, 064) ─────────
const TROI = [vaoKhoi("mot"), vaoKhoi("hai"), vaoKhoi("ba")]; // dòng thứ tư trở đi dùng đường của «guys»
const CO_TROI = [142, 126, 121]; // đo gốc 29/12: Poppins 800, dòng sau nhỏ dần
const BONG_KHOI: Bong = [5, 5, 5, 0.3]; // đo gốc: chỉ đổ sang phải và xuống, mép trái và trên không có
const riseBehindHead: KieuMo = {
  nguon: "130 «Oh / hey / guys»; dòng *từ khoá* nở to như số «82» của 085",
  dung: (cau, o) => {
    const coThuong = (i: number) => CO_TROI[Math.min(2, i)];
    const tao = (d: Cum[], i: number) => (co: number): Nhom => {
      const den = i % 2 === 0;
      const ton: Ton = den ? (o.nen === "sang" ? { mau: "#000" } : "bac") : "trang"; // gốc đen tuyệt đối
      return ngang(cacTu(boGach(loi(d)), "popDam", co, TROI[Math.min(2, i)], { ton, lop: den ? 0 : 5, ...(den ? { bong: BONG_KHOI } : {}) }), 0.2 * co);
    };
    const rongPhu = Math.max(1, ...cau.map((d, i) => (co_(d, "khoa") ? 1 : beNgangNhom(tao(d, i)(coThuong(i))))));
    return doc(cau.map((d, i): HangXep => {
      const { n, co } = co_(d, "khoa") ? noRong(tao(d, i), rongPhu * 0.86, 176, 330) : { n: tao(d, i)(coThuong(i)), co: coThuong(i) };
      return { n, khe: 0.07 * co, de: 0.2 * co, cat: 6, buoc: (i === 1 ? 0.58 : 0.669) * co, lui: i % 2 ? 18 : 0, nguong: 0.8 * co, cacLui: [0, 18, 36, 54, 72, 96, 120] };
    }));
  },
  gian: { popDam: -0.033 }, nhipGoc: true, /* vào theo DÒNG như gốc; dòng nhiều từ không bị tách rời */ nhip: (_i, m) => (m.hang < 3 ? [0, 1.5, 4][m.hang] : 3 * m.hang - 2), ra: "cat", raLech: () => 0, bong: BONG_KHOI,
};

// ───────── 2. serif-sandwich-lock (072 «A bunch / of new homes / for sale») ─────────
// Đo từng khung 60 hình/giây 30/12. Cỡ, bước chân, khe tính theo px của khung gốc, nhân PK rồi khối tự co cho vừa hộp.
const PK = 1.3;
const CO_KEP = { dau: 105.5 * PK, serif: 104.2 * PK, cuoi: 103.5 * PK } as const;
const MUC_KEP = "#211e1b";
type MiengKep = Mieng & { /** khung vào của từ, tính từ đầu câu */ tre?: number; /** từ đen thứ mấy trong dòng, từ 1 */ den?: number };
/** Khe mực giữa hai từ, em. «for sale» nép sát vì r cụt tay; hai nét đứng cạnh nhau thì hở hơn kẻo dính thành một từ. Đuôi f nghiêng vươn trùm lên từ sau («of new»). */
const kheKep = (truoc: string, serif: boolean, dong: number) => (serif ? (/f$/.test(truoc) ? -0.042 : 0.147) : dong === 0 ? (/[tA]$/.test(truoc) ? 0.15 : 0.2) : /[rf]$/.test(truoc) ? 0.06 : 0.19);
const serifSandwich: KieuMo = {
  nguon: "072 «A bunch / of new homes / for sale»",
  dung: (cau, o) => {
    const coMem = cau.some((d) => co_(d, "mem"));
    const laSerif = (d: Cum[], i: number) => (coMem ? co_(d, "mem") : i % 2 === 1);
    let truoc = -1; // giờ vào của từ cuối dòng trên
    const hang = cau.map((d, i): Nhom => {
      const serif = laSerif(d, i); const co = serif ? CO_KEP.serif : i === 0 ? CO_KEP.dau : CO_KEP.cuoi;
      const [cach, buoc] = serif ? [0.85, 1.25] : i === 0 ? [1, 1.4] : [2.65, 1.93]; // nhịp gốc: 0 1,4 | 2,2 3,4 4,7 | 7,4 9,3
      const dau = i === 0 ? 0 : truoc + cach;
      return tuTrong(boGach(loi(d))).reduce<{ n: Nhom | null; t: string }>(({ n, t }, tu, j) => {
        const tre = dau + j * buoc; truoc = tre;
        const m = chu(tu, serif ? "castoro" : i === 0 ? "khoiThoManh" : "khoiTho", co, vaoKep(0), { lop: i, ...(serif && o.nen === "sang" ? { ton: { mau: MUC_KEP }, bong: null } : {}) });
        const moi = { ...m, mieng: m.mieng.map((x): MiengKep => ({ ...x, tre, den: serif && o.nen === "sang" ? j + 1 : 0 })) };
        return { n: n ? ngang([n, moi], kheKep(t, serif, i) * co) : moi, t: tu };
      }, { n: null, t: "" }).n as Nhom;
    });
    const rongSans = Math.max(0, ...hang.filter((_, i) => !laSerif(cau[i], i)).map(beNgangNhom));
    return doc(hang.map((n, i): HangXep => {
      const serif = laSerif(cau[i], i);
      // dòng serif thò hai bên, trái nhiều hơn phải một chút như gốc; ngắn hơn thì lui vào giữa
      const lui = rongSans ? Math.max(-190, (rongSans - beNgangNhom(n)) / 2 - (serif ? 2.2 * PK : 0)) : 0;
      const khacMau = o.nen === "sang" && i > 0 && serif !== laSerif(cau[i - 1], i - 1);
      return { n, lui, khe: 5, de: khacMau ? (serif ? 14 : 10) * PK : 0, cat: khacMau ? 8 : undefined, buoc: (serif ? 64.5 : 70.9) * PK, nguong: 80 * PK, cacLui: [-60, -45, -30, -15, 15, 30, 45, 60].map((x) => lui + x) };
    }));
  },
  gian: { castoro: -0.065, khoiTho: -0.041 },
  nhipGoc: true, nhip: (_i, m) => (m as MiengKep).tre ?? 0, ra: "cat", raLech: () => 0,
  theoTre: { vao: (t, m) => vaoKep(t, (m as MiengKep).den), ra: () => null }, bong: [1.5 * PK, 2 * PK, 8.5 * PK, 0.27],
};

// ───────── 3. four-voice-staircase (030 «and I'll / show you / my new / listing») ─────────
// Đo từng khung 29,97 hình/giây 31/12 (23/do-0.json, do-1.json): mỗi từ mờ vào trong khi trôi LÊN rồi hãm rất dài; từ càng sau trôi càng xa. Ra: từng từ mờ tại chỗ theo thứ tự vào.
const BG_MANH = themVai("bgManh", { ho: "MoKhoiBac", net: 300, gian: -0.0665 });
const BG_DAM = themVai("bgDam", { ho: "MoKhoiBac", net: 700, gian: -0.0267, ep: 0.934 });
const BG_NGHIENG = themVai("bgNghieng", { ho: "MoInterTight", net: 300, nghieng: true, gian: -0.045, ep: 1.026 });
const BG_DAM_NGHIENG = themVai("bgDamNghieng", { ho: "MoInterTight", net: 700, nghieng: true, gian: -0.0246, ep: 0.968 });
const BG_DAM_SAU = themVai("bgDamSau", { ho: "MoKhoiBac", net: 750, gian: -0.0557, gianTu: -0.045, ep: 0.97 });
const BG_MAU = themVai("bgMau", { ho: "MoKhoiBac", net: 350, gian: -0.03, ep: 1.012 });
/** px còn cách chỗ đứng (đã trừ máy quay), từng từ theo thứ tự vào. */
const LEN = [
  [6, 5, 4, 3, 3, 2.5, 2, 1.5, 1, 0.7, 0.4, 0.2, 0],
  [24.5, 20.6, 16, 12.7, 11.1, 9.8, 8.4, 6.9, 5.7, 4.5, 3.7, 2.8, 2.2, 1.5, 1, 0.6, 0.4, 0.2, 0],
  [28.5, 25.3, 22, 19, 16.8, 14.4, 12, 10.5, 8.6, 7.1, 6, 4.8, 3.5, 2.7, 2.1, 1.4, 0.9, 0.4, 0],
  [35, 32.2, 29.5, 26.4, 23.4, 20.4, 17.7, 15.1, 13.1, 11.4, 9.2, 7.8, 6.3, 5.1, 4.1, 3, 2.1, 1.6, 1, 0.4, 0],
  [42, 38.4, 33.8, 29.7, 26.1, 22.7, 19.9, 17.2, 14.7, 12.7, 10.9, 9.1, 7.6, 6.3, 5.1, 4.1, 3.3, 2.4, 1.8, 1.2, 0.6, 0],
  [50.4, 44.3, 38.7, 34.2, 30.1, 26.2, 23.1, 20.1, 17.3, 15, 12.9, 10.9, 9.2, 7.7, 6.3, 5.1, 4, 3.1, 2.4, 1.8, 1.2, 0.8, 0.4, 0.1, 0],
] as const;
const HIEN = [
  [0.3, 0.5, 0.64, 0.74, 0.85, 0.96, 0.98, 1],
  [0.28, 0.38, 0.46, 0.54, 0.64, 0.74, 0.84, 0.9, 0.93, 0.95, 0.97, 0.99, 1],
  [0.17, 0.29, 0.39, 0.5, 0.6, 0.71, 0.83, 0.91, 0.93, 0.945, 0.955, 0.97, 0.98, 0.99, 1],
  [0.25, 0.4, 0.5, 0.59, 0.68, 0.76, 0.85, 0.88, 0.91, 0.92, 0.93, 0.94, 0.95, 0.96, 0.97, 0.98, 1],
  [0.15, 0.27, 0.4, 0.55, 0.67, 0.79, 0.81, 0.85, 0.88, 0.89, 0.91, 0.93, 0.94, 0.96, 0.98, 1],
  [0.1, 0.21, 0.32, 0.46, 0.6, 0.69, 0.77, 0.8, 0.82, 0.85, 0.88, 0.9, 0.92, 0.93, 0.95, 0.96, 0.97, 1],
] as const;
const BG_VAO: Vao[] = LEN.map((d, i) => ({ D: d[0], r: 0.88, mo: 8, huong: "len", nhoe: 0, tuDo: (k) => ({ y: tra(d, k), duc: tra(HIEN[i], k) }) }));
const BG_RA = [1, 0.88, 0.75, 0.62, 0.48, 0.34, 0.2, 0.08] as const;
const BG_RA_LECH = [0, 1.3, 3, 4.2, 5.3, 5.6] as const;
const BG_NHIP = [0, 3, 8, 13, 20, 23] as const;
export const HAI_MAU: readonly [string, string] = ["#FBFF27", "#EE7A2C"];
type Loang = "show" | "new" | "listing";
const rgb = (hex: string, i = 0) => [0, 2, 4].map((j) => parseInt(hex.slice(6 * i + j, 6 * i + j + 2), 16));
const tron2 = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const AR = 48, AC = 40;
/** Ảnh BMP 24 bit viết thẳng ra chuỗi data:, không cần canvas. */
const anhBmp = (w: number, h: number, mau: (x: number, y: number) => number[]) => {
  const dong = Math.ceil((w * 3) / 4) * 4; const d = new Uint8Array(54 + dong * h); const v = new DataView(d.buffer);
  d[0] = 66; d[1] = 77; v.setUint32(2, d.length, true); v.setUint32(10, 54, true); v.setUint32(14, 40, true); v.setInt32(18, w, true); v.setInt32(22, h, true); v.setUint16(26, 1, true); v.setUint16(28, 24, true);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, g, b] = mau(x, h - 1 - y); d.set([b, g, r].map(Math.round), 54 + y * dong + x * 3); }
  return `data:image/bmp;base64,${btoa(Array.from(d, (c) => String.fromCharCode(c)).join(""))}`;
};
/** Giữ khung lại tới khi ảnh nền đã giải mã, không thì có khung chữ mất màu. */
const ChoAnh: React.FC<{ uri: string }> = ({ uri }) => {
  const [tay] = useState(() => delayRender("màu loang")); const xong = useRef(false);
  useLayoutEffect(() => { let bo = false; const i = new Image(); i.src = uri; i.decode().catch(() => undefined).then(() => { if (!bo && !xong.current) { xong.current = true; continueRender(tay); } }); return () => { bo = true; }; }, [uri, tay]);
  useEffect(() => () => { if (!xong.current) continueRender(tay); }, [tay]);
  return null;
};
const VANG_GOC = 251, CAM_GOC = 126; // kênh lục của vàng và cam trong gốc
/** Màu loang: bảng màu đo thẳng từ gốc (loang-23.json: 3 khung một tấm, 9 hàng x 18 cột trải theo bề ngang từ), nên màu chạy đúng như gốc với mọi chữ. `r` = khung kể từ lúc cả khối bắt đầu ra; `co`, `len`, `rong` để biết ô nào nằm đâu trong thẻ cao 2em đệm 0,35em. */
const loang = (mau: readonly [string, string], cach: Loang, o: { rong: number; co: number; chan: number }, k: number, r = -1): Ton => {
  const { nx, ny, cao } = BANG_LOANG; const { bang, ra } = BANG_LOANG.tu[cach];
  const tam = (t: number) => { const q = Math.min(bang.length - 1, Math.max(0, t / BANG_LOANG.buoc)); const i = Math.floor(q); return { a: bang[i], b: bang[Math.min(bang.length - 1, i + 1)], w: q - i }; };
  const o_ = (t: number, i: number) => { const { a, b, w } = tam(t); return tron2(rgb(a, i), rgb(b, i), w); };
  const giu = Math.min(k, ra);
  const mauO = (i: number) => (r < 0 ? o_(giu, i) : tron2(o_(Math.min(k - r, ra), i), o_(ra + r, i), Math.min(1, r / 4)));
  const rieng = mau[0] === HAI_MAU[0] && mau[1] === HAI_MAU[1] ? null : mau.map((m) => rgb(m.slice(1)));
  const luoi = Array.from({ length: ny }, (_, a) => Array.from({ length: nx }, (_, b) => { const c = mauO(a * nx + b); return rieng ? tron2(rieng[0], rieng[1], Math.min(1, Math.max(0, (VANG_GOC - c[1]) / (VANG_GOC - CAM_GOC)))) : c; }));
  // một tấm ảnh nhỏ phóng mượt phủ cả thẻ; xếp nhiều dải CSS thì mép chữ bị răng cưa
  const o1 = (px: number, py: number) => {
    const u = Math.min(nx - 1, Math.max(0, ((((px + 0.5) / AR) * (o.rong + 0.7 * o.co) - 0.35 * o.co) / o.rong) * (nx - 1))); const b = Math.min(nx - 2, Math.floor(u));
    const v = Math.min(ny - 1, Math.max(0, ((cao[0] - (o.chan / o.co - ((py + 0.5) / AC) * 2)) / (cao[0] - cao[1])) * (ny - 1))); const a = Math.min(ny - 2, Math.floor(v));
    return tron2(tron2(luoi[a][b], luoi[a][b + 1], u - b), tron2(luoi[a + 1][b], luoi[a + 1][b + 1], u - b), v - a);
  };
  return { ruot: `url(${anhBmp(AR, AC, o1)})`, phu: "100% 100%" };
};
type MiengLoang = Mieng & { loang?: Loang };
type Giong = "manh" | "dam" | "nghieng" | "damNghieng" | "manhMau";
/** Câu không đánh dấu: tự chia giọng theo bậc của bản gốc. */
const chiaGiong = (cau: Cum[][]): Array<Array<{ s: string; g: Giong }>> => {
  if (cau.some((d) => co_(d, "khoa") || co_(d, "mem"))) {
    return cau.map((d) => d.map((c, j) => ({ s: boGach(c.s), g: damNghieng(c) ? "damNghieng" : c.loai === "khoa" ? "dam" : c.loai === "mem" ? "nghieng" : j > 0 && damNghieng(d[j - 1]) ? "manhMau" : "manh" })));
  }
  return cau.map((d, i) => {
    const t = tuTrong(loi(d));
    const bac = cau.length === 1 ? 1 : i % 4;
    const hai = (a: Giong, b: Giong, n: number) => (t.length < 2 ? [{ s: t.join(" "), g: a }] : [{ s: t.slice(0, n).join(" "), g: a }, { s: t.slice(n).join(" "), g: b }]);
    return bac === 0 ? [{ s: t.join(" "), g: "manh" }] : bac === 1 ? hai("dam", "nghieng", t.length - 1) : bac === 2 ? hai("damNghieng", "manhMau", 1) : [{ s: t.join(" "), g: "dam" }];
  });
};
/** px gốc nhân BL ra cỡ xếp; khối tự co cho vừa hộp. */
const BL = 1.3;
const BG_CO: Record<Giong, number> = { manh: 94.6 * BL, dam: 135.8 * BL, nghieng: 116.7 * BL, damNghieng: 114 * BL, manhMau: 117.7 * BL };
const BG_LUI = [107.8, 0, 142.5, 198].map((x) => x * BL);
const BG_BUOC = [0, 74.1, 74.6, 94.1].map((x) => x * BL);
/** Từ nghiêng mở đầu bằng chữ có đuôi («you»): đuôi được chui dưới chữ trước và cài vào hàng sau; chữ khác («anh») thì phải hở, hai hàng cùng trắng chạm nhau là dính. */
const DUOI_Y = /^[yỳýỷỹỵjf]/i;
const fourVoice: KieuMo = {
  nguon: "030 «and I'll / show you / my new / listing», bản êm",
  dung: (cau) => {
    let thu = -1; let dam = 0;
    const d0 = chiaGiong(cau); const loiHang = (i: number) => d0[i].map((x) => x.s).join(" ");
    return doc(d0.map((d, i): HangXep => {
      const cac = d.map(({ s, g }, j): Nhom => {
        thu += 1;
        const vao = BG_VAO[Math.min(5, thu)]; const lop = 1 + thu;
        // từ đậm đầu là «show», các từ đậm sau là «listing» (nhỏ hơn 7%)
        const cach: Loang = g === "manhMau" ? "new" : dam === 0 ? "show" : "listing";
        const co = BG_CO[g] * (g === "dam" && dam > 0 ? 0.9325 : 1);
        if (g === "dam") dam += 1;
        const mau = g === "dam" || g === "manhMau" ? ({ ton: loang(HAI_MAU, cach, { rong: 3 * co, co, chan: 1.364 * co }, 20), loang: cach } as Partial<MiengLoang>) : {};
        const vai = { manh: BG_MANH, dam: dam > 1 ? BG_DAM_SAU : BG_DAM, nghieng: BG_NGHIENG, damNghieng: BG_DAM_NGHIENG, manhMau: BG_MAU }[g];
        return doi(chu(s, vai, co, vao, { lop, ...mau }), 0, j * (g === "nghieng" ? 19.4 : 16.2) * BL); // từ sau thấp hơn từ trước 16-17 px
      });
      const to = Math.max(...cac.flatMap((n) => n.mieng.map((m) => m.co)));
      const lui = BG_LUI[i % 4];
      const n = cac.reduce((a, c, j) => ngang([a, c], (d[j].g === "nghieng" ? (DUOI_Y.test(d[j].s) ? -5.1 : 12) : d[j].g === "manhMau" ? 35.9 : 14) * BL));
      // bước hàng, mép trái lấy đúng số đo gốc; chữ không dấu được đè nhau như gốc, chỉ dấu tiếng Việt chạm thật mới đẩy hàng xuống
      const coDau = /[\u0300-\u036f]/.test(loiHang(i).normalize("NFD")); // chấm của i, j không phải dấu: gốc cho chạm
      return { n, khe: 1.5 * BL, deDau: coDau ? undefined : 0.45 * to, de: i && /\d/.test(loiHang(i)) ? -2 * BL : (i % 4 === 3 ? 0.45 : i % 4 === 2 && DUOI_Y.test(d0[i - 1][d0[i - 1].length - 1].s) ? 0.3 : i % 4 === 2 ? 0 : 0.12) * to, buoc: BG_BUOC[i && ((i - 1) % 3) + 1], lui, cacLui: [] };
    }));
  },
  nhipGoc: true,
  nhip: (i) => BG_NHIP[i] ?? 23 + (i - 5) * 4, ra: (g) => (g >= BG_RA.length ? null : { duc: tra(BG_RA, g) }), raLech: (i) => BG_RA_LECH[i] ?? 5.6, bong: [0, 0, 0, 0],
};

// ───────── 4. serif-staircase-with-nested-words (042 «You'll be / Buying / At a / Higher / Price», 097 «everyday») ─────────
// Đo từng khung 29,97 hình/giây 30/12: mọi từ trượt chung MỘT đường, chỉ khác giờ vào; lúc ra cũng chung một đường, từ trước đi trước rồi cả khối cắt cứng.
const TRUOT_X = [59, 42.2, 31, 23.8, 18.4, 13.9, 10, 7.1, 5, 3.4, 2.2, 1.4, 0.9, 0.5, 0.2, 0] as const;
const LUI_X = [0, 0.6, 1.3, 2.3, 3.9, 5.9, 8.8, 11.7, 15.6, 20.1, 25.2, 31.7, 39.5] as const;
const LUI_RO = [1, 1, 1, 1, 0.97, 0.93, 0.85, 0.76, 0.67, 0.59, 0.5, 0.42, 0.34] as const;
const LUI_RO_TO = [1, 1, 1, 0.97, 0.91, 0.81, 0.72, 0.63, 0.54, 0.46, 0.38, 0.3, 0.22] as const; // từ đảo màu nhạt sớm hơn chữ trắng
const RO_TO = [0.15, 0.26, 0.33, 0.41, 0.5, 0.57, 0.65, 0.72, 0.8, 0.87, 0.93, 1].map((x) => 0.96 * x); // gốc tô đảo màu ở độ đục 0,96
const RO_NHO = [0.32, 0.5, 0.62, 0.7, 0.75, 0.81, 0.86, 0.91, 0.945, 0.975, 1] as const;
const RO_XIEN = [0.1, 0.2, 0.3, 0.37, 0.46, 0.57, 0.65, 0.74, 0.85, 0.94, 1].map((x) => 0.88 * x);
const truot = (ro: readonly number[]): Vao => ({ D: 59, r: 0.75, mo: 12, huong: "trai", nhoe: 0, tuDo: (k) => ({ x: tra(TRUOT_X, k), duc: tra(ro, k) }) });
const TRUOT_TO = truot(RO_TO); const TRUOT_NHO = truot(RO_NHO); const TRUOT_XIEN = truot(RO_XIEN);
const NHAY: Vao = { D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo: () => ({}) };
/** Từ vào sau từ đầu `o` khung thì bắt đầu lùi sau từ đầu bấy nhiêu khung; cả khối cắt cứng ở khung 13. */
const HET_LONG = 13;
const TRE_LUI = noiBang([[0, 0], [2, 2.3], [4, 2.3], [8, 7.3], [13, 10.3], [19, HET_LONG]]);
type MiengLong = Mieng & { tre?: number };
/** px của khung gốc nhân PL ra cỡ xếp; khối tự co cho vừa hộp. */
const PL = 1.4;
const TO = 120.5 * PL; const TO_HAI = 125.7 * PL; const CO_TREN = 35.7 * PL; const CO_XIEN = 47.5 * PL; const CO_TAY = 65 * PL;
const TO_MAU = ["#fbfbfb", "#f9fabe"] as const; // đo: trong nét = 0,96 × màu tô - 0,92 × nền
type KhoiDan = { n: Nhom; chan: number; hang: number };
const datHang = (n: Nhom, hang: number): Nhom => ({ ...n, mieng: n.mieng.map((m) => ({ ...m, hang })) });
const satTrai = (n: Nhom) => doi(n, -hopNhom(n).trai, 0);
/** Thử nhiều chỗ ngang, lấy chỗ cắm được sâu nhất; `thien` > 0 = thích bên phải. */
const chonCho = (cho: number[], buoc: (dx: number) => number, thien: number) => cho.map((dx) => ({ dx, b: buoc(dx) })).reduce((a, c) => (c.b - thien * c.dx < a.b - thien * a.dx - 0.5 ? c : a));
const dai = (tu: number, den: number, nhip = 14) => (den <= tu ? [tu] : [...Array.from({ length: Math.floor((den - tu) / nhip) + 1 }, (_, i) => tu + i * nhip), den]);
type TenNho = "tren" | "xien" | "tay";
const NHO: Record<TenNho, { vai: TenVai; co: number; vao: Vao; khe: number }> = {
  tren: { vai: HANKEN, co: CO_TREN, vao: TRUOT_NHO, khe: 0.17 }, xien: { vai: XIEN, co: CO_XIEN, vao: TRUOT_XIEN, khe: 0.2 }, tay: { vai: TAY, co: CO_TAY, vao: NHAY, khe: 0.24 },
};
/** Nền sáng thì từ nhỏ đổi sang mực đen, bỏ bóng: chữ trắng như gốc chìm hẳn (thử 30/12). */
const MUC_NHO = { ton: "den" as const, bong: null };
const veNho = (cs: Cum[], ten: TenNho, sang: boolean, phong = 1): Nhom => ngang(cs.flatMap((c) => {
  const g = NHO[c.loai === "mem" ? "tay" : ten]; const co = c.loai === "mem" ? g.co : g.co * phong;
  return c.loai === "mem" ? [chu(boGach(c.s), g.vai, co, g.vao, { chop: true, lop: 9, bong: null, ...(sang ? MUC_NHO : {}) })] : cacTu(c.s, g.vai, co, g.vao, { lop: 8, ...(sang ? MUC_NHO : {}) });
}), NHO[ten].khe * NHO[ten].co * phong);
/** Giờ vào khi cả câu vào một phát, đo ở gốc: 0 2 | 4 | 8 9 | 13 | 19. */
const gioLong = (n: Nhom): Nhom => {
  let t = 0; let dau = 0; let truoc: string | null = null; let toDaCo = false;
  return { ...n, mieng: n.mieng.map((m): MiengLong => {
    const loai = m.lop === 1 ? "to" : m.lop === 9 ? "tay" : "nho";
    const cu = t;
    t += truoc === null ? 0 : loai === "tay" ? 6 : loai === "to" ? (toDaCo ? 4 : 2) : truoc === "nho" ? (toDaCo ? 1 : 2) : 4;
    if (loai === "to" && toDaCo && truoc === "nho") t = Math.max(cu + 2, dau + 5); // cụm nhỏ một hay hai từ thì từ to vẫn vào đúng nhịp gốc
    if (loai === "nho" && truoc !== "nho") dau = t;
    truoc = loai; toDaCo ||= loai === "to";
    return { ...m, tre: t };
  }) };
};

const xepLong = (cau: Cum[][], o: { nen: "sang" | "toi" }): Nhom => {
  const sang = o.nen === "sang";
  const coKhoa = cau.some((d) => co_(d, "khoa"));
  const cums = cau.flatMap((d, i): Cum[] => (coKhoa ? d : [{ s: loi(d), loai: cau.length === 1 || i % 2 === 1 ? "khoa" : "thuong" }]));
  // từ to dài thì cả khối bị thu nhỏ để vừa hộp: từ nhỏ trên cùng to lên theo để còn đọc được
  const rongTo = Math.max(0, ...cums.map((c) => (c.loai !== "khoa" ? 0 : doChu(boGach(c.s), vaiTo(boGach(c.s)), TO).rong)));
  const phong = Math.min(1.3, Math.max(1, rongTo / (330 * PL)));
  let da: KhoiDan | null = null; let cho: Cum[] = []; let soTo = 0;
  const ghep = (n: Nhom, dy: number) => { const hang: number = da ? da.hang + 1 : 0; da = { n: da ? gop([da.n, datHang(doi(n, 0, dy), hang)]) : datHang(n, hang), chan: dy, hang }; };
  for (const c of cums) {
    if (c.loai !== "khoa") { cho = [...cho, c]; continue; }
    const co = soTo ? TO_HAI : TO;
    const to = satTrai(chu(boGach(c.s), vaiTo(boGach(c.s)), co, TRUOT_TO, { ton: { dao: TO_MAU[soTo % 2] }, lop: 1 }));
    const rong = beNgangNhom(to);
    const cu = da as KhoiDan | null;
    if (!cu) {
      // «You'll be»: nằm trong chỗ trống trên hàng chữ thường của từ to, thích bên phải
      if (cho.length) {
        const nho = satTrai(veNho(cho, "tren", sang, phong));
        // dấu nặng của từ nhỏ mà sát từ to thì thành dấu của từ to («bạn» trên «Mua» đọc ra «Mủa»): nới khe
        const khe = (nho.cot.dDuoi.includes(1) ? 17 : 10.7) * PL;
        const { dx } = chonCho(dai(0, rong - beNgangNhom(nho) - 13 * PL), (d) => khoaHang(doiCot(nho.cot, d, 0), to.cot, khe, 8), 0.02);
        ghep(doi(nho, dx, 0), 0);
        ghep(to, khoaHang(doiCot(nho.cot, dx, 0), to.cot, khe, 8));
      } else ghep(to, 0);
    } else {
      const lui = 17 * PL;
      const duoi = doi(to, lui, 0);
      const nho = cho.length ? satTrai(veNho(cho, "xien", sang, phong)) : null;
      const ben = nho && beNgangNhom(nho) <= 0.62 * rong; // «At a»: cắm vào mép trái, ngang đỉnh chữ hoa
      if (nho && !ben) {
        const { dx, b } = chonCho(dai(0, Math.max(0, hopNhom(cu.n).phai - beNgangNhom(nho))), (d) => khoaHang(cu.n.cot, doiCot(nho.cot, d, 0), 7, 5), 0);
        ghep(doi(nho, dx, 0), b);
      }
      const nay = da as unknown as KhoiDan;
      const canh = nho && ben ? doi(nho, lui + 2 * PL - beNgangNhom(nho), -0.397 * co) : null;
      const cot = canh ? chongCot([canh.cot, duoi.cot]) : duoi.cot;
      // đuôi g, y của từ trên được đâm vào thân từ dưới như gốc (hai màu khác nhau); dấu thì không
      const b = Math.max(khoaHang(nay.n.cot, cot, 8, 7, { de: 0.1 * TO, cat: nay.chan + 0.1 * TO }), nay.chan + 0.762 * TO_HAI);
      if (canh) ghep(canh, b);
      ghep(duoi, b);
    }
    soTo++; cho = [];
  }
  const cu = da as KhoiDan | null;
  if (cho.length && cu) {
    // «Price» chui dưới bên phải, đè đuôi chữ; «everyday» khoá dưới góc trái
    const mem = cho.some((c) => c.loai === "mem");
    const nho = satTrai(veNho(cho, "tren", sang, phong));
    const phai = hopNhom(cu.n).phai - beNgangNhom(nho) - 28 * PL;
    const { dx, b } = mem ? chonCho(dai(Math.max(0, phai - 60 * PL), Math.max(0, phai)), (d) => khoaHang(cu.n.cot, doiCot(nho.cot, d, 0), 0, 3, { de: 0.4 * PL, cat: cu.chan + 0.02 * TO }), 0.05)
      : chonCho(dai(5 * PL, 40 * PL), (d) => khoaHang(cu.n.cot, doiCot(nho.cot, d, 0), 5 * PL, 5), 0);
    ghep(doi(nho, dx, 0), mem ? Math.max(b, cu.chan + 0.3 * TO) : b); // dòng to cuối ngắn thì chữ viết tay không được lọt lên giữa hai dòng to
  }
  return gioLong((da as unknown as KhoiDan).n);
};
const nestedSerif: KieuMo = {
  nguon: "042 «You'll be / Buying / At a / Higher / Price»; 097 cho từ nhỏ dưới góc trái",
  dung: xepLong,
  nhipGoc: true, nhip: (_i, m) => (m as MiengLong).tre ?? 0,
  ra: "cat", raLech: (_i, _n, _m, o = 0) => tra(TRE_LUI, o) - HET_LONG,
  theoTre: { vao: (_o, m) => m.vao, ra: (g, o, m) => (g >= HET_LONG - tra(TRE_LUI, o) - 1e-6 ? null : { x: -tra(LUI_X, g), duc: tra(m.lop === 1 ? LUI_RO_TO : LUI_RO, g) }) },
  bong: [1.2, 2, 3.5, 0.3], chop: [1, 3],
};

// ───────── 5. two-depth-sentence (074 «Target / expected / to arrive» + «in late / 2027») ─────────
const DO = "#EE100E";
// 074 đo lại 28/12 trên video gốc 60 hình/giây, từng dòng một, hai dòng đỏ và đen khớp nhau tới 0,2 px. Số thứ k = khung thứ k của nhịp 30.
// Hai cụm đi cùng một đường ngang nhưng rõ lên khác nhau: cụm sau đầu lên chậm gần một giây, cụm trước ngực hiện nhanh.
const HT_X = [254, 224, 195.8, 169.5, 147, 126.6, 109.7, 95.1, 82.2, 71.3, 61.7, 53.5, 46.2, 39.5, 34.2, 29.1, 24.8, 21, 17.7, 14.7, 12.2, 9.9, 8.1, 6.4, 5, 3.8, 2.75, 1.9, 1.3, 0.75, 0.3, 0.1, 0];
/** Cụm sau còn nhích từ dưới lên trong 10 khung đầu; cụm trước thì không. */
const HT_Y = [42, 35, 28.5, 20, 14.4, 9.5, 6.4, 4.4, 2.4, 1.4, 0.4, 0];
const HT_RO_SAU = noiBang([[0, 0.02], [1, 0.11], [2, 0.24], [3, 0.36], [4, 0.45], [5, 0.53], [6, 0.58], [8, 0.65], [10, 0.69], [13, 0.745], [18, 0.815], [24, 0.895], [30, 0.965], [34, 0.99], [37, 1]]);
const HT_RO_TRUOC = noiBang([[0, 0.05], [1, 0.35], [2, 0.57], [3, 0.68], [4, 0.73], [5, 0.79], [6, 0.84], [7, 0.88], [8, 0.905], [10, 0.925], [13, 0.95], [18, 0.97], [24, 1]]);
/** Vệt nhoè dài bằng quãng đi trong một khung. */
const buocDi = (b: readonly number[], k: number) => Math.abs(tra(b, k) - tra(b, k + 1)) / Math.sqrt(12);
const haiTangVao = (ro: readonly number[], len: boolean): Vao => ({
  D: 254, r: 0.863, mo: 14, huong: "phai", nhoe: 0,
  tuDo: (k) => ({ x: -tra(HT_X, k), y: len ? tra(HT_Y, k) : 0, duc: tra(ro, k), nhoeX: buocDi(HT_X, k), nhoeY: len ? buocDi(HT_Y, k) : 0 }),
});
const VAO_SAU = haiTangVao(HT_RO_SAU, true);
const VAO_TRUOC = haiTangVao(HT_RO_TRUOC, false);
const haiTangSau: KieuMo = {
  nguon: "074 cụm SAU đầu: đỏ / đen / trắng",
  dung: (cau, o) => {
    const iNhan = Math.max(0, cau.findIndex((d) => co_(d, "khoa")));
    let phu = -1;
    return doc(cau.map((d, i): HangXep => {
      const nhan = i === iNhan;
      if (!nhan) phu++;
      const den = !nhan && phu % 2 === 0 && o.nen === "sang";
      const them: Partial<Mieng> = nhan ? { ton: { mau: DO }, bong: null, lop: 4 } : den ? { ton: "den", lop: 0 } : { lop: 6 };
      return { n: chu(boGach(loi(d)), "popDam7", 124, VAO_SAU, them), khe: 2, de: 0.2 * 124, cat: 8, buoc: 0.58 * 124, lui: [61, 0, 31][i % 3], nguong: 0.92 * 124, cacLui: [0, 25, 50, 75, 100, 125] };
    }));
  },
  nhip: (_i, m) => (m.hang === 2 ? 0.6 : 0), ra: "cat", raLech: () => 0, bong: [0, 2, 9, 0.3],
};
const haiTangTruoc: KieuMo = {
  nguon: "074 cụm TRƯỚC ngực: trắng, dòng chốt đảo màu nền",
  dung: (cau) => {
    const iChot = co_(cau.flat(), "khoa") ? cau.findIndex((d) => co_(d, "khoa")) : cau.length - 1;
    const hang = cau.map((d, i) => chu(boGach(loi(d)), "popDam7", i === iChot ? 124 : 118, VAO_TRUOC, i === iChot ? { ton: DAO, lop: 5 } : {}));
    return doc(hang.map((n, i): HangXep => ({ n, khe: 3, de: 10, buoc: 0.6 * 120, lui: i ? 6 : 0 })));
  },
  nhip: () => 0, ra: "cat", raLech: () => 0, bong: [0, 2, 9, 0.25],
};

// ───────── 6. pendulum-tilt-word (009 «about / traffic») ─────────
const BIEN = 7; const NUA = 15; // biên độ (độ), nửa chu kỳ (khung)
const VAO_LAC = noiBang([[0, -11], [2, -11], [3, -9], [4, -6.6], [5, -4], [6, -1.8], [7, 0]]);
/** Dương = đầu phải chúc xuống. Vào ở cực đầu phải chếch lên rồi lắc đều, không tắt dần. */
const gocLac = (k: number) => (k < 7 ? tra(VAO_LAC, k) : BIEN * Math.sin((Math.PI * (k - 7)) / NUA));
const MO_LAC = [0.06, 0.18, 0.42, 0.7, 0.86, 1];
const vaoLac = (lac: boolean): Vao => ({
  D: 0, r: 0.5, mo: 5, huong: "phai", nhoe: 0,
  tuDo: (k) => ({ x: -26 * Math.pow(0.5, k), duc: tra(MO_LAC, k), nhoeX: tra([24, 20, 13, 7, 3.5, 1.5, 0.6, 0], k), ...(lac ? { xoay: gocLac(k), nhoeY: k < 7 ? 1.5 : 1.7 * Math.abs(Math.cos((Math.PI * (k - 7)) / NUA)) } : {}) }),
});
const LAC_X = [[0, -90], [1, -3], [2, 52], [3, 100], [4, 132], [6, 170], [8, 183], [10, 178], [12, 159], [14, 131], [16, 102], [18, 70], [20, 41], [22, 18], [24, 3], [25, 0], [28, -9]] as const;
const LAC_Y = [[0, -20], [1, -7], [2, -11], [4, -9], [6, 2], [8, 14], [10, 21], [12, 23], [14, 19], [16, 14], [18, 9], [20, 5], [23, 1], [25, 0], [28, 8]] as const;
const LAC_GOC = [[0, -7], [1, -5.2], [2, -3.7], [3, -1.7], [4, 0.3], [5, 2.4], [6, 4.5], [7, 6.6], [8, 8.6], [9, 10.3], [10, 11.7], [11, 12.7], [13, 13.5], [14, 13.6], [16, 12.6], [18, 10.3], [20, 7.2], [22, 3.8], [24, 1], [25, 0]] as const;
const noiThua = (b: ReadonlyArray<readonly [number, number]>, k: number) => { if (k <= b[0][0]) return b[0][1]; const j = b.findIndex(([x]) => x >= k); if (j < 0) return b[b.length - 1][1]; const [[x0, y0], [x1, y1]] = [b[j - 1], b[j]]; return y0 + ((y1 - y0) * (k - x0)) / (x1 - x0); };
/** Hình chiếu mực của cả cung lắc, để dấu của dòng cạnh nó không bị quét trúng. */
const cotLac = (s: string, vai: TenVai, co: number): Cot => {
  const w = doChu(s, vai, co).rong / 2;
  return chongCot([-BIEN, -BIEN / 2, 0, BIEN / 2, BIEN].map((g) => { const r = (g * Math.PI) / 180; return doiCot(doChu(s, vai, co, g).cot, w * (1 - Math.cos(r)), -w * Math.sin(r)); }));
};
const pendulum: KieuMo = {
  nguon: "009 «about / traffic»",
  dung: (cau, o) => {
    const coKhoa = cau.some((d) => co_(d, "khoa"));
    return doc(cau.map((d, i): HangXep => {
      const s = boGach(loi(d));
      if (coKhoa ? !co_(d, "khoa") : i !== cau.length - 1) return { n: chu(s, "popDam", 112, vaoLac(false), { ton: o.nen === "sang" ? "trang" : "bac" }), khe: 7, de: 10 };
      const n = chu(s, "popDam", 172, vaoLac(false), { ton: o.nen === "sang" ? "den" : "trang", lop: 5 });
      return { n: { ...n, cot: cotLac(s, "popDam", 172) }, khe: 3, de: 0.32 * 172, buoc: 0.42 * 172, nguong: 0, cacLui: [0, -20, 20, -40, 40, 60] };
    }));
  },
  nhip: () => 0,
  // đo lại 27/12 từng khung: cả khối quét một cung sang phải rồi về, nghiêng tới 13,5 độ, tắt hẳn ở khung 25
  khoi: (k) => ({ x: 0.85 * noiThua(LAC_X, k), y: noiThua(LAC_Y, k), tiLe: 1, xoay: noiThua(LAC_GOC, k) }),
  ra: (g) => (g >= 4 ? null : { x: -tra([0, 22, 80, 170, 280], g), y: tra([0, 18, 66, 140, 230], g), nhoeX: tra([0, 9, 24, 36, 40], g), nhoeY: tra([0, 7, 18, 28, 30], g), duc: 1 - g * 0.17 }),
  raLech: () => 0, bong: [0, 2, 10, 0.3],
};

// ───────── 7. world-anchored-behind-head (113 «Show / YOU off / tonight»), đo lại từng khung 30/12 ─────────
// Chữ đứng theo MÀN HÌNH, không theo phòng: cả khối thu 1,35 về 1 và trôi lên, êm dần suốt 2 giây. Từ thường, từ nghiêng giãn chữ rồi khép; từ HOA đậm không giãn.
const KP_THUONG = themVai("kpThuong", { ho: "MoKhoiHep", net: 520, gian: -0.0266, ep: 0.904 });
const KP_HOA = themVai("kpHoa", { ho: "MoInter", net: 760, gian: -0.0565, ep: 0.94 });
const KP_NGHIENG = themVai("kpNghieng", { ho: "MoKhoiHep", net: 540, nghieng: true, gian: -0.002, ep: 0.944 });
const KP_CHAN = themVai("kpChan", { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.0555, ep: 0.905 });
/** Giãn chữ còn lại (em) mỗi khung kể từ lúc DÒNG vào. */
const GIAN_113 = [0.257, 0.204, 0.171, 0.147, 0.126, 0.109, 0.099, 0.087, 0.076, 0.068, 0.06, 0.054, 0.048, 0.043, 0.039, 0.034, 0.029, 0.026, 0.023, 0.02, 0.017, 0.015, 0.013, 0.011, 0.009, 0.008, 0.006, 0.005, 0.004, 0.003, 0.002, 0.001, 0];
const NHOE_113 = [2.9, 2.6, 2, 1.9, 1.6, 1.4, 1.2, 1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0];
const vaoKhit: Vao = { D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo: (k) => ({ nhoeX: tra(NHOE_113, k), nhoeY: tra(NHOE_113, k) }) };
const coDauTren = (t: string) => /[\u0300-\u0309\u0342]/.test(t.normalize("NFD"));
type MiengTre = Mieng & { /** khung vào của từ, tính từ đầu câu */ tre?: number };
const worldAnchored: KieuMo = {
  nguon: "113 «Show / YOU off», câu sau đẩy câu trước lên",
  dung: (cau) => {
    const coKhoa = cau.some((d) => co_(d, "khoa"));
    const hang = cau.map((d, i): { n: Nhom; co: number } => {
      const chot = !coKhoa && i === cau.length - 1;
      const coHoa = d.some((c) => (c.loai === "khoa" && !damNghieng(c)) || (chot && c.loai === "thuong"));
      let co = 0; let truoc: Cum | null = null; let n: Nhom | null = null; let j = 0;
      for (const c of d) {
        const to = !damNghieng(c) && (c.loai === "khoa" || (chot && c.loai === "thuong"));
        const [vai, c0]: [TenVai, number] = damNghieng(c) ? [KP_NGHIENG, 231] : to ? [KP_HOA, 225.5] : c.loai === "mem" ? [KP_CHAN, 215.8] : [KP_THUONG, 163];
        const cac = tuTrong(boGach(c.s)).map((t) => { const m = chu(to ? HOA(t) : t, vai, c0, vaoKhit, c.loai === "mem" ? { ton: DAO, lop: 9, ruc: { nhan: 1, san: "#2b4256" } } : {}); const tre = 7 * i + 3 * j++; return { ...m, mieng: m.mieng.map((x): MiengTre => ({ ...x, tre })) }; });
        const nhom = ngang(cac, (to ? 0.17 : 0.2) * c0);
        const nang = c.loai === "mem" && coHoa ? doi(nhom, 0, -41.5) : nhom; // «off» đứng cao hơn chân YOU
        n = n ? ngang([n, nang], truoc?.loai === "khoa" && c.loai === "mem" ? -33 : 0.17 * c0) : nang; // «off» đè lên bụng chữ U
        truoc = c; co = Math.max(co, c0);
      }
      return { n: n as Nhom, co };
    });
    const rong = Math.max(...hang.map((h) => beNgangNhom(h.n)));
    // dòng luôn canh giữa như gốc; dấu tiếng Việt không được chạm dòng kia nên có dấu thì dòng tự giãn
    return doc(hang.map(({ n, co }): HangXep => ({ n, khe: (n.mieng.some((m) => coDauTren(m.s)) ? 0.06 : 0.02) * co, buoc: 0.7676 * co, lui: (rong - beNgangNhom(n)) / 2, cacLui: [], deDau: 0, deNang: 0 })));
  },
  nhip: (_i, m) => (m as MiengTre).tre ?? 0, ra: (g) => (g >= 11 ? null : { duc: tra(MO_113, g), nhoeX: tra(NHOE_RA_113, g), nhoeY: tra(NHOE_RA_113, g) }), raLech: () => 0, bong: [3, 4, 6, 0.4],
};
const MO_113 = [1, 0.9, 0.75, 0.61, 0.5, 0.4, 0.29, 0.19, 0.13, 0.08, 0.04, 0];
const NHOE_RA_113 = [2, 3.2, 4.5, 5, 5, 4.6, 4, 3.4, 2.8, 2.2, 1.6, 0];
/** Câu nối sau vào giữa lúc đang vọt nên nhoè lâu hơn câu đầu. */
const NHOE_MOI_113 = [3.5, 3.5, 3.4, 3.2, 3, 2.8, 2.6, 2.3, 2, 1.7, 1.4, 1.1, 0.8, 0.5, 0.3, 0];

export const KIEU: Record<string, KieuMo> = {
  "rise-behind-head-stack": riseBehindHead,
  "serif-sandwich-lock": serifSandwich,
  "four-voice-staircase": fourVoice,
  "serif-staircase-with-nested-words": nestedSerif,
  "two-depth-sentence": haiTangSau,
  "two-depth-sentence-truoc": haiTangTruoc,
  "pendulum-tilt-word": pendulum,
  "world-anchored-behind-head": worldAnchored,
};
themKieu(KIEU);

// ───────── Bộ vẽ cho ba component: như ChuMo nhưng sửa được từng mảnh theo thời gian ─────────
/** Chuyển động của cả khối quanh tâm khối, theo máy quay. */
export type Bam = { x?: number; y?: number; tiLe?: number; xoay?: number };
type VeKhoiProps = {
  kieu: string; cau: string; hop: HopChu; bd: number; kt?: number;
  /** khung video bắt đầu của TỪNG TỪ, tính từ bd */ moc?: number[];
  nen?: "sang" | "toi";
  /** đổi mảnh thứ i ở khung k kể từ lúc nó vào (màu chạy) */ sua?: (m: Mieng, k: number, i: number, r?: number) => Mieng;
  /** k = khung 30 hình/giây từ bd */ ca?: (k: number) => Bam | undefined;
  /** chỉnh thêm từng mảnh theo cả dòng: k tính từ bd, giay = khung vào của mọi mảnh */ them?: (i: number, k: number, giay: number[], khoi: Khoi) => Partial<TrangThai>;
};
const VeKhoi: React.FC<VeKhoiProps> = ({ kieu, cau, hop, bd, kt, moc, nen = "toi", sua, ca, them }) => {
  const { fps } = useVideoConfig();
  const k = ((useCurrentFrame() - bd) * 30) / fps;
  const san = useFontSan();
  const { rong, cao } = hop;
  const x = useMemo(() => (san ? xepKhoi(kieu, cau, rong, cao, { nen, luiDuoi: 0 }) : null), [san, kieu, cau, rong, cao, nen]);
  if (!x || k < 0) return null;
  const { K, khoi, soTu } = x;
  if (moc && moc.length !== soTu) throw new Error(`${kieu}: câu có ${soTu} từ mà moc có ${moc.length} mốc`);
  const cho = moc ? chiaTu(khoi.mieng.map((m) => m.soTu)) : null;
  const giay = khoi.mieng.map((m, i) => (moc && cho ? (moc[cho[i].tu] * 30) / fps : K.nhip(i, m, i - khoi.mieng.findIndex((y) => y.hang === m.hang))));
  const ho = cao - khoi.cao;
  const gx = hop.x + (hop.can === "giua" ? (rong - khoi.rong) / 2 : hop.can === "phai" ? rong - khoi.rong : 0);
  const gy = hop.y + (hop.dung === "duoi" ? ho : hop.dung === "giua" ? ho / 2 : 0);
  const tam: [number, number] = [gx + khoi.rong / 2, gy + khoi.cao / 2];
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  const n = khoi.mieng.length;
  const doi_ = ca?.(k);
  const manh = khoi.mieng.flatMap((m, i) => {
    const kr = ktK === undefined ? undefined : ktK + K.raLech(i, n, m) - giay[i];
    const s: TrangThai | null = trangThai({ k: k - giay[i], vao: m.vao, ra: kr === undefined ? undefined : typeof K.ra === "function" ? { kieu: "rieng", k: kr, ham: K.ra } : { kieu: "cat", k: kr } });
    if (!s) return [];
    if (them) Object.assign(s, them(i, k, giay, khoi));
    const dao = typeof m.ton === "object" && "dao" in m.ton;
    const bong = m.bong !== undefined ? m.bong : dao || m.ton === "den" || K.bong[3] === 0 ? null : coBong(K.bong, Math.min(1, khoi.k));
    return [{ i, s, bong, m: sua ? sua(m, k - giay[i], i, ktK === undefined ? undefined : k - ktK) : m }];
  }).sort((a, b) => (a.m.lop ?? 0) - (b.m.lop ?? 0) || a.i - b.i);
  const ve = (p: (typeof manh)[number], lop: "chu" | "bong" | "san") => <VeLop key={`${lop}${p.i}`} m={p.m} s={p.s} bong={lop === "san" ? null : p.bong} lop={lop} x={gx + p.m.x} y={gy + p.m.y} cuonY={0} duc={1} tam={tam} ca={doi_} />;
  // mọi bóng nằm dưới mọi chữ: ký tự tách rời không hắt bóng lên ký tự cạnh nó
  const anh = manh.flatMap(({ i, m }) => (typeof m.ton === "object" && "ruot" in m.ton && m.ton.ruot.startsWith("url(data:") ? [{ i, uri: m.ton.ruot.slice(4, -1) }] : []));
  return <>{anh.map(({ i, uri }) => <ChoAnh key={`${i}${uri}`} uri={uri} />)}{manh.filter((p) => p.bong).map((p) => ve(p, "bong"))}{manh.flatMap((p) => (p.m.ruc?.san ? [ve(p, "chu"), ve(p, "san")] : [ve(p, "chu")]))}</>;
};

export type BonGiongProps = Omit<VeKhoiProps, "kieu" | "sua"> & { /** hai màu loang của từ đậm */ mau?: readonly [string, string] };
/** four-voice-staircase. Trong câu: chữ thường = mảnh · *đậm loang màu* · _nghiêng mảnh_ · *_nghiêng đậm trắng_*; từ mảnh đứng ngay sau từ nghiêng đậm cũng loang màu. */
export const BonGiong: React.FC<BonGiongProps> = ({ mau = HAI_MAU, ...p }) => (
  <VeKhoi {...p} kieu="four-voice-staircase" sua={(m, k, _i, r) => { const cach = (m as MiengLoang).loang; if (!cach) return m; const { rong, len, xuong } = doChu(m.s, m.vai, m.co); return { ...m, ton: loang(mau, cach, { rong, co: m.co, chan: (2 * m.co - len - xuong) / 2 + len }, k, r) }; }} />
);

export type HaiTangProps = {
  /** vế đầu, nằm sau người: 2-3 dòng, dòng *từ khoá* mang màu nhấn */ sau: { cau: string; hop: HopChu };
  /** vế chốt, nằm trước ngực; `bd` lấy theo lời, mặc định trễ 37 khung 30 hình/giây */ truoc: { cau: string; hop: HopChu; bd?: number };
  /** lớp người đã tách, cùng khung với nền; vẽ xen giữa hai vế */ nguoi?: React.ReactNode;
  bd: number; kt?: number; mauNhan?: string; nen?: "sang" | "toi";
};
/** two-depth-sentence: một câu hai tầng sâu, chừa trọn khuôn mặt. Component tự đặt lớp người, đừng vẽ lại lớp đó ở ngoài. */
export const HaiTang: React.FC<HaiTangProps> = ({ sau, truoc, nguoi, bd, kt, mauNhan = DO, nen = "sang" }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      <VeKhoi kieu="two-depth-sentence" cau={sau.cau} hop={sau.hop} bd={bd} kt={kt} nen={nen} sua={(m) => (typeof m.ton === "object" && "mau" in m.ton ? { ...m, ton: { mau: mauNhan } } : m)} />
      {nguoi}
      <VeKhoi kieu="two-depth-sentence-truoc" cau={truoc.cau} hop={truoc.hop} bd={truoc.bd ?? bd + Math.round((37 * fps) / 30)} kt={kt} nen={nen} />
    </>
  );
};

export type KhoaPhongProps = {
  /** các câu nối nhau; câu sau vào thì đẩy câu trước lên */ cac: Array<{ cau: string; bd: number; moc?: number[] }>;
  /** chỗ khối đứng khi đã yên; lúc mới vào khối to hơn 1,35 lần và thấp hơn khoảng nửa khối */ hop: HopChu; kt?: number; nen?: "sang" | "toi";
  /** dời thêm theo KHUNG VIDEO nếu muốn chữ bám máy quay; gốc không bám, bỏ trống là đúng gốc */
  bam?: readonly Bam[] | ((khung: number) => Bam);
};
// Đường của cả khối, khung 30 hình/giây; y theo px của khối gốc cao 299 px, tính ở giữa khối.
const VAO_CO = [1.347, 1.323, 1.297, 1.278, 1.263, 1.249, 1.238, 1.228, 1.216, 1.205, 1.194, 1.188, 1.181, 1.175, 1.166, 1.159, 1.153, 1.149, 1.141, 1.135, 1.129, 1.125, 1.121, 1.117, 1.112, 1.108, 1.105, 1.102, 1.097, 1.093, 1.089, 1.086, 1.084, 1.081, 1.077, 1.074, 1.071, 1.068, 1.065, 1.062, 1.059, 1.056, 1.053, 1.051, 1.049, 1.046, 1.042, 1.04, 1.038, 1.035, 1.032, 1.029, 1.026, 1.023, 1.02, 1.017, 1.014, 1.011, 1.008, 1.006, 1.004, 1.002, 1.001, 1];
const VAO_Y = [150, 125.4, 107.7, 94.3, 83.9, 74.4, 66.6, 60.7, 55.4, 50.3, 45.8, 41.8, 38.2, 35.2, 32.4, 29.8, 27.4, 25.1, 23.1, 21.3, 19.6, 17.9, 16.3, 14.9, 13.7, 12.5, 11.4, 10.3, 9.5, 8.7, 7.8, 7, 6.4, 5.8, 5.3, 4.7, 4.1, 3.8, 3.4, 2.9, 2.5, 2.1, 1.9, 1.6, 1.3, 1.1, 0.9, 0.7, 0.5, 0.3, 0.2, 0];
/** Câu nối sau: nở từ 0,73 và trồi lên vào chỗ câu trước vừa rời. */
const MOI_CO = [0.727, 0.745, 0.771, 0.804, 0.848, 0.894, 0.925, 0.955, 0.975, 0.989, 0.994, 0.997, 1];
const MOI_Y = [229.5, 208.1, 187.9, 163.8, 135.5, 102.4, 72.1, 50.1, 33.7, 21.7, 13, 5.7, 0];
/** Lúc ra: phồng và trôi lên TRƯỚC câu sau 15 khung (phần tử 15 = khung câu sau vào), rồi vọt đi trong 10 khung. */
const LAY = 15;
const RA_CO = [1, 1, 1, 1, 1, 1, 1.001, 1.002, 1.004, 1.007, 1.011, 1.017, 1.024, 1.034, 1.046, 1.063, 1.087, 1.122, 1.172, 1.233, 1.295, 1.348, 1.387, 1.41, 1.42, 1.425];
const RA_Y = [0, -0.5, -1.1, -2.1, -3.4, -5.1, -7.1, -9.6, -12.6, -16.2, -20.5, -25.8, -32.1, -39.9, -49.6, -61.8, -77.8, -100.3, -130.5, -167.5, -205.4, -238, -261.6, -277.6, -287, -292];
const RA_X = [0, 0, 0, 0, 0, 0, 0, -0.3, -0.6, -1, -1.5, -2, -2.6, -3.2, -4, -5, -6.5, -8, -10, -12, -13.5, -14.5, -15.5, -16];
/** Dòng dưới vào thì khe hai dòng còn hẹp, mở ra dần (px ở cỡ gốc). */
const CHEN = [19.6, 17.7, 14.5, 12.9, 11.2, 10, 8.9, 7.9, 6.9, 6, 5.3, 4.5, 3.5, 3, 2.4, 2, 1.8, 1.5, 1.1, 0.8, 0.5, 0.2, 0];
const soChu = (s: string) => [...s.normalize("NFC")].length;
/** Giãn chữ và chỗ đứng từng từ: dòng canh giữa, nên từ đang khép kéo từ cạnh nó theo (cặp HOA + nghiêng: 27% sang trái, 73% sang phải). Từ vào muộn quá 6 khung thì giãn theo giờ của riêng nó, từ cạnh không chạy. */
const themDong = (i: number, k: number, giay: number[], khoi: Khoi): Partial<TrangThai> => {
  const m = khoi.mieng[i];
  const cung = khoi.mieng.map((x, j) => ({ x, j })).filter((o) => o.x.hang === m.hang);
  const dau = Math.min(...cung.map((o) => giay[o.j]));
  const muon = (j: number) => giay[j] - dau > 6;
  const gian = (x: Mieng, j: number) => (x.vai === KP_HOA ? 0 : tra(GIAN_113, k - (muon(j) ? giay[j] : dau)));
  // «YOU off»: khe giữa từ HOA và từ nghiêng mở thêm 3,6 em nhân độ giãn, rồi khép cùng nhịp
  const moKhe = (q: number) => cung[q].x.vai === KP_HOA && cung[q + 1]?.x.vai === KP_CHAN && !muon(cung[q + 1].j);
  const them = cung.map((o, q) => (muon(o.j) ? 0 : gian(o.x, o.j) * o.x.co * ((VAI[o.x.vai] as Vai).ep ?? 1) * (soChu(o.x.s) - (q === cung.length - 1 ? 1 : 0)) + (moKhe(q) ? 3.6 * o.x.co * tra(GIAN_113, k - dau) : 0)));
  const canh = cung.some((_, q) => moKhe(q)) ? 0.274 : 0.5;
  const q = cung.findIndex((o) => o.j === i);
  const cong = (a: number[]) => a.reduce((t, x) => t + x, 0);
  const soHang = Math.max(...khoi.mieng.map((x) => x.hang)) + 1;
  const cuoi = Math.min(...khoi.mieng.flatMap((x, j) => (x.hang === soHang - 1 ? [giay[j]] : [])));
  return { gian: gian(m, i), x: cong(them.slice(0, q)) - cong(them) * canh, y: soHang > 1 ? ((soHang - 1) / 2 - m.hang) * tra(CHEN, k - cuoi) * khoi.k : 0 };
};
/** Câu nối sau: như trên, thêm nhoè lúc trồi lên; đang ra thì để nhoè của lúc ra. */
const themMoi: typeof themDong = (i, k, giay, khoi) => {
  const nhoe = tra(NHOE_MOI_113, k - giay[i]);
  return { ...themDong(i, k, giay, khoi), ...(nhoe > 0 ? { nhoeX: nhoe, nhoeY: nhoe } : {}) };
};
/** Giữ được bao nhiêu phần phóng lúc vào (1 = như gốc) để không từ nào tràn khung đúng lúc nó hiện, kể cả phần đang giãn. */
const mucPhong = (khoi: Khoi, giay: number[]) => Math.min(1, ...khoi.mieng.map((m, i) => {
  const t = themDong(i, giay[i], giay, khoi);
  const trai = m.x + (t.x ?? 0) - khoi.rong / 2;
  const phai = trai + doChu(m.s, m.vai, m.co).rong + (t.gian ?? 0) * m.co * soChu(m.s);
  return Math.max(0, 530 / Math.max(-trai, phai) - 1) / Math.max(0.01, tra(VAO_CO, giay[i]) - 1);
}));
/** world-anchored-behind-head. Trong câu: chữ thường · *HOA RẤT ĐẬM* · _serif nghiêng đảo màu_ · *_nghiêng đậm_*. Đặt trước lớp người.
 * Mọi câu đứng cùng một chỗ. Nền xám giữa (45-55% sáng) thì từ đảo màu chìm, đừng dùng _…_. */
export const KhoaPhong: React.FC<KhoaPhongProps> = ({ cac, hop, kt, nen = "toi", bam }) => {
  const khung = useCurrentFrame();
  const { fps } = useVideoConfig();
  const san = useFontSan();
  const loiCac = cac.map((c) => c.cau).join("\n");
  const khoiCac = useMemo(() => (san ? loiCac.split("\n").map((cau) => xepKhoi("world-anchored-behind-head", cau, hop.rong, hop.cao, { nen, luiDuoi: 0 }).khoi) : null), [san, loiCac, hop.rong, hop.cao, nen]);
  if (!khoiCac) return null;
  const neo: Bam = typeof bam === "function" ? bam(khung) : bam?.length ? bam[Math.min(bam.length - 1, Math.max(0, khung))] : {};
  return (
    <>
      {cac.map((c, i) => {
        const het = cac[i + 1]?.bd ?? kt;
        const k = ((khung - c.bd) * 30) / fps;
        const g = het === undefined ? -LAY : ((khung - het) * 30) / fps;
        const ti = khoiCac[i].k;
        // khối rộng: bớt phần phóng lúc vào để chữ đang giãn không tràn khung
        const cho = c.moc ? chiaTu(khoiCac[i].mieng.map((m) => m.soTu)) : null;
        const giay = khoiCac[i].mieng.map((m, j) => (c.moc && cho ? (c.moc[cho[j].tu] * 30) / fps : ((m as MiengTre).tre ?? 0)));
        const phong = mucPhong(khoiCac[i], giay);
        const co = (i ? tra(MOI_CO, k) : 1 + (tra(VAO_CO, k) - 1) * phong) * tra(RA_CO, g + LAY);
        const y = ti * ((i ? tra(MOI_Y, k) : tra(VAO_Y, k)) + tra(RA_Y, g + LAY));
        return <VeKhoi key={i} kieu="world-anchored-behind-head" cau={c.cau} moc={c.moc} hop={{ dung: "giua", can: "giua", ...hop }} bd={c.bd} kt={het} nen={nen} them={i ? themMoi : themDong} ca={() => ({ ...neo, x: (neo.x ?? 0) + ti * tra(RA_X, g + LAY), y: (neo.y ?? 0) + y, tiLe: (neo.tiLe ?? 1) * co })} />;
      })}
    </>
  );
};
