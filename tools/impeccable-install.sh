#!/usr/bin/env bash
# Cài / cập nhật skill "impeccable" (con mắt nghệ thuật) cho DSH + Claude Code.
#
#   bash tools/impeccable-install.sh            # cài hoặc cập nhật lên bản mới nhất
#   bash tools/impeccable-install.sh --check    # chỉ in bản đang cài + bản mới nhất
#
# Vì sao không dùng `npx impeccable install`: npm cache trên máy này bị EPERM
# (file root-owned trong ~/.npm) và installer ghi vào $HOME. Script này clone
# repo → tải engine đúng checksum → copy vào ~/.agents/skills (DSH nạp) rồi
# symlink sang ~/.claude/skills. Chạy trong Terminal thường là được, không cần sudo.
set -euo pipefail

SKILL_DIR="${HOME}/.agents/skills/impeccable"
MIRROR="${HOME}/.claude/skills/impeccable"
REPO="https://github.com/pbakaus/impeccable.git"
CHECK_ONLY=0
[ "${1:-}" = "--check" ] && CHECK_ONLY=1

echo "→ engine đang cài: $("$SKILL_DIR/scripts/impeccable" --version 2>/dev/null || echo 'chưa có')"

TMP="$(mktemp -d /tmp/impeccable-install.XXXXXX)"
trap 'rm -rf "$TMP"' EXIT

git clone --depth 1 "$REPO" "$TMP/repo" >/dev/null 2>&1
ENGINE="$(cat "$TMP/repo/ENGINE_VERSION")"
echo "→ bản mới nhất: engine $ENGINE"
[ "$CHECK_ONLY" = 1 ] && exit 0

OS="$(uname -s | tr '[:upper:]' '[:lower:]')"
ARCH="$(uname -m)"
case "$OS-$ARCH" in
  darwin-arm64) ASSET="impeccable-darwin-arm64" ;;
  darwin-x86_64) ASSET="impeccable-darwin-x64" ;;
  linux-x86_64) ASSET="impeccable-linux-x64" ;;
  linux-aarch64) ASSET="impeccable-linux-arm64" ;;
  *) echo "✗ chưa hỗ trợ $OS-$ARCH" >&2; exit 1 ;;
esac

URL="https://github.com/pbakaus/impeccable/releases/download/engine-v${ENGINE}/${ASSET}"
echo "→ tải $ASSET"
curl -fsSL -o "$TMP/engine" "$URL"

WANT="$(awk -v v="$ENGINE" -v a="$ASSET" '$1==v && $2==a {print $3}' \
  "$TMP/repo/.dsh/skills/impeccable/scripts/engine-checksums.txt")"
GOT="$(shasum -a 256 "$TMP/engine" | cut -d' ' -f1)"
if [ -z "$WANT" ] || [ "$WANT" != "$GOT" ]; then
  echo "✗ checksum lệch (want=${WANT:-none} got=$GOT), dừng" >&2
  exit 1
fi
chmod +x "$TMP/engine"

rm -rf "$SKILL_DIR"
mkdir -p "$(dirname "$SKILL_DIR")"
cp -R "$TMP/repo/.dsh/skills/impeccable" "$SKILL_DIR"
mkdir -p "$SKILL_DIR/scripts/bin/${OS}-${ARCH}"
cp "$TMP/engine" "$SKILL_DIR/scripts/bin/${OS}-${ARCH}/impeccable"
chmod +x "$SKILL_DIR/scripts/impeccable" "$SKILL_DIR/scripts/bin/${OS}-${ARCH}/impeccable"

rm -f "$MIRROR"
mkdir -p "$(dirname "$MIRROR")"
ln -s "$SKILL_DIR" "$MIRROR"

echo "✓ skill:   $SKILL_DIR"
echo "✓ mirror:  $MIRROR -> $SKILL_DIR"
echo "✓ version: $("$SKILL_DIR/scripts/impeccable" --version)"
echo "  (DSH đã tự nạp skill mới; /impeccable trong chat là dùng được)"
