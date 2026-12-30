// gu-kit · export-manifest.mjs — xuất scene_manifest.json cho bộ kiểm check-mth-p3.py.
// Chạy trong thư mục remotion/:  node src/gu/export-manifest.mjs <CompositionId> [out/scene_manifest.json]
// Dựng 1 ảnh tĩnh ở chế độ manifest (inputProps.guManifest) và gom các dòng GU_MANIFEST_* mà cảnh / lớp chữ tự in ra.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

// 09/12: dau ra + public nam trong job (source render/job_env.sh truoc -> JO, JP); khong ghi vao thu muc skill.
if (!process.env.JO || !process.env.JP) { console.error('Thieu JO/JP: chay "source ../render/job_env.sh" voi JOB_DIR=work/<ngay>-<viec>'); process.exit(2); }
const OUT = process.env.JO;
const publicDir = process.env.JP;
const [compId, outFile = path.join(OUT, 'scene_manifest.json')] = process.argv.slice(2);
if (!compId) {
  console.error('Thiếu CompositionId');
  process.exit(2);
}
const inputProps = {guManifest: true};
// 30/12: trên VPS dùng chrome-headless-shell + swiftshader do render/dung.sh đưa vào; Mac để mặc định.
const may = {
  ...(process.env.MTH_CHROME ? {browserExecutable: process.env.MTH_CHROME} : {}),
  ...(process.env.MTH_GL ? {chromiumOptions: {gl: process.env.MTH_GL}} : {}),
};
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir});
const composition = await selectComposition({serveUrl, id: compId, inputProps, ...may});
const scenes = new Map();
const texts = new Map();
const graphics = new Map(); // thêm 17/11 (P3): GU_MANIFEST_GRAPHIC → graphics[]
const warnings = [];
await renderStill({
  composition, serveUrl, inputProps, ...may, frame: 0, timeoutInMilliseconds: 180000, // 17/11: cả video ~31 cảnh dựng cùng lúc

  output: (fs.mkdirSync(path.join(OUT, 'gu'), {recursive: true}), path.join(OUT, 'gu', '_manifest_probe.png')),
  onBrowserLog: (log) => {
    const t = log.text ?? '';
    if (t.startsWith('GU_MANIFEST_SCENE ')) {
      const e = JSON.parse(t.slice(18));
      scenes.set(e.id, e);
    } else if (t.startsWith('GU_MANIFEST_TEXT ')) {
      const e = JSON.parse(t.slice(17));
      texts.set(e.id, e);
    } else if (t.startsWith('GU_MANIFEST_GRAPHIC ')) {
      const e = JSON.parse(t.slice(20));
      graphics.set(e.id, e);
    } else if (t.startsWith('gu-kit ')) warnings.push(t);
  },
});
const manifest = {
  version: 1,
  generator: 'gu-kit (Rule Book 1.1)',
  composition: {id: composition.id, width: composition.width, height: composition.height, fps: composition.fps, durationInFrames: composition.durationInFrames},
  scenes: [...scenes.values()].sort((a, b) => a.from - b.from),
  text_layers: [...texts.values()].sort((a, b) => a.inFrame - b.inFrame),
  graphics: [...graphics.values()].sort((a, b) => (a.scene < b.scene ? -1 : a.scene > b.scene ? 1 : 0)),
  warnings: [...new Set(warnings)],
};
fs.mkdirSync(path.dirname(path.resolve(outFile)), {recursive: true});
fs.writeFileSync(path.resolve(outFile), JSON.stringify(manifest, null, 2));
console.log(`manifest: ${manifest.scenes.length} cảnh, ${manifest.text_layers.length} lớp chữ, ${manifest.graphics.length} đồ hoạ, ${manifest.warnings.length} cảnh báo → ${outFile}`);
