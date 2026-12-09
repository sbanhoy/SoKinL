#!/bin/bash
# Bộ kiểm độc lập P16: dsh-chat chạy nền khi việc lâu, báo kết quả qua Telegram, dùng profile Command Code.
# Tác giả: Claude (quản lý), 24/11/2026. Worker KHÔNG được sửa file này. Dùng DSH giả + Telegram giả.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }
cat > "$T/fake-dsh" <<'EOF'
#!/bin/bash
msg="$(cat)"
echo "$*" >> "$FAKE_LOG"
sleep "${FAKE_SLEEP:-0}"
echo '{"type":"session","sessionId":"sid-test-1"}'
printf '{"type":"final","text":"KET QUA: %s"}\n' "${msg:0:12}"
EOF
cat > "$T/fake-tg" <<'EOF'
#!/bin/bash
echo "$*" >> "$TG_LOG"
EOF
chmod +x "$T/fake-dsh" "$T/fake-tg"
export DSH_BIN="$T/fake-dsh" DSH_CHAT_TG_CMD="$T/fake-tg" DSH_CHAT_QUICK_MS=1500 DSH_CHAT_STATE_DIR="$T/state" FAKE_LOG="$T/dsh.log" TG_LOG="$T/tg.log"
mkdir -p "$T/state"; : > "$T/tg.log"; : > "$T/dsh.log"
C() { node "$WS/.agents/bin/dsh-chat" "$@"; }
sess() { node -e 'try{const s=JSON.parse(require("fs").readFileSync(process.argv[1]));process.exit(s[process.argv[2]]==="sid-test-1"?0:1)}catch{process.exit(1)}' "$T/state/dsh-chat-sessions.json" "$1"; }

# 1. việc nhanh: trả lời ngay, không gửi Telegram
out=$(FAKE_SLEEP=0 C ask k1 "xin chao nhanh" 2>&1); r=$?
[ $r -eq 0 ] && echo "$out" | grep -q 'KET QUA' && ok fast-answer || bad "fast-answer ($r): $out"
[ ! -s "$T/tg.log" ] && ok fast-no-tg || bad fast-no-tg
sess k1 && ok fast-session-saved || bad fast-session-saved

# 2. việc lâu: trả 'đang làm' trong hạn, chạy tiếp nền, xong gửi Telegram
t0=$(date +%s)
out=$(FAKE_SLEEP=4 C ask k2 "viec lau lam" 2>&1); r=$?
dt=$(( $(date +%s) - t0 ))
[ $r -eq 0 ] && [ $dt -le 3 ] && echo "$out" | grep -qi 'telegram' && ok slow-ack || bad "slow-ack (rc=$r, ${dt}s): $out"
for i in 1 2 3 4 5 6 7 8 9 10; do grep -q 'KET QUA' "$T/tg.log" && break; sleep 1; done
grep -q 'KET QUA' "$T/tg.log" && ok slow-tg-result || bad slow-tg-result
sess k2 && ok slow-session-kept || bad slow-session-kept

# 3. đang có việc cùng key: không chạy trùng
: > "$T/dsh.log"
FAKE_SLEEP=4 C ask k3 "viec mot" >/dev/null 2>&1
out=$(FAKE_SLEEP=0 C ask k3 "viec hai" 2>&1); r=$?
[ $r -eq 0 ] && echo "$out" | grep -qi 'đang làm' && ok busy-reply || bad "busy-reply ($r): $out"
[ "$(wc -l < "$T/dsh.log" | tr -d ' ')" = 1 ] && ok busy-no-duplicate || bad "busy-no-duplicate ($(wc -l < "$T/dsh.log"))"
sleep 5

# 4. profile Command Code, không còn deepseek-account
grep -q 'dsh-headless-cc.yml' "$T/dsh.log" && ok uses-cc-profile || bad uses-cc-profile
! grep -q 'dsh-headless-account.yml' "$WS/.agents/bin/dsh-chat" && ok no-account-profile || bad no-account-profile
# 5. tg.sh gửi file không còn cắt ở 180 giây
! grep -q 'curl -s -m 180' "$WS/tools/tg.sh" && grep -qE 'curl -s -m (600|900)' "$WS/tools/tg.sh" && ok tg-file-timeout || bad tg-file-timeout
bash -n "$WS/tools/tg.sh" && ok tg-syntax || bad tg-syntax
[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
