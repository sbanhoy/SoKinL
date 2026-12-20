#!/bin/bash
# Pro dựng 19/12/2026 (anh Long cho phép sửa sokinl-ai lượt này). Chạy trong thư mục dự án.
ROOT="${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel 2>/dev/null)}"
source "$ROOT/sokinl-ai/kits/_shared/engines/bin/kit-env.sh"
case "${1:-}" in check) kit_check machine-skill; node "$ENG/seecode/scripts/seecode.mjs" validate spec.json ;; qc) kit_qc seecode-diagram "${EXPECT_SEC:-16}" ;; *) echo "dùng: kit.sh check|qc"; exit 2 ;; esac
