#!/usr/bin/env bash
# chat-handoff.sh — bàn giao giữa các CHAT với anh Long, đặt tên theo ID chat để không trùng/không đè.
# (Khác tools/handoff.sh: cái đó là cầu DSH ↔ agent GUI.)
#
#   bash tools/chat-handoff.sh new [tiêu-đề]   # tạo .agents/state/HANDOFF-<session>.md + cập nhật registry
#   bash tools/chat-handoff.sh list            # 10 handoff chat gần nhất
#   bash tools/chat-handoff.sh latest          # in đường dẫn handoff mới nhất
#
# HANDOFF-LATEST.md từ 03/11/2026 là BẢNG 8 phiên gần nhất (không còn một con trỏ đè),
# để chat mới thấy được các chat đang chạy song song, không "quên" chat vừa xong.
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
STATE="${STATE_DIR:-$ROOT/.agents/state}"
SID="${DSH_SESSION_ID:-session-$(date '+%Y%m%d-%H%M%S')}"
FILE="$STATE/HANDOFF-$SID.md"
mkdir -p "$STATE"

short_sid() { printf '%s' "$1" | sed -e 's/^session-//' -e 's/^\(.\{8\}\).*/\1/'; }

# Bảng 8 phiên gần nhất: file | chat | scope | cập nhật
write_registry() {
  local tmp="$STATE/.HANDOFF-LATEST.tmp" f n=0 chat scope mt newest
  newest="$(ls -t "$STATE"/HANDOFF-*.md 2>/dev/null | grep -v 'HANDOFF-LATEST' | head -1)"
  {
    printf '# Bàn giao đa chat\n\n'
    printf -- '- Mới nhất: `%s`\n' "$(basename "${newest:-$FILE}")"
    printf -- '- Chat này: `%s`\n' "$SID"
    printf -- '- Cập nhật: %s\n\n' "$(date '+%Y-%m-%d %H:%M %z')"
    printf '| # | chat | file | scope | cập nhật |\n|---|---|---|---|---|\n'
    while IFS= read -r f; do
      n=$((n + 1))
      chat="$(sed -n 's/^- chat[^:]*: *`\([^`]*\)`.*/\1/p' "$f" | head -1)"
      [ -n "$chat" ] || chat="$(basename "$f" .md | sed 's/^HANDOFF-//')"
      scope="$(sed -n 's/^- scope: *\(.*\)/\1/p' "$f" | head -1)"
      mt="$(date -r "$f" '+%m-%d %H:%M' 2>/dev/null || echo '?')"
      printf '| %d | %s | `%s` | %s | %s |\n' "$n" "$chat" "$(basename "$f")" "${scope:--}" "$mt"
    done < <(ls -t "$STATE"/HANDOFF-*.md 2>/dev/null | grep -v 'HANDOFF-LATEST' | head -8)
    printf '\nChat mới: đọc file mới nhất, rồi chạy `bash tools/scope-claim.sh status` xem thư mục nào đang bị giữ.\n'
  } > "$tmp"
  mv "$tmp" "$STATE/HANDOFF-LATEST.md"
}

case "${1:-}" in
  new)
    title="${2:-handoff}"
    force_reason=""
    if [ "${3:-}" = "--force" ]; then force_reason="${4:-không ghi lý do}"; fi
    # Cổng quy trình: plan đang mở phải tick hết ô và có .progress.md (AGENTS.md §13.1).
    if [ -f "$ROOT/tools/plan-gate.mjs" ] && command -v node >/dev/null 2>&1; then
      gate_out="$(node "$ROOT/tools/plan-gate.mjs" 2>&1)"
      if [ $? -ne 0 ]; then
        if [ -z "$force_reason" ]; then
          printf '%s\n' "$gate_out" >&2
          echo "CHẶN: plan đang mở còn ô [ ] hoặc thiếu .progress.md." >&2
          echo "Sửa plan, hoặc: bash tools/chat-handoff.sh new \"<tiêu đề>\" --force \"<lý do>\"" >&2
          exit 1
        fi
        echo "cổng plan: BỎ QUA có lý do — $force_reason"
      fi
    fi
    if [ -f "$FILE" ]; then
      echo "đã có: ${FILE#$ROOT/} (giữ nguyên, không đè)"
    else
      cat > "$FILE" <<EOF
# HANDOFF — $title

- chat/session: \`$SID\`
- scope: 
- tạo lúc: $(date '+%Y-%m-%d %H:%M %z')

## Đang làm / trạng thái
-

## Đã xong
-

## Next (chat sau làm tiếp)
1.

## Verify nhanh
\`\`\`
\`\`\`
EOF
      echo "tạo: ${FILE#$ROOT/}"
      if [ -n "$force_reason" ]; then
        printf -- '\n- cổng plan: bỏ qua có lý do — %s\n' "$force_reason" >> "$FILE"
      fi
    fi
    write_registry
    # chat kết thúc thì trả hết khoá thư mục của mình
    if [ -f "$ROOT/tools/scope-claim.sh" ]; then
      STATE_DIR="$STATE" bash "$ROOT/tools/scope-claim.sh" release --all >/dev/null 2>&1 || true
    fi
    ;;
  list)
    ls -t "$STATE"/HANDOFF-*.md 2>/dev/null | grep -v "HANDOFF-LATEST" | head -10 | sed "s|$ROOT/||"
    ;;
  latest)
    ls -t "$STATE"/HANDOFF-*.md 2>/dev/null | grep -v "HANDOFF-LATEST" | head -1 | sed "s|$ROOT/||"
    ;;
  registry)   # chỉ dựng lại bảng, không tạo file handoff
    write_registry
    echo "registry: ${STATE#$ROOT/}/HANDOFF-LATEST.md"
    ;;
  *)
    echo "usage: chat-handoff.sh new [title] | list | latest | registry"
    ;;
esac
