// tron-tuyen.ts: gốc trộn độ rõ theo ánh sáng tuyến tính, trình duyệt trộn theo sRGB. Chữ đảo màu đang rõ dần hay mờ dần vì thế ra xám, gốc ra tím (097).
// Cách bù: vẽ ba lớp đảo màu, mỗi lớp một kênh, mỗi kênh một độ rõ và một mức màu dò trên nền sáng 45-165 (dong/31/kenh31.py).
const G = 2.2;
const NEN = Array.from({ length: 13 }, (_, i) => 45 + i * 10);
/** chữ vắt qua cả áo đen lẫn da (011): dò trên 10-190, không thì trên nền đen chữ ra nhạt hơn gốc */
const NEN_RONG = Array.from({ length: 19 }, (_, i) => 10 + i * 10);
/** nền nhà cửa (038): khung cửa đen tới tường sáng 210; ô kính và chữ trắng (250) do `mucSan` lo */
const NEN_SANG = Array.from({ length: 18 }, (_, i) => 40 + i * 10);
export type Dai = boolean | "rong" | "sang";
type Kenh = readonly [ro: number, muc: number];
/** Một kênh màu `c` (0-255) ở độ rõ tuyến tính `o`: độ rõ và mức màu thường cho ra gần đúng nhất. */
const do1 = (c: number, o: number, nen: readonly number[]): Kenh => {
  const dich = nen.map((t) => 255 * Math.pow((1 - o) * Math.pow(t / 255, G) + o * Math.pow(Math.abs(c - t) / 255, G), 1 / G));
  const thu = (m: number) => {
    const d = nen.map((t) => Math.abs(m - t) - t); const mau = d.reduce((a, x) => a + x * x, 0);
    const p = mau ? Math.min(1, Math.max(0, d.reduce((a, x, i) => a + x * (dich[i] - nen[i]), 0) / mau)) : 0;
    return { p, m, sai: d.reduce((a, x, i) => a + (nen[i] + p * x - dich[i]) ** 2, 0) };
  };
  const tu = Math.min(100, c);
  const tot = Array.from({ length: 256 - Math.floor(tu) }, (_, i) => thu(Math.floor(tu) + i)).reduce((a, b) => (b.sai < a.sai ? b : a));
  return [tot.p, tot.m];
};
const KHO = new Map<string, ReadonlyArray<readonly Kenh[]>>();
const bang = (hex: string, dai: Dai) => {
  const nen = dai === "sang" ? NEN_SANG : dai === "rong" ? NEN_RONG : NEN; const khoa = `${hex}${dai}`;
  const co = KHO.get(khoa); if (co) return co;
  const mau = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const b = Array.from({ length: 11 }, (_, i) => mau.map((c): Kenh => (i === 0 ? [0, do1(c, 0.1, nen)[1]] : i === 10 ? [1, c] : do1(c, i / 10, nen))));
  KHO.set(khoa, b); return b;
};
/** Ba lớp (màu, độ rõ) thay cho một lớp `hex` (dạng #rrggbb) ở độ rõ tuyến tính `o`. */
export const baKenh = (hex: string, o: number, dai: Dai = true): Array<{ dao: string; duc: number }> => {
  const x = Math.min(1, Math.max(0, o)) * 10; const i = Math.min(9, Math.floor(x)); const [a, b] = [bang(hex, dai)[i], bang(hex, dai)[i + 1]];
  return [0, 1, 2].map((k) => {
    const [duc, muc] = [0, 1].map((j) => a[k][j] + (b[k][j] - a[k][j]) * (x - i));
    return { dao: `rgb(${[0, 1, 2].map((j) => (j === k ? Math.round(muc) : 0)).join(",")})`, duc };
  });
};
/** Trộn tuyến tính thì chữ đảo trên nền trắng không bao giờ tối hơn mức này; lớp difference không tự làm được nên phủ thêm một lớp lighten. */
export const mucSan = (o: number) => { const x = Math.round(Math.max(0, 235 - 300 * Math.max(0, 0.88 - o)) * Math.pow(Math.max(0, 1 - o), 1 / G)); return `rgb(${x},${x},${x})`; };
