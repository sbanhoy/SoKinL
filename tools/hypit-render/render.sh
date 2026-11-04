#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$DIR/../.." && pwd)"

usage() {
  cat << 'EOF'
Usage:
  bash tools/hypit-render/render.sh [options]

Tùy chọn:
  --srt <file>         Đường dẫn file phụ đề SRT (bắt buộc nếu không dùng --words)
  --words <file>       Đường dẫn file timing từng từ JSON (tuỳ chọn thay thế --srt)
  --plan <file>        Đường dẫn file plan.json định nghĩa timeline và component (bắt buộc)
  --audio <file>       Đường dẫn file âm thanh mix hoặc voiceover (bắt buộc)
  --out <path>         Đường dẫn file video MP4 kết quả (bắt buộc)
  --brand <file>       Đường dẫn file brand tokens JSON (tuỳ chọn)
  --project <dir>      Thư mục project Hypit (tuỳ chọn, mặc định tạo thư mục tạm cạnh --out)
  --dry-run            In kế hoạch các bước và đường dẫn sẽ tạo, exit 0, không build
  --help, -h           Hiển thị hướng dẫn này và thoát
EOF
}

SRT=""
WORDS=""
PLAN=""
AUDIO=""
OUT=""
BRAND=""
PROJECT=""
DRY_RUN=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --help|-h)
      usage
      exit 0
      ;;
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    --srt)
      SRT="${2:-}"
      shift 2 || shift
      ;;
    --words)
      WORDS="${2:-}"
      shift 2 || shift
      ;;
    --plan)
      PLAN="${2:-}"
      shift 2 || shift
      ;;
    --audio)
      AUDIO="${2:-}"
      shift 2 || shift
      ;;
    --out)
      OUT="${2:-}"
      shift 2 || shift
      ;;
    --brand)
      BRAND="${2:-}"
      shift 2 || shift
      ;;
    --project)
      PROJECT="${2:-}"
      shift 2 || shift
      ;;
    *)
      echo "Lỗi: Tham số không hợp lệ '$1'" >&2
      usage >&2
      exit 1
      ;;
  esac
done

# Kiểm tra tham số bắt buộc
if [[ -z "$PLAN" || -z "$AUDIO" || -z "$OUT" ]] || ([[ -z "$SRT" && -z "$WORDS" ]]); then
  echo "Lỗi: Thiếu tham số bắt buộc (--plan, --audio, --out và --srt/--words)." >&2
  usage >&2
  exit 1
fi

# Thiết lập thư mục project nếu chưa chỉ định
if [[ -z "$PROJECT" ]]; then
  OUT_DIR="$(dirname "$OUT")"
  OUT_BASE="$(basename "$OUT" .mp4)"
  PROJECT="${OUT_DIR}/${OUT_BASE}-hypit-project"
fi

if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "=== [DRY-RUN] Kế hoạch render Hypit ==="
  echo "  SRT:      ${SRT:-"(không dùng)"}"
  echo "  Words:    ${WORDS:-"(không dùng)"}"
  echo "  Plan:     $PLAN"
  echo "  Audio:    $AUDIO"
  echo "  Brand:    ${BRAND:-"(mặc định SoKinL AI)"}"
  echo "  Project:  $PROJECT"
  echo "  Output:   $OUT"
  echo ""
  echo "Các bước sẽ thực thi:"
  echo "  1. Sinh project Hypit: node hypit-lab/lib/bin/generate.mjs ..."
  echo "  2. Bắt render lock tại: agentvid-kits-2026-10/.claims/render"
  echo "  3. Build video: hypit build author.svrun --project $PROJECT --runtime hypit.runtime.json --follow"
  echo "  4. Trích xuất video: hypit get <buildId> --output final.video --to <raw.mp4>"
  echo "  5. Mã hoá chuẩn phát sóng: ffmpeg -c:v libx264 -b:v 6.5M -c:a aac -b:a 192k -> $OUT"
  echo "  6. Nhả render lock"
  exit 0
fi

# --- Chạy thật ---
# 1. Bắt render lock
LOCK_DIR="$ROOT_DIR/agentvid-kits-2026-10/.claims/render"
mkdir -p "$LOCK_DIR"
trap 'rm -rf "$LOCK_DIR"' EXIT

# 2. Chuẩn bị thư mục project và môi trường Hypit
mkdir -p "$PROJECT"
mkdir -p "$(dirname "$OUT")"

WIFI7_DIR="$ROOT_DIR/hypit-lab/wifi7"
LIB_DIR="$ROOT_DIR/hypit-lab/lib"
PROBE_DIR="$ROOT_DIR/hypit-lab/probe"

if [[ ! -e "$PROJECT/hypit.runtime.json" && -f "$WIFI7_DIR/hypit.runtime.json" ]]; then
  cp "$WIFI7_DIR/hypit.runtime.json" "$PROJECT/hypit.runtime.json"
fi
if [[ ! -e "$PROJECT/package.json" && -f "$WIFI7_DIR/package.json" ]]; then
  cp "$WIFI7_DIR/package.json" "$PROJECT/package.json"
fi
if [[ ! -e "$PROJECT/packages" && -d "$LIB_DIR/packages" ]]; then
  ln -s "$LIB_DIR/packages" "$PROJECT/packages"
fi
if [[ ! -e "$PROJECT/node_modules" && -d "$PROBE_DIR/node_modules" ]]; then
  ln -s "$PROBE_DIR/node_modules" "$PROJECT/node_modules"
fi

# 3. Chạy generate.mjs
GEN_ARGS=(--plan "$PLAN" --audio "$AUDIO" --out "$PROJECT")
if [[ -n "$SRT" ]]; then
  GEN_ARGS+=(--srt "$SRT")
elif [[ -n "$WORDS" ]]; then
  GEN_ARGS+=(--words "$WORDS")
fi
if [[ -n "$BRAND" ]]; then
  GEN_ARGS+=(--brand "$BRAND")
fi

echo "=== Đang sinh project Hypit -> $PROJECT ==="
node "$LIB_DIR/bin/generate.mjs" "${GEN_ARGS[@]}"

# 4. Tìm binary hypit
HYPIT_BIN=""
if [[ -x "$PROJECT/node_modules/.bin/hypit" ]]; then
  HYPIT_BIN="$PROJECT/node_modules/.bin/hypit"
elif [[ -x "$WIFI7_DIR/node_modules/.bin/hypit" ]]; then
  HYPIT_BIN="$WIFI7_DIR/node_modules/.bin/hypit"
elif [[ -x "$PROBE_DIR/node_modules/.bin/hypit" ]]; then
  HYPIT_BIN="$PROBE_DIR/node_modules/.bin/hypit"
elif command -v hypit &>/dev/null; then
  HYPIT_BIN="hypit"
else
  HYPIT_BIN="npx hypit"
fi

# 5. Build Hypit
echo "=== Bắt đầu Hypit build ==="
BUILD_LOG="/tmp/hypit-build-$(date +%s).log"
(cd "$PROJECT" && "$HYPIT_BIN" build author.svrun --project . --runtime hypit.runtime.json --follow 2>&1 | tee "$BUILD_LOG")

BUILD_ID=$(grep -E 'bld_[0-9A-Za-z_]+' "$BUILD_LOG" | head -n 1 | grep -oE 'bld_[0-9A-Za-z_]+' || true)
if [[ -z "$BUILD_ID" && -d "$PROJECT/.hypit/results" ]]; then
  BUILD_ID=$(find "$PROJECT/.hypit/results" -type d -name "bld_*" -maxdepth 2 | sort -r | head -n 1 | xargs basename)
fi
if [[ -z "$BUILD_ID" ]]; then
  echo "Lỗi: Không xác định được Build ID sau khi build." >&2
  exit 1
fi
echo "Build ID: $BUILD_ID"

# 6. Trích xuất raw mp4
RAW_MP4="$PROJECT/hypit-raw.mp4"
rm -f "$RAW_MP4"
(cd "$PROJECT" && "$HYPIT_BIN" get "$BUILD_ID" --output final.video --project . --to "$RAW_MP4")

# 7. Encode FFmpeg CBR 6.5M AAC 192k
echo "=== Đang re-encode CBR 6.5M -> $OUT ==="
rm -f "$OUT"
ffmpeg -v error -y -i "$RAW_MP4" \
  -c:v libx264 -b:v 6.5M -minrate 6.5M -maxrate 6.5M -bufsize 6.5M -nal-hrd cbr \
  -preset medium -pix_fmt yuv420p \
  -c:a aac -b:a 192k "$OUT"

echo "=== Hoàn thành: $OUT ==="
