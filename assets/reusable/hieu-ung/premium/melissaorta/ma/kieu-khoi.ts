// kieu-khoi.ts: kiểu khối phẳng, thêm 25/12 (đã nhái cạnh bản gốc). Số đo: ../kieu/<tên>.md.
import { VAO } from "./dong";
import { co_, loi, noRong } from "./do-nghe";
import { type Cum, tuTrong } from "./khoa";
import type { KieuMo } from "./kieu";
import { type HangXep, type Nhom, beNgangNhom, chu, doc, doi, ngang } from "./xep";

/** Rải các từ của một dòng cho hai mép chạm hai mép dòng to, chừa `thut` mỗi bên. */
const raiDeu = (cac: Nhom[], rong: number, thut: number): Nhom => {
  if (cac.length === 1) return doi(cac[0], (rong - beNgangNhom(cac[0])) / 2, 0);
  const khe = (rong - 2 * thut - cac.reduce((t, n) => t + beNgangNhom(n), 0)) / (cac.length - 1);
  return doi(ngang(cac, khe), thut, 0);
};
const cungDong = (s: string, vai: Parameters<typeof chu>[1], co: number, vao: Parameters<typeof chu>[3], them: Parameters<typeof chu>[4] = {}) => tuTrong(s).map((t) => chu(t, vai, co, vao, them));

/** Bậc thang quét ngang: từ khoá to nhất và đen trên nền sáng, _giọng mềm_ mang chất bạc. */
const bacThang = (vao: "quet" | "quetLac"): KieuMo["dung"] => (cau, o) => doc(cau.map((d, i): HangXep => {
  const to = co_(d, "khoa");
  const co = to ? 196 : 136;
  const n = ngang(d.map((c) => chu(c.s, c.loai === "khoa" ? "popDam" : "popDam7", c.loai === "khoa" ? 196 : 136, VAO[vao], { lop: i, ton: c.loai === "khoa" ? (o.nen === "sang" ? "den" : "trang") : c.loai === "mem" ? "bac" : "trang" })), 18);
  return { n, khe: 0.06 * co, de: 0.12 * co, lui: [0, 150, 40, 230][i % 4] };
}));

export const KIEU_KHOI: Record<string, KieuMo> = {
  "side-whip-stair-stack": {
    nguon: "010 «The / Lehigh / Acres», phanh êm",
    dung: bacThang("quet"), nhip: (i) => i * 6, ra: "quet", raLech: () => 0, bong: [2, 3, 6, 0.27],
  },
  "side-whip-stair-swing": {
    nguon: "008 «$10 / million / recreational / trail», vọt rồi lắc; chỉ dùng khi muốn vui",
    dung: bacThang("quetLac"), nhip: (i) => i * 8, ra: "cat", raLech: () => 0, bong: [0, 0, 4.5, 0.26],
  },
  "spread-over-heavy-pendulum": {
    nguon: "094 «it isn't the / numbers»",
    dung: (cau) => {
      const cap: Array<{ nho: Cum[]; to: Cum[] }> = [];
      const laTo = (d: Cum[]) => (cau.some((x) => co_(x, "khoa")) ? co_(d, "khoa") : d === cau[cau.length - 1]); // không đánh dấu thì dòng cuối là từ to
      cau.forEach((d) => { if (laTo(d)) cap.push({ nho: [], to: d }); });
      let j = 0;
      cau.forEach((d) => { if (laTo(d)) j++; else cap[Math.min(j, cap.length - 1)].nho.push(...d); });
      return doc(cap.flatMap(({ nho, to }): HangXep[] => {
        const tuNho = nho.flatMap((c) => cungDong(c.s, "grotThuong", 106, VAO.roiNho, { lop: 5 }));
        const canRong = tuNho.reduce((t, n) => t + beNgangNhom(n), 0) + Math.max(0, tuNho.length - 1) * 58 + 12;
        const { n, co } = noRong((x) => chu(loi(to), "grotDam", x, VAO.roiTo), canRong, 178, 300);
        const duoi: HangXep = { n, khe: 10, de: 0.12 * co, buoc: 0.5 * co };
        return tuNho.length ? [{ n: raiDeu(tuNho, beNgangNhom(n), 6), khe: 10, lui: tuNho.length === 1 ? (beNgangNhom(n) - beNgangNhom(tuNho[0])) / 2 : 6 }, duoi] : [duoi];
      }));
    },
    nhip: (_i, m, j) => Math.floor(m.hang / 2) * 14 + (m.hang % 2 ? 6 : j < 2 ? j * 2 : j * 2 + 4), ra: "cat", raLech: (i, n) => (i === n - 1 ? 1 : 0), bong: [0, 3, 5, 0.25],
  },
  "glow-rays-keyword": {
    gian: { grotDam: -0.07, grotThuong: -0.06 }, // đo gốc 26/12: work/2026-12-24-chu-melissaorta/ma-89/gian-chu.tsv
    nguon: "081 «I've lost / listings»",
    dung: (cau) => doc(cau.map((d, i): HangXep => {
      if (co_(d, "khoa")) return { n: chu(loi(d), "grotDam", 158, VAO.sapTo, { vien: 2, phat: true, lop: 9 }), khe: 8, de: 6, lui: i ? -30 : 0 };
      return { n: ngang(cungDong(loi(d), "grotThuong", 107, VAO.sapNho), 26), khe: 10 };
    })),
    nhip: (_i, m, j) => m.hang * 6 + (m.phat ? 2 : j * 2), ra: "mo", raLech: (i, n) => (i === n - 1 ? 2 : 0), bong: [3, 4, 3, 0.28], tia: true,
  },
  "suck-to-head-flash-swap": {
    nguon: "006 lúc đổi cụm: khối bị hút về đỉnh đầu",
    dung: (cau) => doc(cau.map((d, i): HangXep => {
      const co = i === cau.length - 1 ? 176 : 146;
      return { n: chu(loi(d), "popDam", co, VAO.sauDau, { ton: co_(d, "khoa") ? "bac" : "trang", lop: i }), khe: 0.06 * co, de: 0.1 * co, lui: (cau.length - 1 - i) * 46, nguong: 0.95 * co, cacLui: [0, 30, 60, 90, 120, 150, 180] };
    })),
    nhip: (i) => i * 5, ra: "hut", raLech: () => 0, bong: [4, 5, 5, 0.3],
  },
};
