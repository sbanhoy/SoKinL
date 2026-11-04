#!/usr/bin/env node
// new-project.mjs: Khởi tạo một dự án video app-teardown mới
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

const targetDir = process.argv[2];
if (!targetDir) {
  console.log('Cách dùng: node new-project.mjs <đường-dẫn-thư-mục-mới>');
  process.exit(1);
}

const dest = resolve(process.cwd(), targetDir);
if (existsSync(dest)) {
  console.error(`[ERROR] Thư mục đã tồn tại: ${dest}`);
  process.exit(1);
}

mkdirSync(dest, { recursive: true });
cpSync(join(root, 'data'), join(dest, 'data'), { recursive: true });
cpSync(join(root, 'template'), join(dest, 'template'), { recursive: true });
cpSync(join(root, 'scripts'), join(dest, 'scripts'), { recursive: true });
mkdirSync(join(dest, 'public'), { recursive: true });
mkdirSync(join(dest, 'out/qa'), { recursive: true });

console.log(`> Đã khởi tạo dự án app-teardown mới tại: ${dest}`);
