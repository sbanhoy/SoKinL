// kieu.ts: bảng kiểu chữ học từ @melissaortarealtor, bản tiếng Việt. Thêm kiểu = thêm một mục vào KIEU_MO.
// Cỡ gốc tính cho khung 1080x1920; khối tự co cho vừa hộp. Nguồn số đo: ../kieu/<tên>.md, mục «Công thức đã thử».
// Khe: `khe` cho cột có dấu tiếng Việt (luôn hở), `de` = số px được đè ở cột không dấu.
import { type RaRieng, VAO } from "./dong";
import { DAO, VANG_CHANH, chotDao, chuTay, co_, cotNho, cungPhia, loi, noRong, tachKyTu, tron } from "./do-nghe";
import { type Cum, tuTrong } from "./khoa";
import { KIEU_KHOI } from "./kieu-khoi";
import { KIEU_MAT } from "./kieu-mat";
import { type Bong, type GianRieng, type HangXep, type Mieng, type Nhom, type Ton, beNgangNhom, chu, doc, doi, ngang } from "./xep";

export type TuyChon = { /** nền sau chữ: quyết định có dùng chữ đen thật không */ nen: "sang" | "toi"; /** đẩy các dòng sau dòng viết tay sang phải, px, để né người */ luiDuoi: number };
export type KieuMo = {
  nguon: string;
  dung: (cau: Cum[][], o: TuyChon) => Nhom;
  /** khung bắt đầu của mảnh thứ i (thứ j trong hàng của nó) khi không có mốc theo lời */
  nhip: (i: number, m: Mieng, j: number) => number;
  ra: "bay" | "mo" | "phong" | "cat" | "quet" | "roi" | "hut" | RaRieng;
  /** số khung lệch lúc ra của mảnh thứ i trên n */
  raLech: (i: number, n: number) => number;
  bong: Bong;
  /** khung tắt hẳn của mảnh có `chop`, tính từ lúc nó vào */
  chop?: readonly number[];
  /** luôn chỉ còn hai dòng, dòng mới đẩy khối cuộn lên */
  cuon?: boolean;
  /** chuyển động của CẢ khối quanh tâm khối (đu đưa, co theo máy lùi); k = khung 30 hình/giây từ bd, het = khung bắt đầu ra */
  khoi?: (k: number, het?: number) => { x?: number; y?: number; tiLe?: number; xoay?: number };
  /** quầng và chùm tia rọi từ các mảnh có `phat` */ tia?: boolean;
  /** giãn chữ đo từ bản gốc của riêng kiểu này, thay mức chung của vai */ gian?: GianRieng;
};

export const KIEU_MO: Record<string, KieuMo> = {
  ...KIEU_KHOI,
  ...KIEU_MAT,
  "heavy-lowercase-interlock-rise": {
    nguon: "006 «Now / this / home»",
    dung: (cau) => doc(cau.map((d, i): HangXep => {
      const co = i === cau.length - 1 ? 182 : 150;
      return { n: chu(loi(d), "popDam", co, VAO.sauDau, { ton: co_(d, "khoa") ? "bac" : "trang", lop: i }), khe: 0.06 * co, de: 0.1 * co, lui: (cau.length - 1 - i) * 46, nguong: 0.95 * co, cacLui: [0, 30, 60, 90, 120, 150, 180] };
    })),
    nhip: (i) => i * 5, ra: "mo", raLech: (i) => i * 4, bong: [4, 5, 5, 0.3],
  },
  "big-small-brick-jigsaw": {
    nguon: "050 «Let me / show you / what / everybody's»",
    dung: (cau, o) => doc(cau.map((d, i): HangXep => {
      const cuoi = i === cau.length - 1;
      if (d.filter((c) => c.loai === "khoa").length > 1) throw new Error(`big-small-brick-jigsaw: mỗi dòng chỉ một *từ khoá*, dòng «${loi(d)}» có nhiều hơn`);
      const to = d.find((c) => c.loai === "khoa");
      if (!to) return { n: chu(loi(d), "popDam", 116, VAO.gach), khe: 17 };
      const co = i === 0 ? 226 : 196;
      const rieng: Partial<Mieng> = cuoi ? { ton: o.nen === "toi" ? { dao: VANG_CHANH } : DAO, chop: true, lop: 9 } : { xoay: -2.5, ton: o.nen === "sang" && i % 2 === 1 ? "den" : "trang" };
      const truoc = loi(d.slice(0, d.indexOf(to)));
      const sau = loi(d.slice(d.indexOf(to) + 1));
      return { n: ngang([...(truoc ? [cotNho(truoc, 104, false)] : []), chu(to.s, "popDam", co, cuoi ? VAO.gat : VAO.gach, rieng), ...(sau ? [cotNho(sau, 118, true)] : [])], 18), khe: cungPhia(cau[i - 1], d) ? 30 : 0.06 * co + 4 };
    })),
    nhip: (i) => Math.round(i * 3.4), ra: "bay", raLech: (i) => i * 0.6, bong: [5, 6, 5, 0.35], chop: [8, 10, 12],
  },
  "difference-word-flicker-lockup": {
    gian: { grotManh: -0.07 }, // đo gốc 26/12: work/2026-12-24-chu-melissaorta/ma-89/gian-chu.tsv
    nguon: "127 «how / Big?», 036, 079",
    dung: (cau) => {
      const phu = (d: Cum[]) => tron(d, (c) => (c.loai === "mem" ? chu(c.s, "serifNghieng", 150, { ...VAO.gat, D: 150, r: 0.7 }) : chu(c.s, "grotManh", 126, VAO.chot)), 24);
      const rongTren = Math.max(1, ...cau.filter((d) => !co_(d, "khoa")).map((d) => beNgangNhom(phu(d))));
      return doc(cau.map((d): HangXep => {
        if (!co_(d, "khoa")) return { n: phu(d), khe: 9, lui: 14 };
        const { n, co } = noRong((x) => tron(d, (c) => (c.loai === "khoa" ? chotDao(c.s)(x) : phu([c])), 0.1 * x), rongTren, 176, 330);
        return { n, khe: 0.05 * co, de: 0.08 * co };
      }));
    },
    nhip: (_i, m, j) => m.hang * 3 + (m.theoTruoc ? 0 : Math.min(j, 1) * 2), ra: "bay", raLech: (i) => i * 0.5, bong: [3, 4, 5, 0.26], chop: [5, 7, 9],
  },
  "script-serif-over-heavy-sandwich": {
    gian: { popDam7: -0.062, grotManh: -0.07 }, // đo gốc 26/12: work/2026-12-24-chu-melissaorta/ma-89/gian-chu.tsv
    nguon: "036 «near / Sunshine / Boulevard»",
    dung: (cau, o) => doc(cau.map((d): HangXep => {
      const n = tron(d, (c) => {
        if (c.loai === "mem") return chu(chuTay(c.s), "greatVibes", 232, { D: 246, r: 0.75, mo: 9, huong: "len", nhoe: 0.22 }, { ton: DAO, chop: true, lop: 1, vien: 2.4, bong: [6, 8, 3, 0.3] });
        if (c.loai === "khoa") return chu(c.s, "popDam7", 140, { D: 146, r: 0.7, mo: 7, huong: "xuong", nhoe: 0.22 }, { lop: 9 });
        return chu(c.s, "grotManh", 120, { D: 148, r: 0.715, mo: 8, huong: "xuong", nhoe: 0.22 }, { lop: 5 });
      }, 24);
      if (co_(d, "mem")) return { n, khe: 6, de: (o.nen === "sang" ? 0.22 : 0.08) * 232, cat: 4, buoc: 0.45 * 232 }; // nền tối: chữ tay cũng gần trắng, chồng nhiều là nhập làm một
      return { n, khe: 9, lui: co_(d, "khoa") ? 84 : 150 };
    })),
    nhip: (_i, m) => (m.chop ? 0 : m.lop === 9 ? 2 : 1), ra: "mo", raLech: () => 0, bong: [5, 6, 3, 0.3], chop: [6, 8, 10],
  },
  "weight-contrast-stack": {
    nguon: "079 «fewer trips / across / Town»",
    dung: (cau) => doc(cau.map((d, i): HangXep => {
      if (i === cau.length - 1) return { n: chu(loi(d), "lexRatDam", 190, VAO.chot, { ton: "sang", chop: true, lop: -1 }), khe: 0.055 * 190, de: 0.03 * 190 };
      return { n: tron(d, (c) => (c.loai === "thuong" ? chu(c.s, "lexManh", 110, VAO.chot) : chu(c.s, "lexDam", 122, VAO.chot)), 36), khe: 9, de: 11, lui: i === 0 ? 0 : 130 };
    })),
    nhip: (i, m) => i * 2 + (m.chop ? 2 : 0), ra: "bay", raLech: (i, n) => (n - 1 - i) * 0.8, bong: [0, 2, 5, 0.32], chop: [10, 12, 14],
  },
  "serif-script-speech-lockup": {
    nguon: "001 «It's / Closing / day / for my / Buyers»",
    dung: (cau, o) => {
      const dauMem = cau.findIndex((d) => co_(d, "mem"));
      return doc(cau.map((d, i): HangXep => {
        const mem = co_(d, "mem");
        const cac = d.flatMap((c) => (c.loai === "mem" ? [chu(chuTay(c.s), "allura", 270, VAO.mo, { ton: "vang", lop: 9, bong: [6, 6, 7, 0.28] })]
          : tuTrong(c.s).map((s, j) => doi(chu(s, i === 0 || c.loai === "khoa" ? "serifDam" : "serifThuong", i === 0 ? 194 : c.loai === "khoa" ? 212 : 140, i ? { ...VAO.chot, r: 0.82 } : VAO.mo), 0, i === 0 && j ? 44 : 0))));
        const n = ngang(cac, i === 0 ? 44 : 36);
        if (mem) return { n, khe: 8, de: 0.16 * 270, cat: 6, buoc: 0.5 * 270, lui: 62 };
        const sau = dauMem >= 0 && i > dauMem;
        const lui = sau && o.luiDuoi ? o.luiDuoi : i && i === cau.length - 1 && co_(d, "khoa") && !co_(d, "thuong") ? -64 : 0;
        return { n, khe: 10, de: 12, buoc: 0.5 * 212, lui, nguong: 0.8 * 212, cacLui: i && !o.luiDuoi ? [0, 30, 60, 90, 120, 150] : undefined };
      }));
    },
    nhip: (i, m) => (m.hang === 0 ? i * 7 : 6 + i * 5), ra: "mo", raLech: () => 0, bong: [6, 6, 7, 0.42],
  },
  "two-line-roll-up": {
    gian: { grotVua: -0.04 }, // đo gốc 26/12: work/2026-12-24-chu-melissaorta/ma-89/gian-chu.tsv
    nguon: "103 «Homes priced / On hope / Instead of data»",
    dung: (cau) => {
      const hang = cau.map((d) => ngang(d.flatMap((c) => (c.loai === "mem" ? [tachKyTu(c.s, "serifNghieng", 196, VAO.cuon, { ton: { mau: "#FBEA18" }, lop: 5 })]
        : tuTrong(c.s).map((s) => chu(s, c.loai === "khoa" ? "grotNghieng" : "grotVua", 104, VAO.cuon, c.loai === "khoa" ? { lop: 9 } : {})))), 24));
      const rong = Math.max(...hang.map(beNgangNhom));
      return doc(hang.map((n, i): HangXep => {
        const giua = (rong - beNgangNhom(n)) / 2;
        const khacMau = i > 0 && co_(cau[i], "mem") !== co_(cau[i - 1], "mem");
        return { n, khe: khacMau ? 6 : 12, de: khacMau ? 14 : undefined, cat: khacMau ? 4 : undefined, lui: giua, nguong: 0.95 * Math.max(...n.mieng.map((m) => m.co)), cacLui: [-36, -24, -12, 12, 24, 36].map((x) => giua + x) };
      }));
    },
    nhip: (_i, m, j) => m.hang * 13 + (typeof m.ton === "object" ? j : j * 3), ra: "phong", raLech: () => 0, bong: [2, 3, 5, 0.38], cuon: true,
  },
};
/** Ghi thêm kiểu vào bảng (các tệp trong nhom/ tự gọi khi được import). */
export const themKieu = (bang: Record<string, KieuMo>) => { for (const [ten, k] of Object.entries(bang)) KIEU_MO[ten] = k; };
export const tenKieu = () => Object.keys(KIEU_MO);
export type { Ton };
