/** Tra bảng đo theo khung (có thể lẻ), nội suy thẳng, ngoài bảng thì giữ số đầu hoặc số cuối. */
export const oBang60 = (b: readonly number[], f: number): number => {
  const i = Math.min(b.length - 1, Math.max(0, Math.floor(f)));
  const s = b[Math.min(b.length - 1, i + 1)];
  return b[i] + (s - b[i]) * Math.min(1, Math.max(0, f - i));
};
