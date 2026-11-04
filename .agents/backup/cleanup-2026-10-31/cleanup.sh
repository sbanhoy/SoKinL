#!/usr/bin/env bash
# cleanup-agents-2026-10-31.sh — gỡ agent/model cũ khỏi Mac mini (anh Long lệnh 2026-10-31)
# Chạy 1 lần với quyền đầy đủ: bash .agents/backup/cleanup-2026-10-31/cleanup.sh
set -uo pipefail

LOG=/tmp/cleanup-agents-2026-10-31.log
: > "$LOG"
exec > >(tee -a "$LOG") 2>&1

UID_NUM="$(id -u)"
H="$HOME"

say() { printf '\n=== %s ===\n' "$*"; }

guard() { # guard <path> — chỉ cho phép xoá dưới $HOME (và không phải chính $HOME)
  local p="$1"
  case "$p" in
    "$H"/*) [ "$p" != "$H" ] || { echo "REFUSE: $p"; return 1; } ;;
    *) echo "REFUSE ngoài HOME: $p"; return 1 ;;
  esac
}

rmdir_safe() {
  local p="$1"
  guard "$p" || return 1
  if [ -e "$p" ]; then
    local before; before=$(du -sh "$p" 2>/dev/null | cut -f1)
    rm -rf -- "$p" && echo "đã xoá $p ($before)"
  else
    echo "không có: $p"
  fi
}

df -h /System/Volumes/Data | tail -1

# ---------- 0. Backup cấu hình nhỏ trước khi xoá ----------
say "0. Backup cấu hình hermes (config + skills, bỏ model/venv)"
BK="$H/Documents/VScode/Content Creater/.agents/backup/hermes-2026-10-31"
mkdir -p "$BK"
cp -p "$H/.hermes/config.yaml" "$BK/" 2>/dev/null || true
[ -d "$H/.hermes/skills" ] && tar -czf "$BK/hermes-skills.tgz" -C "$H/.hermes" skills 2>/dev/null || true
ls -lh "$BK" 2>/dev/null

# ---------- 1. OLLAMA + Gemma 4 ----------
say "1. Gỡ Ollama + model Gemma 4"
launchctl bootout "gui/$UID_NUM/sh.brew.ollama" 2>/dev/null || true
launchctl bootout "gui/$UID_NUM/homebrew.mxcl.ollama" 2>/dev/null || true
pkill -x ollama 2>/dev/null || true
sleep 1
rmdir_safe "$H/.ollama"
rm -f "$H/Library/LaunchAgents/sh.brew.ollama.plist" "$H/Library/LaunchAgents/homebrew.mxcl.ollama.plist" \
  && echo "đã xoá plist ollama"
brew uninstall --force ollama 2>&1 | tail -2
echo "ollama: $(command -v ollama || echo 'ĐÃ GỠ')"

# ---------- 2. HERMES AGENT (11G, gateway chết vì token Telegram) ----------
say "2. Gỡ Hermes agent"
launchctl bootout "gui/$UID_NUM/ai.hermes.gateway" 2>/dev/null || true
pkill -f "hermes_cli.main gateway" 2>/dev/null || true
rm -f "$H/Library/LaunchAgents/ai.hermes.gateway.plist" && echo "đã xoá plist hermes"
rmdir_safe "$H/.hermes"

# ---------- 3. OPENCLAW (fork CLI chat, 476M) ----------
say "3. Gỡ OpenClaw"
rmdir_safe "$H/.openclaw"
rmdir_safe "$H/.openclaw-dev"
brew uninstall --force openclaw-cli 2>&1 | tail -2
brew uninstall --force openclaw 2>&1 | tail -2

# ---------- 4. QODER / CODEX (CLI đã gỡ, chỉ còn state) ----------
say "4. Dọn state Qoder + Codex"
echo "codex CLI: $(command -v codex || echo 'không còn')"
rmdir_safe "$H/.qoder"
rmdir_safe "$H/.codex"

# ---------- 5. NPM cache + brew cleanup ----------
say "5. Dọn cache npm/brew/cellar thừa"
npm cache clean --force 2>&1 | tail -2
rmdir_safe "$H/.npm/_cacache"
for f in merve mlx mlx-c; do
  [ -d "/opt/homebrew/Cellar/$f" ] && rm -rf "/opt/homebrew/Cellar/$f" && echo "xoá Cellar/$f"
done
brew cleanup -s --prune=all 2>&1 | tail -3
rm -rf "$H/Library/Caches/Homebrew" "$H/Library/Caches/pip" "$H/Library/Caches/node-gyp" 2>/dev/null || true

# ---------- 6. DOCKER (app đã mất, chỉ còn receipt + data) ----------
say "6. Dọn Docker còn sót"
brew uninstall --cask --force docker-desktop 2>&1 | tail -2
rmdir_safe "$H/Library/Group Containers/group.com.docker"
for d in "$H"/Library/Containers/com.docker.*; do rmdir_safe "$d"; done
rm -rf "$H/Library/Caches/com.docker.docker" 2>/dev/null || true
if [ -f /Library/LaunchDaemons/com.docker.socket.plist ]; then
  echo "CÒN: /Library/LaunchDaemons/com.docker.socket.plist (cần sudo — để anh quyết)"
fi

# ---------- 7. Kiểm kê ----------
say "7. Kết quả"
df -h /System/Volumes/Data | tail -1
echo "-- còn lại --"
for d in "$H/.hermes" "$H/.ollama" "$H/.codex" "$H/.qoder" "$H/.gemini" "$H/.claude" "$H/.commandcode"; do
  printf '%-22s %s\n' "$(basename "$d")" "$(du -sh "$d" 2>/dev/null | cut -f1 || echo '-')"
done
echo "-- dịch vụ còn sống --"
curl -s -o /dev/null -w "house  : %{http_code}\n" --max-time 5 http://127.0.0.1:7787/ || true
curl -s -o /dev/null -w "dsh-web: %{http_code}\n" --max-time 5 http://127.0.0.1:3080/ || true
echo "xong"
