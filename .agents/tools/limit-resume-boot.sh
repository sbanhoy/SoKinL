#!/usr/bin/env bash
# .agents/tools/limit-resume-boot.sh — chạy 1 lần với quyền đầy đủ (ngoài sandbox DSH):
#   1) nối 2 engine kit thiếu vào ~/.claude/skills (fix ENOENT cho studio)
#   2) verify preflight studio:4317 + tạo thử project explainer/english-learning rồi xoá
#   3) bật daemon Telegram (đọc việc anh giao qua bot)
#   4) self-test patch headless Command Code
#   5) thả watcher limit-resume chạy nền tới mốc reset limit
# Không restart studio, không render. Log: .agents/logs/limit-resume-boot.log
set -uo pipefail
SELF_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
ROOT="$(cd "$SELF_DIR/../.." && pwd -P)"
LOGDIR="$ROOT/.agents/logs"; STATE="$ROOT/.agents/state"
mkdir -p "$LOGDIR" "$STATE"
LOG="$LOGDIR/limit-resume-boot.log"
: > "$LOG"
say() { printf '[%s] %s\n' "$(date '+%H:%M:%S')" "$*" | tee -a "$LOG"; }
# 29/12: app 0.2.2 khong gui duoc ma phien Command Code (HTTP 400) -> dung DSH 0.3.0-rc.4 o ~/dsh-cli, thieu thi lui ve app.
[ -n "${DSH_BIN:-}" ] || { [ -x "/Users/luongthanhvanlong/dsh-cli/node_modules/.bin/dsh" ] && DSH_BIN="/Users/luongthanhvanlong/dsh-cli/node_modules/.bin/dsh"; }
DSH_BIN="${DSH_BIN:-/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh}"

say "=== STEP 1: nối engine kit thiếu vào ~/.claude/skills ==="
for k in explainer-ai-for-business-music explainer-english-learning-music; do
  src="$HOME/.agents/skill-library/$k"
  dst="$HOME/.claude/skills/$k"
  if [ -d "$src" ]; then
    [ -e "$dst" ] && rm -rf "$dst"
    ln -s "$src" "$dst" && say "link $dst -> $src"
    say "  contents: $(ls "$dst" 2>/dev/null | tr '\n' ' ')"
  else
    say "  THIẾU nguồn: $src"
  fi
done

say "=== STEP 2: verify studio ==="
ok="$(curl -s --max-time 30 http://127.0.0.1:4317/api/preflight | jq -r '.ok' 2>/dev/null)"
say "preflight.ok=$ok"
for k in explainer english-learning; do
  r="$(curl -s --max-time 120 -X POST http://127.0.0.1:4317/api/projects -H 'Content-Type: application/json' -d "{\"kit\":\"$k\",\"slug\":\"boot-$k\"}")"
  say "create $k -> $(printf '%s' "$r" | head -c 200)"
  rm -rf "$ROOT/boot-$k"
done

say "=== STEP 3: daemon Telegram ==="
bash "$ROOT/tools/tg.sh" start 2>&1 | tail -3 | tee -a "$LOG"
bash "$ROOT/tools/tg.sh" health 2>&1 | tail -3 | tee -a "$LOG"
say "--- inbox ---"; bash "$ROOT/tools/tg.sh" inbox 2>&1 | head -40 | tee -a "$LOG"

say "=== STEP 4: self-test headless Command Code patch ==="
selftest_out="$(printf 'ping' | perl -e 'alarm shift; exec @ARGV' 240 "$DSH_BIN" headless --patch "$ROOT/.agents/config/dsh-headless-cc.yml" --json - 2>&1)"
st_rc=$?
printf '%s\n' "$selftest_out" | tail -20 | tee -a "$LOG"
st_status="provider_fail"; st_note="unknown"
if printf '%s' "$selftest_out" | grep -qiE 'RATE_LIMITED|rate_limit|5-hour usage limit|insufficient credits'; then
  st_status="rate_limited"; st_note="provider OK — plan đang chạm window 5h (đúng như dự kiến)"
elif [ "$st_rc" -eq 0 ]; then
  st_status="ok"; st_note="provider OK — chạy được ngay (limit có thể đã hồi)"
fi
jq -n --arg status "$st_status" --arg note "$st_note" --argjson rc "$st_rc" --arg at "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" \
  '{status:$status, note:$note, exit_code:$rc, tested_at:$at}' > "$STATE/limit-resume-selftest.json"
say "selftest: status=$st_status rc=$st_rc"
printf 'selftest: %s (%s) rc=%s\n' "$st_status" "$st_note" "$st_rc" >> "$LOG"

if [ "$st_status" = "provider_fail" ]; then
  say "!!! provider_fail — KHÔNG thả watcher. Anh kiểm tra .agents/config/dsh-headless-cc.yml"
  bash "$ROOT/tools/tg.sh" notify "⚠️ DSH: patch headless Command Code lỗi (self-test). Chưa hẹn được auto-resume 2 chat. Log: .agents/logs/limit-resume-boot.log" 2>&1 | tail -2 | tee -a "$LOG"
  exit 3
fi

say "=== STEP 5: thả watcher limit-resume ==="
if [ -f "$STATE/limit-resume.pid" ] && kill -0 "$(cat "$STATE/limit-resume.pid" 2>/dev/null || echo 0)" 2>/dev/null; then
  say "watcher đã chạy từ trước (pid $(cat "$STATE/limit-resume.pid")) — không thả trùng"
else
  nohup bash "$ROOT/.agents/bin/limit-resume" >> "$LOGDIR/limit-resume-watcher.log" 2>&1 < /dev/null &
  wpid=$!
  echo "$wpid" > "$STATE/limit-resume.pid"
  disown 2>/dev/null || true
  sleep 2
  if kill -0 "$wpid" 2>/dev/null; then say "watcher chạy pid $wpid"; else say "watcher CHẾT ngay — xem $LOGDIR/limit-resume-watcher.log"; fi
fi
say "=== DONE ==="
