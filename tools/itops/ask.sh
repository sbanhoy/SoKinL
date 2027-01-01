#!/usr/bin/env bash
# tools/itops/ask.sh — IT Helpdesk & SRE Advisor dùng deepseek/deepseek-v4.1-flash qua Command-Code Cloud
# (Giảm tải 100% RAM/CPU cho Mac mini. Model duy nhất theo luật anh Long 13/11/2026:
#  deepseek/deepseek-v4.1-flash. Lỗi thì thử lại 1 lần với đúng model đó, không đổi model.)
set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE="$(cd "$SCRIPT_DIR/../.." && pwd)"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

MODEL="deepseek/deepseek-v4.1-flash"
CC_BIN="$(command -v command-code || command -v cmd || echo /opt/homebrew/bin/command-code)"
if [ ! -x "$CC_BIN" ] && command -v cmd >/dev/null 2>&1; then
  CC_BIN="$(command -v cmd)"
fi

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

# 1. Gom context gọn từ health.mjs (timeout 4s, không đọc log thô, không secret)
HEALTH_CONTEXT=$(node -e '
import { execFileSync } from "node:child_process";
try {
  const healthScript = process.argv[1];
  const out = execFileSync("node", [healthScript, "--json"], { timeout: 4000, encoding: "utf8" });
  const data = JSON.parse(out);
  const lines = (data.checks || []).map(c => `- ${c.label}: ${c.status.toUpperCase()} (${c.detail})`);
  console.log(`[Trạng thái hạ tầng (${(data.overall || "UNKNOWN").toUpperCase()})]:\n` + lines.join("\n"));
} catch (e) {
  // timeout hoặc lỗi -> bỏ qua
}
' "$SCRIPT_DIR/health.mjs" 2>/dev/null || true)

# 2. System prompt chuẩn hóa từ ROLE.md (IT Helpdesk & SRE, ≤15 dòng, không bịa số, không lộ secret)
SYSTEM_PROMPT="Bạn là Chuyên gia Quản trị Hệ thống (SRE & IT Helpdesk) của SoKinL AI Studio trên máy Mac mini.
Nhiệm vụ: giải đáp kỹ thuật, chẩn đoán lỗi dựng video, kiểm tra trạng thái Studio (4317), Flow Music Cache, Cloudflare Tunnel, tài nguyên máy và điều phối giảm tải phần cứng lên đám mây (deepseek/deepseek-v4.1-flash & Google Flow).
Nguyên tắc:
1. Trả lời bằng tiếng Việt ngắn gọn, súc tích (≤15 dòng), bám sát dữ liệu trạng thái được cung cấp.
2. Không bịa số liệu hay suy diễn khi chưa có bằng chứng thực tế.
3. Tuyệt đối không yêu cầu người dùng cung cấp hoặc làm lộ thông tin bí mật (token, passcode, API key, .env).
4. Không tự ý đề xuất thực hiện thay đổi huỷ diệt dữ liệu (L3/L4) khi chưa được duyệt.
5. Nếu không đủ dữ liệu, hãy nói rõ chưa có dữ liệu và chỉ dẫn chạy lệnh: node tools/itops/health.mjs"

# 3. Xử lý --dry-run
if [ "$DRY_RUN" = true ]; then
  echo "=== IT Helpdesk System Prompt (Model: $MODEL) ==="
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

# 4. Ghép prompt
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

# 5. Gọi API Command Code trực tiếp với deepseek/deepseek-v4.1-flash (nhanh, không tốn RAM Mac mini) hoặc qua CLI
CMD_ENV_FILE="$WORKSPACE/.agents/state/cmdcode.env"
ANSWER=$(node -e '
import fs from "node:fs";
const envFile = process.argv[1];
const model = process.argv[2];
const sysPrompt = process.argv[3];
const usrPrompt = process.argv[4];

let apiKey = process.env.CMD_API_KEY || "";
if (!apiKey && fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split("\n")) {
    const m = line.match(/^\s*CMD_API_KEY\s*=\s*(.+)\s*$/);
    if (m) apiKey = m[1].trim().replace(/^["'\'']|["'\'']$/g, "");
  }
}
if (!apiKey) process.exit(2);

async function ask(m) {
  const res = await fetch("https://api.commandcode.ai/provider/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}`, "CommandCode-Session-Id": crypto.randomUUID() },
    body: JSON.stringify({
      model: m,
      temperature: 0.2,
      max_tokens: 8000,
      messages: [
        { role: "system", content: sysPrompt },
        { role: "user", content: usrPrompt }
      ]
    }),
    signal: AbortSignal.timeout(45000)
  });
  if (!res.ok) return null;
  const data = await res.json();
  const txt = data?.choices?.[0]?.message?.content;
  return typeof txt === "string" && txt.trim() ? txt.trim() : null;
}

(async () => {
  // Luật anh Long 13/11/2026: chỉ deepseek/deepseek-v4.1-flash; lỗi thì thử lại 1 lần, không đổi model.
  for (let attempt = 0; attempt < 2; attempt++) {
    const ans = await ask(model).catch(() => null);
    if (ans) {
      console.log(ans);
      return;
    }
  }
  process.exit(1);
})();
' "$CMD_ENV_FILE" "$MODEL" "$SYSTEM_PROMPT" "$USER_CONTENT" 2>/dev/null || true)

# Fallback sang CLI nếu gọi HTTP trực tiếp không có key. Cùng một model, thử tối đa 2 lần.
for attempt in 1 2; do
  if [[ -n "$ANSWER" ]] || [ ! -x "$CC_BIN" ]; then
    break
  fi
  ANSWER=$(printf '%s\n\n%s\n' "$SYSTEM_PROMPT" "$USER_CONTENT" \
    | "${TO[@]}" "$CC_BIN" -p -m "$MODEL" --no-session --safe-mode 2>/dev/null | sed '/^[[:space:]]*$/d' || true)
done

if [[ -z "$ANSWER" ]]; then
  if [[ -f "$SCRIPT_DIR/audit.mjs" ]]; then
    node "$SCRIPT_DIR/audit.mjs" append "ASK_HELPDESK" "fail" "it-ops-agent" "$EVIDENCE" >/dev/null 2>&1 || true
  fi
  echo "Cảnh báo: Command-Code không trả lời (model: $MODEL). Kiểm tra: .agents/state/cmdcode.env" >&2
  exit 1
fi

# 6. Ghi audit thành công và xuất câu trả lời
if [[ -f "$SCRIPT_DIR/audit.mjs" ]]; then
  node "$SCRIPT_DIR/audit.mjs" append "ASK_HELPDESK" "pass" "it-ops-agent" "$EVIDENCE" >/dev/null 2>&1 || true
fi

echo "$ANSWER"
exit 0
