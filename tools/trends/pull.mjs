// Kéo + lọc tín hiệu xu hướng cho kênh "Kin" (AI + tiền bạc). Task trends-pull-2611.
// Chỉ ĐỌC nguồn công khai, không cần khoá API, không đăng nhập, không cào TikTok.
// CLI: node tools/trends/pull.mjs [--fixture <dir>] [--out <dir>] [--date YYYY-MM-DD]

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { SOURCES, parseArgs, validDate, buildDoc, summaryLine } from './build.mjs';
import { loadSource } from './fetch.mjs';

const DEFAULT_OUT = '.agents/state/trends';

function writeAtomic(outDir, date, doc) {
  fs.mkdirSync(outDir, { recursive: true });
  const tmp = path.join(outDir, `.${date}.json.tmp-${process.pid}`);
  const final = path.join(outDir, `${date}.json`);
  fs.writeFileSync(tmp, `${JSON.stringify(doc, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, final);
  return final;
}

export async function run(opts, log = process) {
  const mode = opts.fixture ? 'fixture' : 'live';
  const results = [];
  for (const src of SOURCES) {
    results.push({ src, res: await loadSource(src, opts) });
  }

  const total = results.reduce((n, r) => n + (r.res.status === 'ok' ? r.res.count : 0), 0);
  if (total === 0) {
    const why = results.map((r) => `${r.src.id}=${r.res.status}`).join(' ');
    log.stderr.write(`trends: không nguồn nào có item (${why}); không ghi file.\n`);
    return 1;
  }

  const doc = buildDoc({ date: opts.date, mode, results });
  const file = writeAtomic(opts.out ?? DEFAULT_OUT, opts.date, doc);
  log.stdout.write(`${summaryLine(doc)}\n`);
  log.stdout.write(`trends: ghi ${file}\n`);
  return 0;
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (e) {
    process.stderr.write(`trends: ${e.message}\n`);
    return 2;
  }
  if (opts.help) {
    process.stdout.write(
      'Dùng: node tools/trends/pull.mjs [--fixture <dir>] [--out <dir>] [--date YYYY-MM-DD]\n',
    );
    return 0;
  }
  if (!validDate(opts.date)) {
    process.stderr.write(`trends: --date sai dạng (cần YYYY-MM-DD): ${opts.date}\n`);
    return 2;
  }
  return await run(opts);
}

// Chỉ tự chạy khi là entrypoint (để test import được mà không chạy CLI).
// So sánh inode thay vì chuỗi đường dẫn: an toàn với symlink và dấu cách trong tên thư mục.
function isEntrypoint() {
  if (!process.argv[1]) return false;
  try {
    const self = fs.statSync(fileURLToPath(import.meta.url));
    const argv = fs.statSync(path.resolve(process.argv[1]));
    return self.dev === argv.dev && self.ino === argv.ino;
  } catch {
    return false;
  }
}

if (isEntrypoint()) {
  main().then((code) => {
    process.exitCode = code;
  });
}

export { main };
