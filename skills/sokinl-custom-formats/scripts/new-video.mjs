#!/usr/bin/env node
// Scaffold 1 video project from template/ + a data/video.json.
// Usage:
//   node scripts/new-video.mjs --format faceoff|mythfact --target <dir> --data <video.json>
import fs from 'node:fs';
import path from 'node:path';
import {FORMATS, COMPOSITION_IDS, validateVideoData, expandHome, readJson, writeJson, die, ok, warn, skillRoot, paths} from './lib.mjs';

const USAGE = `
Dùng: node scripts/new-video.mjs --format <faceoff|mythfact> --target <dir> --data <video.json>

  --format  faceoff | mythfact          (phải khớp video.json.format)
  --target  thư mục project mới         (phải chưa tồn tại hoặc đang rỗng)
  --data    file video.json đã viết     (copy sang <target>/data/video.json)

Không auto npm install — sau khi tạo xong: cd <target> && npm install
`;

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

if (args.includes('--help') || args.includes('-h') || args.length === 0) {
  console.log(USAGE);
  process.exit(0);
}

const format = flag('format');
const targetArg = flag('target');
const dataArg = flag('data');

if (!format || !targetArg || !dataArg) die(`thiếu tham số bắt buộc.\n${USAGE}`);
if (!FORMATS[format]) die(`--format phải là "faceoff" hoặc "mythfact" (đang là ${JSON.stringify(format)})`);

const target = path.resolve(expandHome(targetArg));
const dataFile = path.resolve(expandHome(dataArg));
const video = readJson(dataFile, '--data video.json');

// 1) Static schema/contract check — fail fast before touching the filesystem.
const {errors, warnings} = validateVideoData(video);
if (errors.length) {
  console.error('\n✗ data/video.json chưa hợp lệ:\n');
  errors.forEach((message) => console.error(`  - ${message}`));
  if (warnings.length) warnings.forEach((message) => console.error(`  ! ${message}`));
  die('sửa data/video.json rồi chạy lại new-video.mjs');
}
if (video.format !== format) {
  die(`--format "${format}" không khớp video.json.format "${video.format}"`);
}

// 2) Target dir must be new/empty (never delete someone else's project).
if (fs.existsSync(target)) {
  if (!fs.statSync(target).isDirectory()) die(`--target tồn tại và không phải thư mục: ${target}`);
  const entries = fs.readdirSync(target);
  if (entries.length > 0) {
    die(`--target đã tồn tại và không rỗng: ${target}\n  → chọn thư mục khác, hoặc tự xoá thư mục đó trước (script không tự xoá).`);
  }
} else {
  fs.mkdirSync(target, {recursive: true});
}

// 3) Copy template/ (never node_modules / out), then the project's video.json.
const skill = skillRoot();
const templateDir = path.join(skill, 'template');
if (!fs.existsSync(templateDir)) die(`không tìm thấy template: ${templateDir}`);
fs.cpSync(templateDir, target, {
  recursive: true,
  filter: (src) => {
    const rel = path.relative(templateDir, src);
    if (!rel) return true;
    const top = rel.split(path.sep)[0];
    return top !== 'node_modules' && top !== 'out';
  },
});
writeJson(path.join(target, 'data', 'video.json'), video);

// 4) Output dirs.
fs.mkdirSync(path.join(target, 'out', 'qc'), {recursive: true});

const spec = FORMATS[format];
const p = paths(target);
ok(`scaffolded: ${target}`);
console.log(`  format:     ${format} (${spec.label}) — composition "${COMPOSITION_IDS[format]}"`);
console.log(`  scenes:     ${video.scenes.map((scene) => scene.id).join(', ')}`);
console.log(`  lines:      ${video.lines.length} dòng voice → public/audio/vo/<lineId>.wav`);
console.log(`  data:       ${p.video}  ← ${dataFile}`);
if (warnings.length) warnings.forEach((message) => warn(message));

console.log(`
Bước tiếp theo:
  cd "${target}"
  npm install                                  # 1 lần / project
  node "${path.join(skill, 'scripts', 'make-voice.mjs')}" .
  node "${path.join(skill, 'scripts', 'build-timeline.mjs')}" .
  node "${path.join(skill, 'scripts', 'verify.mjs')}" .
  bash "${path.join(skill, 'scripts', 'finish.sh')}" .
`);
console.log('! Trước khi render: giữ render lock — mkdir "<workspace>/agentvid-kits-2026-10/.claims/render" (xong: rmdir).');
console.log('! Không sửa src/ui.jsx, src/fonts.js, src/data.js hay layout constant trong src/FaceOff.jsx / src/MythFact.jsx.');
