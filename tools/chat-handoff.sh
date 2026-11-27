#!/usr/bin/env bash
# chat-handoff.sh — bàn giao giữa các CHAT với anh Long, đặt tên theo ID chat để không trùng/không đè.
# (Khác tools/handoff.sh: cái đó là cầu DSH ↔ agent GUI.)
#
#   bash tools/chat-handoff.sh new [tiêu-đề]   # tạo .agents/state/HANDOFF-<session>.md + cập nhật registry
#                                              # new cũng nhả gậy chỉ huy của chat (tools/brain/baton.mjs, BATON_AS)
#   bash tools/chat-handoff.sh list            # 10 handoff chat gần nhất
#   bash tools/chat-handoff.sh latest          # in đường dẫn handoff mới nhất
#
# HANDOFF-LATEST.md từ 03/11/2026 là BẢNG 8 phiên gần nhất (không còn một con trỏ đè),
# để chat mới thấy được các chat đang chạy song song, không "quên" chat vừa xong.
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
STATE="${STATE_DIR:-$ROOT/.agents/state}"
# SID ổn định: DSH_SESSION_ID → session-cc-<8 ký tự đầu CLAUDE_CODE_SESSION_ID> → giờ (có cảnh báo).
# Mỗi lệnh bash trong chat Claude Code là một shell mới, nên SID theo giờ làm mỗi lần gọi một tên file khác.
SID_KIND="gio"
SID_CC=""
if [ -n "${CLAUDE_CODE_SESSION_ID:-}" ]; then
  _cc8="${CLAUDE_CODE_SESSION_ID:0:8}"
  if [[ "$_cc8" =~ ^[A-Za-z0-9]{8}$ ]]; then SID_CC="session-cc-$_cc8"; fi
fi
if [ -n "${DSH_SESSION_ID:-}" ]; then
  SID="$DSH_SESSION_ID"; SID_KIND="dsh"
elif [ -n "$SID_CC" ]; then
  SID="$SID_CC"; SID_KIND="cc"
else
  SID="session-$(date '+%Y%m%d-%H%M%S')"
fi
FILE="$STATE/HANDOFF-$SID.md"
mkdir -p "$STATE"

warn_sid() {
  [ "$SID_KIND" = "gio" ] || return 0
  echo "CẢNH BÁO: không có DSH_SESSION_ID (CLAUDE_CODE_SESSION_ID cũng không dùng được) — đang dùng SID theo giờ $SID; nên đặt DSH_SESSION_ID để tên file handoff ổn định." >&2
}

short_sid() { printf '%s' "$1" | sed -e 's/^session-//' -e 's/^\(.\{8\}\).*/\1/'; }

# Bảng 8 phiên gần nhất: file | chat | scope | cập nhật
write_registry() {
  local tmp="$STATE/.HANDOFF-LATEST.tmp" f n=0 chat scope mt newest stale_n map_line=""
  newest="$(ls -t "$STATE"/HANDOFF-*.md 2>/dev/null | grep -v 'HANDOFF-LATEST' | head -1)"
  stale_n="$(head -1 "$STATE/map-stale.md" 2>/dev/null | sed -n 's/^# Bản đồ cũ: \([0-9][0-9]*\) ghi chú.*/\1/p')"
  if [ -n "${stale_n:-}" ] && [ "$stale_n" -ge 1 ]; then
    map_line="- Bản đồ cũ: $stale_n ghi chú (xem \`.agents/state/map-stale.md\`)"
  fi
  {
    printf '# Bàn giao đa chat\n\n'
    printf -- '- Mới nhất: `%s`\n' "$(basename "${newest:-$FILE}")"
    printf -- '- Chat này: `%s`\n' "$SID"
    printf -- '- Cập nhật: %s\n' "$(date '+%Y-%m-%d %H:%M %z')"
    [ -n "$map_line" ] && printf -- '%s\n' "$map_line"
    printf '\n'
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
    warn_sid
    force_reason=""
    map_ok_reason=""
    # Cờ đọc theo vòng lặp từ $3: --force "<lý do>" (cũ), --map-ok "<lý do>" (mới).
    # Cờ tự do thứ tự; cờ lạ bỏ qua để không phá cách gọi cũ.
    if [ $# -gt 2 ]; then shift 2; else shift $#; fi
    while [ $# -gt 0 ]; do
      case "$1" in
        --force|--map-ok)
          if [ $# -ge 2 ]; then
            [ "$1" = "--force" ] && force_reason="$2" || map_ok_reason="$2"
            shift 2
          else
            [ "$1" = "--force" ] && force_reason="không ghi lý do" || map_ok_reason="không ghi lý do"
            shift
          fi ;;
        *)
          shift ;;
      esac
    done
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
    # Cổng bản đồ: đổi hệ thống mà chưa sửa map/ thì không bàn giao được,
    # trừ khi ghi --map-ok "<lý do>". exit 2 = lỗi môi trường, chỉ cảnh báo.
    if [ -f "$ROOT/tools/map-gate.mjs" ] && command -v node >/dev/null 2>&1; then
      map_out="$(node "$ROOT/tools/map-gate.mjs" check --root "$ROOT" 2>&1)"
      map_rc=$?
      if [ $map_rc -eq 1 ]; then
        if [ -z "$map_ok_reason" ]; then
          printf '%s\n' "$map_out" >&2
          echo "CHẶN: đổi hệ thống mà chưa sửa map/." >&2
          echo "Sửa ghi chú trong map/ (đổi cap_nhat) rồi bàn giao lại, hoặc:" >&2
          echo "  bash tools/chat-handoff.sh new \"<tiêu đề>\" --map-ok \"<lý do>\"" >&2
          exit 1
        fi
        echo "cổng bản đồ: BỎ QUA có lý do — $map_ok_reason"
      elif [ $map_rc -eq 2 ]; then
        printf '%s\n' "$map_out" >&2
        echo "cổng bản đồ: CẢNH BÁO không kiểm được (lỗi môi trường) — đi tiếp." >&2
        map_ok_reason=""
      fi
    fi
    # Graphify: dựng TRƯỚC khi ghi file handoff (graph-build.sh trả exit 3 nếu WS đổi giữa lúc dựng).
    GRAPH_BUILD="${GRAPH_BUILD:-$HOME/claude-bridge/graph-build.sh}"
    GRAPH_LOG="${GRAPH_LOG:-$HOME/BAN_DO/graph/build-log.txt}"
    if [ "${MAP_GATE_NO_GRAPH:-0}" != "1" ] && [ -f "$GRAPH_BUILD" ] \
       && [ -f "$ROOT/tools/map-gate.mjs" ] && command -v node >/dev/null 2>&1; then
      if node "$ROOT/tools/map-gate.mjs" graph-due --root "$ROOT" --log "$GRAPH_LOG" >/dev/null 2>&1; then
        echo "graphify: code đổi sau lần dựng cuối — đang dựng lại (tối đa 120 s)…"
        graph_out="$(perl -e 'alarm shift; exec @ARGV' 120 bash "$GRAPH_BUILD" 2>&1)"
        graph_rc=$?
        if [ $graph_rc -eq 0 ]; then
          echo "graphify: dựng lại xong → ${GRAPH_LOG/#$HOME/~}"
        else
          echo "graphify: CẢNH BÁO dựng lỗi hoặc quá 120 s (exit $graph_rc), không chặn bàn giao." >&2
          printf '%s\n' "$graph_out" | tail -3 >&2
        fi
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
      if [ -n "$map_ok_reason" ]; then
        printf -- '- cổng bản đồ: bỏ qua có lý do — %s\n' "$map_ok_reason" >> "$FILE"
      fi
    fi
    write_registry
    # chat kết thúc thì trả khoá thư mục của mọi danh tính chat này (--mine: SID chính + session-cc-*)
    if [ -f "$ROOT/tools/scope-claim.sh" ]; then
      STATE_DIR="$STATE" DSH_SESSION_ID="$SID" bash "$ROOT/tools/scope-claim.sh" release --mine >/dev/null 2>&1 || true
    fi
    # nhả gậy nếu chat này đang giữ (P2.1). Lỗi/treo của baton KHÔNG được làm hỏng bàn giao.
    BATON_MJS="${BATON_MJS:-$ROOT/tools/brain/baton.mjs}"
    if [ -f "$BATON_MJS" ] && command -v node >/dev/null 2>&1; then
      perl -e 'alarm shift; exec @ARGV' 10 node "$BATON_MJS" release --as "${BATON_AS:-chi-huy}" --file "$STATE/baton.json" >/dev/null 2>&1 \
        || echo "gậy: CẢNH BÁO không nhả được (bỏ qua)" >&2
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
