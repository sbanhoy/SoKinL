# Thư viện Component Hypit cho SoKinL AI Video Kit

Bộ thư viện component tái sử dụng trên nền tảng Hypit (HTML/CSS animation, 1080×1920, 30fps) phục vụ sản xuất video ngắn tech-brief & option-compare.

## 1. Cấu trúc thư mục
- `tokens.json`: Thiết lập màu chuẩn SoKinL AI (\`#52d6a4\`, \`#264a40\`, \`#ffc21a\`), font Be Vietnam Pro, safe zones.
- `packages/`: 12 component độc lập (\`src/\` + \`dist/\` + \`README.md\`):
  - 7 chuẩn hóa: \`hook\`, \`bar-compare\`, \`qam-grid\`, \`proof-card\`, \`three-cards\`, \`big-number\`, \`karaoke\`.
  - 5 mới: \`tree-branches\`, \`compare-table\`, \`verdict-stat\`, \`flow-steps\`, \`outro-cta\`.
- `bin/generate.mjs`: CLI chuyển đổi SRT / word-timing + plan.json thành SVML + SVRUN + SVS.
- `bin/qc.mjs`: Bộ công cụ QC tự động (LUFS −14±1, True Peak ≤ −1.5, black frames, ink caption, brand palette).
- `demo/`: Dự án mẫu demo end-to-end hoàn chỉnh.

## 2. Cách thêm component mới
1. Tạo thư mục trong \`packages/<tên-component>/\`.
2. Khởi tạo \`package.json\` (\`@sokinl/<tên-component>\`), \`tsconfig.json\`, \`README.md\`.
3. Viết \`src/activation.ts\` (surface handler nhận props và temporal window) & \`src/render.ts\` (HTML/CSS + loop frame tính theo \`t\`, \`duration\`, \`progress\`).
4. Build ra dist: \`tsc -p packages/<tên-component>\`.
5. Đăng ký alias trong \`bin/generate.mjs\` nếu cần alias đặc biệt.

## 3. Tạo video mới trong 3 lệnh (chạy trong thư mục `demo/`)
```bash
# Di chuyển vào thư mục demo/
cd demo

# Bước 1: Sinh project SVML từ SRT và kế hoạch cảnh
node ../bin/generate.mjs --srt assets/captions.srt --plan plan-demo.json --audio assets/audio-demo.m4a --out author.svml

# Bước 2: Build render video bằng Hypit (headless Chromium)
./node_modules/.bin/hypit build author.svrun --runtime hypit.runtime.json --follow && ./node_modules/.bin/hypit get $(cat .hypit/results/latest) --output final.video --to output/final.mp4

# Bước 3: Kiểm tra chất lượng tự động (QC)
node ../bin/qc.mjs --video output/final.mp4 --srt assets/captions.srt
```

## 4. Giới hạn hiện tại
- Typography: Tránh dùng \`typo:Stroke\`/\`typo:Shadow\` của Hypit XML; luôn dùng HTML/CSS styling để tránh phủ đen font.
- Karaoke timing: Nếu chỉ có SRT, hệ thống tự chia theo tỉ lệ ký tự (in cảnh báo stderr). Khuyến nghị dùng TTS word-level timings (\`--words\`) cho video sản xuất chính thức.
- Concurrency: Khuyến nghị giữ lock render \`agentvid-kits-2026-10/.claims/render\` tránh xung đột tài nguyên GPU/Chromium.
