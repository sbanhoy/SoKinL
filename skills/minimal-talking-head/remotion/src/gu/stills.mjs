// gu-kit · stills.mjs — xuất nhiều ẢNH TĨNH với một lần bundle (không render mp4).
// Chạy trong remotion/:  node src/gu/stills.mjs <CompId>:<khung>[,<khung>…] …   → out/gu/<CompId>-f<khung>.png
// Khung ghi "mid" = giữa composition, "last" = khung cuối.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const jobs = process.argv.slice(2);
if (!jobs.length) {
  console.error('Thiếu tham số, vd: Gallery-SpeechBlock:8,mid');
  process.exit(2);
}
// 09/12: dau ra + public nam trong job (source render/job_env.sh truoc -> JO, JP); khong ghi vao thu muc skill.
if (!process.env.JO || !process.env.JP) { console.error('Thieu JO/JP: chay "source ../render/job_env.sh" voi JOB_DIR=work/<ngay>-<viec>'); process.exit(2); }
const OUT = process.env.JO;
const publicDir = process.env.JP;
fs.mkdirSync(path.join(OUT, 'gu'), {recursive: true});
const t0 = Date.now();
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir});
console.log(`bundle ${((Date.now() - t0) / 1000).toFixed(1)} s`);
let fail = 0;
for (const job of jobs) {
  const [id, list = 'mid'] = job.split(':');
  try {
    const composition = await selectComposition({serveUrl, id});
    for (const f of list.split(',')) {
      const frame = f === 'mid' ? Math.floor(composition.durationInFrames / 2) : f === 'last' ? composition.durationInFrames - 1 : Number(f);
      const t = Date.now();
      const logs = [];
      await renderStill({
        composition, serveUrl, frame, output: path.join(OUT, 'gu', `${id}-f${frame}.png`),
        onBrowserLog: (l) => {
          if ((l.text ?? '').startsWith('gu-kit ') || l.type === 'error') logs.push(l.text);
        },
      });
      console.log(`OK ${id} f${frame} ${((Date.now() - t) / 1000).toFixed(1)} s${logs.length ? '\n   ' + [...new Set(logs)].join('\n   ') : ''}`);
    }
  } catch (e) {
    fail++;
    console.log(`LOI ${job}: ${String(e && e.message ? e.message : e).split('\n')[0]}`);
  }
}
console.log(`xong ${((Date.now() - t0) / 1000).toFixed(1)} s, lỗi ${fail}`);
process.exit(fail ? 1 : 0);
