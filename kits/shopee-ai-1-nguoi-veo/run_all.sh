#!/usr/bin/env bash
# run_all.sh — Chạy trọn gói 1 lệnh trên máy Mac của anh:
# 1. Cài đặt / kiểm tra VieNeu-TTS (giọng Hải Đăng / Thanh Bình)
# 2. Sinh giọng đọc Tiếng Việt cho 6 cảnh kịch bản Shopee 45s
# 3. Gọi Google Flow / Veo 3.1 Fast (gflow) sinh 6 clip người thật 9:16
# 4. Ghép toàn bộ thành video hoàn chỉnh out/master-9x16.mp4 chuẩn -14 LUFS
set -euo pipefail
cd "$(dirname "$0")"

echo "=== BƯỚC 1: KIỂM TRA / CÀI ĐẶT GIỌNG ĐỌC VIENEU-TTS ==="
if ! python3 ../chom-chom-long-khanh-45k-kg/scripts/setup-vieneu.py --check >/dev/null 2>&1; then
  echo "Đang cài đặt môi trường VieNeu-TTS (~1.1GB, chạy 1 lần duy nhất)..."
  python3 ../chom-chom-long-khanh-45k-kg/scripts/setup-vieneu.py
fi

echo "=== BƯỚC 2: TẠO GIỌNG ĐỌC TIẾNG VIỆT (VOICEOVER) CHO 6 CẢNH ==="
bash scripts/generate_vo_mac.sh

echo "=== BƯỚC 3: GỌI GOOGLE FLOW / VEO 3.1 SINH 6 CẢNH NGƯỜI THẬT ==="
bash scripts/generate_veo_flow.sh

echo "=== BƯỚC 4: GHÉP VIDEO + VOICEOVER + NHẠC NỀN CHUẨN -14 LUFS ==="
bash scripts/assemble_final.sh
