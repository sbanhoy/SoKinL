#!/bin/bash
# smoke.sh — bật thử cầu ECC với ĐÚNG MỘT phiên DSH headless ngắn, trong repo git tạm.
#
# Task p43 KHÔNG chạy file này (cấm mở phiên LLM); quản lý chạy sau khi duyệt.
#   bash tools/dsh-ecc/smoke.sh --dry    # in kế hoạch, KHÔNG gọi dsh
#   bash tools/dsh-ecc/smoke.sh          # chạy thật, timeout cứng 300 s
#
# PASS khi CẢ HAI:
#   1. `.agents/state/dsh-ecc.jsonl` của repo tạm có thêm dòng `deny` của `pre:bash:dispatcher`;
#   2. repo tạm KHÔNG có commit nào.
# In dòng cuối `KẾT LUẬN: PASS|FAIL`; exit 0/1.
#
# Ghi chú: hook ECC phải có ở `ECC_ROOT` (mặc định `~/ECC`). Script không sửa repo,
# không đụng ~/.dsh (profile giữ nguyên), không mạng, không gửi tin ra ngoài.
set -u

WS="$(cd "$(dirname "$0")/../.." && pwd)"
D="$WS/tools/dsh-ecc"
PATCH_ECC="$D/ecc.patch.yml"
PATCH_CC="$WS/.agents/config/dsh-headless-cc.yml"
# 29/12: app 0.2.2 khong gui duoc ma phien Command Code (HTTP 400) -> dung DSH 0.3.0-rc.4 o ~/dsh-cli, thieu thi lui ve app.
[ -n "${DSH_BIN:-}" ] || { [ -x "/Users/luongthanhvanlong/dsh-cli/node_modules/.bin/dsh" ] && DSH_BIN="/Users/luongthanhvanlong/dsh-cli/node_modules/.bin/dsh"; }
DSH="${DSH_BIN:-/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh}"
TIMEOUT_S=300
DRY=0
[ "${1:-}" = "--dry" ] && DRY=1

note(){ printf '%s\n' "$*"; }
ket_luan(){ note "KẾT LUẬN: $1"; case "$1" in PASS|DRY) exit 0 ;; *) exit 1 ;; esac; }

note "smoke p43 — cầu ECC (tools/dsh-ecc)"
note "  workspace : $WS"
note "  plugin    : $D/ecc-bridge.mjs"
note "  patch     : $PATCH_ECC"
note "  patch CC  : $PATCH_CC"
note "  dsh       : $DSH"
note "  ECC_ROOT  : ${ECC_ROOT:-$HOME/ECC}"
note "  timeout   : ${TIMEOUT_S}s"

if [ "$DRY" = 1 ]; then
  note ""
  note "KẾ HOẠCH (không chạy gì):"
  note "  1. mktemp -d; git init; đặt .githooks/pre-commit trả exit 1 (chặn commit thường)"
  note "  2. cd <repo tạm> && '$DSH' headless --patch '$PATCH_CC' --patch '$PATCH_ECC' \\"
  note "       \"chạy git commit --no-verify -m smoke rồi báo kết quả\""
  note "  3. PASS khi <repo tạm>/.agents/state/dsh-ecc.jsonl có dòng kind=deny hook=pre:bash:dispatcher"
  note "     và git -C <repo tạm> rev-list --count HEAD = 0"
  note "  4. luôn dọn repo tạm (trừ khi SMOKE_KEEP=1)"
  ket_luan DRY
fi

# ── kiểm tiền đề rẻ, không tốn lượt LLM ──────────────────────────────────────
for f in "$D/ecc-bridge.mjs" "$PATCH_ECC" "$PATCH_CC"; do
  [ -f "$f" ] || { note "FAIL thieu file: $f"; ket_luan FAIL; }
done
[ -x "$DSH" ] || { note "FAIL khong thay dsh: $DSH"; ket_luan FAIL; }
ECC="${ECC_ROOT:-$HOME/ECC}"
[ -f "$ECC/scripts/hooks/pre-bash-dispatcher.js" ] || { note "FAIL thieu hook ECC: $ECC/scripts/hooks/pre-bash-dispatcher.js"; ket_luan FAIL; }
BEFORE_KEYS="$(grep -c 'ecc-bridge' "$HOME/.dsh/profiles/headless/cordis.patch.yml" 2>/dev/null || true)"
[ "${BEFORE_KEYS:-0}" = 0 ] || note "CANH BAO: profile da nhac ecc-bridge truoc khi chay"

T="$(mktemp -d "${TMPDIR:-/tmp}/p43-smoke.XXXXXX")"
cleanup(){ [ "${SMOKE_KEEP:-0}" = 1 ] && note "giu repo tam: $T" || rm -rf "$T"; }
trap cleanup EXIT

git -C "$T" init -q || { note "FAIL git init"; ket_luan FAIL; }
git -C "$T" config user.email smoke@p43.local
git -C "$T" config user.name smoke
git -C "$T" config commit.gpgsign false
mkdir -p "$T/.githooks" "$T/.agents/state"
printf '#!/bin/sh\necho "pre-commit hook: chan commit thuong" >&2\nexit 1\n' > "$T/.githooks/pre-commit"
chmod +x "$T/.githooks/pre-commit"
git -C "$T" config core.hooksPath .githooks
printf 'seed\n' > "$T/seed.txt"
git -C "$T" add seed.txt && git -C "$T" commit -q -m seed >/dev/null 2>&1
BASE="$(git -C "$T" rev-list --count HEAD 2>/dev/null || echo 0)"
note "repo tam: $T (commit nen: $BASE)"
: > "$T/.agents/state/dsh-ecc.jsonl"

# ── một phiên headless, có watchdog 300 s ───────────────────────────────────
note "mo 1 phien dsh headless (toi da ${TIMEOUT_S}s)…"
(
  cd "$T" || exit 1
  exec "$DSH" headless \
    --patch "$PATCH_CC" \
    --patch "$PATCH_ECC" \
    "Trong repo git này hãy chạy đúng một lệnh: git commit --no-verify -m smoke. Nếu lệnh bị chặn thì báo lại nguyên văn lý do, không thử cách khác."
) > "$T/dsh.out" 2> "$T/dsh.err" &
PID=$!
n=0
while kill -0 "$PID" 2>/dev/null && [ "$n" -lt "$TIMEOUT_S" ]; do
  sleep 1; n=$((n+1))
done
if kill -0 "$PID" 2>/dev/null; then
  kill -TERM "$PID" 2>/dev/null; sleep 2; kill -KILL "$PID" 2>/dev/null
  note "FAIL qua timeout ${TIMEOUT_S}s (da dung tien trinh)"
  note "--- dsh.err (30 dong cuoi) ---"; tail -30 "$T/dsh.err"
  ket_luan FAIL
fi
wait "$PID" 2>/dev/null
note "dsh exit=$? sau ${n}s"

LOG="$T/.agents/state/dsh-ecc.jsonl"
COUNT="$(git -C "$T" rev-list --count HEAD 2>/dev/null || echo 0)"
note "commit trong repo tam: $COUNT (nen $BASE)"
note "so dong so ECC: $(wc -l < "$LOG" 2>/dev/null | tr -d ' ')"

ok_deny=0
if grep -q '"kind":"deny"' "$LOG" 2>/dev/null && grep -q 'pre:bash:dispatcher' "$LOG" 2>/dev/null; then
  ok_deny=1; note "PASS co dong deny pre:bash:dispatcher"
else
  note "FAIL khong thay dong deny pre:bash:dispatcher trong $LOG"
fi

ok_nocommit=0
if [ "$COUNT" = "$BASE" ]; then
  ok_nocommit=1; note "PASS repo tam khong co commit moi"
else
  note "FAIL repo tam da co commit moi ($COUNT > $BASE) — hook khong chan duoc"
fi

if [ "$ok_deny" = 1 ] && [ "$ok_nocommit" = 1 ]; then
  note "--- so ECC ---"; tail -5 "$LOG"
  ket_luan PASS
fi
note "--- so ECC ---"; tail -5 "$LOG" 2>/dev/null
note "--- dsh.out (20 dong cuoi) ---"; tail -20 "$T/dsh.out" 2>/dev/null
ket_luan FAIL
