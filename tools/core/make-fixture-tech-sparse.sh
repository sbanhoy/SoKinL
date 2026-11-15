#!/bin/bash
# make-fixture-tech-sparse.sh — dựng lại project mẫu "bảng mỏng" cho check-overlays4.mjs (Claude, 15/11/2026).
# Lấy mẫu gốc kits/tech-brief-wifi7-9x16 (giọng + căn thời gian sẵn có), thay storyboard bằng bản mỏng cố định
# .agents/fixtures/tech-sparse-storyboard.json (2 mục/khung, như LLM viết sau Đợt 2C), rồi build-timeline.
# Thư mục ra (kits/fixture-tech-sparse-9x16) nằm trong .gitignore; tiền tố fixture- làm studio ẩn nó khỏi danh sách khách.
set -euo pipefail
export PATH=/opt/homebrew/bin:$PATH
WS="$(cd "$(dirname "$0")/../.." && pwd)"
SRC="$WS/kits/tech-brief-wifi7-9x16"
DST="$WS/kits/fixture-tech-sparse-9x16"
rsync -a --delete --exclude out --exclude renders --exclude snapshots --exclude review "$SRC/" "$DST/"
cp "$WS/.agents/fixtures/tech-sparse-storyboard.json" "$DST/data/storyboard.json"
cd "$DST" && node scripts/build-timeline.mjs | grep -E "storyboard|captions"
echo "OK $DST"
