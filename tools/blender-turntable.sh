#!/usr/bin/env bash
# ==============================================================================
# Pipeline Blender Headless Turntable (9:16 Vertical Video)
# ==============================================================================
# Trích xuất và tích hợp từ studio-groups/3d/dsh-blender-plugin
# Tự động kết xuất video xoay 360 độ (1080x1920 @ 30fps) cho mô hình 3D (.glb/.obj/.fbx)
# Đảm bảo cơ chế khóa render an toàn: agentvid-kits-2026-10/.claims/render
# ==============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
PY_GENERATOR="$WORKSPACE_ROOT/video-lib/blender/turntable_generator.py"
CLAIMS_DIR="$WORKSPACE_ROOT/agentvid-kits-2026-10/.claims"
LOCK_DIR="$CLAIMS_DIR/render"

# Default configuration
INPUT_MODEL=""
OUTPUT_VIDEO=""
FRAMES=150
FPS=30
RESOLUTION="1080x1920"
BACKGROUND="studio"
ENGINE="AUTO"
ELEVATION="15.0"
ORBIT="360.0"
DISTANCE_MULT="1.35"
DRY_RUN=0
LOCK_ACQUIRED=0

# ------------------------------------------------------------------------------
# Help text
# ------------------------------------------------------------------------------
show_help() {
  cat << 'EOF'
Cách dùng: tools/blender-turntable.sh [tùy chọn]

Tham số bắt buộc:
  --input, -i <path>         Đường dẫn file mô hình 3D (.glb, .gltf, .obj, .fbx, .stl)

Tùy chọn:
  --output, -o <path>        Đường dẫn video kết xuất (mặc định: ./out/<tên>_turntable.mp4)
  --frames, -f <int>         Số lượng khung hình (mặc định: 150 = 5 giây @ 30fps)
  --fps <int>                Tốc độ khung hình (mặc định: 30)
  --resolution, -r <WxH>     Độ phân giải khung hình dọc 9:16 (mặc định: 1080x1920)
  --background, -bg <mode>   Chế độ nền: studio | transparent | white | black | dark | mint (mặc định: studio)
  --engine <engine>          Bộ kết xuất: AUTO | EEVEE | CYCLES | WORKBENCH (mặc định: AUTO)
  --elevation <deg>          Góc cao độ camera (mặc định: 15.0 độ)
  --orbit <deg>              Tổng góc quay quỹ đạo (mặc định: 360.0 độ)
  --distance <mult>          Hệ số khoảng cách camera (mặc định: 1.35)
  --dry-run                  Kiểm tra tham số và mô phỏng khóa render (không gọi Blender)
  --help, -h                 Hiển thị hướng dẫn này

Ví dụ:
  tools/blender-turntable.sh --input assets/bottle.glb --output out/bottle_tt.mp4 --frames 150
  tools/blender-turntable.sh -i model.obj -o out/model.mov -bg transparent -r 1080x1920
EOF
}

# ------------------------------------------------------------------------------
# Safe Lock Acquisition & Release
# ------------------------------------------------------------------------------
release_lock() {
  local exit_code=$?
  if [ "$LOCK_ACQUIRED" -eq 1 ]; then
    echo "[blender-turntable] Đang giải phóng render lock: $LOCK_DIR" >&2
    rm -f "$LOCK_DIR/pid" "$LOCK_DIR/info.json" 2>/dev/null || true
    rmdir "$LOCK_DIR" 2>/dev/null || rm -rf "$LOCK_DIR" 2>/dev/null || true
    LOCK_ACQUIRED=0
    echo "[blender-turntable] Đã giải phóng render lock hoàn tất." >&2
  fi
  exit "$exit_code"
}

trap release_lock EXIT INT TERM HUP

acquire_lock() {
  local max_wait=60
  local waited=0

  mkdir -p "$CLAIMS_DIR"

  while ! mkdir "$LOCK_DIR" 2>/dev/null; do
    # Check if lock is stale
    if [ -f "$LOCK_DIR/pid" ]; then
      local holder_pid
      holder_pid="$(cat "$LOCK_DIR/pid" 2>/dev/null || echo "")"
      if [ -n "$holder_pid" ] && ! kill -0 "$holder_pid" 2>/dev/null; then
        echo "[blender-turntable] Phát hiện lock cũ từ tiến trình đã chết (PID: $holder_pid). Thu hồi lock..." >&2
        rm -rf "$LOCK_DIR"
        continue
      fi
    fi

    if [ "$waited" -ge "$max_wait" ]; then
      echo "[blender-turntable] LỖI: Render lock $LOCK_DIR đang bị chiếm bởi tác vụ khác. Hết thời gian chờ (${max_wait}s)." >&2
      exit 1
    fi

    echo "[blender-turntable] Render lock đang bận, chờ tác vụ trước giải phóng... (${waited}s/${max_wait}s)" >&2
    sleep 2
    waited=$((waited + 2))
  done

  # Record ownership
  echo "$$" > "$LOCK_DIR/pid"
  cat << JSON > "$LOCK_DIR/info.json"
{
  "pid": $$,
  "tool": "blender-turntable.sh",
  "started_at": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "input": "$INPUT_MODEL",
  "output": "$OUTPUT_VIDEO"
}
JSON

  LOCK_ACQUIRED=1
  echo "[blender-turntable] Đã chiếm render lock an toàn (PID: $$) tại: $LOCK_DIR" >&2
}

# ------------------------------------------------------------------------------
# Locate Blender Binary
# ------------------------------------------------------------------------------
find_blender() {
  # 1. Environment variable override
  if [ -n "${BLENDER_BIN:-}" ] && [ -x "$BLENDER_BIN" ]; then
    echo "$BLENDER_BIN"
    return 0
  fi
  if [ -n "${DSH_BLENDER_EXE:-}" ] && [ -x "$DSH_BLENDER_EXE" ]; then
    echo "$DSH_BLENDER_EXE"
    return 0
  fi

  # 2. Standard macOS Applications locations
  local mac_cands=(
    "/Applications/Blender.app/Contents/MacOS/Blender"
    "$HOME/Applications/Blender.app/Contents/MacOS/Blender"
  )
  for c in "${mac_cands[@]}"; do
    if [ -x "$c" ]; then
      echo "$c"
      return 0
    fi
  done

  # 3. Versioned macOS bundles (e.g. Blender 4.2.app, Blender 4.3.app)
  local versioned
  versioned="$(find /Applications "$HOME/Applications" -maxdepth 2 -iname "Blender*.app" 2>/dev/null | head -1 || true)"
  if [ -n "$versioned" ] && [ -x "$versioned/Contents/MacOS/Blender" ]; then
    echo "$versioned/Contents/MacOS/Blender"
    return 0
  fi

  # 4. PATH detection
  if command -v blender >/dev/null 2>&1; then
    command -v blender
    return 0
  fi

  # 5. Linux / Alternative fallbacks
  local linux_cands=(
    "/usr/bin/blender"
    "/usr/local/bin/blender"
    "/opt/homebrew/bin/blender"
    "/snap/bin/blender"
  )
  for c in "${linux_cands[@]}"; do
    if [ -x "$c" ]; then
      echo "$c"
      return 0
    fi
  done

  return 1
}

# ------------------------------------------------------------------------------
# Parse Arguments
# ------------------------------------------------------------------------------
while [[ $# -gt 0 ]]; do
  case "$1" in
    --input|-i)
      INPUT_MODEL="$2"
      shift 2
      ;;
    --output|-o)
      OUTPUT_VIDEO="$2"
      shift 2
      ;;
    --frames|-f)
      FRAMES="$2"
      shift 2
      ;;
    --fps)
      FPS="$2"
      shift 2
      ;;
    --resolution|-r)
      RESOLUTION="$2"
      shift 2
      ;;
    --background|-bg)
      BACKGROUND="$2"
      shift 2
      ;;
    --engine)
      ENGINE="$2"
      shift 2
      ;;
    --elevation)
      ELEVATION="$2"
      shift 2
      ;;
    --orbit)
      ORBIT="$2"
      shift 2
      ;;
    --distance)
      DISTANCE_MULT="$2"
      shift 2
      ;;
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    --help|-h)
      show_help
      exit 0
      ;;
    *)
      echo "[blender-turntable] Tùy chọn không hợp lệ: $1" >&2
      show_help >&2
      exit 1
      ;;
  esac
done

# Validate input model parameter
if [ -z "$INPUT_MODEL" ]; then
  echo "[blender-turntable] LỖI: Thiếu tham số bắt buộc --input <file.glb>" >&2
  show_help >&2
  exit 1
fi

if [ ! -f "$INPUT_MODEL" ]; then
  echo "[blender-turntable] LỖI: File mô hình 3D không tồn tại: $INPUT_MODEL" >&2
  exit 1
fi

# Set default output path if not provided
if [ -z "$OUTPUT_VIDEO" ]; then
  base_stem="$(basename "$INPUT_MODEL" | sed 's/\.[^.]*$//')"
  OUTPUT_VIDEO="$WORKSPACE_ROOT/out/${base_stem}_turntable.mp4"
fi

# Ensure output parent directory exists
out_dir="$(dirname "$OUTPUT_VIDEO")"
mkdir -p "$out_dir"

# Verify python generator exists
if [ ! -f "$PY_GENERATOR" ]; then
  echo "[blender-turntable] LỖI: Không tìm thấy script python: $PY_GENERATOR" >&2
  exit 1
fi

echo "======================================================================"
echo " Pipeline Blender Headless Turntable"
echo "======================================================================"
echo " - Model đầu vào:   $INPUT_MODEL"
echo " - File kết xuất:   $OUTPUT_VIDEO"
echo " - Khung hình dọc:  $RESOLUTION ($FRAMES frames @ ${FPS}fps)"
echo " - Chế độ nền:      $BACKGROUND"
echo " - Render engine:   $ENGINE"
echo " - Quỹ đạo quay:    ${ORBIT}° (độ cao ${ELEVATION}°)"
echo "======================================================================"

# ------------------------------------------------------------------------------
# Dry-run mode
# ------------------------------------------------------------------------------
if [ "$DRY_RUN" -eq 1 ]; then
  echo "[blender-turntable] [DRY-RUN] Kiểm tra cơ chế render lock..."
  acquire_lock
  echo "[blender-turntable] [DRY-RUN] Lock kiểm tra thành công. Sẽ gọi lệnh:"
  echo "blender -b --factory-startup --python \"$PY_GENERATOR\" -- \\"
  echo "  --input \"$INPUT_MODEL\" \\"
  echo "  --output \"$OUTPUT_VIDEO\" \\"
  echo "  --frames \"$FRAMES\" \\"
  echo "  --fps \"$FPS\" \\"
  echo "  --resolution \"$RESOLUTION\" \\"
  echo "  --background \"$BACKGROUND\" \\"
  echo "  --engine \"$ENGINE\" \\"
  echo "  --elevation \"$ELEVATION\" \\"
  echo "  --orbit-deg \"$ORBIT\" \\"
  echo "  --distance-mult \"$DISTANCE_MULT\""
  exit 0
fi

# ------------------------------------------------------------------------------
# Locate Blender
# ------------------------------------------------------------------------------
BLENDER_PATH=""
if ! BLENDER_PATH="$(find_blender)"; then
  echo "[blender-turntable] CẢNH BÁO: Không tìm thấy Blender binary trên hệ thống." >&2
  echo "[blender-turntable] Đã kiểm tra:" >&2
  echo "  - /Applications/Blender.app/Contents/MacOS/Blender" >&2
  echo "  - \$HOME/Applications/Blender.app/Contents/MacOS/Blender" >&2
  echo "  - command 'blender' trên PATH" >&2
  echo "Để chỉ định Blender, vui lòng đặt: export BLENDER_BIN=/duong/dan/blender" >&2
  exit 2
fi

echo "[blender-turntable] Sử dụng Blender binary: $BLENDER_PATH"

# ------------------------------------------------------------------------------
# Execute with Render Lock
# ------------------------------------------------------------------------------
acquire_lock

RECEIPT_TMP="$out_dir/receipt-$(date +%s).json"

echo "[blender-turntable] Bắt đầu kết xuất với Blender headless..."
"$BLENDER_PATH" -b --factory-startup --python "$PY_GENERATOR" -- \
  --input "$INPUT_MODEL" \
  --output "$OUTPUT_VIDEO" \
  --frames "$FRAMES" \
  --fps "$FPS" \
  --resolution "$RESOLUTION" \
  --background "$BACKGROUND" \
  --engine "$ENGINE" \
  --elevation "$ELEVATION" \
  --orbit-deg "$ORBIT" \
  --distance-mult "$DISTANCE_MULT" \
  --receipt-json "$RECEIPT_TMP"

# Verify output
if [ -f "$OUTPUT_VIDEO" ] && [ -s "$OUTPUT_VIDEO" ]; then
  fsize=$(wc -c < "$OUTPUT_VIDEO" | tr -d ' ')
  echo "[blender-turntable] THÀNH CÔNG: Video turntable đã được tạo:"
  echo "  Path: $OUTPUT_VIDEO ($fsize bytes)"
  if [ -f "$RECEIPT_TMP" ]; then
    rm -f "$RECEIPT_TMP"
  fi
else
  echo "[blender-turntable] CẢNH BÁO: Kết xuất hoàn tất nhưng không tìm thấy file đích: $OUTPUT_VIDEO" >&2
fi
