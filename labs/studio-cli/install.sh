#!/usr/bin/env bash
# install.sh — Cài đặt Studio CLI vào ~/.studio/bin và cấu hình biến môi trường PATH
set -euo pipefail

DRY_RUN=0
UNINSTALL=0

for arg in "$@"; do
  case "$arg" in
    --dry-run)
      DRY_RUN=1
      ;;
    --uninstall)
      UNINSTALL=1
      ;;
    -h|--help)
      echo "Sử dụng: bash install.sh [--dry-run] [--uninstall]"
      exit 0
      ;;
  esac
done

STUDIO_HOME="${STUDIO_HOME:-$HOME/.studio}"
STUDIO_BIN="$STUDIO_HOME/bin"
ZSHRC="$HOME/.zshrc"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"

if [ "$UNINSTALL" -eq 1 ]; then
  if [ "$DRY_RUN" -eq 1 ]; then
    echo "[dry-run] Kế hoạch gỡ cài đặt studio CLI:"
    echo "[dry-run] - Xoá file thực thi studio trong $STUDIO_BIN"
    echo "[dry-run] - Xoá khối cấu hình PATH studio trong $ZSHRC"
    exit 0
  fi
  echo "Đang gỡ cài đặt studio CLI..."
  rm -f "$STUDIO_BIN/studio" "$STUDIO_BIN/studio.mjs"
  if [ -f "$ZSHRC" ] && grep -q "# studio-cli" "$ZSHRC"; then
    perl -i -0777 -pe 's/\n?# studio-cli\n.*?# end studio-cli\n?//s' "$ZSHRC" 2>/dev/null || \
      sed -i.bak '/# studio-cli/,/# end studio-cli/d' "$ZSHRC" 2>/dev/null || true
    rm -f "${ZSHRC}.bak"
    echo "Đã xoá cấu hình PATH của studio trong $ZSHRC."
  fi
  echo "Hoàn tất gỡ cài đặt studio CLI."
  exit 0
fi

if [ "$DRY_RUN" -eq 1 ]; then
  echo "[dry-run] Kế hoạch cài đặt studio CLI:"
  echo "[dry-run] 1. Khởi tạo thư mục: $STUDIO_HOME và $STUDIO_BIN"
  echo "[dry-run] 2. Sao chép studio và studio.mjs từ $SCRIPT_DIR/bin vào $STUDIO_BIN"
  echo "[dry-run] 3. Phân quyền thực thi: chmod 755 cho các file studio"
  echo "[dry-run] 4. Bổ sung $STUDIO_BIN vào PATH trong $ZSHRC (idempotent, marker # studio-cli)"
  echo "[dry-run] Lệnh kiểm tra sau khi cài đặt: studio doctor"
  exit 0
fi

echo "Bắt đầu cài đặt studio CLI..."
mkdir -p "$STUDIO_BIN" "$STUDIO_HOME/keys" "$STUDIO_HOME/feedback" "$STUDIO_HOME/reports"
chmod 700 "$STUDIO_HOME" "$STUDIO_HOME/keys" 2>/dev/null || true

cp "$SCRIPT_DIR/bin/studio.mjs" "$STUDIO_BIN/studio.mjs"
cp "$SCRIPT_DIR/bin/studio" "$STUDIO_BIN/studio"
chmod 755 "$STUDIO_BIN/studio" "$STUDIO_BIN/studio.mjs"

# Cập nhật PATH vào ~/.zshrc nếu chưa có
MARKER="# studio-cli"
if [ -f "$ZSHRC" ] && grep -q "$MARKER" "$ZSHRC"; then
  echo "Cấu hình PATH studio đã tồn tại trong $ZSHRC."
else
  cat << 'EOF' >> "$ZSHRC"

# studio-cli
export PATH="$HOME/.studio/bin:$PATH"
# end studio-cli
EOF
  echo "Đã thêm ~/.studio/bin vào PATH trong $ZSHRC."
fi

echo "Cài đặt studio CLI thành công!"
echo "Chạy 'source ~/.zshrc' hoặc mở terminal mới, sau đó kiểm tra bằng lệnh: studio doctor"
