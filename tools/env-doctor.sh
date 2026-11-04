#!/usr/bin/env bash
# env-doctor.sh — quét môi trường máy và ghi .agents/ENV.md (DSH chịu trách nhiệm môi trường).
# Dùng: bash tools/env-doctor.sh [--brief]
set -uo pipefail
SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
ROOT="$(cd "$SELF/.." && pwd -P)"
OUT="$ROOT/.agents/ENV.md"

ver() { # ver <cmd> <args...>
  local c="$1"; shift
  command -v "$c" >/dev/null 2>&1 || { printf 'chưa có|—'; return; }
  local v
  v="$("$c" "$@" 2>/dev/null | head -1 | tr -d '\r')"
  printf '%s|%s' "${v:-?}" "$(command -v "$c")"
}
row() { # row <tên> <cmd> <args...>
  local name="$1" cmd="$2"; shift 2
  local out; out="$(ver "$cmd" "$@")"
  printf '| %s | %s | %s |\n' "$name" "${out%%|*}" "${out#*|}"
}

AGY="/Applications/Gemini.app/Contents/Helpers/agy"
DSH_BIN="/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh"
PORTS=""
for p in 4317 4318 4399; do
  if lsof -nP -iTCP:"$p" -sTCP:LISTEN >/dev/null 2>&1; then PORTS="$PORTS $p:ĐANG MỞ"; else PORTS="$PORTS $p:trống"; fi
done
GAPS=""
for c in vieneu hyperframes; do command -v "$c" >/dev/null 2>&1 || GAPS="$GAPS $c"; done
python3 -c 'import vieneu' >/dev/null 2>&1 || GAPS="$GAPS python-vieneu"

TMP="$(mktemp)"
{
  echo '# ENV — môi trường máy (DSH chịu trách nhiệm)'
  echo
  echo "- Tạo: $(date '+%Y-%m-%d %H:%M %z') · máy: $(uname -m) · macOS $(sw_vers -productVersion 2>/dev/null)"
  echo '- Tái tạo: `bash tools/env-doctor.sh` · **Agent GUI không cài tool** — thiếu thì ghi vào result handoff.'
  echo
  echo '## Tool'
  echo '| Tool | Phiên bản | Đường dẫn |'
  echo '|---|---|---|'
  row ffmpeg ffmpeg -version
  row node node -v
  row python3 python3 --version
  row git git --version
  row brew brew --version
  row jq jq --version
  row rsvg-convert rsvg-convert --version
  row command-code command-code --version
  row pnpm pnpm -v
  echo
  echo '## App / CLI agent'
  echo "| Gemini app | $( [ -d /Applications/Gemini.app ] && echo 'đã cài' || echo 'chưa' ) | \`/Applications/Gemini.app\` |"
  echo "| Antigravity CLI (agy) | $( [ -x "$AGY" ] && echo 'đã cài, CHƯA trong PATH' || echo 'chưa' ) | \`$AGY\` |"
  echo "| DSH CLI | $( [ -x "$DSH_BIN" ] && "$DSH_BIN" --version 2>/dev/null || echo 'chưa' ) | \`$DSH_BIN\` (chưa trong PATH) |"
  echo
  echo '## Cổng (không được chiếm khi studio live)'
  echo "\`${PORTS# }\`"
  echo
  echo '## Khoảng trống đã biết'
  echo "- Thiếu trong PATH (thêm vào ~/.zshrc nếu agent CLI cần): \`$GAPS\`"
  echo '- Argon: **chỉ có trong app Gemini**, không có qua agy/Antigravity CLI → phải handoff tay.'
  echo '- VieNeu TTS: cài tay trên Mac, cần terminal accept → DSH cài trước khi handoff.'
  echo '- `agy` dùng chung 1 slot keychain: chạy bridge `gem-task` cùng lúc app Gemini GUI dễ đổi account.'
  echo
  echo '## Dựng lại nhanh (DSH chạy, không giao agent GUI)'
  echo '```bash'
  echo 'brew install ffmpeg node python@3.12 jq librsvg'
  echo 'npm i -g @google/gemini-cli'
  echo 'npm i -g command-code   # worker nhẹ: command-code -p -m reflection/beam:free'
  echo '```'
} > "$TMP"

mv "$TMP" "$OUT"
if [ "${1:-}" = '--brief' ]; then
  echo "ENV → .agents/ENV.md ($(wc -l < "$OUT" | tr -d ' ') dòng) · thiếu:${GAPS:- không}"
else
  echo "đã ghi ${OUT#$ROOT/}"
  echo "thiếu (chưa có):${GAPS:- không}"
  echo "cổng:${PORTS}"
fi
