#!/bin/bash
# ecc.sh — cầu gọi ECC CLI (v2.2.3) từ kho ~/ECC, không cài -g.
# Hợp đồng P3.3: exec node "${ECC_ROOT:-$HOME/ECC}/scripts/ecc.js" "$@",
# ECC_MEMORY_HARNESS mặc định "sokinl" nếu chưa có. Thiếu ~/ECC → lỗi rõ, exit 2.
#
# Ngoại lệ do cầu này tự lo (không đẩy sang CLI): `memory index` sinh .ecc/memory/INDEX.md
# bằng tools/brain/ecc-index.mjs, vì ECC 2.2.3 không có lệnh đó.
set -u
ROOT="${ECC_ROOT:-$HOME/ECC}"
CLI="$ROOT/scripts/ecc.js"
if [ ! -f "$CLI" ]; then
  echo "ecc.sh: không thấy ECC CLI ở $CLI (đặt ECC_ROOT nếu kho ECC nằm chỗ khác)" >&2
  exit 2
fi
: "${ECC_MEMORY_HARNESS:=sokinl}"
export ECC_MEMORY_HARNESS

# `memory index`: chỉ mục khu 7 (xem map/quy-trinh/chuan-harness.md).
if [ "${1:-}" = "memory" ] && [ "${2:-}" = "index" ]; then
  shift 2
  exec node "$(cd "$(dirname "$0")" && pwd)/ecc-index.mjs" "$@"
fi

exec node "$CLI" "$@"
