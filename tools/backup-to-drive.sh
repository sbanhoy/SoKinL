#!/usr/bin/env bash
# backup-to-drive.sh — sao lưu phần "không tái tạo được" của mọi project lên Google Drive.
#
#   bash tools/backup-to-drive.sh                 # in kế hoạch (không đụng gì)
#   bash tools/backup-to-drive.sh --apply         # tar → Drive → kiểm sha256 → (giữ local)
#   bash tools/backup-to-drive.sh --apply --prune 14   # xoá bản backup Drive cũ hơn 14 ngày
#   bash tools/backup-to-drive.sh --restore-test  # tải bản mới nhất từ Drive, giải nén, so sha256
#
# Đích: $SOKINL_BACKUP_DEST nếu có (test/CI), không thì mount Google Drive như cũ.
# Bản gửi lên Drive KHÔNG chứa vùng RM (rm-bridge, rm-snapshot, data/company, labs/vay-*).
#
# Vì sao: APFS snapshot chỉ giữ được 1 ngày (đã hạ cadence cho khỏi đầy đĩa), nên cần một
# bản sao thật ở ngoài máy cho phần không dựng lại được: data/ (kịch bản, storyboard, facts),
# brief, brand, phụ đề. Bản render thì tái tạo được nên KHÔNG đưa vào đây (xem archive-to-drive.sh).
set -uo pipefail
SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
ROOT="$(cd "$SELF/.." && pwd -P)"
APPLY=0
PRUNE=0
RESTORE=0
KEEP_DAYS=14
while [ $# -gt 0 ]; do
  case "$1" in
    --apply) APPLY=1 ;;
    --restore-test) RESTORE=1 ;;
    --prune) PRUNE=1; [ -n "${2:-}" ] && { KEEP_DAYS="$2"; shift; } ;;
    *) echo "tham số lạ: $1" >&2; exit 2 ;;
  esac
  shift
done

# --restore-test: chỉ đọc + giải nén vào tmp/restore-test, không cần mount CloudStorage.
if [ "$RESTORE" = 1 ]; then
  exec node "$SELF/gdrive/backup-client.mjs" restore-test
fi

if [ -n "${SOKINL_BACKUP_DEST:-}" ]; then
  DEST="$SOKINL_BACKUP_DEST"
else
  DRIVE="$(ls -d "$HOME"/Library/CloudStorage/GoogleDrive-*/ 2>/dev/null | head -1)"
  [ -n "$DRIVE" ] || { echo "✗ Google Drive chưa mount"; exit 1; }
  DEST="${DRIVE}My Drive/SoKinL-backup"
fi
STAMP="$(date +%Y%m%d-%H%M)"
OUT="$DEST/studio-$STAMP.tgz"

# danh sách project: có data/theme.json hoặc index.html, bỏ project hệ thống
# (bash 3.2 trên macOS không có mapfile — dùng mảng thường)
PROJECTS=()
for d in "$ROOT"/*/; do
  name="$(basename "$d")"
  case "$name" in sokinl-ai|tools|node_modules|.agents) continue ;; esac
  if [ -f "$d/data/theme.json" ] || [ -f "$d/index.html" ]; then PROJECTS+=("$name"); fi
done

echo "Drive : $DEST"
echo "Project: ${#PROJECTS[@]} · bản backup: studio-$STAMP.tgz"
echo

# ước lượng: chỉ những file nguồn, không kèm mp4
EST=$(cd "$ROOT" && du -smc "${PROJECTS[@]/%//data}" 2>/dev/null | tail -1 | cut -f1)
echo "Ước lượng dữ liệu nguồn: ${EST:-?} MB"
[ "$APPLY" = 1 ] || { echo; echo "Chạy thật: bash tools/backup-to-drive.sh --apply"; exit 0; }

mkdir -p "$DEST"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# gom: data/, brief, shotlist, brand, phụ đề/poster, content-kit — bỏ mp4/jpg lớn
( cd "$ROOT" && tar -czf "$TMP/backup.tgz" \
    --exclude='*.mp4' --exclude='*.mov' --exclude='*.wav' --exclude='assets/raw' \
    --exclude='node_modules' --exclude='snapshots' --exclude='renders' \
    --exclude='*.env' --exclude='.env*' --exclude='secrets*' --exclude='*.bak-*' \
    --exclude='*.pem' --exclude='*.key' --exclude='*credentials*' --exclude='*token*.json' \
    --exclude='rm-bridge' --exclude='rm-snapshot' --exclude='data/company' \
    --exclude='labs/vay-*' --exclude='vay-*' \
    $(printf '%s/data %s/brief.md %s/shotlist.md %s/brand.json %s/content-kit %s/out/captions.srt %s/out/poster.jpg ' \
      "${PROJECTS[@]}" "${PROJECTS[@]}" "${PROJECTS[@]}" "${PROJECTS[@]}" "${PROJECTS[@]}" "${PROJECTS[@]}" "${PROJECTS[@]}") 2>/dev/null )

[ -s "$TMP/backup.tgz" ] || { echo "✗ tar rỗng — dừng"; exit 1; }
# tar sẽ báo lỗi với path không tồn tại; chỉ cần archive hợp lệ và có data/
tar -tzf "$TMP/backup.tgz" >/dev/null 2>&1 || { echo "✗ archive hỏng — dừng"; exit 1; }
N=$(tar -tzf "$TMP/backup.tgz" | wc -l | tr -d ' ')
SZ=$(du -h "$TMP/backup.tgz" | cut -f1)
SHA=$(shasum -a 256 "$TMP/backup.tgz" | cut -d' ' -f1)

cp "$TMP/backup.tgz" "$OUT" || { echo "✗ copy lên Drive lỗi — không đụng bản local"; exit 1; }
SHA2=$(shasum -a 256 "$OUT" 2>/dev/null | cut -d' ' -f1)
if [ "$SHA" != "$SHA2" ]; then
  echo "✗ sha256 Drive ($SHA2) ≠ local ($SHA) — giữ nguyên, kiểm tra Drive"
  exit 1
fi

echo "✓ đã đẩy: $OUT"
echo "  $SZ · $N file · sha256 ${SHA:0:16}… khớp"

# Bản local + index để --restore-test và retention.sh có cái mà so (cùng basename, cùng sha).
LD="$ROOT/.agents/backups/drive"
if mkdir -p "$LD" && cp "$TMP/backup.tgz" "$LD/studio-$STAMP.tgz"; then
  printf '%s\t%s\t%s\t%s\n' "studio-$STAMP.tgz" "$SHA" "$(wc -c < "$TMP/backup.tgz" | tr -d ' ')" "$(date +%s)" >> "$LD/index.tsv"
  echo "  bản local: .agents/backups/drive/studio-$STAMP.tgz + 1 dòng index.tsv"
else
  echo "⚠ không chép được bản local vào .agents/backups/drive — restore-test sẽ FAIL vì thiếu bản so"
fi

# Mốc cho studio-health.sh: launchd không liệt kê được nội dung CloudStorage nên health
# không tự đo được tuổi bản backup trên Drive. Ghi epoch sau mỗi lần đẩy thành công.
mkdir -p "$ROOT/.agents/state" 2>/dev/null || true
date +%s > "$ROOT/.agents/state/last-backup.epoch" 2>/dev/null || true

if [ "$PRUNE" = 1 ]; then
  n=0
  while IFS= read -r old; do
    rm -f "$old" && n=$((n+1))
  done < <(find "$DEST" -name 'studio-*.tgz' -mtime "+$KEEP_DAYS" 2>/dev/null)
  [ "$n" -gt 0 ] && echo "✓ dọn $n bản cũ hơn $KEEP_DAYS ngày"
fi

echo "Khôi phục: tar -xzf studio-$STAMP.tgz -C /đường/dẫn/workspace"
