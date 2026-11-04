#!/usr/bin/env bash
# selftest-src.sh — Kiểm chứng luồng ghép footage thật vào timeline (Studio v2.1)
# Luồng: Sinh voice TTS -> ghép fake-raw.mp4 -> run.py --src --offline -> export overlay-check.jpg -> QC ffprobe
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
KIT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
WORKSPACE="$(cd "$KIT_DIR/.." && pwd)"
OUT_DIR="$SCRIPT_DIR/out/selftest-src"
WORK_DIR="$SCRIPT_DIR/work"

echo "========================================================================"
echo "▶ BẮT ĐẦU SELFTEST-SRC: Video Kit VN v2.1 Footage + Overlay"
echo "========================================================================"
echo "  • Thư mục script:  $SCRIPT_DIR"
echo "  • Thư mục đầu ra:  $OUT_DIR"
echo "  • Thư mục tạm:     $WORK_DIR"
echo "  • Thời gian:       $(date)"

# Chuẩn bị thư mục sạch sẽ
rm -rf "$OUT_DIR" "$WORK_DIR"
mkdir -p "$OUT_DIR" "$WORK_DIR"

# 1. Sinh giọng: tts-vi.sh --text "..." 5 câu -> vo.wav
echo ""
echo "[1/4] Đang sinh giọng đọc tiếng Việt (5 câu) bằng VieNeu..."
TTS_SCRIPT="$HOME/.claude/skills/ds-tao-video/scripts/tts-vi.sh"
TEXT="Video Kit VN phiên bản hai chấm một.
Tự động ghép footage thật người nói vào khung hình chín mười sáu.
Lớp phủ đồ họa và phụ đề tự động hiển thị sắc nét bên trên.
Nhận diện giọng nói chuẩn xác bằng mô hình Whisper cục bộ.
Sản xuất video chất lượng cao mà không cần kỹ năng dựng phức tạp."

bash "$TTS_SCRIPT" --text "$TEXT" --out "$WORK_DIR/vo"

if [ ! -f "$WORK_DIR/vo.wav" ]; then
  echo "✗ THẤT BẠI: Không tạo được $WORK_DIR/vo.wav" >&2
  exit 1
fi
echo "✓ Đã sinh audio giọng đọc: $WORK_DIR/vo.wav"

# 2. Sinh footage giả: ffmpeg -f lavfi -i "testsrc2=size=1080x1920:rate=30:duration=14" -i vo.wav -shortest work/fake-raw.mp4
echo ""
echo "[2/4] Đang sinh footage giả lập 1080x1920 chứa audio giọng nói..."
ffmpeg -y \
  -f lavfi -i "testsrc2=size=1080x1920:rate=30:duration=14" \
  -i "$WORK_DIR/vo.wav" \
  -shortest \
  -c:v libx264 -preset ultrafast -pix_fmt yuv420p \
  -c:a aac -ar 48000 \
  "$WORK_DIR/fake-raw.mp4"

if [ ! -f "$WORK_DIR/fake-raw.mp4" ]; then
  echo "✗ THẤT BẠI: Không tạo được $WORK_DIR/fake-raw.mp4" >&2
  exit 1
fi
echo "✓ Đã tạo footage giả lập: $WORK_DIR/fake-raw.mp4"

# 3. python3 studio/run.py --src work/fake-raw.mp4 --style bang-kem --out out/selftest-src --offline
echo ""
echo "[3/4] Đang thực thi studio/run.py --src work/fake-raw.mp4 --offline..."
python3 "$SCRIPT_DIR/run.py" \
  --src "$WORK_DIR/fake-raw.mp4" \
  --style bang-kem \
  --out "$OUT_DIR" \
  --offline

# 4. Xuất out/selftest-src/overlay-check.jpg = frame ở giây 5
echo ""
echo "[4/4] Đang xuất ảnh kiểm chứng overlay tại giây thứ 5..."
ffmpeg -y -ss 00:00:05.000 -i "$OUT_DIR/master.mp4" -vframes 1 -q:v 2 "$OUT_DIR/overlay-check.jpg"

# Dọn dẹp thư mục tạm work/ sau khi hoàn tất
rm -rf "$WORK_DIR"
echo "✓ Đã dọn dẹp thư mục tạm work/"

echo ""
echo "------------------------------------------------------------------------"
echo "▶ Kiểm tra các tiêu chuẩn đầu ra (Acceptance & QC):"

# Kiểm tra 1: File master.mp4 tồn tại
if [ ! -f "$OUT_DIR/master.mp4" ]; then
  echo "✗ THẤT BẠI: Không tìm thấy $OUT_DIR/master.mp4" >&2
  exit 1
fi
echo "✓ [PASS] File master.mp4 tồn tại"

# Kiểm tra 2: ffprobe kiểm tra thông số video
VIDEO_INFO=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$OUT_DIR/master.mp4")
echo "  -> Thông số video ffprobe: $VIDEO_INFO"
if ! echo "$VIDEO_INFO" | grep -q '^1080,1920,30'; then
  echo "✗ THẤT BẠI: Thông số video không khớp '^1080,1920,30' (Hiện tại: $VIDEO_INFO)" >&2
  exit 1
fi
echo "✓ [PASS] Độ phân giải và framerate đạt chuẩn: 1080x1920 @ 30fps"

# Kiểm tra 3: File overlay-check.jpg tồn tại
if [ ! -f "$OUT_DIR/overlay-check.jpg" ]; then
  echo "✗ THẤT BẠI: Không tìm thấy $OUT_DIR/overlay-check.jpg" >&2
  exit 1
fi
echo "✓ [PASS] File ảnh overlay-check.jpg tồn tại"

echo "========================================================================"
echo "★ TẤT CẢ CÁC KIỂM TRA QC CỦA SELFTEST-SRC ĐỀU ĐẠT CHUẨN (PASS 100%)"
echo "  • Video master:    $OUT_DIR/master.mp4"
echo "  • Overlay check:   $OUT_DIR/overlay-check.jpg"
echo "  • Thông số video:  $VIDEO_INFO"
echo "========================================================================"
exit 0
