#!/usr/bin/env bash
# tools/itops/ask.sh — IT Helpdesk Local CLI dùng model FREE qua command-code (Gemma4/Ollama đã gỡ 2026-10-31)
# Cung cấp giao diện hỏi đáp IT hỗ trợ vận hành SoKinL AI Studio và Flow App
set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE="$(cd "$SCRIPT_DIR/../.." && pwd)"

MODEL="${IT_MODEL:-reflection/beam:free}"
CC_BIN="$(command -v command-code || echo /opt/homebrew/bin/command-code)"
# macOS không có `timeout` mặc định
if command -v timeout >/dev/null 2>&1; then TO=(timeout 180)
elif command -v gtimeout >/dev/null 2>&1; then TO=(gtimeout 180)
else TO=(); fi

DRY_RUN=false
ARG_PARTS=()

for arg in "$@"; do
  if [[ "$arg" == "--dry-run" ]]; then
    DRY_RUN=true
  else
    ARG_PARTS+=("$arg")
  fi
done

QUESTION=""
if [[ ${#ARG_PARTS[@]} -gt 0 ]]; then
  QUESTION="${ARG_PARTS[*]}"
fi

if [[ -z "$QUESTION" ]]; then
  if [ ! -t 0 ]; then
    STDIN_DATA=$(cat)
    STDIN_DATA=$(echo "$STDIN_DATA" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//')
    if [[ -n "$STDIN_DATA" ]]; then
      QUESTION="$STDIN_DATA"
    fi
  fi
fi

if [[ -z "$QUESTION" ]]; then
  if [ "$DRY_RUN" = true ]; then
    QUESTION="(Kiểm thử dry-run không truyền câu hỏi)"
  else
    echo "Lỗi: Thiếu câu hỏi. Cú pháp: bash tools/itops/ask.sh \"<câu hỏi>\" hoặc truyền qua stdin." >&2
    exit 1
  fi
fi

# 1. Gom context gọn từ health.mjs (timeout 3s, không đọc log thô, không secret)
HEALTH_CONTEXT=$(node -e '
import { execFileSync } from "node:child_process";
try {
  const healthScript = process.argv[1];
  const out = execFileSync("node", [healthScript, "--json"], { timeout: 3000, encoding: "utf8" });
  const data = JSON.parse(out);
  const lines = (data.checks || []).map(c => `- ${c.label}: ${c.status.toUpperCase()} (${c.detail})`);
  console.log(`[Trạng thái hạ tầng (${(data.overall || "UNKNOWN").toUpperCase()})]:\n` + lines.join("\n"));
} catch (e) {
  // timeout (>3s) hoặc lỗi -> bỏ qua
}
' "$SCRIPT_DIR/health.mjs" 2>/dev/null || true)

# 2. System prompt chuẩn hóa từ ROLE.md (IT Helpdesk, ≤15 dòng, không bịa số, không lộ secret)
SYSTEM_PROMPT="Bạn là trợ lý IT Helpdesk của SoKinL AI trên máy Mac cục bộ.
Nhiệm vụ: giải đáp kỹ thuật, kiểm tra trạng thái Studio (4317), Flow (4318), tunnel, tài nguyên máy.
Nguyên tắc:
1. Trả lời bằng tiếng Việt ngắn gọn, súc tích (≤15 dòng), bám sát dữ liệu trạng thái được cung cấp.
2. Không bịa số liệu hay suy diễn khi chưa có bằng chứng thực tế.
3. Tuyệt đối không yêu cầu người dùng cung cấp hoặc làm lộ thông tin bí mật (token, passcode, API key, .env).
4. Không tự ý đề xuất tự tạo task hoặc thực hiện thay đổi nguy hiểm khi chưa được duyệt.
5. Nếu không đủ dữ liệu, hãy nói rõ chưa có dữ liệu và chỉ dẫn chạy lệnh: node tools/itops/health.mjs"

# 3. Xử lý --dry-run
if [ "$DRY_RUN" = true ]; then
  echo "=== IT Helpdesk System Prompt ==="
  echo "$SYSTEM_PROMPT"
  echo ""
  echo "=== Trạng thái hệ thống (Context) ==="
  if [[ -n "$HEALTH_CONTEXT" ]]; then
    echo "$HEALTH_CONTEXT"
  else
    echo "(Không có context trạng thái)"
  fi
  echo ""
  echo "=== Câu hỏi ==="
  echo "$QUESTION"
  exit 0
fi

# 4. Ghép prompt gửi command-code (headless)
if [[ -n "$HEALTH_CONTEXT" ]]; then
  USER_CONTENT="$HEALTH_CONTEXT

[Câu hỏi từ người dùng]:
$QUESTION"
else
  USER_CONTENT="[Câu hỏi từ người dùng]:
$QUESTION"
fi


# Chuẩn bị evidence audit (≤80 ký tự, thời gian)
CLEAN_Q=$(echo "$QUESTION" | tr '\n' ' ' | sed 's/[[:space:]]\+/ /g' | sed 's/^ //;s/ $//')
TIME_STR=$(date '+%Y-%m-%d %H:%M:%S')
TRUNC_Q="${CLEAN_Q:0:50}"
EVIDENCE="Q: ${TRUNC_Q} | ${TIME_STR}"
EVIDENCE="${EVIDENCE:0:80}"

# 5. Gọi command-code headless (model free), timeout 180s
ANSWER=$(printf '%s\n\n%s\n' "$SYSTEM_PROMPT" "$USER_CONTENT" \
  | "${TO[@]}" "$CC_BIN" -p -m "$MODEL" --no-session --safe-mode 2>/dev/null | sed '/^[[:space:]]*$/d' || true)

if [[ -z "$ANSWER" ]]; then
  if [[ -f "$SCRIPT_DIR/audit.mjs" ]]; then
    node "$SCRIPT_DIR/audit.mjs" append "ASK_HELPDESK" "fail" "it-ops-agent" "$EVIDENCE" >/dev/null 2>&1 || true
  fi
  echo "Cảnh báo: command-code không trả lời (model: $MODEL). Kiểm tra: command-code -p -m $MODEL 'ok'" >&2
  exit 1
fi

# 6. Ghi audit thành công và xuất câu trả lời
if [[ -f "$SCRIPT_DIR/audit.mjs" ]]; then
  node "$SCRIPT_DIR/audit.mjs" append "ASK_HELPDESK" "pass" "it-ops-agent" "$EVIDENCE" >/dev/null 2>&1 || true
fi

echo "$ANSWER"
exit 0
