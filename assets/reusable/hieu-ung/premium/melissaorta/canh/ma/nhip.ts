// nhip.ts: nhịp từng khung (30 hình/giây) của các chuyển cảnh học từ @melissaortarealtor. Hàm thuần, không đụng trình duyệt.
// Mỗi hiệu ứng: k chạy 0..dai; trạng thái ở k gồm cảnh nào đang hiện và máy ảo đang ở đâu. Nhoè lấy từ quãng máy đi trong lúc mở cửa trập.
export type May = { /** dời, phần khung; + là hình chạy sang phải / xuống dưới */ x: number; y: number; ti: number; /** độ */ xoay: number };
export type TrangThai = May & {
  /** 0 = cảnh cũ, 1 = cảnh mới, giữa = chồng mờ */ moi: number;
  /** phơi sáng, 1 = thường */ sang: number; /** bão hoà */ mau: number; /** bán kính mất nét, phần bề ngang khung */ net: number;
  /** nhuộm vùng tối thành tím */ tim: number; /** lớp sáng rò */ ro: number; /** tiến độ rèm, giấy: 0..1; âm = không có */ rem: number; giay: number; /** giấy tan thành cảnh thật */ tan: number;
};
export type Huong = "trai" | "phai" | "len" | "xuong";
export type HieuUng = {
  ten: string; dai: number; /** khung mà cảnh mới thay cảnh cũ */ doi: number;
  /** độ mở cửa trập, số khung; 0 = không nhoè */ trap: number;
  luc: (k: number, o: { huong: Huong }) => Partial<TrangThai>;
  hop: string;
};
export const YEN: TrangThai = { x: 0, y: 0, ti: 1, xoay: 0, moi: 0, sang: 1, mau: 1, net: 0, tim: 0, ro: 0, rem: -1, giay: -1, tan: 0 };

/** Nội suy bảng đo từng khung; ngoài bảng thì giữ đầu, cuối. */
export const theoBang = (b: readonly number[], k: number): number => {
  const t = Math.min(b.length - 1, Math.max(0, k)); const i = Math.floor(t);
  return b[i] + ((b[i + 1] ?? b[i]) - b[i]) * (t - i);
};
const DAU: Record<Huong, [number, number]> = { trai: [-1, 0], phai: [1, 0], len: [0, -1], xuong: [0, 1] };
const muot = (u: number) => { const t = Math.min(1, Math.max(0, u)); return t * t * (3 - 2 * t); };

// Cảnh cũ tăng tốc rời khung trong 5 khung; cảnh mới còn cách đích chừng này rồi giảm một nửa mỗi khung (7708779047785975071 giây 23,77).
const QUET_CU = [0, 0.012, 0.06, 0.24, 0.72, 1.35]; const QUET_MOI = [0.86, 0.46, 0.235, 0.118, 0.058, 0.026, 0.009, 0.002, 0];
const LAO_CU = [1, 1.02, 1.07, 1.2, 1.55, 2.3]; const LAO_MOI = [0.4, 0.58, 0.74, 0.85, 0.915, 0.952, 0.975, 0.988, 0.995, 1]; // 7716569817007918366 giây 43,73
const XOAY_CU = [0, -3, -10, -21, -42, -96]; const XOAY_MOI = [118, 74, 47, 34, 25, 18, 12, 6.5, 3, 1, 0]; // 7708779047785975071 giây 7,8
const CHAY = [9, 7.6, 6.2, 5.1, 4.2, 3.5, 2.95, 2.5, 2.1, 1.78, 1.5, 1.28, 1.13, 1.04, 1]; // 7641214707663129887 giây 2,13
const MO_NET = [0, 0.012, 0.03, 0.042, 0.036, 0.027, 0.019, 0.012, 0.007, 0.003, 0]; const MO_SANG = [1, 1.9, 4.6, 8.5, 5.4, 3.3, 2.3, 1.75, 1.45, 1.25, 1.14, 1.08, 1.04, 1.02, 1.01, 1]; // 7509128370353999135 giây 10,3

export const CHUYEN: Record<string, HieuUng> = {
  "mirror-edge-whip-pan": {
    ten: "Quất máy, mép soi gương", dai: 13, doi: 5, trap: 0.9, hop: "mọi cặp cảnh; đẹp nhất khi hai cảnh cùng hướng máy",
    luc: (k, { huong }) => { const [dx, dy] = DAU[huong]; const q = k < 5 ? theoBang(QUET_CU, k) : -theoBang(QUET_MOI, k - 5); return { x: dx * q, y: dy * q, moi: k < 5 ? 0 : 1 }; },
  },
  "zoom-radial-blur-cut": {
    ten: "Lao xuyên vào cảnh sau", dai: 15, doi: 5, trap: 0.9, hop: "đang đi tới, vào cửa, vào phòng; bay flycam xuống",
    luc: (k) => (k < 5 ? { ti: theoBang(LAO_CU, k), moi: 0 } : { ti: theoBang(LAO_MOI, k - 5), moi: 1 }),
  },
  "spin-vortex-blur-cut": {
    ten: "Xoáy tròn đổi cảnh", dai: 16, doi: 5, trap: 1.7, hop: "đổi chủ đề, chuyển ngày, vào đoạn nhạc mạnh; mỗi video một hai lần",
    luc: (k) => (k < 5 ? { xoay: theoBang(XOAY_CU, k), ti: 1 + 0.12 * muot(k / 5), moi: 0 } : { xoay: theoBang(XOAY_MOI, k - 5), ti: 1 + 0.12 * (1 - muot((k - 5) / 9)), moi: 1 }),
  },
  "overexposure-flash-decay": {
    ten: "Loé cháy sáng rồi rút", dai: 16, doi: 2, trap: 0.7, hop: "vào ý mới, từ chốt; cảnh người nói cũng dùng được",
    luc: (k) => (k < 2 ? { ti: 1 + 0.05 * k * k, sang: 1 + 0.5 * k, moi: 0 } : { sang: theoBang(CHAY, k - 2), ti: 1 + 0.16 * Math.pow(0.8, k - 2) * (k < 15 ? 1 : 0.4), moi: 1 }),
  },
  "film-burn-light-leak": {
    ten: "Cháy phim, sáng rò", dai: 21, doi: 11, trap: 0, hop: "kỷ niệm, du lịch, chuyển mùa; êm hơn loé trắng",
    luc: (k) => ({ ro: k < 11 ? Math.pow(k / 11, 1.15) : Math.pow(Math.max(0, 1 - (k - 11) / 10), 1.25), sang: 1 + 0.55 * (k < 11 ? muot(k / 11) : muot(1 - (k - 11) / 7)), moi: muot((k - 9.5) / 3) }),
  },
  "defocus-bloom-with-violet-shadows": {
    ten: "Mất nét, loà, tối ngả tím", dai: 20, doi: 3, trap: 0, hop: "đổi chỗ, đổi đồ, hồi tưởng; hai cảnh đứng yên vẫn đẹp",
    luc: (k) => ({ net: theoBang(MO_NET, k), sang: theoBang(MO_SANG, k), tim: k < 3 ? k / 3 : k < 5 ? 1 : muot(1 - (k - 5) / 14), moi: muot((k - 2.2) / 1.6) }),
  },
  "vertical-streak-curtain-wipe": {
    ten: "Rèm sọc quét xuống", dai: 8, doi: 4, trap: 0, hop: "cùng góc máy trước và sau: dọn đồ, sửa nhà, có người rồi không",
    luc: (k) => ({ rem: k / 7, moi: 0 }),
  },
  "paper-sheet-flips-over-printed-next-scene": {
    ten: "Tờ giấy in cảnh sau lật phủ", dai: 27, doi: 9, trap: 0, hop: "kể chuyện, du lịch, so trước sau; cần cảnh sau có chủ thể rõ",
    luc: (k) => ({ giay: Math.min(1, theoBang([0, 0.09, 0.22, 0.38, 0.55, 0.72, 0.87, 0.97, 1], k)), tan: muot((k - 18) / 7.5), moi: 0 }),
  },
};
export const TEN_CHUYEN = Object.keys(CHUYEN);
export const luc = (ten: string, k: number, huong: Huong = "trai"): TrangThai => ({ ...YEN, ...CHUYEN[ten].luc(k, { huong }) });
