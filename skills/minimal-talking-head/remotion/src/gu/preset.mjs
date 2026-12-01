// gu-kit · preset.mjs — L14: đo NỀN SAU CHỮ bằng điểm ảnh thật rồi xuất ảnh "preset" cho anh duyệt ở D1.
// Chạy trong remotion/:   node src/gu/preset.mjs [props.json|-] [thư-mục-ra]
//   props.json = một phần PresetProps của video thật (aroll, broll, accentBright, chữ mẫu…); "-" hoặc bỏ trống = vật mẫu.
// Mỗi khung (Preset-ARoll, Preset-BRoll, Preset-Dark) dựng 3 ảnh tĩnh ở khung cuối:
//   1) guManifest → hộp bao thật của từng lớp chữ + hộp đo chi tiết màu nhấn (dòng GU_PRESET_PROBE)
//   2) guBare     → cùng cảnh, chữ trong suốt → nền sau chữ (chuyển sắc đáy, viên thuốc, quầng… vẫn còn)
//   3) thường     → ảnh 1080×1920 để anh xem trên điện thoại
// Rồi dựng PresetSheet với số đo in dưới từng khung. Chỉ xuất ảnh tĩnh, KHÔNG render mp4.
// Thoát 0 = cả 3 khung đạt ngưỡng L14 bước 4; thoát 1 = có chỗ chưa đạt (xem preset_measure.json).
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const [propsFile, outArg = 'out/gu/preset'] = process.argv.slice(2);
const userProps = propsFile && propsFile !== '-' ? JSON.parse(fs.readFileSync(propsFile, 'utf8')) : {};
const OUT = path.resolve(outArg);
fs.mkdirSync(OUT, {recursive: true});
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const PANELS = ['Preset-ARoll', 'Preset-BRoll', 'Preset-Dark'];
const NEED_TEXT = 7; // L14 bước 4, Q24: chữ trên nền ≥ 7:1
const NEED_ACCENT = 4.5; // L14 bước 4, Q24: chi tiết màu nhấn ≥ 4,5:1
const BRIGHT_MAX = 45; // L14 bước 3: nền dưới chữ sáng hơn 45 % → chỉnh NỀN, không đổi chữ
const GRID = 24; // mỗi hộp quy về lưới 24 × 24 ô (trung bình vùng) rồi mới tính
const ROLE = {lead: 'Chữ dẫn', accent: 'Chữ nhấn', hook: 'Từ khoá hook', fsTitle: 'Tiêu đề', name: 'Tên', role: 'Chức danh', label: 'Nhãn', caption: 'Nhãn phụ', number: 'Số lớn', contact: 'Liên hệ'};

const lin = (v) => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); // độ chói tương đối WCAG
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const toHex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const toRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const vn = (n, d = 1) => n.toFixed(d).replace('.', ',');

/** Lấy mẫu một hộp của ảnh PNG. Trả màu trung bình, độ sáng trung bình (0–100 %, thang xám của điểm ảnh),
 *  độ chói trung bình và độ chói của 10 % ô sáng nhất (chỗ xấu nhất cho chữ trắng). */
const sample = (png, size, box) => {
  const x = Math.max(0, Math.min(size.w - 2, Math.round(box.x)));
  const y = Math.max(0, Math.min(size.h - 2, Math.round(box.y)));
  const w = Math.max(2, Math.min(size.w - x, Math.round(box.w)));
  const h = Math.max(2, Math.min(size.h - y, Math.round(box.h)));
  const buf = execFileSync(
    FFMPEG,
    ['-nostdin', '-v', 'error', '-i', png, '-vf', `crop=${w}:${h}:${x}:${y},scale=${GRID}:${GRID}:flags=area`, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'],
    {maxBuffer: 1 << 24, stdio: ['ignore', 'pipe', 'inherit']},
  );
  const cells = [];
  for (let i = 0; i + 2 < buf.length; i += 3) cells.push([buf[i], buf[i + 1], buf[i + 2]]);
  const n = cells.length;
  if (!n) throw new Error(`không đọc được điểm ảnh của ${png} ở hộp ${x},${y},${w},${h}`);
  const mean = [0, 1, 2].map((k) => cells.reduce((s, c) => s + c[k], 0) / n);
  const lums = cells.map(lum).sort((a, b) => a - b);
  const brightPct = (cells.reduce((s, c) => s + (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255, 0) / n) * 100;
  return {box: {x, y, w, h}, mean, meanHex: toHex(mean), brightPct, lumMean: lums.reduce((s, v) => s + v, 0) / n, lumP90: lums[Math.floor(0.9 * (n - 1))]};
};

/** Màu chữ thật trên nền: token + độ rõ ("#FEF6F2@0.7") → trộn với nền trung bình (trộn trong sRGB như trình duyệt). */
const fgOf = (color, bgMean) => {
  const [h, a] = color.split('@');
  const al = a === undefined ? 1 : Number(a);
  return toRgb(h).map((v, k) => v * al + bgMean[k] * (1 - al));
};

const t0 = Date.now();
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
console.log(`bundle ${((Date.now() - t0) / 1000).toFixed(1)} s`);

const still = async (id, inputProps, output) => {
  const composition = await selectComposition({serveUrl, id, inputProps});
  const logs = [];
  await renderStill({composition, serveUrl, inputProps, frame: composition.durationInFrames - 1, output, onBrowserLog: (l) => logs.push(l.text ?? '')});
  return {composition, logs};
};
const pick = (logs, tag) => {
  const m = new Map();
  for (const t of logs) if (t.startsWith(tag + ' ')) {
    const e = JSON.parse(t.slice(tag.length + 1));
    m.set(e.id, e);
  }
  return [...m.values()];
};

const measure = {};
const report = {generated: new Date().toISOString(), thresholds: {text: NEED_TEXT, accent: NEED_ACCENT, brightMaxPct: BRIGHT_MAX}, props: userProps, panels: {}};
let allOk = true;
for (const id of PANELS) {
  const base = path.join(OUT, id);
  const probe = await still(id, {...userProps, guManifest: true}, base + '-probe.png');
  const size = {w: probe.composition.width, h: probe.composition.height};
  const layers = pick(probe.logs, 'GU_MANIFEST_TEXT').filter((e) => e.role !== 'note'); // 'note' = nhãn "giữ chỗ", không thuộc preset
  const probes = pick(probe.logs, 'GU_PRESET_PROBE');
  await still(id, {...userProps, guBare: true}, base + '-bare.png');
  const final = await still(id, {...userProps}, base + '.png');
  const warnings = [...new Set(final.logs.filter((t) => t.startsWith('gu-kit ')))];

  const text = layers.map((e) => {
    const s = sample(base + '-bare.png', size, e.box);
    const dim = e.color.includes('@');
    const f = lum(fgOf(e.color, s.mean));
    const c = ratio(f, s.lumMean);
    // Rule Book chưa đặt ngưỡng cho nhãn phụ mờ (L09: độ rõ 50–70 %) → chỉ báo số, không tính đạt / chưa đạt
    const need = dim ? null : NEED_TEXT;
    return {id: e.id, role: e.role, text: e.text, fontSize: e.fontSize, fontWeight: e.fontWeight, color: e.color, bg: s.meanHex, brightPct: +s.brightPct.toFixed(1), contrast: +c.toFixed(2), contrastWorst: +ratio(f, s.lumP90).toFixed(2), need, ok: need === null ? null : c >= need, box: s.box};
  });
  const accents = probes.map((b) => {
    const s = sample(base + '-bare.png', size, b);
    const c = ratio(lum(toRgb(b.color)), s.lumMean);
    return {id: b.id, color: b.color, bg: s.meanHex, brightPct: +s.brightPct.toFixed(1), contrast: +c.toFixed(2), need: NEED_ACCENT, ok: c >= NEED_ACCENT, box: s.box};
  });

  const ok = text.every((r) => r.ok !== false) && accents.every((r) => r.ok);
  allOk = allOk && ok;
  const lines = [];
  if (text.length) {
    const b = text.map((r) => r.brightPct);
    const lo = Math.min(...b), hi = Math.max(...b);
    lines.push(`Nền sau chữ: sáng ${vn(lo, 0)}${hi - lo >= 1 ? '–' + vn(hi, 0) : ''} % · màu chủ đạo ${text[0].bg}`);
  }
  for (const r of text) {
    const tag = r.need === null ? '(nhãn mờ, chưa có ngưỡng)' : `(cần ≥ ${vn(r.need, 0)}) ${r.ok ? 'ĐẠT' : 'CHƯA ĐẠT'}`;
    lines.push(`${ROLE[r.role] ?? r.role} ${r.fontSize} px nét ${r.fontWeight}: ${vn(r.contrast)}:1 ${tag}`);
  }
  for (const r of accents) lines.push(`Chi tiết màu nhấn ${r.color}: ${vn(r.contrast)}:1 (cần ≥ ${vn(r.need)}) ${r.ok ? 'ĐẠT' : 'CHƯA ĐẠT'}`);
  if (!accents.length) lines.push('Chi tiết màu nhấn: khung này không dùng');
  if (text.some((r) => r.brightPct > BRIGHT_MAX)) lines.push(`→ Nền sáng hơn ${BRIGHT_MAX} %: tăng chuyển sắc đáy hoặc dời chữ (L14.3)`);
  measure[id] = {ok, lines};
  report.panels[id] = {ok, text, accents, warnings};
  console.log(`${ok ? 'DAT ' : 'CHUA'} ${id}\n   ${lines.join('\n   ')}${warnings.length ? '\n   ' + warnings.join('\n   ') : ''}`);
}

fs.writeFileSync(path.join(OUT, 'preset_measure.json'), JSON.stringify(report, null, 2));
const d = new Date();
const date = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
await still('PresetSheet', {...userProps, measure, date}, path.join(OUT, 'PresetSheet.png'));
console.log(`xong ${((Date.now() - t0) / 1000).toFixed(1)} s → ${OUT} · ${allOk ? 'CA 3 KHUNG DAT' : 'CO KHUNG CHUA DAT'}`);
process.exit(allOk ? 0 : 1);
