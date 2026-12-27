// kieu-khoi.ts: kiểu khối phẳng, thêm 25/12 (đã nhái cạnh bản gốc). Số đo: ../kieu/<tên>.md.
import { VAO, lacTroiTu } from "./dong";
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

const coThanh = (kyTu: string | undefined) => /[\u0300-\u0303\u0306\u0309\u0323]/.test((kyTu ?? "").normalize("NFD"));
/** Chất bạc của «recreational» (008): sẫm hơn bạc chung để còn đọc được trên trời, tường sáng. */
const BAC_SAM = { ruot: "linear-gradient(90deg,#c6c5c8,#b2b1b4 26%,#a3a2a6 43%,#f0eff1 45.5%,#f6f6f6 53%,#a09fa3 58%,#8f8d91 61% 95%,#77757a 96.3%,#fff 97.8%,#c9c8cb)" };
/** Số đo hai biến thể bậc thang, theo từ khoá cao 196: cỡ dòng trước và sau từ khoá, phần đè, thụt của dòng trên và phần dòng dưới thò qua mép phải (tỉ lệ bề ngang dòng neo). */
const BAC = {
  quet: { truoc: 153, sau: 129, de: 0.2, thut: 0.05, tho: 0.14 }, // 010
  quetLac: { truoc: 122, sau: 122, de: 0.13, thut: 0.1, tho: 0.04 }, // 008
} as const;
/** Bậc thang quét ngang: từ khoá to nhất và đen trên nền sáng, _giọng mềm_ mang chất bạc. Dòng rộng nhất làm neo ở mép trái, dòng trên thụt vào một chút, dòng dưới bám và thò qua mép phải.
 * Bản lắc: hai từ thường đứng sau từ khoá («*10* năm bên») chồng thành cột nhỏ lấp góc như «$10 a / million». */
const bacThang = (vao: keyof typeof BAC): KieuMo["dung"] => (cau, o) => {
  const b = BAC[vao];
  const hangTo = cau.findIndex((d) => co_(d, "khoa"));
  const cac = cau.map((d, i) => {
    const nho = i < hangTo ? b.truoc : b.sau;
    const ve = (c: Cum, j: number): Nhom => {
      const ton = c.loai === "khoa" ? (o.nen === "sang" ? "den" : "trang") : c.loai === "mem" ? (vao === "quetLac" && o.nen === "sang" ? BAC_SAM : "bac") : "trang";
      const [vai, co] = c.loai === "khoa" ? (["popDam", 196] as const) : (["popDam", nho] as const);
      const tu = tuTrong(c.s);
      if (vao === "quetLac" && c.loai === "thuong" && tu.length === 2 && d[j - 1]?.loai === "khoa") {
        const cot = doc(tu.map((t, h): HangXep => ({ n: chu(t, vai, co, VAO[vao], { lop: i, ton }), khe: 0.05 * co, de: 0.12 * co, lui: h ? 0 : 0.3 * co })), false);
        return doi(cot, 0, -Math.max(...cot.mieng.map((m) => m.y)));
      }
      return chu(c.s, vai, co, VAO[vao], { lop: i, ton });
    };
    const n = d.map(ve).reduce<Nhom | null>((tren, m, j) => {
      if (!tren) return m;
      const cham = vao === "quetLac" && d[j - 1].loai === "khoa" && !coThanh(d[j - 1].s.at(-1)) && !tuTrong(d[j].s).some((t) => coThanh(t[0])); // từ sau lấn lên từ khoá, trừ khi có dấu ở chỗ chạm
      return ngang([tren, m], cham ? -0.12 * 196 : 18);
    }, null) as Nhom;
    return { n, rong: beNgangNhom(n), co: co_(d, "khoa") ? 196 : nho };
  });
  const neo = cac.reduce((a, c, i) => (c.rong > cac[a].rong ? i : a), 0);
  const rongNeo = cac[neo].rong;
  return doc(cac.map(({ n, rong, co }, i): HangXep => ({ n, khe: 0.06 * co, de: b.de * co, lui: i === neo ? 0 : i < neo ? Math.min(b.thut * rongNeo, rongNeo - rong) : Math.max(0.05 * rongNeo * (i - neo), rongNeo * (1 + b.tho * (i - neo)) - rong) })));
};

/** 094 đo lại 27/12: mọi từ chao CÙNG nhịp quanh tâm khối (đáy ở cùng một khung dù vào lệch giờ), nên góc thuộc về khối, không thuộc từng từ. */
const ROI_THANG = { nho: { ...VAO.roiNho, lac: undefined }, to: { ...VAO.roiTo, lac: undefined, bang: VAO.roiTo.bang.map((v) => (v < 0 ? 0.76 * v : v)) } }; // 27/12: từ to vọt lên ít hơn để chỉ vừa chạm hàng nhỏ như gốc
const chaoChung = (k: number) => ({ xoay: 4 * Math.exp(-(k - 6) / 25) * Math.cos((2 * Math.PI * (k - 6)) / 28.5) });

export const KIEU_KHOI: Record<string, KieuMo> = {
  "side-whip-stair-stack": {
    nguon: "010 «The / Lehigh / Acres», phanh êm",
    dung: bacThang("quet"), nhip: (_i, m) => m.hang, ra: "quet", raLech: () => 0, bong: [2, 3, 6, 0.27],
  },
  "side-whip-stair-swing": {
    nguon: "008 «$10 / million / recreational / trail», vọt rồi lắc; chỉ dùng khi muốn vui",
    dung: bacThang("quetLac"), nhip: (_i, m) => m.hang * 8, ra: "cat", raLech: () => 0, bong: [0, 0, 4.5, 0.26],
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
        const tuNho = nho.flatMap((c) => cungDong(c.s, "grotThuong", 106, ROI_THANG.nho, { lop: 5 }));
        const canRong = tuNho.reduce((t, n) => t + beNgangNhom(n), 0) + Math.max(0, tuNho.length - 1) * 58 + 12;
        const { n, co } = noRong((x) => chu(loi(to), "grotDam", x, ROI_THANG.to), canRong, 178, 300);
        const duoi: HangXep = { n, khe: 12, de: 0.03 * co, buoc: 0.5 * co };
        return tuNho.length ? [{ n: raiDeu(tuNho, beNgangNhom(n), 6), khe: 10, lui: tuNho.length === 1 ? (beNgangNhom(n) - beNgangNhom(tuNho[0])) / 2 : 6 }, duoi] : [duoi];
      }));
    },
    nhip: (_i, m, j) => Math.floor(m.hang / 2) * 14 + (m.hang % 2 ? 6 : j < 2 ? j * 2 : j * 2 + 4), khoi: chaoChung, ra: "cat", raLech: (i, n) => (i === n - 1 ? 1 : 0), bong: [0, 3, 5, 0.25],
  },
  "glow-rays-keyword": {
    gian: { grotDam: -0.07, grotThuong: -0.06 }, // đo gốc 26/12: work/2026-12-24-chu-melissaorta/ma-89/gian-chu.tsv
    nguon: "081 «I've lost / listings»",
    dung: (cau) => doc(cau.map((d, i): HangXep => {
      if (co_(d, "khoa")) return { n: chu(loi(d), "grotDam", 158, VAO.sapTo, { vien: 2, phat: true, lop: 9 }), khe: 8, de: 6, lui: i ? -30 : 0 };
      return { n: ngang(cungDong(loi(d), "grotThuong", 107, VAO.sapNho), 42), khe: 10 };
    })),
    nhip: (_i, m, j) => m.hang * 6 + (m.phat ? 0 : j * 2), ra: (g) => (g >= 2 ? null : { duc: g < 1 ? 0.75 : 0.15 }), raLech: () => 0, bong: [3, 4, 3, 0.28], tia: true,
  },
  "suck-to-head-flash-swap": {
    nguon: "006 lúc đổi cụm: khối bị hút về đỉnh đầu",
    dung: (cau) => doc(cau.map((d, i): HangXep => {
      const co = i === cau.length - 1 ? 176 : 146;
      return { n: chu(loi(d), "popDam", co, VAO.sauDau, { ton: co_(d, "khoa") ? "bac" : "trang", lop: i }), khe: 0.06 * co, de: 0.1 * co, lui: (cau.length - 1 - i) * 46, nguong: 0.95 * co, cacLui: [0, 30, 60, 90, 120, 150, 180] };
    })),
    nhip: (i) => i * 5, lacTu: lacTroiTu, ra: "hut", raLech: () => 0, bong: [4, 5, 5, 0.3],
  },
};
