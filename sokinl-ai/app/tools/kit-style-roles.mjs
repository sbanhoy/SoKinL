#!/usr/bin/env node
/**
 * kit-style-roles.mjs — nhận vai trò màu (paper = nền, ink = chữ) của một Kit.
 *
 * Vì sao cần: Style SoKinL AI gán `--paper` = nền, `--ink` = chữ. Nhưng có kit viết
 * ngược quy ước (`background: var(--ink)` + `color: var(--paper)`, vd myth-busting),
 * nên áp Style tối vào là nền sáng chữ sáng, không đọc được.
 *
 * Cách làm: quét khai báo CSS, đếm xem biến nào đang giữ vai trò background và biến
 * nào giữ vai trò color. Chỉ kết luận "ngược" khi CẢ HAI đầu cùng ngược; đảo nửa vời
 * còn tệ hơn không đảo. Hoà phiếu thì trả null, không đoán.
 *
 * Chỉ đếm chỗ `var(--X)` đứng một mình trong giá trị (bỏ `color-mix()`, gradient, rgba)
 * để nhiễu trang trí không kéo lệch vai trò.
 */

const BG_RE = /(?:^|[;{\s])background(?:-color|-image)?\s*:\s*([^;{}]+)/gi;
const FG_RE = /(?:^|[;{\s])color\s*:\s*([^;{}]+)/gi;
const VAR_RE = /var\(\s*--([A-Za-z0-9_-]+)/g;
const NOISY_RE = /color-mix\(|gradient\(|rgba\(/i;

// Tên biến khác được quy về vai trò chuẩn. Chỉ paper/ink được đếm (đúng interface plan).
function normalizeVarName(name) {
  const n = String(name || "").toLowerCase().replace(/^--/, "");
  if (n === "paper" || n === "ink") return n;
  if (n === "bg" || n === "page" || n === "panel") return "paper";
  if (n === "fg" || n === "text") return "ink";
  return null;
}

// Trả tên vai trò (paper|ink) nếu cả giá trị chỉ chứa ĐÚNG MỘT var(--X) và không
// nằm trong biểu thức phức tạp. Ngược lại trả null (không đếm).
function roleFromValue(value) {
  const raw = String(value || "");
  if (NOISY_RE.test(raw)) return null;
  const names = [...raw.matchAll(VAR_RE)].map((m) => m[1]);
  if (names.length !== 1) return null;
  return normalizeVarName(names[0]);
}

function bump(votes, role) {
  if (!role) return;
  votes[role] = (votes[role] || 0) + 1;
}

// Chọn tên có điểm cao nhất; hoà ở mức cao nhất thì trả null (không đoán).
function winner(votes) {
  const entries = Object.entries(votes).filter(([, n]) => n > 0);
  if (entries.length === 0) return null;
  entries.sort((a, b) => b[1] - a[1]);
  if (entries.length > 1 && entries[1][1] === entries[0][1]) return null;
  return entries[0][0];
}

/**
 * @param {Array<{file: string, text: string}>} cssSources
 * @returns {{bgVar: string|null, fgVar: string|null, inverted: boolean,
 *            votes: {bg: Record<string, number>, fg: Record<string, number>}}}
 */
export function detectPaletteRoles(cssSources) {
  const votes = { bg: {}, fg: {} };

  for (const src of Array.isArray(cssSources) ? cssSources : []) {
    const text = String(src?.text || "");
    if (!text) continue;

    // Không dùng global regex dùng lại giữa các nguồn -> reset lastIndex mỗi vòng.
    BG_RE.lastIndex = 0;
    let m;
    while ((m = BG_RE.exec(text)) !== null) bump(votes.bg, roleFromValue(m[1]));

    FG_RE.lastIndex = 0;
    while ((m = FG_RE.exec(text)) !== null) bump(votes.fg, roleFromValue(m[1]));
  }

  const bgVar = winner(votes.bg);
  const fgVar = winner(votes.fg);

  return {
    bgVar,
    fgVar,
    inverted: bgVar === "ink" && fgVar === "paper",
    votes,
  };
}

/**
 * Hoán đổi paper/ink khi kit dùng quy ước ngược. Không đảo thì trả nguyên palette
 * với `swapped: false`.
 *
 * @param {{paper: string, ink: string, accent: string}} pal
 * @param {{inverted?: boolean}} roles
 * @returns {{paper: string, ink: string, accent: string, swapped: boolean}}
 */
export function swapPaletteForInverted(pal, roles) {
  const p = pal || {};
  if (roles?.inverted !== true) {
    return { paper: p.paper, ink: p.ink, accent: p.accent, swapped: false };
  }
  return { paper: p.ink, ink: p.paper, accent: p.accent, swapped: true };
}
