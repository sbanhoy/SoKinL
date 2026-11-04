#!/usr/bin/env bash
# apfs-snapshot.sh — bộ khôi phục file đã xoá bằng APFS local snapshot (macOS).
#
# Vì sao có: 31/10/2026 dọn máy xoá scratch/ (2,2GB gồm lib Hypit + video 86s) mà KHÔNG có
# snapshot/Time Machine → mất trắng. Script này tạo snapshot định kỳ và cho phép mount để lấy lại.
#
# Dùng:
#   bash tools/apfs-snapshot.sh status
#   bash tools/apfs-snapshot.sh take                 # tạo snapshot ngay (không cần sudo)
#   bash tools/apfs-snapshot.sh list
#   bash tools/apfs-snapshot.sh mount [latest|YYYY-MM-DD-HHMMSS] [mountpoint]   # cần quyền root
#   bash tools/apfs-snapshot.sh find '<pattern>'     # tìm trong snapshot mới nhất (cần root)
#   bash tools/apfs-snapshot.sh restore <path-tương-đối> [đích]                  # cần root
#   bash tools/apfs-snapshot.sh schedule install|remove                          # LaunchAgent 4h/lần
#   bash tools/apfs-snapshot.sh doctor
#
# Ghi chú: snapshot local là "purgeable" — macOS có thể xoá khi hết chỗ. Không thay Time Machine.
# Root: script thử `sudo -n` trước; nếu cần mật khẩu, thêm --admin để hiện hộp thoại macOS.
set -uo pipefail

DISK="/System/Volumes/Data"
LABEL="com.apple.TimeMachine"
SNAP_ROOT="/tmp/apfs-snapshots"
PLIST="$HOME/Library/LaunchAgents/com.sokinl.apfs-snapshot.plist"
SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/$(basename "${BASH_SOURCE[0]}")"

die() { echo "✗ $*" >&2; exit 1; }
ok()  { echo "✓ $*"; }

cmd_status() {
  echo "== APFS snapshot status =="
  diskutil info / 2>/dev/null | grep -E "File System Personality|Volume Name" | sed 's/^ */  /'
  echo "  Time Machine:"
  tmutil destinationinfo 2>&1 | sed -n '1,6p' | sed 's/^/    /'
  echo "  Snapshot local:"
  list_snaps | sed 's/^/    /'
  echo "  Dung lượng:"
  df -h / | tail -1 | sed 's/^/    /'
  echo "  LaunchAgent: $([ -f "$PLIST" ] && echo "có ($PLIST)" || echo "chưa cài — chạy: bash tools/apfs-snapshot.sh schedule install")"
  echo
  echo "Lưu ý: snapshot purgeable, macOS xoá khi thiếu chỗ. Muốn an toàn dài hạn: bật Time Machine."
}

list_snaps() {
  tmutil listlocalsnapshots / 2>/dev/null | tail -n +2 | sed 's/^ *//' | grep -v '^$' || true
}

latest_snap() { list_snaps | tail -1; }

cmd_take() {
  local before after
  before="$(list_snaps | wc -l | tr -d ' ')"
  tmutil localsnapshot 2>&1 | sed 's/^/  /'
  after="$(list_snaps | wc -l | tr -d ' ')"
  [ "$after" -gt "$before" ] && ok "đã tạo snapshot ($(latest_snap))" || echo "… không thấy snapshot mới (có thể bị gộp)"
}

cmd_list() {
  local n=0
  while IFS= read -r s; do [ -n "$s" ] && { n=$((n+1)); printf '%2d) %s\n' "$n" "$s"; }; done < <(list_snaps)
  [ "$n" -eq 0 ] && echo "(chưa có snapshot nào — chạy: bash tools/apfs-snapshot.sh take)"
  return 0
}

# chạy 1 lệnh bằng root: sudo -n trước, nếu không được thì (tuỳ --admin) hỏi qua osascript
as_root() {
  if sudo -n true 2>/dev/null; then sudo "$@"; return $?; fi
  if [ "${ADMIN_PROMPT:-0}" = "1" ]; then
    # escape cho AppleScript
    local cmd="$*"
    cmd="${cmd//\\/\\\\}"; cmd="${cmd//\"/\\\"}"
    osascript -e "do shell script \"$cmd\" with administrator privileges" 2>/dev/null
    return $?
  fi
  echo "✗ cần quyền root. Chạy lại với --admin (hiện hộp thoại mật khẩu), hoặc tự chạy:" >&2
  echo "  sudo $*" >&2
  return 77
}

mount_snapshot() {
  local snap="$1" mnt="$2"
  mkdir -p "$mnt" 2>/dev/null || true
  [ -d "$DISK" ] || die "không thấy $DISK"
  as_root mkdir -p "$mnt" || return $?
  as_root mount_apfs -s "$snap" -o rdonly "$DISK" "$mnt" || {
    echo "  (nếu lỗi 'already mounted' thì dùng mountpoint khác)" >&2; return 1; }
  ok "mounted $snap → $mnt"
}

cmd_mount() {
  local which="${1:-latest}" mnt="${2:-}"
  local snap
  if [ "$which" = "latest" ]; then snap="$(latest_snap)"; else
    snap="$(list_snaps | grep -F "$which" | tail -1)"
  fi
  [ -n "${snap:-}" ] || die "không tìm thấy snapshot '$which' — xem: bash tools/apfs-snapshot.sh list"
  snap="${snap%.local}"; snap="$snap.local"
  [ -n "$mnt" ] || mnt="$SNAP_ROOT/${snap#${LABEL}.}"
  mount_snapshot "$snap" "$mnt" || exit 1
  echo "  đường dẫn gốc trong snapshot: $mnt/Users/$(whoami)/VScode/Content\\ Creater/…"
  echo "  xong thì: bash tools/apfs-snapshot.sh umount $mnt"
}

cmd_umount() {
  local mnt="${1:-}"
  [ -n "$mnt" ] || die "thiếu mountpoint"
  as_root umount "$mnt" || exit 1
  ok "đã umount $mnt"
}

cmd_find() {
  local pat="${1:-}"
  [ -n "$pat" ] || die "thiếu pattern, vd: bash tools/apfs-snapshot.sh find '*hypit-lib*'"
  local snap; snap="$(latest_snap)"; [ -n "$snap" ] || die "chưa có snapshot"
  local mnt="$SNAP_ROOT/${snap%.local}"
  mount_snapshot "$snap" "$mnt" || exit 1
  # tìm trong home của user, bỏ Library
  find "$mnt/Users/$(whoami)" -path '*/Library' -prune -o -iname "$pat" -print 2>/dev/null | head -50
}

cmd_restore() {
  local rel="${1:-}" dest="${2:-}"
  [ -n "$rel" ] || die "thiếu đường dẫn, vd: bash tools/apfs-snapshot.sh restore 'VScode/Content Creater/scratch/hypit-lib'"
  local snap; snap="$(latest_snap)"; [ -n "$snap" ] || die "chưa có snapshot"
  local mnt="$SNAP_ROOT/${snap%.local}"
  mount_snapshot "$snap" "$mnt" || exit 1
  local src="$mnt/Users/$(whoami)/$rel"
  [ -e "$src" ] || die "không thấy trong snapshot: $src (thử 'find')"
  [ -n "$dest" ] || dest="$HOME/Desktop/restored-$(basename "$rel")"
  mkdir -p "$dest"
  cp -Rp "$src/." "$dest/" && ok "đã khôi phục → $dest"
}

cmd_schedule() {
  local action="${1:-install}"
  case "$action" in
    install)
      mkdir -p "$(dirname "$PLIST")"
      cat > "$PLIST" <<PLISTEOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>com.sokinl.apfs-snapshot</string>
  <key>ProgramArguments</key>
  <array>
    <string>/bin/bash</string>
    <string>$SELF</string>
    <string>take</string>
  </array>
  <key>StartInterval</key><integer>14400</integer>
  <key>RunAtLoad</key><true/>
  <key>StandardOutPath</key><string>/tmp/apfs-snapshot.log</string>
  <key>StandardErrorPath</key><string>/tmp/apfs-snapshot.log</string>
</dict>
</plist>
PLISTEOF
      launchctl unload "$PLIST" 2>/dev/null
      launchctl load "$PLIST" && ok "đã cài LaunchAgent: snapshot mỗi 4h ($PLIST)"
      ;;
    remove)
      launchctl unload "$PLIST" 2>/dev/null; rm -f "$PLIST"
      ok "đã gỡ LaunchAgent"
      ;;
    *) die "schedule install|remove" ;;
  esac
}

cmd_doctor() {
  echo "== doctor =="
  for t in tmutil diskutil mount_apfs osascript find; do
    printf '  %-12s %s\n' "$t" "$(command -v "$t" || echo 'THIẾU')"
  done
  printf '  %-12s %s\n' "sudo -n" "$(sudo -n true 2>/dev/null && echo OK || echo 'cần mật khẩu (dùng --admin)')"
  printf '  %-12s %s\n' "File system" "$(diskutil info / 2>/dev/null | awk -F: '/File System Personality/{gsub(/^ +/,"",$2);print $2}')"
  printf '  %-12s %s\n' "Snapshots" "$(list_snaps | wc -l | tr -d ' ')"
  printf '  %-12s %s\n' "Time Machine" "$(tmutil destinationinfo 2>&1 | grep -q 'No destinations' && echo 'OFF (rủi ro)' || echo 'ON')"
}

# ---- tham số toàn cục
args=()
for a in "$@"; do
  case "$a" in
    --admin) ADMIN_PROMPT=1 ;;
    *) args+=("$a") ;;
  esac
done
set -- "${args[@]:-}"
sub="${1:-status}"; shift || true

case "$sub" in
  status) cmd_status ;;
  take) cmd_take ;;
  list) cmd_list ;;
  mount) cmd_mount "${1:-latest}" "${2:-}" ;;
  umount) cmd_umount "${1:-}" ;;
  find) cmd_find "${1:-}" ;;
  restore) cmd_restore "${1:-}" "${2:-}" ;;
  schedule) cmd_schedule "${1:-install}" ;;
  doctor) cmd_doctor ;;
  -h|--help|help) sed -n '2,25p' "$SELF" | sed 's/^# \{0,1\}//' ;;
  *) die "không hiểu lệnh '$sub' — xem --help" ;;
esac
