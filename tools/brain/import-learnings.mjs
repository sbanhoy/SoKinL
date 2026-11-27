#!/usr/bin/env node
// import-learnings.mjs — nhập bài học thật vào kho nhớ ECC (P3.3, 27/11/2026).
//
// Nguồn:
//   1. mọi learnings.md dưới --root: mỗi dòng bắt đầu "- " là một mục
//   2. <root>/.agents/evolve/LEDGER.md: mỗi khối "## " là một mục
//   3. <memory-dir>/*.md trừ MEMORY.md: mỗi file một mục, thân sau frontmatter
//
// Khử trùng bằng sha256 văn bản chuẩn hoá; mục giống khoá thì bỏ (chỉ đếm, không in).
// Lưu qua tools/brain/ecc.sh để thừa hưởng ECC_MEMORY_PROJECT_ROOT.
//
// Dùng: node tools/brain/import-learnings.mjs [--root <ws>] [--memory-dir <dir>] [--dry] [--json]

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ECC_SH = path.join(HERE, 'ecc.sh');

const SKIP_DIRS = new Set(['node_modules', '.git', 'history', '_archive', '.ecc']);
const KEY_SHAPES = [
  /sk-[A-Za-z0-9]{12,}/,
  /Bearer\s+[A-Za-z0-9._\-+/=]{12,}/,
  /ghp_[A-Za-z0-9]{12,}/,
  /AKIA[0-9A-Z]{12,}/,
  /-----BEGIN/,
];

function parseArgs(argv) {
  const out = { root: process.cwd(), memoryDir: null, dry: false, json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--root') out.root = argv[++i];
    else if (a === '--memory-dir') out.memoryDir = argv[++i];
    else if (a === '--dry') out.dry = true;
    else if (a === '--json') out.json = true;
    else if (a === '--help' || a === '-h') {
      process.stdout.write('Dùng: import-learnings.mjs [--root <ws>] [--memory-dir <dir>] [--dry] [--json]\n');
      process.exit(0);
    } else {
      process.stderr.write(`import-learnings: bỏ qua đối số lạ ${a}\n`);
    }
  }
  out.root = path.resolve(out.root);
  out.memoryDir = path.resolve(
    out.memoryDir ||
      path.join(
        os.homedir(),
        '.claude',
        'projects',
        '-Users-luongthanhvanlong-VScode-Content-Creater',
        'memory',
      ),
  );
  return out;
}

function chuanHoa(text) {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

function bam(text) {
  return createHash('sha256').update(chuanHoa(text), 'utf8').digest('hex');
}

function giongKhoa(text) {
  return KEY_SHAPES.some((re) => re.test(text));
}

function motDong(text, max) {
  const s = text.replace(/\s+/g, ' ').trim();
  return s.length <= max ? s : s.slice(0, max).trimEnd();
}

// 1. learnings.md
function docLearnings(root) {
  const files = [];
  const walk = (dir) => {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (!SKIP_DIRS.has(e.name)) walk(full);
      } else if (e.isFile() && e.name === 'learnings.md') {
        files.push(full);
      }
    }
  };
  walk(root);
  const items = [];
  const nguon = new Set();
  for (const f of files) {
    nguon.add(f);
    let text;
    try {
      text = fs.readFileSync(f, 'utf8');
    } catch {
      continue;
    }
    for (const line of text.split('\n')) {
      if (!line.startsWith('- ')) continue;
      const body = line.slice(2).trim();
      if (!body) continue;
      items.push({ text: body, title: motDong(body, 80), tag: 'learnings' });
    }
  }
  return { items, files: nguon };
}

// 2. LEDGER.md: mỗi khối "## " là một mục
function docLedger(root) {
  const f = path.join(root, '.agents', 'evolve', 'LEDGER.md');
  const items = [];
  const nguon = new Set();
  let text;
  try {
    text = fs.readFileSync(f, 'utf8');
  } catch {
    return { items, files: nguon };
  }
  nguon.add(f);
  let cur = null;
  for (const line of text.split('\n')) {
    if (line.startsWith('## ')) {
      if (cur) items.push(cur);
      cur = { title: motDong(line.slice(3), 80), lines: [] };
    } else if (cur) {
      cur.lines.push(line);
    }
  }
  if (cur) items.push(cur);
  return {
    items: items
      .map((b) => {
        const body = b.lines.join('\n').trim();
        const text = body ? `${b.title}\n${body}` : b.title;
        return { text, title: b.title || motDong(body, 80), tag: 'ledger' };
      })
      .filter((b) => b.text.trim().length > 0),
    files: nguon,
  };
}

// 3. auto-memory
function docAutoMemory(memoryDir) {
  const items = [];
  const nguon = new Set();
  let names;
  try {
    names = fs.readdirSync(memoryDir);
  } catch {
    return { items, files: nguon };
  }
  for (const name of names.sort()) {
    if (!name.endsWith('.md') || name === 'MEMORY.md') continue;
    const f = path.join(memoryDir, name);
    let text;
    try {
      if (!fs.statSync(f).isFile()) continue;
      text = fs.readFileSync(f, 'utf8');
    } catch {
      continue;
    }
    nguon.add(f);
    let body = text;
    const fm = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/.exec(text);
    if (fm) body = text.slice(fm[0].length);
    body = body.trim();
    if (!body) continue;
    items.push({ text: body, title: motDong(body, 80), tag: 'auto-memory' });
  }
  return { items, files: nguon };
}

function chayEcc(args, input) {
  const r = spawnSync('bash', [ECC_SH, ...args], {
    input: input === undefined ? '' : input,
    encoding: 'utf8',
    env: process.env,
  });
  return { ok: r.status === 0, status: r.status, stderr: (r.stderr || '').trim() };
}

// Tra bằng `memory search --json` rồi so tag: output text của ECC không in tag,
// nên chỉ dựa vào text sẽ không thấy mục đã có.
function daCoTrongKho(tag) {
  const r = spawnSync('bash', [ECC_SH, 'memory', 'search', tag, '--scope', 'project', '--limit', '5', '--json'], {
    encoding: 'utf8',
    env: process.env,
  });
  if (r.status !== 0) return false;
  let j;
  try {
    j = JSON.parse(r.stdout || '{}');
  } catch {
    return false;
  }
  const results = Array.isArray(j.results) ? j.results : [];
  return results.some((x) => {
    const tags = x && x.memory && Array.isArray(x.memory.tags) ? x.memory.tags : [];
    return tags.includes(tag);
  });
}

function main() {
  const opt = parseArgs(process.argv.slice(2));
  const seen = new Set();
  const ketQua = { nguon: 0, muc: 0, trung: 0, khoa: 0, da_luu: 0, loi: 0 };
  const nguonFiles = new Set();
  const all = [];

  const a = docLearnings(opt.root);
  const b = docLedger(opt.root);
  const c = docAutoMemory(opt.memoryDir);
  for (const part of [a, b, c]) {
    for (const f of part.files) nguonFiles.add(f);
    all.push(...part.items);
  }
  ketQua.nguon = nguonFiles.size;

  for (const item of all) {
    ketQua.muc += 1;
    if (giongKhoa(item.text)) {
      ketQua.khoa += 1;
      continue;
    }
    const h = bam(item.text);
    if (seen.has(h)) {
      ketQua.trung += 1;
      continue;
    }
    seen.add(h);
    const tag = `h-${h.slice(0, 8)}`;
    if (daCoTrongKho(tag)) {
      ketQua.trung += 1;
      continue;
    }
    if (opt.dry) continue;
    const args = [
      'memory',
      'save',
      '--scope',
      'project',
      '--kind',
      'lesson',
      '--title',
      item.title,
      '--tag',
      'import',
      '--tag',
      tag,
      '--tag',
      item.tag,
      '--source-harness',
      'sokinl',
      '--stdin',
    ];
    const r = chayEcc(args, item.text);
    if (r.ok) ketQua.da_luu += 1;
    else {
      ketQua.loi += 1;
      process.stderr.write(`import-learnings: lỗi lưu "${item.title}" (exit ${r.status}): ${r.stderr.slice(0, 200)}\n`);
    }
  }

  if (opt.json) {
    process.stdout.write(
      `${JSON.stringify({
        nguon: ketQua.nguon,
        muc: ketQua.muc,
        trung: ketQua.trung,
        khoa: ketQua.khoa,
        da_luu: opt.dry ? 0 : ketQua.da_luu,
      })}\n`,
    );
  } else {
    process.stdout.write(
      `nguon=${ketQua.nguon} muc=${ketQua.muc} trung=${ketQua.trung} khoa=${ketQua.khoa} ` +
        `da_luu=${opt.dry ? 0 : ketQua.da_luu} loi=${ketQua.loi}${opt.dry ? ' (dry)' : ''}\n`,
    );
  }
  return 0;
}

try {
  process.exitCode = main();
} catch (e) {
  process.stderr.write(`import-learnings: ${e && e.message ? e.message : e}\n`);
  process.exitCode = 1;
}
