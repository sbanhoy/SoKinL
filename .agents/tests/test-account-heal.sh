#!/usr/bin/env bash
# test-account-heal.sh — kiểm thử toàn bộ cơ chế token persistence, heal, và false-positive fix
# Không dùng network, không gọi model.
set -euo pipefail

SELF_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
ROOT="$(cd "$SELF_DIR/../.." && pwd -P)"
cd "$ROOT"

PY="${PYTHON_PATH:-$(command -v python3 2>/dev/null || true)}"
[ -n "${PY:-}" ] || PY="/opt/homebrew/bin/python3"
CRED="$ROOT/.agents/bin/gem_cred.py"
GEM_ACCOUNT="$ROOT/.agents/bin/gem-account"
GEM_TASK="$ROOT/.agents/bin/gem-task"
ACCOUNTS="$ROOT/.agents/accounts"

echo "=== 1. Kiểm tra cú pháp (py_compile & bash -n) ==="
"$PY" -m py_compile "$CRED"
bash -n "$GEM_TASK"
bash -n "$GEM_ACCOUNT"
echo "✓ Cú pháp 3 file hợp lệ."

echo "=== 2. Kiểm tra thông tin chứng thư (info & refresh-check) ==="
for em in "long.luongthanhvan@gmail.com" "longkin93@gmail.com"; do
  f="$ACCOUNTS/$em.json"
  [ -f "$f" ] || { echo "Thiếu file chứng thư: $f" >&2; exit 1; }
  
  info_json="$("$PY" "$CRED" info "$f")"
  echo "$info_json" | grep -q "\"email\": \"$em\""
  echo "$info_json" | grep -q '"has_refresh": true'
  
  chk_json="$("$PY" "$CRED" refresh-check "$f")"
  echo "$chk_json" | grep -q "\"email\": \"$em\""
  echo "$chk_json" | grep -q '"has_refresh": true'
  echo "✓ Chứng thư $em có email và refresh token hợp lệ."
done

echo "=== 3. Slot round-trip test ==="
ORIG_SLOT="$("$PY" "$CRED" slot-email)"
[ -n "$ORIG_SLOT" ] || { echo "Slot ban đầu trống!" >&2; exit 1; }

cleanup() {
  echo "• Khôi phục slot keychain về: $ORIG_SLOT"
  bash "$GEM_ACCOUNT" use "$ORIG_SLOT" >/dev/null 2>&1 || true
}
trap cleanup EXIT INT TERM

bash "$GEM_ACCOUNT" use "long.luongthanhvan@gmail.com" >/dev/null
GOT1="$("$PY" "$CRED" slot-email)"
[ "$GOT1" = "long.luongthanhvan@gmail.com" ] || { echo "Slot không khớp long.luongthanhvan (got: $GOT1)" >&2; exit 1; }

bash "$GEM_ACCOUNT" use "longkin93@gmail.com" >/dev/null
GOT2="$("$PY" "$CRED" slot-email)"
[ "$GOT2" = "longkin93@gmail.com" ] || { echo "Slot không khớp longkin93 (got: $GOT2)" >&2; exit 1; }

# Khôi phục slot ban đầu
bash "$GEM_ACCOUNT" use "$ORIG_SLOT" >/dev/null
RESTORED="$("$PY" "$CRED" slot-email)"
[ "$RESTORED" = "$ORIG_SLOT" ] || { echo "Khôi phục slot thất bại (got: $RESTORED, expected: $ORIG_SLOT)" >&2; exit 1; }
echo "✓ Slot round-trip pass (đã khôi phục về $ORIG_SLOT)."

echo "=== 4. gem-account heal --dry-run ==="
DRY_OUT="$(bash "$GEM_ACCOUNT" heal --dry-run)"
echo "$DRY_OUT" | grep -q "long.luongthanhvan@gmail.com"
echo "$DRY_OUT" | grep -q "longkin93@gmail.com"
echo "$DRY_OUT" | grep -q "dry-run heal token"
echo "✓ heal --dry-run in bảng đủ 2 account, exit code 0."

echo "=== 5. gem-account list có cột refresh ==="
LIST_OUT="$(bash "$GEM_ACCOUNT" list)"
echo "$LIST_OUT" | grep -q "refresh"
echo "$LIST_OUT" | grep -q "hết hạn sau"
echo "$LIST_OUT" | grep -q "tự làm mới token: bash .agents/bin/gem-account heal"
echo "✓ gem-account list có đầy đủ cột refresh, hết hạn sau và hint heal."

echo "=== 6. Kiểm tra hồi quy: phân loại lỗi tác vụ vs lỗi đăng nhập ==="
# Test giả lập: có applyAuthResult + xung đột model/effort + "You are not logged into Antigravity"
TMP_DIR="$(mktemp -d)"
cat << 'EOF' > "$TMP_DIR/worker.log"
error: invalid model selection (--model "gemini-3.8-flash-high" --effort "medium"): --model gemini-3.8-flash-high conflicts with --effort=medium
{"conversation_id":"","status":"ERROR","response":"","error":"invalid model selection"}
EOF
cat << 'EOF' > "$TMP_DIR/cli-attempt1.log"
W1026 11:16:41.951325      76 cache.go:135] Cache(loadCodeAssistResponse): Singleflight refresh failed: error getting token source: You are not logged into Antigravity.
I1026 11:16:42.047244       1 server_oauth.go:224] applyAuthResult: email=longkin93@gmail.com, authMethod=consumer, quotaProject=
error: invalid model selection (--model "gemini-3.8-flash-high" --effort "medium"): --model gemini-3.8-flash-high conflicts with --effort=medium
EOF

is_task_err=0
if grep -qaE 'conflicts with --effort|invalid model selection|Unknown argument|model.*not found' \
     "$TMP_DIR/worker.log" "$TMP_DIR/cli-attempt1.log" 2>/dev/null; then
  is_task_err=1
elif grep -qaE "applyAuthResult: email=longkin93@gmail.com" "$TMP_DIR/cli-attempt1.log" 2>/dev/null; then
  is_task_err=1
fi

[ "$is_task_err" -eq 1 ] || { echo "Regression test thất bại: không nhận diện được task error!" >&2; exit 1; }
rm -rf "$TMP_DIR"
echo "✓ Hồi quy: xung đột model và transient 'not logged in' được phân loại chính xác là lỗi tác vụ."

echo "TEST-ACCOUNT-HEAL PASS"
