// mat.ts: dán một hộp chữ lên mặt phẳng thật bằng bốn góc đo trên khung hình. Hàm thuần.
export type Diem = readonly [number, number];
/** Trên trái, trên phải, dưới phải, dưới trái, px trên khung hình. */
export type BonGoc = readonly [Diem, Diem, Diem, Diem];

/** matrix3d đưa hộp rong x cao (gốc 0,0) vào đúng bốn góc. */
export const maTran = (rong: number, cao: number, [a, b, c, d]: BonGoc): string => {
  const [dx1, dx2, dx3] = [b[0] - c[0], d[0] - c[0], a[0] - b[0] + c[0] - d[0]];
  const [dy1, dy2, dy3] = [b[1] - c[1], d[1] - c[1], a[1] - b[1] + c[1] - d[1]];
  const mau = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(mau) < 1e-6) throw new Error("dan: bốn góc thẳng hàng, không thành mặt phẳng");
  const g = (dx3 * dy2 - dx2 * dy3) / mau;
  const h = (dx1 * dy3 - dx3 * dy1) / mau;
  if (1 + g <= 0 || 1 + h <= 0 || 1 + g + h <= 0) throw new Error("dan: bốn góc bị xếp sai thứ tự (trên trái, trên phải, dưới phải, dưới trái)");
  const so = [
    (b[0] - a[0] + g * b[0]) / rong, (b[1] - a[1] + g * b[1]) / rong, 0, g / rong,
    (d[0] - a[0] + h * d[0]) / cao, (d[1] - a[1] + h * d[1]) / cao, 0, h / cao,
    0, 0, 1, 0, a[0], a[1], 0, 1,
  ];
  return `matrix3d(${so.map((x) => Number(x.toFixed(9))).join(",")})`;
};
/** Bốn góc ở khung f: một bộ đứng yên, hoặc mảng mỗi khung một bộ (bám máy quay). Hết mảng thì giữ bộ cuối. */
export const gocLuc = (dan: BonGoc | readonly BonGoc[], f: number): BonGoc =>
  typeof (dan[0] as readonly unknown[])[0] === "number" ? (dan as BonGoc) : (dan as readonly BonGoc[])[Math.min(dan.length - 1, Math.max(0, Math.round(f)))];
/** Bốn góc trên khung hình của ô chữ nhật (x, y, w, h) nằm trong mặt rong x cao đã dán vào `goc`: chữ và nền dùng chung một mặt phẳng. */
export const conMat = (rong: number, cao: number, goc: BonGoc, [x, y, w, h]: readonly [number, number, number, number]): BonGoc => {
  const m = maTran(rong, cao, goc).slice(9, -1).split(",").map(Number);
  const chieu = (u: number, v: number): Diem => { const d = m[3] * u + m[7] * v + 1; return [(m[0] * u + m[4] * v + m[12]) / d, (m[1] * u + m[5] * v + m[13]) / d]; };
  return [chieu(x, y), chieu(x + w, y), chieu(x + w, y + h), chieu(x, y + h)];
};
