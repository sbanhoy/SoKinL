#!/usr/bin/env bash
# Đẩy logo + danh tính SoKinL Studio vào MỌI kit đang dùng (không render video).
#
# usage:
#   bash sokinl-brand/brand-sync.sh --check   # xem kit nào sẽ đổi, không ghi
#   bash sokinl-brand/brand-sync.sh           # ghi thật, backup từng file trước khi sửa
#
# Nguồn: sokinl-brand/assets/  (sinh lại bằng: bash sokinl-brand/make-logo-assets.sh)
# Phạm vi: ~/.claude/skills/{agentvid-*,sokinl-kit-*,explainer-*} + sokinl-ai/kits/*
# Không đụng: colors trong brand.json, licenses/, LICENSE.txt, skill_name, ~/.agentvid
set -euo pipefail
cd "$(dirname "$0")"

command -v node >/dev/null || { echo "✗ cần node"; exit 1; }
exec node brand-sync.mjs "$@"
