// dong.ts: chuyển động chữ @melissaortarealtor, hàm thuần. k = số khung 30 hình/giây kể từ giờ vào của từng từ.
// Số đo: QUY-TAC-CHU.md mục 6. Quãng còn lại = D × r^k; nhoè chỉ theo trục đi.
export type Huong = "len" | "xuong" | "trai" | "phai"; // len = từ dưới lên; phai = từ trái sang phải
/** Con lắc tắt dần quanh chân giữa của từ: góc = goc·e^(-k/tat)·cos(2πk/chuKy); x lắc theo, trễ `tre` khung. */
export type Lac = { goc: number; tat: number; chuKy: number; x: number; tre: number };
/** Từng ký tự lật quanh trục đứng: góc đi từ `tu` độ về 0 trong `dai` khung; `vong` = quay đi rồi quay về (101). */
export type Lat = { tu: number; dai: number; vong?: boolean };
export type Vao = {
  D: number; r: number; /** số khung để rõ hẳn */ mo: number; huong: Huong; /** sigma nhoè theo px mỗi khung */ nhoe: number;
  /** độ lệch đo từng khung, thay cho D·r^k; hết bảng là về chỗ. Âm = đã vọt quá đích */ bang?: readonly number[];
  lac?: Lac; lat?: Lat; /** cỡ lúc vào, về 1 theo cùng nhịp r */ tu?: number;
  /** đường vào riêng khi D·r^k không tả nổi: trả phần khác mặc định (x, y px so với chỗ yên; co, xoay, duc, nhoeX, nhoeY, lat). Có hàm này thì D, r, bang bị bỏ qua */ tuDo?: (k: number) => Partial<TrangThai>;
};
/** Lối ra riêng: g = số khung từ lúc ra; x, y, nhoe, xoay cộng thêm; duc, tiLe, co nhân vào; null = tắt hẳn. `hang` = chỉ số hàng của mảnh, cho kiểu mà mỗi dòng ra một cách. */
export type RaRieng = (g: number, hang?: number, /** số riêng của mảnh, xem Mieng.ra */ rieng?: { D: number; het: number; mu: number }) => Partial<TrangThai> | null;
export type Ra = { kieu: "rieng"; k: number; ham: RaRieng } | { kieu: "hut"; k: number; /** số khung bị hút, mặc định HUT */ het?: number } | { kieu: "quet"; k: number } | { kieu: "roi"; k: number } | { kieu: "cat"; k: number } | { kieu: "mo"; k: number; dai: number } | { kieu: "bay"; k: number } | { kieu: "phong"; k: number };
type Bang2 = ReadonlyArray<readonly [number, number]>;
export type TrangThai = { /** chữ tra bảng màu: phần màu đã theo nền, 0 = còn một màu `mauGoc`, mặc định 1 (111) */ phaMau?: number; /** tan từ chân lên: độ rõ còn lại ở chân chữ và ở đỉnh chữ (027) */ tan?: readonly [chan: number, dinh: number]; /** giãn chữ cộng thêm, em; mép trái đứng yên */ gian?: number; x: number; y: number; nhoeX: number; nhoeY: number; /** vệt ngang dài chừng này px, ghép từ 16 bản chữ như màn trập máy quay (010); khác nhoeX là nhoè mềm */ hopX?: number; /** vệt dọc 8 bản rời, px (081) */ hopY?: number; duc: number; tiLe: number; /** độ, quanh chân giữa của từ */ xoay: number; /** bề ngang của ký tự đang lật, âm = thấy mặt sau */ lat: number; /** cỡ riêng của mảnh lúc vào */ co: number };

/** Bảng thưa [khung, trị số] ra bảng đủ từng khung. */
export const noiBang = (cap: ReadonlyArray<readonly [number, number]>): number[] => Array.from({ length: cap[cap.length - 1][0] + 1 }, (_, k) => {
  const j = Math.max(1, cap.findIndex(([x]) => x >= k));
  const [[x0, y0], [x1, y1]] = [cap[j - 1], cap[j]];
  return y0 + ((y1 - y0) * (k - x0)) / (x1 - x0);
});
/** Quãng còn lại của đường cubic-bezier(x1,y1,x2,y2) đi hết D px trong `dai` khung. */
export const bangBezier = (D: number, dai: number, [x1, y1, x2, y2]: readonly [number, number, number, number]): number[] => Array.from({ length: Math.ceil(dai) + 1 }, (_, k) => {
  const c = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let lo = 0; let hi = 1;
  for (let i = 0; i < 30; i++) { const g = (lo + hi) / 2; if (c(g, x1, x2) < Math.min(1, k / dai)) lo = g; else hi = g; }
  return D * (1 - c((lo + hi) / 2, y1, y2));
});

/** Bay lên khi ra, đi hết trong `dai` khung: nhích êm rồi tăng tốc, D px; `mu` càng lớn càng đậm lâu; `khep` = mỗi dòng dưới đuổi thêm mấy px để khối chồng làm một. */
export const bayRa = (dai: number, D: number, mu = 1.6, khep = 0): RaRieng => {
  const y = (g: number) => (-D * (Math.exp((3 * g) / dai) - 1)) / (Math.exp(3) - 1);
  return (g, hang = 0) => (g >= dai ? null : { y: y(g) - hang * khep * Math.max(0, g / dai - 0.35) ** 2 * 2.4, nhoeY: Math.min(24, (y(Math.max(0, g - 1)) - y(g)) * 0.4), duc: 1 - (g / dai) ** mu });
};

/** Con lắc của từ trồi lên (006), đo lại 29/12 ở đủ 60 hình/giây trên sáu từ tới hết lúc giữ, lệch trung bình 0,15 độ: vào nghiêng trái, qua giữa ở khung 7,6, vọt sang phải ở khung 14, lắc chậm dần chứ không đứng hẳn. Xoay quanh tâm CẢ KHỐI, giờ tính riêng từng từ. */
export const lacTroi = (k: number, bien: number): number => (k < 0 ? 0 : bien * Math.exp(-k / 44.6) * Math.sin((2 * Math.PI * (k - 7.6)) / 25.9));
/** Biên lắc, độ: từ thường và từ to nhất ở dòng cuối. */
export const lacTroiTu = (k: number, cuoi: boolean): number => lacTroi(k, cuoi ? 1.53 : 2.55);

const TAT_LAC: Lac = { goc: 4.2, tat: 20, chuKy: 28, x: 9, tre: 5 };
/** Nội suy trong bảng, hết bảng giữ số cuối. */
const oBang = (b: readonly number[], k: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(k))); const sau = b[Math.min(b.length - 1, i + 1)]; return b[i] + (sau - b[i]) * Math.min(1, Math.max(0, k - i)); };
const CUON_Y = [52, 42.4, 35.3, 29.9, 25.4, 21.5, 18.1, 15.2, 12.9, 10.8, 8.9, 7.2, 5.8, 4.6, 3.6, 2.65, 1.9, 1.3, 0.85, 0.42, 0.2, 0];
const CUON_RO = [0.16, 0.36, 0.46, 0.55, 0.62, 0.67, 0.72, 0.77, 0.81, 0.84, 0.87, 0.89, 0.91, 0.93, 0.94, 0.955, 0.965, 0.975, 0.98, 0.99, 1];
/** 006 đo từng khung 60 hình/giây 29/12: sáu từ đi chung một đường, còn trườn tới khung 29; ba bảng chung một nhịp, mỗi ô nửa khung. */
const TROI_Y = [192, 164.5, 139, 116, 97, 81, 68, 57.7, 48.8, 41.2, 34.7, 29.3, 24.5, 20.6, 17.2, 14.3, 11.8, 9.8, 7.8, 6.2, 4.8, 3.8, 2.9, 2.2, 1.6, 1.1, 0.7, 0.4, 0.15, 0];
const TROI_RO = [0.14, 0.31, 0.46, 0.59, 0.72, 0.84, 0.96, 1];
const TROI_NHOE = [14, 18, 17, 15, 13, 11, 9.4, 7.6, 5.8, 4.4, 3.3, 2.4, 1.7, 1.1, 0.6, 0.3, 0];
/** 050 và 058, đo từng khung 60 hình/giây 29/12: 17 từ ở hai clip đi chung một đường, lệch trung bình 0,25 px. o = từ này vào sau từ đầu bao lâu (khung 30 hình/giây): vào càng muộn đi càng gấp; lúc ra từ đầu đi trước, từ cuối đi sau mà gấp hơn, cả khối tắt cùng lúc.
 *  u = phần quãng thời gian đã đi (0-1). Nền đen thật và chữ đảo màu rõ chậm hơn chữ trắng. */
const GACH_Y: Bang2 = [[-0.05, 262], [0, 204], [0.02, 182], [0.04, 163.4], [0.06, 145.7], [0.08, 132.2], [0.11, 113.8], [0.14, 99], [0.18, 82.7], [0.22, 69.4], [0.27, 56.1], [0.33, 43.5], [0.4, 32.2], [0.48, 22.4], [0.57, 14.5], [0.67, 8.4], [0.8, 3.1], [1, 0]];
const GACH_RA_Y: Bang2 = [[0, 0], [0.08, 1.1], [0.16, 3], [0.24, 6.2], [0.32, 11], [0.4, 17.8], [0.48, 27.3], [0.56, 40.2], [0.64, 57.4], [0.72, 80.3], [0.8, 111.3], [0.88, 155.9], [0.96, 199.8], [1, 224]];
type ChatGach = "trang" | "den" | "dao";
const GACH_RO: Record<ChatGach, Bang2> = {
  trang: [[-0.02, 0.08], [0.02, 0.27], [0.07, 0.47], [0.11, 0.59], [0.15, 0.67], [0.19, 0.73], [0.23, 0.78], [0.27, 0.81], [0.31, 0.84], [0.4, 0.89], [0.47, 0.925], [0.55, 0.95], [0.65, 0.975], [0.8, 0.99], [1, 1]],
  den: [[-0.02, 0.09], [0.02, 0.27], [0.06, 0.4], [0.11, 0.5], [0.15, 0.57], [0.19, 0.63], [0.24, 0.68], [0.28, 0.72], [0.37, 0.79], [0.45, 0.85], [0.54, 0.89], [0.63, 0.93], [0.71, 0.96], [0.8, 0.99], [0.9, 1]],
  dao: [[-0.02, 0.2], [0.04, 0.43], [0.09, 0.57], [0.15, 0.65], [0.2, 0.72], [0.26, 0.76], [0.31, 0.8], [0.37, 0.83], [0.42, 0.86], [0.53, 0.9], [0.64, 0.93], [0.75, 0.96], [0.86, 0.98], [1, 1]],
};
const GACH_TAT: Record<ChatGach, Bang2> = {
  trang: [[0.3, 1], [0.36, 0.98], [0.48, 0.96], [0.54, 0.94], [0.6, 0.9], [0.66, 0.86], [0.72, 0.81], [0.78, 0.73], [0.84, 0.6], [0.9, 0.43], [0.96, 0.16], [1, 0]],
  den: [[0.2, 1], [0.3, 0.98], [0.36, 0.96], [0.42, 0.93], [0.49, 0.89], [0.55, 0.85], [0.61, 0.81], [0.68, 0.76], [0.74, 0.67], [0.8, 0.57], [0.86, 0.41], [0.94, 0.17], [1, 0]],
  dao: [[0.1, 1], [0.17, 0.99], [0.25, 0.97], [0.33, 0.95], [0.4, 0.93], [0.48, 0.91], [0.55, 0.88], [0.63, 0.83], [0.71, 0.76], [0.78, 0.65], [0.88, 0.45], [1, 0]],
};
const theoU = (b: Bang2, u: number) => { const i = b.findIndex(([x]) => x >= u); if (i < 0) return b[b.length - 1][1]; if (i === 0) return b[0][1]; const [[a, p], [c, q]] = [b[i - 1], b[i]]; return p + ((q - p) * (u - a)) / (c - a); };
const daiVao = (o: number) => Math.max(11, 25.2 - 0.46 * o);
/** 072 đo từng khung 60 hình/giây 30/12: bảy từ đi đúng đường GACH_Y, quãng ngắn hơn, lệch trung bình dưới 0,7 px; từ vào sau hãm nhanh hơn. Chữ đen đậm dần chậm, từ đầu dòng đậm trước, từ sau chậm hơn hẳn. */
const KEP_RO: ReadonlyArray<Bang2> = [
  [[-0.02, 0.18], [0.02, 0.34], [0.05, 0.45], [0.09, 0.57], [0.12, 0.63], [0.16, 0.69], [0.21, 0.76], [0.26, 0.81], [0.3, 0.85], [0.36, 0.89], [0.45, 0.93], [0.56, 0.96], [0.66, 0.98], [0.8, 1]],
  [[0.02, 0], [0.065, 0.12], [0.09, 0.26], [0.11, 0.42], [0.135, 0.68], [0.16, 0.92], [0.2, 0.98], [0.25, 1]],
  [[0.055, 0], [0.08, 0.17], [0.105, 0.34], [0.13, 0.51], [0.155, 0.63], [0.18, 0.7], [0.23, 0.75], [0.32, 0.79], [0.42, 0.88], [0.52, 0.94], [0.61, 0.97], [0.75, 1]],
  [[0.055, 0], [0.09, 0.11], [0.12, 0.21], [0.145, 0.33], [0.18, 0.44], [0.26, 0.52], [0.31, 0.56], [0.36, 0.64], [0.41, 0.74], [0.46, 0.78], [0.56, 0.86], [0.66, 0.93], [0.76, 0.97], [0.86, 1]],
  [[-0.02, 0.28], [0.03, 0.54], [0.09, 0.7], [0.14, 0.78], [0.2, 0.84], [0.26, 0.885], [0.32, 0.92], [0.41, 0.945], [0.52, 0.965], [0.65, 0.985], [0.8, 1]], // chữ trắng dòng cuối: rõ sớm hơn dòng đầu
];
/** o = từ này vào sau từ đầu bao lâu (khung 30 hình/giây); den = từ đen thứ mấy trong dòng của nó, từ 1; 0 = chữ trắng. */
export const vaoKep = (o: number, den = 0): Vao => {
  const dai = Math.max(11, 22.2 - 0.47 * Math.max(0, o)); const bien = [0.805, 0.91, 0.975, 1][Math.min(3, den)];
  const ro = KEP_RO[den ? Math.min(3, den) : o > 6 ? 4 : 0];
  const y = (k: number) => bien * theoU(GACH_Y, (k - 0.4) / dai);
  return { D: 164, r: 0.83, mo: 12, huong: "len", nhoe: 0, tuDo: (k: number) => ({ y: y(k), duc: theoU(ro, (k - 0.4) / dai), nhoeY: Math.min(18, Math.max(0, y(k - 0.25) - y(k + 0.25)) * 0.58) }) };
};
const NHOE_GACH = 0.56; // sigma theo px đi được mỗi khung 60 hình/giây, đo 0,53-0,6
/** `bien` = phần quãng trượt so với 204 px: đo 17 từ, từ mở 0,97, đa số 0,93, từ khoá giữa dòng và từ nhỏ trước nó 0,8. */
export const vaoGach = (o: number, chat: ChatGach, bien = o <= 0 ? 0.97 : 0.93): Vao => {
  const dai = daiVao(o); const y = (k: number) => bien * theoU(GACH_Y, (k - 0.5) / dai);
  return { D: 204, r: 0.83, mo: 12, huong: "len", nhoe: 0, tuDo: (k: number) => ({ y: y(k), duc: theoU(GACH_RO[chat], (k - 0.5) / dai), nhoeY: Math.min(14, Math.max(0, y(k - 0.125) - y(k + 0.125)) * 2 * NHOE_GACH) }) };
};
/** Trễ lúc ra của từ vào sau `o` khung. */
export const treGach = (o: number) => Math.min(14, 0.48 * o);
export const raGach = (g: number, o: number, chat: ChatGach): Partial<TrangThai> | null => {
  const dai = 25.4 - 0.93 * treGach(o); const u = g / dai;
  return u >= 1 ? null : { y: -theoU(GACH_RA_Y, u), duc: theoU(GACH_TAT[chat], u), nhoeY: Math.max(0, theoU(GACH_RA_Y, u + 0.125 / dai) - theoU(GACH_RA_Y, u - 0.125 / dai)) * 2 * NHOE_GACH };
};
/** 127 «how / Big?» rồi «I don't / know», đo từng khung 60 hình/giây 29/12. Quãng còn lại, px, mỗi ô một khung kể từ lúc ló: chữ trắng mở câu trườn dài, chữ đảo màu lao từ xa hơn, dòng đáp phanh gọn hơn. */
const CHOP_Y = {
  mo: [160, 132, 108, 87, 70, 55, 42.2, 32, 24.4, 18.2, 12.9, 9.5, 7.2, 5.7, 4.6, 4.1, 3.5, 3.1, 2.6, 2, 1.5, 0.8, 0.5, 0.3, 0],
  dao: [245, 197, 155, 121, 98.6, 78.6, 63.5, 52, 42, 34, 28, 23.5, 20, 16.3, 13.8, 11.8, 10, 8, 6, 4.4, 3, 2, 0.8, 0.2, 0],
  dap: [134, 104, 80.2, 61.9, 46.2, 35, 26.3, 19.5, 13.8, 9.8, 6.5, 4.2, 2.5, 1.4, 0.5, 0.1, 0],
} as const;
const CHOP_RO = {
  mo: [0.25, 0.4, 0.52, 0.62, 0.72, 0.81, 0.89, 0.89, 0.89, 0.9, 0.91, 0.92, 0.94, 0.95, 0.96, 0.96, 0.97, 0.98, 1],
  dao: [0.1, 0.24, 0.36, 0.45, 0.49, 0.56, 0.62, 0.65, 0.68, 0.71, 0.74, 0.76, 0.78, 0.8, 0.82, 0.84, 0.85, 0.86, 0.87, 0.89, 0.9, 0.91, 0.92, 0.93, 0.94, 0.95, 0.96, 0.97, 0.98, 1],
  dap: [0.12, 0.27, 0.4, 0.48, 0.57, 0.62, 0.68, 0.72, 0.78, 0.84, 0.9, 0.94, 0.98, 1],
  dapDam: [0.2, 0.4, 0.55, 0.65, 0.73, 0.78, 0.83, 0.88, 0.92, 0.94, 0.96, 0.98, 1],
} as const;
/** Lối ra chung của cả khối: nhích rất êm rồi vút lên, u = phần quãng thời gian ra. Chữ đảo màu rõ lâu hơn chữ trắng. */
const CHOP_RA_Y: Bang2 = [[0, 0], [0.08, 0.9], [0.16, 3.4], [0.25, 7.7], [0.33, 13.8], [0.41, 22.8], [0.5, 35.4], [0.58, 53.7], [0.66, 78.9], [0.74, 116], [0.82, 167], [0.87, 200], [0.91, 240], [0.95, 288], [0.99, 351], [1, 366]];
const CHOP_TAT: Record<"trang" | "dao", Bang2> = {
  trang: [[0, 1], [0.35, 0.99], [0.45, 0.94], [0.54, 0.89], [0.62, 0.82], [0.7, 0.7], [0.78, 0.54], [0.83, 0.4], [0.9, 0.19], [0.95, 0.09], [1, 0]],
  dao: [[0, 1], [0.35, 0.99], [0.45, 0.91], [0.54, 0.87], [0.62, 0.82], [0.7, 0.74], [0.78, 0.66], [0.83, 0.59], [0.87, 0.5], [0.91, 0.38], [0.95, 0.23], [0.99, 0.07], [1, 0]],
};
const NHOE_CHOP = 0.27; // sigma theo px đi được mỗi khung 60 hình/giây
export const vaoChop = (loai: keyof typeof CHOP_Y, ro: keyof typeof CHOP_RO = loai): Vao => {
  const y = (k: number) => oBang(CHOP_Y[loai], 2 * k);
  return { D: CHOP_Y[loai][0], r: 0.6, mo: 8, huong: "len", nhoe: 0, tuDo: (k: number) => ({ y: y(k), duc: oBang(CHOP_RO[ro], 2 * k), nhoeY: Math.max(0, y(Math.max(0, k - 0.25)) - y(k + 0.25)) * NHOE_CHOP }) };
};
/** dai = khung 30 hình/giây từ lúc nhích tới lúc mất; bien = phần quãng của khối này. */
export const raChop = (g: number, dai: number, bien: number, mau: "trang" | "dao"): Partial<TrangThai> | null => {
  const u = g / dai; const y = (v: number) => bien * theoU(CHOP_RA_Y, Math.min(1, Math.max(0, v)));
  return u >= 1 ? null : { y: -y(u), duc: theoU(CHOP_TAT[mau], Math.max(0, u)), nhoeY: Math.max(0, y(u + 0.25 / dai) - y(u - 0.25 / dai)) * NHOE_CHOP };
};

/** 036 đo từng khung 60 hình/giây 29/12: chữ tay trồi lên, hai dòng trắng rơi xuống gặp nó; cả ba về chỗ trong 26 đến 32 khung, không vọt. */
const GAP_Y = {
  tay: [285, 241.7, 204.7, 174.7, 150.4, 130.2, 113.4, 98.9, 86.3, 75.5, 65.9, 57.7, 50.2, 43.5, 37.8, 32.6, 28.1, 24.2, 20.6, 17.2, 14.4, 11.9, 9.7, 7.9, 6.2, 4.8, 3.6, 2.6, 1.7, 1.2, 0.6, 0.4, 0.2, 0],
  manh: [-147.2, -126.1, -106.5, -89.8, -75.4, -64.7, -55.1, -46.7, -39.7, -33.7, -28.5, -23.9, -20.1, -16.5, -13.5, -11, -8.6, -6.7, -5.3, -3.9, -2.8, -1.9, -1.2, -0.8, -0.3, -0.1, 0],
  dam: [-148.7, -120.6, -100.8, -84.1, -70.7, -59.3, -50.7, -42.4, -35.7, -29.5, -24.7, -20.3, -16.9, -13.4, -10.6, -8.2, -6.4, -4.6, -3.5, -2.4, -1.6, -0.9, -0.7, -0.4, -0.2, -0.1, 0],
} as const;
const GAP_RO = {
  tay: [0.16, 0.3, 0.43, 0.5, 0.56, 0.61, 0.66, 0.69, 0.71, 0.74, 0.78, 0.79, 0.82, 0.84, 0.86, 0.88, 0.89, 0.91, 0.92, 0.93, 0.94, 0.95, 0.96, 0.97, 0.98, 0.99, 1],
  manh: [0.14, 0.25, 0.3, 0.37, 0.39, 0.44, 0.49, 0.55, 0.58, 0.65, 0.73, 0.79, 0.81, 0.82, 0.83, 0.84, 0.85, 0.87, 0.9, 0.93, 0.95, 0.97, 0.98, 1],
  dam: [0.1, 0.18, 0.26, 0.32, 0.39, 0.45, 0.5, 0.56, 0.61, 0.66, 0.69, 0.73, 0.77, 0.8, 0.84, 0.88, 0.92, 0.94, 0.96, 0.97, 0.98, 1],
} as const;
const GAP_TAT = { trang: [1, 0.92, 0.74, 0.54, 0.36, 0.17, 0], tay: [1, 0.84, 0.59, 0.42, 0.27, 0.12, 0] } as const;
export const vaoGap = (loai: keyof typeof GAP_Y): Vao => {
  const y = (k: number) => oBang(GAP_Y[loai], 2 * k);
  return { D: Math.abs(GAP_Y[loai][0]), r: 0.75, mo: 10, huong: loai === "tay" ? "len" : "xuong", nhoe: 0, tuDo: (k: number) => ({ y: y(k), duc: oBang(GAP_RO[loai], 2 * k), nhoeY: Math.abs(y(Math.max(0, k - 0.25)) - y(k + 0.25)) * (loai === "tay" ? 0.37 : 0.25) }) };
};
/** 130 đo từng khung 60 hình/giây 29/12: ba từ trồi từ sau đầu, về chỗ trong 26 đến 29 khung, KHÔNG vọt; lúc bay chữ còn trong, hãm gần hết mới đặc. */
const KHOI_Y = {
  mot: [246, 197.8, 158.2, 132, 110.1, 92.7, 78.2, 66.4, 56.1, 47.5, 40.1, 33.8, 28.3, 23.5, 19.4, 16, 12.8, 10.2, 8, 6.2, 4.6, 3.3, 2.3, 1.5, 0.9, 0.5, 0.3, 0.1, 0],
  hai: [236, 190, 157.6, 134.1, 111.7, 92.1, 76.9, 63.7, 53.2, 44.4, 37.1, 30.8, 25.6, 21, 17.1, 13.8, 11, 8.6, 6.7, 5, 3.5, 2.4, 1.3, 0.8, 0.6, 0.3, 0],
  ba: [240, 191, 153, 123, 98.5, 79.2, 64, 52, 42.8, 35.4, 28.9, 23.6, 19.1, 15, 11.6, 8.9, 6.6, 4.7, 3.1, 2, 1.1, 0.5, 0.1, 0],
} as const;
const KHOI_RO = {
  mot: [0.1, 0.31, 0.37, 0.47, 0.53, 0.59, 0.64, 0.68, 0.71, 0.74, 0.77, 0.79, 0.81, 0.83, 0.85, 0.87, 0.89, 0.9, 0.92, 0.93, 0.94, 0.95, 0.96, 0.97, 0.98, 0.99, 1],
  hai: [0.1, 0.26, 0.5, 0.7, 0.8, 0.86, 0.89, 0.89, 0.9, 0.91, 0.93, 0.94, 0.95, 0.96, 0.97, 0.98, 1],
  ba: [0.1, 0.3, 0.39, 0.46, 0.52, 0.63, 0.67, 0.74, 0.77, 0.81, 0.83, 0.84, 0.86, 0.88, 0.89, 0.91, 0.94, 0.96, 0.97, 0.98, 0.99, 1],
} as const;
export const vaoKhoi = (loai: keyof typeof KHOI_Y): Vao => {
  const y = (k: number) => oBang(KHOI_Y[loai], 2 * k);
  return { D: KHOI_Y[loai][0], r: 0.7, mo: 8, huong: "len", nhoe: 0, tuDo: (k: number) => ({ y: y(k), duc: oBang(KHOI_RO[loai], 2 * k), nhoeY: Math.max(0, y(Math.max(0, k - 0.25)) - y(k + 0.25)) * 0.72 }) };
};

/** 088 đo từng khung 29/12 (gốc 30 hình/giây, nửa khung là nội suy): cả câu đi chung một lò xo tắt dần quanh chỗ yên, nửa chu kỳ 7,1 khung, mỗi nhịp còn 0,35. Đường đi chéo: lên 1 px thì sang phải 0,129 px. */
const NHUN_Y = [166.5, 101, 56.9, 31, 13.2, 1.3, -6.3, -11.7, -15.7, -18.4, -20.1, -20.4, -19.6, -17.8, -15.4, -12.7, -9.7, -6.5, -3.4, -0.8, 1.6, 3.6, 5.3, 6.4, 7, 7.2, 7, 6.5, 5.8, 4.9, 3.8, 2.7, 1.6, 0.5, -0.4, -1.1, -1.7, -2.1, -2.4, -2.5, -2.4, -2.3, -2.1, -1.8, -1.4, -1, -0.6, -0.2, 0.1, 0.4, 0.6, 0.7, 0.8, 0.8, 0.8, 0.6, 0.5, 0.4, 0.2, 0.2, 0.1, 0] as const;
const NHUN_NHOE = [33, 20, 11, 6, 2.3, 0.8, 0] as const;
const NHUN_RO = [0.47, 0.72, 0.9, 0.95, 1] as const;
export const vaoNhun: Vao = {
  D: NHUN_Y[0], r: 0.35, mo: 2, huong: "len", nhoe: 0,
  tuDo: (k: number) => { const y = oBang(NHUN_Y, 2 * k); return { x: -0.129 * y, y, nhoeY: oBang(NHUN_NHOE, 2 * k), duc: oBang(NHUN_RO, 2 * k) }; },
};

/** 036: mờ tại chỗ trong 6 khung 60 hình/giây, chữ tay nhạt trước. */
export const raGap = (g: number, mau: keyof typeof GAP_TAT): Partial<TrangThai> | null => (g >= 3 ? null : { duc: oBang(GAP_TAT[mau], 2 * Math.max(0, g)) });

/** 010 đo từng khung 60 hình/giây 29/12, hai lần khối sau đầu và ba cụm trước ngực: cả khối đi chung một đường, từ trái vào, hãm dần tới khung 34. QUET_NHANH: dòng nói sau trong cụm trước ngực, hãm gắt hơn. */
const QUET_Y = [595, 437.5, 341, 275, 227, 190, 161, 137, 117.5, 101.4, 87.7, 76.1, 66.2, 57.8, 50.5, 44.2, 38.7, 34.1, 29.8, 26, 22.8, 19.9, 17.3, 15, 12.9, 11.2, 9.6, 8.2, 6.7, 5.4, 4.1, 3, 1.9, 0.9, 0] as const;
const QUET_NHANH = [520, 419, 355, 306, 258, 205, 161.6, 134.6, 111, 92.5, 77.4, 63.9, 52.8, 43.4, 35, 27.6, 21.4, 16, 11.3, 7.3, 3.7, 0] as const;
/** Lối ra sang phải: khung sau nhanh gấp 1,67 khung trước; cụm trước ngực 1,55. */
const QUET_RA = [0.6, 1.5, 2.7, 4.5, 7.3, 12.1, 20.1, 33, 54.1, 90.3, 152.4, 254.7, 426, 711] as const;
const QUET_RA_NGUC = [0.6, 1.3, 2.4, 4.2, 6.9, 11.5, 18.8, 31.3, 53.5, 83, 129, 202, 302, 437] as const;
/** Vệt dài 1,75 lần quãng đi mỗi khung 60 hình/giây, đo ở cả vào lẫn ra. */
const VET_QUET = 1.75;
const vaoQuet = (b: readonly number[]): Vao => ({
  D: b[0], r: 0.75, mo: 1, huong: "phai", nhoe: 0,
  tuDo: (k: number) => { const f = 2 * k; const v = f < 0.5 ? 1.3 * (b[0] - b[1]) : (oBang(b, Math.max(0, f - 1)) - oBang(b, f + 1)) / (Math.min(f, 1) + 1); return { x: -oBang(b, f), hopX: VET_QUET * v }; },
});
/** Khung cuối chỉ còn nửa số bản chữ nên rõ một nửa. */
export const raQuet = (nguc = false): RaRieng => {
  const b = nguc ? QUET_RA_NGUC : QUET_RA; const het = b.length;
  return (g) => { const f = 2 * g; if (f >= het - 1e-6) return null; const sau = f + 1 < het ? oBang(b, f + 1) : oBang(b, f) * 1.6; return { x: oBang(b, f), hopX: (VET_QUET * (sau - oBang(b, Math.max(0, f - 1)))) / 2, duc: f > het - 1.5 ? 0.5 : 1 }; };
};

/** 073 đo từng khung 60 hình/giây 29/12. Cụm trước: cả khối trượt từ trái vào, lao nhanh 25 khung đầu rồi trườn tới khung 83; vệt ngang bằng 2,6 lần quãng đi mỗi khung. Chữ trắng rõ nhanh, chữ đen đậm dần mãi tới khung 82. */
const LUOT_X = noiBang([[0, 317], [1, 303], [2, 289.5], [3, 273.7], [4, 258.2], [5, 242.4], [6, 227.5], [7, 214.5], [8, 202.2], [9, 190.6], [10, 179.5], [11, 169.2], [12, 159.8], [13, 150.7], [14, 142.2], [15, 134.4], [16, 127], [17, 120], [18, 113.4], [19, 107], [20, 101], [21, 95.4], [22, 90], [24, 80.4], [26, 71.8], [28, 64.2], [31, 54.2], [34, 45.4], [38, 35.5], [42, 27.6], [48, 18], [54, 11.3], [61, 5.7], [68, 2.5], [75, 0.9], [83, 0]]);
/** Cụm sau: cả khối trồi từ dưới, hãm rất dài, tới khung 44 mới yên. */
const LEN_Y = noiBang([[0, 176], [1, 163], [2, 150], [3, 134], [4, 118], [5, 106], [6, 96], [7, 86.8], [8, 78.3], [9, 70.4], [10, 63.5], [11, 57.6], [12, 52.7], [13, 48.6], [14, 45], [15, 41.8], [16, 39], [17, 36.5], [19, 32.2], [21, 28.8], [23, 25.6], [25, 22.5], [27, 19.4], [30, 14.6], [33, 10.4], [37, 5.6], [41, 1.7], [44, 0]]);
const MO_073 = {
  truoc: {
    trang: noiBang([[0, 0.05], [1, 0.15], [3, 0.41], [5, 0.57], [7, 0.66], [9, 0.71], [13, 0.78], [15, 0.88], [18, 0.93], [24, 0.96], [40, 0.97], [60, 1]]),
    den: noiBang([[0, 0.04], [1, 0.12], [3, 0.16], [5, 0.31], [7, 0.4], [9, 0.46], [13, 0.52], [17, 0.62], [21, 0.68], [27, 0.73], [35, 0.79], [45, 0.84], [55, 0.89], [67, 0.95], [82, 1]]),
    dao: noiBang([[0, 0.05], [1, 0.09], [3, 0.29], [5, 0.42], [7, 0.51], [9, 0.58], [13, 0.65], [17, 0.71], [21, 0.75], [27, 0.81], [33, 0.85], [47, 0.88], [57, 0.93], [67, 0.98], [82, 1]]),
  },
  sau: {
    trang: noiBang([[0, 0.05], [1, 0.15], [3, 0.41], [5, 0.57], [7, 0.66], [9, 0.71], [13, 0.78], [15, 0.88], [18, 0.93], [28, 1]]),
    den: noiBang([[0, 0.05], [1, 0.1], [2, 0.16], [3, 0.23], [5, 0.33], [7, 0.44], [9, 0.53], [11, 0.61], [13, 0.66], [16, 0.72], [19, 0.77], [23, 0.82], [27, 0.87], [33, 0.92], [37, 0.95], [44, 1]]),
    dao: noiBang([[0, 0.03], [2, 0.1], [4, 0.2], [7, 0.34], [9, 0.41], [12, 0.48], [16, 0.55], [21, 0.62], [25, 0.69], [30, 0.73], [37, 0.79], [44, 0.82], [64, 1]]),
  },
};
export type Mau073 = keyof typeof MO_073.truoc;
/** `he` = cỡ chữ chia cỡ từ to: ở gốc mỗi từ trượt một quãng theo cỡ của nó, từ nhỏ («una», «propiedades») đi ngắn hơn nên lướt so với từ to. */
export const vaoLuot = (mau: Mau073, he = 1): Vao => ({
  D: he * LUOT_X[0], r: 0.8, mo: 8, huong: "phai", nhoe: 0,
  tuDo: (k: number) => { const f = 2 * k; return { x: -he * oBang(LUOT_X, f), hopX: he * 2.6 * (oBang(LUOT_X, Math.max(0, f - 0.5)) - oBang(LUOT_X, f + 0.5)) * (f < 0.5 ? 2 : 1), duc: oBang(MO_073.truoc[mau], f) }; },
});
export const vaoSauLoe = (mau: Mau073): Vao => ({
  D: LEN_Y[0], r: 0.8, mo: 8, huong: "len", nhoe: 0,
  tuDo: (k: number) => { const f = 2 * k; return { y: oBang(LEN_Y, f), nhoeY: 0.72 * (oBang(LEN_Y, Math.max(0, f - 0.5)) - oBang(LEN_Y, f + 0.5)), duc: oBang(MO_073.sau[mau], f) }; },
});
/** Cụm sau tan tại chỗ trong năm khung, chữ trắng tan sau cùng. */
const TAN_073: Record<Mau073, readonly number[]> = { trang: [0.86, 0.68, 0.5, 0.25, 0], den: [0.54, 0.35, 0.2, 0.05, 0], dao: [0.66, 0.43, 0.24, 0.05, 0] };
export const raTan073 = (g: number, mau: Mau073): Partial<TrangThai> | null => (2 * g >= 4 - 1e-6 ? null : { duc: oBang(TAN_073[mau], 2 * Math.max(0, g)) });

export const VAO = {
  mo: { D: 230, r: 0.88, mo: 10, huong: "len", nhoe: 0.4 }, // từ mở, êm (001)
  thuong: { D: 185, r: 0.8, mo: 6, huong: "len", nhoe: 0.25 },
  chot: { D: 200, r: 0.8, mo: 4, huong: "len", nhoe: 0.3 }, // 001, 079
  gat: { D: 180, r: 0.68, mo: 8, huong: "len", nhoe: 0.22 }, // 127
  troiKhoi: { D: 192, r: 0.7, mo: 4, huong: "len", nhoe: 0, tuDo: (k: number) => ({ y: oBang(TROI_Y, 2 * k), duc: oBang(TROI_RO, 2 * k), nhoeY: oBang(TROI_NHOE, 2 * k) }) }, // 006
  sauDau: { D: 150, r: 0.73, mo: 3, huong: "len", nhoe: 0.28 }, // 006
  gach: { D: 198, r: 0.83, mo: 10, huong: "len", nhoe: 0.42 }, // 050
  cuon: { D: 52, r: 0.84, mo: 13, huong: "len", nhoe: 0, tuDo: (k: number) => ({ y: oBang(CUON_Y, k), duc: oBang(CUON_RO, k) }) }, // 103, đo từng khung 29/12: mọi từ, mọi ký tự đi chung một đường; rõ một nửa sau 3 khung, rõ hẳn sau 20
  quet: vaoQuet(QUET_Y), quetNhanh: vaoQuet(QUET_NHANH), // 010, phanh êm
  quetLac: { D: 150, r: 0.75, mo: 2, huong: "phai", nhoe: 0.3, bang: noiBang([[0, 150], [1, 71], [2, 19], [3, -14], [4, -40], [5, -59], [6, -74], [8, -92], [10, -99], [13, -94], [16, -76], [19, -51], [22, -23], [25, 2], [28, 22], [31, 35], [37, 42], [43, 31], [49, 15], [55, 4], [62, 0]]) }, // 008
  roiTo: { D: 305, r: 0.5, mo: 4, huong: "xuong", nhoe: 0.12, lac: TAT_LAC, bang: [305, 72, -44, -92, -120, -126, -118, -104, -86, -67, -48, -31, -15, -3, 8, 15, 19, 21, 22, 20, 14, 7, 1, -3, -5, 0] }, // 094 từ to
  roiNho: { D: 108, r: 0.5, mo: 4, huong: "xuong", nhoe: 0.12, lac: { ...TAT_LAC, goc: 5 }, bang: [108, 17, -35, -65, -81, -88, -90, -87, -81, -72, -62, -41, -22, -8, 1, 4, 4, 1, -2, -4, 0] }, // 094 từ nhỏ
  sapNho: { D: 45, r: 0.35, mo: 2, huong: "xuong", nhoe: 0.3, bang: [45, 5, 0] }, // 081 dòng nhỏ
  sapTo: { D: 48, r: 0.32, mo: 1, huong: "phai", nhoe: 0.35 }, // 081 từ chốt
  tuong: { D: 217, r: 0.8, mo: 9, huong: "len", nhoe: 0.17, bang: bangBezier(217, 17.1, [0.15, 0.72, 0.26, 0.985]) }, // 035
  san: { D: 45, r: 0.72, mo: 8, huong: "phai", nhoe: 0.3 }, // 066 từng ký tự
  hien: { D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0 }, // hiện cứng, nháy bằng `chop`
  latMai: { D: 0, r: 0.5, mo: 8, huong: "len", nhoe: 0, lat: { tu: 133, dai: 18.3, vong: true } }, // 101 dòng nhỏ
  moCham: { D: 0, r: 0.5, mo: 11, huong: "len", nhoe: 0 }, // 101 khối số
} as const satisfies Record<string, Vao>;

const kep01 = (v: number) => Math.min(1, Math.max(0, v));
export const quangVao = (v: Vao, k: number) => {
  if (!v.bang) return v.D * Math.pow(v.r, k);
  const i = Math.floor(k);
  const [a, b] = [v.bang[i] ?? 0, v.bang[i + 1] ?? 0];
  return a + (b - a) * (k - i);
};
const goc = (l: Lac, k: number) => l.goc * Math.exp(-k / l.tat) * Math.cos((2 * Math.PI * k) / l.chuKy);
const beLat = (l: Lat, k: number) => {
  const u = Math.min(1, k / l.dai);
  return Math.cos(((l.vong ? (l.tu * (1 - Math.cos(2 * Math.PI * u))) / 2 : (l.tu * (1 + Math.cos(Math.PI * u))) / 2) * Math.PI) / 180);
};
/** Quãng dời khi ra, đo từng khung. */
const RA_QUET = [0, 9, 33, 70, 150, 400]; // 010
const RA_ROI = [0, 9, 22, 42, 65, 111]; // 124
const theoBang = (b: readonly number[], g: number) => { const i = Math.floor(g); return b[i] + ((b[i + 1] ?? b[i]) - b[i]) * (g - i); };
export const HUT = 2; // số khung bị hút về đỉnh đầu (006)
export type BangHut = ReadonlyArray<ReadonlyArray<[number, number]>>;
/** Mỗi nửa khung một nấc: [tỉ lệ, độ rõ] của từng bản chồng, đo ở khung 51-54. Bản đầu còn nguyên cỡ và mờ, ba nấc sau là vệt nhoè kéo thẳng về đỉnh đầu, ngắn dần. */
const vet = (n: number, tu: number, den: number, ro: number): Array<[number, number]> => Array.from({ length: n }, (_, j) => [tu + ((den - tu) * j) / (n - 1), ro]);
const NAC_HUT: BangHut = [[[1, 0.7], ...vet(20, 0.97, 0.2, 0.045)], vet(48, 0.95, 0.08, 0.048), vet(32, 0.57, 0.05, 0.055), vet(16, 0.24, 0.03, 0.07)];
export const banHut = (g: number, bang: BangHut = NAC_HUT) => bang[Math.min(bang.length - 1, Math.max(0, Math.floor(2 * g + 1e-6)))];
/** Tia tụ: các bản sao dày dần về phía tâm hút, nên đầu xa mờ mảnh, sát tâm thì đậm. */
const tia = (n: number, tu: number, den: number, d: number): [number, number][] => Array.from({ length: n }, (_, j) => [den + (tu - den) * (1 - j / (n - 1)) ** 1.35, d]);
/** 073 đo từng khung 29/12: năm khung 60 hình/giây, khung đầu bản chính còn 0,6 kèm vệt kéo, rồi chỉ còn tia dài, ngắn dần tới sát đỉnh đầu. */
export const HUT_073: BangHut = [[[1, 0.5], [0.985, 0.2], [0.97, 0.15], ...vet(16, 0.95, 0.5, 0.025)], tia(64, 0.95, 0.03, 0.034), tia(56, 0.7, 0.02, 0.034), tia(38, 0.42, 0.02, 0.034), tia(22, 0.22, 0.02, 0.026)];

/** Bay lên khi ra (127): bắt đầu gần như đứng yên, mỗi khung nhanh hơn 1,2 lần, tới -262 px ở 700 ms. */
const quangBay = (g: number) => 5.65 * (Math.pow(1.73, g / 3) - 1);
const HET_BAY = 22.8; // khung
/** Phóng cả khối rồi thay cụm (103): đo từng khung. */
const PHONG = [1, 1.006, 1.011, 1.022, 1.035, 1.05, 1.075, 1.1];

/** Chớp tắt tính theo khung THẬT của video: mỗi lần tắt dài 1 khung 30 hình/giây, giữa hai lần luôn có khung sáng. */
export const dangTat = (k: number, chop: readonly number[], fps: number, /** số khung 30 hình/giây mỗi lần tắt */ tat = 1): boolean => {
  const n = Math.round((k * fps) / 30 + 1e-6); // cộng chút xíu: 25 fps có k rơi đúng .5
  const dai = Math.max(1, Math.round((tat * fps) / 30));
  let het = -2;
  return chop.some((c) => {
    const dau = Math.max(Math.round((c * fps) / 30), het + 2);
    het = dau + dai - 1;
    return n >= dau && n <= het;
  });
};

const YEN: TrangThai = { x: 0, y: 0, nhoeX: 0, nhoeY: 0, duc: 1, tiLe: 1, xoay: 0, lat: 1, co: 1 };
const cong = (s: TrangThai, r: Partial<TrangThai>): TrangThai => ({ ...(r.tan ?? s.tan ? { tan: r.tan ?? s.tan } : {}),
  x: s.x + (r.x ?? 0), y: s.y + (r.y ?? 0), nhoeX: Math.max(s.nhoeX, r.nhoeX ?? 0), nhoeY: Math.max(s.nhoeY, r.nhoeY ?? 0), hopX: Math.max(s.hopX ?? 0, r.hopX ?? 0), xoay: s.xoay + (r.xoay ?? 0),
  duc: s.duc * (r.duc ?? 1), tiLe: s.tiLe * (r.tiLe ?? 1), co: s.co * (r.co ?? 1), lat: s.lat * (r.lat ?? 1),
});
/** Ghép lối ra vào trạng thái đang giữ (đường vào `tuDo`, lối ra `rieng`). */
const themRa = (s: TrangThai, k: number, ra?: Ra): TrangThai | null => {
  const g = ra ? k - ra.k : -1;
  if (!ra || g < 0) return s;
  if (ra.kieu === "rieng") { const r = ra.ham(g); return r && cong(s, r); }
  const chuan = trangThai({ k: 999 + g, vao: { D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0 }, ra: { ...ra, k: 999 } });
  return chuan && cong(s, chuan);
};

export const trangThai = ({ k, vao, ra }: { k: number; vao: Vao; ra?: Ra }): TrangThai | null => {
  if (k < 0) return null;
  if (vao.tuDo) return themRa({ ...YEN, ...vao.tuDo(k) }, k, ra);
  if (ra?.kieu === "rieng") return themRa(trangThai({ k, vao }) as TrangThai, k, ra);
  const con = quangVao(vao, k);
  const v = Math.abs(con - quangVao(vao, k + 1));
  const dau = vao.huong === "len" || vao.huong === "trai" ? 1 : -1;
  const doc = vao.huong === "len" || vao.huong === "xuong";
  const sigma = Math.min(20, v * vao.nhoe);
  let duc = kep01(0.2 + (0.8 * k) / vao.mo);
  let y = doc ? dau * con : 0;
  let nhoeY = doc ? sigma : 0;
  let tiLe = 1;
  let x = doc ? 0 : dau * con;
  let nhoeX = doc ? 0 : sigma;
  if (vao.lac && k >= vao.lac.tre) x += (vao.lac.x / vao.lac.goc) * goc(vao.lac, k - vao.lac.tre);
  const g = ra ? k - ra.k : -1;
  if (ra && g >= 0) {
    if (ra.kieu === "cat") return null;
    if (ra.kieu === "phong") {
      if (g >= PHONG.length - 1e-6) return null; // mốc lời là số lẻ, sai số thực không được để sót vài chữ
      const i = Math.floor(g);
      tiLe = PHONG[i] + ((PHONG[i + 1] ?? PHONG[i]) - PHONG[i]) * (g - i);
    } else if (ra.kieu === "hut") {
      if (g >= (ra.het ?? HUT) - 1e-6) return null;
    } else if (ra.kieu === "quet" || ra.kieu === "roi") {
      const b = ra.kieu === "quet" ? RA_QUET : RA_ROI;
      if (g >= b.length - 1e-6) return null;
      const d = theoBang(b, g);
      const vRa = d - theoBang(b, Math.max(0, g - 1));
      if (ra.kieu === "quet") { x += d; nhoeX = Math.max(nhoeX, Math.min(60, vRa * 0.3)); } else { y += d; nhoeY = Math.max(nhoeY, Math.min(20, vRa * 0.25)); }
      duc *= 1 - Math.pow(g / b.length, 4);
    } else if (ra.kieu === "mo") {
      if (g >= ra.dai) return null;
      duc *= 1 - g / ra.dai;
    } else {
      if (g >= HET_BAY) return null;
      y -= quangBay(g);
      nhoeY = Math.max(nhoeY, Math.min(20, (quangBay(g) - quangBay(Math.max(0, g - 1))) * 0.25));
      duc *= 1 - Math.pow(g / HET_BAY, 3);
    }
  }
  return { x, y, nhoeX, nhoeY, duc, tiLe, xoay: vao.lac ? goc(vao.lac, k) : 0, lat: vao.lat ? beLat(vao.lat, k) : 1, co: vao.tu === undefined ? 1 : 1 + (vao.tu - 1) * Math.pow(vao.r, k) };
};
