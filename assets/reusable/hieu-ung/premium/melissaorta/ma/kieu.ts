// kieu.ts: bảng kiểu chữ học từ @melissaortarealtor, bản tiếng Việt. Thêm kiểu = thêm một mục vào KIEU_MO.
// Cỡ gốc tính cho khung 1080x1920; khối tự co cho vừa hộp. Nguồn số đo: ../kieu/<tên>.md, mục «Công thức đã thử».
// Khe: `khe` cho cột có dấu tiếng Việt (luôn hở), `de` = số px được đè ở cột không dấu.
import { type BangHut, type RaRieng, type TrangThai, type Vao, VAO, bayRa, lacTroiTu, raChop, raGach, raGap, treGach, vaoChop, vaoGach, vaoGap } from "./dong";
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
  /** số khung lệch lúc ra của mảnh thứ i trên n; o = mảnh vào sau mảnh đầu bao nhiêu khung */
  raLech: (i: number, n: number, m: Mieng, o?: number) => number;
  /** đường vào, đường ra phụ thuộc việc từ đó vào sau từ đầu bao lâu (o, khung 30 hình/giây); có thì thay cho Mieng.vao và `ra` */
  theoTre?: { vao: (o: number, m: Mieng) => Vao; ra: (g: number, o: number, m: Mieng) => Partial<TrangThai> | null };
  bong: Bong;
  /** khung tắt hẳn của mảnh có `chop`, tính từ lúc nó vào */
  chop?: readonly number[];
  /** luôn chỉ còn hai dòng, dòng mới đẩy khối cuộn lên */
  cuon?: boolean;
  /** chuyển động của CẢ khối quanh tâm khối (đu đưa, co theo máy lùi); k = khung 30 hình/giây từ bd, het = khung bắt đầu ra */
  khoi?: (k: number, het?: number) => { x?: number; y?: number; tiLe?: number; xoay?: number };
  /** cả câu vào một phát (moc bằng nhau) thì giữ đúng giờ vào từng mảnh của `nhip`, vì cú lắc cả khối chạy theo cùng đồng hồ (116) */ nhipGoc?: boolean;
  /** nhoè (sigma) trên mỗi px mảnh chữ đi được trong một khung 30 hình/giây do đường `khoi` (116) */ nhoeKhoi?: number;
  /** góc lắc riêng từng từ, độ, quanh tâm khối; k = khung từ lúc từ đó vào, cuoi = từ ở dòng cuối */
  lacTu?: (k: number, cuoi: boolean) => number;
  /** cú hút riêng của kiểu (mỗi ô một khung 60 hình/giây), thay bảng chung khi ra: "hut" */ hut?: BangHut;
  /** quầng và chùm tia rọi từ các mảnh có `phat` */ tia?: boolean;
  /** giãn chữ đo từ bản gốc của riêng kiểu này, thay mức chung của vai */ gian?: GianRieng;
};

/** Nền sáng: kéo tường dưới từ đảo màu sáng hẳn lên trước khi đảo, để ra gần đen như gốc thay vì xám nâu. */
const damNenSang = (n: Nhom, o: TuyChon, dam = 0.7): Nhom => (o.nen === "sang" ? { ...n, mieng: n.mieng.map((m) => (typeof m.ton === "object" && "dao" in m.ton ? { ...m, dam } : m)) } : n);

/** 103 đo từng khung 29/12. PHONG: cụm ba dòng phồng dần quanh tâm khối trong 10 khung rồi cắt. DAY, MO: «Listings / Uploaded» bị cụm nối đẩy lên và mờ, cụm nối vào ở khung thứ 3, khung thứ 9 thì cắt khi còn rõ 0,3; dòng dưới đi nhanh hơn 1,1 lần. */
const PHONG_103 = [1, 1.001, 1.0037, 1.0067, 1.0137, 1.0225, 1.034, 1.0525, 1.0755, 1.102];
const DAY_103 = [0.2, 1.1, 3.2, 6.7, 12.8, 22.5, 34, 43.7, 51.1];
const MO_103 = [1, 0.985, 0.97, 0.91, 0.835, 0.7, 0.54, 0.41, 0.3];
const oBang = (b: readonly number[], k: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(k))); const s = b[Math.min(b.length - 1, i + 1)]; return b[i] + (s - b[i]) * Math.min(1, Math.max(0, k - i)); };

/** 006, đo 29/12: cỡ, bước dòng, độ lệch tâm từng dòng so với dòng cuối; `de` = nét đứng chọc lên dòng trên, em. Nhiều hơn ba dòng thì dòng đầu dùng lại số của dòng một. */
type SoKhoi = { co: readonly [number, number, number]; de: readonly [number, number]; lech: readonly [number, number]; buoc: number; bac: "bac" | "bacNgang" };
const khoiTho = (cau: Cum[][], { co, de, lech, buoc, bac }: SoKhoi): Nhom => {
  const n = cau.length;
  const tu = (i: number) => Math.max(0, 3 - n + i); // dòng cuối luôn lấy số của dòng ba
  const hang = cau.map((d, i) => chu(loi(d), "khoiTho", co[tu(i)], VAO.troiKhoi, { ton: co_(d, "khoa") ? bac : "trang", lop: i }));
  const rong = hang.map(beNgangNhom);
  return doc(hang.map((h, i): HangXep => {
    const c = co[tu(i)]; const l = i === n - 1 ? 0 : (rong[n - 1] - rong[i]) / 2 + lech[Math.min(1, tu(i))];
    return { n: h, khe: 0.05 * c, deDau: 0.02 * c, /* bạc có mảng trắng: dấu đè lên là mất («mất» thành «mât») */ de: de[Math.max(0, tu(i) - 1)] * c, buoc: buoc * c, lui: l, nguong: 0.95 * c, cacLui: [-90, -60, -30, 30, 60, 90].map((x) => l + x) };
  }));
};
/** 006 cụm sau: mỗi dòng tan trong tám khung 60 hình/giây. */
const TAN_006 = [0.94, 0.84, 0.73, 0.61, 0.49, 0.36, 0.2, 0.05];

/** 058 đo 29/12, cỡ theo px gốc nhân PG (khối tự co lại cho vừa hộp). Dòng thường 107; từ khoá giữa câu 104, ở hai dòng cuối 113 (chỉnh theo bản dựng chồng lên gốc); từ đứng trước từ khoá nhỏ và nhấc lên, từ đứng sau gần bằng từ khoá. */
const PG = 1.85;
const CO_GIUA = 104; const CO_TRUOC = 64; // từ khoá có chữ cả hai bên, và từ nhỏ đứng trước nó
const BONG_GACH: Bong = [7 * PG, 7 * PG, 5.2 * PG, 0.31]; // bóng của MỌI từ, kể cả từ đen và từ đảo màu
const chatGach = (m: Mieng) => (m.ton === "den" ? "den" : typeof m.ton === "object" && "dao" in m.ton ? "dao" : "trang");
const tuongGach: KieuMo["dung"] = (cau, o) => {
  const n = cau.length;
  const co = (px: number) => px * PG;
  const tu = (s: string, px: number, them: Partial<Mieng> = {}) => chu(s, "popDam", co(px), VAO.gach, them);
  const dayTu = (s: string, px: number, them: Partial<Mieng>) => ngang(tuTrong(s).map((t) => tu(t, px, them)), co(20));
  /** hai, ba từ nhỏ cạnh từ khoá thì chồng thành cột (059 «quick / access»), một từ thì đứng thẳng hàng */
  const canh = (s: string, px: number, benPhai: boolean, dy: number, xoay: number): Nhom => (tuTrong(s).length > 1 ? cotNho(s, co(benPhai ? 62 : 56), benPhai) : doi(tu(s, px, { xoay }), 0, co(dy)));
  const hang = cau.map((d, i): { n: Nhom; px: number } => {
    const cuoi = i === n - 1;
    if (d.filter((c) => c.loai === "khoa").length > 1) throw new Error(`big-small-brick-jigsaw: mỗi dòng chỉ một *từ khoá*, dòng «${loi(d)}» có nhiều hơn`);
    const to = d.find((c) => c.loai === "khoa");
    if (!to) return { px: 107, n: ngang(d.map((c) => (c.loai === "mem" ? dayTu(c.s, 101, { ton: DAO, dam: 1.31, chop: true, lop: 8, bong: BONG_GACH }) : dayTu(c.s, 107, { xoay: 1.4 }))), co(20)) };
    const truoc = loi(d.slice(0, d.indexOf(to))); const sau = loi(d.slice(d.indexOf(to) + 1));
    const px = i >= n - 2 && !sau ? 113 : CO_GIUA;
    const den: Partial<Mieng> = { ton: "den", bong: BONG_GACH };
    const rieng: Partial<Mieng> = cuoi ? (o.nen === "toi" ? { ton: { dao: VANG_CHANH }, chop: true, lop: 9 } : { ...den, lop: 9 }) : o.nen === "sang" && i % 2 === 1 ? den : {};
    const khoa = ngang(tuTrong(to.s).map((s) => tu(s, px, rieng)), co(20));
    const dau = truoc ? ngang([canh(truoc, sau ? CO_TRUOC : 81, false, sau ? -15 : -19, sau ? 1.2 : 0), khoa], co(8)) : khoa;
    return { px, n: sau ? ngang([dau, canh(sau, 93, true, 2, 0)], co(16)) : dau };
  });
  const rong = hang.map((h) => beNgangNhom(h.n)); const R = Math.max(...rong);
  return doc(hang.map(({ n: h, px }, i): HangXep => ({
    n: h, khe: cungPhia(cau[i - 1], cau[i]) ? co(6) : co(3), buoc: co(px) * (i === n - 1 ? 0.83 : 0.735),
    // đo hai gốc: dòng đầu gần mép trái, dòng cuối nhô khỏi mép phải một chút, dòng có từ nhỏ trước từ khoá sát mép trái, dòng thường lệch trái so với giữa
    lui: i === 0 ? Math.min(0.04 * R, (R - rong[i]) / 2) : i === n - 1 ? R - rong[i] + 0.01 * R : cau[i].findIndex((c) => c.loai === "khoa") > 0 ? 0 : Math.max(0, (R - rong[i]) / 2 - 0.05 * R),
  })));
};

export const KIEU_MO: Record<string, KieuMo> = {
  ...KIEU_KHOI,
  ...KIEU_MAT,
  "heavy-lowercase-interlock-rise": {
    nguon: "006 «Now / this / home»",
    dung: (cau) => khoiTho(cau, { co: [134, 153, 178], de: [0.225, 0.25], lech: [0, -55], buoc: 0.47, bac: "bac" }),
    nhip: (i) => [0, 5, 10.5][i] ?? 10.5 + 5 * (i - 2), lacTu: lacTroiTu, ra: "hut", raLech: () => 0, bong: [4, 5, 5, 0.3], // 006 cụm đầu: cả khối nhoè toả về đỉnh đầu trong hai khung
  },
  "big-small-brick-jigsaw": {
    gian: { popDam: -0.022 }, // đo gốc 29/12: 050 -0,025, 058 từ -0,02 tới -0,015
    nguon: "058 «She's / gonna / try / and Sell us / her new / Listing», 050 «Let me / show you / what / everybody's / fighting over»",
    dung: tuongGach,
    nhip: (i) => [0, 1, 2.5, 10, 16.5, 18, 20.5, 22, 24][i] ?? 24 + 2 * (i - 8), ra: "bay", raLech: (_i, _n, _m, o = 0) => treGach(o), bong: BONG_GACH, chop: [9, 11, 13],
    theoTre: { vao: (o, m) => vaoGach(o, chatGach(m), m.co === CO_GIUA * PG || m.co === CO_TRUOC * PG ? 0.8 : undefined), ra: (g, o, m) => raGach(g, o, chatGach(m)) },
  },
  "difference-word-flicker-lockup": {
    gian: { grotManh: -0.07, poltawski: -0.09, popDam7: -0.076 }, // 127 đo lại 29/12: khớp điểm ảnh với font
    nguon: "127 «how / Big?», 036, 079",
    dung: (cau, o) => {
      const phu = (d: Cum[]) => tron(d, (c) => (c.loai === "mem" ? chu(c.s, "poltawski", 149.5, vaoChop("mo")) : chu(c.s, "grotManh", 126, vaoChop("mo"))), 24);
      const rongTren = Math.max(1, ...cau.filter((d) => !co_(d, "khoa")).map((d) => beNgangNhom(phu(d))));
      return doc(cau.map((d): HangXep => {
        if (!co_(d, "khoa")) return { n: phu(d), khe: 9, lui: 10 };
        const { n, co } = noRong((x) => tron(d, (c) => (c.loai === "khoa" ? chotDao(c.s)(x) : phu([c])), 0.1 * x), rongTren, 149.5, 200);
        return { n: damNenSang(n, o, 0.35) /* gốc đảo thuần (tường #c4cccb ra #3b3334); 0,35 để nền xám vừa vẫn đọc được */, khe: 0.05 * co, de: 0.08 * co, buoc: 0.722 * co }; // bước đúng bằng chiều cao chữ hoa: chân dòng trên chạm đỉnh từ khoá
      }));
    },
    nhip: (_i, m, j) => m.hang + (m.theoTruoc ? 0 : Math.min(j, 1) * 2), ra: "bay", raLech: () => 0, bong: [3, 4, 5, 0.26], chop: [5, 7, 9],
    theoTre: { vao: (_o, m) => (m.chop ? vaoChop("dao") : m.vao), ra: (g, _o, m) => raChop(g, 24.25, 1, m.chop ? "dao" : "trang") },
  },
  "script-serif-over-heavy-sandwich": {
    gian: { popDam: -0.065, grotManh: -0.074, greatVibes: -0.0395 }, // 036 đo lại 29/12: khớp điểm ảnh với font; từ khoá là nét 800, không phải 700
    nguon: "036 «near / Sunshine / Boulevard»",
    dung: (cau, o) => doc(cau.map((d): HangXep => {
      const n = tron(d, (c) => {
        if (c.loai === "mem") return chu(chuTay(c.s), "greatVibes", 232, vaoGap("tay"), { ton: DAO, chop: true, lop: 1, vien: 1.2, bong: [6, 8, 3, 0.3] });
        if (c.loai === "khoa") return chu(c.s, "popDam", 133, vaoGap("dam"), { lop: 9, vien: 0.8 });
        return chu(c.s, "grotManh", 133, vaoGap("manh"), { lop: 5 });
      }, 24);
      if (co_(d, "mem")) return { n: damNenSang(n, o, 0.35), khe: 6, de: (o.nen === "sang" ? 0.32 : 0.08) * 232, cat: 4, buoc: 0.49 * 232 }; // nền tối: chữ tay cũng gần trắng, chồng nhiều là nhập làm một
      return { n, khe: 9, buoc: 0.717 * 133, lui: co_(d, "khoa") ? 151 : 229 };
    })),
    nhip: (_i, m) => (m.chop ? 0 : m.lop === 9 ? 2.5 : 0.5), ra: "mo", raLech: () => 0, bong: [5, 6, 3, 0.3], chop: [6.5, 8.5, 10.5],
    theoTre: { vao: (_o, m) => m.vao, ra: (g, _o, m) => raGap(g, m.chop ? "tay" : "trang") },
  },
  "weight-contrast-stack": {
    nguon: "079 «fewer trips / across / Town»",
    dung: (cau) => doc(cau.map((d, i): HangXep => {
      if (i === cau.length - 1) return { n: chu(loi(d), "lexRatDam", 180, VAO.chot, { ton: "sang", chop: true, lop: -1 }), khe: 0.055 * 180, de: 0.13 * 180 };
      return { n: tron(d, (c) => (c.loai === "thuong" ? chu(c.s, "lexManh", 110, VAO.chot) : chu(c.s, "lexDam", 122, VAO.chot)), 13), khe: 9, de: 11, lui: i === 0 ? 0 : 114 };
    })),
    nhip: (i, m) => (m.chop ? 4 : Math.min(i, 3)), /* đo lại 27/12: «Town» chớp ở khung 22, 24, 26 */ ra: bayRa(14, 330, 2.4, 95) /* 079: dòng dưới đuổi kịp dòng trên */, raLech: () => 0, bong: [0, 2, 5, 0.32], chop: [10, 12, 14],
  },
  "serif-script-speech-lockup": {
    nguon: "001 «It's / Closing / day / for my / Buyers»",
    dung: (cau, o) => {
      const dauMem = cau.findIndex((d) => co_(d, "mem"));
      return doc(cau.map((d, i): HangXep => {
        const mem = co_(d, "mem");
        const cac = d.flatMap((c) => (c.loai === "mem" ? [chu(chuTay(c.s), "allura", 222, VAO.mo, { ton: "vang", lop: 9, bong: [6, 6, 7, 0.28] })]
          : tuTrong(c.s).map((s, j) => doi(chu(s, i === 0 || c.loai === "khoa" ? "serifDam" : "serifThuong", i === 0 ? 194 : c.loai === "khoa" ? 172 : 142, i ? { ...VAO.chot, r: 0.82 } : VAO.mo), 0, i === 0 && j ? 44 : 0))));
        const n = ngang(cac, i === 0 ? 44 : 36);
        if (mem) return { n, khe: 6, de: 0.46 * 222, cat: 4, buoc: 0.24 * 222, lui: -100 }; // «Closing» vắt chéo lên chân «It's»
        const sau = dauMem >= 0 && i > dauMem;
        const lui = sau && o.luiDuoi ? o.luiDuoi : i && i === cau.length - 1 && co_(d, "khoa") && !co_(d, "thuong") ? -90 : sau ? 40 : 0;
        return { n, khe: 10, de: sau ? 28 : 12, cat: sau ? 6 : undefined, buoc: (sau && !co_(cau[i - 1], "mem") ? 0.58 : 0.5) * 172, lui, nguong: 0.8 * 172, cacLui: i && !o.luiDuoi ? [0, 30, 60, 90, 120, 150] : undefined };
      }));
    },
    nhip: (i, m) => (m.lop === 9 ? 0 : m.hang === 0 ? 1 + i * 7 : Math.max(8, 2 + i * 4)), ra: "mo", raLech: () => 0, bong: [6, 6, 7, 0.42],
  },
  "two-line-roll-up": {
    gian: { grotVua: -0.04 }, // đo gốc 26/12: work/2026-12-24-chu-melissaorta/ma-89/gian-chu.tsv
    nguon: "103 «Homes priced / On hope / Instead of data»",
    dung: (cau) => {
      const hang = cau.map((d) => ngang(d.flatMap((c) => (c.loai === "mem" ? [tachKyTu(c.s, "castoro", 187, VAO.cuon, { ton: { mau: "#FBEA18" }, lop: 5 })]
        : tuTrong(c.s).map((s) => chu(s, c.loai === "khoa" ? "grotNghieng" : "grotVua", c.loai === "khoa" ? 104 : 109, VAO.cuon, c.loai === "khoa" ? { lop: 9 } : {})))), co_(d, "khoa") ? 15 : 24));
      const rong = Math.max(...hang.map(beNgangNhom));
      return doc(hang.map((n, i): HangXep => {
        const giua = (rong - beNgangNhom(n)) / 2;
        const khacMau = i > 0 && co_(cau[i], "mem") !== co_(cau[i - 1], "mem");
        return { n, khe: khacMau ? 6 : 12, de: khacMau ? (co_(cau[i], "mem") ? 46 : 18) : undefined, cat: khacMau ? 4 : undefined, lui: giua, nguong: 0.95 * Math.max(...n.mieng.map((m) => m.co)), cacLui: [-36, -24, -12, 12, 24, 36].map((x) => giua + x) };
      }));
    },
    nhip: (_i, m, j) => ([0, 10, 23][m.hang] ?? 23 + 13 * (m.hang - 2)) + (typeof m.ton === "object" ? j : j * 3), ra: (g) => (g >= PHONG_103.length ? null : { tiLe: oBang(PHONG_103, g) }), raLech: () => 0, bong: [2, 3, 5, 0.38], cuon: true,
  },
};
/** Cụm chốt sau «two-line-roll-up» (103 «Listings / Uploaded», đo từng chữ cái từng khung 29/12). Hiện ngay; chữ giữa từ đã gần đủ cỡ, chữ càng ra rìa càng nhỏ và hở, rồi lớn dần khép lại; dòng _màu_ dừng ở 0,88 tới khung 14 mới phồng tiếp.
 *  hut = phần cỡ còn thiếu ở chữ giữa (rìa thiếu gấp 2,07) · xa = quãng cách tâm · chan = chân chữ lệch, px · lon = cỡ chung */
type Khep = Record<"hut" | "xa" | "chan" | "lon", readonly number[]>;
const KHEP_TRANG: Khep = {
  hut: [0.22, 0.19, 0.165, 0.138, 0.115, 0.096, 0.079, 0.062, 0.048, 0.036, 0.027, 0.02, 0.014, 0.01, 0.007, 0.005, 0.003, 0],
  xa: [0.885, 0.898, 0.91, 0.918, 0.925, 0.934, 0.942, 0.946, 0.95, 0.955, 0.96, 0.968, 0.975, 0.98, 0.985, 0.99, 0.993, 0.996, 1],
  chan: [-5, -4.4, -3.8, -3.3, -3, -2.5, -2, -1.7, -1.4, -1, -0.7, -0.4, 0], lon: [1],
};
const KHEP_MAU: Khep = {
  hut: [0.21, 0.178, 0.15, 0.125, 0.097, 0.076, 0.058, 0.046, 0.03, 0.018, 0.008, 0],
  xa: [0.915, 0.928, 0.943, 0.957, 0.968, 0.976, 0.98, 0.987, 0.992, 0.996, 1],
  chan: [-12, -10, -8, -6, -5, -3.5, -2, -1, 0, 1, 2, 2, 2, 2, 2, 1.7, 1.4, 1, 0.6, 0.4, 0.2, 0],
  lon: [0.88, 0.88, 0.88, 0.88, 0.88, 0.88, 0.88, 0.88, 0.88, 0.88, 0.88, 0.88, 0.88, 0.88, 0.88, 0.9, 0.925, 0.95, 0.97, 0.981, 0.989, 0.994, 1],
};
const khepLon = (s: string, vai: Mieng["vai"], co: number, mau: boolean, them: Partial<Mieng>): Nhom => {
  const n = tachKyTu(s, vai, co, VAO.cuon, them);
  const giua = beNgangNhom(n) / 2;
  const b = mau ? KHEP_MAU : KHEP_TRANG;
  // từng ký tự lớn quanh chân giữa của mình; xa = tâm ký tự cách tâm từ
  const xa = n.mieng.map((m, j) => (m.x + (n.mieng[j + 1]?.x ?? 2 * giua)) / 2 - giua);
  const ria = Math.max(1, ...xa.map(Math.abs));
  return { ...n, mieng: n.mieng.map((m, j) => ({ ...m, vao: { D: 0, r: 0.5, mo: 1, huong: "len" as const, nhoe: 0, tuDo: (k: number) => {
    const lon = oBang(b.lon, k);
    return { co: lon * (1 - oBang(b.hut, k) * (1 + 1.07 * (Math.abs(xa[j]) / ria) ** 1.6)), x: xa[j] * (lon * oBang(b.xa, k) - 1), y: oBang(b.chan, k) };
  } } })) };
};
KIEU_MO["track-in-swell-pair"] = {
  nguon: "103 «Listings / Uploaded»",
  dung: (cau) => {
    const hang = cau.map((d) => { const mau = co_(d, "mem"); return khepLon(loi(d), mau ? "castoro" : "grotVua", mau ? 190 : 149, mau, mau ? { ton: { mau: "#FBEA18" }, lop: 5 } : {}); });
    const rong = Math.max(...hang.map(beNgangNhom));
    return doc(hang.map((n, i): HangXep => ({ n, khe: i ? -50 : 6, de: i ? 78 : undefined, cat: i ? 40 : undefined, buoc: i ? 108 : undefined, lui: (rong - beNgangNhom(n)) / 2 })));
  },
  nhip: () => 0, ra: (g, hang = 0) => (g >= DAY_103.length ? null : { y: -oBang(DAY_103, g) * (hang ? 1.1 : 1), duc: oBang(MO_103, g) }), raLech: () => 0, bong: [2, 3, 5, 0.38],
};
/** Cụm nối một dòng sau «Listings / Uploaded» (103 «Not launched», đo 27/12): trắng rồi vàng nghiêng đậm, cuộn lên êm. */
KIEU_MO["roll-up-coda"] = {
  gian: { grotVua: -0.04 },
  nguon: "103 «Not launched»",
  dung: (cau) => doc(cau.map((d): HangXep => ({ n: ngang(d.flatMap((c) => tuTrong(c.s).map((s) => chu(s, c.loai === "khoa" ? "grotNghieng" : "grotVua", 124, VAO.cuon, c.loai === "khoa" ? { ton: { mau: "#FBEA18" }, lop: 5 } : {}))), 20), khe: 8 }))),
  nhip: (i) => i * 3, ra: "cat", raLech: () => 0, bong: [2, 3, 5, 0.38],
};
/** 127 cụm đáp «I don't / know»: người kia trả lời, đứng cạnh khối «how / Big?»: dòng mảnh đè sát dòng đậm, cả hai trắng, không chớp; ra sau nhưng gấp hơn để tắt cùng lúc với khối hỏi. */
KIEU_MO["thin-over-bold-reply"] = {
  gian: { popManh: -0.102, popDam7: -0.102 },
  nguon: "127 «I don't / know»",
  dung: (cau) => {
    const manh = (d: Cum[]) => chu(loi(d), "popManh", 104, vaoChop("dap"));
    const rongTren = Math.max(1, ...cau.filter((d) => !co_(d, "khoa")).map((d) => beNgangNhom(manh(d))));
    return doc(cau.map((d): HangXep => {
      if (!co_(d, "khoa")) return { n: manh(d), khe: 6, buoc: 74, lui: 21 };
      const { n, co } = noRong((x) => chu(loi(d), "popDam7", x, vaoChop("dap", "dapDam")), 1.08 * rongTren, 115, 165); // từ ngắn («hay») nở cho rộng bằng dòng mảnh như gốc
      return { n, khe: 0.05 * co, de: 0.1 * co, buoc: 0.59 * co };
    }));
  },
  nhip: (_i, m) => m.hang, ra: "bay", raLech: () => 0, bong: [3, 4, 5, 0.26],
  theoTre: { vao: (_o, m) => m.vao, ra: (g) => raChop(g, 13.75, 0.78, "trang") },
};
/** 006 cụm sau loé «is / worth / catching»: vào dồn, từ cuối chớp ba cái, ra mờ từng dòng từ trên xuống. */
KIEU_MO["heavy-lowercase-interlock-flicker"] = {
  ...KIEU_MO["heavy-lowercase-interlock-rise"],
  nguon: "006 «is / worth / catching»",
  dung: (cau) => { const n = khoiTho(cau, { co: [135, 140, 152], de: [0.13, 0.15], lech: [-50, -22], buoc: 0.6, bac: "bacNgang" }); return { ...n, mieng: n.mieng.map((m) => (m.hang === cau.length - 1 ? { ...m, chop: true } : m)) }; },
  nhip: (i) => [0, 2.5, 5][i] ?? 5 + 2.5 * (i - 2), ra: (g) => (g >= 4 ? null : { duc: oBang(TAN_006, 2 * g) }), raLech: (i) => [0, 2.5, 4][i] ?? 4 + 1.5 * (i - 2), chop: [7, 9, 11],
};
/** Ghi thêm kiểu vào bảng (các tệp trong nhom/ tự gọi khi được import). */
export const themKieu = (bang: Record<string, KieuMo>) => { for (const [ten, k] of Object.entries(bang)) KIEU_MO[ten] = k; };
export const tenKieu = () => Object.keys(KIEU_MO);
export type { Ton };
