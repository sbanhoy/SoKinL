#!/usr/bin/env bash
# tools/itops/test-itops.sh — End-to-End Test Suite for IT Operations Agent
# Kiểm thử toàn diện health check, backup dry-run, daily brief, và cryptographically verified audit log.
# Không start/stop bất kỳ service nào. Exit code 0 khi tất cả PASS.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE="$(cd "$SCRIPT_DIR/../.." && pwd)"

FAILED=0

step_pass() {
  echo "  [PASS] $1"
}

step_fail() {
  echo "  [FAIL] $1" >&2
  FAILED=$((FAILED + 1))
}

echo "=========================================================="
echo "    BỘ KIỂM THỬ TỰ ĐỘNG IT OPERATIONS AGENT (SUITE)       "
echo "=========================================================="
echo "Thời gian bắt đầu: $(date '+%Y-%m-%d %H:%M:%S %Z')"
echo "Thư mục làm việc: $WORKSPACE"
echo ""

# 1. Kiểm thử cú pháp toàn bộ scripts
echo "Bước 1: Kiểm thử cú pháp Node.js & Bash..."
if node --check "$SCRIPT_DIR/health.mjs" 2>/dev/null; then
  step_pass "Cú pháp tools/itops/health.mjs hợp lệ"
else
  step_fail "Cú pháp tools/itops/health.mjs lỗi"
fi

if node --check "$SCRIPT_DIR/daily-brief.mjs" 2>/dev/null; then
  step_pass "Cú pháp tools/itops/daily-brief.mjs hợp lệ"
else
  step_fail "Cú pháp tools/itops/daily-brief.mjs lỗi"
fi

if node --check "$SCRIPT_DIR/audit.mjs" 2>/dev/null; then
  step_pass "Cú pháp tools/itops/audit.mjs hợp lệ"
else
  step_fail "Cú pháp tools/itops/audit.mjs lỗi"
fi

if bash -n "$SCRIPT_DIR/backup.sh" 2>/dev/null; then
  step_pass "Cú pháp tools/itops/backup.sh hợp lệ"
else
  step_fail "Cú pháp tools/itops/backup.sh lỗi"
fi

# 2. Kiểm thử health check & JSON contract
echo ""
echo "Bước 2: Kiểm thử Health Check (Contract & Schema & Timing)..."
START_TIME=$(date +%s)
HEALTH_OUT=$(node "$SCRIPT_DIR/health.mjs" --json)
END_TIME=$(date +%s)
DURATION=$((END_TIME - START_TIME))

if [[ $DURATION -lt 20 ]]; then
  step_pass "Thời gian chạy health.mjs là ${DURATION}s (< 20s)"
else
  step_fail "Thời gian chạy health.mjs quá chậm: ${DURATION}s (yêu cầu < 20s)"
fi

SCHEMA_TEST=$(node -e '
try {
  const data = JSON.parse(process.argv[1]);
  if (!data.generated_at || isNaN(Date.parse(data.generated_at))) throw new Error("generated_at không phải ISO string");
  if (!["pass", "warn", "fail"].includes(data.overall)) throw new Error("overall không hợp lệ: " + data.overall);
  if (!Array.isArray(data.checks)) throw new Error("checks không phải mảng");
  if (data.checks.length < 8) throw new Error("Số checks (" + data.checks.length + ") < 8");
  for (const c of data.checks) {
    if (!c.id || !c.label || !c.detail) throw new Error("Check thiếu id/label/detail: " + JSON.stringify(c));
    if (!["pass", "warn", "fail"].includes(c.status)) throw new Error("Check " + c.id + " status không hợp lệ: " + c.status);
  }
  console.log("SCHEMA_OK:" + data.checks.length);
} catch (err) {
  console.error("SCHEMA_ERR:" + err.message);
  process.exit(1);
}
' "$HEALTH_OUT" 2>&1)

if [[ "$SCHEMA_TEST" =~ ^SCHEMA_OK:([0-9]+) ]]; then
  TOTAL_C="${BASH_REMATCH[1]}"
  step_pass "Schema health.json đạt chuẩn contract (${TOTAL_C} checks)"
else
  step_fail "Schema health.json không đạt: $SCHEMA_TEST"
fi

# 3. Kiểm thử Backup Dry-run & Secret Leak Prevention
echo ""
echo "Bước 3: Kiểm thử Backup Dry-Run & Ngăn chặn lộ Secret..."
DRY_LOG="/tmp/itops-test-backup-dry.log"
bash "$SCRIPT_DIR/backup.sh" --dry-run > "$DRY_LOG" 2>&1

if grep -qi "backup" "$DRY_LOG"; then
  step_pass "Lệnh backup.sh --dry-run thực thi thành công"
else
  step_fail "backup.sh --dry-run không in thông điệp backup"
fi

# Kiểm tra xem có bất kỳ file nhạy cảm nào xuất hiện trong danh sách nguồn không
LEAK_CHECK=$(grep -E '(\.env|\.access-token|LIVE-URLS\.txt|accounts\.json|web-password|web-secret|\.pem|\.key)' "$DRY_LOG" | grep -v "Loại trừ" || true)
if [[ -z "$LEAK_CHECK" ]]; then
  step_pass "Không có file secret nào bị đưa vào danh mục backup"
else
  step_fail "Phát hiện file secret trong backup list: $LEAK_CHECK"
fi

# 4. Kiểm thử Daily Brief
echo ""
echo "Bước 4: Kiểm thử Daily IT Operations Brief..."
BRIEF_LOG="/tmp/itops-test-brief.md"
node "$SCRIPT_DIR/daily-brief.mjs" > "$BRIEF_LOG" 2>/dev/null

if [[ -s "$BRIEF_LOG" ]] && grep -qi "tình trạng" "$BRIEF_LOG"; then
  step_pass "Tạo Daily Brief thành công"
else
  step_fail "Không tạo được Daily Brief hoặc file rỗng"
fi

# Kiểm tra đủ 8 mục theo yêu cầu
SECTIONS_CHECK=$(node -e '
const fs = require("fs");
const text = fs.readFileSync("/tmp/itops-test-brief.md", "utf8");
const required = [
  "1. Tình trạng tổng thể",
  "2. Dịch vụ trọng yếu",
  "3. Sự cố",
  "4. Sao lưu",
  "5. An toàn thông tin",
  "6. Hành động chờ duyệt",
  "7. Chi phí",
  "8. Việc tiếp theo"
];
const missing = required.filter(r => !text.includes(r));
if (missing.length > 0) {
  console.error("Thiếu các mục: " + missing.join(", "));
  process.exit(1);
}
console.log("ALL_8_SECTIONS_PRESENT");
' 2>&1)

if [[ "$SECTIONS_CHECK" == "ALL_8_SECTIONS_PRESENT" ]]; then
  step_pass "Báo cáo Daily Brief có đầy đủ 8 mục tiêu chuẩn"
else
  step_fail "Daily Brief thiếu mục: $SECTIONS_CHECK"
fi

# 5. Kiểm thử Audit Trail & Tamper Detection
echo ""
echo "Bước 5: Kiểm thử Audit Append & Tamper Detection..."
AUDIT_TEMP="/tmp/itops-test-audit.log"
rm -f "$AUDIT_TEMP"

node -e "
const { appendAuditLog, verifyAuditLog } = await import('$SCRIPT_DIR/audit.mjs');
appendAuditLog({ action: 'TEST_ACT_1', result: 'OK', actor: 'test-runner', evidence: 'step1', logPath: '$AUDIT_TEMP' });
appendAuditLog({ action: 'TEST_ACT_2', result: 'OK', actor: 'test-runner', evidence: 'step2', logPath: '$AUDIT_TEMP' });
const v1 = verifyAuditLog('$AUDIT_TEMP');
if (!v1.ok) throw new Error('Verify ban đầu thất bại');
" 2>/dev/null

if [[ $? -eq 0 ]]; then
  step_pass "Audit append và verify chuỗi hợp lệ thành công"
else
  step_fail "Audit append và verify thất bại"
fi

# Giả lập sửa đổi dữ liệu (tampering)
sed -i '' 's/TEST_ACT_1/TAMPERED_ACT_1/' "$AUDIT_TEMP"
TAMPER_RESULT=$(node "$SCRIPT_DIR/audit.mjs" verify "$AUDIT_TEMP" 2>&1 || true)

if echo "$TAMPER_RESULT" | grep -qi "FAIL"; then
  step_pass "Tamper Detection phát hiện sửa đổi log chính xác (Phản hồi: FAIL)"
else
  step_fail "Tamper Detection không phát hiện được log bị sửa!"
fi

rm -f "$AUDIT_TEMP"

# 6. Tổng kết
echo ""
echo "=========================================================="
if [[ $FAILED -eq 0 ]]; then
  echo "=> KẾT QUẢ: TẤT CẢ CÁC BƯỚC KIỂM THỬ ĐỀU ĐẠT CHUẨN (PASS)."
  echo "=========================================================="
  exit 0
else
  echo "=> KẾT QUẢ: CÓ $FAILED BƯỚC KIỂM THỬ THẤT BẠI (FAIL)." >&2
  echo "=========================================================="
  exit 1
fi
