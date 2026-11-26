#!/bin/bash
# Bộ kiểm gemini-cache-2611: xoá cache Gemini, giữ nguyên cache app khác.
# Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
C="$HOME/Library/Caches"

# 1. Gemini cache còn ≤ 40 MB (trước 204 MB)
g=$(du -sm "$C/com.google.GeminiMacOS" 2>/dev/null | awk '{print $1}'); g=${g:-0}
[ "$g" -le 40 ] && ok "gemini-con-${g}MB" || bad "gemini-con-${g}MB (can <=40)"

# 2. Cache app khác KHÔNG bị đụng
for p in BraveSoftware com.brave.Browser com.vng.zalo.ShipIt com.intsig.CamScannerDesktop.ShipIt; do
  [ -d "$C/$p" ] && ok "giu-$p" || bad "mat-$p"
done

# 3. Có sổ xoá kèm tổng MB
L=".agents/runs/gemini-cache-2611/da-xoa.txt"
[ -s "$L" ] && grep -qiE "t[oổ]ng" "$L" && ok so-da-xoa || bad "thieu-$L-hoac-dong-tong"

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"; exit $fail
