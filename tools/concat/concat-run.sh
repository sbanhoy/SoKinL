#!/usr/bin/env bash
# Chạy client MCP Concat trong sandbox của DSH (không cần cấp quyền ngoài workspace).
#
# Vì sao cần wrapper: Concat ghi config/cache vào ~/Library/Application Support/app.concat.editor.
# Sandbox workspace-write chặn ghi ngoài workspace → title/caption chết với "Operation not permitted".
# Cách chữa: trỏ HOME vào trong workspace + mở CONCAT_MCP_ROOTS cho cả workspace.
#
# Dùng:
#   tools/concat/concat-run.sh tools
#   tools/concat/concat-run.sh call project_create '{"location":"...","name":"x"}'
#   tools/concat/concat-run.sh script steps.jsonl
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
export HOME="$ROOT/tmp/home"
export CONCAT_MCP_ROOTS="$ROOT"
export CONCAT_BIN="${CONCAT_BIN:-/Applications/Concat.app/Contents/MacOS/concat}"
mkdir -p "$HOME"
exec python3 "$ROOT/tools/concat/concat_mcp.py" "$@"
