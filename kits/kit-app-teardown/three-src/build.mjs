// Gói three-src/ → assets/vendor/teardown3d/teardown3d.min.js. Chỉ cần chạy khi sửa three-src; kit dựng phim không cần bước này.
// Dùng: node three-src/build.mjs <thư mục có node_modules/three và node_modules/esbuild>
import {createRequire} from 'node:module';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const deps = resolve(process.argv[2] || join(here, '../../../work/2026-12-19-pro/src/teardown'));
const esbuild = createRequire(join(deps, 'package.json'))('esbuild');
const r = await esbuild.build({
  entryPoints: [join(here, 'index.js')], bundle: true, minify: true, format: 'iife', globalName: 'Teardown3D', target: 'es2022', legalComments: 'none',
  outfile: join(here, '../assets/vendor/teardown3d/teardown3d.min.js'), nodePaths: [join(deps, 'node_modules')], metafile: true,
  banner: {js: '/* three.js (MIT, three.js authors) + teardown stage (MIT, elvarofficial + whaleyxbt) + SoKinL. Nguồn: three-src/ */'},
});
for (const [f, o] of Object.entries(r.metafile.outputs)) console.log(f, Math.round(o.bytes / 1024), 'KB');
