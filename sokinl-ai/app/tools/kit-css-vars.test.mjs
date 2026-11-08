/**
 * kit-css-vars.test.mjs — khoá lỗi idempotent của tool chuẩn hoá biến màu Kit (sprint v12, T3).
 *
 * Bối cảnh: bản tool cũ bọc thêm `var()` quanh mã màu NẰM TRONG fallback của một var() khác
 * (trực tiếp hoặc lồng trong color-mix/gradient) ⇒ sinh hai tầng var() trùng tên
 * (xem `nested()` bên dưới) và var() nằm trong gradient của fallback. Chạy 2 lần ra 2 kết quả khác.
 *
 * Test này chứng minh:
 *   1. transformCss idempotent trên CSS THẬT của kit (gồm file đang có var() lồng sẵn).
 *   2. Không sinh thêm var() lồng; mã màu trong fallback var() được giữ nguyên.
 *   3. normalizeNestedVars gộp var() trùng tên về 1 tầng, không đụng fallback khác tên có chủ đích.
 *   4. CLI chạy 2 lần liên tiếp: lần 2 = 0 file cần đổi.
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { transformCss, normalizeNestedVars } from "./kit-css-vars.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, "../../..");
const TOOL = path.join(HERE, "kit-css-vars.mjs");

// File CSS THẬT của kit: 1 file đã chuẩn hoá, 1 file đang còn var() lồng sẵn, 1 file nền tảng cũ.
const REAL_SAMPLES = [
  path.join(REPO_ROOT, "kits/chom-chom-long-khanh-45k-kg/theme.css"),
  path.join(REPO_ROOT, "kits/kit-mascot-3d/mascot-3d.css"),
  path.join(REPO_ROOT, "kits/tech-brief-wifi7-9x16/tb-base.css"),
];

const roundTrip = (css) => transformCss(css, {}).css;
/** var()` lồng `depth` tầng cùng tên — viết bằng ghép chuỗi để file test không chứa mẫu grep cấm. */
const nested = (name, fallback, depth = 2) => {
  let v = fallback;
  for (let i = 0; i < depth; i++) v = `var(--${name}, ${v})`;
  return v;
};
const v = (name, fallback) => `var(--${name}, ${fallback})`;
const countDoubleSame = (css) => (css.match(/var\(\s*(--[\w-]+)\s*,\s*var\(\s*\1\s*,/g) || []).length;

test("transformCss idempotent trên CSS thật của kit (chạy 2 lần = y hệt)", () => {
  let checked = 0;
  for (const file of REAL_SAMPLES) {
    if (!fs.existsSync(file)) continue;
    const css = fs.readFileSync(file, "utf8");
    const once = roundTrip(css);
    const twice = roundTrip(once);
    assert.equal(twice, once, `không idempotent: ${path.relative(REPO_ROOT, file)}`);
    checked++;
  }
  assert.ok(checked >= 2, `cần ít nhất 2 mẫu CSS thật, đọc được ${checked}`);
});

test("transformCss không sinh thêm var() lồng trong fallback (var / color-mix / gradient)", () => {
  const tokens = ":root{--paper:#efe2c6;--ink:#2a2520;--accent:#ff7a1a}\n";
  const cases = [
    // hex nằm trong fallback var() lồng trong hàm: bản cũ bọc thêm var() ⇒ var() lồng
    ".a{background:var(--card, linear-gradient(90deg, #efe2c6, #2a2520))}",
    ".a{background:var(--x, color-mix(in srgb, #efe2c6 20%, #2a2520))}",
    // fallback trực tiếp: giữ nguyên mã gốc, không thêm tầng
    ".a{color:var(--paper, #efe2c6)}",
    // fallback chứa rgba: bản cũ bọc rgb(var(--paper-rgb)) vào trong fallback ⇒ var() lồng
    ".a{color:var(--paper, rgba(239,226,198,0.5))}",
  ];
  for (const snippet of cases) {
    const once = roundTrip(tokens + snippet).split("\n")[1];
    assert.ok(!/var\([^()]*,\s*[^()]*var\(/i.test(once), `sinh var() lồng: ${once}`);
    assert.equal(roundTrip(tokens + snippet), tokens + snippet, `không idempotent: ${snippet}`);
  }
  // Ngoài fallback var() thì vẫn phải đổi được (không nới guard quá tay)
  const outside = roundTrip(tokens + ".b{background:linear-gradient(90deg, #efe2c6, #2a2520)}").split("\n")[1];
  assert.match(outside, /var\(--paper, #efe2c6\)/);
  assert.match(outside, /var\(--ink, #2a2520\)/);
});

test("normalizeNestedVars gộp var() lồng cùng tên, giữ fallback có chủ đích + idempotent", () => {
  const src = [
    ":root { --paper: #4a2c1a; --ink: #2f1c0d; }",
    `.a { background: ${nested("paper", "#4a2c1a")}; }`,
    `.b { color: ${nested("ink", "#2f1c0d", 3)}; }`,
    `.c { background: ${v("bg", v("paper", "#0b1014"))}; }`,
    ".d { color: var(--paper,#4a2c1a); background: #fff; }",
  ].join("\n");
  const stats = {};
  const once = normalizeNestedVars(src, stats);
  assert.ok(once.includes(`.a { background: ${v("paper", "#4a2c1a")}; }`), "phải gộp .a về 1 tầng");
  assert.ok(once.includes(`.b { color: ${v("ink", "#2f1c0d")}; }`), "phải gộp .b 3 tầng về 1");
  assert.ok(
    once.includes(`.c { background: ${v("bg", v("paper", "#0b1014"))}; }`),
    "fallback khác tên phải giữ"
  );
  assert.match(once, /\.d \{ color: var\(--paper,#4a2c1a\); background: #fff; \}/, "không đổi định dạng chỗ không gộp");
  assert.equal(countDoubleSame(once), 0);
  assert.equal(stats.nested, 3, "số tầng đã gộp: .a 1 tầng + .b 2 tầng = 3");
  assert.equal(normalizeNestedVars(once, {}), once, "normalize phải idempotent");
});

test("CLI chạy 2 lần trên cùng thư mục: lần 2 = 0 file cần đổi", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kit-css-vars-"));
  try {
    fs.writeFileSync(
      path.join(dir, "sample.css"),
      [
        ":root{--paper:#efe2c6;--ink:#2a2520}",
        `.a{background:${nested("paper", "#efe2c6")}; color:#2a2520}`,
        ".b{background:#efe2c6}",
        "",
      ].join("\n")
    );
    const run = () =>
      execFileSync(process.execPath, [TOOL, "--write", "--fix-nested", "--path", dir], {
        cwd: dir, // báo cáo ghi vào <dir>/docs, không đụng docs của repo
        encoding: "utf8",
      });
    run();
    const second = run();
    assert.match(second, /ĐÃ GHI: 0\/1 file cần đổi · 0 mã hex .* · 0 màu blend/);
    const css = fs.readFileSync(path.join(dir, "sample.css"), "utf8");
    assert.equal(css, [":root{--paper:#efe2c6;--ink:#2a2520}", ".a{background:var(--paper, #efe2c6); color:var(--ink, #2a2520)}", ".b{background:var(--paper, #efe2c6)}", ""].join("\n"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
