#!/usr/bin/env bash
# Sinh lại toàn bộ asset logo SoKinL Studio từ ảnh gốc.
# usage: bash sokinl-brand/make-logo-assets.sh
# Ảnh gốc: sokinl-brand/assets/source/logo-sokinl-studio.png (1536x1024, nền trắng)
# Cần: python3 có numpy + pillow (trên máy này dùng ~/.agentvid/py/bin/python)
set -euo pipefail
cd "$(dirname "$0")"

PY="${PY:-$HOME/.agentvid/py/bin/python}"
if [ ! -x "$PY" ]; then
  PY="$(command -v python3)"
fi
"$PY" -c "import numpy, PIL" 2>/dev/null || {
  echo "✗ thiếu numpy/pillow trong $PY"
  echo "  cài: $PY -m pip install numpy pillow"
  exit 1
}
exec "$PY" make_logo_assets.py
