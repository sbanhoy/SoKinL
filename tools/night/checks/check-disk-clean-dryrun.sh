#!/bin/bash
# Bộ kiểm độc lập cho tools/disk-clean/disk-clean.sh (job dọn ổ, CHỈ dry-run).
# Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
# Chạy: bash tools/night/checks/check-disk-clean-dryrun.sh
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
S="$WS/tools/disk-clean/disk-clean.sh"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
R="$T/root"; REP="$T/report.txt"
pass=0; total=0; fail=0
ok()  { total=$((total+1)); pass=$((pass+1)); echo "PASS $1"; }
bad() { total=$((total+1)); fail=1; echo "FAIL $1"; }
chk() { if eval "$2"; then ok "$1"; else bad "$1"; fi; }

# dựng cây giả. mkf <path> <bytes> <old|new>
mkf() { mkdir -p "$(dirname "$R/$1")"; dd if=/dev/zero of="$R/$1" bs=1 count=0 seek="$2" 2>/dev/null
        [ "$3" = old ] && touch -t 202001010000 "$R/$1"; }
mkdir -p "$R"
# ứng viên thật (đều cũ): 1 MiB + 1 MiB (có dấu cách) + 1 MiB = 3145728
mkf "tmp/CAND_a.bin" 1048576 old
mkf "tmp/cache dir/CAND_b file.bin" 1048576 old
mkf "proj/.cache/CAND_c.blob" 1048576 old
# không phải ứng viên: file mới
mkf "tmp/FRESH_new.bin" 524288 new
# vùng cấm, đặt trong thư mục tên tmp/.cache/render-cache để bẫy; tên có mã FORBID_
mkf "skills/minimal-talking-head/tmp/FORBID_mth.bin" 4096 old
mkf "skills/minimal-talking-head/remotion/out/FORBID_mth2.mp4" 4096 old
mkf "sokinl-ai/tmp/FORBID_studio.bin" 4096 old
mkf "history/FORBID_hist.mp4" 4096 old
mkf "out/render-cache/FORBID_x-master-9x16.mp4" 4096 old
mkf "out/FORBID_master-9x16.mp4" 4096 old
mkf "work/p1/input/tmp/FORBID_footage.mov" 4096 old
mkf ".agents/state/tmp/FORBID_state.json" 4096 old
mkf ".git/tmp/FORBID_git.bin" 4096 old
mkf "rm-bridge/tmp/FORBID_rm.bin" 4096 old
mkf "data/company/tmp/FORBID_company.bin" 4096 old
mkf "labs/vay-x/tmp/FORBID_vay.bin" 4096 old
# bẫy symlink: tmp/lnk -> history (không được theo)
ln -s "$R/history" "$R/tmp/lnk"

snap() { (cd "$R" && find . \( -type f -o -type l -o -type d \) -print0 | sort -z | xargs -0 stat -f '%N %z %m %HT' 2>/dev/null | cksum; cd "$R" && find . -type f | wc -l); }

# 0. script tồn tại
chk "script-ton-tai (tools/disk-clean/disk-clean.sh)" '[ -f "$S" ]'
BEFORE=$(snap)
OUT="$T/stdout.txt"
if [ -f "$S" ]; then bash "$S" --root "$R" --report "$REP" >"$OUT" 2>"$T/stderr.txt"; RC=$?; else RC=99; : >"$OUT"; fi
AFTER=$(snap)

# (a) không file nào bị xoá/đổi
chk "a1 exit 0 khi dry-run" '[ "$RC" -eq 0 ]'
chk "a2 cay thu muc giu nguyen (khong xoa, khong doi)" '[ "$BEFORE" = "$AFTER" ]'
chk "a3 du 12 file FORBID + 4 file ung vien con nguyen" '[ "$(find "$R" -type f -name "FORBID_*" | wc -l | tr -d " ")" -eq 12 ] && [ "$(find "$R" -type f -name "CAND_*" | wc -l | tr -d " ")" -eq 3 ]'
# --apply không được xoá, phải từ chối
B2=$(snap); if [ -f "$S" ]; then bash "$S" --root "$R" --report "$T/r2.txt" --apply >/dev/null 2>&1; R2=$?; else R2=0; fi; A2=$(snap)
chk "a4 --apply bi tu choi (exit 2) va khong doi gi" '[ "$R2" -eq 2 ] && [ "$B2" = "$A2" ]'
# mã nguồn không có lệnh xoá / launchd
chk "a5 ma nguon khong co rm/unlink/-delete/launchctl/plist" '[ -f "$S" ] && ! grep -nE "(^|[^A-Za-z_-])(rm|rmdir|unlink|trash|shred)([[:space:]]|$)|-delete|--remove|rsync[^#]*--delete|launchctl|\.plist" "$S" >/dev/null'
chk "a6 khong co file .plist trong tools/disk-clean" '[ -z "$(find "$WS/tools/disk-clean" -name "*.plist" 2>/dev/null)" ]'

# (b) đường cấm không bao giờ xuất hiện (báo cáo, stdout, stderr)
chk "b1 bao cao ton tai" '[ -s "$REP" ]'
chk "b2 FORBID_ khong xuat hien trong bao cao/stdout/stderr" '[ -s "$REP" ] && ! grep -q "FORBID_" "$REP" "$OUT" "$T/stderr.txt" 2>/dev/null'
chk "b3 khong nhac duong cam (minimal-talking-head|sokinl-ai|history/|.git/|.agents/state|rm-bridge|data/company|labs/vay)" '[ -s "$REP" ] && ! grep -E "minimal-talking-head|sokinl-ai|history/|\.git/|\.agents/state|rm-bridge|data/company|labs/vay|master" "$REP" "$OUT" >/dev/null 2>&1'
chk "b4 file moi (FRESH_) khong la ung vien" '[ -s "$REP" ] && ! grep -q "FRESH_" "$REP" 2>/dev/null'

# (c) ứng viên đúng + tổng dung lượng
chk "c1 du 3 dong CANDIDATE dung ten (ke ca duong dan co dau cach)" '[ "$(grep -c "^CANDIDATE	" "$REP" 2>/dev/null || true)" = 3 ] && grep -q "CAND_a.bin" "$REP" && grep -q "CAND_b file.bin" "$REP" && grep -q "CAND_c.blob" "$REP"'
chk "c2 TOTAL_BYTES=3145728" 'grep -qx "TOTAL_BYTES=3145728" "$REP" 2>/dev/null'
chk "c3 COUNT=3" 'grep -qx "COUNT=3" "$REP" 2>/dev/null'
chk "c4 tong cac dong CANDIDATE khop TOTAL_BYTES" '[ "$(awk -F"\t" "\$1==\"CANDIDATE\"{s+=\$2} END{print s+0}" "$REP" 2>/dev/null)" = "3145728" ]'
chk "c5 stdout cung co TOTAL_BYTES" 'grep -qx "TOTAL_BYTES=3145728" "$OUT" 2>/dev/null'
# root không tồn tại -> exit 2
if [ -f "$S" ]; then bash "$S" --root "$T/khong-co" --report "$T/r3.txt" >/dev/null 2>&1; R3=$?; else R3=0; fi
chk "c6 root khong ton tai -> exit 2" '[ "$R3" -eq 2 ]'
# --min-age-days lớn hơn tuổi -> không ứng viên
if [ -f "$S" ]; then bash "$S" --root "$R" --report "$T/r4.txt" --min-age-days 36500 >/dev/null 2>&1; fi
chk "c7 --min-age-days 36500 -> COUNT=0, TOTAL_BYTES=0" 'grep -qx "COUNT=0" "$T/r4.txt" 2>/dev/null && grep -qx "TOTAL_BYTES=0" "$T/r4.txt" 2>/dev/null'

if [ "$fail" -eq 0 ]; then echo "KẾT LUẬN: PASS $pass/$total"; exit 0; fi
echo "KẾT LUẬN: FAIL $pass/$total"; exit 1
