#!/bin/bash
# run-v9.sh — render bản v9 crossfade đầy đủ + QC + đóng gói tên phiên bản.
# Chạy detached:  nohup bash engine4/run-v9.sh > /tmp/v9-run.log 2>&1 &
set -euo pipefail
cd "$(dirname "$0")/.."          # → kit-life-problem-9x16
KIT=$(pwd)
ID=life-problem-metro-dab17194-011126
OUT=$KIT/out/v9-ml
PUB=$KIT/../out/life-problem

echo "[v9] $(date '+%H:%M:%S') bắt đầu"
mkdir -p "$OUT" "$PUB/history"

# 1) giữ bản cũ trước khi ghi đè (§8: không bao giờ để mất bản cũ)
if [ -f "$PUB/$ID.mp4" ]; then
  cp "$PUB/$ID.mp4" "$PUB/history/${ID}__$(date +%Y%m%d-%H%M%S).mp4"
  echo "[v9] đã archive bản không hậu tố"
fi

# 2) âm thanh: dùng lại mix đã chuẩn hoá của v8 (cùng script, cùng take voice)
[ -f "$OUT/vo.wav" ] || cp out/v8-ml/mix.wav "$OUT/vo.wav"
[ -f "$OUT/captions.srt" ] || cp out/v8-ml/captions.srt "$OUT/captions.srt"
[ -f "$OUT/timeline.json" ] || cp out/v8-ml/timeline.json "$OUT/timeline.json"

# 3) render master (có preload tile cảnh xa)
node engine4/render5.mjs --out "$OUT" --fps 30
echo "[v9] $(date '+%H:%M:%S') render xong"

# 4) QC cứng
node engine/qc.mjs --out "$OUT" || echo "[v9] QC có mục FAIL — xem $OUT/qc-report.txt"
echo "[v9] $(date '+%H:%M:%S') QC xong"

# 5) đóng gói tên phiên bản: .v9-crossfade.mp4 (mốc so sánh) + bản không hậu tố (bản giao)
cp "$OUT/master.mp4"   "$PUB/$ID.v9-crossfade.mp4"
cp "$OUT/master.mp4"   "$PUB/$ID.mp4"
cp "$OUT/poster.jpg"   "$PUB/$ID.v9-poster.jpg"
cp "$OUT/qc.json"      "$PUB/$ID.v9-qc.json" 2>/dev/null || true
echo "[v9] $(date '+%H:%M:%S') DONE → $PUB/$ID.mp4"
