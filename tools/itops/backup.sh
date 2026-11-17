#!/usr/bin/env bash
# tools/itops/backup.sh — SoKinL AI Studio Backup & Disaster Recovery
# Tự động sao lưu dữ liệu dự án, cấu hình và kết quả tác vụ.
# Loại trừ tuyệt đối các file bí mật (secrets, tokens, credentials).
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE="$(cd "$SCRIPT_DIR/../.." && pwd)"
BACKUP_ROOT="$WORKSPACE/.agents/backups"
TIMESTAMP="$(date '+%Y-%m-%d-%H%M')"
TARGET_DIR="$BACKUP_ROOT/$TIMESTAMP"
TAR_FILE="$TARGET_DIR/backup-$TIMESTAMP.tar.gz"
MANIFEST_FILE="$TARGET_DIR/manifest.txt"
SHA_FILE="$TARGET_DIR/sha256.txt"

DRY_RUN=0
RESTORE_TEST=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    --restore-test)
      RESTORE_TEST="$2"
      shift 2
      ;;
    -h|--help)
      echo "Cách dùng: $0 [--dry-run] [--restore-test <path-to-tar.gz>]"
      exit 0
      ;;
    *)
      echo "Tham số không hợp lệ: $1" >&2
      exit 1
      ;;
  esac
done

# Kiểm tra chế độ restore-test
if [[ -n "$RESTORE_TEST" ]]; then
  echo "=== SO KIN L AI — KIỂM THỬ KHÔI PHỤC BẢN SAO LƯU (RESTORE TEST) ==="
  if [[ ! -f "$RESTORE_TEST" ]]; then
    echo "LỖI: Không tìm thấy file sao lưu: $RESTORE_TEST" >&2
    exit 1
  fi
  echo "File kiểm tra: $RESTORE_TEST"
  FILE_SIZE=$(du -h "$RESTORE_TEST" | awk '{print $1}')
  echo "Kích thước: $FILE_SIZE"

  # Kiểm tra tính toàn vẹn sha256 nếu có file sha256 kèm theo
  DIR_NAME="$(dirname "$RESTORE_TEST")"
  SHA_COMPANION="$DIR_NAME/sha256.txt"
  if [[ -f "$SHA_COMPANION" ]]; then
    echo "Kiểm tra mã băm SHA256 kèm theo..."
    CALCULATED_SHA=$(shasum -a 256 "$RESTORE_TEST" | awk '{print $1}')
    SAVED_SHA=$(awk '{print $1}' "$SHA_COMPANION" | head -1)
    if [[ "$CALCULATED_SHA" == "$SAVED_SHA" ]]; then
      echo "PASS: SHA256 khớp ($CALCULATED_SHA)"
    else
      echo "FAIL: SHA256 không khớp! (Tính: $CALCULATED_SHA, Lưu: $SAVED_SHA)" >&2
      exit 1
    fi
  else
    echo "Lưu ý: Không thấy file sha256.txt đi kèm."
  fi

  # Kiểm tra giải nén trong bộ nhớ và đếm file
  echo "Kiểm tra cấu trúc file nén (tar -tzf)..."
  FILE_COUNT=$(tar -tzf "$RESTORE_TEST" | wc -l | tr -d ' ')
  echo "Số lượng tệp tin trong archive: $FILE_COUNT tệp."

  # Kiểm tra nhanh xem có lọt file bí mật không
  SUSPICIOUS=$(tar -tzf "$RESTORE_TEST" | grep -iE '(\.env|\.access-token|LIVE-URLS\.txt|web-password|web-secret|accounts\.json|\.pem|\.key)' || true)
  if [[ -n "$SUSPICIOUS" ]]; then
    echo "CẢNH BÁO BẢO MẬT: Phát hiện file nhạy cảm trong bản backup:" >&2
    echo "$SUSPICIOUS" >&2
    exit 2
  fi

  echo "PASS: Bản sao lưu nguyên vẹn, đọc được, không chứa secret. Restore test thành công!"
  exit 0
fi

# Thu thập danh sách các thư mục và file cần backup
COLLECT_LIST=()

# 1. File gốc quan trọng
[[ -f "$WORKSPACE/AGENTS.md" ]] && COLLECT_LIST+=("AGENTS.md")
[[ -f "$WORKSPACE/.agents/RND.md" ]] && COLLECT_LIST+=(".agents/RND.md")
[[ -f "$WORKSPACE/.agents/state/qoder-usage.csv" ]] && COLLECT_LIST+=(".agents/state/qoder-usage.csv")
[[ -d "$WORKSPACE/.agents/catalog" ]] && COLLECT_LIST+=(".agents/catalog")
[[ -d "$WORKSPACE/.agents/tasks" ]] && COLLECT_LIST+=(".agents/tasks")

# 2. Thu thập các RESULT.md từ .agents/qoder/runs
if [[ -d "$WORKSPACE/.agents/qoder/runs" ]]; then
  while IFS= read -r result_file; do
    REL_PATH="${result_file#$WORKSPACE/}"
    COLLECT_LIST+=("$REL_PATH")
  done < <(find "$WORKSPACE/.agents/qoder/runs" -maxdepth 3 -type f -name "RESULT.md" 2>/dev/null || true)
fi

# 3. Thu thập các project trong workspace
# Quét các thư mục có data/theme.json hoặc index.html, bỏ qua thư mục ẩn và sokinl-ai
for d in "$WORKSPACE"/*; do
  if [[ -d "$d" ]]; then
    BN="$(basename "$d")"
    if [[ "$BN" != .* && "$BN" != "sokinl-ai" && "$BN" != "sokinl-ai-flow" && "$BN" != "tools" && "$BN" != "node_modules" ]]; then
      if [[ -f "$d/data/theme.json" || -f "$d/index.html" ]]; then
        COLLECT_LIST+=("$BN")
      fi
    fi
  fi
done

# Danh sách loại trừ bí mật tuyệt đối
EXCLUDE_ARGS=(
  --exclude="*.env*"
  --exclude=".access-token"
  --exclude="LIVE-URLS.txt"
  --exclude="accounts.json"
  --exclude="web-password"
  --exclude="web-secret"
  --exclude="web-token"
  --exclude="*.blob"
  --exclude="dsh-*"
  --exclude="*.pem"
  --exclude="*.key"
  --exclude="node_modules"
  --exclude=".git"
  --exclude=".DS_Store"
  --exclude="*.log"
)

if [[ $DRY_RUN -eq 1 ]]; then
  echo "=== SO KIN L AI — KẾ HOẠCH SAO LƯU (BACKUP DRY-RUN) ==="
  echo "Thời điểm dự kiến: $TIMESTAMP"
  echo "Thư mục đích: $TARGET_DIR"
  echo "Danh mục nguồn sao lưu (${#COLLECT_LIST[@]} mục):"
  for item in "${COLLECT_LIST[@]}"; do
    echo "  + $item"
  done
  echo ""
  echo "Quy tắc loại trừ an toàn (Strict Exclusions):"
  echo "  - Loại trừ toàn bộ *.env, .access-token, LIVE-URLS.txt, accounts.json, web-*, *.blob, *.key, node_modules, .git"
  echo "Chính sách duy trì: Lưu giữ 2 bản sao lưu gần nhất (mỗi bản ~2.3GB — tăng hằng RETENTION khi ổ rộng hơn)."
  echo "KẾT QUẢ DRY-RUN: Kế hoạch backup an toàn, sẵn sàng thực thi."
  exit 0
fi

# Thực thi backup thật
mkdir -p "$TARGET_DIR"

echo "Đang tạo bản sao lưu: $TAR_FILE ..."
tar -czf "$TAR_FILE" "${EXCLUDE_ARGS[@]}" -C "$WORKSPACE" "${COLLECT_LIST[@]}"

# Tạo manifest và sha256
tar -tzf "$TAR_FILE" > "$MANIFEST_FILE"
shasum -a 256 "$TAR_FILE" > "$SHA_FILE"

FILE_SIZE=$(du -h "$TAR_FILE" | awk '{print $1}')
FILE_COUNT=$(wc -l < "$MANIFEST_FILE" | tr -d ' ')
SHA_VAL=$(awk '{print $1}' "$SHA_FILE")

echo "Backup thành công: $TAR_FILE"
echo "Kích thước: $FILE_SIZE | Số file: $FILE_COUNT | SHA256: $SHA_VAL"

# Áp dụng chính sách retention (giữ 2 bản gần nhất từ 17/11/2026 vì ổ Mac chỉ còn ~4 GB — tăng RETENTION khi ổ rộng hơn)
# Sửa 17/11/2026: bản cũ lập mảng bằng $(find ... | sort -r) không bọc ngoặc kép, nên đường dẫn
# có dấu cách ("Content Creater") bị cắt đôi: không xoá được bản nào và rm -rf trỏ nhầm chỗ.
# Giờ chỉ xét thư mục con trực tiếp của $BACKUP_ROOT có tên đúng dạng YYYY-MM-DD-HHMM
# (bỏ qua symlink và thư mục khác như launchd-*), mỗi đường dẫn là một phần tử mảng.
RETENTION=2
echo "Áp dụng retention (giữ $RETENTION bản gần nhất)..."
BACKUP_DIRS=()
for d in "$BACKUP_ROOT"/[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]-[0-9][0-9][0-9][0-9]; do
  # Không có thư mục nào khớp thì bash trả nguyên mẫu, phép thử -d loại nó ra
  [[ -d "$d" && ! -L "$d" ]] || continue
  BACKUP_DIRS+=("$d")
done
TOTAL_BACKUPS=${#BACKUP_DIRS[@]}

# Mẫu tên ở trên cho thứ tự tăng dần (cũ → mới): xoá các bản đứng đầu danh sách
if [[ $TOTAL_BACKUPS -gt $RETENTION ]]; then
  for ((i=0; i<TOTAL_BACKUPS-RETENTION; i++)); do
    OLD_DIR="${BACKUP_DIRS[$i]}"
    echo "Xoá bản backup cũ vượt quá retention: $OLD_DIR"
    rm -rf -- "$OLD_DIR"
  done
fi

echo "Hoàn thành tác vụ sao lưu an toàn."
