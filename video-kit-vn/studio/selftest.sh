#!/usr/bin/env bash
# selftest.sh — Tự kiểm chứng offline toàn diện cho Video Kit VN v2 Studio
# Luồng: Tự sinh script 6 câu tiếng Việt -> TTS -> run.py --offline -> kiểm tra artifact & chỉ số kỹ thuật.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
KIT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
WORKSPACE="$(cd "$KIT_DIR/.." && pwd)"
OUT_DIR="$SCRIPT_DIR/out/selftest"

echo "========================================================================"
echo "▶ BẮT ĐẦU SELFTEST: Video Kit VN v2 Studio (Chế độ Offline)"
echo "========================================================================"
echo "  • Thư mục script:  $SCRIPT_DIR"
echo "  • Thư mục đầu ra:  $OUT_DIR"
echo "  • Thời gian:       $(date)"

# Chuẩn bị thư mục đầu ra sạch sẽ
mkdir -p "$OUT_DIR"

# 1. Tự sinh script 6 câu tiếng Việt giàu giá trị và có số liệu
SCRIPT_FILE="$OUT_DIR/script.txt"
cat << 'EOF' > "$SCRIPT_FILE"
Video Kit VN phiên bản hai chấm không.
Tự động biến kịch bản thành video chín mười sáu hoàn chỉnh.
Sản xuất nội dung chất lượng cao mà không cần biết viết code.
Tiết kiệm tám mươi phần trăm thời gian dựng video mỗi tuần.
Xuất thẳng dự án CapCut đa tầng để người dùng tùy biến tức thì.
Bắt đầu xây dựng kênh video ngắn chuyên nghiệp ngay hôm nay.
EOF

echo "✓ Đã chuẩn bị kịch bản mẫu 6 câu tiếng Việt:"
cat "$SCRIPT_FILE"
echo "------------------------------------------------------------------------"

# 2. Thực thi run.py ở chế độ --offline
echo "▶ Đang chạy run.py --offline..."
python3 "$SCRIPT_DIR/run.py" \
  --script "$SCRIPT_FILE" \
  --style bang-kem \
  --hook number-slam \
  --title stamp-hard \
  --out "$OUT_DIR" \
  --offline

echo "------------------------------------------------------------------------"
echo "▶ Kiểm tra các tiêu chuẩn đầu ra (Acceptance & QC):"

# Kiểm tra 1: File master.mp4 tồn tại
if [ ! -f "$OUT_DIR/master.mp4" ]; then
  echo "✗ THẤT BẠI: Không tìm thấy $OUT_DIR/master.mp4" >&2
  exit 1
fi
echo "✓ [PASS] File master.mp4 tồn tại"

# Kiểm tra 2: Độ phân giải và framerate 1080x1920 @ 30fps
VIDEO_INFO=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$OUT_DIR/master.mp4")
echo "  -> Thông số video ffprobe: $VIDEO_INFO"
if ! echo "$VIDEO_INFO" | grep -q '^1080,1920,30'; then
  echo "✗ THẤT BẠI: Thông số video không khớp '^1080,1920,30' (Hiện tại: $VIDEO_INFO)" >&2
  exit 1
fi
echo "✓ [PASS] Độ phân giải và framerate đạt chuẩn: 1080x1920 @ 30fps"

# Kiểm tra 3: Thời lượng video >= 10s
DUR=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$OUT_DIR/master.mp4")
echo "  -> Thời lượng video: ${DUR}s"
python3 -c "dur = float('$DUR'); assert dur >= 10.0, f'Thời lượng {dur}s < 10s'; print(f'✓ [PASS] Thời lượng video {dur:.2f}s >= 10s')"

# Kiểm tra 4: File edl.json tồn tại và hợp lệ
if [ ! -f "$OUT_DIR/edl.json" ]; then
  echo "✗ THẤT BẠI: Không tìm thấy $OUT_DIR/edl.json" >&2
  exit 1
fi
python3 -c "
import json
d = json.load(open('$OUT_DIR/edl.json'))
assert d.get('duration', 0) > 0, 'EDL thiếu duration'
assert len(d.get('segments', [])) >= 2, 'EDL quá ít segments'
print('✓ [PASS] edl.json hợp lệ với', len(d['segments']), 'segments')
"

# Kiểm tra 5: CapCut draft_content.json tồn tại và có >= 2 tracks
DRAFT_JSON="$OUT_DIR/capcut/draft_content.json"
if [ ! -f "$DRAFT_JSON" ]; then
  echo "✗ THẤT BẠI: Không tìm thấy $DRAFT_JSON" >&2
  exit 1
fi
python3 -c "import json;d=json.load(open('$DRAFT_JSON'));assert len(d['tracks'])>=2;print('draft ok (tracks count: ' + str(len(d['tracks'])) + ')')"

# Kiểm tra 6: Dung lượng thư mục studio/ <= 150MB
STUDIO_SIZE_MB=$(du -sm "$SCRIPT_DIR" | cut -f1)
echo "  -> Tổng dung lượng thư mục studio/: ${STUDIO_SIZE_MB}MB"
if [ "$STUDIO_SIZE_MB" -gt 150 ]; then
  echo "✗ THẤT BẠI: Thư mục studio/ vượt quá giới hạn 150MB (${STUDIO_SIZE_MB}MB)" >&2
  exit 1
fi
echo "✓ [PASS] Dung lượng studio/ (${STUDIO_SIZE_MB}MB) <= 150MB"

echo "========================================================================"
echo "★ TẤT CẢ CÁC KIỂM TRA QC ĐỀU ĐẠT CHUẨN (PASS 100%)"
echo "========================================================================"
exit 0
