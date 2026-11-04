#!/usr/bin/env node
// Cutout Packshot: Tách nền ảnh sản phẩm phần cứng sang PNG trong suốt (alpha channel)
// Hỗ trợ rembg (nếu có trên máy), fallback Pillow (PIL) flood-fill/chroma theo 4 góc hoặc ffmpeg colorkey.
// Không gọi bất kỳ API đám mây trả tiền nào.
//
// Sử dụng:
//   node scripts/cutout-packshot.mjs [input-image] [--id=neural-core] [--out=public/packshot/<id>.png]

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

// Helper parse CLI arguments
const parseArgs = () => {
  const args = { _: [] };
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith('--')) {
      const [k, v] = arg.slice(2).split('=');
      args[k] = v ?? true;
    } else {
      args._.push(arg);
    }
  }
  return args;
};

const args = parseArgs();
const customId = args.id || (args._[0] ? basename(args._[0]).replace(/\.[^.]+$/, '') : 'device-core');
let inputPath = args._[0] ? resolve(process.cwd(), args._[0]) : null;

const publicDir = join(root, 'public/packshot');
const templatePublicDir = join(root, 'template/public/packshot');
const dataDir = join(root, 'data');
const templateDataDir = join(root, 'template/data');

mkdirSync(publicDir, { recursive: true });
mkdirSync(templatePublicDir, { recursive: true });
mkdirSync(dataDir, { recursive: true });
mkdirSync(templateDataDir, { recursive: true });

const targetFileName = `${customId}.png`;
const primaryOutPath = join(publicDir, targetFileName);
const templateOutPath = join(templatePublicDir, targetFileName);

// Nếu không truyền ảnh đầu vào, tạo hoặc sử dụng ảnh mẫu giả định cho sản phẩm công nghệ
if (!inputPath || !existsSync(inputPath)) {
  const samplePath = join(dataDir, 'sample-raw-device.png');
  console.log(`> Không có ảnh đầu vào chỉ định, tạo ảnh mẫu phần cứng tại: ${samplePath}`);
  
  // Tạo ảnh linh kiện phần cứng trên nền trắng chuẩn bằng Python PIL
  const pyGenCode = `
from PIL import Image, ImageDraw
import math

w, h = 1200, 1200
# Nền trắng phẳng chuẩn studio
im = Image.new('RGB', (w, h), (255, 255, 255))
d = ImageDraw.Draw(im)

# Vẽ khung thân thiết bị kim loại bo góc
body_box = [250, 200, 950, 1000]
d.rounded_rectangle(body_box, radius=80, fill=(28, 34, 44), outline=(70, 85, 110), width=8)

# Vẽ cụm chip trung tâm vi xử lý SoC
chip_box = [420, 420, 780, 780]
d.rounded_rectangle(chip_box, radius=30, fill=(15, 20, 26), outline=(0, 245, 212), width=6)

# Vẽ các đường mạch vàng và tản nhiệt
for i in range(12):
    y = 450 + i * 26
    d.line([(320, y), (410, y)], fill=(234, 179, 8), width=4)
    d.line([(790, y), (880, y)], fill=(234, 179, 8), width=4)

# Nhãn chip
d.rectangle([480, 560, 720, 640], fill=(0, 245, 212))
d.text((510, 585), "NEURAL CORE X1", fill=(10, 15, 20))

im.save('${samplePath}', 'PNG')
print('Generated sample device image')
`;
  execFileSync('python3', ['-c', pyGenCode]);
  inputPath = samplePath;
}

console.log(`> Bắt đầu xử lý tách nền cho: ${inputPath}`);
console.log(`> Đích đến: ${primaryOutPath}`);

let cutoutMethod = 'unknown';
let hasAlpha = false;

// 1. Kiểm tra nếu có rembg trên hệ thống
const hasRembg = (() => {
  try {
    const res = spawnSync('which', ['rembg'], { encoding: 'utf8' });
    return res.status === 0 && res.stdout.trim().length > 0;
  } catch {
    return false;
  }
})();

if (hasRembg) {
  console.log('> Phát hiện công cụ `rembg` cục bộ. Thực hiện tách nền bằng rembg...');
  try {
    const res = spawnSync('rembg', ['i', inputPath, primaryOutPath], { stdio: 'inherit' });
    if (res.status === 0 && existsSync(primaryOutPath)) {
      cutoutMethod = 'rembg-local';
    }
  } catch (err) {
    console.warn('  rembg gặp lỗi, chuyển sang fallback cục bộ:', err.message);
  }
}

// 2. Fallback: Sử dụng Python Pillow (PIL) phân tích màu 4 góc viền và tạo alpha mask
if (cutoutMethod === 'unknown') {
  console.log('> Sử dụng bộ giải thuật fallback: Pillow (PIL) 4-corner background sampling & flood-fill...');
  
  const pyCutoutCode = `
import sys
import json
from PIL import Image, ImageStat, ImageFilter

src = sys.argv[1]
dst = sys.argv[2]

im = Image.open(src).convert('RGBA')
w, h = im.size

# Lấy mẫu màu từ 4 góc viền ngoài (tỷ lệ 4%)
t = max(3, round(min(w, h) * 0.04))
corners = [
    im.crop((0, 0, t, t)),
    im.crop((w - t, 0, w, t)),
    im.crop((0, h - t, t, h)),
    im.crop((w - t, h - t, w, h))
]

# Trung bình màu của các góc
r_tot = g_tot = b_tot = 0
total_px = 0
for c in corners:
    for px in c.convert('RGB').getdata():
        r_tot += px[0]
        g_tot += px[1]
        b_tot += px[2]
        total_px += 1

bg_r = r_tot / total_px
bg_g = g_tot / total_px
bg_b = b_tot / total_px

# Tạo kênh alpha dựa trên khoảng cách Euclid tới màu nền
tolerance = 42.0
data = im.getdata()
new_data = []

for item in data:
    dist = ((item[0] - bg_r)**2 + (item[1] - bg_g)**2 + (item[2] - bg_b)**2)**0.5
    if dist < tolerance:
        new_data.append((item[0], item[1], item[2], 0))
    elif dist < tolerance + 18.0:
        # Làm mịn méo biên (feather edge)
        alpha = int(255 * (dist - tolerance) / 18.0)
        new_data.append((item[0], item[1], item[2], alpha))
    else:
        new_data.append(item)

im.putdata(new_data)

# Kiểm tra kênh alpha
alpha_channel = im.getchannel('A')
hist = alpha_channel.histogram()
has_alpha = hist[0] > 0 and sum(hist[1:]) > 0

im.save(dst, 'PNG')
print(json.dumps({"hasAlpha": has_alpha, "bg": [bg_r, bg_g, bg_b]}))
`;

  try {
    const res = spawnSync('python3', ['-c', pyCutoutCode, inputPath, primaryOutPath], {
      encoding: 'utf8',
    });
    if (res.status === 0 && existsSync(primaryOutPath)) {
      cutoutMethod = 'pil-corner-chroma';
      const parsed = JSON.parse(res.stdout.trim().split('\n').pop());
      hasAlpha = parsed.hasAlpha;
    } else {
      console.error('Python fallback thất bại:', res.stderr);
    }
  } catch (e) {
    console.warn('Python fallback lỗi:', e.message);
  }
}

// 3. Fallback cuối cùng: ffmpeg colorkey nếu python chưa xuất alpha
if (cutoutMethod === 'unknown' || !hasAlpha) {
  console.log('> Sử dụng fallback ffmpeg colorkey...');
  try {
    execFileSync('ffmpeg', [
      '-y',
      '-i', inputPath,
      '-vf', 'colorkey=0xFFFFFF:0.18:0.06',
      primaryOutPath,
    ]);
    cutoutMethod = 'ffmpeg-colorkey';
  } catch (e) {
    console.error('ffmpeg colorkey lỗi:', e.message);
  }
}

// 4. Kiểm định alpha channel bằng ffprobe/Pillow
try {
  const ffprobeOut = execFileSync('ffprobe', [
    '-v', 'error',
    '-select_streams', 'v:0',
    '-show_entries', 'stream=pix_fmt',
    '-of', 'default=noprint_wrappers=1:nokey=1',
    primaryOutPath,
  ], { encoding: 'utf8' }).trim();
  
  if (ffprobeOut.includes('alpha') || ffprobeOut.includes('rgba')) {
    hasAlpha = true;
  }
} catch {}

// Đồng bộ sang thư mục template/public/packshot
if (existsSync(primaryOutPath)) {
  const buffer = readFileSync(primaryOutPath);
  writeFileSync(templateOutPath, buffer);
}

// Ghi nhận manifest vào data/packshot.json và template/data/packshot.json
const manifestEntry = {
  id: customId,
  source: inputPath,
  output: `public/packshot/${targetFileName}`,
  cutoutMethod,
  hasAlpha,
  processedAt: new Date().toISOString(),
};

let manifest = [];
const manifestPath = join(dataDir, 'packshot.json');
const templateManifestPath = join(templateDataDir, 'packshot.json');

if (existsSync(manifestPath)) {
  try {
    const existing = JSON.parse(readFileSync(manifestPath, 'utf8'));
    manifest = Array.isArray(existing) ? existing : [existing];
  } catch {}
}

// Cập nhật hoặc thêm mới
manifest = manifest.filter((item) => item.id !== customId);
manifest.push(manifestEntry);

const manifestJson = JSON.stringify(manifest, null, 2);
writeFileSync(manifestPath, manifestJson, 'utf8');
writeFileSync(templateManifestPath, manifestJson, 'utf8');

console.log('✓ Hoàn thành tách nền packshot:');
console.log(`  - File: ${primaryOutPath}`);
console.log(`  - Phương pháp: ${cutoutMethod}`);
console.log(`  - Alpha channel: ${hasAlpha ? 'true (trong suốt)' : 'false'}`);
console.log(`  - Manifest: ${manifestPath}`);

if (!hasAlpha) {
  console.error('CẢNH BÁO: Không phát hiện kênh alpha trong file xuất xưởng.');
  process.exit(1);
}
