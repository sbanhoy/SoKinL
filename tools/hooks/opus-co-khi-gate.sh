#!/bin/bash
# Hook PreToolUse(Bash) — 2 cổng anh Long duyệt 08/12/2026 («Làm 2 cổng»), sau test ngẫu nhiên: Opus tự ôm cắt/render + bỏ D1.
# Cổng 1 (cơ khí): chat Claude Code gõ lệnh cơ khí (ffmpeg, remotion render, whisper, p1*/p4* của skill, script render)
#   → hỏi ANH bấm duyệt (permissionDecision=ask). Đúng đường: phiếu DSH qua ~/claude-bridge/run-task.sh.
#   Miễn: worker headless có DSH_SESSION_ID (đúng vai chạy máy). remotion still (soi ảnh tĩnh) không chặn.
# Cổng 2 (D1): `remotion render` trong thư mục job work/<ngày>-<tên>/ mà job chưa có dòng D1 anh chọn → TỪ CHỐI (deny).
set -u
IN=$(cat)
[ -n "${DSH_SESSION_ID:-}" ] && exit 0
CMD=$(printf '%s' "$IN" | jq -r '.tool_input.command // empty')
CWD=$(printf '%s' "$IN" | jq -r '.cwd // empty')
[ -z "$CMD" ] && exit 0
WS="/Users/luongthanhvanlong/VScode/Content Creater"
out() { jq -n --arg d "$1" --arg r "$2" '{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:$d,permissionDecisionReason:$r}}'; exit 0; }
MECH='(^|[^A-Za-z_./-])ffmpeg([[:space:]]|$)|remotion[[:space:]]+render|faster_whisper|WhisperModel|(^|/)p1[a-i]_[A-Za-z0-9_]+\.py|(^|/)p4[a-d_][A-Za-z0-9_]*\.py|render[-_][A-Za-z0-9_.-]*\.sh'
printf '%s' "$CMD" | grep -Eq "$MECH" || exit 0
if printf '%s' "$CMD" | grep -Eq 'remotion[[:space:]]+render'; then
  JOB=$(printf '%s\n%s' "$CMD" "$CWD" | grep -Eo 'work/[0-9]{4}-[0-9]{2}-[0-9]{2}-[^/ "'"'"']+' | head -1)
  # D1 là cổng của VIDEO (minimal-talking-head). Job hiệu ứng làm riêng (anh Long 18/12: «đã tách biệt rõ
  # là hiệu ứng làm riêng») khai dòng «loai: hieu-ung» trong <job>/MUC-DICH.md → không xét D1.
  if [ -n "$JOB" ] && grep -Eqs '^loai: hieu-ung' "$WS/$JOB/MUC-DICH.md"; then JOB=""; fi
  if [ -n "$JOB" ] && ! R=$(bash "$WS/skills/minimal-talking-head/checks/check-d1.sh" "$WS/$JOB" 2>&1); then
    out deny "CỔNG D1 (anh Long 08/12): $R"
  fi
fi
out ask "CỔNG CƠ KHÍ (anh Long 08/12): lệnh cắt/mux/render/chép lời là việc DSH (AGENTS §0.1) — viết phiếu, chạy ~/claude-bridge/run-task.sh. Chỉ chạy tay khi anh bấm duyệt lần này."
