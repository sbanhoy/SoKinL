// compare.mjs — chuẩn hoá + so hai đầu ra JSON của pipeline (dùng bởi tools/core/golden.mjs).
// Quy ước: đường dẫn tuyệt đối của project tạm đổi thành <ROOT>; số lệch ≤ TOL giây coi là khớp.

export const TOL = 0.05;

/** Thay mọi tiền tố thư mục project bằng <ROOT> để hai lần chạy ở 2 thư mục tạm so được với nhau. */
export function normalizePaths(value, roots) {
  if (typeof value === "string") {
    let out = value;
    for (const r of roots.filter(Boolean)) out = out.split(r).join("<ROOT>");
    return out.replace(/\\/g, "/");
  }
  if (Array.isArray(value)) return value.map((v) => normalizePaths(v, roots));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, normalizePaths(v, roots)]));
  }
  return value;
}

/**
 * So đệ quy, trả về mảng khác biệt dạng "đường/dẫn: A ≠ B" (rỗng = khớp).
 * Số: lệch ≤ tol coi là khớp. Mảng: so theo chỉ số, thiếu phần tử là khác.
 */
export function deepDiff(a, b, { tol = TOL, path = "" } = {}) {
  const out = [];
  const at = (p) => (p === "" ? "<gốc>" : p);
  if (typeof a === "number" && typeof b === "number") {
    if (!(Math.abs(a - b) <= tol + 1e-9)) out.push(`${at(path)}: ${a} ≠ ${b}`);
    return out;
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b)) return [`${at(path)}: kiểu khác (mảng vs ${typeof (Array.isArray(a) ? b : a)})`];
    if (a.length !== b.length) out.push(`${at(path)}: độ dài ${a.length} ≠ ${b.length}`);
    for (let i = 0; i < Math.min(a.length, b.length); i++) out.push(...deepDiff(a[i], b[i], { tol, path: `${path}[${i}]` }));
    return out;
  }
  if (a && b && typeof a === "object" && typeof b === "object") {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of [...keys].sort()) {
      if (!(k in a)) out.push(`${path ? path + "." : ""}${k}: chỉ có ở B`);
      else if (!(k in b)) out.push(`${path ? path + "." : ""}${k}: chỉ có ở A`);
      else out.push(...deepDiff(a[k], b[k], { tol, path: path ? `${path}.${k}` : k }));
    }
    return out;
  }
  if (typeof a !== typeof b) return [`${at(path)}: kiểu ${typeof a} ≠ ${typeof b}`];
  if (a !== b) out.push(`${at(path)}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`);
  return out;
}

/** Dòng cảnh báo của check-storyboard trong output build-timeline (ổn định thứ tự). */
export function storyboardWarnings(stdout, stderr) {
  return `${stdout}\n${stderr}`.split("\n").filter((l) => l.startsWith("storyboard:")).map((l) => l.trim()).sort();
}
